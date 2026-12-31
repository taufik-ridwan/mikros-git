# Changelog

Changes to Mikros and the Mikros-IBD description tool (`/ibd`). Newest first.

## 2026-12-31

Lamina propria sentence for kolon, ileum, rektum and duodenum, based on the wording used in the 2026 coding file. All four types now use the same rules.

- **Without aggregates ("Tanpa agregat"): straight list.**
  - Before: `Lamina propria disebuk limfosit disertai sebukan neutrofil, sel plasma dan histiosit.`
  - After: `Lamina propria disebuk limfosit, neutrofil, sel plasma dan histiosit.`
- **With aggregates: "disertai" without "sebukan".**
  - Before: `Lamina propria disebuk limfosit yang sebagian membentuk agregat limfoid disertai sebukan neutrofil, sel plasma dan histiosit.`
  - After: `Lamina propria disebuk limfosit yang sebagian membentuk agregat limfoid disertai neutrofil, sel plasma dan histiosit.`
- Duodenum without aggregates changes from `…disebuk limfosit disertai sel plasma…` to `…disebuk limfosit, sel plasma…`.

## 2026-12-29 (gaster)

Revisions from the lecturer. Gaster only.

- **New optional rows: Corkscrew (gastric pit) and Deplesi musin (Tidak ada / Fokal / Ada).** Findings are added to the epithelium sentence.
  - Before: `Epitel mukosa relatif utuh, dengan gambaran:`
  - After (both findings): `Epitel mukosa relatif utuh, didapatkan gambaran corkscrew pada gastric pit dan deplesi musin focal dengan gambaran:`
- **Chronic inflammation, neutrophil infiltration and atrophy grades.**
  - Before: `(+)/ positive, mild`, `(+)/ positive, moderate`, `(+)/ positive, severe`
  - After: `(1+)/ mild`, `(2+)/ moderate`, `(3+)/ severe`
  - Negative stays `(-)/ negative`. Intestinal metaplasia and H. pylori are unchanged.
- **Dysplasia shows the grade without "positive".**
  - Before: `(+)/ positive, low grade`, `(+)/ positive, high grade`
  - After: `(+)/ low grade`, `(+)/ high grade`
  - Negative stays `(-)/ negative`.
- **Eosinophil line shows the count only.**
  - Before: `- Eosinophil infiltration: (+), count : 4/HPF`
  - After: `- Eosinophil infiltration: 4/HPF`
  - Average 0 stays `- Eosinophil infiltration: (-)/ negative`.

## 2026-12-29 (duodenum)

Revisions from the lecturer. Duodenum only; kolon, ileum and rektum are unchanged.

- **Villi sentence moved** to after the kelenjar (atrofi/distorsi/displasia) sentence. The Villi row in the form moved under Displasia.
  - Before: `…muskularis mukosa. Villi sebagian mendatar (blunting). Epitel mukosa relatif utuh. Kelenjar dengan atrofi dan distorsi, tanpa displasia. …`
  - After: `…muskularis mukosa. Epitel mukosa relatif utuh. Kelenjar dengan atrofi dan distorsi, tanpa displasia. Villi sebagian mendatar (blunting). …`
- **Kelenjar Brunner: new option "Tidak ditulis".** When chosen, no Brunner sentence is written.
- **Lamina propria: second "sebukan" removed.**
  - Before: `Lamina propria disebuk limfosit disertai sebukan sel plasma, histiosit dan eosinofil.`
  - After: `Lamina propria disebuk limfosit disertai sel plasma, histiosit dan eosinofil.`

## 2026-12-27

- **Gastric eosinophil line** now uses the most common wording in the 2026 coding file.
  - Before: `- Eosinophil infiltration: (+)/ positive, count: 4/HPF`
  - After: `- Eosinophil infiltration: (+), count : 4/HPF`
  - Average 0 stays `- Eosinophil infiltration: (-)/ negative`.
- **Export and import (.json).** Export downloads `mikros-ibd-YYYYMMDD-HHMM.json` with all form answers. Import replaces the form ("Successfully imported", with Batalkan) or leaves it unchanged ("Import failed"). Invalid values in a file are cleared.

## 2026-12-26

- **Esofagus / LES template.** Squamous mucosa form with findings from the coding file: balloon cells, hiperplasia sel basal, spongiosis, elongasi papil, vascular lake, stroma, intraepithelial eosinophils. Manual "Kesimpulan esofagus / LES".
- **Duodenum / bulbus template.** Usus form plus Villi and Kelenjar Brunner rows. Manual "Kesimpulan duodenum". Bulbus is set through Lokasi.
- **Gaster template.** Jenis mukosa and seven parameters (chronic inflammation, neutrophil, eosinophil, atrophy, dysplasia, intestinal metaplasia, H. pylori) in `(-)/ negative` / `(+)/ positive, grade` format. Manual "Kesimpulan gaster".
- Tipe mukosa and Lokasi grouped into GI atas / GI bawah. Panels and output boxes appear only for the organs in the case.
- Title changed to "Mikros-IBD". Tipe mukosa became a dropdown. Option columns made narrower.
- Look changed to an early-2000s intranet style: Tahoma 11px, navy header rows, aligned option columns, output on the right.
- No options are preselected. A second click clears a radio choice.
- **First version of the IBD tool** for kolon, ileum and rektum: one block per biopsy site (A, B, C…), microscopic description, eosinophil count (average of 3 fields, rounded), eosinophil summary by location, IBD criteria with a manual category, "Tidak didapatkan tanda ganas." option, autosave, reset with undo, copy buttons.
- Worker preview builds enabled for branches.
- First page: "Hello, world" on Cloudflare Workers, with a small `/api/hello` endpoint.
