import {
  OPTIONS, MAJOR, MINOR, KATEGORI, GASTER_DX, DUODENUM_DX, ESOFAGUS_DX, LETTERS,
  newSite, newState, eosAverage, hasLower, hasGaster, hasDuodenum, hasEsofagus,
  microscopicText, eosSummary, assessmentText, gasterConclusion, duodenumConclusion, esofagusConclusion,
  normalizeState, exportState, importState, exportFileName, localIso,
} from "./generator.js";

const KEY = "mikros.ibd.v2";
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = (v) => v.replace(/\W+/g, "_");

// ---------- state ----------
function load() {
  try {
    return normalizeState(JSON.parse(localStorage.getItem(KEY) || "null"));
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
const WIDE = new Set(["lp", "d_villi", "d_brunner"]);

function radios(i, field, value) {
  const items = OPTIONS[field].map(([v, label, extra]) => {
    const dis = extra?.disabled;
    return `<label class="opt${dis ? " off" : ""}"><input type="radio" name="s${i}-${field}" id="s${i}-${field}-${slug(v)}" value="${esc(v)}" data-site="${i}" data-field="${field}"${v === value ? " checked" : ""}${dis ? " disabled" : ""}><span>${esc(label)}</span></label>`;
  }).join("");
  return `<div class="opts${WIDE.has(field) ? " wide" : ""}">${items}</div>`;
}

function optionTags(field, value) {
  let html = "";
  let group = null;
  for (const [v, label, extra] of OPTIONS[field]) {
    if (extra?.group && extra.group !== group) {
      if (group) html += "</optgroup>";
      group = extra.group;
      html += `<optgroup label="${esc(group)}">`;
    }
    html += `<option value="${esc(v)}"${v === value ? " selected" : ""}${extra?.disabled ? " disabled" : ""}>${esc(label)}</option>`;
  }
  return group ? html + "</optgroup>" : html;
}

function dropdown(i, field, value, placeholder, attrs = "") {
  return `<select data-site="${i}" data-field="${field}" id="s${i}-${field}"${attrs}><option value="">${placeholder}</option>${optionTags(field, value)}</select>`;
}

function row(label, control) {
  return `<tr><th>${label}</th><td>${control}</td></tr>`;
}

function siteHTML(s, i) {
  const eos = s.eos.map((v, k) =>
    `<input type="number" inputmode="numeric" min="0" step="1" data-site="${i}" data-field="eos" data-k="${k}" value="${esc(v)}" aria-label="Lapang pandang ${k + 1}">`).join("");
  const eosRow = (label) => row(label, `<div class="eos">${eos}<span class="eos-avg" id="s${i}-avg"></span></div>`);
  const only = state.sites.length === 1;

  const checks = (field) => `<div class="opts">` + OPTIONS[field].map(([v, l]) =>
    `<label class="opt"><input type="checkbox" id="s${i}-${field}-${slug(v)}" value="${esc(v)}" data-site="${i}" data-field="${field}"${(s[field] || []).includes(v) ? " checked" : ""}><span>${esc(l)}</span></label>`).join("") + `</div>`;

  let rows;
  if (s.tipe === "esofagus") {
    rows = `
    ${row("Jumlah fragmen", radios(i, "fragmen", s.fragmen))}
    ${row("Epitel skuamosa kompleks", radios(i, "e_lapisan", s.e_lapisan))}
    ${row("Muskularis mukosa", radios(i, "mm", s.mm))}
    ${row("Epitel mukosa", radios(i, "epitel", s.epitel))}
    ${row("Balloon cells", radios(i, "e_balloon", s.e_balloon))}
    ${row("Hiperplasia sel basal", radios(i, "e_basal", s.e_basal))}
    ${row("Spongiosis", radios(i, "e_spong", s.e_spong))}
    ${row("Elongasi papil", radios(i, "e_papil", s.e_papil))}
    ${row("Vascular lake", radios(i, "e_vlake", s.e_vlake))}
    ${row("Stroma disebuk", checks("e_cells"))}
    ${eosRow("Eosinofil intraepitel")}`;
  } else if (s.tipe === "gaster") {
    rows = `
    ${row("Jenis mukosa", radios(i, "g_jenis", s.g_jenis))}
    ${row("Jumlah fragmen", radios(i, "fragmen", s.fragmen))}
    ${row("Muskularis mukosa", radios(i, "mm", s.mm))}
    ${row("Epitel mukosa", radios(i, "epitel", s.epitel))}
    ${row("Corkscrew (gastric pit)", radios(i, "g_corkscrew", s.g_corkscrew))}
    ${row("Deplesi musin", radios(i, "g_musin", s.g_musin))}
    ${row("Chronic inflammation", radios(i, "g_ci", s.g_ci))}
    ${row("Neutrophil infiltration", radios(i, "g_neut", s.g_neut))}
    ${eosRow("Eosinophil infiltration")}
    ${row("Atrophy", radios(i, "g_atrofi", s.g_atrofi))}
    ${row("Dysplasia", radios(i, "g_displasia", s.g_displasia))}
    ${row("Intestinal metaplasia", radios(i, "g_im", s.g_im))}
    ${row("H. pylori", radios(i, "g_hp", s.g_hp))}`;
  } else {
    const cells = `<div class="opts">` + OPTIONS.cells.map(([v, l]) =>
      `<label class="opt"><input type="checkbox" id="s${i}-cell-${slug(v)}" value="${esc(v)}" data-site="${i}" data-field="cells"${s.cells.includes(v) ? " checked" : ""}><span>${esc(l)}</span></label>`).join("") + `</div>`;
    const duo = s.tipe === "duodenum";
    rows = `
    ${row("Jumlah fragmen", radios(i, "fragmen", s.fragmen))}
    ${row("Muskularis mukosa", radios(i, "mm", s.mm))}
    ${row("Epitel mukosa", radios(i, "epitel", s.epitel))}
    ${row("Atrofi", radios(i, "atrofi", s.atrofi))}
    ${row("Distorsi", radios(i, "distorsi", s.distorsi))}
    ${row("Displasia", radios(i, "displasia", s.displasia))}
    ${duo ? row("Villi", radios(i, "d_villi", s.d_villi)) : ""}
    ${row("Infiltrasi neutrofil", radios(i, "neutrofil", s.neutrofil))}
    ${duo ? row("Kelenjar Brunner", radios(i, "d_brunner", s.d_brunner)) : ""}
    ${row("Lamina propria", radios(i, "lp", s.lp))}
    ${row("Sebukan", cells)}
    ${eosRow("Hitung eosinofil")}`;
  }

  return `
  <table class="box site" id="site-${i}">
    <tr><th colspan="2" class="head"><div class="head-row">
      <span>Lokasi ${LETTERS[i]}</span>
      <span class="head-tools">
        <select data-site="${i}" data-field="lokasi" aria-label="Lokasi biopsi ${LETTERS[i]}"><option value="">-- lokasi --</option>${optionTags("lokasi", s.lokasi)}</select>
        <button type="button" data-act="dup" data-site="${i}">Duplikat</button>
        <button type="button" data-act="del" data-site="${i}"${only ? " disabled" : ""}>Hapus</button>
      </span>
    </div></th></tr>
    ${row(`<label for="s${i}-tipe">Tipe mukosa</label>`, dropdown(i, "tipe", s.tipe, "-- tipe --"))}
    ${rows}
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
  $("#g-dx").innerHTML = `<option value="">-- diagnosis --</option>` +
    GASTER_DX.map((d) => `<option${d === state.gaster.dx ? " selected" : ""}>${esc(d)}</option>`).join("");
  $("#g-erosi").checked = state.gaster.erosi;
  $("#g-pan").checked = state.gaster.pan;
  $("#d-dx").innerHTML = `<option value="">-- diagnosis --</option>` +
    DUODENUM_DX.map((d) => `<option${d === state.duodenum.dx ? " selected" : ""}>${esc(d)}</option>`).join("");
  $("#d-erosi").checked = state.duodenum.erosi;
  $("#e-dx").innerHTML = `<option value="">-- diagnosis --</option>` +
    ESOFAGUS_DX.map((d) => `<option${d === state.esofagus.dx ? " selected" : ""}>${esc(d)}</option>`).join("");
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
  $("#out-gaster").value = gasterConclusion(state);
  $("#out-duodenum").value = duodenumConclusion(state);
  $("#out-esofagus").value = esofagusConclusion(state);
  const lower = hasLower(state), gaster = hasGaster(state), duo = hasDuodenum(state), eso = hasEsofagus(state);
  $("#esofagus-panel").hidden = !eso;
  $("#box-esofagus").hidden = !eso;
  $("#duodenum-panel").hidden = !duo;
  $("#box-duodenum").hidden = !duo;
  $("#ibd-panel").hidden = !lower;
  $("#box-ibd").hidden = !lower;
  $("#gaster-panel").hidden = !gaster;
  $("#box-gaster").hidden = !gaster;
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
  if (t.id === "g-dx") { state.gaster.dx = t.value; return renderOutput(); }
  if (t.id === "g-erosi") { state.gaster.erosi = t.checked; return renderOutput(); }
  if (t.id === "g-pan") { state.gaster.pan = t.checked; return renderOutput(); }
  if (t.id === "e-dx") { state.esofagus.dx = t.value; return renderOutput(); }
  if (t.id === "d-dx") { state.duodenum.dx = t.value; return renderOutput(); }
  if (t.id === "d-erosi") { state.duodenum.erosi = t.checked; return renderOutput(); }
  if (t.dataset.crit) {
    const list = state[t.dataset.crit];
    state[t.dataset.crit] = t.checked ? [...new Set([...list, t.value])] : list.filter((v) => v !== t.value);
    return renderOutput();
  }
  if (t.dataset.site === undefined || !t.dataset.field || t.dataset.field === "eos") return;
  const s = state.sites[+t.dataset.site];
  const f = t.dataset.field;
  if (f === "cells" || f === "e_cells") s[f] = t.checked ? [...new Set([...(s[f] || []), t.value])] : (s[f] || []).filter((v) => v !== t.value);
  else s[f] = t.value;
  if (f === "tipe") {
    renderForm();
    document.getElementById(`s${t.dataset.site}-tipe`)?.focus();
    return;
  }
  renderOutput();
});

$("#import-file").addEventListener("change", async (e) => {
  const input = e.target;
  const f = input.files?.[0];
  input.value = "";
  if (!f) return;
  let result = { ok: false };
  try { result = importState(await f.text()); } catch { /* unreadable file */ }
  if (!result.ok) return notice("Import failed", false);
  undoState = structuredClone(state);
  state = result.state;
  renderForm();
  notice("Successfully imported");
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
  } else if (b.id === "export") {
    const now = new Date();
    const blob = new Blob([JSON.stringify(exportState(state, localIso(now)), null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: exportFileName(now) });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } else if (b.id === "import") {
    $("#import-file").click();
  } else if (b.dataset.copy) {
    const text = { micro: microscopicText(state), eos: eosSummary(state), ibd: assessmentText(state), gaster: gasterConclusion(state), duodenum: duodenumConclusion(state), esofagus: esofagusConclusion(state) }[b.dataset.copy];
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
function notice(text, undo = true) {
  $("#toast-text").textContent = text;
  $("#toast-action").hidden = !undo;
  $("#toast").hidden = false;
  $("#toast").scrollIntoView({ block: "nearest" });
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").hidden = true), 15000);
}

renderForm();
