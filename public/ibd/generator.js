// Turns form answers into report text. Pure functions, no DOM.

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const ATAS = "GI atas";
const BAWAH = "GI bawah";

export const OPTIONS = {
  lokasi: [
    ["LES", "LES", { group: ATAS }],
    ["esophagus", "Esophagus", { group: ATAS }],
    ["antrum", "Antrum", { group: ATAS }],
    ["angulus", "Angulus", { group: ATAS }],
    ["corpus", "Corpus", { group: ATAS }],
    ["fundus", "Fundus", { group: ATAS }],
    ["cardia", "Cardia", { group: ATAS }],
    ["pylorus", "Pylorus", { group: ATAS }],
    ["pars II duodenum", "Pars II duodenum", { group: ATAS }],
    ["bulbus", "Bulbus", { group: ATAS }],
    ["ileum", "Ileum", { group: BAWAH }],
    ["caecum", "Caecum", { group: BAWAH }],
    ["ascending colon", "Ascending colon", { group: BAWAH }],
    ["transverse colon", "Transverse colon", { group: BAWAH }],
    ["descending colon", "Descending colon", { group: BAWAH }],
    ["sigmoid colon", "Sigmoid colon", { group: BAWAH }],
    ["rectum", "Rectum", { group: BAWAH }],
  ],
  tipe: [
    ["esofagus", "Esofagus / LES", { group: ATAS }],
    ["gaster", "Gaster", { group: ATAS }],
    ["duodenum", "Duodenum", { group: ATAS }],
    ["ileum", "Ileum", { group: BAWAH }],
    ["kolon", "Kolon", { group: BAWAH }],
    ["rektum", "Rektum", { group: BAWAH }],
  ],
  fragmen: [["Satu", "Satu"], ["Dua", "Dua"], ["Tiga", "Tiga"]],
  mm: [["dengan", "Dengan"], ["dengan sedikit", "Dengan sedikit"], ["tanpa", "Tanpa"]],
  epitel: [["relatif utuh", "Relatif utuh"], ["sebagian erosif", "Sebagian erosif"], ["erosif", "Erosif"]],
  atrofi: [["tidak", "Tidak ada"], ["fokal", "Fokal"], ["ada", "Ada"]],
  distorsi: [["tidak", "Tidak ada"], ["ada", "Ada"]],
  displasia: [["tidak", "Tidak ada"], ["ada", "Ada"]],
  neutrofil: [["tidak", "Tidak ada"], ["kurang", "< 50% kelenjar"], ["lebih", "> 50% kelenjar"]],
  lp: [
    ["limfosit", "Tanpa agregat"],
    ["sebagian", "Sebagian membentuk agregat limfoid"],
    ["agregat", "Membentuk agregat limfoid"],
  ],
  cells: [["neutrofil", "Neutrofil"], ["sel plasma", "Sel plasma"], ["histiosit", "Histiosit"], ["eosinofil", "Eosinofil"]],

  // esofagus / LES
  e_lapisan: [["dilapisi", "Dilapisi"], ["sebagian dilapisi", "Sebagian dilapisi"]],
  e_balloon: [["tidak", "Tidak ada"], ["ada", "Ada"]],
  e_basal: [["tidak", "Tidak ada"], ["fokal", "Fokal"], ["ada", "Ada"]],
  e_spong: [["tidak", "Tidak ada"], ["ada", "Ada"]],
  e_papil: [["tidak", "Tidak ada"], ["ada", "Ada"]],
  e_vlake: [["tidak", "Tidak ada"], ["ada", "Ada"]],
  e_cells: [["limfosit", "Limfosit"], ["neutrofil", "Neutrofil"], ["histiosit", "Histiosit"]],

  // duodenum
  d_villi: [
    ["blunting", "Didapatkan villous blunting"],
    ["blunting fokal", "Didapatkan villous blunting fokal"],
    ["tidak", "Tidak didapatkan gambaran villous blunting"],
    ["sebagian", "Villi sebagian mendatar (blunting)"],
    ["umumnya", "Villi pada umumnya mendatar (blunting)"],
  ],
  d_brunner: [
    ["normal", "Kelenjar Brunner tanpa kelainan bermakna"],
    ["hiperplasia", "Hiperplasia kelenjar Brunner"],
    ["tidak", "Tidak didapatkan kelenjar Brunner"],
    ["skip", "Tidak ditulis"],
  ],

  // gaster
  g_jenis: [["antral", "Antral"], ["fundik", "Fundik"], ["antral-fundik", "Antral-fundik"], ["kardia", "Kardia"]],
  g_corkscrew: [["tidak", "Tidak ada"], ["ada", "Ada"]],
  g_musin: [["tidak", "Tidak ada"], ["fokal", "Fokal"], ["ada", "Ada"]],
  g_ci: [["neg", "Negative"], ["mild", "Mild"], ["moderate", "Moderate"], ["severe", "Severe"]],
  g_neut: [["neg", "Negative"], ["mild", "Mild"], ["moderate", "Moderate"], ["severe", "Severe"]],
  g_atrofi: [["neg", "Negative"], ["mild", "Mild"], ["moderate", "Moderate"], ["severe", "Severe"]],
  g_displasia: [["neg", "Negative"], ["low grade", "Low grade"], ["high grade", "High grade"]],
  g_im: [["neg", "Negative"], ["pos", "Positive"]],
  g_hp: [["neg", "Negative"], ["ni", "Not identified"], ["pos", "Positive"]],
};

