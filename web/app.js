/* FreeSic — player musicale senza pubblicità — frontend vanilla
   Nessuna dipendenza, nessun build: HTML + CSS + JS e basta. */

/* ------------------------------------------------------------------ lingua */
var lingua = localStorage.getItem("freesic.lingua") || "it";

const DIZ = {
  it: {
    home: "Home", cerca: "Ricerca", piaciuta: "Piaciuta", coda: "Coda",
    account: "Account", libreria: "La tua libreria", recenti: "Ascoltati di recente",
    ricerche: "Ricerche recenti", accedi: "Accedi", esci: "Esci",
    crea: "Crea un account",
    cerca_ph: "Cerca canzoni, album, artisti, playlist",
    avvio: "Fai partire la musica", coda_titolo: "Coda di riproduzione",
    coda_vuota: "La coda è vuota: avvia un brano per riempirla.",
    coda_nessun: "La coda è vuota.",
    vuoto_home: "Nessuna raccomandazione disponibile. Prova la ricerca.",
    vuoto_cerca: "Scrivi qualcosa e premi Invio, oppure scegli una ricerca recente.",
    vuoto_risultati: "Nessun risultato per",
    vuoto_tracce: "Nessuna traccia.",
    vuoto_piaciuta: "Nessun brano con «mi piace».",
    vuoto_cronologia: "Ancora niente: ascolta qualcosa e lo ritrovi qui.",
    caricamento: "Caricamento…",
    ricerca_corso: "Ricerca in corso…",
    errore: "Errore",
    riprova: "Riprova",
    mi_pace: "Mi piace", toglie_pace: "Togli dai mi piace",
    aggiunto: "Aggiunto a Piaciuta", tolto: "Tolto da Piaciuta",
    salvato: "✓ Salvato", salva: "+ Salva in libreria",
    in_rip: "In riproduzione",
    timer_off: "Nessun timer attivo", timer_on: "Spegnimento tra ~",
    timer_scaduto: "Timer scaduto: musica fermata.",
    loop_nessuno: "Loop disattivato: clicca per far ripartire la coda",
    loop_coda: "Loop della coda: a fine lista ricomincia dal primo brano",
    loop_uno: "Loop del brano: a fine brano riparte da capo",
    mescola_on: "Mescola attiva", mescola_off: "Mescola spenta",
    min: " min", brani: "brani", brano: "brano",
    coda_svuotata: "Coda svuotata", non_dispo: "Stream non disponibile",
    cerca_prima: "Prima scrivi qualcosa da cercare.",
    stile_titolo: "Scegli il tuo stile",
    stile_desc: "Cambia istantaneamente l'aspetto di FreeSic. Si combina con il tema chiaro e scuro.",
    stile_applicato: "Stile attivato: ",
  },
  en: {
    home: "Home", cerca: "Search", piaciuta: "Liked", coda: "Queue",
    account: "Account", libreria: "Your library", recenti: "Recently played",
    ricerche: "Recent searches", accedi: "Sign in", esci: "Sign out",
    crea: "Create an account",
    cerca_ph: "Search songs, albums, artists, playlists",
    avvio: "Start the music", coda_titolo: "Play queue",
    coda_vuota: "The queue is empty: play something to fill it.",
    coda_nessun: "The queue is empty.",
    vuoto_home: "Nothing recommended right now. Try searching.",
    vuoto_cerca: "Type something and press Enter, or pick a recent search.",
    vuoto_risultati: "No results for",
    vuoto_tracce: "No tracks.",
    vuoto_piaciuta: "No liked songs yet.",
    vuoto_cronologia: "Nothing here yet: play something and it will show up.",
    caricamento: "Loading…",
    ricerca_corso: "Searching…",
    errore: "Error",
    riprova: "Retry",
    mi_pace: "Like", toglie_pace: "Remove from liked",
    aggiunto: "Added to Liked", tolto: "Removed from Liked",
    salvato: "✓ Saved", salva: "+ Save to library",
    in_rip: "Now playing",
    timer_off: "No sleep timer", timer_on: "Stopping in ~",
    timer_scaduto: "Sleep timer ended: music paused.",
    loop_nessuno: "Loop off: click to repeat the queue",
    loop_coda: "Queue loop: restarts from the first track",
    loop_uno: "Track loop: repeats the current track",
    mescola_on: "Shuffle on", mescola_off: "Shuffle off",
    min: " min", brani: "tracks", brano: "track",
    coda_svuotata: "Queue cleared", non_dispo: "Stream unavailable",
    cerca_prima: "Type something to search first.",
    stile_titolo: "Choose your style",
    stile_desc: "Instantly change how FreeSic looks. Works in both dark and light mode.",
    stile_applicato: "Style applied: ",
  },
};

function tt(k) {
  const d = DIZ[lingua] || DIZ.it;
  return d[k] !== undefined ? d[k] : (DIZ.it[k] !== undefined ? DIZ.it[k] : k);
}

/* --------------------------------------------------------------- elementi */
const $ = (id) => document.getElementById(id);
const audio = $("audio");
const vista = $("vista");
const chips = $("chips");
const libreriaEl = $("libreria");
const codaEl = $("coda");
const listaCoda = $("lista-coda");
const avvioEl = $("avvio");

const stato = {
  vista: "home",
  filtri: [],
  filtroAttivo: null,
  coda: [],
  indice: -1,
  libreria: [],
  scaffali: [],
  utente: "",
  piaciuti: new Set(),
  modalita: "login",
  loop: "nessuno",
  mescola: false,
  volume: 100,
  volumePrec: 100,
  timer: null,
  timerFine: 0,
};

/* ------------------------------------------------------------- persistenza */
function leggi(chiave, predefinito) {
  try {
    const v = localStorage.getItem(chiave);
    return v === null ? predefinito : v;
  } catch (e) { return predefinito; }
}
function scrivi(chiave, valore) {
  try { localStorage.setItem(chiave, valore); } catch (e) { /* storage non disponibile */ }
}
function leggiJson(chiave, predefinito) {
  try { return JSON.parse(localStorage.getItem(chiave)) || predefinito; }
  catch (e) { return predefinito; }
}
function scriviJson(chiave, valore) { scrivi(chiave, JSON.stringify(valore)); }

/* ------------------------------------------------------------------ tema */
function temaPreferito() {
  const salvato = leggi("freesic.tema", "");
  if (salvato === "chiaro" || salvato === "scuro") return salvato;
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) return "chiaro";
  return "scuro";
}

