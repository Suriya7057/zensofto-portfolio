document.addEventListener("DOMContentLoaded", function () {
  // Charging Bolt loader (home page only)
  var zsLoader = document.getElementById("zs-loader");
  if (zsLoader) {
  if (sessionStorage.getItem("zsShown")) {
    document.body.classList.add("zs-loaded");
    if (zsLoader.parentNode) zsLoader.parentNode.removeChild(zsLoader);
  } else {
    sessionStorage.setItem("zsShown", "1");
  var zsRaise = document.getElementById("zs-raise");
  var zsLine = document.getElementById("zs-line-fill");
  var zsPct = document.getElementById("zs-pct");
  var zsName = document.getElementById("zs-name");
  var zsTag = document.getElementById("zs-tagline");
  window.ZSglobeZoom = 2.4;
  document.body.classList.add("zs-loading");
  var zsStart = Date.now();
  var zsDone = false;
  var zsDur = 240;
  var zsHold = 2000;
  var zsStepMs = 60;
  var zsMilestones = [1, 25, 50, 100];
  function zsSet(p) {
    if (zsRaise) zsRaise.style.height = p + "%";
    if (zsLine) zsLine.style.width = p + "%";
    if (zsPct) zsPct.textContent = p + "%";
  }
  function zsAnim() {
    var elapsed = Date.now() - zsStart;
    var idx = Math.min(zsMilestones.length - 1, Math.floor(elapsed / zsStepMs));
    zsSet(zsMilestones[idx]);
    var u = Math.min(1, elapsed / (zsDur + zsHold));
    var e = u * u * (3 - 2 * u);
    window.ZSglobeZoom = 2.4 - 1.4 * e;
    if (!zsDone && elapsed < zsDur + zsHold) requestAnimationFrame(zsAnim);
  }
  function zsReveal() {
    zsSet(100);
    window.ZSglobeZoom = 1;
    document.body.classList.remove("zs-loading");
    document.body.classList.add("zs-loaded");
    if (zsName) zsName.classList.add("in");
    if (zsTag) zsTag.classList.add("in");
    setTimeout(function () {
      if (zsLoader) zsLoader.classList.add("done");
      setTimeout(function () {
        if (zsLoader && zsLoader.parentNode) zsLoader.parentNode.removeChild(zsLoader);
      }, 1200);
    }, 800);
  }
  function zsFinish() {
    if (zsDone) return;
    zsDone = true;
    var elapsed = Date.now() - zsStart;
    var wait = Math.max(0, zsDur - elapsed);
    setTimeout(function () {
      setTimeout(zsReveal, zsHold);
    }, wait);
  }
  zsAnim();
  window.addEventListener("load", zsFinish);
  setTimeout(zsFinish, zsDur);
  setTimeout(zsFinish, 3500);
    }
  }

  // Sticky header border
  var header = document.getElementById("site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav toggle
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Animated counters
  var counters = document.querySelectorAll(".counter");
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-target"), 10);
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Reveal on scroll
  var revealEls = document.querySelectorAll(".section, .stats-section");
  revealEls.forEach(function (el) {
    if (el.classList.contains("reveal")) return;
    el.classList.add("reveal");
    el.classList.add("reveal-ready");
  });

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          entry.target.querySelectorAll(".counter").forEach(animateCounter);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach(function (el) {
    io.observe(el);
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.classList.add("visible");
      el.querySelectorAll(".counter").forEach(animateCounter);
      io.unobserve(el);
    }
  });

  // Contact form client-side validation
  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      var name = form.querySelector("#name");
      var email = form.querySelector("#email");
      var message = form.querySelector("#message");
      var ok = true;

      [name, email, message].forEach(function (field) {
        if (field) {
          field.style.borderColor = "";
          if (!field.value.trim()) {
            field.style.borderColor = "#ff5f57";
            ok = false;
          }
        }
      });

      if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.style.borderColor = "#ff5f57";
        ok = false;
      }

      if (!ok) e.preventDefault();
    });
  }
});