export const LOWER = new Set(["ileum", "kolon", "rektum"]);

export const MAJOR = [
  "permukaan ireguler/viliformis",
  "sebukan limfoplasmasitik transmukosal",
  "basal plasmasitosis",
  "distorsi kripta",
  "atrofi kripta",
];
export const MINOR = ["deplesi musin", "agregat limfoid", "granuloma", "metaplasia sel Paneth"];
export const KATEGORI = ["Favor Non IBD", "Favor IBD", "Very likely IBD", "Very likely IBD, favor Crohn's disease"];

export const GASTER_DX = [
  "Mild chronic gastritis",
  "Moderate chronic gastritis",
  "Severe chronic gastritis",
  "Mild chronic active gastritis",
  "Moderate chronic active gastritis",
  "Severe chronic active gastritis",
];

export const ESOFAGUS_DX = [
  "Mild esophagitis",
  "Moderate esophagitis",
  "Severe esophagitis",
  "Mild chronic esophagitis",
  "Moderate chronic esophagitis",
  "Severe chronic esophagitis",
];

export const DUODENUM_DX = [
  "Mild chronic duodenitis",
  "Moderate chronic duodenitis",
  "Severe chronic duodenitis",
  "Mild chronic active duodenitis",
  "Moderate chronic active duodenitis",
  "Severe chronic active duodenitis",
];

export function newSite() {
  return {
    lokasi: "",
    tipe: "",
    // shared by every type
    fragmen: "",
    mm: "",
    epitel: "",
    eos: ["", "", ""],
    // usus (kolon, ileum, rektum)
    atrofi: "",
    distorsi: "",
    displasia: "",
    neutrofil: "",
    lp: "",
    cells: [],
    // esofagus / LES
    e_lapisan: "",
    e_balloon: "",
    e_basal: "",
    e_spong: "",
    e_papil: "",
    e_vlake: "",
    e_cells: [],
    // duodenum
    d_villi: "",
    d_brunner: "",
    // gaster
    g_jenis: "",
    g_corkscrew: "",
    g_musin: "",
    g_ci: "",
    g_neut: "",
    g_atrofi: "",
    g_displasia: "",
    g_im: "",
    g_hp: "",
  };
}

export function newState() {
  return {
    sites: [newSite()],
    major: [],
    minor: [],
    kategori: "",
    gaster: { dx: "", erosi: false, pan: false },
    duodenum: { dx: "", erosi: false },
    esofagus: { dx: "" },
    ganas: false,
  };
}

export const hasLower = (state) => state.sites.some((s) => LOWER.has(s.tipe));
export const hasGaster = (state) => state.sites.some((s) => s.tipe === "gaster");
export const hasEsofagus = (state) => state.sites.some((s) => s.tipe === "esofagus");
export const hasDuodenum = (state) => state.sites.some((s) => s.tipe === "duodenum");

// "a", "a dan b", "a, b dan c"
export function joinList(items, last = "dan") {
  if (items.length <= 1) return items.join("");
  return items.slice(0, -1).join(", ") + " " + last + " " + items[items.length - 1];
}