function applicaTema(tema) {
  document.documentElement.dataset.tema = tema;
  const bottone = $("tema");
  if (bottone) {
    bottone.setAttribute("aria-pressed", tema === "chiaro" ? "true" : "false");
    bottone.title = tema === "chiaro" ? "Tema chiaro" : "Tema scuro";
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", tema === "chiaro" ? "#f2f2f7" : "#0a0a0d");
  scrivi("freesic.tema", tema);
}

function cambiaTema() {
  applicaTema(document.documentElement.dataset.tema === "chiaro" ? "scuro" : "chiaro");
}

/* -------------------------------------------------------------- utilità */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

const tempo = (sec) => {
  if (!sec && sec !== 0) return "--:--";
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
           : `${m}:${String(s).padStart(2, "0")}`;
};

const img = (url, alt) => url
  ? `<img src="/api/image?u=${encodeURIComponent(url)}" alt="${esc(alt || "")}" loading="lazy" onerror="this.src='${esc(url)}'">`
  : `<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" alt="">`;

const icona = (nome, classe) =>
  `<svg class="ico ${classe || ""}" aria-hidden="true"><use href="#i-${nome}"></use></svg>`;

const segnale = (messaggio) => `<div class="segnale">${esc(messaggio)}</div>`;

async function api(percorso, opzioni) {
  const op = opzioni || {};
  const init = { method: op.metodo || "GET", credentials: "same-origin" };
  if (op.corpo !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(op.corpo);
  }
  const r = await fetch(percorso, init);
  if (!r.ok) {
    let det = `${tt("errore")} ${r.status}`;
    try { det = (await r.json()).detail || det; } catch (e) { /* risposta non JSON */ }
    throw new Error(det);
  }
  if (r.status === 204) return {};
  return r.json();
}

/* avviso sottile in fondo allo schermo */
function notifica(testo) {
  const contenitore = $("avvisi");
  if (!contenitore) return;
  const el = document.createElement("div");
  el.className = "avviso";
  el.textContent = testo;
  contenitore.appendChild(el);
  setTimeout(() => {
    el.classList.add("esce");
    setTimeout(() => el.remove(), 420);
  }, 2600);
}

/* ---------------------------------------------------------------- account */
async function caricaSessione() {
  try {
    const d = await api("/api/auth/me");
    stato.utente = d.utente || "";
  } catch (e) { stato.utente = ""; }
  disegnaAccount();
  if (stato.utente) await caricaPiaciuti();
}

function disegnaAccount() {
  const bottone = $("btn-account");
  const etichetta = bottone && bottone.querySelector("span");
  if (etichetta) etichetta.textContent = stato.utente ? stato.utente : tt("accedi");
  if (bottone) {
    bottone.classList.toggle("attivo", Boolean(stato.utente));
    bottone.title = stato.utente ? `${stato.utente} · ${tt("esci")}` : tt("accedi");
  }
  const voce = $("voce-piaciuta");
  if (voce) {
    voce.classList.toggle("attivo", stato.vista === "piaciuta");
    voce.title = stato.utente ? "" : "Accedi per vedere i brani con mi piace";
  }
  if (!stato.utente) {
    stato.piaciuti = new Set();
    aggiornaCuori();
  }
}

async function caricaPiaciuti() {
  try {
    const d = await api("/api/mipiace");
    stato.piaciuti = new Set((d.items || []).map((x) => x.videoId));
  } catch (e) { stato.piaciuti = new Set(); }
  aggiornaCuori();
}

function aggiornaCuori() {
  document.querySelectorAll("[data-piace]").forEach((b) => {
    const id = b.dataset.piace;
    if (!id) return;
    const attivo = stato.piaciuti.has(id);
    b.classList.toggle("attivo", attivo);
    b.setAttribute("aria-pressed", attivo ? "true" : "false");
    b.title = attivo ? tt("toglie_pace") : tt("mi_pace");
    b.setAttribute("aria-label", b.title);
  });
}

async function alternaMiPiace(videoId, brano) {
  if (!videoId) return;
  if (!stato.utente) { apriModale("login"); return; }
  const attivo = stato.piaciuti.has(videoId);
  try {
    if (attivo) {
      await api(`/api/mipiace/${encodeURIComponent(videoId)}`, { metodo: "DELETE" });
      stato.piaciuti.delete(videoId);
      notifica(tt("tolto"));
    } else {
      const d = await api("/api/mipiace", {
        metodo: "POST",
        corpo: {
          videoId,
          title: brano.title || "",
          artist: brano.artist || "",
          album: brano.album || "",
          thumbnail: brano.thumbnail || "",
          duration: brano.duration || 0,
        },
      });
      (d.items || []).forEach((x) => stato.piaciuti.add(x.videoId));
      notifica(tt("aggiunto"));
    }
    aggiornaCuori();
    document.querySelectorAll(`[data-piace="${CSS.escape(videoId)}"]`).forEach((b) => {
      b.classList.remove("battito");
      void b.offsetWidth;
      b.classList.add("battito");
    });
    if (stato.vista === "piaciuta") vistaPiaciuta();
  } catch (e) {
    const errore = $("acc-errore");
    if (errore) errore.textContent = e.message;
    notifica(e.message);
  }
}

/* --------------------------------------------------------------- modali */
function apriModale(modalita) {
  stato.modalita = modalita || "login";
  const modale = $("modale");
  modale.classList.remove("nascosto");
  aggiornaSchede();
  $("acc-errore").textContent = "";
  const campoUtente = $("acc-utente");
  const ultimo = leggi("freesic.ultimo_utente", "");
  if (ultimo && !campoUtente.value) campoUtente.value = ultimo;
  $("acc-password").value = "";
  requestAnimationFrame(() => {
    modale.classList.add("aperto");
    campoUtente.focus();
  });
}

function chiudiModale(modale) {
  const m = modale || $("modale");
  m.classList.remove("aperto");
  setTimeout(() => m.classList.add("nascosto"), 300);
}

function aggiornaSchede() {
  const login = stato.modalita === "login";
  $("scheda-accesso").classList.toggle("attivo", login);
  $("scheda-registro").classList.toggle("attivo", !login);
  $("titolo-modale").textContent = login ? "Accedi a FreeSic" : tt("crea");
  $("form-account").querySelector("button[type=submit]").textContent = login ? tt("accedi") : tt("crea");
  $("acc-password").autocomplete = login ? "current-password" : "new-password";
}

async function inviaAccount(e) {
  e.preventDefault();
  const errore = $("acc-errore");
  const nome = $("acc-utente").value.trim();
  const password = $("acc-password").value;
  const percorso = stato.modalita === "login" ? "/api/auth/login" : "/api/auth/register";
  errore.textContent = "";
  try {
    const d = await api(percorso, { metodo: "POST", corpo: { username: nome, password } });
    stato.utente = d.utente || nome;
    $("acc-password").value = "";
    scrivi("freesic.ultimo_utente", stato.utente);
    chiudiModale();
    disegnaAccount();
    await caricaPiaciuti();
    notifica(`${tt("accedi")}: ${stato.utente}`);
    if (stato.vista === "piaciuta") vistaPiaciuta();
  } catch (err) { errore.textContent = err.message; }
}

async function esciAccount() {
  try { await api("/api/auth/logout", { metodo: "POST" }); } catch (e) { /* ignorato */ }
  stato.utente = "";
  stato.piaciuti = new Set();
  disegnaAccount();
  aggiornaCuori();
  if (stato.vista === "piaciuta") selezionaVista("home");
}

/* ------------------------------------------------------- libreria locale */
function caricaLibreria() {
  stato.libreria = leggiJson("musica.libreria", []);
  disegnaLibreria();
}

function salvaLibreria() {
  scriviJson("musica.libreria", stato.libreria);
  disegnaLibreria();
}

function disegnaLibreria() {
  if (!stato.libreria.length) {
    libreriaEl.innerHTML = `<p class="vuoto vuoto-piccolo">Le playlist che ascolti vengono salvate qui.</p>`;
    return;
  }
  libreriaEl.innerHTML = stato.libreria.map((it) => `
    <a data-browse="${esc(it.browseId || "")}" data-tipo="${esc(it.type || "")}"
       data-titolo="${esc(it.title || "")}" data-thumb="${esc(it.thumbnail || "")}">
      ${img(it.thumbnail, it.title)}
      <span>${esc(it.title)}</span>
    </a>`).join("");
}

function aggiungiAllaLibreria(item) {
  if (!item || !item.browseId) return false;
  if (stato.libreria.some((x) => x.browseId === item.browseId)) return false;
  stato.libreria.unshift({
    browseId: item.browseId, title: item.title, type: item.type, thumbnail: item.thumbnail,
  });
  stato.libreria = stato.libreria.slice(0, 12);
  salvaLibreria();
  return true;
}

/* --------------------------------------------- cronologia e ricerche recenti */
function salvaCronologia(b) {
  if (!b || !b.videoId) return;
  const lista = leggiJson("freesic.cronologia", [])
    .filter((x) => x.videoId !== b.videoId);
  lista.unshift({
    videoId: b.videoId, title: b.title || "", artist: b.artist || "",
    album: b.album || "", thumbnail: b.thumbnail || "", duration: b.duration || 0,
  });
  scriviJson("freesic.cronologia", lista.slice(0, 12));
  disegnaCronologia();
}

function disegnaCronologia() {
  const el = $("cronologia");
  if (!el) return;
  const lista = leggiJson("freesic.cronologia", []);
  if (!lista.length) {
    el.innerHTML = `<p class="vuoto vuoto-piccolo">${tt("vuoto_cronologia")}</p>`;
    return;
  }
  el.innerHTML = lista.map((b, i) => `
    <a data-crono="${i}" title="${esc(b.title)}">
      ${img(b.thumbnail, b.title)}
      <span class="testo">
        <span class="t">${esc(b.title)}</span>
        <span class="a cantante">${esc(b.artist || "")}</span>
      </span>
    </a>`).join("");
}

function salvaRicerca(q) {
  q = (q || "").trim();
  if (!q) return;
  const lista = leggiJson("freesic.ricerche", []).filter((x) => x.toLowerCase() !== q.toLowerCase());
  lista.unshift(q);
  scriviJson("freesic.ricerche", lista.slice(0, 8));
  disegnaRicerche();
}

function disegnaRicerche() {
  const el = $("ricerche-recenti");
  if (!el) return;
  const lista = leggiJson("freesic.ricerche", []);
  el.innerHTML = lista.map((q) =>
    `<button class="ricerca-rapida" data-q="${esc(q)}" title="${esc(q)}">${icona("cerca")}${esc(q)}</button>`
  ).join("");
}

/* ------------------------------------------------------------- rendering */
function scheletro() {
  return `<div class="scheletro-wrap" aria-hidden="true">
    <div class="scheletro scheletro-titolo"></div>
    <div class="scheletro-griglia">${'<div class="scheletro"></div>'.repeat(6)}</div>
  </div>`;
}

/* scrive nella vista facendo entrare i pezzi uno dopo l'altro */
function mostra(html) {
  vista.innerHTML = html;
  Array.from(vista.children).forEach((el, i) => {
    el.style.animationDelay = `${Math.min(i * 60, 420)}ms`;
  });
  vista.classList.remove("entra");
  void vista.offsetWidth;
  vista.classList.add("entra");
  vista.scrollTop = 0;
}

function griglia(items) {
  return `<div class="griglia">${items.map((it) => `
    <div class="card" data-browse="${esc(it.browseId || "")}" data-video="${esc(it.videoId || "")}">
      <div class="miniatura">${img(it.thumbnail, it.title)}
        ${it.videoId ? `<span class="play">${icona("play")}</span>` : ""}
        ${it.videoId ? `<button class="btn-piace card-piace" data-piace="${esc(it.videoId)}"
            title="${tt("mi_pace")}" aria-label="${tt("mi_pace")}">${icona("cuore", "ico-cuore")}${icona("cuore-pieno", "ico-cuore-pieno")}</button>` : ""}
      </div>
      <h3>${esc(it.title)}</h3>
      <p>${esc(it.subtitle || it.artist || "")}</p>
    </div>`).join("")}</div>`;
}

function tracce(items) {
  return `<table class="tracce">
    <thead><tr><th class="idx">#</th><th>Titolo</th><th>Album</th><th class="durata">Durata</th><th class="azioni"></th></tr></thead>
    <tbody>${items.map((it, i) => `
      <tr data-video="${esc(it.videoId || "")}" data-idx="${i}">
        <td class="idx">${i + 1}</td>
        <td><div class="titolo-cella">${img(it.thumbnail, it.title)}
          <div><div class="titolo-traccia">${esc(it.title)}</div>
          <div class="meta">${esc(it.artist || "")}</div></div></div></td>
        <td class="meta album">${esc(it.album || "")}</td>
        <td class="durata">${esc(it.durationText || tempo(it.duration))}</td>
        <td class="azioni">
          <button class="btn-piace" data-piace="${esc(it.videoId || "")}"
                  title="${tt("mi_pace")}" aria-label="${tt("mi_pace")}">${icona("cuore", "ico-cuore")}${icona("cuore-pieno", "ico-cuore-pieno")}</button>
          <button class="btn-singolo" title="Riproduci" aria-label="Riproduci">${icona("play")}</button>
        </td>
      </tr>`).join("")}</tbody></table>`;
}

function sezione(titolo, contenuto, indice) {
  return `<div class="scaffale" data-sec="${indice}"><h2>${esc(titolo)}</h2>${contenuto}</div>`;
}

/* gli elementi della sezione che contiene l'elemento passato */
function elementiDi(el) {
  const box = el && el.closest ? el.closest("[data-sec]") : null;
  if (!box) return [];
  return stato.scaffali[Number(box.dataset.sec)] || [];
}

/* ----------------------------------------------------------------- viste */
async function vistaHome() {
  mostra(scheletro());
  try {
    const dati = await api("/api/home");
    if (!dati.shelves || !dati.shelves.length) {
      mostra(`<p class="vuoto">${tt("vuoto_home")}</p>`);
      return;
    }
    stato.scaffali = dati.shelves.map((s) => s.items);
    mostra(dati.shelves.map((s, i) => sezione(s.title, griglia(s.items), i)).join(""));
    aggiornaCuori();
  } catch (e) {
    mostra(`${segnale("Home non disponibile: " + e.message)}
      <button class="btn-grigio" id="btn-riprova">${tt("riprova")}</button>`);
    const b = $("btn-riprova");
    if (b) b.onclick = vistaHome;
  }
}

function vistaRicercaVuota() {
  const lista = leggiJson("freesic.ricerche", []);
  const suggerimenti = lista.length
    ? `<div class="scaffale"><h2>${tt("ricerche")}</h2>
         <div class="liste-veloci liste-grandi">
           ${lista.map((q) => `<button class="ricerca-rapida" data-q="${esc(q)}">${icona("cerca")}${esc(q)}</button>`).join("")}
         </div></div>`
    : "";
  mostra(`<p class="vuoto">${tt("vuoto_cerca")}</p>${suggerimenti}`);
}

function disegnaChips(filtri, attivo) {
  stato.filtri = filtri || [];
  stato.filtroAttivo = attivo || null;
  chips.innerHTML = "";
  const tutti = [{ label: "Tutto", params: null }].concat(stato.filtri);
  const visti = new Set();
  for (const f of tutti) {
    const p = f.params || null;
    if (visti.has(p)) continue;
    visti.add(p);
    const b = document.createElement("button");
    b.className = "chip" + (p === (attivo || null) ? " attivo" : "");
    b.textContent = f.label;
    b.dataset.params = f.params || "";
    chips.appendChild(b);
  }
}

async function vistaRicerca(q, params) {
  if (!q || !q.trim()) { notifica(tt("cerca_prima")); return; }
  mostra(`<p class="vuoto">${tt("ricerca_corso")}</p>`);
  salvaRicerca(q);
  try {
    const par = new URLSearchParams({ q: q });
    if (params) par.set("params", params);
    const url = `/api/search?${par.toString()}`;
    const dati = await api(url);
    disegnaChips(dati.filters, params || null);
    if (!dati.sections.length) {
      mostra(`<p class="vuoto">${tt("vuoto_risultati")} «${esc(q)}».</p>`);
      return;
    }
    stato.scaffali = dati.sections.map((s) => s.items);
    mostra(dati.sections.map((s, i) => {
      if (s.type === "message") return `<p class="vuoto">${esc(s.message || "Nessun risultato.")}</p>`;
      if (s.type === "song") return sezione(s.title || "Canzoni", tracce(s.items), i);
      if (s.items.length && s.items[0].browseId) return sezione(s.title, griglia(s.items), i);
      if (s.items.length) return sezione(s.title, tracce(s.items), i);
      return "";
    }).join(""));
    aggiornaCuori();
    segnaInRiproduzione();
  } catch (e) {
    mostra(segnale("Ricerca non riuscita: " + e.message));
  }
}

async function vistaDettaglio(browseId) {
  mostra(scheletro());
  try {
    const d = await api(`/api/browse/${encodeURIComponent(browseId)}`);
    const copertina = d.thumbnail || (d.items[0] && d.items[0].thumbnail) || "";
    const tracceHtml = d.items.length ? tracce(d.items) : `<p class="vuoto">${tt("vuoto_tracce")}</p>`;
    stato.scaffali = [d.items];
    const giaSalvato = stato.libreria.some((x) => x.browseId === browseId);
    mostra(`
      <div class="scaffale" data-sec="0">
      <div class="intestazione">
        ${img(copertina, d.title)}
        <div class="info">
          <h1>${esc(d.title)}</h1>
          ${d.subtitle ? `<p>${esc(d.subtitle)}</p>` : ""}
          ${d.description ? `<p>${esc(d.description)}</p>` : ""}
          <div class="azioni">
            ${d.items.some((i) => i.videoId)
              ? `<button class="btn-rosso" id="riproduci-tutto">${icona("play")}Riproduci</button>` : ""}
            <button class="btn-grigio ${giaSalvato ? "salvato" : ""}" id="salva-libreria">
              ${giaSalvato ? tt("salvato") : tt("salva")}</button>
          </div>
        </div>
      </div>
      ${tracceHtml}</div>`);
    const btnSalva = $("salva-libreria");
    if (btnSalva) btnSalva.onclick = () => {
      const fatto = aggiungiAllaLibreria({ browseId, title: d.title, type: d.type, thumbnail: copertina });
      btnSalva.textContent = fatto ? tt("salvato") : tt("salva");
      btnSalva.classList.toggle("salvato", Boolean(fatto));
      if (fatto) notifica(tt("salvato"));
    };
    const btnPlay = $("riproduci-tutto");
    if (btnPlay) btnPlay.onclick = () => avvia(d.items, 0);
    aggiornaCuori();
    segnaInRiproduzione();
  } catch (e) {
    mostra(segnale("Contenuto non disponibile: " + e.message));
  }
}

async function vistaPiaciuta() {
  if (!stato.utente) { apriModale("login"); return; }
  mostra(scheletro());
  try {
    const d = await api("/api/playlist/piaciuta");
    stato.scaffali = [d.items];
    mostra(`
      <div class="scaffale" data-sec="0">
      <div class="intestazione">
        ${img(d.thumbnail, d.title)}
        <div class="info">
          <h1>${esc(d.title)}</h1>
          <p>${esc(d.subtitle || "")}</p>
          <div class="azioni">
            ${d.items.length ? `<button class="btn-rosso" id="riproduci-tutto">${icona("play")}Riproduci</button>` : ""}
          </div>
        </div>
      </div>
      ${d.items.length ? tracce(d.items) : `<p class="vuoto">${tt("vuoto_piaciuta")}</p>`}
      </div>`);
    const btnPlay = $("riproduci-tutto");
    if (btnPlay) btnPlay.onclick = () => avvia(d.items, 0);
    aggiornaCuori();
    segnaInRiproduzione();
  } catch (e) {
    mostra(segnale("Playlist non disponibile: " + e.message));
  }
}

function selezionaVista(nome) {
  stato.vista = nome;
  document.querySelectorAll(".nav-item[data-view]").forEach((n) => {
    n.classList.toggle("attivo", n.dataset.view === nome);
  });
  const voce = $("voce-piaciuta");
  if (voce && voce.dataset.view === "piaciuta") voce.classList.toggle("attivo", nome === "piaciuta");
}

/* --------------------------------------------------------- riproduzione */
function mostraAvvio() { if (avvioEl) avvioEl.classList.remove("nascosto"); }
function nascondiAvvio() { if (avvioEl) avvioEl.classList.add("nascosto"); }

function avviaAutomatico() {
  // Disabilitato: l'autoplay richiede un'interazione utente
}


function avvia(brani, indice) {
  const elenco = (brani || []).filter((b) => b && b.videoId);
  if (!elenco.length) return;
  stato.coda = elenco;
  stato.indice = -1;
  suona(indice);
}

function suona(indice) {
  if (indice < 0 || indice >= stato.coda.length) return;
  const b = stato.coda[indice];
  stato.indice = indice;
  audio.src = `/api/stream/${encodeURIComponent(b.videoId)}?_=${Date.now()}`;
  audio.load();
  const p = audio.play();
  if (p && p.catch) p.catch((e) => {
    if (e && e.name === "NotAllowedError") { mostraAvvio(); return; }
    const ar = $("artista-brano");
    if (ar) ar.textContent = "Errore: " + (e && e.message ? e.message : "");
  });
  aggiornaPlayer(b);
  arricchisci(b);
  precaricaProssimo();
  salvaCronologia(b);
  disegnaCoda();
  segnaInRiproduzione();
}

const _prefetched = new Set();
function precaricaProssimo() {
  if (!stato.coda.length || stato.mescola || stato.loop === "uno") return;
  const prox = stato.indice + 1 < stato.coda.length
    ? stato.indice + 1
    : (stato.loop === "coda" ? 0 : -1);
  if (prox < 0 || prox === stato.indice) return;
  const vid = stato.coda[prox] && stato.coda[prox].videoId;
  if (!vid || _prefetched.has(vid)) return;
  _prefetched.add(vid);
  if (_prefetched.size > 64) _prefetched.clear();
  fetch(`/api/track/${encodeURIComponent(vid)}`, { credentials: "same-origin" }).catch(() => {});
}

async function arricchisci(b) {
  /* completa artista/album/copertina con i metadati risolti dal backend */
  if (!b.videoId) return;
  try {
    const d = await api(`/api/track/${encodeURIComponent(b.videoId)}`);
    const corrente = stato.coda[stato.indice];
    if (!corrente || corrente.videoId !== b.videoId) return;
    const aggiornato = {
      ...corrente,
      artist: corrente.artist || d.artist || "",
      album: corrente.album || d.album || "",
      thumbnail: corrente.thumbnail || d.thumbnail,
      duration: corrente.duration || d.duration,
    };
    stato.coda[stato.indice] = aggiornato;
    aggiornaPlayer(aggiornato);
    disegnaCoda();
  } catch (e) { /* metadati non disponibili: la riproduzione continua */ }
}

function prossimoIndice() {
  const n = stato.coda.length;
  if (!n) return -1;
  if (stato.mescola && n > 1) {
    let i = stato.indice;
    while (i === stato.indice) i = Math.floor(Math.random() * n);
    return i;
  }
  return stato.indice + 1 < n ? stato.indice + 1 : -1;
}

function successivo() {
  const i = prossimoIndice();
  if (i >= 0) { suona(i); return; }
  audio.pause();
  audio.currentTime = 0;
  aggiornaBarra();
}

function precedente() {
  if (audio.currentTime > 4) { audio.currentTime = 0; return; }
  if (stato.indice > 0) {
    const i = stato.mescola && stato.coda.length > 1
      ? Math.floor(Math.random() * stato.coda.length)
      : stato.indice - 1;
    suona(i);
  } else {
    audio.currentTime = 0;
  }
}

/* ------------------------------------------------------- loop e mescola */
const MODI_LOOP = ["nessuno", "coda", "uno"];
function testoLoop(modo) {
  return tt("loop_" + modo);
}

function loopSalvato() {
  const salvato = leggi("freesic.loop", "nessuno");
  return MODI_LOOP.includes(salvato) ? salvato : "nessuno";
}

function disegnaLoop() {
  const b = $("btn-loop");
  if (!b) return;
  b.classList.toggle("attivo", stato.loop !== "nessuno");
  b.classList.toggle("modo-coda", stato.loop === "coda");
  b.classList.toggle("modo-uno", stato.loop === "uno");
  b.dataset.modo = stato.loop;
  /* etichetta di testo non visibile: la leggono gli screen reader e i test */
  const etichetta = b.querySelector(".solo-testo");
  if (etichetta) etichetta.textContent = { nessuno: "↻", coda: "∞", uno: "↺" }[stato.loop];
  b.title = testoLoop(stato.loop);
  b.setAttribute("aria-label", testoLoop(stato.loop));
}

function cambiaLoop() {
  stato.loop = MODI_LOOP[(MODI_LOOP.indexOf(stato.loop) + 1) % MODI_LOOP.length];
  scrivi("freesic.loop", stato.loop);
  disegnaLoop();
  notifica(testoLoop(stato.loop));
}

function aFineBrano() {
  if (stato.loop === "uno") {
    audio.currentTime = 0;
    audio.play().catch(() => { mostraAvvio(); });
    return;
  }
  if (stato.loop === "coda" && stato.coda.length) {
    if (stato.indice + 1 < stato.coda.length) suona(stato.indice + 1);
    else suona(0);
    return;
  }
  successivo();
}

function disegnaMescola() {
  const b = $("mescola");
  if (!b) return;
  b.classList.toggle("attivo", stato.mescola);
  b.title = stato.mescola ? tt("mescola_on") : tt("mescola_off");
}

function alternaMescola() {
  stato.mescola = !stato.mescola;
  scrivi("freesic.mescola", stato.mescola ? "1" : "0");
  disegnaMescola();
  notifica(stato.mescola ? tt("mescola_on") : tt("mescola_off"));
}

/* ------------------------------------------------------------ player UI */
function aggiornaTitolo(testo) {
  const el = $("titolo-brano");
  if (!el) return;
  el.classList.remove("marquee");
  el.textContent = testo || "—";
  el.title = testo || "";
  requestAnimationFrame(() => {
    if (el.scrollWidth > el.clientWidth + 2) {
      const q = esc(testo);
      el.innerHTML = `<span class="q">${q}</span><span class="q" aria-hidden="true">${q}</span>`;
      el.classList.add("marquee");
    }
  });
}

function aggiornaPlayer(b) {
  aggiornaTitolo(b.title || "");
  const ar = $("artista-brano");
  if (ar) ar.textContent = b.artist || b.album || "";
  const cop = $("copertina");
  if (cop && b.thumbnail) {
    cop.style.opacity = "0";
    cop.onload = () => { cop.style.opacity = "1"; };
    cop.onerror = () => { cop.style.opacity = "1"; };
    cop.src = `/api/image?u=${encodeURIComponent(b.thumbnail)}`;
    cop.alt = b.title || "";
  }
  const ttEl = $("tempo-totale");
  if (ttEl) ttEl.textContent = tempo(b.duration || 0);
  if (b.title) {
    document.title = b.artist ? `${b.title} · ${b.artist} — FreeSic` : `${b.title} — FreeSic`;
  }
  aggiornaSfondoArte(b.thumbnail);
  aggiornaOverlayNow(b);
  const cuore = $("btn-piace-player");
  if (cuore) { cuore.dataset.piace = b.videoId || ""; cuore.classList.remove("nascosto"); }
  aggiornaCuori();

  if ("mediaSession" in navigator && window.MediaMetadata) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: b.title || "",
        artist: b.artist || "",
        album: b.album || "",
        artwork: b.thumbnail
          ? [{ src: `/api/image?u=${encodeURIComponent(b.thumbnail)}`, sizes: "512x512", type: "image/jpeg" }]
          : [],
      });
    } catch (e) { /* non supportato */ }
  }
}

