(function () {
  "use strict";

  var seenKey = "ina-portfolio-intro-seen";
  var seenBefore = false;
  var storageAvailable = true;

  try {
    seenBefore = window.sessionStorage.getItem(seenKey) === "1";
  } catch (error) {
    storageAvailable = false;
    console.warn("The portfolio intro could not access session storage.", error);
  }

  if (seenBefore || (!storageAvailable && document.body.getAttribute("data-page") !== "home")) return;

  if (storageAvailable) {
    try {
      window.sessionStorage.setItem(seenKey, "1");
    } catch (error) {
      storageAvailable = false;
      console.warn("The portfolio intro could not save its session state.", error);
    }
  }

  window.PORTFOLIO_LOADING_ACTIVE = true;

  var startedAt = Date.now();
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var minimumDisplayMs = reduceMotion ? 0 : 900;
  var maximumWaitMs = 8000;
  var finishTimeout;
  var maximumTimeout;
  var finishing = false;
  var restored = false;
  var characterAvailable = false;
  var previousFocus = document.activeElement;
  var guide = null;
  var guideWasHidden = false;
  var inertTargets = [];
  var taskDefinitions = [
    { key: "projects", label: "Loading portfolio projects", icon: "▦" },
    { key: "environment", label: "Initializing 3D environment", icon: "◇" },
    { key: "assets", label: "Preparing website assets", icon: "◈" },
    { key: "experience", label: "Setting up experience", icon: "⌘" }
  ];
  var tasks = {};

  try {
    guideWasHidden = window.sessionStorage.getItem("portfolio-guide-hidden") === "1";
  } catch (error) {
    console.warn("The portfolio intro could not read the guide preference.", error);
  }

  var overlay = document.createElement("section");
  overlay.className = "portfolio-loading-screen";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "loading-title");
  overlay.innerHTML =
    '<div class="loading-shell">' +
      '<header class="loading-topline">' +
        '<div class="loading-brand">' +
          '<span class="loading-code" aria-hidden="true">&lt;/&gt;</span>' +
          '<p class="loading-eyebrow">SOFTWARE &amp; SYSTEMS ENGINEERING</p>' +
          '<h1 id="loading-title">INA <span>BARU</span></h1>' +
          '<p class="loading-tagline">BUILDING DIGITAL<br><strong>EXPERIENCES</strong></p>' +
          '<div class="loading-progress" role="progressbar" aria-label="Portfolio loading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
            '<div class="loading-progress-track"><span class="loading-progress-fill"></span></div>' +
            '<div class="loading-progress-meta"><span class="loading-status-message" aria-live="polite">Preparing creative workspace...</span><span class="loading-percent">0%</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="loading-welcome">Welcome to my portfolio<span></span></div>' +
      '</header>' +
      '<div class="loading-character-stage" aria-label="3D portfolio character">' +
        '<div class="loading-platform" aria-hidden="true"><span class="loading-platform-ring"></span><span class="loading-platform-ring"></span><span class="loading-platform-ring"></span><span class="loading-platform-glow"></span></div>' +
        '<div class="loading-character-fallback"><img src="assets/ina-baru-portrait.png" alt=""><p>The 3D preview is unavailable. Continuing to the portfolio.</p></div>' +
      '</div>' +
      '<aside class="loading-status-panel" aria-label="Loading status">' +
        '<div class="loading-panel-heading"><span>INITIALIZATION</span><span class="loading-task-count">0 / 4</span></div>' +
        '<ul class="loading-task-list" aria-live="polite"></ul>' +
      '</aside>' +
      '<button class="loading-skip" type="button">Skip intro <span aria-hidden="true">↗</span></button>' +
      '<footer class="loading-footer">' +
        '<svg class="loading-namibia" viewBox="0 0 84 48" role="img" aria-label="Namibia-inspired flag detail">' +
          '<rect x="1" y="1" width="82" height="46" rx="4" fill="#07142a" stroke="#6885a6" stroke-opacity=".55"/>' +
          '<path d="M3 4h78L3 44z" fill="#1361a6"/><path d="M81 4v40H3z" fill="#13785c"/>' +
          '<path d="M3 42 79 5" stroke="#f3f5f8" stroke-width="9"/><path d="M3 42 79 5" stroke="#c8394a" stroke-width="5"/>' +
          '<circle cx="18" cy="12" r="5" fill="#f3c64e"/><g stroke="#f3c64e" stroke-width="1"><path d="M18 4v-2m0 18v-2m-8-6H8m20 0h-2m-14-6-2-2m14 14-2-2m0-10 2-2m-14 14-2-2"/></g>' +
        '</svg>' +
        '<p>CODE <span>•</span> INNOVATE <span>•</span> BUILD</p>' +
      '</footer>' +
    '</div>';

  var taskList = overlay.querySelector(".loading-task-list");
  taskDefinitions.forEach(function (task) {
    tasks[task.key] = { status: "active", row: null };
    var row = document.createElement("li");
    row.className = "loading-task";
    row.dataset.status = "active";
    row.innerHTML =
      '<span class="loading-task-icon" aria-hidden="true">' + task.icon + '</span>' +
      '<span class="loading-task-label"></span>' +
      '<span class="loading-task-indicator" aria-hidden="true"></span>';
    row.querySelector(".loading-task-label").textContent = task.label;
    task.row = row;
    tasks[task.key].row = row;
    taskList.appendChild(row);
  });

  document.body.appendChild(overlay);
  Array.prototype.forEach.call(document.body.children, function (element) {
    if (element === overlay || element === guide || element.tagName === "SCRIPT") return;
    inertTargets.push({ element: element, wasInert: element.inert });
    element.inert = true;
  });

  var skipButton = overlay.querySelector(".loading-skip");
  var progressbar = overlay.querySelector(".loading-progress");
  var progressFill = overlay.querySelector(".loading-progress-fill");
  var percentLabel = overlay.querySelector(".loading-percent");
  var statusMessage = overlay.querySelector(".loading-status-message");
  var taskCount = overlay.querySelector(".loading-task-count");
  var stage = overlay.querySelector(".loading-character-stage");
  var guideRegistered = false;
  var statusMessages = [
    "Preparing creative workspace...",
    "Initializing portfolio...",
    "Loading projects...",
    "Preparing experience...",
    "Almost ready..."
  ];

  function updateProgress() {
    var completeCount = taskDefinitions.filter(function (task) {
      return tasks[task.key].status === "complete";
    }).length;
    var settledCount = taskDefinitions.filter(function (task) {
      return tasks[task.key].status === "complete" || tasks[task.key].status === "unavailable";
    }).length;
    var percent = Math.round((completeCount / taskDefinitions.length) * 100);
    progressFill.style.width = percent + "%";
    percentLabel.textContent = percent + "%";
    progressbar.setAttribute("aria-valuenow", String(percent));
    taskCount.textContent = completeCount + " / " + taskDefinitions.length;
    if (settledCount === taskDefinitions.length && completeCount !== taskDefinitions.length) {
      statusMessage.textContent = "Continuing with available features...";
    } else {
      statusMessage.textContent = statusMessages[completeCount];
    }
  }

  function setTask(key, status) {
    if (finishing || !tasks[key] || tasks[key].status === "complete" || tasks[key].status === "unavailable") return;
    tasks[key].status = status;
    tasks[key].row.dataset.status = status;
    updateProgress();
    maybeFinish();
  }

  function allTasksSettled() {
    return taskDefinitions.every(function (task) {
      return tasks[task.key].status === "complete" || tasks[task.key].status === "unavailable";
    });
  }

  function maybeFinish() {
    if (!allTasksSettled() || finishing || finishTimeout) return;
    var remaining = Math.max(0, minimumDisplayMs - (Date.now() - startedAt));
    finishTimeout = window.setTimeout(function () {
      finishTimeout = null;
      finish(false);
    }, remaining);
  }

  function restorePage() {
    if (restored) return;
    restored = true;
    document.removeEventListener("keydown", onKeydown);
    if (guide) {
      guide.inert = false;
      guide.classList.remove("inside-loading-screen");
      document.body.appendChild(guide);
      guide.style.left = "";
      window.dispatchEvent(new Event("resize"));
      if (guideWasHidden && typeof guide.dismissGuide === "function") {
        guide.dismissGuide();
      }
    }
    inertTargets.forEach(function (entry) {
      entry.element.inert = entry.wasInert;
    });
    document.documentElement.classList.remove("portfolio-loading-active");
    document.body.classList.remove("portfolio-loading-active");
    window.PORTFOLIO_LOADING_ACTIVE = false;
    if (window.PORTFOLIO_LOADING_REGISTER_GUIDE === registerGuide) {
      delete window.PORTFOLIO_LOADING_REGISTER_GUIDE;
    }
    overlay.remove();
    if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
  }

  function beginFade() {
    overlay.classList.add("is-leaving");
    window.setTimeout(restorePage, reduceMotion ? 50 : 750);
  }

  function finish(skip) {
    if (finishing) return;
    finishing = true;
    window.clearTimeout(finishTimeout);
    window.clearTimeout(maximumTimeout);
    if (!skip && characterAvailable && guide && typeof guide.setCharacterState === "function") {
      guide.setCharacterState("waving");
      window.setTimeout(beginFade, reduceMotion ? 0 : 750);
    } else {
      beginFade();
    }
  }

  function onKeydown(event) {
    if (event.key === "Escape") finish(true);
    if (event.key === "Tab") {
      event.preventDefault();
      skipButton.focus();
    }
  }

  skipButton.addEventListener("click", function () { finish(true); });
  document.addEventListener("keydown", onKeydown);
  overlay.addEventListener("transitionend", function (event) {
    if (event.target === overlay && overlay.classList.contains("is-leaving")) restorePage();
  });

  function registerGuide(characterGuide) {
    if (guideRegistered || finishing) return;
    guideRegistered = true;
    guide = characterGuide;
    guide.classList.remove("is-hidden");
    guide.classList.add("inside-loading-screen");
    guide.inert = true;
    guide.style.left = "";
    stage.appendChild(guide);
    if (typeof guide.setCharacterState === "function") guide.setCharacterState("idle");
    if (guide.characterReadyPromise && typeof guide.characterReadyPromise.then === "function") {
      guide.characterReadyPromise.then(function (result) {
        if (result && result.available) {
          characterAvailable = true;
          setTask("environment", "complete");
        } else {
          stage.classList.add("is-fallback");
          setTask("environment", "unavailable");
        }
      });
    } else {
      stage.classList.add("is-fallback");
      setTask("environment", "unavailable");
    }
  }
  window.PORTFOLIO_LOADING_REGISTER_GUIDE = registerGuide;
  var existingGuide = document.querySelector(".portfolio-companion");
  if (existingGuide) registerGuide(existingGuide);

  document.documentElement.classList.add("portfolio-loading-active");
  document.body.classList.add("portfolio-loading-active");
  skipButton.focus();

  if (window.PORTFOLIO_CONTENT_READY === true) {
    setTask("projects", "complete");
  } else {
    window.addEventListener("portfolio:content-ready", function () {
      setTask("projects", "complete");
    }, { once: true });
  }

  function markExperienceReady() {
    setTask("experience", "complete");
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", markExperienceReady, { once: true });
  } else {
    markExperienceReady();
  }

  function waitForImage(image) {
    if (image.complete) return Promise.resolve(image.naturalWidth === 0);
    return new Promise(function (resolve) {
      image.addEventListener("load", function () { resolve(false); }, { once: true });
      image.addEventListener("error", function () { resolve(true); }, { once: true });
    });
  }

  function waitForAssets() {
    var images = Array.prototype.filter.call(document.images, function (image) {
      if (image.getAttribute("loading") !== "lazy") return true;
      return image.getBoundingClientRect().top < window.innerHeight;
    });
    var imageResults = Promise.all(images.map(waitForImage));
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return Promise.all([imageResults, fontsReady]).then(function (results) {
      var failedImages = results[0].filter(Boolean).length;
      setTask("assets", failedImages ? "unavailable" : "complete");
    }).catch(function (error) {
      console.warn("Some portfolio assets could not be confirmed as ready.", error);
      setTask("assets", "unavailable");
    });
  }

  waitForAssets();
  maximumTimeout = window.setTimeout(function () {
    taskDefinitions.forEach(function (task) {
      if (tasks[task.key].status === "active") setTask(task.key, "unavailable");
    });
    maybeFinish();
  }, maximumWaitMs);
})();