export function eosAverage(values) {
  const nums = values
    .map((v) => (typeof v === "string" ? v.trim() : v))
    .filter((v) => v !== "" && v !== null && v !== undefined)
    .map(Number)
    .filter((n) => Number.isFinite(n) && n >= 0);
  if (!nums.length) return null;
  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  return { value: Math.round(mean), fields: nums.length, exact: mean };
}

// ---------- usus ----------
function glandsSentence(s) {
  if (!s.atrofi || !s.distorsi || !s.displasia) return "";
  const parts = [
    { name: s.atrofi === "fokal" ? "atrofi fokal" : "atrofi", on: s.atrofi !== "tidak", base: "atrofi" },
    { name: "distorsi", on: s.distorsi === "ada", base: "distorsi" },
    { name: "displasia", on: s.displasia === "ada", base: "displasia" },
  ];
  const present = parts.filter((p) => p.on).map((p) => p.name);
  const absent = parts.filter((p) => !p.on).map((p) => p.base);
  if (!present.length) return `Kelenjar tanpa ${joinList(absent, "maupun")}.`;
  let out = `Kelenjar dengan ${joinList(present)}`;
  if (absent.length) out += `, tanpa ${joinList(absent, "maupun")}`;
  return out + ".";
}

function laminaSentence(s, sebukan = true) {
  if (!s.lp) return "";
  let out = "Lamina propria disebuk limfosit";
  if (s.lp === "agregat") out += " yang membentuk agregat limfoid";
  if (s.lp === "sebagian") out += " yang sebagian membentuk agregat limfoid";
  const order = OPTIONS.cells.map(([v]) => v);
  const cells = order.filter((c) => s.cells.includes(c));
  if (cells.length) out += ` disertai ${sebukan ? "sebukan " : ""}${joinList(cells)}`;
  return out + ".";
}

const VILLI = {
  blunting: "Didapatkan villous blunting.",
  "blunting fokal": "Didapatkan villous blunting fokal.",
  tidak: "Tidak didapatkan gambaran villous blunting.",
  sebagian: "Villi sebagian mendatar (blunting).",
  umumnya: "Villi pada umumnya mendatar (blunting).",
};
const BRUNNER = {
  normal: "Didapatkan kelenjar Brunner tanpa kelainan bermakna.",
  hiperplasia: "Didapatkan hiperplasia kelenjar Brunner.",
  tidak: "Tidak didapatkan kelenjar Brunner.",
};

function ususText(s) {
  const duo = s.tipe === "duodenum";
  const out = [];
  if (s.fragmen && s.tipe && s.mm) out.push(`${s.fragmen} fragmen jaringan mukosa usus tipe ${s.tipe} ${s.mm} muskularis mukosa.`);
  if (s.epitel) out.push(`Epitel mukosa ${s.epitel}.`);
  out.push(glandsSentence(s));
  if (duo && s.d_villi) out.push(VILLI[s.d_villi]);
  if (s.neutrofil === "kurang") out.push("Didapatkan infiltrasi neutrofil pada kurang dari 50% kelenjar.");
  if (s.neutrofil === "lebih") out.push("Didapatkan infiltrasi neutrofil pada lebih dari 50% kelenjar.");
  if (duo && BRUNNER[s.d_brunner]) out.push(BRUNNER[s.d_brunner]);
  out.push(laminaSentence(s, !duo));
  const avg = eosAverage(s.eos);
  if (avg) out.push(`Hitung jumlah eosinofil: ${avg.value}/HPF.`);
  return out.filter(Boolean).join(" ");
}

// ---------- gaster ----------
const NEG = "(-)/ negative";
const graded = (v) => (v === "neg" ? NEG : `(+)/ positive, ${v}`);
const LEVEL = { mild: "(1+)/ mild", moderate: "(2+)/ moderate", severe: "(3+)/ severe" };
const level = (v) => (v === "neg" ? NEG : LEVEL[v]);