function aggiornaBarra() {
  const d = audio.duration || 0;
  const seek = $("seek");
  const pct = d ? (audio.currentTime / d) * 100 : 0;
  if (seek) {
    seek.value = String(Math.round(pct * 10));
    seek.style.setProperty("--p", pct.toFixed(2) + "%");
    seek.setAttribute("aria-valuetext", `${tempo(audio.currentTime)} / ${tempo(d)}`);
  }
  const ta = $("tempo-attuale");
  if (ta) ta.textContent = tempo(audio.currentTime);
  const nSeek = $("now-seek");
  if (nSeek) {
    nSeek.value = String(Math.round(pct * 10));
    nSeek.style.setProperty("--p", pct.toFixed(2) + "%");
  }
  const nAtt = $("now-t-att");
  if (nAtt) nAtt.textContent = tempo(audio.currentTime);
  const nTot = $("now-t-tot");
  if (nTot && d) nTot.textContent = tempo(d);
}

/* il tempo corre liscio: un fotogramma alla volta invece dei 4 al secondo
   del timeupdate */
let cicloBarra = 0;
function avviaBarra() {
  cancelAnimationFrame(cicloBarra);
  const passo = () => {
    aggiornaBarra();
    if (!audio.paused && !audio.seeking) cicloBarra = requestAnimationFrame(passo);
  };
  cicloBarra = requestAnimationFrame(passo);
}
function fermaBarra() {
  cancelAnimationFrame(cicloBarra);
  cicloBarra = 0;
  aggiornaBarra();
}

