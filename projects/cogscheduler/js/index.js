document.addEventListener("DOMContentLoaded", function () {
  // ---------- Interactive P-T-A-R Stage Explorer ----------
  var detailImg = document.getElementById("stage-detail-img");
  var methodDir = ((detailImg && detailImg.getAttribute("src")) || "./assets/method/x").replace(/\/[^/]+$/, "");

  var STAGES = {
    perceive: {
      badge: "STAGE 01 / 04",
      title: "Perceive — Perception & STMR Encoding",
      img: methodDir + "/02_perceive.png",
      alt: "Stage 1 Perceive: multi-UAV sensing, Bayesian belief fusion, zone urgency, and STMR encoding",
      caption: "<b>1 · Perceive.</b> Tactical UAVs report local observations to the CC-UAV for Bayesian belief fusion and infrastructure-aware zone-urgency scoring, then STMR encodes emergent fire incidents into typed Semantic, Topological, and Metric tags."
    },
    think: {
      badge: "STAGE 02 / 04",
      title: "Think — LLM-Based Cognitive Reasoning",
      img: methodDir + "/03_think.png",
      alt: "Stage 2 Think: two-call LLM reasoning for fire prioritization and UAV assignment with graceful degradation",
      caption: "<b>2 · Think.</b> Conditioned on domain guidance (LTM) and closed-loop feedback (STM), two schema-constrained LLM calls select the priority incident e* with bounded urgency β_LLM and the assigned UAV subset U_assign, with automatic graceful degradation on schema failure."
    },
    act: {
      badge: "STAGE 03 / 04",
      title: "Act — Bounded Semantic Modulation & UAV Dispatch",
      img: methodDir + "/04_act.png",
      alt: "Stage 3 Act: dynamic center tracking, bounded multiplicative Gaussian modulation, and DAG path planning",
      caption: "<b>3 · Act.</b> Dynamic center tracking follows the active fire cell closest to a safety zone, applying bounded multiplicative Gaussian modulation u′_i = ũ_i(1 + B_i) (sup u′_i / u_i^SOS ≤ C_max) for U_assign while remaining UAVs keep zone-urgency base utility ũ_i under DAG constraints."
    },
    reflect: {
      badge: "STAGE 04 / 04",
      title: "Reflect — Closed-Loop Re-Assessment & Feedback",
      img: methodDir + "/05_reflect.png",
      alt: "Stage 4 Reflect: event-driven triggers, protective guards, append-only STM, and live zone feedback",
      caption: "<b>4 · Reflect.</b> Event-driven triggers (new fire detection, zone threat proximity, or post-release re-planning) guarded by t_min, Δ_cool, and n_max feed an append-only Short-Term Memory (K_STM) and live zone damage state back into Think."
    }
  };

  var ORDER = ["perceive", "think", "act", "reflect"];
  var currentIdx = 0;

  var cards = Array.prototype.slice.call(document.querySelectorAll(".ptar-card.is-selectable"));
  var detailBadge = document.getElementById("stage-badge");
  var detailTitle = document.getElementById("stage-title");
  var detailCaption = document.getElementById("stage-detail-caption");
  var prevBtn = document.getElementById("stage-prev");
  var nextBtn = document.getElementById("stage-next");

  function setStage(stageKey) {
    var idx = ORDER.indexOf(stageKey);
    if (idx === -1 || !STAGES[stageKey]) return;
    currentIdx = idx;
    var cfg = STAGES[stageKey];

    cards.forEach(function (card) {
      var active = card.getAttribute("data-stage") === stageKey;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (detailBadge) detailBadge.textContent = cfg.badge;
    if (detailTitle) detailTitle.textContent = cfg.title;
    if (detailCaption) detailCaption.innerHTML = cfg.caption;

    if (detailImg && detailImg.getAttribute("src") !== cfg.img) {
      detailImg.classList.add("is-loading");
      var pre = new Image();
      pre.onload = function () {
        detailImg.src = cfg.img;
        detailImg.alt = cfg.alt;
        detailImg.classList.remove("is-loading");
      };
      pre.onerror = function () {
        detailImg.src = cfg.img;
        detailImg.alt = cfg.alt;
        detailImg.classList.remove("is-loading");
      };
      pre.src = cfg.img;
    }
  }

  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      setStage(card.getAttribute("data-stage"));
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setStage(card.getAttribute("data-stage"));
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      setStage(ORDER[(currentIdx + ORDER.length - 1) % ORDER.length]);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      setStage(ORDER[(currentIdx + 1) % ORDER.length]);
    });
  }

  // Preload remaining stage diagrams once page finishes initial paint
  window.addEventListener("load", function () {
    ORDER.slice(1).forEach(function (k) {
      var img = new Image();
      img.src = STAGES[k].img;
    });
  });

  // ---------- Lightbox for Method & Results Diagrams ----------
  var modal = document.getElementById("lightbox-modal");
  var modalImg = document.getElementById("lightbox-img");
  var modalCap = document.getElementById("lightbox-caption");
  var modalClose = document.getElementById("lightbox-close");

  function closeLightbox() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.classList || !target.classList.contains("zoomable-fig")) return;
    if (!modal || !modalImg) return;
    modalImg.src = target.currentSrc || target.src;
    modalImg.alt = target.alt || "";
    var fig = target.closest("figure");
    var cap = fig ? fig.querySelector("figcaption") : null;
    if (modalCap) modalCap.textContent = cap ? cap.textContent.replace("Click any diagram to enlarge", "").trim() : "";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  });

  if (modalClose) modalClose.addEventListener("click", closeLightbox);
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });

  // ---------- Copy BibTeX (zero dependencies) ----------
  var copyBtn = document.getElementById("copy-bibtex");
  var bibSrc = document.getElementById("bibtex-source");
  if (copyBtn && bibSrc) {
    copyBtn.addEventListener("click", function () {
      var text = bibSrc.textContent || "";
      function markCopied() {
        copyBtn.textContent = "Copied ✓";
        setTimeout(function () {
          copyBtn.textContent = "Copy BibTeX";
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
      function fallbackCopy() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          markCopied();
        } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  }
});
