import { test } from "node:test";
import assert from "node:assert/strict";
import {
  siteText, microscopicText, eosSummary, assessmentText, eosAverage, newSite, newState
} from "../public/ibd/generator.js";

const FILLED = { tipe: "kolon", fragmen: "Satu", mm: "dengan", epitel: "relatif utuh", atrofi: "tidak", distorsi: "tidak", displasia: "tidak", neutrofil: "tidak", lp: "limfosit" };
const site = (over) => ({ ...newSite(), ...FILLED, ...over });
const allCells = ["neutrofil", "sel plasma", "histiosit", "eosinofil"];

// Example fragments A–F from the brief. Stray commas fixed; B normalised to "disertai sebukan".
const EXAMPLES = {
  A: [
    { atrofi: "fokal", lp: "agregat", cells: allCells, eos: ["19", "19", "19"] },
    "Satu fragmen jaringan mukosa usus tipe kolon dengan muskularis mukosa. Epitel mukosa relatif utuh. Kelenjar dengan atrofi fokal, tanpa distorsi maupun displasia. Lamina propria disebuk limfosit yang membentuk agregat limfoid disertai neutrofil, sel plasma, histiosit dan eosinofil. Hitung jumlah eosinofil: 19/HPF.",
  ],
  B: [
    { mm: "tanpa", atrofi: "ada", lp: "agregat", cells: allCells, eos: ["11", "11", "11"] },
    "Satu fragmen jaringan mukosa usus tipe kolon tanpa muskularis mukosa. Epitel mukosa relatif utuh. Kelenjar dengan atrofi, tanpa distorsi maupun displasia. Lamina propria disebuk limfosit yang membentuk agregat limfoid disertai neutrofil, sel plasma, histiosit dan eosinofil. Hitung jumlah eosinofil: 11/HPF.",
  ],
  C: [
    { atrofi: "ada", lp: "agregat", cells: allCells, eos: ["9", "9", "9"] },
    "Satu fragmen jaringan mukosa usus tipe kolon dengan muskularis mukosa. Epitel mukosa relatif utuh. Kelenjar dengan atrofi, tanpa distorsi maupun displasia. Lamina propria disebuk limfosit yang membentuk agregat limfoid disertai neutrofil, sel plasma, histiosit dan eosinofil. Hitung jumlah eosinofil: 9/HPF.",
  ],
  D: [
    { atrofi: "ada", distorsi: "ada", lp: "agregat", cells: allCells, eos: ["7", "7", "7"] },
    "Satu fragmen jaringan mukosa usus tipe kolon dengan muskularis mukosa. Epitel mukosa relatif utuh. Kelenjar dengan atrofi dan distorsi, tanpa displasia. Lamina propria disebuk limfosit yang membentuk agregat limfoid disertai neutrofil, sel plasma, histiosit dan eosinofil. Hitung jumlah eosinofil: 7/HPF.",
  ],
  E: [
    { epitel: "sebagian erosif", atrofi: "ada", distorsi: "ada", neutrofil: "kurang", lp: "agregat", cells: allCells, eos: ["5", "5", "5"] },
    "Satu fragmen jaringan mukosa usus tipe kolon dengan muskularis mukosa. Epitel mukosa sebagian erosif. Kelenjar dengan atrofi dan distorsi, tanpa displasia. Didapatkan infiltrasi neutrofil pada kurang dari 50% kelenjar. Lamina propria disebuk limfosit yang membentuk agregat limfoid disertai neutrofil, sel plasma, histiosit dan eosinofil. Hitung jumlah eosinofil: 5/HPF.",
  ],
  F: [
    { epitel: "sebagian erosif", atrofi: "ada", lp: "agregat", cells: allCells, eos: ["5", "5", "5"] },
    "Satu fragmen jaringan mukosa usus tipe kolon dengan muskularis mukosa. Epitel mukosa sebagian erosif. Kelenjar dengan atrofi, tanpa distorsi maupun displasia. Lamina propria disebuk limfosit yang membentuk agregat limfoid disertai neutrofil, sel plasma, histiosit dan eosinofil. Hitung jumlah eosinofil: 5/HPF.",
  ],
};

for (const [label, [over, expected]] of Object.entries(EXAMPLES)) {
  test(`example fragment ${label}`, () => assert.equal(siteText(site(over)), expected));
}