function gasterText(s) {
  const head = [];
  if (s.fragmen && s.g_jenis && s.mm) head.push(`${s.fragmen} fragmen jaringan mukosa gaster tipe ${s.g_jenis} ${s.mm} muskularis mukosa.`);

  const params = [];
  if (s.g_ci) params.push(`- Chronic inflammation: ${level(s.g_ci)}`);
  if (s.g_neut) params.push(`- Neutrophil infiltration: ${level(s.g_neut)}`);
  const avg = eosAverage(s.eos);
  if (avg) params.push(`- Eosinophil infiltration: ${avg.value === 0 ? NEG : `${avg.value}/HPF`}`);
  if (s.g_atrofi) params.push(`- Atrophy: ${level(s.g_atrofi)}`);
  if (s.g_displasia) params.push(`- Dysplasia: ${graded(s.g_displasia)}`);
  if (s.g_im) params.push(`- Intestinal metaplasia: ${s.g_im === "pos" ? "(+)/ positive" : NEG}`);
  if (s.g_hp) params.push(`- H. pylori: ${{ neg: NEG, ni: "(-)/ not identified", pos: "(+)/ positive" }[s.g_hp]}`);

  const findings = [];
  if (s.g_corkscrew === "ada") findings.push("corkscrew pada gastric pit");
  if (s.g_musin === "fokal") findings.push("deplesi musin focal");
  if (s.g_musin === "ada") findings.push("deplesi musin");
  const seen = findings.length ? `didapatkan gambaran ${joinList(findings)}` : "";
  const tail = params.length ? (seen ? " dengan gambaran:" : ", dengan gambaran:") : ".";

  if (s.epitel) head.push(`Epitel mukosa ${s.epitel}${seen ? `, ${seen}` : ""}${tail}`);
  else if (seen) head.push(`D${seen.slice(1)}${tail}`);
  else if (params.length) head.push("Dengan gambaran:");

  return [head.join(" "), ...params].filter(Boolean).join("\n");
}

// ---------- esofagus / LES ----------
function esofagusText(s) {
  const out = [];
  if (s.fragmen && s.e_lapisan && s.mm) out.push(`${s.fragmen} fragmen jaringan mukosa esofagus yang ${s.e_lapisan} epitel skuamosa kompleks ${s.mm} muskularis mukosa.`);
  if (s.epitel) out.push(`Epitel mukosa ${s.epitel}.`);
  if (s.e_balloon === "ada") out.push('Didapatkan sel-sel skuamosa yang terdistensi membentuk "balloon cells".');
  const other = [];
  if (s.e_basal === "fokal") other.push("hiperplasia sel basal yang fokal");
  if (s.e_basal === "ada") other.push("hiperplasia sel basal");
  if (s.e_spong === "ada") other.push("spongiosis");
  if (s.e_papil === "ada") other.push("elongasi papil");
  if (other.length) out.push(`Didapatkan ${joinList(other)}.`);
  if (s.e_vlake === "ada") out.push("Didapatkan pelebaran pembuluh darah di lapisan mukosa (vascular lake).");
  const order = OPTIONS.e_cells.map(([v]) => v);
  const cells = order.filter((c) => (s.e_cells || []).includes(c));
  if (cells.length) out.push(`Stroma disebuk ${joinList(cells)}.`);
  const avg = eosAverage(s.eos);
  if (avg) out.push(`Eosinofil menyebuk pada epitel mukosa, ${avg.value}/HPF.`);
  return out.join(" ");
}

export function siteText(s) {
  if (s.tipe === "gaster") return gasterText(s);
  if (s.tipe === "esofagus") return esofagusText(s);
  return ususText(s);
}

export function microscopicText(state) {
  const lines = ["Sediaan menunjukkan:"];
  state.sites.forEach((s, i) => lines.push(`${LETTERS[i]}. ${siteText(s)}`.trimEnd()));
  if (state.ganas) lines.push("Tidak didapatkan tanda ganas.");
  return lines.join("\n");
}

export function eosSummary(state) {
  const items = [];
  state.sites.forEach((s, i) => {
    const avg = eosAverage(s.eos);
    if (!avg) return;
    items.push({ value: avg.value, label: s.lokasi || LETTERS[i] });
  });
  if (!items.length) return "";
  if (state.sites.length === 1 && items.length === 1) return `- Eosinophil count: ${items[0].value}/HPF`;
  return "- Eosinophil count: " + items.map((it) => `${it.value}/HPF (${it.label})`).join(", ");
}

export function assessmentText(state) {
  const major = MAJOR.filter((c) => state.major.includes(c));
  const minor = MINOR.filter((c) => state.minor.includes(c));
  if (!major.length && !minor.length && !state.kategori) return "";
  const part = (list, kind) => (list.length ? `${list.length} kriteria ${kind} (${joinList(list)})` : `0 kriteria ${kind}`);
  let out = `Asesmen IBD: ${part(major, "mayor")}; ${part(minor, "minor")}`;
  if (state.kategori) out += `, sehingga masuk kategori ${state.kategori}`;
  return out + ".";
}

