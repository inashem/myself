/* Renders the page from DATA, wires up navigation, skills, projects, timeline, terminal and theme. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Theme ---------- */
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("theme");
    if (saved) root.setAttribute("data-theme", saved);
    else root.setAttribute("data-theme", "dark");
  } catch (e) {}
  function currentTheme() {
    var t = root.getAttribute("data-theme");
    return t || "dark";
  }
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("theme", t); } catch (e) {}
  }
  var themeBtn = $("#themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }

  /* ---------- Hero ---------- */
  if ($("#heroName")) $("#heroName").textContent = DATA.name.replace(" J.", "");
  if ($("#heroTagline")) $("#heroTagline").textContent = DATA.tagline;
  if ($("#year")) $("#year").textContent = "© " + new Date().getFullYear();
  if ($("#stats")) {
    $("#stats").innerHTML = DATA.stats.map(function (s) {
      return '<div class="stat"><span>' + esc(s.k) + "</span><strong>" + esc(s.v) + "</strong></div>";
    }).join("");
  }

  /* ---------- About ---------- */
  if ($("#aboutText")) {
    $("#aboutText").innerHTML = DATA.about.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  if ($("#facts")) {
    $("#facts").innerHTML = DATA.facts.map(function (f) {
      return "<li><b>" + esc(f.k) + "</b>" + esc(f.v) + "</li>";
    }).join("");
  }

  /* ---------- Skills ---------- */
  if ($("#skillCategories")) {
    var categories = $("#skillCategories");
    DATA.skillGroups.forEach(function (group, index) {
      var groupSkills = DATA.skills.filter(function (s) { return s.group === group.name; });
      var number = index < 9 ? "0" + (index + 1) : String(index + 1);
      var skillCount = groupSkills.length
        ? groupSkills.length + (groupSkills.length === 1 ? " skill" : " skills")
        : (group.countLabel || "No frameworks listed");
      var card = el("details", "skill-category");
      var summary = el("summary", "skill-category-summary",
        '<span class="skill-category-index">' + number + '</span><span class="skill-category-heading"><strong>' +
        esc(group.name) + '</strong><small>' + esc(group.summary) + '</small></span><span class="skill-category-count">' +
        esc(skillCount) + '</span>');
      var content = el("div", "skill-category-content");
      var list = el("ul", "skill-list");

      groupSkills.forEach(function (skill) {
        list.appendChild(el("li", "", esc(skill.name)));
      });
      if (groupSkills.length) content.appendChild(list);
      content.appendChild(el("div", "skill-learning",
        '<strong>What I learned</strong><p>' + esc(group.learned) + "</p>"));
      card.appendChild(summary);
      card.appendChild(content);
      categories.appendChild(card);
    });

    var educationIndex = DATA.skillGroups.length + 1;
    var educationNumber = educationIndex < 10 ? "0" + educationIndex : String(educationIndex);
    var educationCard = el("details", "skill-category skill-education");
    educationCard.appendChild(el("summary", "skill-category-summary",
      '<span class="skill-category-index">' + educationNumber + '</span><span class="skill-category-heading"><strong>Education</strong>' +
      '<small>Formal study and the foundations behind my technical work.</small></span><span class="skill-category-count">' +
      DATA.education.length + (DATA.education.length === 1 ? " entry" : " entries") + "</span>"));
    educationCard.appendChild(el("div", "skill-category-content", DATA.education.map(function (item) {
      return '<article class="education-item"><div><strong>' + esc(item.title) + '</strong><span>' +
        esc(item.when) + '</span></div><b>' + esc(item.org) + '</b><p>' + esc(item.text) + "</p></article>";
    }).join("")));
    categories.appendChild(educationCard);
  }

  /* ---------- Projects ---------- */
  if ($("#projectGrid") && $("#projectDialog")) {
    var dlg = $("#projectDialog");
    var pg = $("#projectGrid");
    DATA.projects.forEach(function (p, index) {
      var number = index < 9 ? "0" + (index + 1) : String(index + 1);
      var b = el("article", "proj");
      var identity = el("div", "case-identity",
        '<span class="case-number">' + number + " / SELECTED WORK</span>" +
        '<span class="status">' + esc(p.status) + "</span>" +
        "<h2>" + esc(p.title) + "</h2>" +
        (p.role ? '<p class="case-role">' + esc(p.role) + "</p>" : ""));
      if (p.previewImage) {
        var image = el("img", "case-preview-image");
        image.src = p.previewImage;
        image.alt = "Screenshot of the AgriConnect development preview";
        image.loading = "lazy";
        identity.appendChild(image);
      }
      var content = el("div", "case-content",
        '<p class="case-summary">' + esc(p.blurb) + "</p>" +
        '<h3 class="case-section-title">Scope</h3>' +
        '<ul class="case-points">' + p.points.slice(0, 2).map(function (point) {
          return "<li>" + esc(point) + "</li>";
        }).join("") + "</ul>");
      if (p.tags.length) {
        content.appendChild(el("div", "tags", p.tags.map(function (tag) {
          return '<span class="tag">' + esc(tag) + "</span>";
        }).join("")));
      } else {
        content.appendChild(el("p", "case-undisclosed", "Technology stack not published."));
      }
      var actions = el("div", "proj-actions");
      var details = el("button", "btn btn-small btn-ghost", "Full case details");
      details.type = "button";
      details.setAttribute("aria-label", "View details for " + p.title);
      details.addEventListener("click", function () { openProject(p); });
      actions.appendChild(details);
      if (p.link) {
        var link = el("a", "btn btn-small", esc(p.linkLabel || "Open project"));
        link.href = p.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        actions.appendChild(link);
      }
      content.appendChild(actions);
      b.appendChild(identity);
      b.appendChild(content);
      pg.appendChild(b);
    });
    function openProject(p) {
      $("#pdBody").innerHTML =
        '<span class="status">' + esc(p.status) + '</span><h2 id="pdTitle">' + esc(p.title) + "</h2>" +
        (p.role ? '<p class="case-role">' + esc(p.role) + "</p>" : "") +
        "<p>" + esc(p.blurb) + '</p><h3 class="case-section-title">Project notes</h3><ul>' +
        p.points.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        (p.tags.length ? '<h3 class="case-section-title">Technologies and focus</h3><div class="tags">' +
          p.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" :
          '<p class="case-undisclosed">Technology stack not published.</p>') +
        (p.link ? '<p><a class="btn" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || "Open project") + '</a></p>' : "");
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    }
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* ---------- Timeline ---------- */
  if ($("#timeline")) {
    function renderTimeline(kind) {
      $("#timeline").innerHTML = DATA[kind].map(function (x) {
        return '<li><span class="when">' + esc(x.when) + "</span><h3>" + esc(x.title) + "</h3><div>" + esc(x.org) + "</div><p>" + esc(x.text) + "</p></li>";
      }).join("");
    }
    renderTimeline("experience");
    $$("#journey .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("#journey .chip").forEach(function (c) { c.classList.toggle("active", c === b); });
        renderTimeline(b.getAttribute("data-tab"));
      });
    });
  }

  /* ---------- Contact ---------- */
  var cl = $("#contactList");
  if (cl) DATA.contact.forEach(function (c) {
    var icons = {
      "Email": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3z"></path><path d="m3 6 9 7 9-7"></path></svg>',
      "Phone / WhatsApp": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z"></path><path d="M8.5 8.5c.5 3 2 4.5 5 5l1-1.5 2 1c-.2 2-1.4 2.5-3.1 2.1-3.1-.7-5.5-3.1-6.2-6.2-.4-1.7.1-2.9 2.1-3.1l1 2Z"></path></svg>',
      "GitHub": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.67c-2.78.61-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1.01.07 1.54 1.04 1.54 1.04.9 1.54 2.36 1.1 2.94.84.09-.65.35-1.1.64-1.35-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.99a9.58 9.58 0 0 1 2.5.34c1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.32.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"></path></svg>',
      "LinkedIn": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM11 9h4v2c1-1.5 2-2.3 4-2.3 2.7 0 4 1.8 4 5.1V20h-4v-5.2c0-1.7-.6-2.8-2.2-2.8-1.7 0-2.3 1.2-2.3 3V20h-4V9Z"></path></svg>'
    };
    var box = el("div", "contact",
      '<span class="contact-icon">' + (icons[c.label] || "") + '</span>' +
      "<b>" + esc(c.label) + "</b><strong class=\"contact-value\">" + esc(c.value) + "</strong>");
    var actions = el("div", "contact-actions");
    if (c.href) {
      var actionLabel = c.label === "Email" ? "Email Ina" :
        c.label === "Phone / WhatsApp" ? "Open WhatsApp" :
        c.label === "GitHub" ? "Open GitHub" :
        c.label === "LinkedIn" ? "Open LinkedIn" : "Open";
      var actionIcon = c.label === "Email"
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3z"></path><path d="m3 6 9 7 9-7"></path></svg>'
        : c.label === "Phone / WhatsApp"
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z"></path></svg>'
          : c.label === "GitHub"
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.67c-2.78.61-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1.01.07 1.54 1.04 1.54 1.04.9 1.54 2.36 1.1 2.94.84.09-.65.35-1.1.64-1.35-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68.1-.25.45-1.27-.1-2.65 0 0-.84-.27-2.75 1.02A9.58 9.58 0 0 1 12 6.99a9.58 9.58 0 0 1 2.5.34c1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.32.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"></path></svg>'
            : c.label === "LinkedIn"
              ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM11 9h4v2c1-1.5 2-2.3 4-2.3 2.7 0 4 1.8 4 5.1V20h-4v-5.2c0-1.7-.6-2.8-2.2-2.8-1.7 0-2.3 1.2-2.3 3V20h-4V9Z"></path></svg>'
              : "";
      var a = el("a", "btn btn-small", actionIcon + "<span>" + esc(actionLabel) + "</span>");
      a.href = c.href;
      if (c.href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
      actions.appendChild(a);
    }
    box.appendChild(actions);
    cl.appendChild(box);
  });

  /* ---------- Lab chooser ---------- */
  var labOptions = $$(".lab-option");
  if (labOptions.length) {
    labOptions.forEach(function (button) {
      button.addEventListener("click", function () {
        var target = button.getAttribute("data-lab-target");
        labOptions.forEach(function (option) {
          var active = option === button;
          option.classList.toggle("active", active);
          option.setAttribute("aria-pressed", String(active));
        });
        $$("[data-lab-panel]").forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-lab-panel") !== target;
        });
        if (target === "play") {
          var gameCanvas = $("#game");
          if (gameCanvas) gameCanvas.focus();
        } else {
          var terminalInput = $("#termIn");
          if (terminalInput) terminalInput.focus();
        }
      });
    });
  }

  /* ---------- Nav highlight ---------- */
  var page = document.body.getAttribute("data-page");
  $$("#nav a").forEach(function (a) {
    var linkedPage = a.getAttribute("data-page-link");
    if (linkedPage === page) a.classList.add("on");
    if (linkedPage === "skills") a.textContent = "Technical Skills";
    if (linkedPage === "journey") a.textContent = "Experience";
  });
  var nav = $("#nav");
  if (nav) {
    var topbar = nav.closest(".topbar");
    if (topbar) {
      var menuButton = el("button", "menu-toggle",
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="menu-line-top" d="M4 6h16"></path><path class="menu-line-middle" d="M4 12h16"></path><path class="menu-line-bottom" d="M4 18h16"></path></svg>');
      var menuMedia = window.matchMedia("(max-width: 900px)");
      var menuOpen = false;
      menuButton.type = "button";
      menuButton.id = "menuToggle";
      menuButton.setAttribute("aria-controls", "nav");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open main menu");
      topbar.insertBefore(menuButton, nav);

      function syncMenu() {
        var compact = menuMedia.matches;
        menuButton.hidden = !compact;
        if (compact) {
          nav.hidden = !menuOpen;
          menuButton.setAttribute("aria-expanded", String(menuOpen));
          menuButton.setAttribute("aria-label", menuOpen ? "Close main menu" : "Open main menu");
        } else {
          menuOpen = false;
          nav.hidden = false;
          menuButton.setAttribute("aria-expanded", "false");
          menuButton.setAttribute("aria-label", "Open main menu");
        }
      }

      function closeMenu() {
        if (!menuOpen) return;
        menuOpen = false;
        syncMenu();
      }

      menuButton.addEventListener("click", function () {
        menuOpen = !menuOpen;
        syncMenu();
        if (menuOpen) {
          var firstLink = $("a", nav);
          if (firstLink) firstLink.focus();
        }
      });
      nav.addEventListener("click", function (event) {
        if (event.target.closest && event.target.closest("a")) closeMenu();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && menuOpen) {
          closeMenu();
          menuButton.focus();
        }
      });
      if (typeof menuMedia.addEventListener === "function") menuMedia.addEventListener("change", syncMenu);
      else if (typeof menuMedia.addListener === "function") menuMedia.addListener(syncMenu);
      syncMenu();
    }
  }

  var footer = $(".foot .wrap");
  if (footer) {
    var socials = el("div", "footer-socials");
    DATA.contact.forEach(function (item) {
      if (item.label !== "GitHub" && item.label !== "LinkedIn") return;
      var icon = item.label === "GitHub"
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.67c-2.78.61-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1.01.07 1.54 1.04 1.54 1.04.9 1.54 2.36 1.1 2.94.84.09-.65.35-1.1.64-1.35-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.99a9.58 9.58 0 0 1 2.5.34c1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.32.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"></path></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z"></path><path d="M8 10v7m0-10v.1M12 17v-4a3 3 0 0 1 6 0v4"></path></svg>';
      var link = el("a", "footer-social-link", icon + "<span>" + esc(item.label) + "</span>");
      link.href = item.href;
      link.target = "_blank";
      link.rel = "noopener";
      link.setAttribute("aria-label", item.label + " profile");
      socials.appendChild(link);
    });
    var footerNote = $(".footer-note", footer);
    if (socials.childNodes.length && footerNote) footer.insertBefore(socials, footerNote);
  }

  /* ---------- Terminal ---------- */
  var out = $("#termOut"), input = $("#termIn"), form = $("#termForm");
  if (out && input && form) {
  var history = [], hi = 0;
  function print(text, cls) {
    var d = el("div", cls || "");
    d.innerHTML = text;
    out.appendChild(d);
    out.scrollTop = out.scrollHeight;
  }
  function table(rows) {
    return rows.map(function (r) { return esc(r); }).join("\n");
  }
  var commands = {
    help: function () {
      return table([
        "Commands:",
        "  about        who I am",
        "  skills       what I work with",
        "  projects     things I have built",
        "  experience   work history",
        "  education    studies",
        "  contact      how to reach me",
        "  cv           open my CV page",
        "  game         jump to the egg game",
        "  theme        switch light and dark",
        "  whoami       short version",
        "  clear        clear the screen"
      ]);
    },
    about: function () { return DATA.about.map(esc).join("\n\n"); },
    whoami: function () { return esc(DATA.name + ", " + DATA.location + ". " + DATA.tagline); },
    skills: function () {
      return DATA.skills.map(function (s) { return esc(s.name) + " (" + esc(s.group) + ")"; }).join("\n");
    },
    projects: function () {
      return DATA.projects.map(function (p, i) { return (i + 1) + ". " + esc(p.title) + " (" + esc(p.status) + ")\n   " + esc(p.blurb); }).join("\n");
    },
    experience: function () {
      return DATA.experience.map(function (x) { return esc(x.title + " @ " + x.org + " [" + x.when + "]\n   " + x.text); }).join("\n");
    },
    education: function () {
      return DATA.education.map(function (x) { return esc(x.title + " @ " + x.org + " [" + x.when + "]\n   " + x.text); }).join("\n");
    },
    contact: function () {
      return DATA.contact.map(function (c) { return esc((c.label + ":            ").slice(0, 18) + c.value); }).join("\n");
    },
    cv: function () { window.open("cv.html", "_blank"); return "Opening cv.html ..."; },
    game: function () { location.hash = "#play"; return "Scroll position moved to the game. Good luck."; },
    theme: function () { setTheme(currentTheme() === "dark" ? "light" : "dark"); return "Theme switched."; },
    clear: function () { out.innerHTML = ""; return null; },
    sudo: function () { return "Nice try. You are not in the sudoers file. This incident will not be reported."; },
    ls: function () { return "about  skills  projects  experience  education  contact  cv.html  game"; }
  };
  print("Welcome. Type <b>help</b> to see what I can do.", "dim");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var raw = input.value.trim();
    input.value = "";
    if (!raw) return;
    history.push(raw); hi = history.length;
    print('<span class="cmd">ina@windhoek:~$</span> ' + esc(raw));
    var name = raw.split(/\s+/)[0].toLowerCase();
    if (commands[name]) {
      var res = commands[name]();
      if (res) print(res);
    } else {
      print("command not found: " + esc(name) + ". Type help.", "err");
    }
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") { if (hi > 0) { hi--; input.value = history[hi] || ""; } e.preventDefault(); }
    else if (e.key === "ArrowDown") { if (hi < history.length) { hi++; input.value = history[hi] || ""; } e.preventDefault(); }
    else if (e.key === "Tab") {
      e.preventDefault();
      var v = input.value.toLowerCase();
      if (!v) return;
      var m = Object.keys(commands).filter(function (k) { return k.indexOf(v) === 0; });
      if (m.length === 1) input.value = m[0];
    }
  });
  $("#term").addEventListener("click", function () { input.focus(); });
  }
  window.PORTFOLIO_CONTENT_READY = true;
})();
