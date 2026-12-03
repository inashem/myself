(function () {
  "use strict";

  var page = document.body.getAttribute("data-page") || "home";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var compactLayout = window.matchMedia && window.matchMedia("(max-width: 650px)").matches;
  var displayName = typeof DATA !== "undefined" ? DATA.short : "Ina";
  var topics = {
    home: {
      line: "Hey! You made it. Welcome to my corner of the internet.",
      state: "waving"
    },
    about: {
      line: "I'm focused on software and systems engineering, ICT systems, and building practical software.",
      state: "talking"
    },
    projects: {
      line: "Now we're getting to the interesting part. Have a look at what I've been building.",
      state: "pointing"
    },
    skills: {
      line: "Tools are useful, but knowing when and why to use them matters more.",
      state: "thinking"
    },
    journey: {
      line: "Every project and challenge is another chance to learn something practical.",
      state: "sitting"
    },
    lab: {
      line: "Curious about what happens behind the scenes? This is the stuff I enjoy exploring.",
      state: "thinking"
    },
    contact: {
      line: "You've made it to the end. Have an opportunity or a project in mind? Let's connect.",
      state: "goodbye"
    },
    cv: {
      line: "Thanks for taking a look at my CV. Feel free to get in touch.",
      state: "waving"
    }
  };
  var topic = topics[page] || topics.home;
  var host = document.createElement("aside");
  host.className = "portfolio-companion";
  host.setAttribute("aria-label", "Portfolio guide");
  host.innerHTML =
    '<div class="companion-dialogue" id="companionDialogue" aria-live="polite" aria-atomic="true">' +
      '<p class="companion-line"></p><div class="companion-controls">' +
        '<button class="companion-voice" type="button" aria-pressed="false">Turn voice on</button>' +
        '<button class="companion-hide" type="button">Hide guide</button>' +
      "</div>" +
    "</div>" +
    '<button class="companion-avatar" type="button" aria-controls="companionDialogue" aria-expanded="false">' +
      '<canvas class="companion-canvas" aria-hidden="true"></canvas>' +
      '<span class="companion-sr-only">Talk to ' + escapeText(displayName) + "</span>" +
    "</button>" +
    '<button class="companion-show" type="button">Show guide</button>';
  document.body.appendChild(host);

  var line = host.querySelector(".companion-line");
  var avatar = host.querySelector(".companion-avatar");
  var dialogue = host.querySelector(".companion-dialogue");
  var voiceButton = host.querySelector(".companion-voice");
  var hideButton = host.querySelector(".companion-hide");
  var showButton = host.querySelector(".companion-show");
  var dialogueTimer = 0;
  var walkTimer = 0;
  var idleTimer = 0;
  var lastDialogueAt = 0;
  var activeTopic = page;
  var voiceEnabled = false;
  var currentX = -100;
  var hidden = false;
  var characterLoading = false;
  var characterReady = false;
  var characterRenderer = null;
  var characterScene = null;
  var characterCamera = null;
  var characterModel = null;
  var characterFrame = 0;
  var characterLastFrame = 0;
  var characterBlinkAt = 3.5;
  var characterBlinkUntil = 0;
  var characterCanvas = host.querySelector(".companion-canvas");
  var resolveCharacterReady;
  var characterInitializationSettled = false;
  host.characterReadyPromise = new Promise(function (resolve) {
    resolveCharacterReady = resolve;
  });

  function reportCharacterReady(result) {
    if (characterInitializationSettled) return;
    characterInitializationSettled = true;
    resolveCharacterReady(result);
  }

  function makeLoft(THREE, rings, material, segments) {
    var positions = [];
    var indices = [];
    var ringCount = rings.length;
    var sideCount = segments || 24;
    rings.forEach(function (ring) {
      for (var i = 0; i < sideCount; i += 1) {
        var angle = i / sideCount * Math.PI * 2;
        positions.push(
          (ring[3] || 0) + Math.cos(angle) * ring[1],
          ring[0],
          (ring[4] || 0) + Math.sin(angle) * ring[2]
        );
      }
    });
    for (var row = 0; row < ringCount - 1; row += 1) {
      for (var column = 0; column < sideCount; column += 1) {
        var next = (column + 1) % sideCount;
        var lower = row * sideCount + column;
        var lowerNext = row * sideCount + next;
        var upper = (row + 1) * sideCount + column;
        var upperNext = (row + 1) * sideCount + next;
        indices.push(lower, upper, lowerNext, lowerNext, upper, upperNext);
      }
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    var mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function addEllipsoid(THREE, parent, material, position, scale) {
    var mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addTube(THREE, parent, points, radius, material) {
    var curve = new THREE.CatmullRomCurve3(points.map(function (point) {
      return new THREE.Vector3(point[0], point[1], point[2]);
    }));
    var mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, radius, 6, false), material);
    parent.add(mesh);
    return mesh;
  }

  function makePoloBadge(THREE) {
    var canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    var context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D context is unavailable for the polo badge.");
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#f4f3ec";
    context.font = "700 76px Arial, sans-serif";
    context.textAlign = "center";
    context.fillText("NATIVE", 256, 186);
    context.font = "600 27px Arial, sans-serif";
    context.fillText("AGRO-PROJECTS", 256, 224);
    context.strokeStyle = "#6b9b42";
    context.lineWidth = 12;
    context.beginPath();
    context.arc(256, 74, 46, Math.PI, 0);
    context.stroke();
    context.fillStyle = "#6b9b42";
    context.beginPath();
    context.ellipse(237, 86, 13, 30, -0.6, 0, Math.PI * 2);
    context.ellipse(274, 86, 13, 30, 0.6, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#d6ac47";
    context.beginPath();
    context.arc(256, 65, 10, 0, Math.PI * 2);
    context.fill();
    var texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 2;
    return texture;
  }

  function buildCharacter(THREE, scene) {
    var root = new THREE.Group();
    scene.add(root);
    scene.add(new THREE.HemisphereLight(0xffe6d2, 0x263246, 1.7));

    var keyLight = new THREE.DirectionalLight(0xffe8d1, 2.7);
    keyLight.position.set(-2.8, 4.5, 4);
    scene.add(keyLight);
    var fillLight = new THREE.DirectionalLight(0x92b9ff, 1.05);
    fillLight.position.set(3.2, 2.4, 2.2);
    scene.add(fillLight);
    var rimLight = new THREE.DirectionalLight(0xffffff, 1.4);
    rimLight.position.set(0.5, 3.8, -3);
    scene.add(rimLight);

    function material(color, roughness, extra) {
      var options = { color: color, roughness: roughness === undefined ? 0.72 : roughness };
      if (extra) Object.keys(extra).forEach(function (key) { options[key] = extra[key]; });
      return new THREE.MeshStandardMaterial(options);
    }

    var skin = material(0x89543e, 0.78);
    var skinLight = material(0x9b6248, 0.8);
    var skinShadow = material(0x58372e, 0.88);
    var hair = material(0x11110f, 0.9);
    var eyesWhite = material(0xe9e1d7, 0.42);
    var iris = material(0x351b12, 0.36);
    var pupil = material(0x100b09, 0.32);
    var trouser = material(0x202327, 0.82);
    var trouserLight = material(0x303438, 0.78);
    var shoe = material(0x111416, 0.55);
    var shoeDetail = material(0x55585a, 0.52);
    var shoeBlue = material(0x267dba, 0.5, { metalness: 0.08 });
    var shirt = material(0x111416, 0.7);
    var shirtLight = material(0x282d2e, 0.74);
    var gold = material(0xc9a257, 0.5, { metalness: 0.18 });
    var mouthMaterial = material(0x4b2925, 0.8);

    var shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 64;
    shadowCanvas.height = 64;
    var shadowContext = shadowCanvas.getContext("2d");
    if (!shadowContext) throw new Error("Canvas 2D context is unavailable for the character shadow.");
    var gradient = shadowContext.createRadialGradient(32, 32, 2, 32, 32, 31);
    gradient.addColorStop(0, "rgba(0,0,0,0.34)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    shadowContext.fillStyle = gradient;
    shadowContext.fillRect(0, 0, 64, 64);
    var shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    var floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 0.42),
      new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = 0.012;
    root.add(floorShadow);

    var trousers = new THREE.Group();
    trousers.position.y = 0.88;
    root.add(trousers);
    trousers.add(makeLoft(THREE, [
      [-0.08, 0.31, 0.23], [0.02, 0.34, 0.24], [0.12, 0.33, 0.23]
    ], trouser, 28));
    var legs = [];
    [-1, 1].forEach(function (side) {
      var hip = new THREE.Group();
      hip.position.set(side * 0.165, 0.04, 0);
      trousers.add(hip);
      hip.add(makeLoft(THREE, [
        [-0.42, 0.092, 0.105], [-0.34, 0.112, 0.13], [-0.18, 0.135, 0.15], [0.02, 0.135, 0.145]
      ], trouser, 20));
      var knee = new THREE.Group();
      knee.position.y = -0.37;
      hip.add(knee);
      knee.add(makeLoft(THREE, [
        [-0.44, 0.075, 0.09], [-0.31, 0.095, 0.105], [-0.12, 0.105, 0.115], [0.06, 0.092, 0.1]
      ], trouser, 20));
      addEllipsoid(THREE, knee, trouserLight, [0, -0.22, 0.087], [0.034, 0.18, 0.014]);
      addEllipsoid(THREE, hip, trouserLight, [side * 0.095, -0.25, 0.08], [0.03, 0.1, 0.035]);
      addEllipsoid(THREE, hip, shoe, [0, -0.79, 0.095], [0.115, 0.075, 0.22]);
      addEllipsoid(THREE, hip, shoeBlue, [0, -0.842, 0.095], [0.119, 0.031, 0.225]);
      addTube(THREE, hip, [[-0.085, -0.78, 0.2], [0, -0.8, 0.25], [0.085, -0.78, 0.2]], 0.008, shoeDetail);
      legs.push({ hip: hip, knee: knee });
    });

    var torso = new THREE.Group();
    torso.name = "guide-torso";
    torso.position.y = 0.88;
    root.add(torso);
    var outfit = new THREE.Group();
    torso.add(outfit);
    outfit.add(makeLoft(THREE, [
      [0.0, 0.32, 0.225], [0.08, 0.365, 0.255], [0.24, 0.36, 0.26],
      [0.42, 0.405, 0.27], [0.59, 0.45, 0.25], [0.72, 0.345, 0.205], [0.79, 0.19, 0.15]
    ], shirt, 32));
    outfit.add(makeLoft(THREE, [
      [0.0, 0.365, 0.26], [0.035, 0.365, 0.26]
    ], shirtLight, 32));

    var collarLeft = new THREE.Shape();
    collarLeft.moveTo(-0.15, 0.76);
    collarLeft.lineTo(-0.015, 0.755);
    collarLeft.lineTo(-0.065, 0.59);
    collarLeft.lineTo(-0.19, 0.69);
    collarLeft.closePath();
    var collarRight = new THREE.Shape();
    collarRight.moveTo(0.15, 0.76);
    collarRight.lineTo(0.015, 0.755);
    collarRight.lineTo(0.065, 0.59);
    collarRight.lineTo(0.19, 0.69);
    collarRight.closePath();
    [collarLeft, collarRight].forEach(function (shape) {
      var collar = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }), shirtLight);
      collar.position.z = 0.175;
      outfit.add(collar);
    });
    addTube(THREE, outfit, [[0, 0.55, 0.28], [0, 0.43, 0.28], [0.008, 0.32, 0.265]], 0.009, shirtLight);
    [0.49, 0.39].forEach(function (y) {
      addEllipsoid(THREE, outfit, gold, [0.008, y, 0.28], [0.009, 0.009, 0.005]);
    });

    var badgeMaterial = new THREE.MeshBasicMaterial({
      map: makePoloBadge(THREE),
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    var badge = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.128), badgeMaterial);
    badge.position.set(-0.225, 0.46, 0.305);
    outfit.add(badge);

    var arms = [];
    [-1, 1].forEach(function (side) {
      var shoulder = new THREE.Group();
      shoulder.position.set(side * 0.405, 0.64, 0);
      torso.add(shoulder);
      shoulder.add(makeLoft(THREE, [
        [-0.48, 0.083, 0.09], [-0.34, 0.105, 0.115], [-0.16, 0.125, 0.13], [0.02, 0.145, 0.14]
      ], skin, 20));
      shoulder.add(makeLoft(THREE, [
        [-0.31, 0.103, 0.117], [-0.22, 0.12, 0.13], [-0.04, 0.145, 0.145], [0.015, 0.142, 0.14]
      ], shirt, 20));
      var forearm = new THREE.Group();
      forearm.position.y = -0.39;
      shoulder.add(forearm);
      forearm.add(makeLoft(THREE, [
        [-0.4, 0.067, 0.075], [-0.28, 0.082, 0.09], [-0.12, 0.092, 0.1], [0.02, 0.087, 0.09]
      ], skin, 20));
      addEllipsoid(THREE, forearm, skinLight, [0, -0.41, 0.015], [0.075, 0.09, 0.072]);
      var wrist = new THREE.Group();
      wrist.position.y = -0.41;
      wrist.position.z = 0.015;
      forearm.add(wrist);
      addEllipsoid(THREE, wrist, skinLight, [0, 0, 0], [0.075, 0.09, 0.072]);
      var fingers = new THREE.Group();
      wrist.add(fingers);
      [-0.045, -0.015, 0.015, 0.045].forEach(function (x, index) {
        var length = 0.09 - Math.abs(index - 1.5) * 0.012;
        var finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, length, 3, 6), skin);
        finger.position.set(x, -0.08 - length * 0.48, 0.018);
        fingers.add(finger);
      });
      addEllipsoid(THREE, fingers, skin, [side * -0.066, -0.035, 0.02], [0.026, 0.052, 0.028]);
      var pointingFinger = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.105, 3, 6), skinLight);
      pointingFinger.rotation.x = Math.PI / 2;
      pointingFinger.position.set(0.035, -0.015, 0.095);
      wrist.add(pointingFinger);
      pointingFinger.visible = false;
      arms.push({
        shoulder: shoulder,
        forearm: forearm,
        wrist: wrist,
        fingers: fingers,
        pointingFinger: pointingFinger
      });
    });

    var neck = addEllipsoid(THREE, root, skin, [0, 1.59, 0], [0.13, 0.18, 0.13]);
    neck.rotation.z = 0.02;
    var head = new THREE.Group();
    head.position.set(0, 1.79, 0);
    root.add(head);
    head.add(makeLoft(THREE, [
      [-0.27, 0.145, 0.15], [-0.21, 0.205, 0.19], [-0.08, 0.24, 0.22],
      [0.09, 0.235, 0.215], [0.27, 0.205, 0.19], [0.39, 0.145, 0.145], [0.43, 0.085, 0.09]
    ], skin, 32));
    addEllipsoid(THREE, head, skinLight, [-0.232, -0.005, 0.004], [0.052, 0.078, 0.054]);
    addEllipsoid(THREE, head, skinLight, [0.232, -0.005, 0.004], [0.052, 0.078, 0.054]);
    var hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, 1.72),
      hair
    );
    hairCap.position.set(0, 0.24, 0);
    hairCap.scale.set(0.244, 0.225, 0.224);
    head.add(hairCap);
    addEllipsoid(THREE, head, hair, [-0.22, 0.11, 0.005], [0.025, 0.11, 0.075]);
    addEllipsoid(THREE, head, hair, [0.22, 0.11, 0.005], [0.025, 0.11, 0.075]);

    var eyes = [];
    var brows = [];
    [-1, 1].forEach(function (side) {
      var eye = new THREE.Group();
      eye.position.set(side * 0.092, 0.088, 0.177);
      head.add(eye);
      addEllipsoid(THREE, eye, eyesWhite, [0, 0, 0], [0.051, 0.031, 0.025]);
      addEllipsoid(THREE, eye, iris, [0, -0.001, 0.021], [0.019, 0.022, 0.009]);
      addEllipsoid(THREE, eye, pupil, [0, -0.001, 0.028], [0.009, 0.014, 0.005]);
      addEllipsoid(THREE, eye, eyesWhite, [-0.005, 0.007, 0.032], [0.004, 0.004, 0.002]);
      eyes.push(eye);
      var brow = new THREE.Group();
      brow.position.set(side * 0.092, 0.151, 0.198);
      head.add(brow);
      addTube(THREE, brow, [[-0.065, 0, 0], [0, 0.014, 0], [0.065, 0, 0]], 0.013, hair);
      brows.push({ group: brow, side: side });
    });
    head.add(makeLoft(THREE, [
      [-0.075, 0.013, 0.017, 0, 0.205],
      [-0.02, 0.028, 0.035, 0, 0.22],
      [0.025, 0.021, 0.029, 0, 0.214],
      [0.075, 0.012, 0.014, 0, 0.19]
    ], skinLight, 16));
    var mouth = addEllipsoid(THREE, head, mouthMaterial, [0, -0.105, 0.195], [0.048, 0.014, 0.012]);
    addTube(THREE, head, [[-0.06, -0.092, 0.194], [-0.03, -0.071, 0.204], [0, -0.065, 0.207], [0.03, -0.071, 0.204], [0.06, -0.092, 0.194]], 0.009, skinShadow);
    addEllipsoid(THREE, head, skinShadow, [0, -0.198, 0.157], [0.13, 0.055, 0.055]);
    addEllipsoid(THREE, head, skinShadow, [-0.135, -0.151, 0.145], [0.045, 0.07, 0.045]);
    addEllipsoid(THREE, head, skinShadow, [0.135, -0.151, 0.145], [0.045, 0.07, 0.045]);

    var laptop = new THREE.Group();
    var laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.025, 0.3), shoe);
    laptopBase.position.set(0, 0, 0.17);
    laptop.add(laptopBase);
    var laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.018), trouserLight);
    laptopScreen.position.set(0, 0.13, 0.025);
    laptop.add(laptopScreen);
    var laptopDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.405, 0.205), material(0x102039, 0.5, { emissive: 0x102039, emissiveIntensity: 0.35 }));
    laptopDisplay.position.set(0, 0.13, 0.035);
    laptop.add(laptopDisplay);
    laptop.position.set(0, 0.63, 0.37);
    laptop.visible = false;
    root.add(laptop);

    var breathingTrack = new THREE.NumberKeyframeTrack(
      "guide-torso.position[y]",
      [0, 1.5, 3],
      [0.88, 0.9, 0.88],
      THREE.InterpolateSmooth
    );
    var idleBreathing = new THREE.AnimationClip("Idle breathing", 3, [breathingTrack]);
    var mixer = new THREE.AnimationMixer(root);
    mixer.clipAction(idleBreathing).play();

    return {
      root: root,
      mixer: mixer,
      torso: torso,
      head: head,
      eyes: eyes,
      brows: brows,
      mouth: mouth,
      mouthBaseScale: { x: 0.048, y: 0.014 },
      legs: legs,
      arms: arms,
      laptop: laptop,
      shadow: floorShadow,
      shirt: outfit,
      trousers: trousers
    };
  }

  function updateCharacter(time, delta) {
    if (!characterModel) return;
    var state = host.getAttribute("data-state") || "idle";
    var movingLeft = state === "walk-left";
    var movingRight = state === "walk-right";
    var walking = movingLeft || movingRight;
    var waving = state === "waving" || state === "goodbye";
    var pointing = state === "pointing";
    var celebrating = state === "celebrating";
    var thinking = state === "thinking";
    var sitting = state === "sitting";
    var animated = !reduceMotion;
    var phase = time / 1000;
    var breath = animated ? Math.sin(phase * 2.1) : 0;
    var step = animated && walking ? Math.sin(phase * 8.2) : 0;

    characterModel.torso.scale.y = 1 + breath * 0.009;
    characterModel.torso.rotation.z = celebrating && animated ? Math.sin(phase * 7) * 0.035 : 0;
    characterModel.root.position.y = animated ? Math.abs(step) * 0.026 + breath * 0.007 : 0;
    var turning = state === "turning";
    var targetYaw = movingLeft ? -0.24 : movingRight ? 0.24 : turning && animated ? Math.sin(phase * 1.5) * 0.65 : 0;
    characterModel.root.rotation.y += (targetYaw - characterModel.root.rotation.y) * Math.min(1, (delta || 0.02) * 4);
    characterModel.head.rotation.y = -characterModel.root.rotation.y * 0.3;
    characterModel.head.rotation.z = thinking ? -0.075 : 0;
    characterModel.laptop.visible = sitting;
    characterModel.brows.forEach(function (brow) {
      brow.group.rotation.z = waving || celebrating ? brow.side * 0.13 : thinking ? -brow.side * 0.035 : 0;
    });

    characterModel.legs.forEach(function (leg, index) {
      var swing = step * (index === 0 ? 1 : -1);
      leg.hip.rotation.x = sitting ? -0.92 : swing * 0.43;
      leg.knee.rotation.x = sitting ? -0.9 : Math.max(0, swing) * 0.5;
    });
    characterModel.arms.forEach(function (arm, index) {
      var isRight = index === 1;
      var isGreetingArm = index === 0;
      var armSwing = animated && walking ? step * (isRight ? -0.26 : 0.26) : 0;
      arm.shoulder.rotation.x = armSwing;
      arm.shoulder.rotation.z = 0;
      arm.forearm.rotation.z = 0;
      arm.wrist.rotation.z = 0;
      arm.fingers.visible = !pointing || !isRight;
      arm.pointingFinger.visible = pointing && isRight;
      if (waving && isGreetingArm) {
        arm.shoulder.rotation.z = -2.35 + (animated ? Math.sin(phase * 2.2) * 0.025 : 0);
        arm.forearm.rotation.z = -0.88 + (animated ? Math.sin(phase * 5.2) * 0.12 : 0);
        arm.wrist.rotation.z = animated ? Math.sin(phase * 7) * 0.38 : 0;
      } else if (celebrating && isRight) {
        arm.shoulder.rotation.z = -2.05 + (animated ? Math.sin(phase * 5) * 0.08 : 0);
        arm.forearm.rotation.z = -0.7;
        arm.wrist.rotation.z = animated ? Math.sin(phase * 7) * 0.28 : 0;
      } else if (pointing && isRight) {
        arm.shoulder.rotation.z = -2.18;
        arm.forearm.rotation.z = -0.08;
      }
    });

    var blink = 1;
    if (animated) {
      if (phase > characterBlinkAt) {
        characterBlinkUntil = phase + 0.13;
        characterBlinkAt = phase + 2.8 + Math.random() * 3.6;
      }
      if (phase < characterBlinkUntil) blink = 0.08;
    }
    var expressiveEyes = waving || celebrating ? 1.28 : thinking ? 0.86 : 1;
    characterModel.eyes.forEach(function (eye) { eye.scale.y = blink * expressiveEyes; });
    var mouthOpen = state === "talking" && animated ?
      0.55 + Math.abs(Math.sin(phase * 12)) * 1.25 :
      waving || celebrating ? 1.5 : 0.82;
    characterModel.mouth.scale.y = characterModel.mouthBaseScale.y * mouthOpen;
    characterModel.mouth.scale.x = characterModel.mouthBaseScale.x * (waving || celebrating ? 1.2 : 1);
  }

  function drawCharacter() {
    if (characterRenderer && characterScene && characterCamera) {
      characterRenderer.render(characterScene, characterCamera);
    }
  }

  function animateCharacter(timestamp) {
    characterFrame = 0;
    if (!characterReady || hidden || document.visibilityState !== "visible") return;
    if (timestamp - characterLastFrame >= 33) {
      var delta = characterLastFrame ? Math.min((timestamp - characterLastFrame) / 1000, 0.06) : 0.033;
      characterLastFrame = timestamp;
      characterModel.mixer.update(delta);
      updateCharacter(timestamp, delta);
      drawCharacter();
    }
    characterFrame = window.requestAnimationFrame(animateCharacter);
  }

  function startCharacterAnimation() {
    if (!characterReady || hidden || document.visibilityState !== "visible") return;
    if (reduceMotion) {
      updateCharacter(performance.now(), 0.02);
      drawCharacter();
      return;
    }
    if (!characterFrame) characterFrame = window.requestAnimationFrame(animateCharacter);
  }

  function resizeCharacter() {
    if (!characterRenderer || !characterCamera) return;
    var width = Math.max(1, characterCanvas.clientWidth);
    var height = Math.max(1, characterCanvas.clientHeight);
    characterRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    characterRenderer.setSize(width, height, false);
    var frustumHeight = 3;
    var frustumWidth = Math.max(frustumHeight * width / height, 1.8);
    characterCamera.left = -frustumWidth / 2;
    characterCamera.right = frustumWidth / 2;
    characterCamera.top = frustumHeight / 2;
    characterCamera.bottom = -frustumHeight / 2;
    characterCamera.updateProjectionMatrix();
    drawCharacter();
  }

  function ensureCharacter() {
    if (characterLoading || characterReady) {
      startCharacterAnimation();
      return;
    }
    characterLoading = true;
    import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js").then(function (THREE) {
      characterScene = new THREE.Scene();
      characterModel = buildCharacter(THREE, characterScene);
      characterCamera = new THREE.OrthographicCamera(-1, 1, 1.3, -1.3, 0.1, 30);
      characterCamera.position.set(0, 1.25, 6);
      characterCamera.lookAt(0, 1.25, 0);
      characterRenderer = new THREE.WebGLRenderer({
        canvas: characterCanvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power"
      });
      characterRenderer.setClearColor(0x000000, 0);
      characterRenderer.outputColorSpace = THREE.SRGBColorSpace;
      characterRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      characterRenderer.toneMappingExposure = 1.12;
      characterReady = true;
      resizeCharacter();
      startCharacterAnimation();
      reportCharacterReady({ available: true });
    }).catch(function (error) {
      characterLoading = false;
      console.error("Portfolio guide could not initialize its Three.js character.", error);
      reportCharacterReady({ available: false, error: error });
    });
  }

  function storageGet(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch (error) {
      console.warn("Portfolio guide could not read session settings.", error);
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch (error) {
      console.warn("Portfolio guide could not save session settings.", error);
    }
  }

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function setState(state) {
    host.setAttribute("data-state", state);
    if (characterReady) {
      if (reduceMotion) {
        updateCharacter(performance.now(), 0.02);
        drawCharacter();
      } else {
        startCharacterAnimation();
      }
    }
  }

  host.setCharacterState = setState;

  function speak(text) {
    if (!voiceEnabled || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return;
    window.speechSynthesis.cancel();
    var utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = "en";
    window.speechSynthesis.speak(utterance);
  }

  function say(text, state, allowVoice, forceBubble) {
    if (hidden) return;
    line.textContent = text;
    if (state) setState(state);
    lastDialogueAt = Date.now();
    window.clearTimeout(dialogueTimer);
    if (forceBubble || !compactLayout) {
      host.classList.add("has-dialogue");
      avatar.setAttribute("aria-expanded", "true");
      dialogueTimer = window.setTimeout(function () {
        host.classList.remove("has-dialogue");
        avatar.setAttribute("aria-expanded", "false");
      }, 9000);
    } else {
      host.classList.remove("has-dialogue");
      avatar.setAttribute("aria-expanded", "false");
    }
    if (allowVoice) speak(text);
  }

  function moveTo(topicName) {
    var destination = topics[topicName] || topics[page] || topics.home;
    var maxLeft = Math.max(8, window.innerWidth - host.offsetWidth - 14);
    var nextX = maxLeft;
    host.setAttribute("data-side", "right");
    window.clearTimeout(walkTimer);
    if (!reduceMotion && Math.abs(nextX - currentX) > 18) {
      setState(nextX > currentX ? "walk-right" : "walk-left");
    }
    host.style.left = nextX + "px";
    currentX = nextX;
    walkTimer = window.setTimeout(function () {
      setState(destination.state);
    }, reduceMotion ? 0 : 780);
  }

  function scheduleIdle() {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(function () {
      if (document.visibilityState === "visible" && Date.now() - lastDialogueAt > 25000) {
        say("Hmm... I'll let you take a look around.", "looking");
      }
    }, 32000);
  }

  function topicFor(element) {
    if (element.matches(".explore-card")) {
      var link = element.getAttribute("href") || "";
      if (link.indexOf("projects") !== -1) return "projects";
      if (link.indexOf("about") !== -1) return "about";
      if (link.indexOf("lab") !== -1) return "lab";
    }
    if (element.matches(".proj")) return "projects";
    if (element.matches(".skill-category")) return "skills";
    if (page === "home" && element.matches(".home-details")) return "home";
    if (element.matches(".next-page")) {
      var nextLink = element.querySelector("a");
      if (nextLink && nextLink.href) {
        var target = nextLink.getAttribute("href");
        if (target.indexOf("contact") !== -1) return "contact";
        if (target.indexOf("skills") !== -1) return "skills";
        if (target.indexOf("projects") !== -1) return "projects";
      }
    }
    return page;
  }

  function observeSections() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(
      ".home-hero, .home-details, .page-heading, .page-block, .next-page, .explore-card, .proj, .skill-category"
    ));
    if (!nodes.length || typeof window.IntersectionObserver !== "function") return;

    var visibility = new Map();
    var observer = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visibility.set(entry.target, entry.intersectionRatio);
        else visibility.delete(entry.target);
      });
      var active = null;
      var highest = 0;
      visibility.forEach(function (ratio, element) {
        if (ratio > highest) {
          active = element;
          highest = ratio;
        }
      });
      if (!active) return;
      var nextTopic = topicFor(active);
      if (nextTopic === activeTopic) return;
      activeTopic = nextTopic;
      moveTo(nextTopic);
      if (Date.now() - lastDialogueAt > 12000) {
        var message = topics[nextTopic] || topics[page] || topics.home;
        say(message.line, null);
      }
    }, { threshold: [0.25, 0.5, 0.75], rootMargin: "-15% 0px -20% 0px" });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  function dismiss() {
    hidden = true;
    host.classList.add("is-hidden");
    host.classList.remove("has-dialogue");
    window.clearTimeout(dialogueTimer);
    if (characterFrame) {
      window.cancelAnimationFrame(characterFrame);
      characterFrame = 0;
    }
    storageSet("portfolio-guide-hidden", "1");
    showButton.focus();
  }

  host.dismissGuide = dismiss;

  var canSpeak = window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function";
  if (!canSpeak) {
    voiceButton.disabled = true;
    voiceButton.textContent = "Voice unavailable";
  } else {
    voiceEnabled = storageGet("portfolio-guide-voice") === "on";
    voiceButton.setAttribute("aria-pressed", String(voiceEnabled));
    voiceButton.textContent = voiceEnabled ? "Mute voice" : "Turn voice on";
  }

  voiceButton.addEventListener("click", function () {
    voiceEnabled = !voiceEnabled;
    voiceButton.setAttribute("aria-pressed", String(voiceEnabled));
    voiceButton.textContent = voiceEnabled ? "Mute voice" : "Turn voice on";
    storageSet("portfolio-guide-voice", voiceEnabled ? "on" : "off");
    if (!voiceEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
  });
  hideButton.addEventListener("click", dismiss);
  showButton.addEventListener("click", function () {
    hidden = false;
    host.classList.remove("is-hidden");
    storageSet("portfolio-guide-hidden", "0");
    moveTo(page);
    say(topic.line, null, false, true);
    ensureCharacter();
  });
  avatar.addEventListener("click", function () {
    say("Hey! You clicked me.", "waving", true, true);
    scheduleIdle();
  });

  document.addEventListener("click", function (event) {
    var card = event.target.closest && event.target.closest(".proj");
    if (!card || hidden) return;
    var title = card.querySelector(".case-identity h2") || card.querySelector("h3");
    var name = title ? title.textContent.trim() : "that project";
    var celebration = name === "TrustGuard AI";
    say(
      celebration ? "TrustGuard AI took second place at the MTC Cybersecurity Challenge. Pretty great team effort." :
        "Want a closer look at " + name + "? The Details button has the story.",
      celebration ? "celebrating" : "pointing",
      false,
      true
    );
    scheduleIdle();
  });

  window.addEventListener("scroll", scheduleIdle, { passive: true });
  window.addEventListener("resize", function () {
    moveTo(activeTopic);
    resizeCharacter();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      moveTo(activeTopic);
      scheduleIdle();
      startCharacterAnimation();
    } else if (characterFrame) {
      window.cancelAnimationFrame(characterFrame);
      characterFrame = 0;
    }
  });

  var loadingActive = window.PORTFOLIO_LOADING_ACTIVE === true;
  hidden = storageGet("portfolio-guide-hidden") === "1" && !loadingActive;
  if (loadingActive) {
    host.classList.remove("is-hidden");
    host.classList.add("inside-loading-screen");
    if (typeof window.PORTFOLIO_LOADING_REGISTER_GUIDE === "function") {
      window.PORTFOLIO_LOADING_REGISTER_GUIDE(host);
    }
    window.requestAnimationFrame(function () {
      setState("idle");
      ensureCharacter();
    });
  } else if (hidden) {
    host.classList.add("is-hidden");
  } else {
    if (!reduceMotion) host.style.left = "-100px";
    window.requestAnimationFrame(function () {
      moveTo(page);
      say(topic.line, null);
      scheduleIdle();
      ensureCharacter();
    });
    observeSections();
  }
})();
