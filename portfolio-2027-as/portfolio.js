/* Unlisted portfolio page: one video at a time, "show all", style filters, and the static ad viewer. */
(function () {
  "use strict";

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
