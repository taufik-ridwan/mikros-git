import {
  OPTIONS, MAJOR, MINOR, KATEGORI, LETTERS,
  newSite, newState, tipeForLokasi, eosAverage,
  microscopicText, eosSummary, assessmentText,
} from "./generator.js";

const KEY = "mikros.ibd.v1";
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- state ----------
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return newState();
    const saved = JSON.parse(raw);
    const base = newState();
    const sites = Array.isArray(saved.sites) && saved.sites.length
      ? saved.sites.map((s) => ({ ...newSite(), ...s, cells: Array.isArray(s.cells) ? s.cells : [], eos: Array.isArray(s.eos) ? s.eos.slice(0, 3) : ["", "", ""] }))
      : base.sites;
    return {
      sites,
      major: Array.isArray(saved.major) ? saved.major : [],
      minor: Array.isArray(saved.minor) ? saved.minor : [],
      kategori: typeof saved.kategori === "string" ? saved.kategori : "",
      ganas: typeof saved.ganas === "boolean" ? saved.ganas : true,
    };
  } catch {
    return newState();
  }
}

let state = load();
let undoState = null;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
}

// ---------- rendering ----------
function seg(name, field, value, i) {
  const opts = OPTIONS[field].map(([v, label, extra]) => {
    const id = `${name}-${field}-${v.replace(/\W+/g, "_")}`;
    const dis = extra?.disabled ? " disabled" : "";
    return `<input type="radio" id="${id}" name="${name}-${field}" value="${esc(v)}" data-site="${i}" data-field="${field}"${v === value ? " checked" : ""}${dis}><label for="${id}"${dis ? ' class="off"' : ""}>${esc(label)}</label>`;
  }).join("");
  return `<div class="seg" role="radiogroup">${opts}</div>`;
}

function row(label, control) {
  return `<div class="row"><span class="label">${label}</span>${control}</div>`;
}

function siteHTML(s, i) {
  const n = `s${i}`;
  const lokasi = OPTIONS.lokasi.map(([v, l]) => `<option value="${esc(v)}"${v === s.lokasi ? " selected" : ""}>${esc(l)}</option>`).join("");
  const cells = OPTIONS.cells.map(([v, l]) => {
    const id = `${n}-cell-${v.replace(/\W+/g, "_")}`;
    return `<input type="checkbox" id="${id}" data-site="${i}" data-field="cells" value="${esc(v)}"${s.cells.includes(v) ? " checked" : ""}><label for="${id}">${esc(l)}</label>`;
  }).join("");
  const eos = s.eos.map((v, k) =>
    `<input type="number" inputmode="numeric" min="0" step="1" data-site="${i}" data-field="eos" data-k="${k}" value="${esc(v)}" aria-label="Lapang pandang ${k + 1}">`).join("");
  const only = state.sites.length === 1;
  return `
  <section class="site" aria-labelledby="${n}-h">
    <div class="site-head">
      <h2 id="${n}-h" class="letter">${LETTERS[i]}</h2>
      <label class="lokasi"><span>Lokasi</span><select data-site="${i}" data-field="lokasi">${lokasi}</select></label>
      <div class="site-actions">
        <button type="button" class="quiet" data-act="dup" data-site="${i}">Duplikat</button>
        <button type="button" class="quiet" data-act="del" data-site="${i}"${only ? " disabled" : ""}>Hapus</button>
      </div>
    </div>
    ${row("Tipe mukosa", seg(n, "tipe", s.tipe, i))}
    ${row("Jumlah fragmen", seg(n, "fragmen", s.fragmen, i))}
    ${row("Muskularis mukosa", seg(n, "mm", s.mm, i))}
    ${row("Epitel mukosa", seg(n, "epitel", s.epitel, i))}
    ${row("Atrofi", seg(n, "atrofi", s.atrofi, i))}
    ${row("Distorsi", seg(n, "distorsi", s.distorsi, i))}
    ${row("Displasia", seg(n, "displasia", s.displasia, i))}
    ${row("Infiltrasi neutrofil", seg(n, "neutrofil", s.neutrofil, i))}
    ${row("Lamina propria (limfosit)", seg(n, "lp", s.lp, i))}
    ${row("Disertai sebukan", `<div class="seg multi">${cells}</div>`)}
    ${row("Hitung eosinofil", `<div class="eos">${eos}<output id="${n}-avg"></output></div>`)}
  </section>`;
}

