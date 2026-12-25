/* Κύκλωμα RL σειράς: διανυσματικό διάγραμμα, κυματομορφές, υπολογισμοί, εξάσκηση (ώρα 14).
   Vanilla JS (ES5), χωρίς CDN/fetch. Χρώματα μεγεθών ίδια με τα έντυπα (build/ilektro_svg.py). */
(function () {
  var PI = 3.14, COL = { I: "#1F4E79", R: "#C55A11", L: "#548235", U: "#C00000", grey: "#8A8A8A" };
  var CTRL = [["r", "R", "Ω", 5, 100, 1, 30], ["l", "L", "mH", 0, 400, 0.1, 127.4], ["f", "f", "Hz", 10, 100, 1, 50], ["u", "U", "V", 10, 230, 1, 100]];
  var TASKS = [
    { q: "Με R = 30 Ω και f = 50 Hz, ποια τιμή του L δίνει φ = 45°; Βρίσκω πρώτα πόσο πρέπει να είναι το X<sub>L</sub>.", a: "Στις 45° ισχύει X<sub>L</sub> = R = 30 Ω, άρα L = 30 : 314 = 0,0955 H = 95,5 mH." },
    { q: "Διπλασιάζω τη συχνότητα από 50 σε 100 Hz. Τι παθαίνουν το X<sub>L</sub>, το I και η φ;", a: "Το X<sub>L</sub> διπλασιάζεται, η Z μεγαλώνει, άρα το ρεύμα μειώνεται. Η γωνία φ μεγαλώνει." },
    { q: "Μηδενίζω το L. Πώς είναι τώρα η τάση και το ρεύμα;", a: "Συμφασικά (φ = 0°). Έμεινε μόνο η ωμική αντίσταση και Z = R." },
    { q: "Διπλασιάζω την τάση U. Αλλάζει η γωνία φ;", a: "Όχι. Η φ εξαρτάται μόνο από τα X<sub>L</sub> και R. Διπλασιάζονται το ρεύμα και οι τάσεις U<sub>R</sub>, U<sub>L</sub>." }
  ];
  function fmt(x, d) { return String(+x.toFixed(d === undefined ? 1 : d)).replace(".", ","); }
  function calc(v) {
    var x = 2 * PI * v.f * v.l / 1000, z = Math.sqrt(v.r * v.r + x * x), i = v.u / z;
    return { x: x, z: z, i: i, ur: i * v.r, ul: i * x, phi: Math.atan2(x, v.r) * 180 / Math.PI };
  }
  function vec(x, y, dx, dy, c, w) {                 // dy θετικό προς τα πάνω
    var n = Math.sqrt(dx * dx + dy * dy); if (n < 1) return "";
    var h = Math.min(12, n * 0.6), ux = dx / n, uy = -dy / n, ex = x + dx, ey = y - dy, bx = ex - ux * h, by = ey - uy * h, k = h * 0.42;
    return '<line x1="' + x + '" y1="' + y + '" x2="' + bx + '" y2="' + by + '" stroke="' + c + '" stroke-width="' + w + '"/>' +
      '<polygon points="' + ex + "," + ey + " " + (bx - uy * k) + "," + (by + ux * k) + " " + (bx + uy * k) + "," + (by - ux * k) + '" fill="' + c + '"/>';
  }
  function txt(x, y, s, c, anchor) {
    return '<text x="' + x + '" y="' + y + '" fill="' + c + '" font-size="16" font-weight="bold" text-anchor="' + (anchor || "middle") + '">' +
      s.replace(/_(\w)/g, '<tspan dy="4" font-size="11">$1</tspan><tspan dy="-4">&#8203;</tspan>') + "</text>";
  }
  function phasor(c, u) {
    var K = 230 / u, x = 40, y = 262, a = c.ur * K, b = c.ul * K, g = c.phi * Math.PI / 180, r = Math.min(34, a * 0.7);
    var s = vec(x, y, 285, 0, COL.I, 2) + txt(338, y + 6, "I", COL.I) + vec(x, y, a, 0, COL.R, 4) + vec(x + a, y, 0, b, COL.L, 4) + vec(x, y, a, b, COL.U, 4);
    s += txt(x + a / 2, y + 22, "U_R", COL.R);
    if (b > 14) s += txt(x + a + 8, y - b / 2 + 6, "U_L", COL.L, "start") + txt(x + a / 2 - 12, y - b / 2 - 8, "U", COL.U, "end");
    if (c.phi > 8) s += '<path d="M' + (x + r) + "," + y + " A" + r + "," + r + " 0 0 0 " + (x + r * Math.cos(g)) + "," + (y - r * Math.sin(g)) + '" fill="none" stroke="#222" stroke-width="1.6"/>' +
      txt(x + (r + 13) * Math.cos(g / 2), y - (r + 13) * Math.sin(g / 2) + 5, "φ", "#222");
    return '<svg viewBox="0 0 355 292" role="img" aria-label="Διανυσματικό διάγραμμα, γωνία φ ' + fmt(c.phi) + ' μοίρες" style="width:100%;max-width:400px">' + s + "</svg>";
  }
  function waves(c) {
    function line(amp, sh, col) {
      var p = []; for (var t = 0; t <= 200; t++) p.push((30 + 1.5 * t) + "," + (75 - amp * Math.sin(4 * Math.PI * t / 200 + sh)).toFixed(1));
      return '<polyline points="' + p.join(" ") + '" fill="none" stroke="' + col + '" stroke-width="3"/>';
    }
    return '<svg viewBox="0 0 355 150" role="img" aria-label="Κυματομορφές τάσης και ρεύματος" style="width:100%;max-width:400px">' + vec(20, 75, 320, 0, "#222", 1.5) +
      line(62, c.phi * Math.PI / 180, COL.U) + line(38, 0, COL.I) + txt(14, 30, "u", COL.U) + txt(14, 112, "i", COL.I) + "</svg>";
  }
  function init() {
    var app = document.getElementById("rl-app");
    if (!app || app.getAttribute("data-ready")) return;
    app.setAttribute("data-ready", "1");
    app.innerHTML = CTRL.map(function (k) {
      return '<div style="display:flex;gap:.6rem;align-items:center;margin:.35rem 0"><label for="rl-' + k[0] + '" style="width:8.5rem"><b>' + k[1] + '</b> = <output id="rl-o-' + k[0] + '"></output> ' + k[2] +
        '</label><input type="range" id="rl-' + k[0] + '" min="' + k[3] + '" max="' + k[4] + '" step="' + k[5] + '" value="' + k[6] + '" style="flex:1"></div>';
    }).join("") + '<p><button type="button" class="bg-chip" id="rl-reset">Αρχικές τιμές</button></p>' +
      '<div class="bg-groups"><div><h4>Διανυσματικό διάγραμμα</h4><div id="rl-ph"></div></div><div><h4>Κυματομορφές</h4><div id="rl-wv"></div><div id="rl-msg" class="bg-hint" aria-live="polite"></div></div></div>' +
      '<h4 style="margin-top:1rem">Υπολογισμοί</h4><div id="rl-calc" class="bg-answer"></div><h4 style="margin-top:1rem">Δοκιμάζω</h4>' +
      TASKS.map(function (t, i) { return "<p>" + (i + 1) + ". " + t.q + ' <button type="button" class="bg-chip" data-a="' + i + '" aria-expanded="false">Έλεγχος</button></p><div class="bg-hint" id="rl-a' + i + '" hidden>' + t.a + "</div>"; }).join("");
    function $(id) { return document.getElementById("rl-" + id); }
    function draw() {
      var v = {}; CTRL.forEach(function (k) { v[k[0]] = +$(k[0]).value; $("o-" + k[0]).textContent = fmt(v[k[0]]); });
      var c = calc(v);
      $("ph").innerHTML = phasor(c, v.u); $("wv").innerHTML = waves(c);
      $("msg").innerHTML = v.l === 0 ? "Χωρίς πηνίο: τάση και ρεύμα είναι <b>συμφασικά</b>." : "Η τάση <b>προηγείται</b> του ρεύματος κατά φ = <b>" + fmt(c.phi) + "°</b>.";
      $("calc").innerHTML = "X<sub>L</sub> = 2 · 3,14 · " + fmt(v.f) + " · " + fmt(v.l / 1000, 4) + " = <b>" + fmt(c.x) + " Ω</b><br>Z = √(" + fmt(v.r) + "² + " + fmt(c.x) + "²) = <b>" + fmt(c.z) + " Ω</b><br>I = " +
        fmt(v.u) + " : " + fmt(c.z) + " = <b>" + fmt(c.i, 2) + " A</b><br>U<sub>R</sub> = I · R = <b>" + fmt(c.ur) + " V</b>, U<sub>L</sub> = I · X<sub>L</sub> = <b>" + fmt(c.ul) + " V</b><br>Αριθμητικό άθροισμα: " +
        fmt(c.ur + c.ul) + " V. Τάση πηγής: <b>" + fmt(v.u) + " V</b>.";
    }
    app.addEventListener("input", draw);
    app.addEventListener("click", function (e) {
      var i = e.target.getAttribute && e.target.getAttribute("data-a");
      if (i !== null && i !== undefined) { var b = $("a" + i); b.hidden = !b.hidden; e.target.setAttribute("aria-expanded", b.hidden ? "false" : "true"); }
      if (e.target.id === "rl-reset") { CTRL.forEach(function (k) { $(k[0]).value = k[6]; }); draw(); }
    });
    draw();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