test("nothing is preselected and unanswered fields write nothing", () => {
  const blank = newSite();
  for (const k of ["tipe", "fragmen", "mm", "epitel", "atrofi", "distorsi", "displasia", "neutrofil", "lp"]) assert.equal(blank[k], "");
  assert.equal(newState().ganas, false);
  assert.equal(siteText(blank), "");
  assert.equal(microscopicText(newState()), "Sediaan menunjukkan:\nA.");
  assert.equal(siteText({ ...blank, epitel: "erosif", atrofi: "ada" }), "Epitel mukosa erosif.");
  assert.equal(
    siteText(site({ eos: ["", "", ""] })),
    "Satu fragmen jaringan mukosa usus tipe kolon dengan muskularis mukosa. Epitel mukosa relatif utuh. Kelenjar tanpa atrofi, distorsi maupun displasia. Lamina propria disebuk limfosit.",
  );
});

test("glands: all three present, more than 50% neutrophils", () => {
  const t = siteText(site({ atrofi: "ada", distorsi: "ada", displasia: "ada", neutrofil: "lebih" }));
  assert.match(t, /Kelenjar dengan atrofi, distorsi dan displasia\. Didapatkan infiltrasi neutrofil pada lebih dari 50% kelenjar\./);
});

test("glands: distortion only", () => {
  assert.match(siteText(site({ distorsi: "ada" })), /Kelenjar dengan distorsi, tanpa atrofi maupun displasia\./);
});

test("lamina propria: sebagian, and cell order is fixed", () => {
  const t = siteText(site({ lp: "sebagian", cells: ["eosinofil", "neutrofil"] }));
  assert.match(t, /Lamina propria disebuk limfosit yang sebagian membentuk agregat limfoid disertai neutrofil dan eosinofil\./);
  assert.match(siteText(site({ cells: ["histiosit"] })), /Lamina propria disebuk limfosit dan histiosit\./);
});

test("ileum, rektum and fragment counts", () => {
  assert.match(siteText(site({ tipe: "ileum", fragmen: "Dua", mm: "dengan sedikit" })), /^Dua fragmen jaringan mukosa usus tipe ileum dengan sedikit muskularis mukosa\./);
  assert.match(siteText(site({ tipe: "rektum", fragmen: "Tiga" })), /^Tiga fragmen jaringan mukosa usus tipe rektum/);
});

test("eosinophil average rounds to a whole number", () => {
  assert.equal(eosAverage(["16", "17", "17"]).value, 17); // 16.67
  assert.equal(eosAverage(["1", "2", "2"]).value, 2); // 1.67
  assert.equal(eosAverage(["1", "1", "2"]).value, 1); // 1.33
  assert.equal(eosAverage(["", "", ""]), null);
  assert.equal(eosAverage(["4", "", "6"]).fields, 2);
});

test("microscopic block with letters and closing line", () => {
  const s = newState();
  s.ganas = true;
  s.sites = [site({}), site({ tipe: "ileum" })];
  const t = microscopicText(s).split("\n");
  assert.equal(t[0], "Sediaan menunjukkan:");
  assert.match(t[1], /^A\. Satu fragmen/);
  assert.match(t[2], /^B\. Satu fragmen jaringan mukosa usus tipe ileum/);
  assert.equal(t[3], "Tidak didapatkan tanda ganas.");
  s.ganas = false;
  assert.equal(microscopicText(s).split("\n").length, 3);
});

test("eosinophil summary: one site, several sites, missing lokasi", () => {
  const one = newState();
  one.sites[0].eos = ["15", "15", "15"];
  one.sites[0].lokasi = "rectum";
  assert.equal(eosSummary(one), "- Eosinophil count: 15/HPF");

  const many = newState();
  many.sites = [
    site({ lokasi: "caecum", eos: ["22", "22", "22"] }),
    site({ lokasi: "ascending colon", eos: ["15", "15", "15"] }),
    site({ eos: ["5", "5", "5"] }),
    site({ lokasi: "sigmoid colon" }),
  ];
  assert.equal(eosSummary(many), "- Eosinophil count: 22/HPF (caecum), 15/HPF (ascending colon), 5/HPF (C)");
  assert.equal(eosSummary(newState()), "");
});

