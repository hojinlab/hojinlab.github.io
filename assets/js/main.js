// Letter stage: on wide, tall-enough screens each sheet rises from below, stops slightly
// above centre and holds; only then does the next one rise while the previous one fades out.
// Narrow or short screens (or a sheet taller than the window) fall back to a plain stack;
// the body starts in that stacked "flow" mode so the page still reads without JS.
(function () {
  var L = Array.prototype.slice.call(document.querySelectorAll(".letter"));
  var N = L.length, track = document.getElementById("track"), counter = document.getElementById("count");
  var BAR = 56, vh, H0, R, HOLD, stops = [];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  function pad3(n) { return String(n).padStart(3, "0"); }

  function layout() {
    vh = window.innerHeight;
    document.body.classList.remove("flow");
    var hs = L.map(function (l) { return l.offsetHeight; });
    var flow = reduce || window.innerWidth < 700 || hs.some(function (h) { return h > vh - BAR - 24; });
    if (flow) {
      document.body.classList.add("flow");
      track.style.height = "";
      L.forEach(function (l) { l.style.transform = ""; l.style.opacity = ""; l.style.visibility = ""; });
      return;
    }
    H0 = 0.2 * vh; R = 0.8 * vh; HOLD = 0.55 * vh;
    stops = hs.map(function (h) { return Math.max(BAR + 16, (vh - h) / 2 - 0.07 * vh); });
    track.style.height = (H0 + (N - 1) * (R + HOLD) + vh) + "px";
    update();
  }

  function update() {
    if (document.body.classList.contains("flow")) return;
    var y = window.scrollY, P = [1], cur = 0;
    for (var k = 1; k < N; k++) P[k] = clamp((y - (H0 + (k - 1) * (R + HOLD))) / R);
    L.forEach(function (l, i) {
      var ty = i === 0 ? stops[0] : (vh + 24) + (stops[i] - (vh + 24)) * ease(P[i]), op = 1, sc = 1;
      if (i < N - 1) { var q = ease(clamp((P[i + 1] - 0.1) / 0.75)); op = 1 - q; ty -= 28 * q; sc = 1 - 0.04 * q; }
      l.style.transform = "translate(-50%," + ty.toFixed(1) + "px) scale(" + sc.toFixed(4) + ")";
      l.style.opacity = op.toFixed(3);
      l.style.zIndex = i + 1;
      l.style.visibility = op < 0.01 ? "hidden" : "visible";
      if (i > 0 && P[i] > 0.5) cur = i;
    });
    if (counter) counter.textContent = "No. " + pad3(cur + 1) + " / " + pad3(N);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener("load", layout);
  layout();
})();