function segnaInRiproduzione() {
  const b = stato.coda[stato.indice];
  document.querySelectorAll("tr.in-riproduzione").forEach((tr) => {
    tr.classList.remove("in-riproduzione");
    const idx = tr.querySelector(".idx");
    if (idx && idx.dataset.n) idx.textContent = idx.dataset.n;
  });
  listaCoda.querySelectorAll("li.corrente").forEach((li) => li.classList.remove("corrente"));
  if (!b) return;
  document.querySelectorAll("tr[data-video]").forEach((tr) => {
    if (tr.dataset.video !== b.videoId) return;
    tr.classList.add("in-riproduzione");
    const idx = tr.querySelector(".idx");
    if (idx) {
      if (!idx.dataset.n) idx.dataset.n = idx.textContent;
      idx.innerHTML = `<span class="eq"><i></i><i></i><i></i></span>`;
      idx.title = tt("in_rip");
    }
  });
  const voce = listaCoda.querySelector(`li[data-idx="${stato.indice}"]`);
  if (voce) voce.classList.add("corrente");
}

function disegnaCoda() {
  listaCoda.innerHTML = stato.coda.map((b, i) => `
    <li data-idx="${i}">
      ${img(b.thumbnail, b.title)}
      <div class="testo"><div class="t">${esc(b.title)}</div><div class="a">${esc(b.artist || "")}</div></div>
    </li>`).join("");
  const conta = $("coda-conta");
  const n = stato.coda.length;
  if (conta) conta.textContent = `${n} ${n === 1 ? tt("brano") : tt("brani")}`;
  const vuota = $("coda-vuota");
  if (vuota) vuota.classList.toggle("nascosto", n > 0);
  segnaInRiproduzione();
  if (stato.indice >= 0) {
    const el = listaCoda.querySelector(`li[data-idx="${stato.indice}"]`);
    if (el) el.scrollIntoView({ block: "nearest" });
  }
}

