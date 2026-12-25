/* Οι σταθμοί του εργαστηρίου. Κάθε σελίδα δηλώνει τον σταθμό της με data-st. */
(function () {
  "use strict";
  var U = window.LabUI, C = window.LabCalc, f = U.fmt, col = U.col, PI = C.PI, D = Math.PI / 180;
  function b(x) { return "<b>" + x + "</b>"; }
  function sl(id, t, u, min, max, step, v) { return { id: id, t: t, u: u, min: min, max: max, step: step, v: v }; }
  function sel(id, t, opts, v) { return { id: id, t: t, opts: opts, v: v }; }
  function character(x) { return Math.abs(x) < 0.05 ? "ωμική συμπεριφορά (τάση και ρεύμα συμφασικά)" : x > 0 ? "<b>επαγωγική</b> συμπεριφορά (η τάση προηγείται)" : "<b>χωρητική</b> συμπεριφορά (το ρεύμα προηγείται)"; }
  function twoWaves(a1, p1, c1, n1, a2, p2, c2, n2) {
    var m = Math.max(a1, a2, 1e-9);
    return U.plot([{ pts: U.sine(a1 / m, p1, 2), c: c1 }, { pts: U.sine(a2 / m, p2, 2), c: c2 }], { xmax: 720, ymin: -1.15, ymax: 1.15, xl: "ωt (°)", yl: n1 + ", " + n2 });
  }
  var NETS = [["400/230", "400/230 V"], ["380/220", "380/220 V"], ["173/100", "173/100 V"], ["346/200", "346/200 V"]];
  var S = {};

  S.gen = { play: "th",
    ctrl: [sl("n", "N", "σπείρες", 10, 300, 10, 100), sl("b", "B", "T", 0.1, 1, 0.1, 0.5), sl("s", "S", "m²", 0.01, 0.1, 0.01, 0.02), sl("f", "f", "Hz", 10, 100, 5, 50), sl("th", "ωt", "°", 0, 360, 5, 30)],
    draw: function (v) {
      var c = C.gen(v), a = v.th * D, hw = 70 * Math.cos(a), x = 130;
      var fr = U.txt(30, 105, "N", col.U, "middle", 28) + U.txt(235, 105, "S", col.I, "middle", 28);
      [40, 70, 100, 130, 160].forEach(function (y) { fr += U.arrow(55, y, 150, 0, "#bbb", 1); });
      fr += '<polygon points="' + [x - hw, 45 - 15 * Math.sin(a), x + hw, 45 + 15 * Math.sin(a), x + hw, 155 + 15 * Math.sin(a), x - hw, 155 - 15 * Math.sin(a)].join(" ") + '" fill="none" stroke="' + col.R + '" stroke-width="4"/>' + U.line(x, 25, x, 190, col.k, 1, 1);
      var w = U.plot([{ pts: U.sine(c.E0, 0, 1), c: col.U }, { pts: [[v.th, 0], [v.th, c.e]], c: col.I, w: 5 }], { xmax: 360, ymin: -c.E0 * 1.1, ymax: c.E0 * 1.1, xl: "ωt (°)", yl: "e (V)" });
      return { figs: [["Πλαίσιο στο μαγνητικό πεδίο", U.svg(260, 200, fr, "Στρεφόμενο πλαίσιο")], ["Επαγόμενη ΗΕΔ", w]],
        msg: Math.abs(c.e) < 1e-6 * c.E0 + 0.01 ? "Η ροή είναι μέγιστη και η ΗΕΔ <b>μηδέν</b>." : "",
        calc: ["ω = 2 · 3,14 · " + f(v.f) + " = " + b(f(c.w) + " rad/s"), "E<sub>0</sub> = B · S · N · ω = " + f(v.b, 2) + " · " + f(v.s, 2) + " · " + f(v.n, 0) + " · " + f(c.w) + " = " + b(f(c.E0) + " V"),
          "e = E<sub>0</sub> · ημωt = " + f(c.E0) + " · ημ" + f(v.th, 0) + "° = " + b(f(c.e) + " V"), "T = 1 : f = " + b(f(c.T * 1000, 2) + " ms")] };
    },
    tasks: [["N = 100, S = 0,02 m², B = 0,5 T, f = 50 Hz. Πόσο είναι το E<sub>0</sub>;", "E<sub>0</sub> = 0,5 · 0,02 · 100 · 314 = 314 V."],
      ["Διπλασιάζω τη συχνότητα. Τι γίνεται το E<sub>0</sub>;", "Διπλασιάζεται, γιατί E<sub>0</sub> = B · S · N · ω."]] };

  S.wave = { play: "t",
    ctrl: [sl("i0", "I₀", "A", 1, 20, 1, 10), sl("f", "f", "Hz", 10, 200, 5, 50), sl("p0", "φ₀", "°", -90, 90, 15, 30), sl("t", "t", "ms", 0, 40, 0.5, 5)],
    draw: function (v) {
      var c = C.wave(v), tm = 2 * c.T * 1000, pts = [], k, t;
      for (k = 0; k <= 200; k++) { t = k * tm / 200; pts.push([t, v.i0 * Math.sin(c.w * t / 1000 + v.p0 * D)]); }
      var ph = c.w * v.t / 1000 + v.p0 * D;
      return { figs: [["Κυματομορφή (2 περίοδοι)", U.plot([{ pts: pts, c: col.I }], { xmax: tm, ymin: -v.i0 * 1.15, ymax: v.i0 * 1.15, xl: "t (ms)", yl: "i (A)", marks: [{ x: v.t, t: "t" }], hl: [{ y: c.Ien, t: "Iεν", c: col.R }] })],
        ["Στρεφόμενο διάνυσμα τη στιγμή t", U.phasors([{ a: v.i0, p: ph / D, c: col.I, n: "I_0" }])]],
        calc: ["T = 1 : f = " + b(f(c.T * 1000, 2) + " ms"), "ω = 2 · 3,14 · " + f(v.f) + " = " + b(f(c.w) + " rad/s"), "I<sub>εν</sub> = I<sub>0</sub> : √2 = " + b(f(c.Ien, 2) + " A"),
          "I<sub>p-p</sub> = 2 · I<sub>0</sub> = " + b(f(c.Ipp) + " A"), "i = " + f(v.i0) + " ημ(" + f(c.w) + "t + " + f(v.p0, 0) + "°)", "Τη στιγμή t = " + f(v.t) + " ms: i = " + b(f(c.i, 2) + " A")] };
    },
    tasks: [["i = 10 ημ(314t + 30°) A. Ποια είναι η συχνότητα και η περίοδος;", "f = 314 : (2 · 3,14) = 50 Hz, T = 0,02 s."],
      ["Ένα βολτόμετρο AC δείχνει 48 V. Πόσο είναι το πλάτος U<sub>0</sub>;", "U<sub>0</sub> = 48 · 1,414 = 67,9 V."]] };

  S.sum = {
    ctrl: [sl("a", "I₀₁", "A", 1, 50, 1, 30), sl("pa", "φ₀₁", "°", -180, 180, 15, 0), sl("b", "I₀₂", "A", 1, 50, 1, 40), sl("pb", "φ₀₂", "°", -180, 180, 15, 90), sel("sub", "Πράξη", [["", "πρόσθεση i₁ + i₂"], ["1", "αφαίρεση i₁ − i₂"]], "")],
    draw: function (v) {
      var c = C.sum(v), k = v.sub ? -1 : 1, d = c.dphi, pb = v.pb + (k < 0 ? 180 : 0);
      while (d > 180) d -= 360; while (d <= -180) d += 360;
      var list = [{ a: v.a, p: v.pa, c: col.I, n: "I_1" }, { a: v.b, p: pb, c: col.L, n: k < 0 ? "−I_2" : "I_2" }, { a: c.amp, p: c.phi, c: col.U, n: "I", w: 4 },
        { a: v.b, p: pb, c: "#bbb", w: 1.5, from: [v.a * Math.cos(v.pa * D), v.a * Math.sin(v.pa * D)] }];
      return { figs: [["Διανυσματική πρόσθεση", U.phasors(list)], ["Κυματομορφές i₁, i₂", twoWaves(v.a, v.pa, col.I, "i₁", v.b, v.pb, col.L, "i₂")]],
        msg: d === 0 ? "Τα ρεύματα είναι <b>συμφασικά</b>." : Math.abs(d) === 180 ? "Τα ρεύματα είναι σε <b>αντίθετη φάση</b>." : d > 0 ? "Το i<sub>1</sub> <b>προηγείται</b> του i<sub>2</sub> κατά " + f(d, 0) + "°." : "Το i<sub>1</sub> <b>έπεται</b> του i<sub>2</sub> κατά " + f(-d, 0) + "°.",
        calc: ["Δφ = φ<sub>01</sub> − φ<sub>02</sub> = " + f(d, 0) + "°", "Πλάτος αποτελέσματος: " + b(f(c.amp) + " A") + ", αρχική φάση " + b(f(c.phi) + "°"), "Αριθμητικό άθροισμα πλατών: " + f(v.a + v.b) + " A."] };
    },
    tasks: [["I<sub>01</sub> = 30 A, I<sub>02</sub> = 40 A, Δφ = 90°. Πόσο είναι το πλάτος του αθροίσματος;", "√(30² + 40²) = 50 A, όχι 70 A."],
      ["Πότε το πλάτος του αθροίσματος είναι I<sub>01</sub> + I<sub>02</sub>;", "Μόνο όταν τα ρεύματα είναι συμφασικά (Δφ = 0°)."]] };

  S.element = {
    ctrl: [sel("el", "Στοιχείο", [["R", "ωμική αντίσταση R"], ["L", "πηνίο L"], ["C", "πυκνωτής C"]], "L"), sl("r", "R", "Ω", 1, 100, 1, 25), sl("l", "L", "mH", 1, 400, 0.1, 63.7), sl("c", "C", "μF", 10, 1000, 0.5, 318.5), sl("f", "f", "Hz", 10, 200, 5, 50), sl("u", "U", "V", 10, 230, 1, 100)],
    draw: function (v) {
      var c = C.element(v), pts = [], k, x, o = {}, key;
      for (key in v) o[key] = v[key];
      for (k = 10; k <= 200; k += 2) { o.f = k; pts.push([k, C.element(o).x]); }
      x = c.x; var ym = v.el === "C" ? Math.min(pts[0][1], Math.max(4 * x, 20)) : Math.max(pts[pts.length - 1][1] * 1.1, 10);
      var name = v.el === "R" ? "R" : v.el === "L" ? "X_L" : "X_C";
      return { hide: v.el === "R" ? ["l", "c"] : v.el === "L" ? ["r", "c"] : ["r", "l"],
        figs: [["Διανυσματικό διάγραμμα (αναφορά η τάση)", U.phasors([{ a: 1, p: 0, c: col.U, n: "U", w: 4 }, { a: 0.7, p: -c.phi, c: col.I, n: "I" }])], ["Κυματομορφές u, i", twoWaves(1, 0, col.U, "u", 0.6, -c.phi, col.I, "i")],
          [name.replace("_", "") + " και συχνότητα", U.plot([{ pts: pts, c: col.R }], { xmin: 10, xmax: 200, ymin: 0, ymax: ym, xl: "f (Hz)", yl: name.replace("_", "") + " (Ω)", marks: [{ x: v.f, t: "f" }] })]],
        msg: v.el === "R" ? "Τάση και ρεύμα <b>συμφασικά</b>." : v.el === "L" ? "Η <b>τάση προηγείται</b> του ρεύματος κατά 90°." : "Το <b>ρεύμα προηγείται</b> της τάσης κατά 90°.",
        calc: [(v.el === "R" ? "R = " : v.el === "L" ? "X<sub>L</sub> = 2 · 3,14 · f · L = " : "X<sub>C</sub> = 1 : (2 · 3,14 · f · C) = ") + b(f(c.x) + " Ω"), "I = U : " + name.replace("_", "") + " = " + f(v.u) + " : " + f(c.x) + " = " + b(f(c.i, 2) + " A")] };
    },
    tasks: [["L = 63,7 mH, U = 100 V, f = 50 Hz. Βρίσκω X<sub>L</sub> και I.", "X<sub>L</sub> = 314 · 0,0637 = 20 Ω, I = 5 A."], ["Διπλασιάζω τη συχνότητα στον πυκνωτή. Τι παθαίνει το ρεύμα;", "Το X<sub>C</sub> υποδιπλασιάζεται, άρα το ρεύμα διπλασιάζεται."]] };

  S.series = {
    ctrl: [sel("type", "Κύκλωμα", [["RL", "RL σειράς"], ["RC", "RC σειράς"], ["RLC", "RLC σειράς"]], "RLC"), sl("r", "R", "Ω", 5, 100, 1, 30), sl("l", "L", "mH", 1, 400, 0.1, 222.9), sl("c", "C", "μF", 10, 500, 0.1, 106.2), sl("f", "f", "Hz", 10, 100, 1, 50), sl("u", "U", "V", 10, 230, 1, 100)],
    draw: function (v) {
      var c = C.series(v), L = v.type.indexOf("L") > -1, K = v.type.indexOf("C") > -1;
      var list = [{ a: Math.max(c.ur, c.ul, c.uc) * 1.1, p: 0, c: col.I, n: "I", w: 1.5 }, { a: c.ur, p: 0, c: col.R, n: "U_R", w: 4 }];
      if (L) list.push({ a: c.ul, p: 90, c: col.L, n: "U_L", from: [c.ur, 0], mid: 1 });
      var gap = L ? Math.max(c.ur, c.ul, c.uc) * 0.2 : 0;
      if (K) list.push({ a: c.uc, p: -90, c: col.C, n: "U_C", from: [c.ur + gap, c.ul], mid: 1 });
      list.push({ a: v.u, p: c.phi, c: col.U, n: "U", w: 4 });
      var calc = [];
      if (L) calc.push("X<sub>L</sub> = 2 · 3,14 · f · L = " + b(f(c.xl) + " Ω"));
      if (K) calc.push("X<sub>C</sub> = 1 : (2 · 3,14 · f · C) = " + b(f(c.xc) + " Ω"));
      calc.push("Z = √(R² + " + (L && K ? "(X<sub>L</sub> − X<sub>C</sub>)²" : L ? "X<sub>L</sub>²" : "X<sub>C</sub>²") + ") = " + b(f(c.z) + " Ω"), "I = U : Z = " + b(f(c.i, 2) + " A"),
        "U<sub>R</sub> = " + b(f(c.ur) + " V") + (L ? ", U<sub>L</sub> = " + b(f(c.ul) + " V") : "") + (K ? ", U<sub>C</sub> = " + b(f(c.uc) + " V") : ""), "εφφ = " + f((c.xl - c.xc) / v.r, 2) + ", άρα φ = " + b(f(c.phi) + "°"));
      return { hide: L ? (K ? [] : ["c"]) : ["l"], figs: [["Διάγραμμα τάσεων (αναφορά το ρεύμα)", U.phasors(list)], ["Κυματομορφές u, i", twoWaves(1, c.phi, col.U, "u", 0.6, 0, col.I, "i")]], msg: "Το κύκλωμα έχει " + character(c.phi) + ".", calc: calc };
    },
    tasks: [["RL: R = 30 Ω, X<sub>L</sub> = 40 Ω, U = 100 V. Βρίσκω Z και I.", "Z = 50 Ω, I = 2 A."], ["RLC: R = 30 Ω, X<sub>L</sub> = 70 Ω, X<sub>C</sub> = 30 Ω, U = 100 V. Βρίσκω Z, I, U<sub>L</sub>, U<sub>C</sub>.", "Z = 50 Ω, I = 2 A, U<sub>L</sub> = 140 V, U<sub>C</sub> = 60 V, φ = 53,1° (επαγωγική)."]] };

  S.parallel = {
    ctrl: [sl("r", "R", "Ω", 5, 100, 1, 30), sl("l", "L", "mH", 5, 400, 0.1, 63.7), sl("c", "C", "μF", 10, 500, 0.1, 79.6), sl("f", "f", "Hz", 10, 100, 1, 50), sl("u", "U", "V", 10, 230, 1, 120)],
    draw: function (v) {
      var c = C.parallel(v), m = c.ir * 1.0;
      var list = [{ a: Math.max(c.ir, c.il, c.ic) * 1.1, p: 0, c: col.U, n: "U", w: 1.5 }, { a: c.ir, p: 0, c: col.R, n: "I_R", w: 4 }, { a: c.ic, p: 90, c: col.C, n: "I_C", from: [m, 0], mid: 1 }, { a: c.il, p: -90, c: col.L, n: "I_L", from: [m + c.ir * 0.08, c.ic], mid: -1 }, { a: c.i, p: -c.phi, c: col.I, n: "I", w: 4 }];
      return { figs: [["Διάγραμμα ρευμάτων (αναφορά η τάση)", U.phasors(list)], ["Κυματομορφές u, i", twoWaves(1, 0, col.U, "u", 0.6, -c.phi, col.I, "i")]],
        msg: "Το κύκλωμα έχει " + character(c.phi) + ".",
        calc: ["X<sub>L</sub> = " + b(f(c.xl) + " Ω") + ", X<sub>C</sub> = " + b(f(c.xc) + " Ω"), "I<sub>R</sub> = U : R = " + b(f(c.ir, 2) + " A"), "I<sub>L</sub> = U : X<sub>L</sub> = " + b(f(c.il, 2) + " A"), "I<sub>C</sub> = U : X<sub>C</sub> = " + b(f(c.ic, 2) + " A"),
          "I = √(I<sub>R</sub>² + (I<sub>C</sub> − I<sub>L</sub>)²) = " + b(f(c.i, 2) + " A"), "Z = U : I = " + b(f(c.z) + " Ω"), "φ = " + b(f(c.phi) + "°"), "Αριθμητικό άθροισμα κλάδων: " + f(c.ir + c.il + c.ic, 2) + " A, όχι το ολικό ρεύμα."] };
    },
    tasks: [["U = 120 V, R = 30 Ω, X<sub>L</sub> = 20 Ω, X<sub>C</sub> = 40 Ω. Βρίσκω τα ρεύματα και τη Z.", "I<sub>R</sub> = 4 A, I<sub>L</sub> = 6 A, I<sub>C</sub> = 3 A, I = 5 A, Z = 24 Ω, επαγωγικό."], ["Πότε το ολικό ρεύμα είναι ίσο με το I<sub>R</sub>;", "Όταν I<sub>C</sub> = I<sub>L</sub>."]] };

  S.power = {
    ctrl: [sl("u", "U", "V", 10, 230, 1, 100), sl("i", "I", "A", 0.5, 20, 0.5, 5), sl("phi", "φ", "°", -90, 90, 1, 53)],
    draw: function (v) {
      var c = C.power(v), pts = [], k, a, um = v.u * Math.SQRT2, im = v.i * Math.SQRT2;
      for (k = 0; k <= 180; k++) { a = k * 2; pts.push([a, um * Math.sin(a * D) * im * Math.sin((a - v.phi) * D)]); }
      var tri = U.phasors([{ a: Math.abs(c.p), p: 0, c: col.R, n: "P", w: 4 }, { a: Math.abs(c.q), p: c.q >= 0 ? 90 : -90, c: col.L, n: "Q", from: [c.p, 0], mid: 1 }, { a: c.s, p: v.phi, c: col.U, n: "S", w: 4 }], "Τρίγωνο ισχύος");
      return { figs: [["Τρίγωνο ισχύος", tri], ["Στιγμιαία ισχύς p = u · i", U.plot([{ pts: pts, c: col.I }], { xmax: 360, ymin: -2 * c.s, ymax: 2 * c.s, xl: "ωt (°)", yl: "p (W)", hl: [{ y: c.p, t: "P", c: col.R }] })]],
        msg: v.phi === 0 ? "Μόνο <b>πραγματική</b> ισχύς: η p δεν γίνεται ποτέ αρνητική." : Math.abs(v.phi) === 90 ? "Μόνο <b>άεργος</b> ισχύς: η ενέργεια πηγαινοέρχεται, P = 0." : "Όταν p &lt; 0, ενέργεια επιστρέφει στην πηγή.",
        calc: ["P = U · I · συνφ = " + b(f(c.p) + " W"), "Q = U · I · ημφ = " + b(f(c.q) + " Var") + (c.q > 0.05 ? " (επαγωγική)" : c.q < -0.05 ? " (χωρητική)" : ""), "S = U · I = " + b(f(c.s) + " VA"), "συνφ = P : S = " + b(f(c.pf, 2))] };
    },
    tasks: [["P = 30 W, Q = 40 Var. Βρίσκω S και συνφ.", "S = 50 VA, συνφ = 0,6."], ["Ποια ισχύ «βλέπει» ο πυκνωτής χωρίς απώλειες;", "Μόνο άεργο: P = 0, Q = U · I."]] };

  S.comp = {
    ctrl: [sl("p", "P", "W", 100, 5000, 100, 600), sl("pf1", "συνφ₁", "", 0.4, 0.95, 0.01, 0.6), sl("pf2", "συνφ₂", "", 0.5, 1, 0.01, 0.8), sl("u", "U", "V", 50, 230, 1, 100), sl("f", "f", "Hz", 50, 60, 10, 50)],
    draw: function (v) {
      var w = { p: v.p, pf1: v.pf1, pf2: Math.max(v.pf2, v.pf1), u: v.u, f: v.f }, c = C.comp(w);
      var tri = U.phasors([{ a: v.p, p: 0, c: col.R, n: "P", w: 4 }, { a: c.q1, p: 90, c: "#bbb", from: [v.p, 0] }, { a: c.qc, p: -90, c: col.C, n: "Q_C", from: [v.p + v.p * 0.12, c.q1], mid: 1 },
        { a: c.s1, p: Math.acos(w.pf1) / D, c: "#999", n: "S_1", w: 2 }, { a: c.s2, p: Math.acos(w.pf2) / D, c: col.U, n: "S_2", w: 4 }, { a: c.q2, p: 90, c: col.L, n: "Q_2", from: [v.p, 0], mid: 1 }], "Τρίγωνα ισχύος πριν και μετά");
      return { figs: [["Τρίγωνα πριν και μετά την αντιστάθμιση", tri]], msg: v.pf2 < v.pf1 ? "Ο στόχος συνφ₂ πρέπει να είναι μεγαλύτερος από το συνφ₁." : "",
        calc: ["Q<sub>1</sub> = P · εφφ<sub>1</sub> = " + b(f(c.q1) + " Var"), "Q<sub>2</sub> = P · εφφ<sub>2</sub> = " + b(f(c.q2) + " Var"), "Q<sub>C</sub> = Q<sub>1</sub> − Q<sub>2</sub> = " + b(f(c.qc) + " Var"), "C = Q<sub>C</sub> : (ω · U²) = " + b(f(c.c) + " μF"),
          "S: " + f(c.s1) + " VA → " + b(f(c.s2) + " VA"), "I: " + f(c.i1, 2) + " A → " + b(f(c.i2, 2) + " A"), "Η P δεν αλλάζει. Μικραίνουν η Q, η S και το ρεύμα της γραμμής."] };
    },
    tasks: [["P = 600 W, Q<sub>1</sub> = 800 Var. Θέλω συνφ<sub>2</sub> = 0,8. Βρίσκω το Q<sub>C</sub>.", "Q<sub>2</sub> = 600 · 0,75 = 450 Var, Q<sub>C</sub> = 800 − 450 = 350 Var."], ["Q<sub>C</sub> = 1570 Var, U = 100 V, 50 Hz. Βρίσκω το C.", "C = 1570 : (314 · 10 000) = 0,0005 F = 500 μF."]] };

  S.reson = {
    ctrl: [sl("r", "R", "Ω", 5, 100, 1, 10), sl("l", "L", "mH", 10, 500, 10, 100), sl("c", "C", "μF", 1, 100, 1, 10), sl("u", "U", "V", 10, 100, 1, 50), sl("f", "f", "Hz", 20, 500, 1, 120)],
    draw: function (v) {
      var c = C.reson(v), pts = [], k, o = { type: "RLC", r: v.r, l: v.l, c: v.c, u: v.u, f: 0 }, xm = Math.max(Math.ceil(2.5 * c.f0 / 50) * 50, 100), pz = [];
      for (k = 1; k <= 300; k++) { o.f = k * xm / 300; var s = C.series(o); pts.push([o.f, s.i]); pz.push([o.f, s.z]); }
      return { figs: [["Καμπύλη ρεύματος", U.plot([{ pts: pts, c: col.I }], { xmax: xm, ymin: 0, ymax: c.imax * 1.15, xl: "f (Hz)", yl: "I (A)", marks: [{ x: v.f, t: "f", c: col.U }, { x: c.f0, t: "f0" }], hl: [{ y: 0.707 * c.imax, t: "0,707·Imax", c: col.R }] })],
        ["Σύνθετη αντίσταση Z", U.plot([{ pts: pz, c: col.R }], { xmax: xm, ymin: 0, ymax: Math.max(8 * v.r, c.s.z * 1.1), xl: "f (Hz)", yl: "Z (Ω)", marks: [{ x: c.f0, t: "f0" }], hl: [{ y: v.r, t: "R" }] })]],
        msg: Math.abs(v.f - c.f0) < 0.8 ? "<b>Συντονισμός:</b> X<sub>L</sub> = X<sub>C</sub>, Z = R, ρεύμα μέγιστο." : "Στη συχνότητα f = " + f(v.f, 0) + " Hz το κύκλωμα έχει " + character(c.s.phi) + ".",
        calc: ["f<sub>0</sub> = 1 : (2π√(LC)) = " + b(f(c.f0) + " Hz"), "Q<sub>π</sub> = ω<sub>0</sub>L : R = " + b(f(c.qp, 2)), "Δf = f<sub>0</sub> : Q<sub>π</sub> = " + b(f(c.df) + " Hz"),
          "f<sub>1</sub> ≈ f<sub>0</sub> − Δf/2 = " + f(c.f1) + " Hz, f<sub>2</sub> ≈ f<sub>0</sub> + Δf/2 = " + f(c.f2) + " Hz" + (c.qp < 10 ? " (η προσέγγιση θέλει μεγάλο Q<sub>π</sub>)" : ""),
          "Στον συντονισμό: I<sub>max</sub> = U : R = " + b(f(c.imax, 2) + " A") + ", U<sub>L</sub> = U<sub>C</sub> = Q<sub>π</sub> · U = " + b(f(c.uL0) + " V"),
          "Τώρα (f = " + f(v.f, 0) + " Hz): X<sub>L</sub> = " + f(c.s.xl) + " Ω, X<sub>C</sub> = " + f(c.s.xc) + " Ω, I = " + b(f(c.s.i, 2) + " A")] };
    },
    tasks: [["f<sub>0</sub> = 5000 Hz και Q<sub>π</sub> = 50. Βρίσκω Δf, f<sub>1</sub>, f<sub>2</sub>.", "Δf = 100 Hz, f<sub>1</sub> ≈ 4950 Hz, f<sub>2</sub> ≈ 5050 Hz."], ["Αυξάνω την R. Τι παθαίνει η καμπύλη;", "Χαμηλώνει και πλαταίνει: μικρότερο Q<sub>π</sub>, μεγαλύτερη Δf. Το f<sub>0</sub> δεν αλλάζει."]] };

  S.three = { play: "th",
    ctrl: [sel("net", "Δίκτυο Uπ/Uφ", NETS, "400/230"), sl("th", "ωt", "°", 0, 360, 5, 90)],
    draw: function (v) {
      var c = C.three(v), um = c.uf * Math.SQRT2, cs = [col.I, col.R, col.L];
      var w = U.plot([0, 1, 2].map(function (k) { return { pts: U.sine(um, -120 * k, 1), c: cs[k] }; }), { xmax: 360, ymin: -um * 1.15, ymax: um * 1.15, xl: "ωt (°)", yl: "u (V)", marks: [{ x: v.th, t: "t" }] });
      var list = [0, 1, 2].map(function (k) { return { a: c.uf, p: v.th - 120 * k, c: cs[k], n: "U_" + (k + 1) }; });
      list.push({ a: c.uf * Math.sqrt(3), p: v.th + 30, c: col.U, n: "U_12", from: [0, 0], w: 4 });
      return { figs: [["Τρεις τάσεις με διαφορά 120°", w], ["Διανύσματα: φασικές και η πολική U₁₂", U.phasors(list)]], msg: "Κάθε στιγμή u<sub>1</sub> + u<sub>2</sub> + u<sub>3</sub> = 0.",
        calc: ["U<sub>φ</sub> = " + b(f(c.uf) + " V") + " (φάση – ουδέτερος)", "U<sub>π</sub> = √3 · U<sub>φ</sub> = " + b(f(c.up) + " V") + " (φάση – φάση)", "Τώρα: u<sub>1</sub> = " + f(c.inst[0]) + " V, u<sub>2</sub> = " + f(c.inst[1]) + " V, u<sub>3</sub> = " + f(c.inst[2]) + " V", "Η πολική τάση προηγείται της αντίστοιχης φασικής κατά 30°."] };
    },
    tasks: [["U<sub>φ</sub> = 230 V. Πόση είναι η πολική τάση;", "U<sub>π</sub> = √3 · 230 ≈ 400 V."], ["Γραμμή 100 m με 4 αγωγούς. Πόσα μέτρα αγωγού θέλω;", "400 m (με 6 ανεξάρτητους αγωγούς 600 m)."]] };

  S.load = {
    ctrl: [sel("conn", "Σύνδεση", [["Y", "αστέρας με ουδέτερο"], ["D", "τρίγωνο"]], "Y"), sel("net", "Δίκτυο Uπ/Uφ", NETS, "380/220"), sl("r1", "R₁", "Ω", 5, 100, 1, 22), sl("r2", "R₂", "Ω", 5, 100, 1, 22), sl("r3", "R₃", "Ω", 5, 100, 1, 11)],
    draw: function (v) {
      var c = C.load(v), Y = v.conn === "Y", sym = v.r1 === v.r2 && v.r2 === v.r3, cs = [col.I, col.R, col.L], list;
      list = c.ph.map(function (a, k) { return { a: a, p: (Y ? 0 : 30) - 120 * k, c: cs[k], n: Y ? "I_" + (k + 1) : ["I_12", "I_23", "I_31"][k] }; });
      if (Y && c.iN > 0.01) { var x = 0, y = 0; c.ph.forEach(function (a, k) { x += a * Math.cos(-120 * k * D); y += a * Math.sin(-120 * k * D); }); list.push({ a: c.iN, p: Math.atan2(y, x) / D, c: col.U, n: "I_N", w: 4 }); }
      var calc = ["Τάση κάθε καταναλωτή: " + (Y ? "U<sub>φ</sub>" : "U<sub>π</sub>") + " = " + b(f(c.uk) + " V"), "I<sub>φ</sub>: " + c.ph.map(function (a) { return b(f(a, 2) + " A"); }).join(", "), "I<sub>γρ</sub>: " + c.line.map(function (a) { return b(f(a, 2) + " A"); }).join(", ")];
      if (Y) calc.push("I<sub>N</sub> = διανυσματικό άθροισμα των τριών ρευμάτων = " + b(f(c.iN, 2) + " A"));
      calc.push("Ολική ισχύς (ωμικοί): P = " + b(f(c.p) + " W"));
      return { figs: [["Διανυσματικό διάγραμμα ρευμάτων", U.phasors(list)]], calc: calc,
        msg: sym ? (Y ? "<b>Συμμετρικό</b> φορτίο: I<sub>N</sub> = 0, I<sub>γρ</sub> = I<sub>φ</sub>." : "<b>Συμμετρικό</b> φορτίο: I<sub>γρ</sub> = √3 · I<sub>φ</sub>.") : (Y ? "Ασύμμετρο φορτίο: ο <b>ουδέτερος διαρρέεται</b> από ρεύμα." : "Ασύμμετρο φορτίο: <b>δεν</b> ισχύει I<sub>γρ</sub> = √3 · I<sub>φ</sub>.") };
    },
    tasks: [["Αστέρας, U<sub>π</sub> = 173 V, R = 20 Ω σε κάθε φάση. Βρίσκω I<sub>γρ</sub>.", "U<sub>φ</sub> = 100 V, I<sub>γρ</sub> = 5 A."], ["Αστέρας με ουδέτερο, U<sub>φ</sub> = 220 V, R = 22, 22, 11 Ω. Βρίσκω το I<sub>N</sub>.", "Ρεύματα 10, 10, 20 A, άρα I<sub>N</sub> = 10 A."], ["Ίδιοι καταναλωτές σε τρίγωνο αντί αστέρα. Πόσες φορές μεγαλώνει το ρεύμα γραμμής;", "3 φορές."]] };

  S.motor = {
    ctrl: [sel("net", "Δίκτυο Uπ/Uφ", NETS, "400/230"), sl("p2", "Pωφ (άξονας)", "kW", 1, 30, 0.5, 8), sl("eta", "η", "%", 60, 100, 1, 80), sl("pf1", "συνφ₁", "", 0.5, 0.95, 0.01, 0.7), sl("pf2", "συνφ₂", "", 0.6, 1, 0.01, 0.95)],
    draw: function (v) {
      var c = C.motor(v);
      var tri = U.phasors([{ a: c.p1, p: 0, c: col.R, n: "P", w: 4 }, { a: c.q1, p: 90, c: col.L, n: "Q", from: [c.p1, 0], mid: 1 }, { a: c.s, p: Math.acos(v.pf1) / D, c: col.U, n: "S", w: 4 }], "Τρίγωνο ισχύος κινητήρα");
      return { figs: [["Τρίγωνο ισχύος του κινητήρα", tri]], msg: v.pf2 <= v.pf1 ? "Ο στόχος συνφ₂ ≤ συνφ₁: δεν χρειάζεται αντιστάθμιση." : "",
        calc: ["Ισχύς από το δίκτυο: P = P<sub>ωφ</sub> : η = " + b(f(c.p1) + " W"), "I<sub>γρ</sub> = P : (√3 · U<sub>π</sub> · συνφ) = " + b(f(c.i, 2) + " A"), "S = √3 · U<sub>π</sub> · I = " + b(f(c.s) + " VA"), "Q = P · εφφ<sub>1</sub> = " + b(f(c.q1) + " Var"),
          "Αντιστάθμιση: Q<sub>C</sub> = P(εφφ<sub>1</sub> − εφφ<sub>2</sub>) = " + b(f(c.qc) + " Var"), "Πυκνωτές σε αστέρα: C<sub>Y</sub> = " + b(f(c.cY) + " μF") + " ανά φάση. Σε τρίγωνο: C<sub>Δ</sub> = " + b(f(c.cD) + " μF") + " (≈ C<sub>Y</sub> : 3).", "Ρεύμα γραμμής μετά: " + b(f(c.i2, 2) + " A")] };
    },
    tasks: [["U = 400 V, I = 10 A, συνφ = 0,8. Βρίσκω S και P.", "S = 1,73 · 400 · 10 = 6920 VA, P = 5536 W."], ["Q<sub>C</sub> = 9 kVar, δίκτυο 380/220 V. Βρίσκω C<sub>Y</sub> και C<sub>Δ</sub>.", "3000 Var ανά πυκνωτή: C<sub>Y</sub> ≈ 197 μF, C<sub>Δ</sub> ≈ 66 μF."]] };

  S.rect = {
    ctrl: [sel("type", "Ανορθωτής", [["apli", "απλή ανόρθωση (1 δίοδος)"], ["pliris", "πλήρης με γέφυρα (4 δίοδοι)"]], "apli"), sl("u", "U (ενεργός)", "V", 5, 230, 1, 80), sl("rl", "R<sub>L</sub>", "Ω", 10, 1000, 2, 12), sl("c", "C (φίλτρο)", "μF", 0, 5000, 100, 0)],
    draw: function (v) {
      var c = C.rect(v), w = C.rectWave(v, 600), src = [], k, m = 0;
      for (k = 0; k <= 600; k++) src.push([k / 10, c.u0 * Math.sin(2 * Math.PI * k / 10 / 20)]);
      w.forEach(function (p) { if (p[0] >= 20) m = Math.min(m || 1e9, p[1]); });
      var calc = ["U<sub>0</sub> = U · √2 = " + b(f(c.u0) + " V")];
      if (v.c === 0) calc.push("U<sub>μεσ</sub> = " + (v.type === "apli" ? "0,45" : "0,9") + " · U = " + b(f(c.umes) + " V"), "U<sub>εν</sub> = " + (v.type === "apli" ? "0,5 · U" : "U") + " = " + b(f(c.uen) + " V"), "I<sub>μεσ</sub> = U<sub>μεσ</sub> : R<sub>L</sub> = " + b(f(c.imes, 2) + " A"));
      else calc.push("Σταθερά χρόνου τ = R<sub>L</sub> · C = " + b(f(c.tau) + " ms"), "Διάστημα ανάμεσα σε δύο κορυφές: " + c.gap + " ms", "Η τάση στο φορτίο μένει από περίπου " + b(f(m) + " V") + " ως " + f(c.u0) + " V.");
      return { figs: [["Τάση πηγής και τάση στο φορτίο (50 Hz)", U.plot([{ pts: src, c: "#bbb", w: 1.5, dash: 1 }, { pts: w, c: col.U }], { xmax: 60, ymin: -c.u0 * 1.1, ymax: c.u0 * 1.15, xl: "t (ms)", yl: "u (V)", hl: v.c === 0 ? [{ y: c.umes, t: "Uμεσ", c: col.R }] : [] })]],
        msg: v.c === 0 ? (v.type === "apli" ? "Η αρνητική ημιπερίοδος <b>αποκόπτεται</b>." : "Η αρνητική ημιπερίοδος γίνεται <b>θετική</b>. Άγουν ανά δύο οι δίοδοι: 2 και 4, μετά 1 και 3.") : c.tau > 5 * c.gap ? "τ πολύ μεγαλύτερο από το διάστημα των κορυφών: <b>μικρή κυμάτωση</b>." : "Μεγάλωσε το C για πιο ομαλή τάση.", calc: calc };
    },
    tasks: [["U = 80 V, R<sub>L</sub> = 12 Ω, απλή ανόρθωση. Βρίσκω U<sub>μεσ</sub> και I<sub>μεσ</sub>.", "U<sub>μεσ</sub> = 36 V, I<sub>μεσ</sub> = 3 A."], ["U = 80 V, R<sub>L</sub> = 24 Ω, γέφυρα. Βρίσκω U<sub>μεσ</sub> και I<sub>μεσ</sub>.", "U<sub>μεσ</sub> = 72 V, I<sub>μεσ</sub> = 3 A."], ["R<sub>L</sub> = 250 Ω, C = 400 μF. Πόση είναι η τ;", "τ = 250 · 0,0004 = 0,1 s = 100 ms."]] };

  S.rect3 = {
    ctrl: [sel("full", "Ανορθωτής", [["", "απλή τριφασική (3 δίοδοι)"], ["1", "πλήρης, γέφυρα (6 δίοδοι)"]], "")],
    draw: function (v) {
      var full = !!v.full, w = C.rect3(full, 480), src = [0, 1, 2].map(function (j) {
        var p = [], k; for (k = 0; k <= 240; k++) p.push([k / 6, Math.sin(2 * Math.PI * k / 6 / 20 - j * 2 * Math.PI / 3)]); return { pts: p, c: [col.I, col.R, col.L][j], w: 1.2, dash: 1 }; });
      src.push({ pts: w, c: col.U, w: 3.5 });
      return { figs: [["Τάση στο φορτίο (2 περίοδοι των 20 ms)", U.plot(src, { xmax: 40, ymin: -1.15, ymax: 1.15, xl: "t (ms)", yl: "u / U0" })]],
        msg: full ? "<b>6 κυματώσεις</b> σε κάθε περίοδο. Η γέφυρα τροφοδοτείται με την πολική τάση." : "<b>3 κυματώσεις</b> σε κάθε περίοδο. Χρειάζεται ο ουδέτερος.",
        calc: ["Περίοδος δικτύου: T = 20 ms", "Κυματώσεις ανά περίοδο: " + b(full ? "6" : "3"), "Συχνότητα κυμάτωσης: " + b(full ? "300 Hz" : "150 Hz"), "Περισσότερες κυματώσεις δίνουν πιο ομαλή τάση."] };
    },
    tasks: [["Ποια ανόρθωση δίνει πιο ομαλή τάση, η απλή ή η πλήρης τριφασική;", "Η πλήρης: 6 κυματώσεις αντί 3."]] };

  S.zener = {
    ctrl: [sl("ui", "U εισόδου", "V", 5, 30, 0.5, 12), sl("vz", "U<sub>Z</sub>", "V", 3, 15, 0.1, 6.2), sl("rz", "R<sub>Z</sub>", "Ω", 20, 500, 5, 75), sl("rl", "R<sub>L</sub>", "Ω", 30, 1000, 10, 110)],
    draw: function (v) {
      var c = C.zener(v), pts = [], k, o = { ui: 0, vz: v.vz, rz: v.rz, rl: v.rl };
      for (k = 0; k <= 60; k++) { o.ui = k / 2; pts.push([o.ui, C.zener(o).uo]); }
      return { figs: [["Τάση εξόδου και τάση εισόδου", U.plot([{ pts: pts, c: col.U }], { xmax: 30, ymin: 0, ymax: Math.max(v.vz * 1.5, 5), xl: "U εισόδου (V)", yl: "U φορτίου (V)", marks: [{ x: v.ui, t: "U" }], hl: [{ y: v.vz, t: "UZ" }] })]],
        msg: c.ok ? "Η Zener <b>σταθεροποιεί</b>: η τάση στο φορτίο μένει U<sub>Z</sub>." : "Η Zener <b>δεν άγει</b>: η τάση εισόδου δεν φτάνει για σταθεροποίηση.",
        calc: ["Τάση στο φορτίο: " + b(f(c.uo, 2) + " V"), "I = " + (c.ok ? "(U − U<sub>Z</sub>) : R<sub>Z</sub>" : "U : (R<sub>Z</sub> + R<sub>L</sub>)") + " = " + b(f(c.i) + " mA"), "I<sub>L</sub> = " + b(f(c.il) + " mA"), "I<sub>Z</sub> = I − I<sub>L</sub> = " + b(f(c.iz) + " mA")] };
    },
    tasks: [["I = 80 mA και I<sub>L</sub> = 55 mA. Πόσο είναι το I<sub>Z</sub>;", "I<sub>Z</sub> = 80 − 55 = 25 mA."], ["Μικραίνω την R<sub>L</sub>. Τι παθαίνει το I<sub>Z</sub>;", "Το I<sub>L</sub> μεγαλώνει, το I μένει ίδιο, άρα το I<sub>Z</sub> μικραίνει."]] };

  var app = document.getElementById("lab-app");
  function go() { var a = document.getElementById("lab-app"); if (a && S[a.getAttribute("data-st")]) U.station(S[a.getAttribute("data-st")]); }
  if (app) go(); else document.addEventListener("DOMContentLoaded", go);
})();