test("IBD assessment sentence", () => {
  const s = newState();
  s.major = ["atrofi kripta", "sebukan limfoplasmasitik transmukosal", "distorsi kripta"];
  s.minor = ["agregat limfoid"];
  s.kategori = "Favor IBD";
  assert.equal(
    assessmentText(s),
    "Asesmen IBD: 3 kriteria mayor (sebukan limfoplasmasitik transmukosal, distorsi kripta dan atrofi kripta); 1 kriteria minor (agregat limfoid), sehingga masuk kategori Favor IBD.",
  );
  assert.equal(assessmentText(newState()), "");
  const m = newState();
  m.major = ["distorsi kripta"];
  assert.equal(assessmentText(m), "Asesmen IBD: 1 kriteria mayor (distorsi kripta); 0 kriteria minor.");
});

// ---------- gaster ----------
import { gasterConclusion, hasGaster, hasLower } from "../public/ibd/generator.js";

const GFILLED = { tipe: "gaster", fragmen: "Dua", mm: "dengan sedikit", epitel: "relatif utuh", g_jenis: "antral",
  g_ci: "mild", g_neut: "neg", g_atrofi: "neg", g_displasia: "neg", g_im: "neg", g_hp: "neg", eos: ["1", "1", "1"] };
const gsite = (over) => ({ ...newSite(), ...GFILLED, ...over });

test("gastric example A from the coding file", () => {
  assert.equal(siteText(gsite({})), [
    "Dua fragmen jaringan mukosa gaster tipe antral dengan sedikit muskularis mukosa. Epitel mukosa relatif utuh, dengan gambaran:",
    "- Chronic inflammation: (1+)/ mild",
    "- Neutrophil infiltration: (-)/ negative",
    "- Eosinophil infiltration: 1/HPF",
    "- Atrophy: (-)/ negative",
    "- Dysplasia: (-)/ negative",
    "- Intestinal metaplasia: (-)/ negative",
    "- H. pylori: (-)/ negative",
  ].join("\n"));
});

test("gastric example B: fundik, tanpa muskularis, H. pylori not identified", () => {
  const t = siteText(gsite({ fragmen: "Satu", g_jenis: "fundik", mm: "tanpa", g_hp: "ni" })).split("\n");
  assert.equal(t[0], "Satu fragmen jaringan mukosa gaster tipe fundik tanpa muskularis mukosa. Epitel mukosa relatif utuh, dengan gambaran:");
  assert.equal(t[7], "- H. pylori: (-)/ not identified");
});

test("gastric grades and positives", () => {
  const t = siteText(gsite({ g_ci: "moderate", g_neut: "severe", g_atrofi: "mild", g_displasia: "low grade", g_im: "pos", g_hp: "pos", eos: ["0", "0", "0"] }));
  assert.match(t, /Chronic inflammation: \(2\+\)\/ moderate/);
  assert.match(t, /Neutrophil infiltration: \(3\+\)\/ severe/);
  assert.match(t, /Eosinophil infiltration: \(-\)\/ negative/);
  assert.match(t, /Atrophy: \(1\+\)\/ mild/);
  assert.match(t, /Dysplasia: \(\+\)\/ low grade$/m);
  assert.match(siteText(gsite({ g_displasia: "high grade" })), /Dysplasia: \(\+\)\/ high grade$/m);
  assert.match(t, /Intestinal metaplasia: \(\+\)\/ positive/);
  assert.match(t, /H\. pylori: \(\+\)\/ positive/);
});

test("gastric: unanswered parameters are left out", () => {
  const blank = { ...newSite(), tipe: "gaster" };
  assert.equal(siteText(blank), "");
  assert.equal(siteText({ ...blank, g_ci: "mild" }), "Dengan gambaran:\n- Chronic inflammation: (1+)/ mild");
  assert.equal(siteText({ ...blank, epitel: "erosif" }), "Epitel mukosa erosif.");
});

