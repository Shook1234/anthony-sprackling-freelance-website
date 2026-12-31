/* ==========================================================================
   Anthony Sprackling — site behaviour
   Plain vanilla JS. Every feature is guarded so pages that don't contain a
   given component simply skip it.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Header: background on scroll ---------- */
  function initHeader() {
    var header = document.querySelector(".header");
    if (!header) return;
    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var toggle = document.querySelector(".menu-toggle");
    var menu = document.querySelector(".mobile-menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Smooth scrolling (Lenis) + same-page anchors ---------- */
  var lenis = null;

  function initSmoothScroll() {
    if (reduceMotion || typeof window.Lenis !== "function") return;

    lenis = new window.Lenis({
      duration: 1.1,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  function initAnchors() {
    document.addEventListener("click", function (e) {
      var link = e.target.closest ? e.target.closest("a") : null;
      if (!link) return;
      var href = link.getAttribute("href");
      if (!href || href.indexOf("#") === -1) return;

      var url;
      try {
        url = new URL(href, window.location.href);
      } catch (err) {
        return;
      }
      if (!url.hash || url.hash === "#") return;
      // Only hijack links pointing at the current page
      if (url.pathname !== window.location.pathname) return;

      var target = document.querySelector(url.hash);
      if (!target) return;

      e.preventDefault();
      if (lenis) {
        // Refresh Lenis's cached dimensions first — a stale height (e.g. after
        // lazy images / the Calendly iframe load) can otherwise overshoot to
        // the bottom of the page on mobile.
        if (typeof lenis.resize === "function") lenis.resize();
        lenis.scrollTo(target, { offset: -80, duration: 1.3 });
      } else {
        var top =
          target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({
          top: top,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      }
    });
  }

  /* ---------- Scroll reveals ---------- */
  function initReveals() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var delay = parseFloat(el.getAttribute("data-delay") || "0");
          setTimeout(function () {
            el.classList.add("is-visible");
          }, delay * 1000);
          io.unobserve(el);
        });
      },
      { rootMargin: "-10% 0px -10% 0px" }
    );

    items.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- Hero: word stagger + scroll drift ---------- */
  function initHero() {
    var hero = document.querySelector(".hero");
    if (!hero) return;

    // Stagger the headline words
    var words = hero.querySelectorAll(".word");
    words.forEach(function (w, i) {
      w.style.animationDelay = 0.15 + i * 0.07 + "s";
    });

    if (reduceMotion) return;

    var inner = hero.querySelector(".hero__inner");
    if (!inner) return;

    function onScroll() {
      var rect = hero.getBoundingClientRect();
      var height = hero.offsetHeight || 1;
      // progress 0 -> 1 as the hero scrolls out of view
      var progress = Math.min(1, Math.max(0, -rect.top / height));
      inner.style.transform = "translateY(" + progress * 140 + "px)";
      inner.style.opacity = String(Math.max(0, 1 - progress / 0.85));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Hero: changing words, a new one every 2.4s ---------- */
  function initDrive() {
    var words = document.querySelectorAll(".drive__words b");
    if (reduceMotion || words.length < 2) return;
    var current = 0;
    setInterval(function () {
      words[current].classList.remove("is-on");
      current = (current + 1) % words.length;
      words[current].classList.add("is-on");
    }, 2400);
  }

  /* ---------- Winning examples: moving rows + silent videos ---------- */
  function initAds() {
    var tracks = document.querySelectorAll(".ads__track");
    if (!tracks.length || reduceMotion) return;

    tracks.forEach(function (track) {
      // A second copy makes the loop seamless
      Array.prototype.slice.call(track.children).forEach(function (item) {
        var copy = item.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        track.appendChild(copy);
      });
      track.classList.add("is-moving");
    });

    if (!("IntersectionObserver" in window)) return;
    // Only the videos you can see are loaded and played
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (!entry.isIntersecting) {
          video.pause();
          return;
        }
        video.muted = true;
        var playing = video.play();
        if (playing && playing.catch) playing.catch(function () {});
      });
    });
    document.querySelectorAll(".ads__track video").forEach(function (video) {
      io.observe(video);
    });
  }

  /* ---------- Problem: pinned stacking accordion ---------- */
  function initProblem() {
    var section = document.querySelector(".problem");
    if (!section) return;
    var rows = section.querySelectorAll(".problem-row");
    if (!rows.length) return;

    // No pinning on small screens or with reduced motion: rows stay stacked and open,
    // so the summary box below flows normally instead of overlapping.
    if (reduceMotion) return;

    // Each drawing plays from the start every time it appears
    var drawings = section.querySelectorAll(".pv");
    var playing = -1;

    function rewind(drawing) {
      drawing.classList.add("is-rewound", "is-waiting");
      drawing.getBoundingClientRect(); // apply the rewind before it plays again
      drawing.classList.remove("is-rewound");
    }
    function play(drawing) {
      rewind(drawing);
      drawing.classList.remove("is-waiting");
    }
    drawings.forEach(rewind);

    // Small screens: each drawing sits under its own text
    if ("IntersectionObserver" in window) {
      var seen = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (section.classList.contains("is-enhanced")) return;
            var drawing = entry.target;
            if (!entry.isIntersecting) rewind(drawing);
            else if (entry.intersectionRatio >= 0.4 && drawing.classList.contains("is-waiting")) play(drawing);
          });
        },
        { threshold: [0, 0.4] }
      );
      drawings.forEach(function (drawing) {
        seen.observe(drawing);
      });
    } else {
      drawings.forEach(play);
    }

    function update() {
      var pinned = window.innerWidth >= 900;
      section.classList.toggle("is-enhanced", pinned);
      if (!pinned) {
        playing = -1;
        return;
      }
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight;
      var scrollable = section.offsetHeight - vh;
      if (scrollable <= 0) return;
      var progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      var active = Math.min(
        rows.length - 1,
        Math.max(0, Math.floor(progress * rows.length))
      );

      rows.forEach(function (row, i) {
        row.classList.toggle("is-revealed", i <= active);
        row.classList.toggle("is-active", i === active);
      });

      if (rect.top > vh || rect.bottom < 0) {
        // Off screen: ready to play again next time
        if (playing !== -1) drawings.forEach(rewind);
        playing = -1;
      } else if (active !== playing && rect.top < vh * 0.4 && rect.bottom > vh * 0.6) {
        playing = active;
        if (drawings[active]) play(drawings[active]);
      }
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------- Process: ball travelling the dashed loop ---------- */
  function initLoop() {
    var loop = document.querySelector(".loop");
    var ball = document.querySelector(".loop__ball");
    if (!loop || !ball || reduceMotion) return;

    var RADIUS = 44;
    var LOOP_MS = 18000;

    function perimeter(w, h, r) {
      var sx = Math.max(0, w - 2 * r);
      var sy = Math.max(0, h - 2 * r);
      var arc = (Math.PI * r) / 2;
      return 2 * sx + 2 * sy + 4 * arc;
    }

    function pointAt(dist, w, h, r) {
      var sx = Math.max(0, w - 2 * r);
      var sy = Math.max(0, h - 2 * r);
      var arc = (Math.PI * r) / 2;
      var d = dist;
      var a;
      if (d < sx) return { x: r + d, y: 0 };
      d -= sx;
      if (d < arc) {
        a = -Math.PI / 2 + (d / arc) * (Math.PI / 2);
        return { x: w - r + r * Math.cos(a), y: r + r * Math.sin(a) };
      }
      d -= arc;
      if (d < sy) return { x: w, y: r + d };
      d -= sy;
      if (d < arc) {
        a = (d / arc) * (Math.PI / 2);
        return { x: w - r + r * Math.cos(a), y: h - r + r * Math.sin(a) };
      }
      d -= arc;
      if (d < sx) return { x: w - r - d, y: h };
      d -= sx;
      if (d < arc) {
        a = Math.PI / 2 + (d / arc) * (Math.PI / 2);
        return { x: r + r * Math.cos(a), y: h - r + r * Math.sin(a) };
      }
      d -= arc;
      if (d < sy) return { x: 0, y: h - r - d };
      d -= sy;
      a = Math.PI + (d / arc) * (Math.PI / 2);
      return { x: r + r * Math.cos(a), y: r + r * Math.sin(a) };
    }

    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var w = loop.clientWidth;
      var h = loop.clientHeight;
      if (w && h) {
        var p = ((ts - start) % LOOP_MS) / LOOP_MS;
        var pt = pointAt(p * perimeter(w, h, RADIUS), w, h, RADIUS);
        ball.style.transform =
          "translate(" + pt.x + "px, " + pt.y + "px) translate(-50%, -50%)";
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Testimonials carousel ---------- */
  function initCarousel() {
    var carousel = document.querySelector(".carousel");
    if (!carousel) return;

    var slides = carousel.querySelectorAll(".slide");
    var dots = carousel.querySelectorAll(".dots button");
    var prev = document.querySelector(".carousel-prev");
    var next = document.querySelector(".carousel-next");
    if (!slides.length) return;

    var index = 0;
    var timer = null;
    var AUTO_MS = 7000;

    function show(i) {
      index = (i + slides.length) % slides.length;
      var len = slides.length;
      slides.forEach(function (s, n) {
        var isPrev = len > 2 && n === (index - 1 + len) % len;
        var isNext = len > 1 && n === (index + 1) % len;
        s.classList.toggle("is-active", n === index);
        s.classList.toggle("is-prev", n !== index && isPrev);
        s.classList.toggle("is-next", n !== index && isNext && !isPrev);
        s.setAttribute("aria-hidden", n === index ? "false" : "true");
      });
      dots.forEach(function (d, n) {
        d.classList.toggle("is-active", n === index);
        d.setAttribute("aria-selected", n === index ? "true" : "false");
      });
    }

    function startAuto() {
      if (reduceMotion || slides.length < 2) return;
      stopAuto();
      timer = setInterval(function () {
        show(index + 1);
      }, AUTO_MS);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    if (prev)
      prev.addEventListener("click", function () {
        show(index - 1);
        startAuto();
      });
    if (next)
      next.addEventListener("click", function () {
        show(index + 1);
        startAuto();
      });

    dots.forEach(function (d, n) {
      d.addEventListener("click", function () {
        show(n);
        startAuto();
      });
    });

    // Click a peeking neighbour to bring it forward.
    slides.forEach(function (s, n) {
      s.addEventListener("click", function () {
        if (n === index) return;
        show(n);
        startAuto();
      });
    });

    // Swipe left/right on touch screens.
    var stage = carousel.querySelector(".carousel__stage");
    if (stage) {
      var x0 = null;
      var y0 = null;
      stage.addEventListener("touchstart", function (e) {
        x0 = e.touches[0].clientX;
        y0 = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        var dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          show(index + (dx < 0 ? 1 : -1));
          startAuto();
        }
      }, { passive: true });
    }

    var section = carousel.closest("section");
    if (section) {
      section.addEventListener("mouseenter", stopAuto);
      section.addEventListener("mouseleave", startAuto);
    }

    show(0);
    startAuto();
  }

  /* ---------- FAQ accordion ---------- */
  function initFaq() {
    var items = document.querySelectorAll(".faq-item");
    if (!items.length) return;

    items.forEach(function (item) {
      var btn = item.querySelector(".faq-item__q");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  /* ---------- Contact form (Formspree) ---------- */
  function initForm() {
    var form = document.querySelector(".form");
    if (!form) return;
    var status = form.querySelector(".form__status");
    var button = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var endpoint = form.getAttribute("action");
      if (status) status.textContent = "";

      // The browser blocks empty required fields; this also catches a message of just spaces.
      var message = form.elements.message;
      if (message && !message.value.trim()) {
        if (status) status.textContent = "Please add a message so I know how I can help.";
        message.focus();
        return;
      }
      if (button) {
        button.disabled = true;
        button.textContent = "Sending…";
      }

      fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            if (status)
              status.textContent =
                "Thanks, your message is on its way. I'll be in touch soon.";
          } else {
            throw new Error("bad response");
          }
        })
        .catch(function () {
          if (status)
            status.textContent =
              "Something went wrong. Please email anthonysprackling@hotmail.com directly.";
        })
        .then(function () {
          if (button) {
            button.disabled = false;
            button.innerHTML = 'Send message <span class="arrow">→</span>';
          }
        });
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- Newsletter (Substack) ---------- */
  function initNewsletter() {
    var form = document.querySelector("[data-newsletter]");
    if (!form) return;
    var input = form.elements.email;
    var status = form.querySelector("[data-newsletter-status]");
    var button = form.querySelector("button");
    var buttonHtml = button.innerHTML;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        form.classList.add("is-error");
        status.textContent = "Please enter a valid email address.";
        input.focus();
        return;
      }

      form.classList.remove("is-error");
      button.disabled = true;
      button.textContent = "Subscribing...";

      // Substack doesn't allow reading the response cross-site, so send it and confirm.
      fetch(form.action, {
        method: "POST",
        mode: "no-cors",
        body: new URLSearchParams({ email: email, source: "embed" }),
      })
        .then(function () {
          form.classList.add("is-done");
          input.value = "";
          button.textContent = "You're subscribed";
          status.innerHTML =
            "Thanks! Check your inbox (and spam folder) for a welcome email from Spark. " +
            'Nothing there? <a href="https://anthonysprackling.substack.com/" target="_blank" rel="noopener noreferrer">Subscribe on Substack &#8599;</a>';
        })
        .catch(function () {
          // Network hiccup: fall back to Substack's own page.
          button.disabled = false;
          button.innerHTML = buttonHtml;
          form.submit();
        });
    });
  }

  /* ---------- Newsletter example ads (desktop only) ---------- */
  function initNewsletterAds() {
    var video = document.querySelector("[data-nl-video]");
    if (!video || !("IntersectionObserver" in window)) return;
    // Hidden below 960px, and stays a still poster for reduced-motion users.
    if (!window.matchMedia("(min-width: 960px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (!video.src) video.src = video.getAttribute("data-src");
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        } else if (video.src) {
          video.pause();
        }
      });
    }, { rootMargin: "200px 0px" }).observe(video);
  }

  /* ---------- Resources carousel ---------- */
  function initResourcesCarousel() {
    var track = document.querySelector("[data-res-track]");
    if (!track) return;
    var slides = track.children;
    var controls = document.querySelector("[data-res-controls]");
    var dotsWrap = document.querySelector("[data-res-dots]");
    if (slides.length < 2) return; // one resource: no arrows or dots needed yet

    controls.hidden = false;
    dotsWrap.hidden = false;
    var dots = [];
    for (var i = 0; i < slides.length; i++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "res-carousel__dot";
      dot.setAttribute("aria-label", "Go to resource " + (i + 1));
      dot.addEventListener("click", goTo.bind(null, i));
      dotsWrap.appendChild(dot);
      dots.push(dot);
    }

    function current() {
      return Math.round(track.scrollLeft / track.clientWidth);
    }

    function goTo(index) {
      var n = (index + slides.length) % slides.length;
      track.scrollTo({ left: n * track.clientWidth, behavior: "smooth" });
    }

    function sync() {
      var c = current();
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === c);
      });
    }

    document.querySelector("[data-res-prev]").addEventListener("click", function () {
      goTo(current() - 1);
    });
    document.querySelector("[data-res-next]").addEventListener("click", function () {
      goTo(current() + 1);
    });
    track.addEventListener("scroll", function () {
      window.requestAnimationFrame(sync);
    });
    sync();
  }

  /* ---------- Boot ---------- */
  function init() {
    initHeader();
    initMenu();
    initSmoothScroll();
    initAnchors();
    initReveals();
    initHero();
    initDrive();
    initProblem();
    initAds();
    initLoop();
    initCarousel();
    initFaq();
    initForm();
    initNewsletter();
    initNewsletterAds();
    initResourcesCarousel();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