function apriCoda() {
  codaEl.classList.add("aperta");
  document.body.classList.add("coda-aperta");
  disegnaCoda();
}
function chiudiCoda() {
  codaEl.classList.remove("aperta");
  document.body.classList.remove("coda-aperta");
}
function alternaCoda() {
  codaEl.classList.contains("aperta") ? chiudiCoda() : apriCoda();
}

/* ---------------------------------------------------------------- volume */
function aggiornaVolume() {
  const v = $("volume");
  const b = $("btn-volume");
  const effettivo = stato.muto ? 0 : stato.volume;
  if (v) {
    v.value = String(effettivo);
    v.style.setProperty("--p", effettivo + "%");
  }
  audio.volume = Math.max(0, Math.min(1, effettivo / 100));
  if (b) {
    const muto = stato.muto || stato.volume === 0;
    b.classList.toggle("attivo", muto);
    b.title = muto ? "Riattiva il volume" : "Metti in muto";
    b.setAttribute("aria-label", b.title);
    b.querySelector(".ico-volume").style.display = muto ? "none" : "block";
    b.querySelector(".ico-muto").style.display = muto ? "block" : "none";
  }
}

function alternaVolume() {
  if (stato.muto || stato.volume === 0) {
    stato.muto = false;
    stato.volume = stato.volumePrec || 70;
  } else {
    stato.volumePrec = stato.volume;
    stato.muto = true;
  }
  scrivi("freesic.volume", String(stato.volume));
  aggiornaVolume();
}