test("mixed specimen and switching type keeps both answer sets", () => {
  const s = newState();
  s.sites = [gsite({ lokasi: "antrum", eos: ["2", "2", "3"] }), site({ tipe: "ileum", lokasi: "ileum", eos: ["10", "10", "10"] })];
  const lines = microscopicText(s).split("\n");
  assert.match(lines[1], /^A\. Dua fragmen jaringan mukosa gaster tipe antral/);
  assert.match(lines[2], /^- Chronic inflammation/);
  assert.match(lines[9], /^B\. Satu fragmen jaringan mukosa usus tipe ileum/);
  assert.equal(eosSummary(s), "- Eosinophil count: 2/HPF (antrum), 10/HPF (ileum)");
  assert.ok(hasGaster(s) && hasLower(s));

  const both = gsite({ atrofi: "ada", distorsi: "tidak", displasia: "tidak" });
  assert.match(siteText(both), /gaster tipe antral/);
  assert.match(siteText({ ...both, tipe: "kolon" }), /usus tipe kolon dengan sedikit muskularis mukosa\. Epitel mukosa relatif utuh\. Kelenjar dengan atrofi/);
});

test("gastric conclusion", () => {
  const s = newState();
  s.sites = [gsite({}), gsite({})];
  assert.equal(gasterConclusion(s), "");
  s.gaster = { dx: "Mild chronic active gastritis", erosi: true, pan: false };
  assert.equal(gasterConclusion(s), "(*) Gaster, biopsies: Mild chronic active gastritis, with mucosal erosion");
  s.gaster.pan = true;
  assert.equal(gasterConclusion(s), "(*) Gaster, biopsies: Mild chronic active gastritis, with mucosal erosion, pangastritis");
  s.sites = [gsite({}), site({})];
  s.gaster = { dx: "Mild chronic gastritis", erosi: false, pan: false };
  assert.equal(gasterConclusion(s), "(*) Gaster, biopsy: Mild chronic gastritis");
});

// ---------- duodenum ----------
import { duodenumConclusion, hasDuodenum } from "../public/ibd/generator.js";

test("duodenum example from the coding file", () => {
  assert.equal(
    siteText(site({ tipe: "duodenum", d_villi: "sebagian", atrofi: "ada", distorsi: "ada", d_brunner: "normal", cells: ["sel plasma", "histiosit", "eosinofil"], eos: ["14", "14", "14"] })),
    "Satu fragmen jaringan mukosa usus tipe duodenum dengan muskularis mukosa. Epitel mukosa relatif utuh. Kelenjar dengan atrofi dan distorsi, tanpa displasia. Villi sebagian mendatar (blunting). Didapatkan kelenjar Brunner tanpa kelainan bermakna. Lamina propria disebuk limfosit, sel plasma, histiosit dan eosinofil. Hitung jumlah eosinofil: 14/HPF.",
  );
});

test("duodenum villi and Brunner options, both wording styles", () => {
  const t = (over) => siteText(site({ tipe: "duodenum", ...over }));
  assert.match(t({ d_villi: "blunting" }), /tanpa atrofi, distorsi maupun displasia\. Didapatkan villous blunting\./);
  assert.match(t({ d_villi: "blunting fokal" }), /Didapatkan villous blunting fokal\./);
  assert.match(t({ d_villi: "tidak" }), /Tidak didapatkan gambaran villous blunting\./);
  assert.match(t({ d_villi: "umumnya" }), /Villi pada umumnya mendatar \(blunting\)\./);
  assert.match(t({ d_brunner: "hiperplasia", neutrofil: "kurang" }), /kurang dari 50% kelenjar\. Didapatkan hiperplasia kelenjar Brunner\. Lamina/);
  assert.match(t({ d_brunner: "tidak" }), /Tidak didapatkan kelenjar Brunner\./);
});

test("villi and Brunner never appear for colon even if set", () => {
  const t = siteText(site({ tipe: "kolon", d_villi: "blunting", d_brunner: "normal" }));
  assert.doesNotMatch(t, /villous|Brunner/);
});

test("upper GI series: gaster + bulbus + duodenum + ileum", () => {
  const s = newState();
  s.sites = [
    gsite({ lokasi: "antrum", eos: ["2", "2", "2"] }),
    site({ tipe: "duodenum", lokasi: "bulbus", eos: ["8", "8", "8"] }),
    site({ tipe: "duodenum", lokasi: "pars II duodenum", eos: ["12", "12", "12"] }),
    site({ tipe: "ileum", lokasi: "ileum" }),
  ];
  assert.equal(eosSummary(s), "- Eosinophil count: 2/HPF (antrum), 8/HPF (bulbus), 12/HPF (pars II duodenum)");
  assert.ok(hasDuodenum(s) && hasGaster(s) && hasLower(s));
  s.duodenum = { dx: "Mild chronic active duodenitis", erosi: false };
  assert.equal(duodenumConclusion(s), "(*) Duodenum, biopsies: Mild chronic active duodenitis");
  s.sites = s.sites.filter((x) => x.lokasi !== "bulbus");
  s.duodenum.erosi = true;
  assert.equal(duodenumConclusion(s), "(*) Duodenum, biopsy: Mild chronic active duodenitis, with mucosal erosion");
});

