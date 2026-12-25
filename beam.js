// Gaussian beam spread: w(z) = w0*sqrt(1 + (z/zR)^2), zR = pi*w0^2/lambda
(function () {
  var box = document.getElementById("beam"); if (!box) return;
  var cv = box.querySelector("canvas"), g = cv.getContext("2d");
  var d0 = box.querySelector("#d0"), len = box.querySelector("#len"), wl = box.querySelector("#wl"), out = {};
  ["d0v", "lenv", "wlv", "dend", "grow", "fit"].forEach(function (k) { out[k] = box.querySelector("#" + k); });
  var IN = 25.4, phase = 0, still = matchMedia("(prefers-reduced-motion: reduce)").matches, seen = true;
  function diam(din, z) { var w = din * IN / 2, zr = Math.PI * w * w / (wl.value * 1e-3); return din * Math.sqrt(1 + Math.pow(z * 1000 / zr, 2)); }
  // straight path from the source to the mirror, in inches
  var P = [[0, -9, 0], [0, 9, 0]];
  var S = [0]; for (var i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  var T = S[S.length - 1], W, H, k, ox, oy, ca = Math.cos(1.05), sa = Math.sin(1.05), ce = Math.cos(.62), se = Math.sin(.62);
  function pr(p) { var x = p[0] * ca * 1.0 + p[1] * sa, y = -p[0] * sa + p[1] * ca; return [ox + k * x, oy - k * (p[2] * ce + y * se)]; }
  function size() {
    var r = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    k = Math.min(W / 20.5, H / 11); ox = W / 2 - k * .6; oy = H / 2 + k * .1; oy = H / 2 + k * .3;
  }
  function poly(a, fill, line) { g.beginPath(); a.forEach(function (p, i) { var q = pr(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); } }
  function plate(y, dir, a) { // 6 x 2 x 3/8 in mirror
    var t = y + dir * .375, f = [[-3, y, -1], [3, y, -1], [3, y, 1], [-3, y, 1]], b = f.map(function (p) { return [p[0], t, p[2]]; });
    g.globalAlpha = a;
    poly(b, "#cfd6db", "#5b6670"); poly([f[3], f[2], b[2], b[3]], "#eef1f3", "#5b6670"); poly([f[0], f[3], b[3], b[0]], "#b9c2c9", "#5b6670"); poly([f[1], f[2], b[2], b[1]], "#b9c2c9", "#5b6670"); poly(f, "#e3e8eb", "#5b6670");
    g.globalAlpha = 1;
  }
  function at(s) { var i = 1; while (i < P.length - 1 && S[i] < s) i++; var u = (s - S[i - 1]) / (S[i] - S[i - 1]), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0]; }
  function spot(i, D) { var c = P[i], r = D / 2, over = D > 2; g.beginPath(); for (var a = 0; a <= 40; a++) { var h = a / 40 * 2 * Math.PI, q = pr([c[0] + r * Math.cos(h), c[1], r * Math.sin(h)]); a ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.fillStyle = over ? "rgba(192,57,43,.45)" : "rgba(192,57,43,.28)"; g.fill(); g.strokeStyle = "#c0392b"; g.lineWidth = over ? 2 : 1; g.stroke(); }
  function seg(i, din, L) {
    var a = pr(P[i - 1]), b = pr(P[i]), dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy), nx = -dy / m, ny = dx / m, N = 14, e = [], f = [], j;
    for (j = 0; j <= N; j++) { var u = j / N, r = k * diam(din, L * (S[i - 1] + (S[i] - S[i - 1]) * u) / T) / 2, x = a[0] + dx * u, y = a[1] + dy * u; e.push([x + nx * r, y + ny * r]); f.unshift([x - nx * r, y - ny * r]); }
    g.beginPath(); e.concat(f).forEach(function (q, n) { n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = "rgba(192,57,43,.17)"; g.fill();
    g.strokeStyle = "rgba(192,57,43,.55)"; g.lineWidth = 1; [e, f].forEach(function (l) { g.beginPath(); l.forEach(function (q, n) { n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); });
  }
  function draw() {
    var din = +d0.value, L = +len.value, i; g.clearRect(0, 0, W, H);
    plate(9, 1, 1); spot(1, diam(din, L)); seg(1, din, L); spot(0, din);
    if (!still) { var s = phase * T, c = pr(at(s)), r = k * diam(din, L * s / T) / 2, q = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r); q.addColorStop(0, "rgba(192,57,43,.95)"); q.addColorStop(1, "rgba(192,57,43,0)"); g.fillStyle = q; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); }
  }
  function text() {
    var din = +d0.value, L = +len.value, D = diam(din, L); out.d0v.textContent = din.toFixed(2) + " in"; out.lenv.textContent = L.toFixed(1) + " m"; out.wlv.textContent = wl.value + " µm";
    out.dend.textContent = D.toFixed(2) + " in"; out.grow.textContent = "+" + ((D / din - 1) * 100).toFixed(0) + "%";
    out.fit.textContent = D <= 2 ? "Yes" : "No, it is wider than 2 in";
    if (still) draw();
  }
  var last = 0; function tick(n) { if (seen && !still) { phase = (phase + Math.min(n - last, 60) / 3200) % 1; draw(); } last = n; if (!still) requestAnimationFrame(tick); }
  d0.oninput = len.oninput = wl.oninput = text; addEventListener("resize", function () { size(); draw(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(cv);
  size(); text(); draw(); requestAnimationFrame(tick);
})();