/* -------------------------------------------------------------- timer */
const MODAL_TIMER = () => $("modale-timer");

function apriTimer() {
  const m = MODAL_TIMER();
  if (!m) return;
  m.classList.remove("nascosto");
  requestAnimationFrame(() => m.classList.add("aperto"));
  aggiornaStatoTimer();
}

function impostaTimer(ms) {
  if (stato.timer) clearTimeout(stato.timer);
  stato.timerFine = Date.now() + ms;
  stato.timer = setTimeout(() => {
    audio.pause();
    stato.timer = null;
    stato.timerFine = 0;
    aggiornaStatoTimer();
    notifica(tt("timer_scaduto"));
  }, ms);
  aggiornaStatoTimer();
  notifica(`${tt("timer_on")}${Math.round(ms / 60000)}${tt("min")}`);
}

function spegniTimer() {
  if (stato.timer) clearTimeout(stato.timer);
  stato.timer = null;
  stato.timerFine = 0;
  aggiornaStatoTimer();
}

let orologioTimer = 0;
function aggiornaStatoTimer() {
  const el = $("timer-stato");
  const btn = $("btn-timer");
  const badge = $("timer-anzianita");
  clearTimeout(orologioTimer);
  if (!stato.timerFine) {
    if (el) el.textContent = tt("timer_off");
    if (btn) btn.classList.remove("attivo");
    if (badge) badge.classList.add("nascosto");
    return;
  }
  const min = Math.max(0, Math.ceil((stato.timerFine - Date.now()) / 60000));
  if (el) el.textContent = `${tt("timer_on")}${min}${tt("min")}`;
  if (btn) btn.classList.add("attivo");
  if (badge) { badge.textContent = String(min); badge.classList.remove("nascosto"); }
  orologioTimer = setTimeout(aggiornaStatoTimer, 20000);
}

/* --------------------------------------------------------- drawer e swipe */
function apriMenu() { document.body.classList.add("drawer-aperto"); }
function chiudiMenu() { document.body.classList.remove("drawer-aperto"); }

/* ---------------------------------------------------------------- eventi */
document.addEventListener("click", (e) => {
  const nav = e.target.closest(".nav-item[data-view]");
  if (nav) {
    const nome = nav.dataset.view;
    if (nome === "coda") { alternaCoda(); return; }
    if (nome === "account") { stato.utente ? esciAccount() : apriModale("login"); return; }
    chiudiMenu();
    selezionaVista(nome);
    if (nome === "home") vistaHome();
    else if (nome === "piaciuta") { if (!stato.utente) { apriModale("login"); return; } vistaPiaciuta(); }
    else {
      const q = $("q");
      if (q) q.focus();
      vistaRicercaVuota();
    }
    return;
  }

  const cuore = e.target.closest("[data-piace]");
  if (cuore) {
    e.stopPropagation();
    const videoId = cuore.dataset.piace;
    if (!videoId) return;
    const brano = (cuore.id === "btn-piace-player"
      ? stato.coda[stato.indice]
      : elementiDi(cuore).find((x) => x.videoId === videoId)) || { videoId };
    alternaMiPiace(videoId, brano);
    return;
  }

  const chip = e.target.closest("#chips .chip");
  if (chip) {
    const q = $("q").value.trim();
    vistaRicerca(q, chip.dataset.params || null);
    return;
  }

  const rapida = e.target.closest("[data-q]");
  if (rapida) {
    const q = rapida.dataset.q;
    $("q").value = q;
    aggiornaSvuota();
    selezionaVista("search");
    vistaRicerca(q, null);
    return;
  }

  const crono = e.target.closest("[data-crono]");
  if (crono) {
    const lista = leggiJson("freesic.cronologia", []);
    const b = lista[Number(crono.dataset.crono)];
    if (b) avvia([b], 0);
    return;
  }

  const card = e.target.closest(".card");
  if (card) {
    if (card.dataset.video) {
      const elementi = elementiDi(card).filter((x) => x.videoId);
      const idx = elementi.findIndex((x) => x.videoId === card.dataset.video);
      if (idx >= 0) avvia(elementi, idx);
      else avvia([{ videoId: card.dataset.video, title: (card.querySelector("h3") || {}).textContent || "" }], 0);
      return;
    }
    if (card.dataset.browse) vistaDettaglio(card.dataset.browse);
    return;
  }

  const lib = e.target.closest(".libreria a");
  if (lib && lib.dataset.browse) { vistaDettaglio(lib.dataset.browse); chiudiMenu(); return; }

  const riga = e.target.closest("tr[data-video]");
  if (riga) {
    const brani = elementiDi(riga).filter((b) => b.videoId);
    const posizione = brani.findIndex((b) => b.videoId === riga.dataset.video);
    if (posizione >= 0) avvia(brani, posizione);
    else avvia([{ videoId: riga.dataset.video }], 0);
    return;
  }

  const voceCoda = e.target.closest("#lista-coda li");
  if (voceCoda) { suona(Number(voceCoda.dataset.idx)); return; }

  if (e.target.closest("#btn-account")) {
    stato.utente ? esciAccount() : apriModale("login");
    return;
  }

  if (e.target.closest("#svuota")) {
    const q = $("q");
    q.value = "";
    aggiornaSvuota();
    q.focus();
    return;
  }

  if (e.target.closest("#chiudi-coda") || e.target.closest("#coda-svuota")) {
    if (e.target.closest("#coda-svuota") && stato.coda.length) {
      stato.coda = stato.indice >= 0 ? [stato.coda[stato.indice]] : [];
      stato.indice = stato.indice >= 0 ? 0 : -1;
      disegnaCoda();
      notifica(tt("coda_svuotata"));
      return;
    }
    chiudiCoda();
    return;
  }

  /* sul desktop la coda resta aperta finché non si clicca fuori */
  if (codaEl.classList.contains("aperta")
      && window.innerWidth > 760
      && !e.target.closest("#coda")
      && !e.target.closest("#btn-coda")
      && !e.target.closest("[data-view='coda']")) {
    chiudiCoda();
  }

  const modale = e.target.closest(".modale");
  if (modale && e.target === modale) chiudiModale(modale);
});

/* ------------------------------------------------------------ barra alta */
function aggiornaSvuota() {
  const b = $("svuota");
  if (b) b.classList.toggle("nascosto", !$("q").value);
}

$("form-ricerca").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("q").value.trim();
  if (!q) { notifica(tt("cerca_prima")); return; }
  selezionaVista("search");
  vistaRicerca(q, null);
});

$("q").addEventListener("input", aggiornaSvuota);
$("q").addEventListener("focus", () => {
  if (stato.vista === "search" && !stato.scaffali.length && !vista.querySelector(".tracce")) vistaRicercaVuota();
});

$("burger").addEventListener("click", (e) => {
  e.stopPropagation();
  document.body.classList.contains("drawer-aperto") ? chiudiMenu() : apriMenu();
});
$("velo").addEventListener("click", () => { chiudiMenu(); chiudiCoda(); });

