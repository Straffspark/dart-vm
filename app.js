"use strict";
(() => {
  const app = document.getElementById("app");
  const lage = document.getElementById("lage");
  const NYCKEL = "trippel20";
  const ORDNING = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  // Vägen från 501 som de flesta niodartare tar.
  const VAG = [[60, "Trippel 20"], [60, "Trippel 20"], [60, "Trippel 20"], [60, "Trippel 20"], [60, "Trippel 20"], [60, "Trippel 20"], [60, "Trippel 20"], [57, "Trippel 19"], [24, "Dubbel 12"]];

  let TEMAN = [], TEMA = {}, FRAGA = {};
  let sparat = { r: {}, bast: null, leg: null, antalLeg: 0 };

  /* ---------- Hjälp ---------- */
  function h(typ, egenskaper, ...barn) {
    const el = document.createElement(typ);
    for (const [k, v] of Object.entries(egenskaper || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const b of barn.flat(9)) if (b != null && b !== false) el.append(b);
    return el;
  }
  const NS = "http://www.w3.org/2000/svg";
  function s(typ, egenskaper, ...barn) {
    const el = document.createElementNS(NS, typ);
    for (const [k, v] of Object.entries(egenskaper || {})) if (v != null) el.setAttribute(k, v);
    for (const b of barn.flat(9)) if (b != null && b !== false) el.append(b);
    return el;
  }
  function las() {
    try { sparat = Object.assign(sparat, JSON.parse(localStorage.getItem(NYCKEL) || "{}")); } catch (e) { /* privat läge */ }
  }
  function spara() {
    try { localStorage.setItem(NYCKEL, JSON.stringify(sparat)); } catch (e) { /* privat läge */ }
  }
  function blanda(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const grader = g => (g - 90) * Math.PI / 180;
  const komma = n => n.toFixed(2).replace(".", ",");

  /* ---------- Siffror i ståltråd ---------- */
  const TRAD = {
    0: "M5 0C1.6 0 0 3 0 8S1.6 16 5 16 10 13 10 8 8.4 0 5 0Z",
    1: "M2.4 3.2 6.2 0V16",
    2: "M.5 4.2C.6 1.6 2.5 0 5 0S9.5 1.7 9.5 4.4C9.5 8 .4 11.4.4 16H10",
    3: "M.8 2.8C1.6 1 3.2 0 5 0 7.6 0 9.2 1.6 9.2 3.8 9.2 6.2 7.4 7.5 4.6 7.5 7.8 7.5 9.9 9 9.9 11.7 9.9 14.4 7.7 16 5 16 2.6 16 .9 14.9.1 12.8",
    4: "M7.3 16V0L0 11.3H10",
    5: "M9.1 0H2L1.1 7.1C2.1 6.3 3.6 5.8 5 5.8 8 5.8 10 7.8 10 10.8 10 14 8 16 5 16 2.6 16 .9 14.9.1 13",
    6: "M8.9 1.5C8 .5 6.7 0 5.4 0 2 0 0 3.2 0 8.6 0 13.4 1.8 16 5 16 8 16 10 13.9 10 10.9 10 7.9 8 6.1 5.2 6.1 2.6 6.1.6 7.6.1 9.8",
    7: "M0 0H10C6.6 5 4.7 10 4.2 16",
    8: "M5 7.4C2.6 7.4 1 5.9 1 3.7S2.6 0 5 0 9 1.5 9 3.7 7.4 7.4 5 7.4C2 7.4 0 9.2 0 11.7S2 16 5 16 10 14.3 10 11.7 8 7.4 5 7.4Z",
    9: "M1.1 14.5C2 15.5 3.3 16 4.6 16 8 16 10 12.8 10 7.4 10 2.6 8.2 0 5 0 2 0 0 2.1 0 5.1 0 8.1 2 9.9 4.8 9.9 7.4 9.9 9.4 8.4 9.9 6.2"
  };
  const steg = c => c === "1" ? 8.2 : 13.4; // Ettan är smalare
  const bredd = tal => [...String(tal)].reduce((x, c) => x + steg(c), -3.4);
  const siffror = tal => { let x = 0; return [...String(tal)].map(c => { const p = s("path", { d: TRAD[c], transform: `translate(${c === "1" ? x - 1.9 : x} 0)` }); x += steg(c); return p; }); };
  function trad(tal, tjock = 1.5) {
    return s("svg", { class: "trad", viewBox: `-1.5 -1.5 ${bredd(tal) + 3} 19`, "stroke-width": tjock, "aria-hidden": "true" }, siffror(tal));
  }

  /* ---------- Tavlan ---------- */
  function ringbit(r1, r2, a, b) {
    const p = (r, g) => `${(r * Math.cos(grader(g))).toFixed(2)} ${(r * Math.sin(grader(g))).toFixed(2)}`;
    return `M${p(r2, a)}A${r2} ${r2} 0 0 1 ${p(r2, b)}L${p(r1, b)}A${r1} ${r1} 0 0 0 ${p(r1, a)}Z`;
  }
  function tavla({ lankar = false, traffar = null } = {}) {
    const svg = s("svg", { class: "tavla", viewBox: "-226 -226 452 452", role: lankar ? "group" : "img", "aria-label": lankar ? "Darttavla. Välj ett tema genom att trycka på en siffra, eller bull för att spela ett leg." : "Tavlan med pilarna du har satt" });
    svg.append(s("circle", { r: 226, fill: "#000" }));
    ORDNING.forEach((nr, i) => {
      const mitt = i * 18, a = mitt - 9, b = mitt + 9, mork = i % 2 === 0;
      const falt = mork ? "#0a0a0a" : "#f2dba0", ring = mork ? "#d3202f" : "#17854a";
      const [x, y] = [198 * Math.cos(grader(mitt)), 198 * Math.sin(grader(mitt))];
      const delar = [
        s("path", { d: ringbit(20, 160, a, b), fill: falt }),
        s("path", { d: ringbit(97, 109, a, b), fill: ring }),
        s("path", { d: ringbit(158, 171, a, b), fill: ring }),
        s("path", { class: "ton", d: ringbit(20, 226, a, b) }),
        s("g", { class: "trad nr", transform: `translate(${x} ${y}) scale(1.62) translate(${-bredd(nr) / 2} -8)` }, siffror(nr))
      ];
      if (lankar) {
        const [klara, alla] = framsteg(TEMA[nr]);
        if (klara) delar.push(s("path", { d: (() => { const g1 = a + 1.2, g2 = g1 + 15.6 * klara / alla, p = g => `${(221 * Math.cos(grader(g))).toFixed(2)} ${(221 * Math.sin(grader(g))).toFixed(2)}`; return `M${p(g1)}A221 221 0 0 1 ${p(g2)}`; })(), fill: "none", stroke: "#f2dba0", "stroke-width": 5 }));
        svg.append(s("a", { href: `#/tema/${nr}`, "aria-label": `${nr}: ${TEMA[nr].namn}. ${klara} av ${alla} rätt.` }, delar));
      } else svg.append(...delar);
    });
    const tradar = ORDNING.map((_, i) => { const g = grader(i * 18 + 9); return `M${20 * Math.cos(g)} ${20 * Math.sin(g)}L${171 * Math.cos(g)} ${171 * Math.sin(g)}`; }).join("");
    svg.append(s("g", { fill: "none", stroke: "#cfd6d2", "stroke-width": 1, "pointer-events": "none" },
      s("path", { d: tradar }), [97, 109, 158, 171].map(r => s("circle", { r }))));
    const bull = [s("circle", { r: 21, fill: "#17854a", stroke: "#cfd6d2" }), s("circle", { r: 10, fill: "#d3202f", stroke: "#cfd6d2" })];
    svg.append(lankar ? s("a", { href: "#/leg", "aria-label": "Bull: spela ett leg från 501" }, s("circle", { r: 34, fill: "transparent" }), bull, s("circle", { class: "ton", r: 21 })) : s("g", {}, bull));
    if (traffar) {
      svg.append(s("g", { class: "traffar" }, traffar.map((t, i) => s("circle", { class: i === traffar.length - 1 ? "ny" : null, cx: t[0], cy: t[1], r: 11, fill: "#fff", stroke: "#000", "stroke-width": 4 }))));
    }
    return svg;
  }

  /* ---------- Resultat ---------- */
  function framsteg(tema) {
    let klara = 0, alla = 0;
    for (const q of tema.fragor) { alla++; if (sparat.r[q.id] === 1) klara++; q.dj.forEach((_, i) => { alla++; if (sparat.r[`${q.id}.${i}`] === 1) klara++; }); }
    return [klara, alla];
  }
  const totalt = () => TEMAN.reduce((a, t) => { const [k, n] = framsteg(t); return [a[0] + k, a[1] + n]; }, [0, 0]);
  const missar = () => Object.keys(sparat.r).filter(k => sparat.r[k] === 0 && FRAGA[k.split(".")[0]]);
  function notera(id, ratt) { sparat.r[id] = ratt ? 1 : 0; spara(); }

  /* ---------- Byggstenar ---------- */
  function visa(...delar) {
    app.replaceChildren(...delar.flat().filter(Boolean));
    window.scrollTo(0, 0);
    const mal = app.querySelector("[data-fokus]");
    if (mal && visa.klar) { mal.setAttribute("tabindex", "-1"); mal.focus({ preventScroll: true }); }
    visa.klar = true;
  }
  const topp = (vanster, hoger) => h("div", { class: "topp" }, vanster, hoger && h("span", {}, hoger));
  const tillbaka = (href, text) => h("a", { href }, text);

  function svarsknappar(post, efter) {
    const ordning = post.o || blanda([0, 1, 2]);
    const knappar = ordning.map(i => h("button", { type: "button", onclick: () => valj(i) }, h("span", {}, post.s[i])));
    function valj(i) {
      ordning.forEach((j, n) => {
        const k = knappar[n]; k.disabled = true;
        if (j === 0) { k.classList.add("ratt"); k.append(h("em", {}, "Rätt")); }
        else if (j === i) { k.classList.add("fel"); k.append(h("em", {}, "Ditt svar")); }
      });
      lage.textContent = i === 0 ? "Rätt svar." : `Fel. Rätt svar är ${post.s[0]}.`;
      efter(i === 0);
    }
    return h("div", { class: "svar" }, knappar);
  }

  function fordjupning(q) {
    return h("section", { class: "djup" }, h("h2", {}, "Fördjupning"), h("ol", {}, q.dj.map((d, i) => {
      const li = h("li");
      const innehall = h("div", { class: "innehall", hidden: true, id: `dj${i}` });
      const rubrik = h("button", { type: "button", class: "rubrik", "aria-expanded": "false", "aria-controls": `dj${i}`, onclick: () => {
        const oppen = rubrik.getAttribute("aria-expanded") === "true";
        rubrik.setAttribute("aria-expanded", String(!oppen)); innehall.hidden = oppen;
      } }, h("span", { class: "prick" }), h("span", {}, d.f));
      innehall.append(svarsknappar(d, ratt => {
        notera(`${q.id}.${i}`, ratt); li.className = ratt ? "ja" : "nej";
        if (d.i) innehall.append(h("p", { class: "fakta" }, d.i));
      }));
      li.append(rubrik, innehall);
      return li;
    })));
  }

  // Ett frågeark. "efter" körs när huvudfrågan är besvarad och kan ge en extra rad text.
  function frageark(q, efter, { lankTema = true } = {}) {
    const ark = h("article", { class: "ark" }, h("h1", { class: "fraga", "data-fokus": true }, q.f));
    ark.append(svarsknappar(q, ratt => {
      notera(q.id, ratt);
      const rad = efter(ratt);
      if (rad) ark.append(h("p", { class: "traff" }, rad));
      if (q.i) ark.append(h("p", { class: "fakta" }, q.i));
      ark.append(fordjupning(q));
      if (lankTema && q.mer && TEMA[q.mer]) ark.append(h("p", { class: "vidare" }, "Mer om ämnet: ", h("a", { href: `#/tema/${q.mer}` }, `${q.mer}. ${TEMA[q.mer].namn}`)));
    }));
    return ark;
  }

  /* ---------- Sidor ---------- */
  function hem() {
    const [k, n] = totalt(), m = missar().length, leg = sparat.leg;
    visa(h("div", { class: "hem" },
      h("div", { class: "vanster" },
        h("header", {}, h("h1", { class: "titel", "aria-label": "Trippel 20" }, "Trippel", trad(20, 2)),
          h("p", { class: "ingress" }, `${n} frågor om dart, mest om VM. Tryck på en siffra för att välja tema.`)),
        h("div", { class: "tavelyta" }, tavla({ lankar: true })),
        h("div", { class: "start" },
          h("a", { class: "knapp", href: "#/leg" }, leg ? `Fortsätt legget, ${leg.kvar} kvar` : "Spela ett leg från 501"),
          h("p", { class: "hjalp" }, "Varje rätt svar är en pil som sitter. Nio rätt i rad är en niodartare.", sparat.bast ? ` Ditt bästa leg: ${sparat.bast} pilar.` : ""),
          m ? h("a", { class: "knapp lugn", href: "#/missar" }, m === 1 ? "Öva på din miss" : `Öva på dina ${m} missar`) : null)),
      h("div", {},
        h("section", { class: "teman" }, h("h2", {}, "Tjugo teman"),
          k ? h("p", { class: "hjalp" }, `Du har svarat rätt på ${k} av ${n}.`) : null,
          h("ol", { class: "temalista" }, TEMAN.map(t => { const [a, b] = framsteg(t); return h("li", {}, h("a", { href: `#/tema/${t.nr}`, "aria-label": `${t.nr}: ${t.namn}` }, trad(t.nr, 1.7), h("span", {}, h("strong", {}, t.namn), h("small", {}, t.om)), h("span", { class: "antal" }, a ? `${a} av ${b}` : ""))); }))),
        h("details", { class: "om" }, h("summary", {}, "Om frågorna"),
          h("p", {}, "PDC-VM är det VM som spelas på Alexandra Palace i dag. BDO-VM var det andra VM:et, på Lakeside, och spelades 1978–2020. Årtalet är det år finalen spelas: VM 2027 började i december 2026."),
          h("p", {}, "Uppgifterna gäller till och med den 28 december 2026, mitt under VM 2027. Rekord och antal kan alltså ha ändrats sedan dess."),
          h("p", {}, "Resultaten sparas bara i din webbläsare."),
          k || m ? h("button", { type: "button", onclick: () => { if (confirm("Nollställa alla svar och ditt bästa leg?")) { sparat = { r: {}, bast: null, leg: null, antalLeg: 0 }; spara(); hem(); } } }, "Nollställ mina resultat") : null))));
  }

  function temasida(nr) {
    const t = TEMA[nr]; if (!t) return hem();
    const forsta = t.fragor.find(q => !(q.id in sparat.r)) || t.fragor.find(q => sparat.r[q.id] === 0) || t.fragor[0];
    const borjat = t.fragor.some(q => q.id in sparat.r);
    visa(h("div", { class: "smal" }, topp(tillbaka("#/", "Till tavlan")),
      h("header", { class: "temahuvud" }, trad(t.nr, 1.5), h("div", {}, h("h1", { "data-fokus": true }, t.namn), h("p", {}, t.fragor.every(q => q.id in sparat.r) ? [h("strong", {}, `Varför ${t.nr}? `), t.varfor] : `${t.om}. Varför just ${t.nr}? Det visar sig när du har svarat på alla sex.`))),
      h("a", { class: "knapp", href: `#/fraga/${forsta.id}` }, !borjat ? "Börja" : t.fragor.every(q => sparat.r[q.id] === 1) ? "Ta om temat" : "Fortsätt"),
      h("ol", { class: "fragelista" }, t.fragor.map(q => h("li", {}, h("a", { href: `#/fraga/${q.id}` }, h("span", {}, q.f),
        h("span", { class: "status" }, sparat.r[q.id] === 1 ? "Rätt" : sparat.r[q.id] === 0 ? "Miss" : "",
          h("span", { class: "pilar", "aria-hidden": "true" }, q.dj.map((_, i) => { const v = sparat.r[`${q.id}.${i}`]; return h("i", { class: v === 1 ? "ja" : v === 0 ? "nej" : null }); })))))))));
  }

  function fragesida(id) {
    const q = FRAGA[id]; if (!q) return hem();
    const t = TEMA[q.nr], i = t.fragor.indexOf(q), nasta = t.fragor[i + 1];
    const fot = h("div", { class: "nasta", hidden: true }, h("a", { class: "knapp", href: nasta ? `#/fraga/${nasta.id}` : `#/tema/${t.nr}` }, nasta ? "Nästa fråga" : "Klart, se temat"));
    visa(h("div", { class: "smal" }, topp(tillbaka(`#/tema/${t.nr}`, `${t.nr}. ${t.namn}`), `Fråga ${i + 1} av ${t.fragor.length}`),
      frageark(q, () => { fot.hidden = false; }), fot));
  }

  /* ---------- Legget ---------- */
  function nyttLeg() { return { kvar: 501, traff: 0, kast: [], fragor: [], missar: [], nu: null }; }
  function dragFraga(leg) {
    const alla = Object.values(FRAGA).filter(q => !leg.fragor.includes(q.id));
    const pool = alla.length ? alla : Object.values(FRAGA);
    const senasteTeman = leg.fragor.slice(-12).map(id => FRAGA[id].nr);
    const maxNiva = leg.fragor.length < 3 ? 1 : leg.fragor.length < 6 ? 2 : 3;
    const vikt = q => (q.id in sparat.r ? (sparat.r[q.id] ? 4 : 1.5) : 0) + (senasteTeman.includes(q.nr) ? 2 : 0) + (q.niva > maxNiva ? 3 : 0) + Math.random();
    return pool.map(q => [vikt(q), q]).sort((a, b) => a[0] - b[0])[0][1];
  }
  function pilplats(leg) { // Var pilarna sitter: rätt i nästa fält på vägen, miss utanför dubbelringen.
    let n = 0;
    return leg.kast.map((ok, i) => {
      const v = Math.sin(i * 12.9898) * 43758.5453, d = (v - Math.floor(v)) - 0.5;
      if (!ok) { const g = grader(200 + i * 37 % 300); return [186 * Math.cos(g), 186 * Math.sin(g)]; }
      const [mitt, r] = n < 7 ? [0, 103] : n === 7 ? [198, 103] : [324, 164]; n++;
      const g = grader(mitt + d * 11); return [r * Math.cos(g), r * Math.sin(g)];
    });
  }
  function stallning(leg) {
    const omgangar = [];
    for (let i = 0; i < Math.max(9, Math.ceil((leg.kast.length + (leg.kvar ? 1 : 0)) / 3) * 3); i += 3) omgangar.push([0, 1, 2].map(k => leg.kast[i + k]));
    return h("div", { class: "stallning" },
      h("div", {}, h("div", { class: "kvar", role: "img", "aria-label": `${leg.kvar} kvar efter ${leg.kast.length} pilar` }, trad(leg.kvar, 1.5)),
        h("div", { class: "kast", "aria-hidden": "true" }, omgangar.map(o => h("span", {}, o.map(k => h("i", { class: k === 1 ? "ja" : k === 0 ? "nej" : null })))))),
      tavla({ traffar: pilplats(leg) }));
  }
  function legsida() {
    if (!sparat.leg) sparat.leg = nyttLeg();
    const leg = sparat.leg;
    if (!leg.nu) { const q = dragFraga(leg); leg.nu = q.id; leg.fragor.push(q.id); spara(); }
    const q = FRAGA[leg.nu];
    let tabla = stallning(leg);
    const knapp = h("button", { class: "knapp", type: "button", onclick: () => { if (leg.kvar === 0) avslutaLeg(); else legsida(); } }, "Nästa pil");
    const fot = h("div", { class: "nasta", hidden: true }, knapp);
    visa(h("div", { class: "smal" },
      topp(tillbaka("#/", "Till tavlan"), `Pil ${leg.kast.length + 1}`),
      tabla,
      frageark(q, ratt => {
        leg.nu = null; leg.kast.push(ratt ? 1 : 0);
        let text;
        if (ratt) { const [p, namn] = VAG[leg.traff++]; leg.kvar -= p; text = leg.kvar ? `${namn}! ${leg.kvar} kvar.` : `${namn}! Du checkar ut på ${leg.kast.length} pilar.`; }
        else { leg.missar.push(q.id); text = `Miss. ${leg.kvar} kvar.`; }
        spara();
        const ny = stallning(leg); tabla.replaceWith(ny); tabla = ny;
        if (!leg.kvar) knapp.textContent = "Se resultatet";
        fot.hidden = false;
        return text;
      }, { lankTema: false }), fot));
  }
  function avslutaLeg() {
    const leg = sparat.leg, n = leg.kast.length, rekord = !sparat.bast || n < sparat.bast;
    if (rekord) sparat.bast = n;
    sparat.antalLeg++; sparat.leg = null; spara();
    const snitt = 501 / n * 3;
    const omdome = n === 9 ? "En niodartare! Till och med 2026 hade det bara hänt sexton gånger i PDC-VM."
      : n <= 12 ? "Så snittar bara de allra bästa, och bara på en bra dag."
      : n <= 15 ? "Över 100 i snitt. Det räcker långt på Ally Pally."
      : n <= 21 ? "Ett stabilt leg som håller i en bra lokalserie."
      : "Dubbeln satt till slut. Titta på missarna och kasta igen.";
    visa(h("div", { class: "smal slut" }, topp(tillbaka("#/", "Till tavlan")),
      trad(n, 1.3), h("h1", { "data-fokus": true }, `Utcheckad på ${n} pilar`),
      h("p", {}, `Det ger ett snitt på ${komma(snitt)}. ${omdome}`),
      sparat.antalLeg > 1 ? h("p", {}, rekord ? "Det är ditt bästa leg hittills." : `Ditt bästa leg är på ${sparat.bast} pilar.`) : null,
      h("div", { class: "val" }, h("button", { class: "knapp", type: "button", onclick: legsida }, "Spela ett nytt leg"), leg.missar.length ? h("a", { class: "knapp lugn", href: "#/missar" }, "Öva på dina missar") : null),
      leg.missar.length ? [h("h2", { class: "avsnitt" }, "Här missade du"), h("ol", { class: "fragelista" }, leg.missar.map(id => h("li", {}, h("a", { href: `#/fraga/${id}` }, h("span", {}, FRAGA[id].f), h("span", { class: "status" }, `Tema ${FRAGA[id].nr}`)))))] : null));
  }

  /* ---------- Missar ---------- */
  function missida(lista, plats = 0) {
    lista = lista || blanda(missar());
    if (plats >= lista.length) {
      const kvar = missar().length;
      return visa(h("div", { class: "smal slut" }, topp(tillbaka("#/", "Till tavlan")), h("h1", { "data-fokus": true }, kvar ? "Genomgånget" : "Inga missar kvar"),
        h("p", {}, kvar ? `${kvar} ${kvar === 1 ? "fråga" : "frågor"} sitter inte än.` : "Frågor du svarar fel på samlas här, så att du kan ta om dem."),
        h("div", { class: "val" }, kvar ? h("button", { class: "knapp", type: "button", onclick: () => missida() }, "Ta om dem") : h("a", { class: "knapp", href: "#/leg" }, "Spela ett leg från 501"))));
    }
    const [id, del] = lista[plats].split("."), q = FRAGA[id];
    const fot = h("div", { class: "nasta", hidden: true }, h("button", { class: "knapp", type: "button", onclick: () => missida(lista, plats + 1) }, plats + 1 < lista.length ? "Nästa miss" : "Klart"));
    let ark;
    if (del === undefined) ark = frageark(q, () => { fot.hidden = false; }, { lankTema: false });
    else {
      const d = q.dj[+del];
      ark = h("article", { class: "ark" }, h("p", { class: "forald" }, `Följdfråga till: ${q.f} (${q.s[0]})`), h("h1", { class: "fraga", "data-fokus": true }, d.f));
      ark.append(svarsknappar(d, ratt => { notera(lista[plats], ratt); if (d.i) ark.append(h("p", { class: "fakta" }, d.i)); fot.hidden = false; }));
    }
    visa(h("div", { class: "smal" }, topp(tillbaka("#/", "Till tavlan"), `Miss ${plats + 1} av ${lista.length}`), ark, fot));
  }

  /* ---------- Start ---------- */
  function styr() {
    const [, sida, id] = location.hash.split("/");
    if (sida === "tema") temasida(+id);
    else if (sida === "fraga") fragesida(id);
    else if (sida === "leg") legsida();
    else if (sida === "missar") missida();
    else hem();
  }
  async function starta() {
    try {
      const svar = await fetch("fragor.json");
      if (!svar.ok) throw new Error(svar.status);
      TEMAN = await svar.json();
    } catch (e) {
      app.replaceChildren(h("p", { class: "laddar" }, "Frågorna gick inte att hämta. Kontrollera uppkopplingen och ladda om sidan."));
      return;
    }
    for (const t of TEMAN) { TEMA[t.nr] = t; for (const q of t.fragor) { q.nr = t.nr; FRAGA[q.id] = q; } }
    las();
    if (sparat.leg && sparat.leg.nu && !FRAGA[sparat.leg.nu]) sparat.leg = null;
    addEventListener("hashchange", styr);
    styr();
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  starta();
})();