function renderForm() {
  $("#sites").innerHTML = state.sites.map(siteHTML).join("");
  $("#major").innerHTML = MAJOR.map((c, k) => `<input type="checkbox" id="mj${k}" data-crit="major" value="${esc(c)}"${state.major.includes(c) ? " checked" : ""}><label for="mj${k}">${esc(c)}</label>`).join("");
  $("#minor").innerHTML = MINOR.map((c, k) => `<input type="checkbox" id="mn${k}" data-crit="minor" value="${esc(c)}"${state.minor.includes(c) ? " checked" : ""}><label for="mn${k}">${esc(c)}</label>`).join("");
  $("#kategori").innerHTML = `<option value="">Belum dipilih</option>` +
    KATEGORI.map((k) => `<option${k === state.kategori ? " selected" : ""}>${esc(k)}</option>`).join("");
  $("#ganas").checked = state.ganas;
  $("#add-site").textContent = state.sites.length >= LETTERS.length ? "Batas lokasi tercapai" : `Tambah lokasi ${LETTERS[state.sites.length]}`;
  $("#add-site").disabled = state.sites.length >= LETTERS.length;
  renderOutput();
}

function renderOutput() {
  state.sites.forEach((s, i) => {
    const el = document.getElementById(`s${i}-avg`);
    if (!el) return;
    const avg = eosAverage(s.eos);
    el.textContent = avg ? `= ${avg.value}/HPF${avg.fields < 3 ? ` (dari ${avg.fields} lapang pandang)` : ""}` : "";
  });
  $("#out-micro").textContent = microscopicText(state);
  const eos = eosSummary(state);
  $("#out-eos").textContent = eos || "Isi hitung eosinofil untuk membuat ringkasan.";
  $("#out-eos").classList.toggle("empty", !eos);
  $("#out-ibd").textContent = assessmentText(state);
  save();
}

// ---------- events ----------
document.addEventListener("input", onChange);
document.addEventListener("change", onChange);

function onChange(e) {
  const t = e.target;
  if (t.id === "kategori") { state.kategori = t.value; return renderOutput(); }
  if (t.id === "ganas") { state.ganas = t.checked; return renderOutput(); }
  if (t.dataset.crit) {
    const list = state[t.dataset.crit];
    state[t.dataset.crit] = t.checked ? [...new Set([...list, t.value])] : list.filter((v) => v !== t.value);
    return renderOutput();
  }
  if (t.dataset.site === undefined || !t.dataset.field) return;
  const s = state.sites[+t.dataset.site];
  const f = t.dataset.field;
  if (f === "cells") {
    s.cells = t.checked ? [...new Set([...s.cells, t.value])] : s.cells.filter((v) => v !== t.value);
  } else if (f === "eos") {
    s.eos[+t.dataset.k] = t.value;
  } else if (f === "lokasi") {
    if (e.type !== "change") return;
    s.lokasi = t.value;
    const tipe = tipeForLokasi(t.value);
    if (tipe && tipe !== s.tipe) {
      s.tipe = tipe;
      const radio = document.getElementById(`s${t.dataset.site}-tipe-${tipe}`);
      if (radio) radio.checked = true;
    }
  } else {
    s[f] = t.value;
  }
  renderOutput();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "add-site") {
    state.sites.push(newSite());
    renderForm();
    focusSite(state.sites.length - 1);
  } else if (b.dataset.act === "dup") {
    const i = +b.dataset.site;
    const copy = structuredClone(state.sites[i]);
    copy.lokasi = "";
    copy.eos = ["", "", ""];
    state.sites.splice(i + 1, 0, copy);
    renderForm();
    focusSite(i + 1);
  } else if (b.dataset.act === "del") {
    const i = +b.dataset.site;
    undoState = structuredClone(state);
    state.sites.splice(i, 1);
    renderForm();
    toast(`Lokasi ${LETTERS[i]} dihapus.`, "Urungkan", restore);
  } else if (b.id === "reset") {
    undoState = structuredClone(state);
    state = newState();
    renderForm();
    toast("Formulir dikosongkan.", "Urungkan", restore);
  } else if (b.dataset.copy) {
    const text = { micro: microscopicText(state), eos: eosSummary(state), ibd: assessmentText(state) }[b.dataset.copy];
    copyText(text, b);
  }
});

function focusSite(i) {
  const head = document.getElementById(`s${i}-h`);
  head?.closest(".site")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  head?.closest(".site")?.querySelector("select")?.focus({ preventScroll: true });
}

function restore() {
  if (!undoState) return;
  state = undoState;
  undoState = null;
  renderForm();
  hideToast();
}

async function copyText(text, button) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  const old = button.textContent;
  button.textContent = "Tersalin";
  setTimeout(() => (button.textContent = old), 1400);
}

let toastTimer;
function toast(text, action, fn) {
  $("#toast-text").textContent = text;
  const btn = $("#toast-action");
  btn.textContent = action;
  btn.onclick = fn;
  $("#toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 8000);
}
function hideToast() { $("#toast").hidden = true; }

renderForm();