/* ------------------------------------------------------------ modale account */
$("tema").addEventListener("click", cambiaTema);
$("chiudi-modale").addEventListener("click", () => chiudiModale());
$("scheda-accesso").addEventListener("click", () => { stato.modalita = "login"; aggiornaSchede(); });
$("scheda-registro").addEventListener("click", () => { stato.modalita = "registro"; aggiornaSchede(); });
$("form-account").addEventListener("submit", inviaAccount);

/* --------------------------------------------------------------- timer */
$("btn-timer").addEventListener("click", apriTimer);
$("chiudi-timer").addEventListener("click", () => chiudiModale(MODAL_TIMER()));
document.querySelectorAll("#modale-timer .chip[data-minuti]").forEach((b) => {
  b.addEventListener("click", () => {
    impostaTimer(Number(b.dataset.minuti) * 60 * 1000);
    chiudiModale(MODAL_TIMER());
  });
});
$("timer-disattiva").addEventListener("click", () => {
  spegniTimer();
  notifica(tt("timer_off"));
});

/* --------------------------------------------------------------- player */
$("play").addEventListener("click", () => {
  if (!audio.src) { if (stato.scaffali.length) return; }
  audio.paused ? audio.play() : audio.pause();
});
$("succ").addEventListener("click", successivo);
$("prec").addEventListener("click", precedente);
$("btn-loop").addEventListener("click", cambiaLoop);
$("mescola").addEventListener("click", alternaMescola);
$("btn-coda").addEventListener("click", alternaCoda);

$("seek").addEventListener("input", (e) => {
  if (audio.duration) audio.currentTime = (e.target.value / 1000) * audio.duration;
  aggiornaBarra();
});

$("volume").addEventListener("input", (e) => {
  stato.volume = Number(e.target.value);
  stato.muto = stato.volume === 0;
  scrivi("freesic.volume", String(stato.volume));
  aggiornaVolume();
});
$("btn-volume").addEventListener("click", alternaVolume);

audio.addEventListener("loadedmetadata", () => {
  if (isFinite(audio.duration)) $("tempo-totale").textContent = tempo(audio.duration);
  aggiornaBarra();
});
audio.addEventListener("play", () => {
  $("play").classList.add("suona");
  $("play").title = "Pausa";
  $("play").setAttribute("aria-label", "Pausa");
  nascondiAvvio();
  avviaBarra();
});
audio.addEventListener("pause", () => {
  $("play").classList.remove("suona");
  $("play").title = "Riproduci";
  $("play").setAttribute("aria-label", "Riproduci");
  fermaBarra();
});
audio.addEventListener("ended", aFineBrano);
audio.addEventListener("error", () => {
  nascondiAvvio();
  if (audio.src) {
    const ar = $("artista-brano");
    if (ar) ar.textContent = tt("non_dispo");
  }
});
audio.addEventListener("seeked", aggiornaBarra);

if (avvioEl) {
  const parte = () => {
  if (!audio.src) { if (stato.scaffali.length) return; }
    audio.play().then(nascondiAvvio).catch(() => { /* resta la schermata */ });
  };
  avvioEl.addEventListener("click", parte);
  avvioEl.addEventListener("keydown", (ev) => {
    if (ev.code === "Space" || ev.code === "Enter") { ev.preventDefault(); parte(); }
  });
}

/* un qualsiasi clic sblocca l'avvio automatico bloccato dal browser */
document.addEventListener("click", () => {
  if (audio.src && audio.paused && audio.currentTime === 0) {
    audio.play().then(nascondiAvvio).catch(() => { /* ignorato */ });
  }
}, { once: true });

/* ------------------------------------------------------- scorciatoie tastiera */
document.addEventListener("keydown", (e) => {
  const nelCampo = e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA"
    || e.target.isContentEditable);

  if (e.key === "Escape") {
    document.querySelectorAll(".modale:not(.nascosto)").forEach((m) => chiudiModale(m));
    chiudiMenu();
    chiudiCoda();
    return;
  }
  if (nelCampo) return;

  if (e.code === "Space") { e.preventDefault(); $("play").click(); return; }
  if (e.key === "/") { e.preventDefault(); $("q").focus(); selezionaVista("search"); return; }
  if (e.key === "ArrowRight" && e.shiftKey) { e.preventDefault(); successivo(); return; }
  if (e.key === "ArrowLeft" && e.shiftKey) { e.preventDefault(); precedente(); return; }
  if (e.key === "ArrowRight" && audio.duration) {
    audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
    return;
  }
  if (e.key === "ArrowLeft" && audio.duration) {
    audio.currentTime = Math.max(0, audio.currentTime - 5);
    return;
  }
  if (e.key === "ArrowUp") {
    e.preventDefault();
    stato.muto = false;
    stato.volume = Math.min(100, stato.volume + 5);
    scrivi("freesic.volume", String(stato.volume));
    aggiornaVolume();
    return;
  }
  if (e.key === "ArrowDown") {
    e.preventDefault();
    stato.volume = Math.max(0, stato.volume - 5);
    stato.muto = stato.volume === 0;
    scrivi("freesic.volume", String(stato.volume));
    aggiornaVolume();
    return;
  }
  if (e.key === "m" || e.key === "M") alternaVolume();
  if (e.key === "l" || e.key === "L") cambiaLoop();
  if (e.key === "s" || e.key === "S") alternaMescola();
  if (e.key === "q" || e.key === "Q") alternaCoda();
});

/* ------------------------------------------------------------- swipe */
function collegaSwipe(el) {
  let x0 = 0, y0 = 0, attivo = false;
  el.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    x0 = t.clientX; y0 = t.clientY; attivo = true;
  }, { passive: true });
  el.addEventListener("touchend", (e) => {
    if (!attivo) return;
    attivo = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0) successivo(); else precedente();
  }, { passive: true });
}
document.querySelectorAll("[data-swipe]").forEach(collegaSwipe);

/* scorrimento dal bordo sinistro: apre il menu sul telefono */
(function bordoMenu() {
  let x0 = 0, y0 = 0, attivo = false;
  vista.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    attivo = t.clientX < 42;
    x0 = t.clientX; y0 = t.clientY;
  }, { passive: true });
  vista.addEventListener("touchend", (e) => {
    if (!attivo) return;
    attivo = false;
    const t = e.changedTouches[0];
    if (t.clientX - x0 > 70 && Math.abs(t.clientY - y0) < 60) apriMenu();
  }, { passive: true });
})();

/* ------------------------------------------------------- comandi del sistema */
if ("mediaSession" in navigator) {
  try {
    navigator.mediaSession.setActionHandler("play", () => audio.play());
    navigator.mediaSession.setActionHandler("pause", () => audio.pause());
    navigator.mediaSession.setActionHandler("previoustrack", precedente);
    navigator.mediaSession.setActionHandler("nexttrack", successivo);
    navigator.mediaSession.setActionHandler("seekto", (d) => {
      if (typeof d.seekTime === "number") audio.currentTime = d.seekTime;
    });
  } catch (e) { /* non supportato da questo browser */ }
}

/* ------------------------------------------------------------------ lingua */
function applicaLingua() {
  document.documentElement.lang = lingua;
  const q = $("q");
  if (q) q.placeholder = tt("cerca_ph");
  document.querySelectorAll("[data-tt]").forEach((el) => {
    el.textContent = tt(el.dataset.tt);
  });
  const b = $("lingua");
  if (b) b.textContent = lingua === "it" ? "EN" : "IT";
  const titolo = document.querySelector(".coda-testa strong");
  if (titolo) titolo.textContent = tt("coda_titolo");
  const vuota = $("coda-vuota");
  if (vuota) vuota.textContent = tt("coda_vuota");
  const avvioTesto = document.querySelector(".avvio-testo");
  if (avvioTesto) avvioTesto.textContent = tt("avvio");
  disegnaAccount();
  disegnaCronologia();
  aggiornaStatoTimer();
}

if ($("lingua")) {
  $("lingua").addEventListener("click", () => {
    scrivi("freesic.lingua", lingua === "it" ? "en" : "it");
    location.reload();
  });
}

