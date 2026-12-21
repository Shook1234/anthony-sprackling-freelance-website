/* Unlisted portfolio page: one video at a time, "show all", and the static ad viewer. */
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

  /* Show the first nine, reveal the rest on request (everything shows if JS fails) */
  var grid = document.querySelector(".pf-videos");
  var more = document.querySelector(".pf-more");
  if (grid && more && grid.querySelector("[data-extra]")) {
    grid.classList.add("is-short");
    more.hidden = false;
    more.querySelector("button").addEventListener("click", function () {
      grid.classList.remove("is-short");
      more.hidden = true;
      grid.querySelector("[data-extra] video").focus({ preventScroll: true });
    });
  }

  /* Static ad viewer */
  var box = document.querySelector(".pf-box");
  var stills = Array.prototype.slice.call(document.querySelectorAll(".pf-static"));
  if (!box || !stills.length || typeof box.showModal !== "function") return;
  var image = box.querySelector("img");
  var caption = box.querySelector("figcaption");
  var index = 0;

  function show(i) {
    index = (i + stills.length) % stills.length;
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
      show(index + Number(button.getAttribute("data-step")));
    });
  });
  box.querySelector(".pf-box__close").addEventListener("click", function () {
    box.close();
  });
  box.addEventListener("click", function (event) {
    if (event.target === box) box.close();
  });
  box.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
})();