export function gasterConclusion(state) {
  const g = state.gaster || {};
  if (!g.dx) return "";
  const n = state.sites.filter((s) => s.tipe === "gaster").length;
  let out = `(*) Gaster, ${n === 1 ? "biopsy" : "biopsies"}: ${g.dx}`;
  if (g.erosi) out += ", with mucosal erosion";
  if (g.pan) out += ", pangastritis";
  return out;
}

export function duodenumConclusion(state) {
  const d = state.duodenum || {};
  if (!d.dx) return "";
  const n = state.sites.filter((s) => s.tipe === "duodenum").length;
  let out = `(*) Duodenum, ${n === 1 ? "biopsy" : "biopsies"}: ${d.dx}`;
  if (d.erosi) out += ", with mucosal erosion";
  return out;
}

export function esofagusConclusion(state) {
  const e = state.esofagus || {};
  if (!e.dx) return "";
  const sites = state.sites.filter((s) => s.tipe === "esofagus");
  const label = sites.every((s) => s.lokasi === "esophagus") ? "Esophagus" : "Lower esophagus sphincter (LES)";
  return `(*) ${label}, ${sites.length === 1 ? "biopsy" : "biopsies"}: ${e.dx}`;
}

// ---------- export / import ----------
export const APP_ID = "mikros-ibd";
export const FILE_VERSION = 1;

const validValue = (field, v) =>
  typeof v === "string" && OPTIONS[field].some(([val, , extra]) => val === v && !extra?.disabled);

function cleanEos(v) {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? String(v) : "";
  if (typeof v !== "string" || v.trim() === "") return "";
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? v.trim() : "";
}

export function normalizeSite(raw) {
  const out = newSite();
  if (!raw || typeof raw !== "object") return out;
  for (const key of Object.keys(out)) {
    if (key === "eos") {
      const list = Array.isArray(raw.eos) ? raw.eos : [];
      out.eos = [0, 1, 2].map((k) => cleanEos(list[k]));
    } else if (Array.isArray(out[key])) {
      const list = Array.isArray(raw[key]) ? raw[key] : [];
      out[key] = OPTIONS[key].map(([v]) => v).filter((v) => list.includes(v));
    } else if (OPTIONS[key]) {
      out[key] = validValue(key, raw[key]) ? raw[key] : "";
    }
  }
  return out;
}

export function normalizeState(raw) {
  const base = newState();
  if (!raw || typeof raw !== "object") return base;
  const pick = (v, list) => (typeof v === "string" && list.includes(v) ? v : "");
  const sites = Array.isArray(raw.sites) && raw.sites.length
    ? raw.sites.slice(0, LETTERS.length).map(normalizeSite)
    : base.sites;
  const g = raw.gaster || {}, d = raw.duodenum || {}, e = raw.esofagus || {};
  return {
    sites,
    major: MAJOR.filter((c) => Array.isArray(raw.major) && raw.major.includes(c)),
    minor: MINOR.filter((c) => Array.isArray(raw.minor) && raw.minor.includes(c)),
    kategori: pick(raw.kategori, KATEGORI),
    gaster: { dx: pick(g.dx, GASTER_DX), erosi: g.erosi === true, pan: g.pan === true },
    duodenum: { dx: pick(d.dx, DUODENUM_DX), erosi: d.erosi === true },
    esofagus: { dx: pick(e.dx, ESOFAGUS_DX) },
    ganas: raw.ganas === true,
  };
}

export function exportState(state, exported) {
  return { app: APP_ID, version: FILE_VERSION, exported, data: normalizeState(state) };
}

// Returns { ok: true, state } or { ok: false }.
export function importState(text) {
  let file;
  try { file = JSON.parse(text); } catch { return { ok: false }; }
  if (!file || typeof file !== "object" || file.app !== APP_ID || file.version !== FILE_VERSION) return { ok: false };
  const sites = file.data?.sites;
  if (!Array.isArray(sites) || sites.length === 0 || sites.length > LETTERS.length) return { ok: false };
  return { ok: true, state: normalizeState(file.data) };
}

const pad = (n) => String(n).padStart(2, "0");

export function exportFileName(date) {
  return `mikros-ibd-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}.json`;
}

export function localIso(date) {
  const off = -date.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
}