/* -------------------------------------------------------------- stile */
const STILI = [
  { id: "apple", nome: "Apple Music", sub: "Liquid Glass · SF Pro", c1: "#fa2d48", c2: "#2c161b", bg: "#000000" },
  { id: "spotify", nome: "Spotify", sub: "Vibrant Green · Pill UI", c1: "#1db954", c2: "#181818", bg: "#121212" },
  { id: "ytmusic", nome: "YouTube Music", sub: "Pure OLED · Red", c1: "#ff0000", c2: "#181818", bg: "#030303" },
  { id: "tidal", nome: "Tidal HiFi", sub: "Studio Cyan · Sharp", c1: "#00ffff", c2: "#0a2024", bg: "#000000" },
  { id: "soundcloud", nome: "SoundCloud", sub: "Waveform Orange", c1: "#ff5500", c2: "#2a1408", bg: "#111111" },
  { id: "midnight", nome: "Midnight Glass", sub: "Heavy Frosted Indigo", c1: "#38bdf8", c2: "#6366f1", bg: "#050814" },
  { id: "aurora", nome: "Aurora", sub: "Teal & Violet Mesh", c1: "#2dd4bf", c2: "#a855f7", bg: "#050c12" },
  { id: "rosegold", nome: "Rose Gold", sub: "Warm Velvet Rose", c1: "#f472b6", c2: "#fb7185", bg: "#120b10" },
  { id: "emerald", nome: "Emerald", sub: "Deep Forest Glass", c1: "#10b981", c2: "#06b6d4", bg: "#061210" },
  { id: "sunset", nome: "Sunset", sub: "Amber & Coral Glow", c1: "#fb923c", c2: "#f43f5e", bg: "#130a08" },
  { id: "cyberpunk", nome: "Cyberpunk", sub: "Neon Magenta & Cyan", c1: "#f0abfc", c2: "#22d3ee", bg: "#090514" },
  { id: "mono", nome: "Monochrome", sub: "Pure B&W Gallery", c1: "#f5f5f7", c2: "#52525b", bg: "#09090b" },
];

function stileSalvato() {
  const s = leggi("freesic.stile", "apple");
  return STILI.some((x) => x.id === s) ? s : "apple";
}

function disegnaGrigliaStili() {
  const g = $("griglia-stili");
  if (!g) return;
  const attivo = document.documentElement.dataset.stile || "apple";
  g.innerHTML = STILI.map((s) => `
    <button type="button" class="stile-card ${s.id === attivo ? "attivo" : ""}" data-stile-id="${s.id}">
      <span class="stile-swatch" style="background:linear-gradient(135deg, ${s.c1} 0%, ${s.c2} 55%, ${s.bg} 100%);">
        <i style="background:${s.c1};"></i>
      </span>
      <span class="stile-meta">
        <strong>${esc(s.nome)}</strong>
        <small>${esc(s.sub)}</small>
      </span>
      <span class="stile-check">${icona("check")}</span>
    </button>
  `).join("");
}

function applicaStile(id, silenzioso) {
  const trovato = STILI.find((x) => x.id === id) || STILI[0];
  document.documentElement.dataset.stile = trovato.id;
  scrivi("freesic.stile", trovato.id);
  disegnaGrigliaStili();
  if (!silenzioso) notifica(tt("stile_applicato") + trovato.nome);
}

function apriStili() {
  const m = $("modale-stile");
  if (!m) return;
  const t = $("titolo-stile");
  const d = $("stile-desc");
  if (t) t.textContent = tt("stile_titolo");
  if (d) d.textContent = tt("stile_desc");
  disegnaGrigliaStili();
  m.classList.remove("nascosto");
  requestAnimationFrame(() => m.classList.add("aperto"));
}

if ($("btn-stile")) $("btn-stile").addEventListener("click", apriStili);
if ($("btn-stile-barra")) $("btn-stile-barra").addEventListener("click", apriStili);
if ($("chiudi-stile")) $("chiudi-stile").addEventListener("click", () => chiudiModale($("modale-stile")));
document.addEventListener("click", (e) => {
  const sc = e.target.closest("[data-stile-id]");
  if (sc) applicaStile(sc.dataset.stileId, false);
});

/* ------------------------------------------- sfondo arte & Now Playing */
function aggiornaSfondoArte(thumb) {
  const el = $("sfondo-arte");
  const nbg = $("now-bg");
  if (!thumb) {
    if (el) el.style.opacity = "0";
    return;
  }
  const url = `url("/api/image?u=${encodeURIComponent(thumb)}")`;
  if (el) {
    el.style.backgroundImage = url;
    el.style.opacity = "0.28";
  }
  if (nbg) nbg.style.backgroundImage = url;
}

function aggiornaOverlayNow(b) {
  if (!b) return;
  const cov = $("now-copertina");
  if (cov && b.thumbnail) cov.src = `/api/image?u=${encodeURIComponent(b.thumbnail)}`;
  const nt = $("now-titolo");
  if (nt) nt.textContent = b.title || "—";
  const na = $("now-artista");
  if (na) na.textContent = b.artist || "";
  const nal = $("now-album");
  if (nal) nal.textContent = b.album || "";
  const ntot = $("now-t-tot");
  if (ntot) ntot.textContent = tempo(b.duration || 0);
}

function apriOverlayNow() {
  const o = $("overlay-now");
  if (!o || !stato.coda.length) return;
  aggiornaOverlayNow(stato.coda[stato.indice]);
  const np = $("now-play");
  if (np) np.classList.toggle("suona", !audio.paused);
  o.classList.remove("nascosto");
  requestAnimationFrame(() => o.classList.add("aperto"));
}

function chiudiOverlayNow() {
  const o = $("overlay-now");
  if (!o) return;
  o.classList.remove("aperto");
  setTimeout(() => o.classList.add("nascosto"), 260);
}

const _pInfo = document.querySelector(".player-info");
if (_pInfo) {
  _pInfo.addEventListener("click", (e) => {
    if (e.target.closest("[data-piace]")) return;
    apriOverlayNow();
  });
}
if ($("chiudi-now")) $("chiudi-now").addEventListener("click", chiudiOverlayNow);
if ($("now-play")) $("now-play").addEventListener("click", () => $("play").click());
if ($("now-prec")) $("now-prec").addEventListener("click", precedente);
if ($("now-succ")) $("now-succ").addEventListener("click", successivo);
if ($("now-mescola")) $("now-mescola").addEventListener("click", alternaMescola);
if ($("now-loop")) $("now-loop").addEventListener("click", cambiaLoop);
if ($("now-seek")) $("now-seek").addEventListener("input", (e) => {
  if (audio.duration) audio.currentTime = (e.target.value / 1000) * audio.duration;
  aggiornaBarra();
});
audio.addEventListener("play", () => {
  if ($("now-play")) $("now-play").classList.add("suona");
  if ($("now-copertina")) $("now-copertina").classList.add("suona");
});
audio.addEventListener("pause", () => {
  if ($("now-play")) $("now-play").classList.remove("suona");
  if ($("now-copertina")) $("now-copertina").classList.remove("suona");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") chiudiOverlayNow();
});

/* ------------------------------------------------------------------ avvio */
applicaTema(temaPreferito());
applicaStile(stileSalvato(), true);
stato.loop = loopSalvato();
stato.mescola = leggi("freesic.mescola", "0") === "1";
stato.volume = Math.max(0, Math.min(100, Number(leggi("freesic.volume", "100")) || 100));
stato.volumePrec = stato.volume || 70;
disegnaLoop();
disegnaMescola();
aggiornaVolume();
applicaLingua();
caricaLibreria();
disegnaCronologia();
disegnaRicerche();
disegnaCoda();
aggiornaStatoTimer();
aggiornaSvuota();
vistaHome();
caricaSessione();