// ---------- esofagus / LES ----------
import { esofagusConclusion, hasEsofagus } from "../public/ibd/generator.js";

const EFILLED = { tipe: "esofagus", fragmen: "Satu", e_lapisan: "sebagian dilapisi", mm: "tanpa", epitel: "relatif utuh",
  e_balloon: "ada", e_basal: "fokal", e_spong: "tidak", e_papil: "tidak", e_vlake: "ada", e_cells: ["limfosit", "neutrofil"], eos: ["1", "1", "1"] };
const esite = (over) => ({ ...newSite(), ...EFILLED, ...over });

test("LES example from the coding file", () => {
  assert.equal(
    siteText(esite({})),
    'Satu fragmen jaringan mukosa esofagus yang sebagian dilapisi epitel skuamosa kompleks tanpa muskularis mukosa. Epitel mukosa relatif utuh. Didapatkan sel-sel skuamosa yang terdistensi membentuk "balloon cells". Didapatkan hiperplasia sel basal yang fokal. Didapatkan pelebaran pembuluh darah di lapisan mukosa (vascular lake). Stroma disebuk limfosit dan neutrofil. Eosinofil menyebuk pada epitel mukosa, 1/HPF.',
  );
});

test("esophagus: findings combine, negatives write nothing", () => {
  const t = siteText(esite({ e_balloon: "tidak", e_basal: "ada", e_spong: "ada", e_papil: "ada", e_vlake: "tidak", e_cells: ["histiosit", "limfosit"] }));
  assert.match(t, /Didapatkan hiperplasia sel basal, spongiosis dan elongasi papil\./);
  assert.match(t, /Stroma disebuk limfosit dan histiosit\./);
  assert.doesNotMatch(t, /balloon|vascular lake/);
  assert.equal(siteText({ ...newSite(), tipe: "esofagus" }), "");
});

test("esophagus conclusion label and count", () => {
  const s = newState();
  s.sites = [esite({ lokasi: "LES" })];
  assert.equal(esofagusConclusion(s), "");
  s.esofagus.dx = "Mild esophagitis";
  assert.equal(esofagusConclusion(s), "(*) Lower esophagus sphincter (LES), biopsy: Mild esophagitis");
  s.sites = [esite({ lokasi: "esophagus" }), esite({ lokasi: "esophagus" })];
  assert.equal(esofagusConclusion(s), "(*) Esophagus, biopsies: Mild esophagitis");
});

test("full series: LES + antrum + bulbus + pars II + ileum", () => {
  const s = newState();
  s.sites = [
    esite({ lokasi: "LES", eos: ["1", "1", "1"] }),
    gsite({ lokasi: "antrum", eos: ["2", "2", "2"] }),
    site({ tipe: "duodenum", lokasi: "bulbus", eos: ["8", "8", "8"] }),
    site({ tipe: "duodenum", lokasi: "pars II duodenum", eos: ["12", "12", "12"] }),
    site({ tipe: "ileum", lokasi: "ileum", eos: ["10", "10", "10"] }),
  ];
  assert.equal(eosSummary(s), "- Eosinophil count: 1/HPF (LES), 2/HPF (antrum), 8/HPF (bulbus), 12/HPF (pars II duodenum), 10/HPF (ileum)");
  assert.ok(hasEsofagus(s) && hasGaster(s) && hasDuodenum(s) && hasLower(s));
  const lines = microscopicText(s).split("\n");
  assert.match(lines[1], /^A\. Satu fragmen jaringan mukosa esofagus/);
  assert.match(lines[2], /^B\. Dua fragmen jaringan mukosa gaster/);
});

// ---------- export / import ----------
import { exportState, importState, normalizeState, exportFileName } from "../public/ibd/generator.js";

