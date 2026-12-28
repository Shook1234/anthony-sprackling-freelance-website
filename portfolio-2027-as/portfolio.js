/* Unlisted portfolio page: motion, one video at a time, "show all", style filters, and the static ad viewer. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canAnimate = !reduceMotion && "IntersectionObserver" in window;

  /* Hero line: a new word every 2.4s */
  var words = document.querySelectorAll(".pf-rot b");
  if (!reduceMotion && words.length > 1) {
    var word = 0;
    setInterval(function () {
      words[word].classList.remove("is-on");
      word = (word + 1) % words.length;
      setTimeout(function () {
        words[word].classList.add("is-on");
      }, 290);
    }, 2400);
  }

  /* Numbers count up from zero the first time they come into view */
  function countUp(el) {
    var parts = el.textContent.match(/^(\D*)([\d,]+)(.*)$/);
    if (!parts) return null;
    var end = Number(parts[2].replace(/,/g, ""));
    var final = el.textContent;
    var holder = document.createElement("span");
    var live = document.createElement("span");
    holder.className = "pf-count";
    holder.appendChild(document.createElement("span")).textContent = final;
    holder.appendChild(live).setAttribute("aria-hidden", "true");
    function put(value) {
      live.textContent = parts[1] + value.toLocaleString("en-GB") + parts[3];
    }
    put(0);
    el.textContent = "";
    el.appendChild(holder);
    return function (delay) {
      var start = null;
      function frame(now) {
        if (start === null) start = now + delay;
        var t = Math.min(1, Math.max(0, (now - start) / 1000));
        if (t >= 1) {
          el.textContent = final;
          return;
        }
        put(Math.round(end * (1 - Math.pow(1 - t, 3))));
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };
  }
  if (canAnimate) {
    document.querySelectorAll(".pf-stats, .pf-wins").forEach(function (list) {
      Array.prototype.forEach.call(list.children, function (item, i) {
        var number = item.querySelector("[data-count]");
        var run = number && countUp(number);
        if (!run) return;
        var io = new IntersectionObserver(function (entries) {
          if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
          io.disconnect();
          run(120 + (i % 4) * 90);
        }, { threshold: 1, rootMargin: "0px 0px -8% 0px" });
        io.observe(number);
      });
    });
  }

  /* Everything below the first screen fades up as it scrolls into view */
  if (canAnimate) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.filter(function (entry) {
        return entry.isIntersecting;
      }).sort(function (a, b) {
        return a.boundingClientRect.left - b.boundingClientRect.left;
      }).forEach(function (entry, i) {
        var el = entry.target;
        var delay = Math.min(i, 5) * 0.09;
        reveal.unobserve(el);
        el.style.setProperty("--d", delay + "s");
        el.classList.add("is-in");
        /* Then hand the element back to its own hover styles */
        setTimeout(function () {
          el.classList.remove("pf-rv", "is-in");
          el.style.removeProperty("--d");
        }, delay * 1000 + 750);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(
      ".pf-stats li, .pf-label, .pf-brands li, .pf-wins li, .pf-jump, .pf-filters, .pf-video, .pf-more, .pf-static, .pf-brief, .pf-process li, .pf-words figure, .pf-spark__card, .footer__inner"
    ).forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      el.classList.add("pf-rv");
      reveal.observe(el);
    });
  }

  /* Floating Book a call button: on after the first screen, off once the closing panel's own button is there */
  var float = document.querySelector(".pf-float");
  var closing = document.querySelector("#lets-talk");
  if (float && closing) {
    var updateFloat = function () {
      var past = window.scrollY > Math.max(320, window.innerHeight * 0.8);
      float.classList.toggle("is-on", past && closing.getBoundingClientRect().top > window.innerHeight * 0.75);
    };
    window.addEventListener("scroll", updateFloat, { passive: true });
    window.addEventListener("resize", updateFloat);
    updateFloat();
  }

  /* Playing one video pauses the rest */
  var videos = Array.prototype.slice.call(document.querySelectorAll(".pf-video video"));
  videos.forEach(function (video) {
    var card = video.closest(".pf-video");
    video.addEventListener("play", function () {
      card.classList.add("is-playing");
      videos.forEach(function (other) {
        if (other !== video) other.pause();
      });
    });
    video.addEventListener("pause", function () {
      card.classList.remove("is-playing");
    });
  });

  /* Show the first few, reveal the rest on request (everything shows if JS fails) */
  var grid = document.querySelector(".pf-videos");
  var more = document.querySelector(".pf-more");
  var expanded = !(grid && more && grid.querySelector("[data-extra]"));
  function setShort(short) {
    if (expanded) short = false;
    if (grid) grid.classList.toggle("is-short", short);
    if (more) more.hidden = !short;
  }
  setShort(true);
  if (!expanded) {
    more.querySelector("button").addEventListener("click", function () {
      expanded = true;
      setShort(false);
      grid.querySelector("[data-extra] video").focus({ preventScroll: true });
    });
  }

  /* Filter buttons: show only the ads in the chosen style */
  document.querySelectorAll(".pf-filters").forEach(function (bar) {
    var target = document.querySelector(bar.getAttribute("data-target"));
    var buttons = Array.prototype.slice.call(bar.querySelectorAll("button"));
    bar.hidden = false;
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var group = button.getAttribute("data-group");
        buttons.forEach(function (other) {
          other.setAttribute("aria-pressed", String(other === button));
        });
        Array.prototype.forEach.call(target.children, function (card) {
          card.hidden = !!group && card.getAttribute("data-groups").split(" ").indexOf(group) < 0;
          var video = card.querySelector("video");
          if (card.hidden && video) video.pause();
        });
        if (target === grid) setShort(!group);
      });
    });
  });

  /* Static ad viewer */
  var box = document.querySelector(".pf-box");
  var stills = Array.prototype.slice.call(document.querySelectorAll(".pf-static"));
  if (!box || !stills.length || typeof box.showModal !== "function") return;
  var image = box.querySelector("img");
  var caption = box.querySelector("figcaption");
  var index = 0;

  /* Steps through the ads currently on show, so it respects the filter */
  function step(by) {
    var next = index;
    do {
      next = (next + by + stills.length) % stills.length;
    } while (stills[next].hidden && next !== index);
    show(next);
  }

  function show(i) {
    index = i;
    var source = stills[index].querySelector("img");
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    caption.innerHTML = stills[index].querySelector("figcaption").innerHTML;
  }

  stills.forEach(function (still, i) {
    still.querySelector("button").addEventListener("click", function () {
      show(i);
      box.showModal();
    });
  });
  box.querySelectorAll("[data-step]").forEach(function (button) {
    button.addEventListener("click", function () {
      step(Number(button.getAttribute("data-step")));
    });
  });
  box.querySelector(".pf-box__close").addEventListener("click", function () {
    box.close();
  });
  box.addEventListener("click", function (event) {
    if (event.target === box) box.close();
  });
  box.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });
})();
