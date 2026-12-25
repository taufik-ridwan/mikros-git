// Turns form answers into report text. Pure functions, no DOM.

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const OPTIONS = {
  lokasi: [
    ["", "Tidak diisi"],
    ["ileum", "Ileum"],
    ["caecum", "Caecum"],
    ["ascending colon", "Ascending colon"],
    ["transverse colon", "Transverse colon"],
    ["descending colon", "Descending colon"],
    ["sigmoid colon", "Sigmoid colon"],
    ["rectum", "Rectum"],
  ],
  tipe: [
    ["kolon", "Kolon"],
    ["ileum", "Ileum"],
    ["rektum", "Rektum"],
    ["gaster", "Gaster (belum dibuat)", { disabled: true }],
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
};

export const MAJOR = [
  "permukaan ireguler/viliformis",
  "sebukan limfoplasmasitik transmukosal",
  "basal plasmasitosis",
  "distorsi kripta",
  "atrofi kripta",
];
export const MINOR = ["deplesi musin", "agregat limfoid", "granuloma", "metaplasia sel Paneth"];
export const KATEGORI = ["Favor Non IBD", "Favor IBD", "Very likely IBD", "Very likely IBD, favor Crohn's disease"];

const TIPE_FROM_LOKASI = { ileum: "ileum", rectum: "rektum" };

export function tipeForLokasi(lokasi) {
  if (!lokasi) return null;
  return TIPE_FROM_LOKASI[lokasi] || "kolon";
}

export function newSite() {
  return {
    lokasi: "",
    tipe: "kolon",
    fragmen: "Satu",
    mm: "dengan",
    epitel: "relatif utuh",
    atrofi: "tidak",
    distorsi: "tidak",
    displasia: "tidak",
    neutrofil: "tidak",
    lp: "limfosit",
    cells: [],
    eos: ["", "", ""],
  };
}

export function newState() {
  return { sites: [newSite()], major: [], minor: [], kategori: "", ganas: true };
}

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

function glandsSentence(s) {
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

function laminaSentence(s) {
  let out = "Lamina propria disebuk limfosit";
  if (s.lp === "agregat") out += " yang membentuk agregat limfoid";
  if (s.lp === "sebagian") out += " yang sebagian membentuk agregat limfoid";
  const order = OPTIONS.cells.map(([v]) => v);
  const cells = order.filter((c) => s.cells.includes(c));
  if (cells.length) out += ` disertai sebukan ${joinList(cells)}`;
  return out + ".";
}

export function siteText(s) {
  const out = [
    `${s.fragmen} fragmen jaringan mukosa usus tipe ${s.tipe} ${s.mm} muskularis mukosa.`,
    `Epitel mukosa ${s.epitel}.`,
    glandsSentence(s),
  ];
  if (s.neutrofil === "kurang") out.push("Didapatkan infiltrasi neutrofil pada kurang dari 50% kelenjar.");
  if (s.neutrofil === "lebih") out.push("Didapatkan infiltrasi neutrofil pada lebih dari 50% kelenjar.");
  out.push(laminaSentence(s));
  const avg = eosAverage(s.eos);
  out.push(`Hitung jumlah eosinofil: ${avg ? avg.value : "…"}/HPF.`);
  return out.join(" ");
}

export function microscopicText(state) {
  const lines = ["Sediaan menunjukkan:"];
  state.sites.forEach((s, i) => lines.push(`${LETTERS[i]}. ${siteText(s)}`));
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
  const part = (list, kind) =>
    list.length ? `${list.length} kriteria ${kind} (${joinList(list)})` : `tidak didapatkan kriteria ${kind}`;
  let out = `Asesmen IBD: ${part(major, "mayor")}; ${part(minor, "minor")}`;
  if (state.kategori) out += `, sehingga masuk kategori ${state.kategori}`;
  return out + ".";
}
