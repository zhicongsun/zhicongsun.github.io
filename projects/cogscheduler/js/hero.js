(function () {
  var video = document.getElementById("hero-video");
  var frame = document.getElementById("video-stage-frame");
  var pillsContainer = document.getElementById("chapter-pills");
  var scrubberTrack = document.getElementById("scrubber-track");
  var scrubberFill = document.getElementById("scrubber-fill");
  var hudTime = document.getElementById("hud-time");
  var toggleBtn = document.getElementById("hero-toggle");
  var replayBtn = document.getElementById("hero-replay");
  var captionEl = document.getElementById("hero-caption");
  var modeButtons = Array.prototype.slice.call(document.querySelectorAll(".mode-btn"));

  if (!video || !pillsContainer) return;

  var videoDir = (video.getAttribute("src") || "./assets/videos/x").replace(/\/[^/]+$/, "");

  var MODES = {
    full: {
      src: videoDir + "/CogScheduler-event-replay-en.mp4",
      duration: 66,
      caption: 'Conceptual walkthrough of the three scheduling paradigms on a two-fire WUI scenario, followed by logged 100-step benchmark outcomes from the matched ablation study.',
      chapters: [
        { title: "1 · Numerical Scheduler", sub: "Base utility chases B · Zone breached", start: 0, end: 12.0 },
        { title: "2 · Open-loop LLM", sub: "Reverts on release · A re-ignites", start: 12.0, end: 27.0 },
        { title: "3 · CogScheduler", sub: "01–03 modulated on A · 04 monitors B", start: 27.0, end: 56.0 },
        { title: "4 · Benchmark Result", sub: "Logged 100-step trial · 67% → 54% → 43%", start: 56.0, end: 66.0 }
      ]
    },
    core: {
      src: videoDir + "/Dispatch-to-reassignment-en.mp4",
      duration: 26,
      caption: 'Close-up of CogScheduler’s closed-loop <b>Perceive–Think–Act–Reflect</b> cycle: bounded utility modulation keeps assigned subset <b>01–03</b> suppressing Fire A while remaining UAV <b>04</b> maintains global monitoring on Fire B.',
      chapters: [
        { title: "1 · Subset Modulation", sub: "01–03 assigned to A · 04 monitors B", start: 0, end: 9.6 },
        { title: "2 · Post-release Trigger", sub: "STM & Reflect initiate re-planning", start: 9.6, end: 13.0 },
        { title: "3 · STMR Reassessment", sub: "B is crosswind decoy · A flares", start: 13.0, end: 19.0 },
        { title: "4 · Containment", sub: "01–03 suppress re-flare · Protected", start: 19.0, end: 26.0 }
      ]
    }
  };

  var currentMode = "full";
  var pillEls = [];

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function renderPills() {
    var cfg = MODES[currentMode];
    pillsContainer.innerHTML = "";
    pillEls = cfg.chapters.map(function (ch) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chapter-pill";
      btn.innerHTML =
        '<span class="chapter-pill-title">' + ch.title + "</span>" +
        '<span class="chapter-pill-sub">' + ch.sub + "</span>" +
        '<span class="chapter-pill-progress"></span>';
      btn.addEventListener("click", function () {
        seekTo(ch.start);
        video.play().catch(function () {});
      });
      pillsContainer.appendChild(btn);
      return btn;
    });
  }

  function seekTo(sec) {
    var dur = (isFinite(video.duration) && video.duration > 0) ? video.duration : MODES[currentMode].duration;
    video.currentTime = Math.max(0, Math.min(dur - 0.05, sec));
    syncUI();
  }

  function syncPlayState() {
    var paused = video.paused;
    if (frame) frame.classList.toggle("is-paused", paused);
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-label", paused ? "Play video" : "Pause video");
      toggleBtn.innerHTML = paused ? '<i class="fas fa-play"></i>' : '<i class="fas fa-pause"></i>';
    }
  }

  function syncUI() {
    var cfg = MODES[currentMode];
    var dur = (isFinite(video.duration) && video.duration > 0) ? video.duration : cfg.duration;
    var t = video.currentTime || 0;

    if (scrubberFill) {
      scrubberFill.style.width = Math.min(100, Math.max(0, (t / dur) * 100)).toFixed(2) + "%";
    }
    if (scrubberTrack) {
      scrubberTrack.setAttribute("aria-valuemax", String(Math.round(dur)));
      scrubberTrack.setAttribute("aria-valuenow", t.toFixed(1));
    }
    if (hudTime) {
      hudTime.textContent = formatTime(t) + " / " + formatTime(dur);
    }

    cfg.chapters.forEach(function (ch, idx) {
      var pill = pillEls[idx];
      if (!pill) return;
      var active = t >= ch.start && (t < ch.end || idx === cfg.chapters.length - 1);
      pill.classList.toggle("is-active", active);
      var bar = pill.querySelector(".chapter-pill-progress");
      if (bar) {
        var frac = active ? Math.min(1, Math.max(0, (t - ch.start) / (ch.end - ch.start))) : (t >= ch.end ? 1 : 0);
        bar.style.width = active ? (frac * 100).toFixed(1) + "%" : "0%";
      }
    });
  }

  function setMode(mode) {
    if (!MODES[mode] || mode === currentMode) return;
    currentMode = mode;
    modeButtons.forEach(function (btn) {
      var on = btn.getAttribute("data-mode") === mode;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (captionEl) captionEl.innerHTML = MODES[mode].caption;
    video.src = MODES[mode].src;
    video.currentTime = 0;
    renderPills();
    syncUI();
    video.play().catch(function () {});
  }

  modeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMode(btn.getAttribute("data-mode"));
    });
  });

  if (scrubberTrack) {
    var dragging = false;
    function scrubFromEvent(e) {
      var rect = scrubberTrack.getBoundingClientRect();
      var frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
      var dur = (isFinite(video.duration) && video.duration > 0) ? video.duration : MODES[currentMode].duration;
      seekTo(frac * dur);
    }
    scrubberTrack.addEventListener("pointerdown", function (e) {
      dragging = true;
      scrubberTrack.setPointerCapture(e.pointerId);
      scrubFromEvent(e);
    });
    scrubberTrack.addEventListener("pointermove", function (e) {
      if (dragging) scrubFromEvent(e);
    });
    scrubberTrack.addEventListener("pointerup", function () { dragging = false; });
    scrubberTrack.addEventListener("pointercancel", function () { dragging = false; });
    scrubberTrack.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        seekTo((video.currentTime || 0) + 2);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        seekTo((video.currentTime || 0) - 2);
      }
    });
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (video.paused) {
        video.play().catch(function () {});
      } else {
        video.pause();
      }
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      seekTo(0);
      video.play().catch(function () {});
    });
  }

  if (frame) {
    video.addEventListener("click", function () {
      frame.classList.toggle("hud-visible");
    });
  }

  video.addEventListener("timeupdate", syncUI);
  video.addEventListener("loadedmetadata", syncUI);
  video.addEventListener("play", syncPlayState);
  video.addEventListener("pause", syncPlayState);

  renderPills();
  syncPlayState();
  syncUI();
})();