const mixedState = () => {
  const s = newState();
  s.sites = [
    esite({ lokasi: "LES" }),
    gsite({ lokasi: "antrum" }),
    site({ tipe: "duodenum", lokasi: "bulbus", d_villi: "sebagian", d_brunner: "normal" }),
    site({ tipe: "ileum", lokasi: "ileum", cells: ["eosinofil", "neutrofil"], eos: ["4", "5", "6"] }),
  ];
  s.major = ["distorsi kripta"]; s.minor = ["granuloma"]; s.kategori = "Favor IBD";
  s.gaster = { dx: "Mild chronic gastritis", erosi: true, pan: false };
  s.duodenum = { dx: "Mild chronic duodenitis", erosi: false };
  s.esofagus = { dx: "Mild esophagitis" };
  s.ganas = true;
  return s;
};
const file = (data, extra = {}) => JSON.stringify({ app: "mikros-ibd", version: 1, exported: "x", data, ...extra });

test("export then import gives the same form and text", () => {
  const s = mixedState();
  const back = importState(JSON.stringify(exportState(s, "2026-12-27T08:42:00+07:00")));
  assert.ok(back.ok);
  assert.deepEqual(back.state, normalizeState(s));
  assert.equal(microscopicText(back.state), microscopicText(s));
  assert.equal(eosSummary(back.state), eosSummary(s));
});

test("import rejects bad files", () => {
  const good = normalizeState(mixedState());
  assert.equal(importState("not json").ok, false);
  assert.equal(importState(JSON.stringify({ app: "other", version: 1, data: good })).ok, false);
  assert.equal(importState(file(good, { version: 2 })).ok, false);
  assert.equal(importState(file({ ...good, sites: [] })).ok, false);
  assert.equal(importState(file({ ...good, sites: Array(27).fill(newSite()) })).ok, false);
  assert.equal(importState("null").ok, false);
});

test("import cleans data", () => {
  const r = importState(file({
    sites: [{ tipe: "kolon", fragmen: "Empat", atrofi: "fokal", cells: ["neutrofil", "x"], eos: ["3", "-1", "abc"], extra: 1 }, { tipe: "gaster", g_ci: "huge" }],
    kategori: "Maybe IBD", major: ["distorsi kripta", "x"], gaster: { dx: "Mild chronic gastritis", erosi: "yes" }, ganas: "true",
  }));
  assert.ok(r.ok);
  const [a, b] = r.state.sites;
  assert.equal(a.fragmen, "");
  assert.equal(a.atrofi, "fokal");
  assert.deepEqual(a.cells, ["neutrofil"]);
  assert.deepEqual(a.eos, ["3", "", ""]);
  assert.equal("extra" in a, false);
  assert.equal(a.lp, "");
  assert.equal(b.g_ci, "");
  assert.equal(r.state.kategori, "");
  assert.deepEqual(r.state.major, ["distorsi kripta"]);
  assert.equal(r.state.gaster.erosi, false);
  assert.equal(r.state.ganas, false);
  assert.deepEqual(r.state.duodenum, { dx: "", erosi: false });
});

test("export file name uses local date and time", () => {
  assert.equal(exportFileName(new Date(2026, 11, 27, 8, 5)), "mikros-ibd-20261227-0805.json");
});

test("duodenum: Brunner 'Tidak ditulis' writes nothing and survives export/import", () => {
  const d = site({ tipe: "duodenum", d_brunner: "skip", cells: ["neutrofil"] });
  assert.doesNotMatch(siteText(d), /Brunner/);
  assert.match(siteText(d), /Lamina propria disebuk limfosit dan neutrofil\./);
  const s = newState();
  s.sites = [d];
  const back = importState(JSON.stringify(exportState(s, "x")));
  assert.equal(back.state.sites[0].d_brunner, "skip");
});

test("lamina propria: comma list without aggregates, 'disertai' with aggregates, same for colon and duodenum", () => {
  const cells = ["neutrofil", "sel plasma", "histiosit"];
  for (const tipe of ["kolon", "ileum", "rektum", "duodenum"]) {
    assert.match(siteText(site({ tipe, lp: "limfosit", cells })), /Lamina propria disebuk limfosit, neutrofil, sel plasma dan histiosit\./);
    assert.match(siteText(site({ tipe, lp: "sebagian", cells })), /Lamina propria disebuk limfosit yang sebagian membentuk agregat limfoid disertai neutrofil, sel plasma dan histiosit\./);
    assert.match(siteText(site({ tipe, lp: "agregat", cells: [] })), /Lamina propria disebuk limfosit yang membentuk agregat limfoid\./);
    assert.doesNotMatch(siteText(site({ tipe, lp: "agregat", cells })), /sebukan/);
  }
});

