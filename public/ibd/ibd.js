import {
  OPTIONS, MAJOR, MINOR, KATEGORI, LETTERS,
  newSite, newState, eosAverage,
  microscopicText, eosSummary, assessmentText,
} from "./generator.js";

const KEY = "mikros.ibd.v2";
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = (v) => v.replace(/\W+/g, "_");

// ---------- state ----------
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!saved) return newState();
    const sites = Array.isArray(saved.sites) && saved.sites.length
      ? saved.sites.map((s) => ({
          ...newSite(),
          ...s,
          cells: Array.isArray(s.cells) ? s.cells : [],
          eos: Array.isArray(s.eos) ? s.eos.slice(0, 3) : ["", "", ""],
        }))
      : [newSite()];
    return {
      sites,
      major: Array.isArray(saved.major) ? saved.major : [],
      minor: Array.isArray(saved.minor) ? saved.minor : [],
      kategori: typeof saved.kategori === "string" ? saved.kategori : "",
      ganas: saved.ganas === true,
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
const WIDE = new Set(["lp"]);

function radios(i, field, value) {
  const items = OPTIONS[field].map(([v, label, extra]) => {
    const dis = extra?.disabled;
    return `<label class="opt${dis ? " off" : ""}"><input type="radio" name="s${i}-${field}" id="s${i}-${field}-${slug(v)}" value="${esc(v)}" data-site="${i}" data-field="${field}"${v === value ? " checked" : ""}${dis ? " disabled" : ""}><span>${esc(label)}</span></label>`;
  }).join("");
  return `<div class="opts${WIDE.has(field) ? " wide" : ""}">${items}</div>`;
}

function dropdown(i, field, value, placeholder) {
  const opts = OPTIONS[field].map(([v, label, extra]) =>
    `<option value="${esc(v)}"${v === value ? " selected" : ""}${extra?.disabled ? " disabled" : ""}>${esc(label)}</option>`).join("");
  return `<select data-site="${i}" data-field="${field}" id="s${i}-${field}"><option value="">${placeholder}</option>${opts}</select>`;
}

function row(label, control) {
  return `<tr><th>${label}</th><td>${control}</td></tr>`;
}

function siteHTML(s, i) {
  const lokasi = `<option value="">-- lokasi --</option>` +
    OPTIONS.lokasi.map(([v, l]) => `<option value="${esc(v)}"${v === s.lokasi ? " selected" : ""}>${esc(l)}</option>`).join("");
  const cells = `<div class="opts">` + OPTIONS.cells.map(([v, l]) =>
    `<label class="opt"><input type="checkbox" id="s${i}-cell-${slug(v)}" value="${esc(v)}" data-site="${i}" data-field="cells"${s.cells.includes(v) ? " checked" : ""}><span>${esc(l)}</span></label>`).join("") + `</div>`;
  const eos = s.eos.map((v, k) =>
    `<input type="number" inputmode="numeric" min="0" step="1" data-site="${i}" data-field="eos" data-k="${k}" value="${esc(v)}" aria-label="Lapang pandang ${k + 1}">`).join("");
  const only = state.sites.length === 1;
  return `
  <table class="box site" id="site-${i}">
    <tr><th colspan="2" class="head"><div class="head-row">
      <span>Lokasi ${LETTERS[i]}</span>
      <span class="head-tools">
        <select data-site="${i}" data-field="lokasi" aria-label="Lokasi biopsi ${LETTERS[i]}">${lokasi}</select>
        <button type="button" data-act="dup" data-site="${i}">Duplikat</button>
        <button type="button" data-act="del" data-site="${i}"${only ? " disabled" : ""}>Hapus</button>
      </span>
    </div></th></tr>
    ${row(`<label for="s${i}-tipe">Tipe mukosa</label>`, dropdown(i, "tipe", s.tipe, "-- tipe --"))}
    ${row("Jumlah fragmen", radios(i, "fragmen", s.fragmen))}
    ${row("Muskularis mukosa", radios(i, "mm", s.mm))}
    ${row("Epitel mukosa", radios(i, "epitel", s.epitel))}
    ${row("Atrofi", radios(i, "atrofi", s.atrofi))}
    ${row("Distorsi", radios(i, "distorsi", s.distorsi))}
    ${row("Displasia", radios(i, "displasia", s.displasia))}
    ${row("Infiltrasi neutrofil", radios(i, "neutrofil", s.neutrofil))}
    ${row("Lamina propria", radios(i, "lp", s.lp))}
    ${row("Sebukan", cells)}
    ${row("Hitung eosinofil", `<div class="eos">${eos}<span class="eos-avg" id="s${i}-avg"></span></div>`)}
  </table>`;
}

function checkList(list, key, chosen) {
  return list.map((c, k) =>
    `<label class="opt"><input type="checkbox" id="${key}${k}" data-crit="${key}" value="${esc(c)}"${chosen.includes(c) ? " checked" : ""}><span>${esc(c)}</span></label>`).join("");
}

function renderForm() {
  $("#sites").innerHTML = state.sites.map(siteHTML).join("");
  $("#major").innerHTML = checkList(MAJOR, "major", state.major);
  $("#minor").innerHTML = checkList(MINOR, "minor", state.minor);
  $("#kategori").innerHTML = `<option value="">-- kategori --</option>` +
    KATEGORI.map((k) => `<option${k === state.kategori ? " selected" : ""}>${esc(k)}</option>`).join("");
  $("#ganas").checked = state.ganas;
  $("#add-site").disabled = state.sites.length >= LETTERS.length;
  renderOutput();
}

function renderOutput() {
  state.sites.forEach((s, i) => {
    const el = document.getElementById(`s${i}-avg`);
    const avg = eosAverage(s.eos);
    if (el) el.textContent = avg ? `= ${avg.value}/HPF` : "";
  });
  $("#out-micro").value = microscopicText(state);
  $("#out-eos").value = eosSummary(state);
  $("#out-ibd").value = assessmentText(state);
  save();
}

// ---------- events ----------
// A second click on a chosen radio clears it.
let wasChecked = null;
document.addEventListener("pointerdown", (e) => {
  const input = e.target.closest("label")?.querySelector('input[type="radio"]') ||
    (e.target.matches?.('input[type="radio"]') ? e.target : null);
  wasChecked = input && input.checked ? input : null;
});
document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.matches?.('input[type="radio"]') && t === wasChecked) {
    t.checked = false;
    wasChecked = null;
    state.sites[+t.dataset.site][t.dataset.field] = "";
    renderOutput();
  }
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "kategori") { state.kategori = t.value; return renderOutput(); }
  if (t.id === "ganas") { state.ganas = t.checked; return renderOutput(); }
  if (t.dataset.crit) {
    const list = state[t.dataset.crit];
    state[t.dataset.crit] = t.checked ? [...new Set([...list, t.value])] : list.filter((v) => v !== t.value);
    return renderOutput();
  }
  if (t.dataset.site === undefined || !t.dataset.field || t.dataset.field === "eos") return;
  const s = state.sites[+t.dataset.site];
  const f = t.dataset.field;
  if (f === "cells") s.cells = t.checked ? [...new Set([...s.cells, t.value])] : s.cells.filter((v) => v !== t.value);
  else s[f] = t.value;
  renderOutput();
});

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.field !== "eos") return;
  state.sites[+t.dataset.site].eos[+t.dataset.k] = t.value;
  renderOutput();
});

document.addEventListener("click", (e) => {
  if (e.target.id === "toast-action") { e.preventDefault(); return restore(); }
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
    notice(`Lokasi ${LETTERS[i]} dihapus.`);
  } else if (b.id === "reset") {
    undoState = structuredClone(state);
    state = newState();
    renderForm();
    notice("Formulir direset.");
  } else if (b.dataset.copy) {
    const text = { micro: microscopicText(state), eos: eosSummary(state), ibd: assessmentText(state) }[b.dataset.copy];
    copyText(text, b);
  }
});

function focusSite(i) {
  const el = document.getElementById(`site-${i}`);
  el?.scrollIntoView({ block: "start" });
  el?.querySelector("select")?.focus({ preventScroll: true });
}

function restore() {
  if (!undoState) return;
  state = undoState;
  undoState = null;
  renderForm();
  $("#toast").hidden = true;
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
  button.textContent = "Disalin";
  setTimeout(() => (button.textContent = "Salin"), 1200);
}

let timer;
function notice(text) {
  $("#toast-text").textContent = text;
  $("#toast").hidden = false;
  $("#toast").scrollIntoView({ block: "nearest" });
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").hidden = true), 15000);
}

renderForm();
