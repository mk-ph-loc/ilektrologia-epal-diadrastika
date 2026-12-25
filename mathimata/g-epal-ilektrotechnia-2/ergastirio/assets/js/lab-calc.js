/* Υπολογισμοί του εργαστηρίου (καθαρές συναρτήσεις, χωρίς DOM). Σύμβολα του Β1, π = 3,14.
   Ελέγχονται με το checks/ergastirio_checks.py. ES5. */
(function (root) {
  "use strict";
  var PI = 3.14, D = Math.PI / 180;
  function deg(r) { return r / D; }
  function hyp(a, b) { return Math.sqrt(a * a + b * b); }
  var C = {
    PI: PI,
    gen: function (v) { var w = 2 * PI * v.f, E0 = v.b * v.s * v.n * w; return { w: w, E0: E0, e: E0 * Math.sin(v.th * D), T: 1 / v.f }; },
    wave: function (v) {
      var w = 2 * PI * v.f, T = 1 / v.f;
      return { w: w, T: T, Ien: v.i0 / Math.sqrt(2), Ipp: 2 * v.i0, i: v.i0 * Math.sin(w * v.t / 1000 + v.p0 * D) };
    },
    /* άθροισμα ή διαφορά δύο ημιτονικών ίδιας συχνότητας */
    sum: function (v) {
      var k = v.sub ? -1 : 1;
      var x = v.a * Math.cos(v.pa * D) + k * v.b * Math.cos(v.pb * D), y = v.a * Math.sin(v.pa * D) + k * v.b * Math.sin(v.pb * D);
      var m = hyp(x, y);
      return { amp: m, phi: m < 1e-9 ? 0 : deg(Math.atan2(y, x)), dphi: v.pa - v.pb };
    },
    /* r σε Ω, l σε mH, c σε μF */
    react: function (v) {
      return { xl: 2 * PI * v.f * v.l / 1000, xc: 1 / (2 * PI * v.f * v.c / 1000000) };
    },
    element: function (v) {
      var x = C.react(v), z = v.el === "R" ? v.r : v.el === "L" ? x.xl : x.xc;
      return { x: z, i: v.u / z, phi: v.el === "R" ? 0 : v.el === "L" ? 90 : -90 };
    },
    series: function (v) {
      var x = C.react(v), xl = v.type.indexOf("L") > -1 ? x.xl : 0, xc = v.type.indexOf("C") > -1 ? x.xc : 0;
      var z = hyp(v.r, xl - xc), i = v.u / z;
      return { xl: xl, xc: xc, z: z, i: i, ur: i * v.r, ul: i * xl, uc: i * xc, phi: deg(Math.atan2(xl - xc, v.r)) };
    },
    parallel: function (v) {
      var x = C.react(v), ir = v.u / v.r, il = v.u / x.xl, ic = v.u / x.xc, i = hyp(ir, ic - il);
      return { xl: x.xl, xc: x.xc, ir: ir, il: il, ic: ic, i: i, z: v.u / i, phi: deg(Math.atan2(il - ic, ir)) };
    },
    power: function (v) {
      var s = v.u * v.i;
      return { s: s, p: s * Math.cos(v.phi * D), q: s * Math.sin(v.phi * D), pf: Math.cos(v.phi * D) };
    },
    comp: function (v) {
      var t1 = Math.tan(Math.acos(v.pf1)), t2 = Math.tan(Math.acos(v.pf2));
      var q1 = v.p * t1, q2 = v.p * t2, qc = q1 - q2, w = 2 * PI * v.f;
      return { q1: q1, q2: q2, qc: qc, c: qc / (w * v.u * v.u) * 1000000, s1: v.p / v.pf1, s2: v.p / v.pf2, i1: v.p / (v.u * v.pf1), i2: v.p / (v.u * v.pf2) };
    },
    /* l σε mH, c σε μF */
    reson: function (v) {
      var L = v.l / 1000, Cf = v.c / 1000000, w0 = 1 / Math.sqrt(L * Cf), f0 = w0 / (2 * PI), qp = w0 * L / v.r, df = f0 / qp;
      var s = C.series({ type: "RLC", r: v.r, l: v.l, c: v.c, f: v.f, u: v.u });
      return { w0: w0, f0: f0, qp: qp, df: df, f1: f0 - df / 2, f2: f0 + df / 2, imax: v.u / v.r, uL0: qp * v.u, s: s };
    },
    /* δίκτυο "400/230" → Uπ/Uφ */
    net: function (n) { var a = String(n).split("/"); return { up: +a[0], uf: +a[1] }; },
    three: function (v) {
      var n = C.net(v.net), th = v.th;
      return { up: n.up, uf: n.uf, inst: [0, 1, 2].map(function (k) { return n.uf * Math.sqrt(2) * Math.sin((th - 120 * k) * D); }) };
    },
    /* ωμικοί καταναλωτές r1..r3 σε Y (με ουδέτερο) ή Δ */
    load: function (v) {
      var n = C.net(v.net), r = [v.r1, v.r2, v.r3], U = v.conn === "Y" ? n.uf : n.up;
      var ph = r.map(function (x) { return U / x; }), line, iN = 0;
      if (v.conn === "Y") {
        line = ph.slice();
        var x = 0, y = 0; ph.forEach(function (a, k) { x += a * Math.cos(-120 * k * D); y += a * Math.sin(-120 * k * D); });
        iN = hyp(x, y);
      } else {
        /* I1 = I12 − I31, I2 = I23 − I12, I3 = I31 − I23· ρεύματα ανά 120° */
        var pair = function (a, b) { return Math.sqrt(a * a + b * b + a * b); };
        line = [pair(ph[0], ph[2]), pair(ph[1], ph[0]), pair(ph[2], ph[1])];
      }
      return { uk: U, ph: ph, line: line, iN: iN, p: U * (ph[0] + ph[1] + ph[2]) };
    },
    motor: function (v) {
      var n = C.net(v.net), p1 = v.p2 * 1000 / (v.eta / 100), r3 = 1.73;   /* √3 = 1,73 στους τύπους ισχύος */
      var i = p1 / (r3 * n.up * v.pf1), s = r3 * n.up * i, q1 = p1 * Math.tan(Math.acos(v.pf1)), q2 = p1 * Math.tan(Math.acos(v.pf2));
      var qc = Math.max(0, q1 - q2), w = 2 * PI * 50;
      return { p1: p1, i: i, s: s, q1: q1, q2: q2, qc: qc, i2: p1 / (r3 * n.up * Math.max(v.pf2, v.pf1)),
        cY: qc / 3 / (w * n.uf * n.uf) * 1000000, cD: qc / 3 / (w * n.up * n.up) * 1000000 };
    },
    /* μονοφασική ανόρθωση· type "apli" | "pliris" */
    rect: function (v) {
      var half = v.type === "apli", um = (half ? 0.45 : 0.9) * v.u;
      return { u0: v.u * Math.sqrt(2), umes: um, uen: (half ? 0.5 : 1) * v.u, imes: um / v.rl, tau: v.rl * v.c / 1000, gap: half ? 20 : 10 };
    },
    /* τάση στο φορτίο στον χρόνο (ms), 50 Hz, με πυκνωτή c (μF) */
    rectWave: function (v, n) {
      var u0 = v.u * Math.sqrt(2), tau = v.rl * v.c / 1000, out = [], prev = 0, dt = 60 / n, k, t, s, x;
      for (k = 0; k <= n; k++) {
        t = k * dt; s = u0 * Math.sin(2 * Math.PI * t / 20); x = v.type === "apli" ? Math.max(0, s) : Math.abs(s);
        if (tau > 0) x = Math.max(x, prev * Math.exp(-dt / tau));
        prev = x; out.push([t, x]);
      }
      return out;
    },
    /* τριφασική: απλή (φασικές, ουδέτερος) ή πλήρης (γέφυρα, πολικές) */
    rect3: function (full, n) {
      var out = [], k, t, v, a;
      for (k = 0; k <= n; k++) {
        t = k * 40 / n; v = [0, 1, 2].map(function (j) { return Math.sin(2 * Math.PI * t / 20 - j * 2 * Math.PI / 3); });
        a = full ? (Math.max.apply(null, v) - Math.min.apply(null, v)) / Math.sqrt(3) : Math.max.apply(null, v);
        out.push([t, a]);
      }
      return out;
    },
    zener: function (v) {
      var il = v.vz / v.rl * 1000, i = (v.ui - v.vz) / v.rz * 1000, ok = i - il > 0;
      var uo = ok ? v.vz : v.ui * v.rl / (v.rl + v.rz);
      if (!ok) { il = uo / v.rl * 1000; i = il; }
      return { ok: ok, uo: uo, i: i, il: il, iz: ok ? i - il : 0, pz: ok ? v.vz * (i - il) / 1000 : 0 };
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else root.LabCalc = C;
})(this);
