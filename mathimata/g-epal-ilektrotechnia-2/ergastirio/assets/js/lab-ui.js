/* Κοινό περιβάλλον των σταθμών: χειριστήρια, διανυσματικά διαγράμματα, γραφήματα. ES5, χωρίς δίκτυο. */
(function () {
  "use strict";
  var COL = { I: "#1F4E79", R: "#C55A11", L: "#548235", C: "#7030A0", U: "#C00000", grey: "#8A8A8A", k: "#222" };
  var U = { col: COL };
  U.fmt = function (x, d) {
    if (!isFinite(x)) return "∞";
    var s = (+x.toFixed(d === undefined ? 1 : d)); return String(s === 0 ? 0 : s).replace(".", ",").replace("-", "−");
  };
  function esc(s) { return String(s).replace(/_([A-Za-zΑ-Ωα-ω0-9]+)/g, '<tspan dy="4" font-size="11">$1</tspan><tspan dy="-4">&#8203;</tspan>'); }
  U.txt = function (x, y, s, c, anchor, size) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" fill="' + (c || COL.k) + '" font-size="' + (size || 15) + '" font-weight="bold" text-anchor="' + (anchor || "middle") + '">' + esc(s) + "</text>";
  };
  U.line = function (x1, y1, x2, y2, c, w, dash) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (dash ? ' stroke-dasharray="4 4"' : "") + "/>";
  };
  U.arrow = function (x, y, dx, dy, c, w) {          /* dy θετικό προς τα πάνω */
    var n = Math.sqrt(dx * dx + dy * dy); if (n < 1) return "";
    var h = Math.min(11, n * 0.6), ux = dx / n, uy = -dy / n, ex = x + dx, ey = y - dy, bx = ex - ux * h, by = ey - uy * h, k = h * 0.42;
    return U.line(x, y, bx, by, c, w || 3) + '<polygon points="' + [ex, ey, bx - uy * k, by + ux * k, bx + uy * k, by - ux * k].join(" ") + '" fill="' + c + '"/>';
  };
  U.svg = function (w, h, body, label) { return '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + label + '">' + body + "</svg>"; };
  /* διανύσματα από κοινή αρχή ή από σημείο: list = [{a: μέτρο, p: μοίρες, c, n, from:[re,im]}]· κοινή κλίμακα */
  U.phasors = function (list, label) {
    var max = 1e-9;
    list.forEach(function (v) {
      var f = v.from || [0, 0], x = f[0] + v.a * Math.cos(v.p * Math.PI / 180), y = f[1] + v.a * Math.sin(v.p * Math.PI / 180);
      max = Math.max(max, Math.abs(x), Math.abs(y), Math.abs(f[0]), Math.abs(f[1]));
    });
    var k = 130 / max, cx = 180, cy = 170, s = U.line(20, cy, 340, cy, "#ddd") + U.line(cx, 10, cx, 330, "#ddd");
    list.forEach(function (v) {
      var f = v.from || [0, 0], r = v.p * Math.PI / 180, dx = v.a * Math.cos(r) * k, dy = v.a * Math.sin(r) * k, x = cx + f[0] * k, y = cy - f[1] * k;
      s += U.arrow(x, y, dx, dy, v.c, v.w || 3);
      if (v.mid && v.n) s += U.txt(x + dx / 2 + v.mid * 8, y - dy / 2 + 5, v.n, v.c, v.mid > 0 ? "start" : "end");
      else if (v.n && Math.sqrt(dx * dx + dy * dy) > 8) s += U.txt(x + dx + 14 * Math.cos(r), y - dy - 14 * Math.sin(r) + 5, v.n, v.c);
    });
    return U.svg(360, 340, s, label || "Διανυσματικό διάγραμμα");
  };
  /* γράφημα: series = [{pts:[[x,y]], c, w, dash}], opt = {xmax, xmin, ymin, ymax, xl, yl, marks:[{x, t}], hl:[{y,t,c}]} */
  U.plot = function (series, o) {
    var W = 420, H = 220, L = 40, R = 14, T = 18, B = 30, x0 = o.xmin || 0, x1 = o.xmax, y0 = o.ymin, y1 = o.ymax;
    function X(x) { return L + (x - x0) / (x1 - x0) * (W - L - R); }
    function Y(y) { return T + (y1 - y) / (y1 - y0) * (H - T - B); }
    var zero = Math.min(Math.max(0, y0), y1), s = U.line(L, Y(zero), W - R, Y(zero), COL.k, 1.2) + U.line(L, T, L, H - B, COL.k, 1.2);
    s += U.txt(W - R, H - 6, o.xl, COL.grey, "end", 13) + U.txt(L + 4, 12, o.yl, COL.grey, "start", 13);
    s += U.txt(L - 4, Y(y1) + 5, U.fmt(y1, Math.abs(y1) < 10 ? 1 : 0), COL.grey, "end", 11) + U.txt(L - 4, Y(zero) + 4, "0", COL.grey, "end", 11);
    s += U.txt(X(x0), H - 16, U.fmt(x0, 0), COL.grey, "middle", 11) + U.txt(X(x1), H - 16, U.fmt(x1, 0), COL.grey, "middle", 11);
    (o.hl || []).forEach(function (h) { if (h.y <= y1 && h.y >= y0) s += U.line(L, Y(h.y), W - R, Y(h.y), h.c || COL.grey, 1.5, 1) + U.txt(W - R, Y(h.y) - 4, h.t, h.c || COL.grey, "end", 12); });
    (o.marks || []).forEach(function (m) { if (m.x >= x0 && m.x <= x1) s += U.line(X(m.x), T, X(m.x), H - B, m.c || COL.grey, 1.2, 1) + U.txt(X(m.x), H - B + 13, m.t, m.c || COL.grey, "middle", 12); });
    series.forEach(function (se) {
      s += '<polyline fill="none" stroke="' + se.c + '" stroke-width="' + (se.w || 2.5) + '"' + (se.dash ? ' stroke-dasharray="6 4"' : "") + ' points="' +
        se.pts.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(Math.max(y0, Math.min(y1, p[1]))).toFixed(1); }).join(" ") + '"/>';
    });
    return U.svg(W, H, s, o.yl + " συναρτήσει " + o.xl);
  };
  U.sine = function (amp, phase, periods) {      /* x σε μοίρες */
    var p = [], n = 90 * periods, k, a;
    for (k = 0; k <= n; k++) { a = k * 360 * periods / n; p.push([a, amp * Math.sin((a + phase) * Math.PI / 180)]); }
    return p;
  };
  /* spec = {ctrl:[{id,t,u,min,max,step,v} ή {id,t,opts:[[τιμή,κείμενο]],v}], draw(v) → {figs:[[τίτλος,svg]], calc:[html], msg}, tasks:[[q,a]], play:"id"} */
  U.station = function (spec) {
    function init() {
      var app = document.getElementById("lab-app");
      if (!app || app.getAttribute("data-ready")) return;
      app.setAttribute("data-ready", "1");
      var h = spec.ctrl.map(function (c) {
        var id = "lab-" + c.id;
        if (c.opts) return '<div class="lab-ctrl"><label for="' + id + '"><b>' + c.t + '</b></label><select id="' + id + '">' +
          c.opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === c.v ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>";
        return '<div class="lab-ctrl" data-c="' + c.id + '"><label for="' + id + '"><b>' + c.t + '</b> = <output id="lab-o-' + c.id + '"></output> ' + (c.u || "") +
          '</label><input type="range" id="' + id + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.v + '"></div>';
      }).join("");
      h += '<p><button type="button" class="bg-chip" id="lab-reset">Αρχικές τιμές</button>' + (spec.play ? ' <button type="button" class="bg-chip" id="lab-play" aria-pressed="false">▶ Κίνηση</button>' : "") + "</p>";
      h += '<div id="lab-msg" class="bg-hint lab-msg" aria-live="polite"></div><div class="bg-groups" id="lab-figs"></div><h4>Υπολογισμοί</h4><div id="lab-calc" class="bg-answer"></div>';
      if (spec.tasks) h += "<h4>Δοκιμάζω</h4>" + spec.tasks.map(function (t, i) {
        return "<p>" + (i + 1) + ". " + t[0] + ' <button type="button" class="bg-chip" data-a="' + i + '" aria-expanded="false">Έλεγχος</button></p><div class="bg-hint" id="lab-a' + i + '" hidden>' + t[1] + "</div>";
      }).join("");
      app.innerHTML = h;
      function $(id) { return document.getElementById("lab-" + id); }
      var timer = null;
      function draw() {
        var v = {};
        spec.ctrl.forEach(function (c) {
          var x = $(c.id).value; v[c.id] = c.opts ? x : +x;
          if (!c.opts) $("o-" + c.id).textContent = U.fmt(v[c.id], c.step < 0.1 ? 2 : c.step < 1 ? 1 : 0);
        });
        var r = spec.draw(v);
        spec.ctrl.forEach(function (c) { var d = app.querySelector('[data-c="' + c.id + '"]'); if (d) d.hidden = !!(r.hide && r.hide.indexOf(c.id) > -1); });
        $("figs").innerHTML = r.figs.map(function (f) { return '<div class="lab-fig"><h4>' + f[0] + "</h4>" + f[1] + "</div>"; }).join("");
        $("calc").innerHTML = r.calc.join("<br>");
        $("msg").innerHTML = r.msg || ""; $("msg").hidden = !r.msg;
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; } var p = $("play"); if (p) { p.textContent = "▶ Κίνηση"; p.setAttribute("aria-pressed", "false"); } }
      app.addEventListener("input", draw);
      app.addEventListener("change", draw);
      app.addEventListener("click", function (e) {
        var t = e.target, i = t.getAttribute && t.getAttribute("data-a");
        if (i !== null && i !== undefined) { var b = $("a" + i); b.hidden = !b.hidden; t.setAttribute("aria-expanded", b.hidden ? "false" : "true"); }
        if (t.id === "lab-reset") { stop(); spec.ctrl.forEach(function (c) { $(c.id).value = c.v; }); draw(); }
        if (t.id === "lab-play") {
          if (timer) return stop();
          t.textContent = "⏸ Παύση"; t.setAttribute("aria-pressed", "true");
          timer = setInterval(function () { var el = $(spec.play), c = +el.max - +el.min; el.value = +el.min + ((+el.value - +el.min + +el.step * 2) % c); draw(); }, 80);
        }
      });
      draw();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  };
  window.LabUI = U;
})();
