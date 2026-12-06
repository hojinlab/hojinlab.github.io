// Letter stage: on wide, tall-enough screens each sheet rises from below, stops slightly
// above centre and holds; only then does the next one rise while the previous one fades out.
// Phones (< 700px), short windows and reduced-motion users get a plain stack with no effects.
// The body starts in that stacked "flow" mode, so the page also reads without JS.
// On phones this script never touches the DOM: mobile browsers fire resize while the
// URL bar hides/shows, and re-laying out the page then could move the scroll position.
(function () {
  var L = Array.prototype.slice.call(document.querySelectorAll(".letter"));
  var N = L.length, track = document.getElementById("track"), counter = document.getElementById("count");
  var cue = document.getElementById("cue");
  var BAR = 56, vh, H0, R, HOLD, stops = [];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  function pad3(n) { return String(n).padStart(3, "0"); }

  function setFlow(on) {
    if (on === document.body.classList.contains("flow")) return;
    document.body.classList.toggle("flow", on);
    if (on) {
      track.style.height = "";
      L.forEach(function (l) { l.style.transform = ""; l.style.opacity = ""; l.style.visibility = ""; l.style.zIndex = ""; });
    }
  }

  function layout() {
    if (reduce || window.innerWidth < 700) { setFlow(true); updateCue(); return; }
    vh = window.innerHeight;
    // Sheets have the same width in both modes, so their heights can be read without switching modes.
    var hs = L.map(function (l) { return l.offsetHeight; });
    if (hs.some(function (h) { return h > vh - BAR - 24; })) { setFlow(true); updateCue(); return; }
    setFlow(false);
    H0 = 0.2 * vh; R = 0.8 * vh; HOLD = 0.55 * vh;
    stops = hs.map(function (h) { return Math.max(BAR + 16, (vh - h) / 2 - 0.07 * vh); });
    track.style.height = (H0 + (N - 1) * (R + HOLD) + vh) + "px";
    update();
    updateCue();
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

  // Scroll cue (hidden on phones by CSS): on desktop and tablets the first screen shows only the
  // postcard, so the cue says more follows. It goes for good once the reader starts scrolling.
  // It only toggles a class on a fixed element, so it never changes the page layout.
  function updateCue() {
    if (!cue || cue.classList.contains("off")) return;
    if (window.scrollY > 8 || document.documentElement.scrollHeight - window.innerHeight < 80) cue.classList.add("off");
  }

  window.addEventListener("scroll", function () { update(); updateCue(); }, { passive: true });
  var lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener("resize", function () {
    // Phones: ignore height-only changes (URL bar) and stay in the plain stack.
    var w = window.innerWidth, h = window.innerHeight;
    if (w === lastW && (w < 700 || h === lastH)) return;
    lastW = w; lastH = h;
    layout();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener("load", layout);
  layout();
})();