test("gaster report C and D from the lecturer's photo", () => {
  const base = { fragmen: "Dua", mm: "dengan", epitel: "relatif utuh", g_jenis: "antral", g_atrofi: "neg", g_displasia: "neg", g_im: "neg", g_hp: "ni" };
  assert.equal(siteText(gsite({ ...base, g_corkscrew: "ada", g_musin: "fokal", g_ci: "mild", g_neut: "neg", eos: ["4", "4", "4"] })), [
    "Dua fragmen jaringan mukosa gaster tipe antral dengan muskularis mukosa. Epitel mukosa relatif utuh, didapatkan gambaran corkscrew pada gastric pit dan deplesi musin focal dengan gambaran:",
    "- Chronic inflammation: (1+)/ mild",
    "- Neutrophil infiltration: (-)/ negative",
    "- Eosinophil infiltration: 4/HPF",
    "- Atrophy: (-)/ negative",
    "- Dysplasia: (-)/ negative",
    "- Intestinal metaplasia: (-)/ negative",
    "- H. pylori: (-)/ not identified",
  ].join("\n"));
  assert.equal(siteText(gsite({ ...base, g_ci: "mild", g_neut: "mild", eos: ["2", "2", "2"] })), [
    "Dua fragmen jaringan mukosa gaster tipe antral dengan muskularis mukosa. Epitel mukosa relatif utuh, dengan gambaran:",
    "- Chronic inflammation: (1+)/ mild",
    "- Neutrophil infiltration: (1+)/ mild",
    "- Eosinophil infiltration: 2/HPF",
    "- Atrophy: (-)/ negative",
    "- Dysplasia: (-)/ negative",
    "- Intestinal metaplasia: (-)/ negative",
    "- H. pylori: (-)/ not identified",
  ].join("\n"));
});

test("gaster corkscrew / deplesi musin combinations", () => {
  const first = (over) => siteText(gsite(over)).split("\n")[0].replace(/^.*muskularis mukosa\. /, "");
  assert.equal(first({ g_corkscrew: "ada", g_musin: "tidak" }), "Epitel mukosa relatif utuh, didapatkan gambaran corkscrew pada gastric pit dengan gambaran:");
  assert.equal(first({ g_corkscrew: "tidak", g_musin: "ada" }), "Epitel mukosa relatif utuh, didapatkan gambaran deplesi musin dengan gambaran:");
  assert.equal(first({ g_corkscrew: "ada", g_musin: "ada" }), "Epitel mukosa relatif utuh, didapatkan gambaran corkscrew pada gastric pit dan deplesi musin dengan gambaran:");
  assert.equal(first({ g_corkscrew: "tidak", g_musin: "tidak" }), "Epitel mukosa relatif utuh, dengan gambaran:");
  const blank = { ...newSite(), tipe: "gaster" };
  assert.equal(siteText({ ...blank, epitel: "erosif", g_musin: "fokal" }), "Epitel mukosa erosif, didapatkan gambaran deplesi musin focal.");
  assert.equal(siteText({ ...blank, g_corkscrew: "ada", g_ci: "severe" }), "Didapatkan gambaran corkscrew pada gastric pit dengan gambaran:\n- Chronic inflammation: (3+)/ severe");
});

test("gaster new fields survive export/import; old files without them still import", () => {
  const s = newState();
  s.sites = [gsite({ g_corkscrew: "ada", g_musin: "fokal" })];
  const back = importState(JSON.stringify(exportState(s, "x")));
  assert.equal(back.state.sites[0].g_musin, "fokal");
  const old = { ...gsite({}) };
  delete old.g_corkscrew; delete old.g_musin;
  const r = importState(JSON.stringify({ app: "mikros-ibd", version: 1, data: { sites: [old] } }));
  assert.ok(r.ok);
  assert.equal(r.state.sites[0].g_corkscrew, "");
});
