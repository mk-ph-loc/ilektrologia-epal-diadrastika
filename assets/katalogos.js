/* Αναζήτηση στη λίστα εφαρμογών, χωρίς τόνους και κεφαλαία. Χωρίς JavaScript η λίστα φαίνεται ολόκληρη. */
(function () {
  function aplo(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ"); }
  var pedio = document.getElementById("q");
  if (!pedio) return;
  var kamia = document.getElementById("kamia");
  var grammes = [].map.call(document.querySelectorAll(".efarmogi"), function (li) {
    var enotita = li.closest("section").querySelector("h2").textContent;
    return { li: li, s: aplo(li.textContent + " " + enotita) };
  });
  pedio.parentNode.hidden = false;
  pedio.addEventListener("input", function () {
    var lexeis = aplo(pedio.value).split(/\s+/).filter(Boolean), n = 0;
    grammes.forEach(function (g) {
      var nai = lexeis.every(function (l) { return g.s.indexOf(l) > -1; });
      g.li.hidden = !nai;
      if (nai) n++;
    });
    [].forEach.call(document.querySelectorAll("main section"), function (s) {
      if (!s.contains(pedio) && s.querySelector(".efarmogi")) s.hidden = !s.querySelector(".efarmogi:not([hidden])");
    });
    kamia.hidden = n > 0;
  });
})();
