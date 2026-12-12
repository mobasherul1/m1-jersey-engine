/* ===== SECTION MAP (v3.9.1) =====
 * Every logical section in this file is marked with a
 * "// ===== SECTION: <name> =====" comment at its start and a
 * "// ===== END SECTION: <name> =====" comment at its end, so a
 * fix can stay inside its own section. Sections:
 * 1. Header + version
 * 2. Languages + themes
 * 3. Manual layer mapping by role
 * 4. Size / AO ratio presets
 * 5. Asian / Custom Size Grading
 * 6. Bangla Composer (Unicode to Bijoy), offline
 * 7. Command Center filters
 * 8. Risk counts
 * 9. Download helper
 * 10. State + panel helpers
 * 11. Load Anyway dialog + Manual Review
 * 12. Disabled Parts Confirmation
 * 13. Host bridge + roster expansion
 * 14. Fabric estimate + mode suggestion
 * 15. Run ledger + Media Control rendering
 * 16. Active Panel auto-detect + Media Control from file
 * 17. Modals
 * 18. Completion diagnosis
 * 19. Size / AO Ratio Presets modal
 * 20. Asian / Custom Size Grading modal
 * 21. Media Control inputs + sample list
 * 22. List parsing (local only)
 * 23. Photo list reading (local OCR, beta)
 * 24. DPI + format memory + view prefs
 * 25. Init + event wiring
 * ===== END SECTION MAP ===== */

// ===== SECTION: Header + version =====
/* M1 Jersey Engine v3.10.147 — panel script.
 * Original, MIT, free for all, offline. Free forever: no print pool, no
 * licence, no machine lock, no monthly reset, no counter that can lock the
 * panel. Nothing in this file refuses a run because of a print count, a
 * date, or a licence — the run history only counts what already ran.
 * Design scales per player (v3.9.43): Half/Full is a design picker. Two
 * designs (half sleeve, full sleeve) are stored as hidden template layers;
 * START gives each player the matching design scaled to that player's size
 * (per-axis, from the detected master size — see the host). Size picks the
 * scale; the name, number and blood scale with the design.
 * Blood group prints bare ("A+") above name and number, front and back.
 * v3.6: Canvas + Max Fill engines, true mode-suggestion simulation,
 * smarter list reading (more formats, bulk lines, review step), English +
 * Bangla, 3 themes, size presets, folder name carries the true total.
 * v3.7: role layer mapping, five Size/AO ratio preset charts, Asian/custom
 * size grading, Bangla Composer (Unicode -> Bijoy, offline), Media Control
 * collar/neck/cuff/rib + gap that feeds packing, Command Center filters,
 * row editing + disabled rows + risk counts, Active Panel toggles, and a
 * completion diagnosis after every run. */
var csInterface = new CSInterface();
var PANEL_VERSION = "3.10.147";
// ===== END SECTION: Header + version =====
// ===== SECTION: Languages + themes =====
/* ---- languages + themes (v3.6, scoped and honest) ------------------------ */
/* Two languages, ~20 core panel labels — English and Bangla. This is not a
   25-language switcher and nothing here claims it is. Three themes, picked
   from a list (Dark Orange = the v3.5 look, Dark Blue, Light) — no colour
   slider. Both choices are remembered on this computer and applied on load. */
var I18N = {
  en: { start: "START ENGINE", classic: "CLASSIC ENGINE", nesting: "NESTING ENGINE", canvas: "CANVAS ENGINE", maxfill: "MAX FILL ENGINE",
    activePanel: "ACTIVE PANEL", mediaControl: "MEDIA CONTROL", manualMapping: "MANUAL LAYER MAPPING",
    playerList: "\u2795 Add player", csvCreator: "\u25a3 CSV Creator", saveFolder: "\ud83d\udcc1 Save Folder",
    bloodGroup: "Blood group \u2014 print above name & number", classicView: "Classic view (Name / Number / Size / Sleeve / Blood)",
    kidsNesting: "Kids Nesting", shortPant: "Short Pant", trouser: "Trouser",
    useDesigns: "Single set only", readHalf: "Read Half - S.", readFull: "Read Full - S.",
    reuseArtboard: "Reuse my artboard as first sheet",
    help: "Help", about: "About", contact: "Contact", language: "Language", theme: "Theme", uicolor: "UI Colour",
    suggestTitle: "Mode suggestion \u2014 simulated on this list:",
    thEngine: "Engine", thYards: "Yards", thSheets: "Sheets", thRows: "Rows", thWaste: "Waste",
    useSuggested: "Use suggested engine",
    useChosen: "Use chosen layout",
    pvTitle: "Layout preview", pvBest: "BEST",
    pvNoPreview: "No preview — the pack was too large to map.",
    pvPartial: "Preview shows sheet 1 only — {n} pieces is too many to map all at once. Yards and sheets are for the full order.",
    pvChosen: "Chosen — ",
    pvFront: "Front", pvBack: "Back", pvSleeve: "Sleeve", pvPant: "Pant / Trouser",
    pvLegend: "Dark = sheet · Grey = unused cap",
    pvSheets: "sheets", pvUsedCut: "% used of the cut length",
    pvNote: "Layout map, not the design — the rectangles show piece footprints, not your artwork.",
    pvSheetOf: "sheet {a} of {b}",
    suggestedLength: "Suggested length:", useLength: "Use",
    fabricFailed: "Fabric estimate failed",
    fabricFailedNoYards: "Fabric estimate failed: the simulation answer was missing a yard figure.",
    fabricFailedNotAll: "Fabric estimate failed — the host did not answer for every engine.",
    fabricNeedsDesign: "Fabric estimate needs the {m} design first — read it with the matching Read button above.",
    fabricUnavailable: "Fabric estimate unavailable: ",
    fabricSimulating: "Simulating all four engines…" },
  bn: { start: "\u0987\u099e\u09cd\u099c\u09bf\u09a8 \u09b6\u09c1\u09b0\u09c1 \u0995\u09b0\u09c1\u09a8", classic: "\u0995\u09cd\u09b2\u09be\u09b8\u09bf\u0995 \u0987\u099e\u09cd\u099c\u09bf\u09a8", nesting: "\u09a8\u09c7\u09b8\u09cd\u099f\u09bf\u0982 \u0987\u099e\u09cd\u099c\u09bf\u09a8", canvas: "\u0995\u09cd\u09af\u09be\u09a8\u09ad\u09be\u09b8 \u0987\u099e\u09cd\u099c\u09bf\u09a8", maxfill: "\u09ae\u09cd\u09af\u09be\u0995\u09cd\u09b8 \u09ab\u09bf\u09b2 \u0987\u099e\u09cd\u099c\u09bf\u09a8",
    activePanel: "\u09b8\u0995\u09cd\u09b0\u09bf\u09df \u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2", mediaControl: "\u09ae\u09bf\u09a1\u09bf\u09df\u09be \u0995\u09a8\u09cd\u099f\u09cd\u09b0\u09cb\u09b2", manualMapping: "\u09ae\u09cd\u09af\u09be\u09a8\u09c1\u09df\u09be\u09b2 \u09b2\u09c7\u09df\u09be\u09b0 \u09ae\u09cd\u09af\u09be\u09aa\u09bf\u0982",
    playerList: "\u2795 \u0996\u09c7\u09b2\u09cb\u09df\u09be\u09dc \u09af\u09cb\u0997 \u0995\u09cb\u09b0\u09c1\u09a8", csvCreator: "\u25a3 CSV \u09a4\u09c8\u09b0\u09bf \u0995\u09b0\u09c1\u09a8", saveFolder: "\ud83d\udcc1 \u09ab\u09cb\u09b2\u09cd\u09a1\u09be\u09b0 \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3",
    bloodGroup: "\u09b0\u0995\u09cd\u09a4\u09c7\u09b0 \u0997\u09cd\u09b0\u09c1\u09aa \u2014 \u09a8\u09be\u09ae \u0993 \u09a8\u09ae\u09cd\u09ac\u09b0\u09c7\u09b0 \u0989\u09aa\u09b0\u09c7 \u099b\u09be\u09aa\u09c1\u09a8", classicView: "\u0995\u09cd\u09b2\u09be\u09b8\u09bf\u0995 \u09ad\u09bf\u0989 (\u09a8\u09be\u09ae / \u09a8\u09ae\u09cd\u09ac\u09b0 / \u09b8\u09be\u0987\u099c / \u09b8\u09cd\u09b2\u09bf\u09ad / \u09b0\u0995\u09cd\u09a4)",
    kidsNesting: "\u09b6\u09bf\u09b6\u09c1\u09a6\u09c7\u09b0 \u09a8\u09c7\u09b8\u09cd\u099f\u09bf\u0982", shortPant: "\u09b6\u09b0\u09cd\u099f \u09aa\u09cd\u09af\u09be\u09a8\u09cd\u099f", trouser: "\u099f\u09cd\u09b0\u09be\u0989\u099c\u09be\u09b0",
    useDesigns: "\u09b6\u09c1\u09a7\u09c1 \u098f\u0995\u099f\u09bf \u09b8\u09c7\u099f", readHalf: "Read Half - S.", readFull: "Read Full - S.",
    reuseArtboard: "\u0986\u09ae\u09be\u09b0 \u0986\u09b0\u09cd\u099f\u09ac\u09cb\u09b0\u09cd\u09a1 \u09aa\u09cd\u09b0\u09a5\u09ae \u09b6\u09bf\u099f \u09b9\u09bf\u09b8\u09c7\u09ac\u09c7 \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 \u0995\u09b0\u09c1\u09a8",
    help: "\u09b8\u09be\u09b9\u09be\u09af\u09cd\u09af", about: "\u09b8\u09ae\u09cd\u09aa\u09b0\u09cd\u0995\u09c7", contact: "\u09af\u09cb\u0997\u09be\u09af\u09cb\u0997", language: "\u09ad\u09be\u09b7\u09be", theme: "\u09a5\u09bf\u09ae", uicolor: "\u0987\u09c1\u0986\u0987 \u09b0\u0982",
    suggestTitle: "\u09ae\u09cb\u09a1 \u09aa\u09b0\u09be\u09ae\u09b0\u09cd\u09b6 \u2014 \u098f\u0987 \u09a4\u09be\u09b2\u09bf\u0995\u09be\u09df \u09b8\u09bf\u09ae\u09c1\u09b2\u09c7\u09b6\u09a8:",
    suggestNoteSmall: "(মোডের পার্থক্য সামান্য)",
    thEngine: "\u0987\u099e\u09cd\u099c\u09bf\u09a8", thYards: "\u0997\u099c", thSheets: "\u09b6\u09bf\u099f", thRows: "\u09b8\u09be\u09b0\u09bf", thWaste: "\u0985\u09aa\u099a\u09df",
    useSuggested: "\u09aa\u09b0\u09be\u09ae\u09b0\u09cd\u09b6\u0995\u09c3\u09a4 \u0987\u099e\u09cd\u099c\u09bf\u09a8 \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 \u0995\u09b0\u09c1\u09a8",
    useChosen: "\u09ac\u09be\u099b\u09be\u0987 \u0995\u09b0\u09be \u09b2\u09c7\u0986\u0989\u099f \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 \u0995\u09b0\u09c1\u09a8",
    pvTitle: "লেআউট প্রিভিউ", pvBest: "সেরা",
    pvNoPreview: "প্রিভিউ নেই — প্যাকটি ম্যাপ করার জন্য অনেক বড়।",
    pvPartial: "শুধু ১ নম্বর শিট দেখানো হচ্ছে — {n}টি পিস একসাথে ম্যাপ করার জন্য অনেক বেশি। গজ ও শিট পুরো অর্ডারের জন্য।",
    pvChosen: "নির্বাচিত — ",
    pvFront: "সামনে", pvBack: "পেছনে", pvSleeve: "হাতা", pvPant: "প্যান্ট / ট্রাউজার",
    pvLegend: "গাঢ় = শিট · হালকা = অব্যবহৃত অংশ",
    pvSheets: "শিট", pvUsedCut: "% কাটা দৈর্ঘ্যের ব্যবহৃত",
    pvNote: "এটি লেআউট ম্যাপ, ডিজাইন নয় — আয়তক্ষেত্রগুলো পিসের আকার দেখায়, আপনার ডিজাইন নয়।",
    pvSheetOf: "{a} নম্বর শিট / মোট {b}টি",
    suggestedLength: "প্রস্তাবিত দৈর্ঘ্য:", useLength: "ব্যবহার করুন",
    fabricFailed: "ফ্যাব্রিকের হিসাব ব্যর্থ হয়েছে",
    fabricFailedNoYards: "ফ্যাব্রিকের হিসাব ব্যর্থ হয়েছে: সিমুলেশনের উত্তরে গজের সংখ্যা ছিল না।",
    fabricFailedNotAll: "ফ্যাব্রিকের হিসাব ব্যর্থ হয়েছে — হোস্ট সব ইঞ্জিনের উত্তর দেয়নি।",
    fabricNeedsDesign: "ফ্যাব্রিকের হিসাবের জন্য প্রথমে {m} ডিজাইন দরকার — উপরের মিলে যাওয়া Read বোতাম দিয়ে পড়ুন।",
    fabricUnavailable: "ফ্যাব্রিকের হিসাব পাওয়া যাচ্ছে না: ",
    fabricSimulating: "চারটি ইঞ্জিন সিমুলেশন চলছে…" }
};
var lang = loadStored("m1jersey_lang", "en");
if (!I18N[lang]) lang = "en";
var theme = loadStored("m1jersey_theme", "blue");
if (["orange", "blue", "light"].indexOf(theme) < 0) theme = "blue";
/* v3.10.92 (UI Colour picker, Md. 2026-12-01, from M0's v3.9.24 code):
   a custom accent colour, picked as the 4th theme option — it sits ON
   TOP of the current theme (blue/orange/light stay the base theme) and
   only overrides the accent. Stored as "m1jersey_uicolor"; null means
   no override (the theme's own accent shows). THEME_BRAND pins the
   three theme defaults so the picker can show the theme's accent when
   no custom colour is set — the values must match style.css. */
var THEME_BRAND = { blue: "#4da3ff", orange: "#ff9d00", light: "#e07f00" };
function validUiColor(v) {
  return (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v)) ? v.toLowerCase() : null;
}
var uiColor = validUiColor(loadStored("m1jersey_uicolor", null));
function applyLanguage() {
  var dict = I18N[lang] || I18N.en;
  document.querySelectorAll("[data-i18n]").forEach(function (node) {
    var key = node.getAttribute("data-i18n");
    if (dict[key] != null) node.textContent = dict[key];
  });
  /* v3.10.73 (P1-I18N): the theme key has no visible label anywhere —
     the theme dots live in the header, not the dropdown — so it is
     applied as the theme-switch group's aria-label; and the suggestion
     table's aria-label is refreshed from the dict (its headers come
     through the generic [data-i18n] pass above, but an aria-label does
     not). Never re-render the suggestion here: renderSuggestion clears
     previewChoice and the hand arrangement. */
  var ts = document.querySelector(".theme-switch");
  if (ts && dict.theme != null) ts.setAttribute("aria-label", dict.theme);
  /* v3.10.92 (UI Colour picker): the picker has no text content, so its
     label rides on title + aria-label, like the theme-switch group's
     aria-label above. */
  var picker = document.getElementById("uiColorPicker");
  if (picker && dict.uicolor != null) { picker.setAttribute("title", dict.uicolor); picker.setAttribute("aria-label", dict.uicolor); }
  document.querySelectorAll(".suggest-table").forEach(function (t) {
    if (dict.suggestTitle != null) t.setAttribute("aria-label", dict.suggestTitle);
  });
  /* v3.10.110 (DC-P3-14, deep check): the language buttons carry aria-pressed like the theme dots, but nothing ever synced them — after a switch (or a reload in Bangla mode) the English button still claimed pressed. Sync here, like applyTheme does for the theme dots: applyLanguage runs on load and on every switch. */
  document.querySelectorAll("#settingsMenu [data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
  });
  /* v3.10.109 (DC-P3-12, deep check): the generic [data-i18n] pass above overwrites #btnUseSuggested with the bare dict value, losing the "(ENGINE)" suffix and flipping a "Use chosen layout" label back to "Use suggested engine" — re-run the label writer, which recomposes "<dict> (ENGINE)" from the live simulation + pick. This is not a re-render: renderSuggestion clears previewChoice and the hand arrangement; previewUseBtnLabel only rewrites the button. */
  previewUseBtnLabel();
  /* v3.10.110 (DC-P3-13, deep check): the rendered suggestion list keeps its English head and cells until the next simulation unless it is refreshed here — a re-render is forbidden (it clears previewChoice and the hand arrangement), so refreshSuggestionI18n rewrites only the head text and the cell labels in place. */
  refreshSuggestionI18n();
  /* v3.8.5 (P-L5): selLang/selTheme were removed in v3.8.4 — the
     Language/Theme controls live in the Settings dropdown now. */
}
/* v3.10.92 (UI Colour picker): M0's luminance rule (v3.9.24) — a light
   accent gets dark text, a dark accent gets white text. The dark ink is
   the tree's own blue-theme --brand-ink (#06182e). */
function uiColorFg(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return "#06182e";
  /* v3.10.109 (DC-P3-11, deep check): a theme's own accent yields the theme's own ink — the luminance rule alone flips the blue theme's #4da3ff to white text (147.7, just under the 150 cut) while the blue theme itself uses dark ink #06182e on that colour (~2.6:1 white-on-blue vs ~6.9:1 dark-on-blue). */
  var th = m[1].toLowerCase();
  if (th === "4da3ff") return "#06182e"; /* blue theme's own accent + ink */
  if (th === "ff9d00") return "#1a1200"; /* orange theme's own accent + ink */
  if (th === "e07f00") return "#ffffff"; /* light theme's own accent + ink */
  var v = parseInt(m[1], 16), r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#06182e" : "#ffffff";
}
function applyTheme() {
  /* v3.9.46 (UI rebuild): themes live on body[data-theme] (the mockup's
     variable system) — the old body.theme-* classes are gone. The header
     icon switcher is the only theme control; applyTheme also syncs its
     pressed states so a stored theme shows correctly on load. */
  document.body.setAttribute("data-theme", theme);
  document.querySelectorAll("[data-theme-set]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-theme-set") === theme ? "true" : "false");
  });
  /* v3.10.92 (UI Colour picker): the custom accent rides on top of the
     theme — set as an inline --brand (+ --brand-ink by luminance), so it
     beats the theme defaults in the stylesheet; --accent follows through
     its var(--brand) alias (v3.10.53). No custom colour: remove the
     inline overrides so the theme's own accent shows again. The picker
     itself shows the custom colour when set, else the theme's accent. */
  var picker = document.getElementById("uiColorPicker");
  if (uiColor) {
    document.body.style.setProperty("--brand", uiColor);
    document.body.style.setProperty("--brand-ink", uiColorFg(uiColor));
    if (picker) { picker.value = uiColor; picker.setAttribute("aria-pressed", "true"); }
  } else {
    document.body.style.removeProperty("--brand");
    document.body.style.removeProperty("--brand-ink");
    if (picker) { picker.value = THEME_BRAND[theme] || "#4da3ff"; picker.setAttribute("aria-pressed", "false"); }
  }
}
/* v3.9.46: the one shared setTheme — header icon buttons call this. */
function setTheme(name) {
  if (["orange", "blue", "light"].indexOf(name) < 0) name = "blue";
  theme = name; store("m1jersey_theme", theme); applyTheme();
}
/* Size presets (v3.6, estimates — edit them in Settings if your cutting
   table differs): Short Pant and Trouser lengths by size, used by the
   Settings presets. Kids lengths are worked out from the adult ones. */
/* v3.10.128 (third re-pass P3-10): the presets contradicted the
   panel's own chart (readOptions().pantTr: Pant H flat 12 adults;
   TR H S 30 / M 42 / L 43 / XL 44) — the Run Settings modal offered
   the stale numbers, and the no-ratio-row fallback cut against them.
   Aligned to the chart; the v124 derivation is untouched. */
var PANT_PRESETS = { S: 12, M: 12, L: 12, XL: 12 };
var TROUSER_PRESETS = { S: 30, M: 42, L: 43, XL: 44 };
// ===== END SECTION: Languages + themes =====
// ===== SECTION: Manual layer mapping by role =====
/* ---- v3.7: manual layer mapping by role --------------------------------- */
/* The guide's role buttons. Each role renames the selected Illustrator
   object to the role's exact M1 layer name — M1 names only. */
var M1_ROLES = [
  { key: "FRONT", label: "FRONT" }, { key: "BACK", label: "BACK" },
  { key: "SLEEVE_L_HALF", label: "SLEEVE L HALF" }, { key: "SLEEVE_R_HALF", label: "SLEEVE R HALF" },
  { key: "SLEEVE_L_FULL", label: "SLEEVE L FULL" }, { key: "SLEEVE_R_FULL", label: "SLEEVE R FULL" },
  { key: "COLOR_SOURCE", label: "COLOR SOURCE" }, { key: "NECK_RIB", label: "NECK RIB" },
  { key: "CUFF_RIB", label: "CUFF RIB" }, { key: "SLEEVE_RIB", label: "SLEEVE RIB" },
  { key: "SHORT_PANT", label: "SHORT PANT" }, { key: "TROUSER", label: "TROUSER" }
];

/* v3.8 (H3): ONE canonical size list, used by SIZES, presets, grading,
   filters, bulk lines and every ratio regex. Real human body sizes are
   written with Xs, not digits: 2XL = XXL, 3XL = XXXL, 4XL = XXXXL
   (5XL and 6XL are the written forms brands use for XXXXXL/XXXXXXL —
   see BODY_SIZES_IN below). The digit forms are ALIASES only — they are
   accepted when typed or pasted and normalised by normSize(), but they
   are NOT separate sizes and do not appear in the list. 13Y/14Y and
   5XL/6XL garment widths are estimates — check them against the
   cutting table. */
var CANONICAL_SIZES = ["1Y", "2Y", "3Y", "4Y", "5Y", "6Y", "7Y", "8Y", "9Y", "10Y", "11Y", "12Y", "13Y", "14Y",
  "XS", "S", "M", "L", "XL", "XXL", "XXXL", "XXXXL", "5XL", "6XL"];
var SIZES = CANONICAL_SIZES.slice();
/* One size regex for every parser, built from the canonical list plus the
   digit aliases, so the parsers can never drift apart again. Longest
   alternatives first (XXXXXXL before XXXXL before XXXL before XXL). */
var SIZE_RE_SRC = "(?:1[0-4]Y|[1-9]Y|XXXXXXL|XXXXXL|XXXXL|XXXL|XXL|2XL|3XL|4XL|5XL|6XL|1XL|1X|2X|3X|4X|5X|XS|S|M|L|XL)";
/* Size aliases (2026-11-20, standard body-size naming): 2XL = XXL,
   3XL = XXXL, 4XL = XXXXL, XXXXXL = 5XL, XXXXXXL = 6XL. The parser
   normalises every alias to its canonical name, so a pasted "3XL" list
   previews as XXXL, like the tutorial video normalises 2XL to XXL.
   v3.9.39 (from Md.'s JerseyAutomator v1.0 normSize, logic.js — its
   /^(\d)XL?$/ rule): 1XL/1X = XL, 2X = XXL, 3X = XXXL, 4X = XXXXL,
   5X = 5XL (the Automator's 5X -> XXXXXL is M1's canonical 5XL, so no
   remap is needed for "5XL" itself, which is already canonical here).
   6X is NOT an alias — the Automator returns null for it too. */
/* v3.10.108 (DC-P3-5, deep check): trim the size key — a stored preset
   line " M:..." (leading space, e.g. from a copy-paste) used to normalise
   to "M " and drop the row silently, because no size list contains "M ".
   The trim lives here so every caller (stored presets, preset text,
   ratio text, roster sizes) sees the same key. */
function normSize(s) { s = (s || "").trim().toUpperCase();
  if (s === "2XL") return "XXL"; if (s === "3XL") return "XXXL";
  if (s === "4XL") return "XXXXL"; if (s === "XXXXXL") return "5XL";
  if (s === "XXXXXXL") return "6XL";
  if (s === "1XL" || s === "1X") return "XL"; if (s === "2X") return "XXL";
  if (s === "3X") return "XXXL"; if (s === "4X") return "XXXXL";
  if (s === "5X") return "5XL"; return s; }
/* v3.10.145 (roster size short labels): the roster Size select shows
   the short form -- XXL reads 2XL, XXXL reads 3XL, XXXXL reads 4XL --
   while the option VALUE stays the canonical size, so the roster,
   the host size ratios and the CSV all keep working on XXL/XXXL/
   XXXXL exactly as before. XS/S/M/L/XL/5XL/6XL (and the kids sizes)
   already read short, so they are unchanged. */
function shortSizeLabel(sz) {
  if (sz === "XXL") return "2XL";
  if (sz === "XXXL") return "3XL";
  if (sz === "XXXXL") return "4XL";
  return sz;
}
/* v3.8.14 (H6): sleeve codes — "hf"/"h" = Half, "f" = Full (Claude's build
   prompt uses hf/f, and the scan found "f" silently became Half); "Half
   Sleeve"/"Full Sleeve" too. Returns null for an unknown word so the caller
   keeps it as typed and the "unusual sleeve" risk can still flag it (v3.8 M9).
   v3.9.39 (from Md.'s JerseyAutomator v1.0 normSleeve, logic.js — it strips
   spaces, dashes, dots and underscores, then matches): "hh"/"hs" = Half,
   "fh"/"fs" = Full, "halfhand"/"halfsleeve" = Half, "fullhand"/"fullsleeve"
   = Full, in any separator spelling ("half-hand", "half_sleeve"). The
   compact form is checked AFTER the existing space forms, so every input
   that parsed before parses exactly as before. */
function normSleeve(s) {
  var t = String(s == null ? "" : s).trim().toLowerCase().replace(/[\s-]+/g, " ");
  if (t === "hf" || t === "h" || t === "half" || t === "half sleeve") return "Half";
  if (t === "f" || t === "full" || t === "full sleeve") return "Full";
  var c = String(s == null ? "" : s).toLowerCase().replace(/[\s\-_.]/g, "");
  if (c === "hh" || c === "hs" || c === "halfhand" || c === "halfsleeve") return "Half";
  if (c === "fh" || c === "fs" || c === "fullhand" || c === "fullsleeve") return "Full";
  return null; }
/* v3.10.82 (P1-LowerPreset, section audit): lowercase sizes parse in preset text — the roster parsers already accept lowercase via normSize (v3.10.47 fixed the host side), but this regex had no case-insensitive flag, so "xl:..." was an "Unrecognised line" and the row was dropped (reported and kept verbatim, hence P3). Both callers (presetTextToRows, parseRatios) already normalise with normSize(m[1]), so the captured lowercase size canonicalises; the ratio-parsing ripple goes the same direction. */
function sizeRe() { return new RegExp("^(" + SIZE_RE_SRC + ")\\s*:\\s*(.+)$", "i"); }
/* v3.10.83 (P1-ParseFloat, section audit): parseFloat silently accepts
   garbage numbers in preset text — "22.2abc" parses as 22.2 with zero
   errors, and the row then expands to the built-in Full/TR values, so
   the typo is doubly hidden. A token must match the full number grammar
   (optional sign, digits with an optional fraction or a leading-dot
   fraction, optional exponent), else NaN — both callers already turn a
   NaN pair into a null segment and error the row. parseFloat accepted
   exponents ("1e2" -> 100) and surrounding spaces, so both still work. */
function strictFloat(v) {
  var t = String(v == null ? "" : v).trim();
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return NaN;
  return parseFloat(t);
}
// ===== END SECTION: Manual layer mapping by role =====
// ===== SECTION: Size / AO ratio presets =====
/* ---- v3.7: Size / AO ratio presets -------------------------------------- */
/* v3.8 (C1): THE 6-SEGMENT CONTRACT. Every preset/graded row is six
   pairs in inches, in this order, in the panel AND in the host:
     [Body, Half, Full, Back, Pant, Trouser]
   Segment 4 is the BACK pair — the v3.7 5-segment rows had Full in that
   slot, so the host read Full as Back and destroyed every kids' back
   (1Y back 12.9 in became 10.6 in). The old 5-segment format is now
   rejected with a clear error, not silently reinterpreted.
   A 3-segment row [front, sleeve, back] is still accepted and is expanded
   to 6 segments (Full = Half x 2, Pant/TR from pantTrFor below).
   The base rows come from the v3.6 ratio tables and the transcribed
   'Asian 1Y-6XL - Without Cuff' table (8Y-14Y verbatim since v3.9.11;
   the 8Y back 19.4 the plausibility warning flags used to live on only in
   the Size Ratios box defaults in index.html — v3.9.69 fixed the defaults
   too, so the warning now fires only if a bad value is re-introduced) and the
   adult body table in the host (M1_SIZES_IN). v3.9.6: kids 1Y-7Y no
   longer derive Full from Half — they carry the original's independent
   Full H as a 7th value (1Y 12.9, 2Y 13.5, 3Y 14.2, 4Y 14.8, 5Y 15.4,
   6Y 16.1, 7Y 16.7), the 5Y outlier row is corrected (Half 11 x 6.4,
   Full 11 x 15.4), and kids Back H is the Body H (1Y 14 … 7Y 20), like
   the adults — the v3.6 Back H equalled the original's Full H
   row-for-row, a sleeve length in a body column, and the original has
   no Back column because Body = Front/Back. v3.9.11: 8Y-14Y now carry
   the original's rows verbatim (Body, Half, Full) — Full H (8Y 19.4 …
   14Y 21.9) and Full W (8Y 12.4, 12Y 12.2, 14Y 15.6) as 7th/8th
   values, quirks included — and Back is Body for them too (Back H
   21 … 27), like 1Y-7Y and the adults. A 3-segment row still expands
   with Full = Half x 2. v3.9.8: adults S-6XL no longer derive
   sleeve lengths either — they carry the original's independent Half H
   (S 10.2 … 6XL 14.4) and Full H (S 24.7 … 6XL 35) as 3rd/4th values in
   PRESET_BASE_ADULT, like the kids' 7th value (v3.9.6). v3.9.12: XS
   now carries the original's row verbatim too — Body 18.2 x 27.5,
   Half 16.7 x 9.6, Full 16.7 x 23.4 as 3rd/4th/6th values, like
   S-6XL — so the old capped derivation (Half H 10, Full H 20,
   Half W 9.0) is gone for every adult row. The 5Y sleeve 4.11 the warning
   flags used to live on in the Size Ratios box defaults in index.html —
   v3.9.69 fixed the defaults (5Y sleeve is now 11 x 6.4, 8Y back is Body
   13.5 x 21) and added the missing adult rows there, so both boxes now
   carry the same 24 corrected rows. ALL preset values are estimates
   — check them against your cutting table before you cut. */
var PRESET_SIZE_ORDER = CANONICAL_SIZES.slice();
/* v3.8 (M7): the ONE Pant/Trouser derivation. Kids Pant H 8 in, TR H 14 in;
   adults Pant H 12 in, TR H 30 in; Pant W = body W x 0.9, TR W = body W.
   Every code path that invents Pant/TR (presetBaseRow, the 3-to-6
   expansion) uses this, so the same chart can never round-trip to
   different Pant/TR numbers. v3.9.9: the adult preset branch overrides
   only the TR H for M-6XL with the original's 5th value (M 42 … 6XL 48);
   the derivation itself is unchanged. All estimates — check the cutting table. */
function pantTrFor(size, bodyW) {
  /* v3.10.105 (DC-P2-10, deep check): the kid test used to read the raw
     size, so a lowercase kids size ("1y") failed /Y$/ and expanded with
     the adult Pant/TR (Pant H 12, TR H 30) instead of the kids values
     (Pant H 8, TR H 14). Test the canonical size, like the host's
     dimsFor does. */
  var kid = /Y$/.test(normSize(size));
  return [[Math.round(bodyW * 0.9 * 10) / 10, kid ? 8 : 12], [bodyW, kid ? 14 : 30]];
}
var PRESET_BASE_KIDS = { // [bodyW, bodyH, sleeveW, sleeveH, backW, backH, fullH?, fullW?] from the v3.6 Size Ratios table — 1Y-7Y carry the original's independent Full H as a 7th value (v3.9.6); 8Y-14Y carry the original's independent Full H as a 7th value AND Full W as an 8th value (v3.9.11 — the original's Full W != Half W for 8Y/12Y/14Y, so one sleeveW cannot hold both). Kids Back H = Body H for 1Y-7Y (v3.9.6) and for 8Y-14Y (v3.9.11 — the v3.6 Back H equalled the original's Full H row-for-row, a sleeve length in a body column). v3.9.69 (P1 size tables, deep audit C-B3/d1): Kids Back W = Body W for 1Y-7Y too (1Y 10, 5Y 12, 7Y 13) — the 5th value used to be the sleeveW (1Y 9.2, 5Y 11, 7Y 11.9), the same column-shift error, and the kids branch now returns [k[0], k[1]] as the back.
  "1Y": [10, 14, 9.2, 5.3, 10, 14, 12.9], "2Y": [10.5, 15, 9.6, 5.6, 10.5, 15, 13.5],
  "3Y": [11, 16, 10.1, 5.8, 11, 16, 14.2], "4Y": [11.5, 17, 10.5, 6.1, 11.5, 17, 14.8],
  "5Y": [12, 18, 11, 6.4, 12, 18, 15.4], "6Y": [12.5, 19, 11.4, 6.6, 12.5, 19, 16.1],
  "7Y": [13, 20, 11.9, 6.9, 13, 20, 16.7], "8Y": [13.5, 21, 11.4, 6.2, 13.5, 21, 19.4, 12.4],
  "9Y": [14, 22, 12.8, 7.4, 14, 22, 18, 12.8], "10Y": [14.5, 23, 13.3, 7.7, 14.5, 23, 18.7, 13.3],
  "11Y": [15, 24, 13.7, 7.9, 15, 24, 19.3, 13.7], "12Y": [15.5, 25, 13.2, 8.2, 15.5, 25, 20, 12.2],
  /* v3.9.11: 13Y/14Y are the original's values now (13Y 16 x 26, Half 14.7 x 8.5, Full 14.7 x 22.6; 14Y 17 x 27, Half 13.6 x 9, Full 15.6 x 21.9) — the "estimates" label is gone, like the 5XL/6XL TR H provenance correction in v3.9.9. */
  "13Y": [16, 26, 14.7, 8.5, 16, 26, 22.6, 14.7], "14Y": [17, 27, 13.6, 9, 17, 27, 21.9, 15.6]
};
/* Standard men's BODY measurements, inches [chest, waist] — reference
   only, from the standard size charts (Tommy Hilfiger, New Look, Levi's,
   theweeds.online XXXL chart, 2026-11-20). These are BODY sizes, not
   garment sizes: the garment front width below is the cutting-table
   number and is NOT derived from these. XXXL body chest 50–52 in
   (half 25–26) vs M1's XXXL front width 24 in — on the tight side;
   check the big-size garment widths against the cutting table.
   5XL/6XL are the written forms for XXXXXL/XXXXXXL. XXS (chest 30–32)
   exists in the standard charts but M1 does not carry it — the kids
   sizes cover the small end. */
var BODY_SIZES_IN = { "XS": [32, 26], "S": [35, 28], "M": [38, 31], "L": [41, 34],
  "XL": [44, 37], "XXL": [47, 40], "XXXL": [50, 43], "XXXXL": [53, 46],
  "5XL": [56, 49], "6XL": [59, 52] };
/* Garment front [width, length] in inches. XXXL/XXXXL are the canonical
   names for the old 3XL/4XL rows — only the names were wrong (v3.8.9).
   v3.9.7: S-6XL now carry the original's Body W/H (Body W +0.2 every row;
   Body H grows 28.5 -> 36 where M1 was flat 28-32). v3.9.12: XS now
   carries the original's Body W/H too (18.2 x 27.5). Derived values move
   with Body W because they are computed from it at chart-build time, not
   stored: Half W / Full W are stored verbatim (XS 16.7, S 17.6 … 6XL 24.9),
   Pant W = bodyW x 0.9 (+0.18), TR W = bodyW (+0.2), Back = Body; the
   derivations themselves are unchanged — Pant/TR widths are never
   redefined. v3.9.8: Half H is no longer capped at 10 and Full H is no
   longer 2 x Half — S-6XL carry the original's independent sleeve lengths
   as 3rd/4th values below (Half H S 10.2 … 6XL 14.4; Full H S 24.7 … 6XL 35);
   XS now carries the original's sleeve lengths as 3rd/4th values too
   (Half H 9.6, Full H 23.4 — v3.9.12), so the old capped derivation
   (Half H = min(bodyH x 0.45, 10), Full H = 2 x Half = 20) applies to
   no stored row. Pant H 12 and TR H 30 are unchanged. v3.9.9: M-6XL carry the
   original's TR H as a 5th value below (M 42 … 6XL 48) — TR H is no
   longer the flat 30 for them; S has no 5th value (the original's S TR H
   is unknown) and keeps 30; XS carries null as its 5th value (it has
   sleeve values but no TR H value) and keeps 30 too. v3.9.9 provenance correction: 5XL/6XL
   TR H (47, 48) are the original's values, read directly from the
   transcribed 'Asian 1Y-6XL - Without Cuff' table — not estimates.
   v3.9.10: S-6XL carry the original's Half W / Full W as a 6th value
   below (S 17.6 … 6XL 24.9) — verbatim, NOT bodyW - 2 (M 18.5, not
   18.2) and NOT bodyW x 0.5 (M 18.5, not 10.1). Half W = Full W on
   every adult row, as in the original. S carries null as its 5th value
   (it has a sleeve W but no TR H value); XS now carries the original's
   Half W / Full W as a 6th value too (16.7 — v3.9.12), so the bodyW x 0.5
   fallback applies to no stored row. The check behind this version: the host uses
   the table value directly as the full sleeve-piece width (dimsFor:
   sleeve/fullSleeve are the ratio values in points, never halved), so
   the value feeds rectangle-mode layout AND the yard estimate — and a
   real XL sleeve piece in Md's Farhad file is 17.7 in wide, far closer
   to the original's 20.3 than to M1's old 11.1. */
var PRESET_BASE_ADULT = { "XS": [18.2, 27.5, 9.6, 23.4, null, 16.7], "S": [19.2, 28.5, 10.2, 24.7, null, 17.6], "M": [20.2, 29.5, 10.7, 26, 42, 18.5], "L": [21.2, 30.5, 11.2, 27.3, 43, 19.4], "XL": [22.2, 31, 11.8, 28.6, 44, 20.3],
  "XXL": [23.2, 31.5, 12.3, 29.9, 45, 21.2], "XXXL": [24.2, 33, 12.8, 31.1, 45, 22.2], "XXXXL": [25.2, 34, 13.3, 32.4, 46, 23.1], "5XL": [26.2, 35, 13.9, 33.7, 47, 24], "6XL": [27.2, 36, 14.4, 35, 48, 24.9] };
function presetBaseRow(size) {
  size = normSize(size); /* an old stored "3XL" row still finds its XXXL base */
  var k = PRESET_BASE_KIDS[size];
  if (k) {
    var pt = pantTrFor(size, k[0]);
    /* v3.9.6: 1Y-7Y carry the original's independent Full H as a 7th
       value — Full is NOT 2 x Half there. v3.9.11: 8Y-14Y carry the
       original's independent Full H as a 7th value AND Full W as an
       8th value — Full W != Half W for 8Y/12Y/14Y, so the old
       [k[2], fullH] Full pair cannot hold both widths. A row with
       no 8th value (1Y-7Y) still falls back to Full W = sleeveW, and
       a row with no 7th value still falls back to Full H = 2 x Half
       (no such kids row is left — every kids row now carries both). */
    var fullH = (k.length > 6 && typeof k[6] === "number")
      ? k[6] : Math.round(k[3] * 2 * 10) / 10;
    var fullW = (k.length > 7 && typeof k[7] === "number") ? k[7] : k[2];
    /* v3.9.69 (P1 size tables, deep audit C-B3/d1): Back is Body, full stop
       — [k[0], k[1]], not the stored 5th/6th values. The 1Y-7Y rows used to
       carry the sleeveW there (1Y back 9.2 vs body 10; 5Y 11 vs 12; 7Y 11.9
       vs 13), the same column-shift error v3.9.6 fixed for Back H. The
       stored 5th/6th values are now the body values too, so the row still
       reads [body, sleeve, back, fullH] — but the branch does not trust
       them: it reads the body straight from k[0]/k[1], like the adult
       branch already does ([a[0], a[1]]). */
    return [[k[0], k[1]], [k[2], k[3]], [fullW, fullH],
      [k[0], k[1]], pt[0], pt[1]];
  }
  var a = PRESET_BASE_ADULT[size];
  if (a) {
    /* v3.9.8: S-6XL carry the original's independent sleeve lengths as
       3rd/4th values — Half H (10.2 … 14.4) and Full H (24.7 … 35).
       Full is NOT 2 x Half there (S: 24.7, not 20.4), so the old
       capped derivation is gone for them. XS now carries 3rd/4th values
       too (Half H 9.6, Full H 23.4 — v3.9.12); the old derivation
       (Half H = min(bodyH x 0.45, 10 in), Full H = 2 x Half) survives
       only as the fallback for a row without them (no stored row is
       left without them). The kids branch above is untouched — kids keep their own
       sleeve values and independent Full H from v3.9.6. */
    var halfH = (a.length > 2 && typeof a[2] === "number") ? a[2] : Math.min(a[1] * 0.45, 10);
    var fullH = (a.length > 3 && typeof a[3] === "number") ? a[3] : Math.round(halfH * 2 * 10) / 10;
    /* v3.9.10: S-6XL carry the original's Half W / Full W as a 6th
       value (S 17.6 … 6XL 24.9) — the table value IS the full
       sleeve-piece width (the host uses it directly, never halved),
       so bodyW x 0.5 is gone for them. XS now carries a 6th value too
       (16.7 — v3.9.12); the bodyW x 0.5 fallback survives only for a row
       without one (no stored row is left without one). S carries null as
       its 5th value: it has a sleeve W but no TR H value, so the TR H
       fallback (30) still applies to it. The kids branch above is untouched — kids keep
       their own sleeve values (1Y-7Y already match the original). */
    var halfW = (a.length > 5 && typeof a[5] === "number") ? a[5] : Math.round(a[0] * 0.5 * 10) / 10;
    var ptA = pantTrFor(size, a[0]);
    /* v3.9.9: M-6XL carry the original's TR H as a 5th value (M 42 …
       6XL 48) — it replaces the flat 30 pantTrFor derives. S has no 5th
       value and XS carries null as its 5th value (the original leaves
       TR H empty for both) and both keep 30. pantTrFor itself is
       untouched: kids still get TR H 14. A user-typed 3-segment row
       used to expand with TR H 30 too (v3.9.6 left that expansion
       alone) — since v3.10.19 (P-B3-1) it takes the same override in
       presetTextToRows: adults take the stored Full H and M-6XL take
       the stored TR H, so a hand-typed row expands to the built-in
       values; S/XS still keep TR H 30 there, kids still expand with
       Full = 2 x Half and TR H 14. */
    if (a.length > 4 && typeof a[4] === "number") ptA[1] = [ptA[1][0], a[4]];
    return [[a[0], a[1]], [halfW, Math.round(halfH * 10) / 10], [halfW, fullH],
      [a[0], a[1]], ptA[0], ptA[1]];
  }
  return null;
}
function r1(v) { return Math.round(v * 100) / 100; }
function buildPresetChart(kind) {
  var rows = {};
  PRESET_SIZE_ORDER.forEach(function (size) {
    var r = presetBaseRow(size);
    if (!r) return;
    r = r.map(function (p) { return [p[0], p[1]]; }); /* 6 segments, v3.8 (C1) */
    if (kind === "Regular With Cuff") { r[1][1] = r1(r[1][1] + 0.5); r[2][1] = r1(r[2][1] + 1); }
    else if (kind === "Without Allowance") { r[0][0] = r1(r[0][0] - 0.5); r[0][1] = r1(r[0][1] - 0.5); r[1][0] = r1(r[1][0] - 0.5); r[2][0] = r1(r[2][0] - 0.5); }
    else if (kind === "Raglan Without Cuff") { r[0][0] = r1(r[0][0] - 0.5); r[1][0] = r1(r[1][0] + 1); r[1][1] = r1(r[1][1] + 1); r[2][0] = r1(r[2][0] + 1); r[2][1] = r1(r[2][1] + 2); }
    else if (kind === "Raglan With Cuff") { r[0][0] = r1(r[0][0] - 0.5); r[1][0] = r1(r[1][0] + 1); r[1][1] = r1(r[1][1] + 1.5); r[2][0] = r1(r[2][0] + 1); r[2][1] = r1(r[2][1] + 3); }
    /* v3.9.99: Back tracks Body — front and back are the same size in
       every body size (Md. 2026-11-26 16:37: the BACK block was bigger
       than the FRONT block for the same size). The variant offsets above
       move Body r[0] (and the sleeves) but never moved Back r[3], so
       under Raglan Without Cuff XXL was Front 22.7 x 31.5 vs Back
       23.2 x 31.5, and under Without Allowance the back was 0.5 in
       bigger both ways — and Apply to Box wrote the stale Back into the
       Size Ratios box, so the host drew the back bigger. This copy makes
       Back == Front by construction for every variant (a no-op for the
       Regular charts, which never move Body). Re-applying a chart after
       this fix corrects a box that still carries the stale Back pair,
       because Apply to Box replaces the whole box text. */
    r[3] = [r[0][0], r[0][1]];
    rows[size] = r;
  });
  return rows;
}
/* v3.9.14: "Generic Sizes" — a NEW sixth built-in preset from online
   generic/standard charts, NOT the original's Asian cut (Md. 2026-11-22:
   add the online-found sizes as a NEW preset, full chart, all 24 sizes).
   Base rows are [bodyW, bodyH, halfH, fullH, sleeveW] per size — bodyW,
   bodyH and halfH are the online generic values (flat chest, body length,
   short-sleeve length); fullH and sleeveW are the original's verbatim
   sleeve values since v3.9.69 (deep audit C-B4/C-B6/d4/d5). Full H USED to
   be round(Half H x 2.75, 1), the stated derivation from Alstyle's
   Longsleeve vs T-shirt sleeve columns (ratios 2.66-2.87, mean 2.76) —
   that derivation ran ~1-1.2 in short (XL 27.5 vs verbatim 28.6) and is
   gone. The centre-back-to-wrist lengths (~32-33 in for S) most online
   charts publish are a different measure and were NOT used — Full H is
   the sleeve-piece height the host draws (dimsFor: fullSleeve[1]), i.e.
   shoulder-seam-to-cuff. Half W / Full W USED to be round(bodyW x 0.5, 1),
   M1's existing fallback rule from presetBaseRow's adult branch — that
   rule is gone too: the sleeve piece is the full tube width, not half the
   body width (XL was 12 in, now 20.3). Back = Body; Pant/TR from
   pantTrFor, except adults M-6XL take the original's TR H (42-48) from
   PRESET_BASE_ADULT since v3.9.69 (C-B5/d5) — the flat 30 is gone there.
   No variant delta applies: Generic Sizes is a plain preset,
   not a Regular/Raglan variant. The five existing presets are untouched
   — byte-identical. ALL generic values are estimates — check them
   against your cutting table before you cut. */
var PRESET_BASE_GENERIC_KIDS = { // [bodyW, bodyH, halfH, fullH, halfW, fullW?] — body/halfH from the online generic charts (per-size sources in WORKLOG v3.9.14 notes); v3.9.69 (P1 size tables, deep audit C-B4/C-B6/d4/d5): Full H is now the original's verbatim full-sleeve length (1Y 12.9 … 14Y 21.9), NOT Half H x 2.75, and Half W / Full W are the original's verbatim sleeve-piece widths (1Y 9.2 … 14Y 13.6) as a 5th value — the sleeve piece is the full tube width, not bodyW x 0.5. 8Y-14Y carry Full W as a 6th value, like PRESET_BASE_KIDS (Full W != Half W for 8Y/12Y/14Y).
  "1Y": [11.5, 16, 4.5, 12.9, 9.2], "2Y": [12, 17, 4.75, 13.5, 9.6],
  "3Y": [12.5, 18, 5, 14.2, 10.1], "4Y": [13, 18.5, 5.25, 14.8, 10.5],
  "5Y": [13.5, 19, 5.5, 15.4, 11], "6Y": [14, 19.5, 5.5, 16.1, 11.4],
  "7Y": [14.5, 20, 5.75, 16.7, 11.9], "8Y": [15, 20.5, 6, 19.4, 11.4, 12.4],
  "9Y": [15.5, 21.5, 6.5, 18, 12.8, 12.8], "10Y": [16, 22, 6.5, 18.7, 13.3, 13.3],
  "11Y": [16.5, 22.5, 7, 19.3, 13.7, 13.7], "12Y": [17, 23, 7, 20, 13.2, 12.2],
  "13Y": [17.5, 24, 7.5, 22.6, 14.7, 14.7], "14Y": [18, 24.5, 7.5, 21.9, 13.6, 15.6]
};
var PRESET_BASE_GENERIC_ADULT = { // [bodyW, bodyH, halfH, fullH, sleeveW] — body/halfH from the Gildan 5000/64000 grade (+2 wide / +1 long per size); XS from the Nike/American Apparel/size-charts.com cluster; 6XL length 35.5 from the webstaurantstore grade sheet. v3.9.69 (P1 size tables, deep audit C-B4/C-B6/d4/d5): Full H is now the original's verbatim full-sleeve length (XS 23.4 … 6XL 35), NOT Half H x 2.75, and sleeveW is the original's verbatim sleeve-piece width (XS 16.7 … 6XL 24.9) as a 5th value — the sleeve piece is the full tube width, not bodyW x 0.5 (XL was 12 in, now 20.3).
  "XS": [17, 27, 8, 23.4, 16.7], "S": [18, 28, 8.5, 24.7, 17.6], "M": [20, 29, 9, 26, 18.5], "L": [22, 30, 9.5, 27.3, 19.4], "XL": [24, 31, 10, 28.6, 20.3],
  "XXL": [26, 32, 10.5, 29.9, 21.2], "XXXL": [28, 33, 11, 31.1, 22.2], "XXXXL": [30, 34, 11.5, 32.4, 23.1], "5XL": [32, 35, 12, 33.7, 24], "6XL": [34, 35.5, 12.5, 35, 24.9] };
function genericPresetBaseRow(size) {
  size = normSize(size);
  var g = PRESET_BASE_GENERIC_KIDS[size] || PRESET_BASE_GENERIC_ADULT[size];
  if (!g) return null;
  /* v3.9.69 (P1 size tables, deep audit C-B4/d4): Half W / Full W are the
     original's verbatim sleeve-piece widths, stored as a 5th value (kids
     8Y-14Y carry Full W as a 6th value, like PRESET_BASE_KIDS — Full W !=
     Half W for 8Y/12Y/14Y) — NOT bodyW x 0.5. The sleeve piece is the full
     tube width, ~17-18 in for XL, and the old rule made every Generic
     sleeve ~40% too narrow (XL 12 in vs 20.3). The x0.5 fallback survives
     only for a row without a stored width (no stored row is left without
     one). */
  var hw = (g.length > 4 && typeof g[4] === "number") ? g[4] : Math.round(g[0] * 0.5 * 10) / 10;
  var fw = (g.length > 5 && typeof g[5] === "number") ? g[5] : hw;
  var pt = pantTrFor(size, g[0]);
  /* v3.9.69 (P1 size tables, deep audit C-B5/d5): adults M-6XL carry the
     original's TR H (42-48) from PRESET_BASE_ADULT's 5th value, like the
     adult branch of presetBaseRow — the flat 30 pantTrFor derives is wrong
     there (XL trouser 24x30 vs 24x44). S/XS have no original TR H value and
     keep 30; kids keep 14. */
  var a = PRESET_BASE_ADULT[size];
  if (a && a.length > 4 && typeof a[4] === "number") pt[1] = [pt[1][0], a[4]];
  return [[g[0], g[1]], [hw, g[2]], [fw, g[3]], [g[0], g[1]], pt[0], pt[1]];
}
function buildGenericChart() {
  var rows = {};
  PRESET_SIZE_ORDER.forEach(function (size) {
    var r = genericPresetBaseRow(size);
    if (r) rows[size] = r;
  });
  return rows;
}
var SIZE_PRESETS_BUILTIN = {
  "Regular Without Cuff": buildPresetChart("Regular Without Cuff"),
  "Regular With Cuff": buildPresetChart("Regular With Cuff"),
  "Without Allowance": buildPresetChart("Without Allowance"),
  "Raglan Without Cuff": buildPresetChart("Raglan Without Cuff"),
  "Raglan With Cuff": buildPresetChart("Raglan With Cuff"),
  "Generic Sizes": buildGenericChart()
};
/* v3.10.55 (P3-B2): stored personal charts are validated + normalised
   on load. A 3-segment row expands through presetExpandRow3 (the same
   expansion hand-typed rows get); a 6-segment row of numeric pairs passes
   through; a row of any other shape is DROPPED and recorded in
   loadPersonalPresetErrors, never silently zero-filled — the old loadChart
   deep-copy carried a 3-segment row into the editor, where
   readPresetEditor seeded the missing segments with [0,0], so M:20,30-
   10,5-10,10 applied as M:20,30-10,5-10,10-0,0-0,0-0,0. The stored JSON
   is untouched — this returns normalised in-memory copies (a later Save
   re-saves them in the normalised form, which is semantically identical).
   Size keys are normalised (an old stored "3XL" row still finds its XXXL
   base). A chart that is not an object is skipped the same way. */
var loadPersonalPresetErrors = [];
function loadPersonalPresets() {
  loadPersonalPresetErrors = [];
  var v = loadStored("m1jersey_size_presets", {});
  if (!v || typeof v !== "object" || Array.isArray(v)) return {}; /* v3.8.5 (P-M9): wrong-type guard */
  var out = {};
  Object.keys(v).forEach(function (name) {
    var chart = v[name];
    if (!chart || typeof chart !== "object" || Array.isArray(chart)) { loadPersonalPresetErrors.push(name + ": not a chart — skipped"); return; }
    var rows = {};
    Object.keys(chart).forEach(function (rawSize) {
      var size = normSize(rawSize);
      var row = chart[rawSize];
      if (!Array.isArray(row)) { loadPersonalPresetErrors.push(name + " " + rawSize + ": not a row — skipped"); return; }
      if (row.length === 6) {
        var ok6 = row.every(function (p) { return Array.isArray(p) && p.length === 2 && typeof p[0] === "number" && typeof p[1] === "number" && !isNaN(p[0]) && !isNaN(p[1]); });
        if (ok6) { rows[size] = JSON.parse(JSON.stringify(row)); return; }
        loadPersonalPresetErrors.push(name + " " + rawSize + ": a segment is not two numbers — skipped"); return;
      }
      if (row.length === 3) {
        var expanded = presetExpandRow3(rawSize, row);
        if (expanded) { rows[size] = JSON.parse(JSON.stringify(expanded)); return; }
        loadPersonalPresetErrors.push(name + " " + rawSize + ": a segment is not two numbers — skipped"); return;
      }
      loadPersonalPresetErrors.push(name + " " + rawSize + ": " + row.length + " segments — use 3 or 6");
    });
    out[name] = rows;
  });
  return out;
}
function savePersonalPresets(p) { store("m1jersey_size_presets", p); }
function presetRowsToText(rows) {
  return PRESET_SIZE_ORDER.filter(function (s) { return rows[s]; }).map(function (size) {
    var r = rows[size];
    return size + ":" + r.map(function (pair) { return pair[0] + "," + pair[1]; }).join("-");
  }).join("\n");
}
/* v3.8 (M10): malformed lines are reported, never silently dropped.
   presetTextErrors holds the last parse's errors; presetTextDroppedLines
   holds the verbatim lines that could not be parsed (the merge step keeps
   them in the output so nothing is lost). */
var presetTextErrors = [];
var presetTextDroppedLines = [];
/* v3.10.55 (P3-B2): the ONE 3-segment -> 6-segment expansion, shared by
   presetTextToRows (hand-typed rows) and loadPersonalPresets (stored
   personal charts) — the editor path used to bypass it and zero-fill
   Back/Pant/TR instead. [front, sleeve, back] -> [front, sleeve,
   [fullW, fullH], back, pant, tr]: Full H is the stored verbatim adult
   value (PRESET_BASE_ADULT 4th, XL 28.6), the stored verbatim kids value
   (PRESET_BASE_KIDS 7th, 1Y 12.9), or 2 x Half for sizes without one;
   Full W is the stored verbatim kids value (PRESET_BASE_KIDS 8th, 8Y 12.4)
   or the Half W. TR H is the stored verbatim M-6XL value (5th, M 42) or
   the pantTrFor flat (adults 30, kids 14). Returns null unless the input
   is 3 pairs of finite numbers. */
function presetExpandRow3(size, segs) {
  if (!Array.isArray(segs) || segs.length !== 3) return null;
  for (var i = 0; i < 3; i++) {
    if (!Array.isArray(segs[i]) || segs[i].length !== 2 || typeof segs[i][0] !== "number" || typeof segs[i][1] !== "number" || isNaN(segs[i][0]) || isNaN(segs[i][1])) return null;
  }
  var pt = pantTrFor(size, segs[0][0]);
  /* v3.10.19 (P-B3-1): the same M-6XL override presetBaseRow /
     genericPresetBaseRow use — an adult 3-segment row expands to the
     built-in verbatim values instead of TR H 30 / Full H = 2 x Half.
     Full H from the stored 4th value, TR H from the stored 5th value
     when it exists (M-6XL only); S/XS keep TR H 30. Kids kept TR H 14
     with Full = 2 x Half until v3.10.73 (P1-KidsFull) — see below. */
  var a3 = PRESET_BASE_ADULT[normSize(size)];
  var fullH3 = r1(segs[1][1] * 2);
  if (a3) {
    if (a3.length > 3 && typeof a3[3] === "number") fullH3 = a3[3];
    if (a3.length > 4 && typeof a3[4] === "number") pt[1] = [pt[1][0], a3[4]];
  }
  /* v3.10.73 (P1-KidsFull): the kids branch mirrors presetBaseRow — a
     kids 3-segment row expands to the stored verbatim Full instead of
     2 x Half. Full H from the stored 7th value, Full W from the stored
     8th value when it exists (8Y-14Y); a row with no 8th value (1Y-7Y)
     keeps Full W = Half W, and a row with no 7th value keeps
     Full H = 2 x Half. Sizes with no PRESET_BASE_KIDS row keep today's
     behaviour (Full = 2 x Half, Full W = Half W). */
  var k3 = PRESET_BASE_KIDS[normSize(size)];
  var fullW3 = segs[1][0];
  if (k3) {
    if (k3.length > 6 && typeof k3[6] === "number") fullH3 = k3[6];
    if (k3.length > 7 && typeof k3[7] === "number") fullW3 = k3[7];
  }
  return [segs[0], segs[1], [fullW3, fullH3], segs[2], pt[0], pt[1]];
}
function presetTextToRows(text) {
  var rows = {};
  presetTextErrors = []; presetTextDroppedLines = [];
  /* v3.8.20 (R-M2 / R-L2): the same alias-collision class as parseRatios —
     two spellings of one size in a preset table (3XL: and XXXL:) silently
     overwrote each other. The second row is dropped (kept verbatim in
     presetTextDroppedLines, so the merge step keeps it in the output) and
     the collision is recorded in presetTextErrors, like every other
     malformed line. First row wins; the error names both spellings. */
  var seenSize = {};
  function claimSize(raw) {
    var c = normSize(raw);
    if (seenSize[c]) {
      return seenSize[c] === raw
        ? raw + " appears twice — two rows for one size; remove one (the second row was not used)"
        : raw + " and " + seenSize[c] + " both mean " + c + " — two rows for one size; remove one (the run cannot tell which numbers to use)";
    }
    seenSize[c] = raw; return null;
  }
  String(text || "").split(/\r?\n|\r/).forEach(function (line) { /* v3.10.105 (DC-P2-13, deep check): lone carriage returns are line breaks too — a Classic-Mac table used to arrive as one line and error as "Unrecognised line". */
    var raw = line; line = line.trim();
    if (!line) return;
    /* v3.10.119 (re-pass P3-1 — TR line): the same legal TR line parseRatios
       already skips — it adds no size row and no error — so a TR line in
       the Size Ratios box is not an error here either. It is kept verbatim
       in presetTextDroppedLines, so the merge step keeps it in the output
       instead of dropping it. A malformed TR line does not match and still
       errors below, exactly as before. */
    if (new RegExp("^TR-(" + SIZE_RE_SRC + "):\\d+(?:\\.\\d+)?(\\s*,\\s*TR-(" + SIZE_RE_SRC + "):\\d+(?:\\.\\d+)?)*$", "i").test(line)) { presetTextDroppedLines.push(raw); return; }
    var m = line.match(sizeRe());
    if (!m) { presetTextErrors.push("Unrecognised line: " + line); presetTextDroppedLines.push(raw); return; }
    /* v3.10.83 (P1-ParseFloat, section audit): strictFloat, not
       parseFloat — a token like "22.2abc" used to parse as 22.2 with
       zero errors. The first bad token is kept for the error below. */
    var badNum = null;
    var segs = m[2].split("-").map(function (s) {
      var p = s.split(",").map(function (v) { var n = strictFloat(v); if (isNaN(n) && badNum === null) badNum = String(v).trim(); return n; });
      return (p.length === 2 && !isNaN(p[0]) && !isNaN(p[1])) ? p : null;
    });
    /* v3.10.135 (fifth re-pass P3-6): a zero (or negative) width or
       height in a typed row was stored silently — the same gap the
       v132 P3-10 fix closed in parseRatios. Every value in a row is a
       real length, so a non-positive one is an error at entry, naming
       the size, the segment and the width/height, one error per row;
       the row stays out of the map and is kept verbatim in
       presetTextDroppedLines. Segment names match the v132 check. */
    if ((segs.length === 6 || segs.length === 3) && segs.indexOf(null) < 0) {
      var segNames135 = segs.length === 6 ? ["Front", "Half sleeve", "Full sleeve", "Back", "Pant", "Trouser"] : ["Front", "Sleeve", "Back"];
      for (var s135 = 0; s135 < segs.length; s135++) {
        for (var f135 = 0; f135 < 2; f135++) {
          /* v3.10.140 (seventh re-pass P3-4): "1e999" overflows to
             Infinity, which is not NaN and not <= 0, so the positivity
             check missed it. Non-finite values are refused here too,
             with the same message (the value prints as Infinity). */
          if (!isFinite(segs[s135][f135]) || segs[s135][f135] <= 0) {
            presetTextErrors.push(m[1] + ": " + segNames135[s135] + " " + (f135 === 0 ? "width" : "height") + " is " + segs[s135][f135] + " — every size needs a real width and height; fix the row before saving");
            presetTextDroppedLines.push(raw);
            return;
          }
        }
      }
    }
    if (segs.length === 6 && segs.indexOf(null) < 0) {
      var dup6 = claimSize(m[1]);
      if (dup6) { presetTextErrors.push(dup6); presetTextDroppedLines.push(raw); }
      else rows[normSize(m[1])] = segs;
    }
    else if (segs.length === 3 && segs.indexOf(null) < 0) {
      /* 3-segment [front, sleeve, back] -> 6-segment: Back = segment 3,
         Pant/TR from the one derivation (M7) — EXCEPT adults take the
         stored verbatim Full H and TR H, like presetBaseRow (v3.10.19,
         P-B3-1): Full H is PRESET_BASE_ADULT's 4th value (XL 28.6, not
         2 x Half 23.6) and TR H is its 5th value for M-6XL (XL 44, M 42,
         not the flat 30). S/XS have no 5th value and keep TR H 30, and
         kids keep Full = 2 x Half with TR H 14 — the original has no
         TR H value for S/XS and no stored Full H is read for kids here. */
      var dup3 = claimSize(m[1]);
      if (dup3) { presetTextErrors.push(dup3); presetTextDroppedLines.push(raw); }
      /* v3.10.55 (P3-B2): the expansion lives in presetExpandRow3 now —
         the same helper the stored-preset path uses, so a hand-typed row
         and a stored row can never expand differently again. The branch
         already proved segs are 3 non-null numeric pairs, so the helper
         cannot return null here. */
      else rows[normSize(m[1])] = presetExpandRow3(m[1], segs);
    } else if (badNum !== null) {
      presetTextErrors.push(m[1] + ': "' + badNum + '" is not a number — fix the typed value (the row was not used)');
      presetTextDroppedLines.push(raw);
    } else if (segs.length === 5) {
      /* v3.8 (C1): the v3.7 5-segment format carried no back pair — it
         cannot be repaired, only re-entered. Say so, keep the line. */
      presetTextErrors.push(m[1] + ": 5 segments — the v3.7 format did not carry the back size; use 3 segments (front, sleeve, back) or 6 (front, sleeve, full, back, pant, trouser)");
      presetTextDroppedLines.push(raw);
    } else if (segs.length === 3 || segs.length === 6) {
      /* v3.10.111 (DC-P3-19, deep check): a 3- or 6-part row whose one part holds the wrong number of numbers used to report the row count — the count was right, one part was short. Name the offending part instead, with no part-count wording; a 4- or 2-part row still reports its count in the branch below. */
      var badSeg = segs.indexOf(null);
      presetTextErrors.push(m[1] + ": segment " + (badSeg + 1) + ' ("' + m[2].split("-")[badSeg] + '") needs two numbers — the row was not used');
      presetTextDroppedLines.push(raw);
    } else {
      presetTextErrors.push(m[1] + ": " + segs.length + " segments — use 3 or 6");
      presetTextDroppedLines.push(raw);
    }
  });
  return rows;
}

// ===== END SECTION: Size / AO ratio presets =====
// ===== SECTION: Asian / Custom Size Grading =====
/* ---- v3.7: Asian / Custom Size Grading ----------------------------------- */
/* Blank-start grading: no hidden defaults. Kids Base 1Y, Adult Base XS.
   Each band's grade is added once per size step from THAT SIZE's own base
   row (v3.8, C2 — e.g. 1Y-6Y grade 0.5: 2Y is its own base+0.5, 3Y its own
   base+1.0; a size with no base row is anchor-derived). A blank grade
   leaves that range untouched — Generate to Size Editor merges generated
   fields only, so existing editor values survive a blank range. */
var GRADING_BANDS = [
  { key: "1Y-6Y", sizes: ["1Y", "2Y", "3Y", "4Y", "5Y", "6Y"] },
  { key: "7Y-10Y", sizes: ["7Y", "8Y", "9Y", "10Y"] },
  { key: "11Y-14Y", sizes: ["11Y", "12Y", "13Y", "14Y"] },
  { key: "XS-XL", sizes: ["XS", "S", "M", "L", "XL"] },
  { key: "XXL-XXXL", sizes: ["XXL", "XXXL"] },
  { key: "XXXXL-6XL", sizes: ["XXXXL", "5XL", "6XL"] }
];
var GRADING_GROUPS = ["body", "half", "full", "pant", "tr"];
/* v3.8 (C1): 6-segment indices — Pant is segment 5, Trouser segment 6. */
var GRADING_GROUP_IDX = { body: 0, half: 1, full: 2, pant: 4, tr: 5 };
function gradeSizes(baseRows, grades, groups) {
  // grades: {body: {"1Y-6Y": {w:0.5, h:0.5}, ...}, ...}; blank/missing = no grade.
  // Returns {rows, graded} — rows is the full chart, graded lists the
  // "group|band" pairs that actually had a grade, for the merge step.
  var out = {}, graded = [];
  function cloneRow(r) { return r.map(function (p) { return [p[0], p[1]]; }); }
  /* v3.10.56 (P3-B3, section audit): a <6-segment base row used to throw
     TypeError at row[gi] (gi=4/5 undefined) and Generate silently did
     nothing. Normalise every base row FIRST, so no short row can reach
     the grading loop: 3 segments expand through the ONE shared helper
     (presetExpandRow3, v3.10.55 P3-B2), 6 segments pass through, anything else
     refuses with a plain Error naming the size — never a TypeError, never
     a silently short row in the output. The refusal is surfaced by the
     Generate handlers below (setStatus), not swallowed. */
  var rows6 = {};
  Object.keys(baseRows).forEach(function (s) {
    var r = baseRows[s];
    if (!Array.isArray(r)) throw new Error("Size " + s + " has no row to grade — use 3 or 6 segments");
    if (r.length === 6) { rows6[s] = cloneRow(r); return; }
    if (r.length === 3) {
      var ex = presetExpandRow3(s, r);
      if (!ex) throw new Error("Size " + s + ": a segment is not two numbers — use 3 or 6 segments");
      rows6[s] = ex; return;
    }
    throw new Error("Size " + s + " has " + r.length + " segments — use 3 or 6");
  });
  GRADING_BANDS.forEach(function (band) {
    var anchor = band.sizes[0];
    var anchorRow = rows6[anchor];
    var anchorIndex = 0;
    if (!anchorRow) {
      /* v3.10.72 (P1-GradeAnchor, section audit): a band whose first size
         has no base row used to be skipped whole (if (!anchorRow) return)
         — even sizes WITH base rows never graded, silently, and the
         Generate handler reported "No grade was entered". Fall back to the
         first size in the band that HAS a base row; only a band with no
         base row at all still skips (nothing to grade from). */
      for (var ai = 1; ai < band.sizes.length; ai++) {
        if (rows6[band.sizes[ai]]) { anchor = band.sizes[ai]; anchorRow = rows6[anchor]; anchorIndex = ai; break; }
      }
      if (!anchorRow) return;
    }
    band.sizes.forEach(function (size, step) {
      /* v3.10.72 (P1-GradeAnchor): anchor-derived rows grade relative to
         the anchor (step − anchorIndex), so the grade slope stays tied to
         the anchor: with fallback anchor 2Y, a derived 3Y is anchor + 1
         step and a derived 1Y is anchor − 1 step. Own-base rows keep the
         band-index step (v3.8 C2) — grade from THIS size's own base row,
         not the band anchor (the v3.7 code overwrote every size's base
         values with anchor + grade: 2Y body H 15 -> 14.5) — unchanged.
         When the anchor is the band's first size, anchorIndex is 0 and
         both are identical. */
      var ownRow = rows6[size];
      var row = ownRow ? cloneRow(ownRow) : cloneRow(anchorRow);
      var effStep = ownRow ? step : step - anchorIndex;
      var bodyBefore = [row[0][0], row[0][1]]; // the Body before this row's grade — the Back copy below runs only when it moved
      var bodyGraded = false;
      GRADING_GROUPS.forEach(function (g) {
        if (!groups[g]) return;
        var gr = (grades[g] || {})[band.key];
        if (!gr || (gr.w == null && gr.h == null)) return;
        var gi = GRADING_GROUP_IDX[g];
        if (effStep !== 0) {
          if (gr.w != null) row[gi][0] = r1(row[gi][0] + gr.w * effStep);
          if (gr.h != null) row[gi][1] = r1(row[gi][1] + gr.h * effStep);
        }
        if (g === "body") bodyGraded = true;
        if (graded.indexOf(g + "|" + band.key) < 0) graded.push(g + "|" + band.key);
      });
      /* v3.10.40 (P1-Grade, section audit): Back must track Body — the
         v3.9.99 rule. A Body grade moved Body but left Back at its base
         value, so the graded chart (and the merged Size Ratios box) drew
         a back smaller than the front. Copy only when Body was graded
         for this band: grading Half alone leaves Back alone.
         v3.10.108 (DC-P3-4, deep check): copy only when THIS row's Body
         actually moved — the step-0 anchor's Body is ungraded (effStep
         0), so its typed Back used to be overwritten with its own
         unchanged Body. */
      if (bodyGraded && (row[0][0] !== bodyBefore[0] || row[0][1] !== bodyBefore[1])) row[3] = [row[0][0], row[0][1]];
      out[size] = row;
    });
  });
  Object.keys(rows6).forEach(function (s) { if (!out[s]) out[s] = cloneRow(rows6[s]); });
  return { rows: out, graded: graded };
}
function gradingChartToTxt(rows) {
  return PRESET_SIZE_ORDER.filter(function (s) { return rows[s]; }).map(function (size) {
    var r = rows[size], names = ["Body", "Half", "Full", "Back", "Pant", "TR"];
    return size + "  " + r.map(function (pair, i) { return names[i] + " " + pair[0] + " x " + pair[1]; }).join(" | ");
  }).join("\n");
}
/* v3.8 (C2/M10): merge touches ONLY graded group/size cells. A size is
   added only when at least one of its groups was graded — ungraded sizes
   are never added, and Pant/TR are never invented: a new size's row comes
   from the generated chart (base row + grades), an existing size keeps
   every ungraded group exactly as it was. Malformed lines from the
   current editor text are kept verbatim at the end, and reported in
   mergeGradedErrors, instead of vanishing. */
var mergeGradedErrors = [];
function mergeGradedIntoEditor(generated, graded, currentText) {
  var rows = presetTextToRows(currentText);
  mergeGradedErrors = presetTextErrors.slice();
  var dropped = presetTextDroppedLines.slice();
  var bandOf = {};
  GRADING_BANDS.forEach(function (b) { b.sizes.forEach(function (s) { bandOf[s] = b.key; }); });
  Object.keys(generated.rows).forEach(function (size) {
    var hasGraded = GRADING_GROUPS.some(function (g) { return graded.indexOf(g + "|" + bandOf[size]) >= 0; });
    if (!hasGraded) return; /* ungraded size: leave the editor alone */
    if (!rows[size]) rows[size] = generated.rows[size].map(function (p) { return [p[0], p[1]]; });
    else {
      GRADING_GROUPS.forEach(function (g) {
        if (graded.indexOf(g + "|" + bandOf[size]) >= 0) rows[size][GRADING_GROUP_IDX[g]] = generated.rows[size][GRADING_GROUP_IDX[g]];
      });
      /* v3.10.40 (P1-Grade): a graded Body carries its Back with it —
         gradeSizes already copied Body→Back in the generated row, and the
         merge must carry that cell too, or the Size Ratios box keeps the
         stale back. Back is not a gradeable group, so this rides on the
         body grade, not on its own "back|band" entry. */
      if (graded.indexOf("body|" + bandOf[size]) >= 0) rows[size][3] = generated.rows[size][3];
    }
  });
  var out = presetRowsToText(rows);
  if (dropped.length) out += (out ? "\n" : "") + dropped.join("\n");
  return out;
}

// ===== END SECTION: Asian / Custom Size Grading =====
// ===== SECTION: Bangla Composer (Unicode to Bijoy), offline =====
/* ---- v3.10.39 (P1-Bijoy, section audit): Bangla Composer (Unicode -> Bijoy), offline ---- */
/* Bijoy keystrokes for the SutonnyMJ layout. Offline table, not a font:
   the output is plain text to paste into Illustrator with a Bijoy font.
   v3.10.39 reworked the table+logic from scratch: the old table mapped
   each Bangla letter to one byte independently, which is wrong for
   SutonnyMJ. Correct rules: a consonant cluster is looked up whole in
   BIJOY_CONJUNCTS (reph is © typed after the cluster, ra-phala is a
   conjunct glyph — Ö after প/গ, ª after most other consonants — ya-phala
   is ¨, a trailing hasant is &); front kars (ি/ে/ৈ) are typed BEFORE the
   whole cluster; ো/ৌ split into a front part (‡) before the cluster and
   a back part (v / Š) after it; trailing kars (া/ী/ু/ূ/ৃ) depend on the
   cluster's last consonant (u-kar is y after a base-line-right consonant,
   z otherwise; গু/শু/হু are the single glyphs ¸/ï/û; ু after a cluster
   ending in ্‌ত is ‘). Table re-derived from the poriborton 0.2.3
   (OpenBangla, MIT) Bijoy 2000 table and algorithm, cross-checked against
   thedailysummit, teamzlab, treeet, fontarray and avro-py. Two deliberate
   deviations from poriborton: (1) ে/ৈ always emit ‡/‰ (poriborton splits
   †/‡ and ˆ/‰ by a front-facing walk; the majority of converters and
   worked examples use ‡/‰ always); (2) a cluster with no table entry is
   rendered by the generic hasant rule (base letters joined with &)
   instead of being dropped silently. Audit discrepancies corrected:
   সরকার is mK©vi (the audit's miKvi drops the reph) and মো is ‡gv
   (the audit's g‡v puts the e-kar after the consonant; every reference
   puts it before). Target font stays SutonnyMJ. ALWAYS visually check
   spelling and conjuncts in Illustrator before use. */
var BIJOY_MAP = {
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  "ৎ": "r", "ঁ": "u", "ং": "s", "ঃ": "t", "৳": "$",
  "“": "Ò", "”": "Ó", "‘": "Ô", "’": "Õ",
  "অ": "A", "আ": "Av", "ই": "B", "ঈ": "C", "উ": "D", "ঊ": "E", "ঋ": "F", "এ": "G", "ঐ": "H", "ও": "I", "ঔ": "J",
  "ক": "K", "খ": "L", "গ": "M", "ঘ": "N", "ঙ": "O", "চ": "P", "ছ": "Q", "জ": "R", "ঝ": "S", "ঞ": "T",
  "ট": "U", "ঠ": "V", "ড": "W", "ঢ": "X", "ণ": "Y", "ত": "Z", "থ": "_", "দ": "`", "ধ": "a", "ন": "b",
  "প": "c", "ফ": "d", "ব": "e", "ভ": "f", "ম": "g", "য": "h", "র": "i", "ল": "j", "শ": "k", "ষ": "l", "স": "m", "হ": "n",
  "ঢ়": "p", "ড়": "o", "য়": "q", "য়": "q"
};
/* Conjunct (juktaokkhor) glyphs. Keys are the full Unicode cluster
   (consonants + hasants); lookup happens after reph / ya-phala /
   trailing-hasant are stripped off in bijoyFlushCluster. */
var BIJOY_CONJUNCTS = {
  "স্প্র": "¯cÖ", "স্ত্র": "¯¿", "স্ত্ব": "¯—¡", "স্ট্র": "÷ª", "স্ক্র": "¯Œ", "ষ্প্র": "®cÖ", "ষ্ট্র": "óª", "ষ্ক্র": "®Œ", "ষ্ক্ব": "®‹¡",
  "শ্ল": "k−", "ম্ভ্র": "¤£", "ম্ব্র": "¤^ª", "ম্প্র": "¤cÖ", "ন্ধ্র": "Üª", "ন্দ্র": "›`ª", "ন্দ্ব": "›Ø", "ন্থ্র": "š’ª", "ন্ত্র": "š¿", "ন্ত্ব": "š—¡",
  "ন্ড্র": "Ûª", "ন্ট্র": "›Uª", "ন্স": "Ý", "দ্ভ্র": "™£", "দ্দ্ব": "Ï¡", "ত্ত্র": "Ë«", "ত্ত্ব": "Ë¡", "ণ্ড্র": "Êª", "জ্জ্ব": "¾¡",
  "চ্ছ্র": "”Qª", "চ্ছ্ব": "”Q¡", "ঙ্ঘ্র": "•Nª", "ঙ্ক্ষ": "•¶", "গ্ধ্র": "»ª", "ক্ষ্ম": "²", "ক্ষ্ব": "¶¡", "ক্ষ্ণ": "¶è", "ক্ত্র": "³«", "ক্ট্র": "±ª",
  "হ্র": "nª", "হ্ম": "þ", "হ্ব": "nŸ", "হ্ন": "ý", "হ্ণ": "nœ", "হ্ল": "n¬", "স্ল": "¯¬", "স্র": "mª", "স্ম": "¯§", "স্ব": "¯^",
  "স্ফ": "ù", "স্প": "¯c", "স্প্ল": "¯c−", "স্ন": "ø", "স্থ": "¯’", "স্ত": "¯—", "স্ট": "÷", "স্খ": "ö", "স্ক": "¯‹",
  "ষ্ম": "®§", "ষ্ব": "®^", "ষ্ফ": "õ", "ষ্প": "®c", "ষ্ণ": "ò", "ষ্ণ্ব": "ò¡", "ষ্ঠ": "ô", "ষ্ট": "ó", "ষ্ক": "®‹",
  "শ্র": "kª", "শ্ম": "k¥", "শ্ব": "k¦", "শ্ন": "kœ", "শ্ছ": "ñ", "শ্চ": "ð",
  "ল্ল": "j−", "ল্ম": "j¥", "ল্ব": "j¡", "ল্প": "í", "ল্ড": "ì", "ল্ট": "ë", "ল্গ": "ê", "ল্ক": "é", "ল্ভ": "j¢", "ল্ফ": "î",
  "ম্ল": "¤¬", "ম্র": "gª", "ম্ম": "¤§", "ম্ভ": "¤¢", "ম্ব": "¤^", "ম্ফ": "ç", "ম্প": "¤c", "ম্ন": "æ",
  "ভ্র": "å", "ভ্ব": "f¡", "ভ্ল": "f¬", "ব্র": "eª", "ব্ব": "eŸ", "ব্ধ": "ä", "ব্দ": "ã", "ব্জ": "â", "ব্ল": "e",
  "ফ্ল": "d¬", "ফ্র": "d«", "প্স": "á", "প্র": "cÖ", "প্প": "à", "প্ল": "c", "প্ন": "cœ", "প্ত": "ß", "প্ট": "Þ",
  "ন্ম": "b¥", "ন্ব": "š^", "ন্ন": "bœ", "ন্হ": "›n", "ন্ধ": "Ü", "ন্দ": "›`", "ন্থ": "š’", "ন্ত": "š—", "ন্ড": "Û", "ন্ঠ": "Ú", "ন্ট": "›U",
  "ধ্র": "aª", "ধ্ম": "a¥", "ধ্ব": "aŸ", "ধ্ন": "aœ", "দ্র": "`ª", "দ্ম": "Ù", "দ্ভ": "™¢", "দ্ব": "Ø", "দ্ধ": "×", "দ্দ": "Ï", "দ্ঘ": "™N", "দ্গ": "˜M",
  "থ্র": "_ª", "থ্ব": "_¡", "ত্র": "Î", "ত্ম": "Í", "ত্ব": "Z¡", "ত্ন": "Zœ", "ত্থ": "Ì", "ত্ত": "Ë",
  "ণ্ম": "Y¥", "ণ্ব": "Y¡", "ণ্ণ": "Yè", "ণ্ঢ": "YX", "ণ্ড": "Ê", "ণ্ঠ": "É", "ণ্ট": "È",
  "ঢ্র": "Xª", "ড্র": "Wª", "ড্ব": "W¡", "ড্ড": "Ç", "ড্ম": "W¥", "ন্ড্ব": "Û¡",
  "ট্র": "Uª", "ট্ম": "U¥", "ট্ব": "U¡", "ট্ট": "Æ",
  "ঞ্ঝ": "Å", "ঞ্জ": "Ä", "ঞ্ছ": "Ã", "ঞ্চ": "Â",
  "জ্র": "Rª", "জ্ব": "R¡", "জ্ঞ": "Á", "জ্ঝ": "À", "জ্জ": "¾",
  "চ্ব": "”¡", "চ্ঞ": "”T", "চ্ছ": "”Q", "চ্চ": "”P",
  "ঙ্ম": "•g", "ঙ্ঘ": "•N", "ঙ্গ": "½", "ঙ্খ": "•L", "ঙ্ক": "¼",
  "ঘ্র": "Nª", "ঘ্ন": "Nœ", "গ্র": "MÖ", "গ্ম": "M¥", "গ্ব": "M¦", "গ্ন": "Mœ", "গ্ল": "M−", "গ্ধ": "»",
  "খ্র": "Lª", "ক্স": "·", "ক্ষ": "¶", "ক্ল": "K¬", "ক্ন": "Kè", "ক্র": "µ", "ক্ম": "´", "ক্ব": "K¡", "ক্ত": "³", "ক্ট": "±", "ক্ক": "°",
  "ড়্গ": "ÿ"
};
function bijoyIsBaseLineRight(ch) {
  return "\u0996\u0997\u0998\u09A8\u09A3\u09A5\u09A6\u09A7\u09AA\u09AC\u09AE\u09AF\u09B0\u09B2\u09B6\u09B7\u09B8\u09B9\u09DF".indexOf(ch) >= 0;
}
function bijoyIsSpecialR(s) {
  return s === "\u09B6\u09CD\u09B0" || s === "\u09A6\u09CD\u09B0" || s === "\u0997\u09CD\u09B0" || s === "\u09A4\u09CD\u09B0" ||
    s === "\u099C\u09CD\u09B0" || s === "\u09A5\u09CD\u09B0" || s === "\u09A7\u09CD\u09B0" || s === "\u09AA\u09CD\u09B0" ||
    s === "\u09AC\u09CD\u09B0" || s === "\u09AD\u09CD\u09B0" || s === "\u09AE\u09CD\u09B0" || s === "\u09B8\u09CD\u09B0" ||
    s === "\u09A8\u09CD\u09A6\u09CD\u09B0" || s === "\u09AE\u09CD\u09AA\u09CD\u09B0" || s === "\u09B7\u09CD\u09AA\u09CD\u09B0" || s === "\u09B8\u09CD\u09AA\u09CD\u09B0";
}
function bijoyIsSpecialL(s) {
  return s === "\u0997\u09CD\u09B2" || s === "\u09AA\u09CD\u09B2" || s === "\u09AC\u09CD\u09B2" || s === "\u09B6\u09CD\u09B2" || s === "\u09B8\u09CD\u09B2";
}
function bijoyKar(kar, cluster) {
  var last1 = cluster ? cluster.slice(-1) : "";
  var last3 = cluster ? cluster.slice(-3) : "";
  var last5 = cluster ? cluster.slice(-5) : "";
  if (kar === "\u09BE") return "v";
  if (kar === "\u09C0") return "x";
  if (kar === "\u09C1") {
    if (cluster === "\u09B0") return "\u201C";
    if (last1 === "\u09B0") return (bijoyIsSpecialR(last3) || bijoyIsSpecialR(last5)) ? "\u201C" : "y";
    if (last1 === "\u09B2") return (bijoyIsSpecialL(last3) || last5 === "\u09B8\u09CD\u09AA\u09CD\u09B2") ? "\u201C" : "y";
    if (last1 === "\u09A3") return last3 === "\u09B7\u09CD\u09A3" ? "z" : "y";
    if (last1 === "\u09B7") return last3 === "\u0995\u09CD\u09B7" ? "z" : "y";
    if (last1 && bijoyIsBaseLineRight(last1)) return "y";
    if (last1 === "\u09DC" || last1 === "\u09DD") return "\u2013";
    return "z";
  }
  if (kar === "\u09C2") {
    if (cluster === "\u09B0") return "\u0192";
    if (last1 === "\u09B0") return (bijoyIsSpecialR(last3) || bijoyIsSpecialR(last5)) ? "\u0192" : "~";
    if (last1 === "\u09B2") return (bijoyIsSpecialL(last3) || last5 === "\u09B8\u09CD\u09AA\u09CD\u09B2") ? "\u0192" : "~";
    if (last1 === "\u09B7") return last3 === "\u0995\u09CD\u09B7" ? "\u201A" : "~";
    if (last1 && bijoyIsBaseLineRight(last1)) return "~";
    return "\u201A";
  }
  if (kar === "\u09C3") return (last1 && bijoyIsBaseLineRight(last1)) ? "\u201E" : "\u2026";
  if (kar === "\u09BF") return "w";
  if (kar === "\u09C7") return "\u2021";
  if (kar === "\u09C8") return "\u2030";
  return kar;
}
function bijoyFallbackCluster(cons) {
  var s = "";
  for (var k = 0; k < cons.length; k++) {
    var ch = cons[k];
    if (ch === "\u09CD") s += "&";
    else if (BIJOY_MAP[ch] !== undefined) s += BIJOY_MAP[ch];
    else s += ch;
  }
  return s;
}
function bijoyFlushCluster(cons) {
  if (!cons) return "";
  var reph = false, yaPhala = false, hasanta = false;
  if (cons.slice(0, 2) === "\u09B0\u09CD") { cons = cons.slice(2); reph = true; }
  if (cons.slice(0, 2) === "\u09B0\u200D") { cons = "\u09B0" + cons.slice(2); }
  if (cons.slice(-2) === "\u09CD\u09AF") { cons = cons.slice(0, -2); yaPhala = true; }
  if (cons.slice(-1) === "\u09CD") { cons = cons.slice(0, -1); hasanta = true; }
  var out = "";
  if (cons) {
    if (BIJOY_CONJUNCTS[cons] !== undefined) out = BIJOY_CONJUNCTS[cons];
    else out = bijoyFallbackCluster(cons);
  }
  if (yaPhala) out += "\u00A8";
  if (reph) out += "\u00A9";
  if (hasanta) out += "&";
  return out;
}
function unicodeToBijoy(text) {
  var out = "", buffer = "", encounteredHasanta = false, i, ch, kar;
  text = String(text == null ? "" : text);
  /* v3.10.39 (P1-Bijoy): normalise first. Unicode has two spellings for
     ো/ৌ: composed (U+09CB/U+09CC) and decomposed (ে + া / ে + ৗ). NFC
     composes them; the manual replaces cover runtimes without
     String.normalize. NOTE: in this runtime NFC also decomposes the
     nukta letters ড়/ঢ়/য় (U+09DC/U+09DD/U+09DF) into ড/ঢ/য + ়, which
     would miss the table and break the kar rules — the replaces below
     re-compose them before converting. ZWJ/ZWNJ are NOT stripped here: a
     ZWJ inside a cluster blocks reph formation (র‍্যাব) and a ZWNJ after a
     hasant is a visible hasant — both are handled in the loop below. */
  try { if (text.normalize) text = text.normalize("NFC"); } catch (e) {}
  text = text.replace(/\u09c7\u09be/g, "\u09cb").replace(/\u09c7\u09d7/g, "\u09cc");
  text = text.replace(/\u09a1\u09bc/g, "\u09dc").replace(/\u09a2\u09bc/g, "\u09dd").replace(/\u09af\u09bc/g, "\u09df");
  for (i = 0; i < text.length; i++) {
    ch = text[i];
    if (ch === "\u09CB") { out += "\u2021"; out += bijoyFlushCluster(buffer); buffer = ""; out += "v"; }
    else if (ch === "\u09CC") { out += "\u2021"; out += bijoyFlushCluster(buffer); buffer = ""; out += "\u0160"; }
    else if (ch === "\u09BF" || ch === "\u09C7" || ch === "\u09C8") {
      out += bijoyKar(ch, "");
      out += bijoyFlushCluster(buffer); buffer = "";
    }
    else if (ch === "\u09C1" && buffer === "\u0997") { out += "\u00B8"; buffer = ""; }
    else if (ch === "\u09C1" && buffer === "\u09B6") { out += "\u00EF"; buffer = ""; }
    else if (ch === "\u09C1" && buffer === "\u09B9") { out += "\u00FB"; buffer = ""; }
    else if (ch === "\u09C1" && buffer.slice(-2) === "\u09CD\u09A4") {
      out += bijoyFlushCluster(buffer); buffer = "";
      if (out.slice(-1) === "\u2014") out = out.slice(0, -1);
      out += "\u2018";
    }
    else if (ch === "\u09C3" && buffer === "\u09B9") { out += "\u00FC"; buffer = ""; }
    else if (ch >= "\u09BE" && ch <= "\u09CC") {
      kar = bijoyKar(ch, buffer);
      out += bijoyFlushCluster(buffer); buffer = "";
      out += kar;
    }
    else if (ch === "\u09CD") { encounteredHasanta = true; buffer += "\u09CD"; }
    else if (ch === "\u0964") { out += bijoyFlushCluster(buffer); buffer = ""; out += "|"; }
    else if (ch === "\u0965") { out += bijoyFlushCluster(buffer); buffer = ""; out += "\\"; }
    else if (ch === "\u200D") { buffer += "\u200D"; }
    else if (ch === "\u200C") {
      /* ZWNJ is a visible hasant: flush the cluster and emit &. The
         hasant is popped first only when it is the last buffered char
         (ঙ্‌ক্ত -> O&³); when the cluster is complete the ZWNJ still
         shows the hasant (স্প্‌ল -> ¯c&j, poriborton test). */
      if (buffer.slice(-1) === "\u09CD") buffer = buffer.slice(0, -1);
      out += bijoyFlushCluster(buffer); buffer = "";
      out += "&"; encounteredHasanta = false;
    }
    else if (encounteredHasanta) { buffer += ch; encounteredHasanta = false; }
    else if ((ch >= "\u0980" && ch <= "\u09FF") || ch === "\u2018" || ch === "\u2019" || ch === "\u201C" || ch === "\u201D") {
      out += bijoyFlushCluster(buffer); buffer = "";
      buffer += ch;
    }
    else { out += bijoyFlushCluster(buffer); buffer = ""; out += ch; }
  }
  if (buffer) out += bijoyFlushCluster(buffer);
  return out;
}

// ===== END SECTION: Bangla Composer (Unicode to Bijoy), offline =====
// ===== SECTION: Command Center filters =====
/* ---- v3.7: Command Center filters --------------------------------------- */
/* Semicolon-separated commands for the NEXT run only — they filter the
   roster, they never delete rows. Invalid commands are listed as ignored,
   never silently dropped. */
var runFilters = [];
var ignoredFilters = [];
function parseRunFilters(text) {
  var filters = [], ignored = [];
  String(text || "").split(";").forEach(function (part) {
    var t = part.trim().toUpperCase();
    if (!t) return;
    if (t === "ONLY KIDS") filters.push({ type: "ONLY_KIDS", label: "ONLY KIDS" });
    else if (t === "ONLY ADULTS") filters.push({ type: "ONLY_ADULTS", label: "ONLY ADULTS" });
    else if (t === "ONLY HALF") filters.push({ type: "ONLY_HALF", label: "ONLY HALF" });
    else if (t === "ONLY FULL") filters.push({ type: "ONLY_FULL", label: "ONLY FULL" });
    else {
      var m = t.match(new RegExp("^(" + SIZE_RE_SRC + ")\\s+SIZE\\s+OFF$")); /* v3.8 (H3): canonical sizes, incl 5XL/6XL/13Y/14Y */
      if (m) filters.push({ type: "SIZE_OFF", size: normSize(m[1]), label: m[1] + " SIZE OFF" }); /* v3.8.12 (H4): alias normalised to canonical (3XL -> XXXL) so the filter matches the stored size */
      else ignored.push(part.trim());
    }
  });
  return { filters: filters, ignored: ignored };
}
function filterReasonFor(player) {
  var isKid = /Y$/.test(player.size || "");
  for (var f = 0; f < runFilters.length; f++) {
    var fl = runFilters[f];
    if (fl.type === "ONLY_KIDS" && !isKid) return "Filtered out by ONLY KIDS";
    if (fl.type === "ONLY_ADULTS" && isKid) return "Filtered out by ONLY ADULTS";
    if (fl.type === "ONLY_HALF" && player.sleeve !== "Half" && player.sleeve !== "") return "Filtered out by ONLY HALF"; /* v3.10.104 (DC-P2-9, deep check): blank IS Half — the host counts "" as Half, so the panel must too, or the player vanishes from the roster and the blank-sleeve refusal never fires. */
    if (fl.type === "ONLY_FULL" && player.sleeve !== "Full") return "Filtered out by ONLY FULL";
    if (fl.type === "SIZE_OFF" && normSize(player.size) === normSize(fl.size)) return "Filtered out - " + normSize(fl.size) + " SIZE OFF"; /* v3.8.12 (H4): compare normalised on both sides, so a stored/raw alias can never slip past */
  }
  return null;
}
function effectiveRoster() {
  return roster.filter(function (p) { return !p.disabled && !filterReasonFor(p); });
}
// ===== END SECTION: Command Center filters =====
// ===== SECTION: Risk counts =====
/* ---- v3.7: risk counts ---------------------------------------------------- */
/* Duplicate numbers, missing size, unusual sleeve value, missing number —
   counted over the rows that will actually run (a disabled row is excluded,
   not a risk). Shown in the preview summary. */
function bulkQtyOf(p) {
  // v3.8.8: a BULKQTY row stands for N pieces — but only while it is
  // still nameless/numberless. If the operator types a name or number
  // into it, it is a single named player, not a bulk row any more.
  return (p && p.bulkQty && !p.name && !p.num) ? p.bulkQty : 0;
}
/* v3.8.91 (S4-M14): the BULKQTY marker as a PREFIX, not an exact comment.
   Editing a bulk row's comment used to lose the quantity on the CSV
   round-trip: download wrote only the new comment ("urgent order"), and
   parse required the comment to be exactly "BULKQTY:20", so 20 pieces
   silently became 1. The marker is now "BULKQTY:N" optionally followed
   by a separator and the operator's comment ("BULKQTY:20, urgent order"):
   bulkPrefixOf returns { qty, rest } for that shape, null otherwise. A
   dedicated 9th CSV column was NOT used — parsePlayerParts only keeps
   fields up to the 8th (S4-L15 drops anything beyond it), so a 9th
   column would be silently dropped on re-import. The marker stays in
   the comment column, which every existing CSV already carries. */
function bulkPrefixOf(comment) {
  var m = /^BULKQTY:(\d+)(?:[,\s]\s*(.*))?$/.exec(comment || "");
  if (!m) return null;
  return { qty: parseInt(m[1], 10), rest: m[2] == null ? "" : m[2] };
}
/* v3.8.36 (M13): the duplicate-number comparison key. The stored number is
 * NEVER changed by this — leading zeros, case and letter suffixes stay
 * exactly as typed and print exactly as typed. Only the comparison is
 * normalised: Bangla digits -> ASCII (banglaDigits), uppercased, leading
 * zeros stripped from the leading digit run — so "01"->"1", "007i"->"7I",
 * "30i"->"30I", "30I"->"30I", "0"->"0", "00"->"0". */
function dupNumKey(num) {
  return banglaDigits(num).toUpperCase().replace(/^0+(?=\d)/, "");
}
/* v3.10.76 (P2-B6, section audit): the miss key — the host's own key
   (m1ExclusionKey, host/index.jsx:719): name trimmed + uppercased,
   number through dupNumKey (Bangla digits -> ASCII, uppercased,
   leading zeros stripped) — so "sheikh sumon"/"02" matches the player
   "SHEIKH SUMON"/"2", the same normalisation the host fixed in
   v3.10.18 (H-B6). The stored values are never changed; only the
   comparison is normalised. */
function missKey(name, num) {
  return String(name || "").replace(/^\s+|\s+$/g, "").toUpperCase() + "\u0000" + (num == null ? "" : dupNumKey(num));
}
/* v3.8.36 (M13): one shared duplicate check for computeRisks() and
 * previewSummary(), so the two can never drift apart again. seen maps the
 * normalised key to the FIRST spelling seen; dupKeys remembers which keys
 * were already reported (one risk entry per duplicated number, as before);
 * when the spellings differ the entry names both ("01 / 1"), so the risk
 * line names every spelling involved. An exact repeat still reports the
 * number itself ("13"). */
function noteDupNum(seen, dupKeys, dupNums, num) {
  var k = dupNumKey(num);
  if (seen[k]) {
    if (!dupKeys[k]) { dupKeys[k] = true; dupNums.push(seen[k] === num ? num : seen[k] + " / " + num); }
  } else seen[k] = num;
}
function computeRisks(list) {
  var rows = list || roster;
  var seen = {}, dupKeys = {}, dupNums = [], missingSize = 0, unusualSleeve = 0, missingNum = 0, missingName = 0;
  rows.forEach(function (p) {
    if (p.disabled) return;
    if (bulkQtyOf(p)) return; // v3.8.8: a bulk row has no name/number by design — it is not a missing-number risk
    if (!p.name) missingName++; // v3.8.10 (H2): a nameless row is a risk, not a silent blank back
    if (p.num) {
      noteDupNum(seen, dupKeys, dupNums, p.num); // v3.8.36 (M13): normalised key — "01" vs "1" is a duplicate
    } else missingNum++;
    if (SIZES.indexOf(normSize(p.size)) < 0) missingSize++;
    if (SLEEVES.indexOf(p.sleeve) < 0) unusualSleeve++;
  });
  return { dupNums: dupNums, missingSize: missingSize, unusualSleeve: unusualSleeve, missingNum: missingNum, missingName: missingName,
    total: dupNums.length + missingSize + unusualSleeve + missingNum + missingName };
}
// ===== END SECTION: Risk counts =====
// ===== SECTION: Download helper =====
function downloadTextFile(filename, text) {
  try {
    var blob = new Blob([text], { type: "text/plain" }); /* v3.8 (L1): a .txt is text/plain, not text/csv */
    var a = document.createElement("a");
    var url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    a.click();
    /* v3.10.100 (P1-Download, section audit): release the temporary
       download URL after the browser has started the download — the
       old code never released it, so every export leaked one URL for
       the panel session. Deferred by a second, not immediate: freeing
       it synchronously can cancel the download before it starts. */
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    return true;
  } catch (e) {
    openModal("Copy the text", '<textarea readonly>' + String(text).replace(/</g, "&lt;") + '</textarea><p class="note">The panel download was blocked (' + e.message + '). Copy the text above into a .txt file.</p>', []);
    return false;
  }
}
/* v3.5 Classic view: show only Name / Number / Size / Sleeve / Blood, like the original panel. (v3.9.27: Number and Blood joined the Classic list — Add Player parity.)
 * Default ON on first load; unchecking shows all columns (Num, Blood, pants,
 * Comment, delete). v3.8.96 (S4-L3): remembered on this computer — a reload
 * keeps the operator's choice; a stored non-boolean falls back to ON. */
var _storedClassicView = loadStored("m1jersey_classic_view", true);
var classicView = (typeof _storedClassicView === "boolean") ? _storedClassicView : true;
var SLEEVES = ["Half", "Full"];
var roster = [];
/* v3.8.96 (S4-L3): the engine pick is remembered on this computer — a reload
 * keeps the operator's choice.
 * v3.9.46 (UI rebuild, Nesting hierarchy, Md. 2026-11-24): Canvas and Max
 * Fill are Nesting's two modes, not standalone engines, and Nesting is the
 * DEFAULT engine on load. `engine` still holds the one host string per run
 * ("classic" / "nesting" / "canvas" / "maxfill") — the panel maps
 * Nesting+mode to that string, so the host is untouched. A stored value
 * that is not a real choice falls back to the default (Nesting) instead
 * of breaking the panel.
 * v3.9.95 (Lite E., Md. 2026-11-26): Lite E. is a fifth engine — one file
 * per player, copied from the saved master (the Automator's flow) — a
 * standalone pick, not a Nesting mode, so it sits in this list beside
 * Classic and Nesting. */
var _storedEngine = loadStored("m1jersey_engine", "nesting");
var engine = (typeof _storedEngine === "string" && ["classic", "nesting", "canvas", "maxfill", "lite"].indexOf(_storedEngine) >= 0) ? _storedEngine : "nesting";
/* v3.9.46: sync the engine buttons to the hierarchy — Classic pressed only
 * for Classic; Nesting pressed for Nesting AND either of its modes; the
 * Canvas / Max Fill mode buttons are clickable only while Nesting is
 * selected, show their triangle/tick only when picked, and the unpicked
 * mode turns gray-yellow (nest-off) once one of the two is picked. */
function syncEngineButtons() {
  var nestingOn = engine === "nesting" || engine === "canvas" || engine === "maxfill";
  var modePicked = engine === "canvas" || engine === "maxfill";
  var classic = el("btnClassicEngine"), nesting = el("btnNestingEngine"), canvas = el("btnCanvasEngine"), maxfill = el("btnMaxFillEngine"), lite = el("btnLiteEngine");
  if (classic) { classic.setAttribute("aria-pressed", engine === "classic" ? "true" : "false"); classic.classList.toggle("selected", engine === "classic"); }
  if (nesting) { nesting.setAttribute("aria-pressed", nestingOn ? "true" : "false"); nesting.classList.toggle("selected", nestingOn); }
  /* v3.9.95 (Lite E.): Lite E. is a standalone engine, not a Nesting
     mode — pressed only when Lite E. itself is picked. */
  if (lite) { lite.setAttribute("aria-pressed", engine === "lite" ? "true" : "false"); lite.classList.toggle("selected", engine === "lite"); }
  [[canvas, "canvas"], [maxfill, "maxfill"]].forEach(function (pair) {
    var b = pair[0], e = pair[1]; if (!b) return;
    b.setAttribute("aria-pressed", engine === e ? "true" : "false");
    b.classList.toggle("selected", engine === e);
    b.disabled = !nestingOn;
    b.classList.toggle("nest-off", nestingOn && modePicked && engine !== e);
  });
  equalSideCards();
}
/* v3.9.46: equal-height side cards (desktop 3-column layout only,
 * min-width 901px) — measures both side columns and sets the shorter
 * one's min-height to the taller one's, so Classic and Nesting match.
 * The grid stays align-items:start so the sticky side cards keep
 * floating; re-runs on load, resize, More-options toggles and engine
 * changes. */
function equalSideCards() {
  var cols = document.querySelectorAll(".grid > .col:not(.mid)");
  if (!cols.length) return;
  cols.forEach(function (c) { c.style.minHeight = ""; });
  if (typeof window.matchMedia !== "function" || !window.matchMedia("(min-width: 901px)").matches) return;
  var h = 0;
  cols.forEach(function (c) { if (c.offsetHeight > h) h = c.offsetHeight; });
  cols.forEach(function (c) { c.style.minHeight = h + "px"; });
}
var saveFolder = loadStored("m1jersey_save_folder", "Desktop/M1Jersey_Output");
var targetLayer = loadStored("m1jersey_target_layer", "M1_NESTING");
var runLog = [];
var lastRun = null;
var running = false; // a staged Pack -> Draw -> Export is in flight
/* v3.8.3 (CRASH): step-by-step runs pause after Pack and after Draw so
   you can see exactly which stage Illustrator reaches before it stops.
   v3.8.96 (S4-L3): remembered on this computer — a reload keeps the
   operator's choice; a stored non-boolean falls back to OFF. */
var _storedStepByStep = loadStored("m1jersey_step_by_step", false);
var stepByStep = (typeof _storedStepByStep === "boolean") ? _storedStepByStep : false;
// ===== END SECTION: Download helper =====
// ===== SECTION: State + panel helpers =====
/* ---- v3.7 state ----------------------------------------------------------- */
/* Active Panel toggles: Front / Back / Half sleeve / Full sleeve on/off for
   THIS run only. They are NOT remembered — a fresh panel load resets them
   to all ON, so a forgotten OFF part can never silently eat a later order. */
/* v3.8.4: SIX parts — sleeves split L/R, matching the original's
   Active Panel card and the v3.7 role names M1_SLEEVE_L_HALF etc.
   Per run only: reset to all ON on fresh load (v3.7 rule, kept). */
var activeParts = { front: true, back: true, sleeveLHalf: true, sleeveRHalf: true, sleeveLFull: true, sleeveRFull: true, kidsSleeve: false };
var PART_LABELS = { front: "Front", back: "Back", sleeveLHalf: "Sleeve Half L", sleeveRHalf: "Sleeve Half R", sleeveLFull: "Sleeve Full L", sleeveRFull: "Sleeve Full R", kidsSleeve: "Kids Sleeve" };
var docScan = null; /* last M1JerseyScanDocument result, or null */
var manualParts = {}; /* v3.8.5 (P-M1): part keys the user ticked by hand — a Re-scan must not overwrite them. */
var manualMedia = {}; /* v3.8.5 (P-M3): media fields the user edited by hand — a Re-scan must not overwrite them. */
/* Players excluded from the next run because their design was not read —
   set by the START guard after you confirm. Exclusions belong to one
   run only (v3.10.48, P2-B1/B2): cleared when the run ends
   (finish/stopRun), when a run aborts before starting, and at the
   start of a Lite run — never carried into a later estimate or a Lite
   run. The next START re-derives them fresh. */
var missingDesignExclusions = [];
/* v3.10.48 (P2-B1/B2): the one clear point for the exclusion lifecycle
   — every site that ends or aborts a run calls this, so a stale list
   can never leak into a later Simulate/DryRun/AutoLength payload (the
   estimate) or a Lite E. run. */
function clearMissingDesignExclusions() { missingDesignExclusions = []; }
/* The roster row selected in the table (highlight only — there is no row editor since v3.9.55). -1 = none. */
var selectedRow = -1;

var sampleRoster = [
  { name: "SHAKIL", num: "1", size: "XL", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "SHEIKH SUMON", num: "2", size: "XL", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "SUN", num: "3", size: "XL", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "SHEIKH MAHEDI", num: "4", size: "XL", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "ROHUL", num: "5", size: "M", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "TANVIR", num: "6", size: "L", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "SELIM", num: "7", size: "L", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "SHOHEL", num: "8", size: "L", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "MK.ASAD", num: "9", size: "L", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "SM SHOHAG", num: "10", size: "L", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "ALI AJGOR", num: "11", size: "XL", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "RANA", num: "12", size: "XL", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "MEHEDI", num: "13", size: "M", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "HASAN", num: "14", size: "M", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false },
  { name: "YUSUF", num: "15", size: "M", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false }
];

function el(id) { return document.getElementById(id); }
/* v3.8 (H6): escape every name/number/comment/reason before it goes into
   innerHTML. Used for the preview table, the completion miss list, the
   error lists, the edit modal and every modal option built from user text. */
function escapeHtml(v) {
  return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function log(msg) {
  runLog.push(msg);
  el("cmdCenter").textContent = runLog.slice(-30).join("\n");
}
/* v3.9.46 (UI rebuild): toast — the Settings Contact action and other
   one-line confirmations show here instead of opening a modal. */
var toastTimer = null;
function showToast(msg) {
  var t = el("toast"); if (!t) return;
  t.textContent = msg; t.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
}
/* v3.8.47 (idea (6)): Copy log — copies the FULL run log (every line,
   not just the last 30 shown in the Command Center box) to the clipboard
   so it can be pasted into a message. CEP-safe: navigator.clipboard first
   (async, Chromium panel), then a hidden-textarea + execCommand fallback
   (old CEP); when neither is available it says so in the log itself —
   never silent, never throws. The button label confirms briefly. */
function copyRunLogDone(ok) {
  var b = el("btnCopyLog");
  if (!b) return;
  b.textContent = ok ? "Copied" : "Copy log";
  if (ok) setTimeout(function () { var b2 = el("btnCopyLog"); if (b2) b2.textContent = "Copy log"; }, 1500);
}
function copyRunLogFallback(text) {
  try {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (eCopy) { ok = false; }
    try { document.body.removeChild(ta); } catch (eRm) {}
    if (ok) { copyRunLogDone(true); return "copied"; }
  } catch (eFb) {}
  log("Copy not available in this panel — select the log text above and copy it by hand (Ctrl+C).");
  copyRunLogDone(false);
  return "unavailable";
}
function copyRunLog() {
  /* v3.8.60 (L4): refuse early on an empty log. Before this, the
     clipboard path wrote "" and showed "Copied", while the fallback
     path's execCommand on an empty selection returned false and the
     panel wrongly said the clipboard was unavailable. The refusal is
     itself logged, so the log is no longer empty afterwards — a second
     press copies that line, which is honest. */
  if (!runLog.length) {
    log("Nothing to copy yet — the run log is empty.");
    copyRunLogDone(false);
    return "empty";
  }
  var text = runLog.join("\n");
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      var p = navigator.clipboard.writeText(text);
      if (p && typeof p.then === "function") {
        p.then(function () { copyRunLogDone(true); }, function () { copyRunLogFallback(text); });
        return "pending";
      }
      /* v3.8.63 (L8): a non-promise result is UNVERIFIED — the write
         may or may not have happened, so do NOT claim "Copied". Fall
         through to the execCommand fallback below, which verifies its
         own result and reports honestly either way (a second write of
         the same text is harmless). */
    }
  } catch (eCb) {}
  return copyRunLogFallback(text);
}
function setStatus(text, pct) {
  el("lblStatus").textContent = "Status: " + text + "  Root: " + saveFolder;
  var fill = el("progressFill");
  fill.style.width = (pct || 0) + "%";
  fill.textContent = (pct || 0) + "%";
  updateReadyPill(); // v3.8.100 (S4-L7): the pill follows the roster state, not just the load
}
/* v3.8.100 (S4-L7): the Ready/Issue pill is driven by the roster state,
   not left on its static "Ready" from index.html. The scan's proof:
   the pill said "Ready" with an empty roster or an error status, and no
   "No CSV selected" string existed anywhere in the panel. States:
   no rows at all -> Issue "No CSV selected" (the original's Feature 9
   wording); rows but none effective (all disabled / filtered out) ->
   Issue "No players to run"; an effective row with an unknown size
   (validRoster refuses it) -> Issue "Invalid size in list"; otherwise
   Ready. Rows that only carry a risk (missing name/number) stay Ready —
   they can still run via the Load Anyway dialog, so they are not an
   Issue state. Called from renderStats (every roster edit, disable,
   filter, import and load flows through it) and from setStatus. */
function updateReadyPill() {
  var pill = el("readyPill");
  if (!pill) return;
  var text = "Ready", issue = false;
  if (!roster.length) { text = "No CSV selected"; issue = true; }
  else if (!effectiveRoster().length) { text = "No players to run"; issue = true; }
  else if (effectiveRoster().some(function (p) { return SIZES.indexOf(normSize(p.size)) < 0; })) { text = "Invalid size in list"; issue = true; }
  pill.textContent = text;
  pill.classList.toggle("badge-issue", issue);
  pill.classList.toggle("badge-ready", !issue);
}
function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
function loadStored(key, fallback) {
  /* v3.8 (M12): a stored literal "null" parses to null, which is not the
     fallback — without this guard settings/runs/clients/recipes/presets
     all threw (Object.keys(null) / .media on null) and killed the panel. */
  try { var v = localStorage.getItem(key); if (v == null) return fallback; var parsed = JSON.parse(v); return parsed === null ? fallback : parsed; } catch (e) { return fallback; }
}

/* v3.8.3 (CRASH): before each staged host call the panel records which
   stage it is about to enter. If Illustrator crashes, the next panel load
   can say which stage it died in — a crash used to leave no trace at all.
   "done" means the last run finished (or returned an error) normally. */
function setLastStage(stage, info) {
  var rec = { stage: stage, when: new Date().toISOString() };
  if (info) { rec.engine = info.engine; rec.players = info.players; rec.sheets = info.sheets; rec.formats = info.formats; rec.design = info.design; }
  store("m1jersey_lastStage", rec);
}
function showLastStageWarning() {
  var last = loadStored("m1jersey_lastStage", null);
  if (!last || !last.stage || last.stage === "done") return;
  log("Previous run stopped at " + last.stage + " — Illustrator closed before it answered" +
    (last.engine ? " (engine " + last.engine + ", " + (last.players || "?") + " player(s)" + (last.sheets ? ", " + last.sheets + " sheets" : "") + (last.design ? ", design mode" : ", rectangle mode") + ")" : "") +
    ". Try the Safe test button (1 player, Classic, EPS only) and watch which stage it reaches.");
}

/* v3.8.6 (CRASH LOG): the host writes a crash-proof log to the user's
   Desktop (M1JerseyEngine-RunLog.txt) — one line at a time, open-write-
   close, so a line written before Illustrator dies is already on disk.
   v3.8.7 (LOGGER): the write is a real append (mode "a" — the v3.8.6
   "e" mode overwrote the file from byte 0), every write is self-checked
   (the file must have grown), and each run ALSO gets its own file
   (M1JerseyEngine-RunLog-YYYY-MM-DD-HHMMSS-N.txt — the number at the end
   is a per-process counter, added in v3.8.26, so two runs in the same
   second never share a file) next to the main log.
   Panel side: hostLog() sends a line to the host BEFORE each staged
   call; the live run card polls M1JerseyProgress (in-memory, no file
   I/O) and shows the same stage / sheet / player / last-line the log
   file gets. The card dies with Illustrator if it crashes — the Desktop
   log file is the record that survives; the card is for watching live. */
var M1_LOG_PATH = "Desktop\\M1JerseyEngine-RunLog.txt";
var M1_LOG_RUN_PATH = ""; // v3.8.7: this run's own log file (per-run, next to the main log)
var loggingOn = loadStored("m1jersey_logging", true);
var runCardPoll = null, runCardLastLine = "", runCardMinimised = false;
/* v3.9.84 (D12): the run-card poll used to swallow a failing Progress
   answer in silence (`if (!out || !out.ok) return;` — no counter, no
   card text change), so a run whose host had stopped answering left the
   card sitting on its last good line until the 120 s guard fired. Now
   the poll counts consecutive failed answers and says so on the card in
   plain words; after 10 in a row (5 s at the 500 ms poll interval —
   well inside the 120 s guard) it stops polling and reports the run
   state as unknown with the log path, instead of leaving the card
   stuck. A good answer resets the counter and restores the last good
   line. The poll interval, the 120 s guard and the Progress host call
   are unchanged; a run that later finishes still overwrites the card
   through finish(), and the 120 s guard still fires if the staged
   calls never answer. The bound is a window-visible var so tests can
   lower it (the v3.9.50 test-timeout pattern); the shipped bound is 10. */
var runCardProgressFails = 0;
var RUN_CARD_PROGRESS_FAIL_LIMIT = 10;
function runCardProgressFailed() {
  runCardProgressFails++;
  var n = runCardProgressFails;
  if (n >= RUN_CARD_PROGRESS_FAIL_LIMIT) {
    stopRunCardPoll();
    setRunCard("Run", 0, 0, "", "Progress check failed " + n + " times — the run state is unknown. The run may still be going in Illustrator; check the log at " + M1_LOG_PATH + " before pressing START again.", "error");
    log("Progress check failed " + n + " times in a row — stopped polling; the run state is unknown. The run may still be going in Illustrator; check the log at " + M1_LOG_PATH + " before pressing START again.");
  } else {
    var lastEl = el("runCardLast");
    if (lastEl) lastEl.textContent = "Progress check failed (" + n + ") — the run may still be going; check the log.";
    log("Progress check failed (" + n + ") — the run may still be going; check the log.");
  }
}
/* v3.9.36 (retry-failed chunks, from Md.'s JerseyAutomator v1.0 retry-failed
   flow, read 2026-11-24): the Automator re-runs only its failed players
   (runRows(S.failed.slice())) — M1's unit of failure is the chunk, not
   the player (many players share one sheet), so the retry re-runs only
   the failed chunk(s) of a split order, never the chunks already
   exported. retryState holds { fromChunk, plan, resume } for the run
   that just failed; resume is a closure made inside startEngine (it
   needs that run's opts/plan/chain), and the run-card button below calls
   it. Null means no retry is offered — a fully successful run, an
   unsplit failure (no clean part to skip), and a fresh START all clear
   it. The button lives on the existing run card (no new panel section);
   it is hidden unless a retry is armed. */
var retryState = null;
function showRetryButton(label) { var b = el("btnRunCardRetry"); if (b) { b.textContent = label; b.hidden = false; } }
function hideRetryButton() { var b = el("btnRunCardRetry"); if (b) b.hidden = true; }
/* v3.10.3 (mid-run Cancel, top-5 item 4, Automator guide §2.4): the
   guide checks a cancel flag before every player; M1's run is staged
   Pack/Draw/Export, so the flag is checked between stages instead.
   The panel never aborts a host call already in flight — it stops
   issuing the next stage and calls the existing stopRun cleanup, which
   names the stage reached. A Stop press while no run is in progress
   does nothing (the button is hidden then, and the handler guards on
   `running` too); pressing it twice logs once. The flag resets at the
   next showRunCard, i.e. at every run start. No "Stop at the first
   error" option in this version — Cancel only, that is a separate
   decision for later. */
var runCancelRequested = false;
function showStopButton() { var b = el("btnRunCardStop"); if (b) { b.hidden = false; b.disabled = false; } }
function hideStopButton() { var b = el("btnRunCardStop"); if (b) b.hidden = true; }
function requestRunCancel() {
  if (!running) return;
  if (runCancelRequested) return;
  runCancelRequested = true;
  log("Stop pressed — the run will stop after the current stage finishes. Nothing already drawn or exported is undone.");
  setStatus("Stopping… — the run will stop after the current stage finishes.", 0);
  var last = el("runCardLast");
  if (last) last.textContent = "Stopping… — the run will stop after the current stage finishes.";
  var b = el("btnRunCardStop");
  if (b) b.disabled = true;
}
function hostLog(stage, text) {
  if (!loggingOn) return;
  try { callJsx("M1JerseyLog", { stage: stage, text: text, logging: true }, function () {}); } catch (e) {}
}
/* v3.8.101 (S4-L8): the run card carries the original's "check the output
   files" warning. It is a static line in the card markup (index.html,
   #runCardWarn), not text set by setRunCard — so it is there on EVERY
   completed run, success or failure, and during the run too, instead of
   appearing only when something goes wrong. The operator is reminded to
   verify the exported files rather than trusting the "Exported" message
   alone (the scan's TIFF failure S4-H2 was silent). No JS touches it. */
function setRunCard(stage, sheet, totalSheets, player, lastLine, done) {
  var card = el("runCard"); if (!card) return;
  var label = (stage === "Pack") ? "Packing" : (stage === "Draw") ? "Drawing sheets" : (stage === "Export") ? "Exporting" : (stage === "Run") ? "Running" : (stage || "Running");
  el("runCardTitle").textContent = (done === true) ? "Done ✓" : (done === "error") ? "Stopped" : label + "…";
  el("runCardStage").textContent = label;
  el("runCardSheet").textContent = (sheet && totalSheets) ? ("Sheet " + sheet + "/" + totalSheets) : "—";
  el("runCardPlayer").textContent = player || "—";
  if (lastLine != null && lastLine !== "") el("runCardLast").textContent = lastLine;
  el("runCardPath").textContent = M1_LOG_PATH;
}
function showRunCard() {
  var card = el("runCard"); if (!card) return;
  card.hidden = false;
  applyRunCardMin();
  runCardLastLine = "";
  /* v3.10.3: every run start resets the cancel flag and shows the Stop
     button — showRunCard is the one place all three run starts (staged,
     Lite, retry resume) go through. */
  runCancelRequested = false;
  showStopButton();
  setRunCard("Pack", 0, 0, "", "Starting…", false);
}
function stopRunCardPoll() { if (runCardPoll) { clearInterval(runCardPoll); runCardPoll = null; } }
/* v3.10.13 (P-B2-1, deep audit 2026-11-27): closing the run card
   mid-run used to hide the card AND stop the poll forever — finish()
   never re-showed it or restarted the poll, so no progress ever came
   back, and the "Retry failed chunks" button (which lives on the card)
   sat on a hidden card after a split run failed. Now the card's X
   minimises the card to its existing 300px minimised form while a run
   is live (the header still shows the live stage title and the poll
   keeps ticking) instead of hiding it; closing it with no run live
   still hides it, as before. finish()/stopRun() re-show the card
   (un-hidden AND un-minimised, so the Retry button in the body is
   visible and clickable) whenever a retry is armed. The completion
   modal still opens on success, the status line still reports errors,
   and START stays disabled until the run finishes — none of that
   changed. The phone-overlap fix (C-P2-3) is a separate version and
   is NOT folded in here. */
function hideRunCard() {
  var card = el("runCard");
  if (running) {
    /* A run is live: minimise, do not hide, and keep the poll going —
       the operator dismissed the card, not the run. */
    runCardMinimised = true;
    if (card) card.hidden = false;
    applyRunCardMin();
    return;
  }
  if (card) card.hidden = true; stopRunCardPoll();
}
/* v3.10.13 (P-B2-1): bring the card back fully — un-hidden and
   un-minimised — so the Retry button in its body can be seen and
   pressed. Called from finish()/stopRun() only when a retry is armed. */
function reshowRunCard() {
  var card = el("runCard");
  if (card) card.hidden = false;
  runCardMinimised = false;
  applyRunCardMin();
}
/* v3.9.55 (Md. 2026-11-25): the minimised card is narrower — one
   place owns the minimised state (class + body + button text); showRunCard
   and the minimise button both use it. */
function applyRunCardMin() {
  var card = el("runCard");
  if (card) card.classList.toggle("minimised", runCardMinimised);
  el("runCardBody").hidden = runCardMinimised;
  var minBtn = el("btnRunCardMin");
  if (minBtn) minBtn.textContent = runCardMinimised ? "+" : "–";
}
function startRunCardPoll() {
  stopRunCardPoll();
  runCardProgressFails = 0;
  runCardPoll = setInterval(function () {
    try {
      callJsx("M1JerseyProgress", {}, function (out) {
        if (!out || !out.ok) { runCardProgressFailed(); return; }
        /* v3.9.84 (D12): a good answer clears the failure count — and
           restores the last good line, which a failure message may have
           overwritten on the card (a good answer carrying a new line
           overwrites it anyway below; this covers a good answer that
           carries no new line). */
        if (runCardProgressFails > 0) {
          runCardProgressFails = 0;
          var rl = el("runCardLast");
          if (rl && runCardLastLine) rl.textContent = runCardLastLine;
        }
        if (out.path) { M1_LOG_PATH = out.path.replace(/\//g, "\\"); el("runCardPath").textContent = M1_LOG_PATH; }
        /* v3.8.7 (LOGGER): show this run's own log file too, and warn
           on the card when a write's self-check failed (the run is still
           saved in the per-run file).
           v3.9.32 (logging, test 2): show the per-run path only while it
           is actually receiving lines (runOk is not false), and advise
           "use the per-run file" only once a per-run write has actually
           succeeded AFTER the main failure (runLive true) — test 2 proved
           the old advice wrong: a dead logger starves BOTH files, so the
           per-run file held nothing. When both files failed, say so
           plainly and do not present the per-run file as the live record. */
        if (out.runPath && out.runOk !== false) {
          M1_LOG_RUN_PATH = out.runPath.replace(/\//g, "\\");
          var rp = el("runCardRunPath");
          if (rp) rp.textContent = "This run: " + M1_LOG_RUN_PATH.split("\\").pop();
        } else if (out.runPath) {
          var rp0 = el("runCardRunPath");
          if (rp0) rp0.textContent = "";
        }
        if (out.logOk === false && out.runLive === true) {
          var rp2 = el("runCardRunPath");
          if (rp2) rp2.textContent = (rp2.textContent ? rp2.textContent + " " : "") + "(main log write failed — use the per-run file)";
        } else if (out.logOk === false && out.mainOk === false && out.runOk === false) {
          var rp3 = el("runCardRunPath");
          if (rp3) rp3.textContent = (rp3.textContent ? rp3.textContent + " " : "") + "(logging failed for this run — neither log file is receiving lines)";
        }
        var last = out.last;
        if (!last) return;
        var line = (last.stamp ? last.stamp + " " : "") + "[" + last.stage + "] " + last.text;
        if (line === runCardLastLine) return; // text only, at most once per step
        runCardLastLine = line;
        /* v3.8.54 (M5): the polled host line joins the panel log too.
           Before this, runLog held only panel-side lines (START line,
           completion summary) — Copy log sent those and NOT ONE host
           m1Log line: no per-stage Draw lines, no export paths, so
           after a second run the pasted log did not even show the _2
           filenames that were written. The Desktop file is the
           diagnostic record Md. is asked to send, so each new polled
           line is logged here (log() pushes to runLog and refreshes
           the Command Center box, so the host lines show live too).
           The dedupe above keeps each line to one copy. Note the poll
           samples the latest line every 500 ms — lines the host writes
           between two polls are not captured; the Desktop file remains
           the complete record. */
        log(line);
        setRunCard(last.stage, last.sheet, last.totalSheets, last.player, line, false);
      });
    } catch (e) { runCardProgressFailed(); } /* v3.9.84 (D12): a bridge throw is a failed Progress check too — no answer at all, same silent card without it. */
  }, 500);
}

/* Blood group: "A+", "B-", "O+", "AB+" … also accepts "A+ve", "A POSITIVE".
   Returns the group or "" when there is none / it is not a real group.
   The Blood count in the stats is how many players have a valid group that
   was successfully included — a player with no blood data, or bad blood
   data, does not count. */
function normBlood(v) {
  var s = String(v == null ? "" : v).toUpperCase().replace(/\s+/g, "");
  s = s.replace("POSITIVE", "+").replace("NEGATIVE", "-").replace(/VE$/, "");
  return /^(A|B|AB|O)[+-]$/.test(s) ? s : "";
}

/* Settings — roll width, Short Pant / Trouser lengths.
   Saved on this computer only, sent to the host with every run. */
/* v3.10.132 (fourth re-pass P3-13): stored length sanitiser — a
   non-numeric, negative or out-of-range value falls back to its
   default instead of flowing into the UI and the run payload. Numeric
   strings coerce ("42" -> 42, like the host); anything else,
   including "", falls back. Ranges match the host/modal rules. */
function m1SaneLength(v, def, min, max) {
  var n = (typeof v === "number") ? v : (typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);
  if (isNaN(n) || n < min || n > max) return def;
  return n;
}
/* v3.10.135 (fifth re-pass P3-7): m1SaneLength coerces a clean numeric
   string to a number ("1.5" -> 1.5) — fine for the lengths it guards,
   but the per-side gaps, the collar length and the accessory gaps keep
   a clean numeric string as-is (the host coerces it, and the probes
   pin the string form), so a value is only replaced when it is not a
   number or is outside its range. */
function m1SaneLengthKeep(v, def, min, max) {
  if (typeof v === "number") { if (!isNaN(v) && v >= min && v <= max) return v; return def; }
  if (typeof v === "string" && v.trim() !== "") { var n = Number(v); if (!isNaN(n) && n >= min && n <= max) return v; }
  return def;
}
/* v3.10.141 (seventh re-pass P3-10): accessory quantities follow the
   host's accQty rule (host/index.jsx:7393) -- a whole number, 0-99,
   default 0. parseInt, like the host: NaN or a negative becomes 0, a
   value over 99 is capped at 99, a decimal is truncated to its whole
   part (2.7 -> 2), and a clean numeric string becomes its number. */
function m1SaneQty(v) {
  var n = parseInt(v, 10);
  if (isNaN(n) || n < 0) return 0;
  return Math.min(99, n);
}
var settings = loadStored("m1jersey_settings", { rollWidthIn: 63, shortPantLen: 12, trouserLen: 30, bloodOn: true, fabricType: "", fabricLengthIn: 72, aiEmbedLinks: true, aiPdfCompatible: true, outlineTextOnSave: false });
/* v3.10.123 (re-pass2 P3-5): typeof [] === "object", so a stored JSON array slipped past this guard and left rollWidthIn undefined — the fabric-width field rendered blank while Media showed 63, and Save-my-defaults wrote the array back, self-perpetuating. An array is not valid settings, so it falls back to the defaults like every other non-object (reloadSession already guards the same way). */
if (!settings || typeof settings !== "object" || Array.isArray(settings)) settings = { rollWidthIn: 63, shortPantLen: 12, trouserLen: 30, bloodOn: true, fabricType: "", fabricLengthIn: 72, aiEmbedLinks: true, aiPdfCompatible: true, outlineTextOnSave: false }; // v3.8 (M12)
if (typeof settings.fabricLengthIn !== "number" || isNaN(settings.fabricLengthIn)) settings.fabricLengthIn = 72; /* v3.9.62: the printed piece length for the block area (12–220 in) */
/* v3.10.132 (fourth re-pass P3-13): the other stored lengths get the
   same treatment fabricLengthIn already had — a corrupt value falls
   back to its default in memory, so the fields show the default (not
   blank) and the payload carries a number the host accepts. */
settings.rollWidthIn = m1SaneLength(settings.rollWidthIn, 63, 24, 120);
settings.shortPantLen = m1SaneLength(settings.shortPantLen, 12, 4, 30);
settings.trouserLen = m1SaneLength(settings.trouserLen, 30, 10, 48);
/* v3.9.58: fabric size + fabric type — the user types their fabric's
   usable width (after the edges/selvage) in the Fabric row on the main
   panel; that one number drives the packing on any printer. No printer
   knowledge, no detection, no printer names anywhere in the UI. The
   fabric picker is only a shortcut that fills the width — the user can
   always type their own number after, which switches the picker back
   to Custom. Widths are the suggested CUTTABLE widths from the fabric
   research (fabric-types-2026-11-25.md): a 63-in roll is usually about
   61 in usable (the same ~2-in selvage loss as the sourced 60-in roll
   at ~58 in usable). A picked fabric's note shows under the row; a picked
   fabric's warning stays visible while that fabric is selected and
   never blocks a run. */
var FABRIC_TYPES = {
  "poly-interlock": { width: 58, note: "The standard. Brightest, permanent print." },
  "poly-mesh": { width: 58, note: "Breezier; keep small text above 8 mm." },
  "poly-spandex": { width: 58, note: "Stretchy — pieces can shift; needs polyester 85% or more." },
  "poly-cotton": { width: 58, warn: "This blend is only 65% polyester, so sublimation colours will look faded next to 100% polyester. It will print — just not as bright." },
  "cotton": { width: 58, warn: "This fabric is 100% cotton. Sublimation ink cannot bond to cotton — the print will look fine off the press and wash out. Use DTG, screen printing or DTF for cotton, or switch to a polyester fabric for sublimation." },
  "nylon": { width: 58, warn: "Nylon sublimates weakly and melts easily — press cooler (320–350 °F) and expect softer colours that fade faster than polyester." },
  "poly-voile": { width: 54, note: "Not a jersey fabric — scarves/veils only." },
  "cotton-voile": { width: 54, warn: "This fabric is 100% cotton. Sublimation ink cannot bond to cotton — the print will look fine off the press and wash out. Use DTG, screen printing or DTF for cotton, or switch to a polyester fabric for sublimation." }
};
var FABRIC_DEFAULT_HINT = "A 63-in roll is usually about 61 in usable.";
function fabricTypeInfo(key) { return FABRIC_TYPES[key] || null; }
/* v3.9.58: render the Fabric row from settings — the row and the Run
   Settings Roll width are the same setting (settings.rollWidthIn), so
   both stay in sync through this one function. If the stored width no
   longer matches the picked fabric's width (e.g. it was changed in Run
   Settings), the picker falls back to Custom. */
function renderFabricRow() {
  var w = el("numFabricWidth"), l = el("numFabricLen"), s = el("selFabricType"), hint = el("fabricHint"), warn = el("fabricWarn");
  if (!w || !s) return;
  var info = fabricTypeInfo(settings.fabricType);
  if (info && info.width !== settings.rollWidthIn) { settings.fabricType = ""; info = null; saveSettings(); }
  /* v3.9.75 (D5): the row takes the current preview unit (Inch /
     Meter / Centimeter / Yard / Feet, remembered like the preview
     toggle) and converts to inches internally — the same
     arrangeInToUnit / arrangeUnitToIn / arrangeFmtUnit the arrange
     bar already uses, so typing 160 in Centimeter mode lands at
     63.0 in instead of being silently clamped to 24 in. Switching
     the unit only re-renders the display; the stored inches never
     change. The min/max/step follow the unit too, so the browser
     never range-blocks a Centimeter value against the 24–120 in limits.
     v3.10.27 (W8): the Fabric LENGTH input is the second writer of
     the sheet length (same setting as Media Control's Sheet length);
     the [In|cm] seg beside it is the size-unit switch, shared with
     the Media Control pair — its state is synced in applyMediaInputs
     and here, so both segs always agree. */
  w.value = arrangeFmtUnit(arrangeInToUnit(settings.rollWidthIn));
  var wr = unitRange(24, 120);
  w.min = wr.min; w.max = wr.max; w.step = wr.step;
  if (l) {
    l.value = arrangeFmtUnit(arrangeInToUnit(mediaSettings.sheetLen));
    var lr = unitRange(10, 220);
    l.min = lr.min; l.max = lr.max; l.step = lr.step;
  }
  syncSizeSegs();
  s.value = settings.fabricType || "";
  if (hint) hint.textContent = (info && info.note) ? info.note : FABRIC_DEFAULT_HINT;
  if (warn) {
    if (info && info.warn) { warn.textContent = info.warn; warn.hidden = false; }
    else { warn.textContent = ""; warn.hidden = true; }
  }
  if (arrangeState) { arrangeState.frameWIn = settings.rollWidthIn || 63; renderArrangeFabric(); } /* v3.9.62: the arrange bar's Width × Height and fabric picker mirror the main fabric row — the frame width IS the fabric-row width */
}
/* v3.10.27 (W8): keep the two size-unit segs (Media Control pair +
   fabric row) and the gap-unit seg in sync with the settings they
   switch. The size segs share ONE setting — previewUnit — so both
   show the same side on; when the unit is Meter/Yard/Feet (set from
   the arrange bar), neither In nor cm is on, and the unit spans
   (muCollar, fabric row) still show it. The gap seg has its own
   setting, gapUnit. Called from applyMediaInputs + renderFabricRow,
   so every re-render agrees. */
function syncSizeSegs() {
  document.querySelectorAll(".size-seg button").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-u") === previewUnit);
  });
}
function syncGapSeg() {
  document.querySelectorAll("#gapSeg button").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-u") === gapUnit);
  });
}
/* v3.10.27 (W8): the Reuse-artboard note — "First sheet is your
   artboard — 63 in tall." — shown only while the Reuse checkbox is
   ticked. The height is the design file's artboard height
   (mediaSettings.canvasIn, from the scan or the stored value), shown
   in the current size unit. The host never reads canvasIn; the note
   is the only place the panel shows it now that the Artboard height
   field is gone from Media Control. */
function renderReuseNote() {
  var note = el("reuseArtboardNote"), box = el("chkReuseArtboard");
  if (!note || !box) return;
  note.textContent = "First sheet is your artboard — " + arrangeFmtUnit(arrangeInToUnit(mediaSettings.canvasIn)) + " " + arrangeUnitLabel() + " tall.";
  note.hidden = !box.checked;
}
/* v3.7 Media Control: media width, gap, artboard height, and collar/neck/cuff/rib
   quantity + gap. All remembered on this computer. The GAP and the SHEET
   LENGTH feed the packing (the gap is the space between pieces for every
   engine; the sheet length caps how tall a sheet may grow); the collar/neck/cuff/rib
   gaps are recorded for the shop's reference and shown in the run summary — they do not change the
   packing, and nothing here claims they do. v3.10.10 (P-B1): the MEDIA
   WIDTH is the exception — it IS the fabric width now, one source of
   truth (settings.rollWidthIn): typing in either field moves the other,
   and the run packs to it. Its label used to say "reference only" while
   the field still sent a second width the run ignored. v3.9.58: the card
   labels said so — "Media width (in) — reference only" and "Artboard
   height (in) — from file". v3.10.27 (W8): the Artboard height FIELD is
   gone from Media Control — it read the same as the Sheet length and
   looked like a second height for one sheet; the height itself is still
   read from the file (mediaSettings.canvasIn) and shown only as the
   Reuse-artboard note in the last card. v3.8.85 (S4-M8): the collar
   LENGTH (collarIn, inches — the original's Collar field) and the
   collar/neck/cuff/rib quantities ARE rendered now — as an accessories
   sheet (ACCESSORIES_1) with the collar solid — so they are no longer
   reference-only. */
/* v3.8 (M11): gapUserSet distinguishes "the user set a gap" from the
   0.5 in default. Only a user-set gap is sent to the host; otherwise the
   host keeps each engine's own default (0.25 in Canvas/Max Fill,
   0.5 in Classic/Nesting). */
var mediaSettings = Object.assign({ width: 63, gap: 0.5, gapUserSet: false, gapPerSide: false, gapTop: 0.5, gapRight: 0.5, gapBottom: 0.5, gapLeft: 0.5, canvas: false, canvasIn: 63, canvasFromFile: false, sheetLen: 220,
  collarQty: 0, collarIn: 0, collarGap: 0.5, neckQty: 0, neckGap: 0.5, cuffQty: 0, cuffGap: 0.5, ribQty: 0, ribGap: 0.5 },
  (settings.media && typeof settings.media === "object") ? settings.media : {});
/* v3.10.54 (P3-B1): the flag is NOT in the defaults above on purpose — a
   copy saved before this version has per-side values but no flag, and a
   default of false would hide that, so the inference below could never
   fire. Infer it here: any side that differs from the single gap is
   proof the sides were seeded and then edited, so they count as seeded;
   sides all equal to the gap (fresh load, or seeded and never edited)
   count as never seeded, so the next tick still seeds from the gap. */
if (mediaSettings.gapPerSideSeeded === undefined) {
  mediaSettings.gapPerSideSeeded = (mediaSettings.gapTop !== mediaSettings.gap || mediaSettings.gapRight !== mediaSettings.gap || mediaSettings.gapBottom !== mediaSettings.gap || mediaSettings.gapLeft !== mediaSettings.gap);
}
settings.media = mediaSettings;
/* v3.10.132 (fourth re-pass P3-13): the stored media lengths get the
   same treatment — a sheet length outside 10-220 in falls back to
   220, and a gap that is not a number stops counting as user-set, so
   the payload sends null for it (the host default applies) instead of
   the corrupt value. */
mediaSettings.sheetLen = m1SaneLength(mediaSettings.sheetLen, 220, 10, 220);
(function () {
  var gap132 = (typeof mediaSettings.gap === "number") ? mediaSettings.gap : (typeof mediaSettings.gap === "string" && mediaSettings.gap.trim() !== "" ? Number(mediaSettings.gap) : NaN);
  /* v3.10.135 (fifth re-pass P3-7): the single gap had no upper bound
     — 999 and "2.5" flowed into the payload. An out-of-range gap is
     corrupt the same way a non-numeric one is, so it falls back to
     0.5 and stops counting as user-set. */
  if (isNaN(gap132) || gap132 < 0 || gap132 > 2) { mediaSettings.gap = 0.5; mediaSettings.gapUserSet = false; }
  else mediaSettings.gap = gap132;
})();
/* v3.10.135 (fifth re-pass P3-7): the v132 sanitiser above covered the
   sheet length and the single gap only — the per-side gaps, the collar
   length, the accessory gaps and the canvas artboard height flowed raw
   from storage into the payload and the fields, and boot re-saved them,
   so a corrupt value self-perpetuated on disk. They get the same
   treatment here: a non-numeric or out-of-range value falls back to
   its default (a clean numeric string is kept — the host coerces it).
   Per-side gaps 0-2 (default 0.5), collar length 0-220 (default 0),
   accessory gaps 0-5 (default 0.5), canvas height numeric (default
   63). Boot persists the sanitised copy, so the disk copy heals too. */
mediaSettings.gapTop = m1SaneLengthKeep(mediaSettings.gapTop, 0.5, 0, 2);
mediaSettings.gapRight = m1SaneLengthKeep(mediaSettings.gapRight, 0.5, 0, 2);
mediaSettings.gapBottom = m1SaneLengthKeep(mediaSettings.gapBottom, 0.5, 0, 2);
mediaSettings.gapLeft = m1SaneLengthKeep(mediaSettings.gapLeft, 0.5, 0, 2);
mediaSettings.collarIn = m1SaneLengthKeep(mediaSettings.collarIn, 0, 0, 220);
mediaSettings.collarGap = m1SaneLengthKeep(mediaSettings.collarGap, 0.5, 0, 5);
mediaSettings.neckGap = m1SaneLengthKeep(mediaSettings.neckGap, 0.5, 0, 5);
mediaSettings.cuffGap = m1SaneLengthKeep(mediaSettings.cuffGap, 0.5, 0, 5);
mediaSettings.ribGap = m1SaneLengthKeep(mediaSettings.ribGap, 0.5, 0, 5);
mediaSettings.canvasIn = m1SaneLengthKeep(mediaSettings.canvasIn, 63, 0, 1000);
mediaSettings.collarQty = m1SaneQty(mediaSettings.collarQty);
mediaSettings.neckQty = m1SaneQty(mediaSettings.neckQty);
mediaSettings.cuffQty = m1SaneQty(mediaSettings.cuffQty);
mediaSettings.ribQty = m1SaneQty(mediaSettings.ribQty);
function saveSettings() { store("m1jersey_settings", settings); }
/* v3.10.10 (P-B1): ONE fabric width — settings.rollWidthIn is the
   source of truth and mediaSettings.width mirrors it, so the screen
   never shows a width the run ignores. Every writer of either width
   goes through here: the fabric row, the fabric picker, the arrange
   bar, the Run Settings modal, the Media width input, the file scan,
   and the saved-defaults layering. The value is clamped to the
   24–120 in fabric range and rounded to 0.1 in, like the fabric-row
   handler already did. */
function setFabricWidthIn(w) {
  /* v3.10.78 (P3-B4, section audit): an empty field parses to NaN — keep
     the stored width instead of jumping to the 63 default. */
  if (isNaN(w)) return settings.rollWidthIn;
  var v = Math.round(Math.min(120, Math.max(24, w)) * 10) / 10;
  settings.rollWidthIn = v;
  mediaSettings.width = v;
  settings.media = mediaSettings;
  saveSettings();
  return v;
}
/* v3.10.27 (W8): ONE sheet length — mediaSettings.sheetLen is the
   setting, and the Fabric length input in the fabric row is its second
   writer (the Media Control Sheet length input is the first). Both
   writers go through here: clamped to the 10–220 in cap, rounded to
   0.1 in, like the width helper above. */
function setSheetLenIn(l) {
  /* v3.10.78 (P3-B4, section audit): an empty field parses to NaN — keep
     the stored length instead of jumping to the 220 cap. */
  if (isNaN(l)) return mediaSettings.sheetLen;
  var v = Math.round(Math.min(220, Math.max(10, l)) * 10) / 10;
  mediaSettings.sheetLen = v;
  settings.media = mediaSettings;
  saveSettings();
  return v;
}
/* v3.10.10 (P-B1): a copy saved before this version can hold
   media.width 60 beside rollWidthIn 63 — reconcile once at load, so
   the stored media width never disagrees with the roll width. */
mediaSettings.width = settings.rollWidthIn || 63;
/* v3.10.2 (save-my-defaults, top-5 item 3, Automator guide Step 11):
   the panel's own saved defaults — ONE localStorage key holding a copy
   of the current settings. Reset (v3.9.55) still clears the stored
   settings, but it layers these over the fresh-load defaults instead
   of throwing the setup away; "Forget my defaults" deletes the key.
   The saved copy is settings only — the player list is current work,
   not settings, so it is never saved here and Reset still restores
   the 15-player sample. Kids Nesting / Reuse artboard are per-run
   toggles, not stored settings, so they are not in the copy either. */
var M1_USER_DEFAULTS_KEY = "m1jersey_user_defaults";
function collectUserDefaults() {
  var ud = {};
  ud.theme = theme; ud.lang = lang; ud.engine = engine;
  ud.previewUnit = previewUnit; ud.classicView = classicView;
  ud.gapUnit = gapUnit; ud.uiColor = uiColor; /* v3.10.107 (DC-P2-20, deep check): save-my-defaults (v3.10.2) dropped these two — a saved-and-restored session lost the gap unit and the UI colour. */
  ud.stepByStep = stepByStep; ud.loggingOn = loggingOn;
  ud.saveFolder = saveFolder; ud.targetLayer = targetLayer;
  ud.bloodOn = bloodOn; ud.designOn = designOn; ud.designSet = designSet;
  try { ud.settings = JSON.parse(JSON.stringify(settings)); } catch (e) { ud.settings = null; }
  ud.formats = selectedFormats();
  var dpiEl = el("numDpi"); ud.dpi = dpiEl ? (parseInt(dpiEl.value, 10) || 300) : 300;
  var tc = el("txtClient"); ud.client = tc ? tc.value : "M1 Jersey";
  var tf = el("txtFolder"); ud.folder = tf ? tf.value : "TEAM 01";
  var sr = el("txtSizeRatios"); ud.ratiosLeft = sr ? sr.value : "";
  var ar = el("txtAORatios"); ud.ratiosRight = ar ? ar.value : "";
  return ud;
}
function loadUserDefaults() {
  var v = loadStored(M1_USER_DEFAULTS_KEY, null);
  return (v && typeof v === "object" && !Array.isArray(v)) ? v : null;
}
/* v3.10.122 (re-pass2 P2-2): the display keys Reset clears - theme,
   language, engine, formats, DPI, Classic view, Step-by-step, logging,
   save folder, target layer, preview unit, gap unit, UI colour. When
   none of them holds a stored value - the post-Reset state, even after
   a settings save recreated m1jersey_settings - the saved defaults are
   the only copy of those values left. A key counts as present only
   when it yields a real stored value, so a missing key or a stored
   null (the UI colour reset stores null) both count as absent. */
var M1_DISPLAY_KEYS = ["m1jersey_theme", "m1jersey_lang", "m1jersey_engine", "m1jersey_formats", "m1jersey_dpi", "m1jersey_classic_view", "m1jersey_step_by_step", "m1jersey_logging", "m1jersey_save_folder", "m1jersey_target_layer", "m1jersey_preview_unit", "m1jersey_gap_unit", "m1jersey_uicolor"];
/* v3.10.132 (fourth re-pass P3-12): per-key display merge. The boot
   and reloadSession layering calls set this flag before calling
   applyUserDefaults and reset it right after; while it is on, a
   display value layers only when its own stored key is absent — a
   stored key wins for its own value only. Reset's own layering call
   does not set it (Reset clears the display keys after layering). */
var m1MergeDisplayPerKey = false;
function m1DisplayStored(key) {
  return m1MergeDisplayPerKey && loadStored(key, null) !== null;
}
function userDefaultsSummary(ud) {
  if (!ud) return "";
  var w = (ud.settings && typeof ud.settings.rollWidthIn === "number") ? ud.settings.rollWidthIn : null;
  return "fabric " + (w != null ? w + " in" : "?") + ", " + (ud.engine || "?") + " engine, folder " + (ud.folder || "?");
}
function userDefaultsNoteText() {
  var ud = loadUserDefaults();
  if (!ud) return "No saved defaults yet \u2014 Reset goes back to the fresh-load defaults. Press \u201cSave current settings as my defaults\u201d below to remember this setup.";
  return "Your saved defaults: " + userDefaultsSummary(ud) + ", client " + (ud.client || "?") + " \u2014 Reset restores these. Press \u201cForget my defaults\u201d below to clear them.";
}
function saveUserDefaults() {
  var ud = collectUserDefaults();
  store(M1_USER_DEFAULTS_KEY, ud);
  var msg = "Saved as my defaults: " + userDefaultsSummary(ud) + ", client " + (ud.client || "?") + ". Reset will restore these.";
  setStatus(msg, 0); log(msg);
  return ud;
}
function forgetUserDefaults() {
  if (!loadUserDefaults()) { setStatus("No saved defaults to forget \u2014 Reset already goes back to the fresh-load defaults.", 0); log("Forget my defaults: nothing was saved."); return false; }
  try { localStorage.removeItem(M1_USER_DEFAULTS_KEY); } catch (e) {}
  setStatus("Forgot my defaults \u2014 Reset goes back to the fresh-load defaults again.", 0);
  log("Forgot my defaults: the saved defaults are cleared. Reset goes back to the fresh-load defaults again.");
  return true;
}
function applyUserDefaults(ud, displayOnly) {
  /* Layer saved defaults over the fresh-load defaults Reset just
     restored. Saved values win where present; anything not saved
     keeps the fresh-load value (a partial saved copy layers cleanly).
     In-memory vars first, then the visible controls, then the
     re-renders — the same order Reset's own steps use. Returns true
     when a saved copy was applied, false when there is none.
     With displayOnly, only the display values layer — settings,
     blood, design and the ratio boxes stand (the last session wins
     for those). */
  if (!ud || typeof ud !== "object" || Array.isArray(ud)) return false;
  if (!m1DisplayStored("m1jersey_theme") && typeof ud.theme === "string" && ud.theme) theme = ud.theme;
  if (!m1DisplayStored("m1jersey_lang") && typeof ud.lang === "string" && ud.lang) lang = ud.lang;
  if (!m1DisplayStored("m1jersey_engine") && typeof ud.engine === "string" && ["classic", "nesting", "canvas", "maxfill", "lite"].indexOf(ud.engine) >= 0) engine = ud.engine;
  if (!m1DisplayStored("m1jersey_preview_unit") && typeof ud.previewUnit === "string" && ["in", "m", "cm", "yd", "ft"].indexOf(ud.previewUnit) >= 0) previewUnit = ud.previewUnit;
  if (!m1DisplayStored("m1jersey_gap_unit") && typeof ud.gapUnit === "string" && ["in", "cm"].indexOf(ud.gapUnit) >= 0) { gapUnit = ud.gapUnit; syncGapSeg(); } /* v3.10.107 (DC-P2-20) */
  if (!m1DisplayStored("m1jersey_uicolor") && typeof ud.uiColor === "string") { var restoredColor = validUiColor(ud.uiColor); if (restoredColor) uiColor = restoredColor; } /* v3.10.107 (DC-P2-20): restored BEFORE setTheme below, so applyTheme picks it up and sets the inline --brand. A pre-v107 saved copy has no such keys, so nothing is forced. */
  if (!m1DisplayStored("m1jersey_classic_view") && typeof ud.classicView === "boolean") classicView = ud.classicView;
  if (!m1DisplayStored("m1jersey_step_by_step") && typeof ud.stepByStep === "boolean") stepByStep = ud.stepByStep;
  if (!m1DisplayStored("m1jersey_logging") && typeof ud.loggingOn === "boolean") loggingOn = ud.loggingOn;
  if (!m1DisplayStored("m1jersey_save_folder") && typeof ud.saveFolder === "string" && ud.saveFolder) saveFolder = ud.saveFolder;
  if (!m1DisplayStored("m1jersey_target_layer") && typeof ud.targetLayer === "string" && ud.targetLayer) targetLayer = ud.targetLayer;
  if (!displayOnly && typeof ud.bloodOn === "boolean") bloodOn = ud.bloodOn;
  if (!displayOnly && typeof ud.designOn === "boolean") designOn = ud.designOn;
  if (!displayOnly && typeof ud.designSet === "string" && (ud.designSet === "half" || ud.designSet === "full")) designSet = ud.designSet;
  if (!displayOnly && ud.settings && typeof ud.settings === "object" && !Array.isArray(ud.settings)) {
    Object.keys(ud.settings).forEach(function (k) {
      if (k === "media" && ud.settings.media && typeof ud.settings.media === "object") {
        settings.media = Object.assign({}, settings.media, ud.settings.media);
        mediaSettings = settings.media;
      } else if (k === "media") {
        /* v3.10.139 (seventh re-pass P2-4): a stored defaults key with
           settings.media null fell through to this else arm and assigned
           settings.media = null, so the sanitiser below threw on
           mediaSettings.sheetLen and boot died silently. A null (or
           non-object) media is treated as absent — the default media
           stands, exactly as the :2121 object check already does for a
           present media object. */
      } else { settings[k] = ud.settings[k]; }
    });
    /* v3.10.139 (seventh re-pass P2-4, defence in depth): if any other
       path left settings.media null or non-object, heal it to an empty
       object before the sanitiser — the sanitiser below fills every
       media field with its default, so boot never throws here. */
    if (!settings.media || typeof settings.media !== "object" || Array.isArray(settings.media)) settings.media = {};
    mediaSettings = settings.media;
    /* v3.10.137 (sixth re-pass P3-2): the saved-defaults copy was merged
       raw above -- a corrupt stored media value (a non-numeric gap, a
       negative gap, a 999 length) flowed into the fields, the payload
       and, on the next save, back to disk, re-poisoning the key the
       v135 load sanitiser had just healed. The merged copy gets the
       same treatment the load sanitiser gives the settings copy: a
       non-numeric or out-of-range length falls back to its default
       (a clean numeric string is kept -- the host coerces it), and a
       corrupt single gap stops counting as user-set. */
    settings.rollWidthIn = m1SaneLength(settings.rollWidthIn, 63, 24, 120);
    settings.shortPantLen = m1SaneLength(settings.shortPantLen, 12, 4, 30);
    settings.trouserLen = m1SaneLength(settings.trouserLen, 30, 10, 48);
    mediaSettings.sheetLen = m1SaneLength(mediaSettings.sheetLen, 220, 10, 220);
    (function () {
      var gap137 = (typeof mediaSettings.gap === "number") ? mediaSettings.gap : (typeof mediaSettings.gap === "string" && mediaSettings.gap.trim() !== "" ? Number(mediaSettings.gap) : NaN);
      if (isNaN(gap137) || gap137 < 0 || gap137 > 2) { mediaSettings.gap = 0.5; mediaSettings.gapUserSet = false; }
      else mediaSettings.gap = gap137;
    })();
    mediaSettings.gapTop = m1SaneLengthKeep(mediaSettings.gapTop, 0.5, 0, 2);
    mediaSettings.gapRight = m1SaneLengthKeep(mediaSettings.gapRight, 0.5, 0, 2);
    mediaSettings.gapBottom = m1SaneLengthKeep(mediaSettings.gapBottom, 0.5, 0, 2);
    mediaSettings.gapLeft = m1SaneLengthKeep(mediaSettings.gapLeft, 0.5, 0, 2);
    mediaSettings.collarIn = m1SaneLengthKeep(mediaSettings.collarIn, 0, 0, 220);
    mediaSettings.collarGap = m1SaneLengthKeep(mediaSettings.collarGap, 0.5, 0, 5);
    mediaSettings.neckGap = m1SaneLengthKeep(mediaSettings.neckGap, 0.5, 0, 5);
    mediaSettings.cuffGap = m1SaneLengthKeep(mediaSettings.cuffGap, 0.5, 0, 5);
    mediaSettings.ribGap = m1SaneLengthKeep(mediaSettings.ribGap, 0.5, 0, 5);
    mediaSettings.canvasIn = m1SaneLengthKeep(mediaSettings.canvasIn, 63, 0, 1000);
    mediaSettings.collarQty = m1SaneQty(mediaSettings.collarQty);
    mediaSettings.neckQty = m1SaneQty(mediaSettings.neckQty);
    mediaSettings.cuffQty = m1SaneQty(mediaSettings.cuffQty);
    mediaSettings.ribQty = m1SaneQty(mediaSettings.ribQty);
    /* v3.10.10 (P-B1): a copy saved before this version can hold
       media.width 60 beside rollWidthIn 63 — the roll width wins. */
    mediaSettings.width = settings.rollWidthIn || 63;
    /* v3.10.128 (third re-pass P3-9): the settings branch used to
       re-derive all three from ud.settings with no presence/type
       check — a settings block without design keys (or with corrupt
       string values) silently wiped the valid top-level values
       applied just above. The top-level value now wins whenever it
       was provided and valid; the settings copy is only a fallback
       for a missing/invalid top-level key. (DEVIATION from the
       report's "present and right type" direction, forced by the
       probe: B1's settings block HAS bloodOn:true, present and
       boolean, while the valid top-level value is false — only
       top-level-wins satisfies that leg.) */
    if (typeof ud.bloodOn !== "boolean" && typeof settings.bloodOn === "boolean") bloodOn = settings.bloodOn;
    if (typeof ud.designOn !== "boolean" && typeof settings.designOn === "boolean") designOn = settings.designOn;
    if (!(typeof ud.designSet === "string" && (ud.designSet === "half" || ud.designSet === "full")) && typeof settings.designSet === "string" && (settings.designSet === "half" || settings.designSet === "full")) designSet = settings.designSet;
  }
  setTheme(theme);
  applyLanguage();
  if (!m1DisplayStored("m1jersey_formats") && Array.isArray(ud.formats)) {
    document.querySelectorAll(".fmt-option[data-fmt]").forEach(function (b) {
      var on = ud.formats.indexOf(b.getAttribute("data-fmt")) >= 0;
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  /* v3.10.109 (DC-P3-10, deep check): a saved out-of-range DPI was written back unclamped (saved 5000 showed 5000) — clamp the display to the same 72–1200 range (300 fallback) the stored-prefs path (v3.10.86) and saveFormatPrefs already use. collectUserDefaults still reads the field raw. */
  var dpi = el("numDpi"); if (dpi && !m1DisplayStored("m1jersey_dpi") && typeof ud.dpi === "number") dpi.value = String(Math.max(72, Math.min(1200, ud.dpi || 300)));
  syncEngineButtons();
  var box;
  box = el("chkClassicView"); if (box) box.checked = !!classicView;
  box = el("chkStepByStep"); if (box) box.checked = !!stepByStep;
  box = el("chkCrashLog"); if (box) box.checked = !!loggingOn;
  box = el("chkBloodGroup"); if (box) box.checked = !!bloodOn;
  box = el("chkUseDesign"); if (box) box.checked = !!designOn;
  refreshSingleSetUI();
  box = el("chkAiEmbedLinks"); if (box) box.checked = settings.aiEmbedLinks !== false;
  box = el("chkAiPdfCompatible"); if (box) box.checked = settings.aiPdfCompatible !== false;
  box = el("chkOutlineText"); if (box) box.checked = settings.outlineTextOnSave === true;
  var tc = el("txtClient"); if (tc && typeof ud.client === "string") tc.value = ud.client;
  var tf = el("txtFolder"); if (tf && typeof ud.folder === "string") tf.value = ud.folder;
  var tl = el("mapTargetLayer"); if (tl && typeof ud.targetLayer === "string") tl.value = ud.targetLayer;
  var sr = el("txtSizeRatios"); if (!displayOnly && sr && typeof ud.ratiosLeft === "string") sr.value = ud.ratiosLeft;
  var ar = el("txtAORatios"); if (!displayOnly && ar && typeof ud.ratiosRight === "string") ar.value = ud.ratiosRight;
  updateRatioWarn();
  renderDesignLines();
  renderFabricRow();
  if (lastSimulation) renderPreview(lastSimulation);
  renderActiveCard();
  applyMediaInputs();
  renderMedia();
  renderStats();
  scheduleFabricEstimate();
  equalSideCards();
  return true;
}
/* Blood group printing is optional — some customers want it, some don't.
   The checkbox above the roster table turns it on/off for the whole order.
   Default ON. The Blood column data is kept either way; off only skips printing. */
var bloodOn = settings.bloodOn !== false;

/* Selected designs (v3.4): Md. has TWO designs — a Half-sleeve design and
   a Full-sleeve design. The Half/Full column in the CSV only tells the
   extension WHICH design to use for each customer. It never changes WHICH
   design a player gets beyond their Half/Full column — but each design IS
   scaled to the player's size (v3.9.43, per-axis from the detected master
   size): the name, number and blood scale with it, and the sleeve scales
   by the same body factors. Half/Full only picks the design; Size picks
   the scale. "Read Half design" / "Read Full design"
   copies the selected artwork into a hidden template layer in the document,
   so both designs stay available for the whole run. The geometry is kept
   on this computer so a later run does not need to read it again — but the
   host still checks the stored template matches before it draws, and
   refuses if it changed. */
var designs = loadStored("m1jersey_designs", { half: null, full: null });
if (!designs || typeof designs !== "object") designs = { half: null, full: null };
/* v3.10.125 (Use-design redesign, Md. 2026-12-03): designOn is now the
   SINGLE-SET gate (the "Single set only" checkbox), NOT the design-mode
   switch — the engines use a stored design whenever one is stored,
   checked or unchecked. Unchecked, every player prints with their
   sleeve's design, as per CSV. Checked, only the picked set prints
   and the other set's players are skipped (logged) by the host. */
var designOn = settings.designOn === true;
var designSet = (settings.designSet === "full") ? "full" : "half";
function designEnabled() { return !!(designs.half || designs.full); }
function singleSetSkips(p) {
  if (!designOn) return false;
  return (p.sleeve === "Full") !== (designSet === "full");
}
function designPayload() {
  /* v3.10.126 (third re-pass P2-2): the single-set pick travels even
     when NOTHING is read yet — a checked single-set run with no design
     stored used to send {enabled:false} with no singleSet, so the
     other set printed and was simulated. The host skips by singleSet,
     so the pick must be there for the rectangles run too. */
  /* v3.10.127 (third re-pass P3-3): singleSetGate is the ticked-box
     signal — the host applies the single-set gate only when design
     mode is on or this flag is true, so a stale singleSet in a
     design-off payload can no longer drop players from a rectangle
     run. The flag rides exactly when the Single-set-only box is
     ticked, stored or not. */
  if (!designEnabled()) return { enabled: false, singleSet: designOn ? designSet : null, singleSetGate: designOn };
  return { enabled: true, half: designs.half || null, full: designs.full || null, singleSet: designOn ? designSet : null, singleSetGate: designOn };
}
// Which designs does this roster need? "half" and/or "full" — in a
// single-set run only the picked slot, never the other set's.
function designSlotsNeeded() {
  var need = {};
  roster.forEach(function (p) {
    if (p.disabled || filterReasonFor(p) || singleSetSkips(p)) return;
    need[p.sleeve === "Full" ? "full" : "half"] = true;
  });
  return need;
}
/* v3.10.125: sync the set picker + the run note with the checkbox and
   the picked set — the picker is live only while the box is ticked. */
function refreshSingleSetUI() {
  var h = el("btnSetHalf"), f = el("btnSetFull"), n = el("singleSetNote");
  if (h) h.disabled = !designOn;
  if (f) f.disabled = !designOn;
  if (h) h.classList.toggle("on", designSet === "half");
  if (f) f.classList.toggle("on", designSet === "full");
  if (n) n.textContent = !designOn ? "All players print — half and full, as per CSV."
    : designSet === "half" ? "Only half-sleeve players print. Full-sleeve players are skipped (logged)."
    : "Only full-sleeve players print. Half-sleeve players are skipped (logged).";
}
/* v3.9.42 (master-size detection): the size the design was drawn at,
   caught automatically on every Read — Md., 2026-11-24: "It should auto
   catch it." The detected size just appears in the design line; the run
   proceeds either way (detection never gates a run, and nothing is
   scaled in this version). The override select is the silent fallback
   for a wrong guess only: it sits in the same line, never a required
   step. Picking a size stores masterSizeOverride on the design (kept in
   m1jersey_designs like the read itself, so it survives a panel reload);
   picking Auto clears it. A re-read replaces the design, so it clears
   the override too and the fresh auto-detection stands. A design stored
   by an older version has no detection fields, so its line renders
   exactly as before — no master-size text, no select — until it is read
   again. */
/* v3.9.94 (E-P3d): dead master-size helper removed — 0 calls, its logic is inlined in renderDesignLines below. */
function renderDesignLines() {
  ["half", "full"].forEach(function (slot) {
    var line = el(slot === "half" ? "designLineHalf" : "designLineFull");
    if (!line) return;
    var d = designs[slot];
    var label = slot === "half" ? "Half-sleeve" : "Full-sleeve";
    /* v3.9.46 (UI rebuild, visual23): no design read yet — the line stays
       empty (and hidden by .design-line:empty). The explanation moved to
       the circled "i" beside the Read button. */
    if (!d) { line.textContent = ""; return; }
    /* v3.10.115 (FIX 1 — Read Half/Full slot filter): a sleeve shows its
       length, so the slot filter can be seen working — "SLEEVE (half)" or
       "SLEEVE (full)". A piece with no len (a design stored by an older
       version) renders exactly as before, with no "undefined". */
    var roles = (d.pieces || []).map(function (p) { return p.role === "SLEEVE" && p.len ? p.role + " (" + p.len + ")" : p.role; }).join(", ");
    var text = label + " design: " + (d.pieces || []).length + " piece(s) (" + roles + "), name " +
      (d.nameText ? '"' + d.nameText + '"' : "not found") + ", number " +
      (d.numberText ? '"' + d.numberText + '"' : "not found") + ", drawn " +
      (d.drawnWIn != null ? d.drawnWIn + " in wide" : "?") + "." +
      ((d.warnings || []).length ? " \u26a0 " + d.warnings.join("; ") : "");
    /* Detection fields ride on the read response (v3.9.42). Absent means
       a pre-3.9.42 stored design: line stays exactly as before. */
    if (d.measuredWIn == null && d.detectedSize === undefined) { line.textContent = text; return; }
    var master = "";
    if (d.detectedSize) {
      master = " Master size " + (d.masterSizeOverride || d.detectedSize) +
        (d.masterSizeOverride ? (d.detectedSize ? " (your pick \u2014 auto-detected " + d.detectedSize + ")." : " (your pick \u2014 auto-detection found no size).") : " (auto-detected \u2014 measured " + d.measuredWIn.toFixed(1) + " \u00d7 " + d.measuredHIn.toFixed(1) + " in).");
    } else if (d.masterSizeOverride) {
      master = " Master size " + d.masterSizeOverride + " (your pick \u2014 auto-detection found no size).";
    } else {
      master = " Master size not detected (measured " + d.measuredWIn.toFixed(1) + " \u00d7 " + d.measuredHIn.toFixed(1) + " in — pick one below if it matters).";
    }
    var autoLabel = d.detectedSize ? ("Auto: " + d.detectedSize) : "Auto: not detected";
    /* v3.9.88 (C-B11): a front/back disagreement is named in the Read
       readout too, in plain words — front vs back directly, whichever
       piece anchored the pick — naming both sizes and which size the
       run uses (the override when one is picked, else the detected
       size). The host carries frontSize/backSize on the read response;
       a design stored by an older version has neither field, so its
       line renders exactly as before. */
    if ((d.detectedSize || d.masterSizeOverride) && d.frontSize && d.backSize && d.frontSize !== d.backSize) {
      var effSize = d.masterSizeOverride || d.detectedSize;
      master += " Front measures as " + d.frontSize + " and back measures as " + d.backSize + " — front and back disagree; the run uses " + effSize + (d.masterSizeOverride ? " (your pick)." : " (the " + d.detectedFrom + " piece).");
    }
    var opts = '<option value="">' + autoLabel + '</option>' + SIZES.map(function (sz) {
      return '<option value="' + sz + '"' + (d.masterSizeOverride === sz ? ' selected' : '') + '>' + sz + '</option>';
    }).join("");
    line.innerHTML = "";
    line.appendChild(document.createTextNode(text + master + " "));
    var sel = document.createElement("select");
    sel.className = "master-size";
    sel.title = "Master size, caught automatically from the design. Change it only if the auto-detection guessed wrong.";
    sel.innerHTML = opts;
    sel.addEventListener("change", function () {
      var v = sel.value || null;
      if (v) designs[slot].masterSizeOverride = v; else delete designs[slot].masterSizeOverride;
      store("m1jersey_designs", designs);
      log(label + " design master size: " + (v ? (v + " (your pick — auto-detected " + (designs[slot].detectedSize || "nothing") + ")") : ("back to auto-detected " + (designs[slot].detectedSize || "nothing"))));
      renderDesignLines();
    });
    line.appendChild(sel);
  });
}

/* Ratios: "1Y:10,14-9.2,5.3-9.2,12.9" -> { "1Y": [[10,14],[9.2,5.3],[9.2,12.9]] } */
function parseRatios(text) {
  var map = {}, errors = [], seen = {};
  text.split(/\r?\n|\r/).forEach(function (line, idx) { /* v3.10.105 (DC-P2-14, deep check): lone carriage returns are line breaks too — a Classic-Mac table used to arrive as one line and error. */
    line = line.trim();
    if (!line) return;
    /* v3.9.13: a TR line is display-only — the original's AO box ends
       with one comma-joined line "TR-M:42, TR-L:43, ... TR-6XL:48"
       (the TR H values, which already live in the built-in charts since
       v3.9.9). It is accepted and skipped: it adds no size row and no
       error, so it can never block a Nesting/Canvas/Max Fill run. A
       malformed TR line (a bad value, a non-size name, trailing garbage)
       does not match and still errors below, exactly as before. */
    /* v3.10.111 (DC-P3-20, deep check): the TR line test was case-sensitive while sizes parse case-insensitively — a lowercase TR line errored though it is the same line. The test now ignores case, like the size test; a malformed TR line still falls through and errors below. */
    if (new RegExp("^TR-(" + SIZE_RE_SRC + "):\\d+(?:\\.\\d+)?(\\s*,\\s*TR-(" + SIZE_RE_SRC + "):\\d+(?:\\.\\d+)?)*$", "i").test(line)) return;
    var m = line.match(sizeRe());
    if (!m) { errors.push("Line " + (idx + 1) + ": " + line); return; }
    /* v3.10.83 (P1-ParseFloat, section audit): strictFloat here too —
       the identical parseFloat pattern (the audit's ripple note); the
       existing per-line error already names the offending line. */
    var segs = m[2].split("-").map(function (s) {
      var p = s.split(",").map(function (v) { return strictFloat(v); });
      return (p.length === 2 && !isNaN(p[0]) && !isNaN(p[1])) ? p : null;
    });
    /* v3.8 (C1): a ratio row has 3 segments (front, sleeve, back) or 6
       (front, sleeve, full, back, pant, trouser). A 5-segment row is the
       old v3.7 format with no back pair — it is an error, not a row. */
    if (segs.length === 5) { errors.push("Line " + (idx + 1) + ": " + m[1] + " has 5 segments — the v3.7 format did not carry the back size; use 3 or 6 segments"); return; }
    /* v3.10.123 (re-pass2 P3-8): a 3- or 6-part row whose one part holds the wrong number of numbers used to report the whole line — the count was right, one part was short. Name the offending part instead, the v111 preset-side fix (DC-P3-19) on the ratio side; a row with any other part count still reports its count. */
    if (segs.length === 3 || segs.length === 6) { var badSeg = segs.indexOf(null); if (badSeg >= 0) { errors.push("Line " + (idx + 1) + ": " + m[1] + ": segment " + (badSeg + 1) + ' ("' + m[2].split("-")[badSeg] + '") needs two numbers — the row was not used'); return; } }
    if (segs.length !== 3 && segs.length !== 6) { errors.push("Line " + (idx + 1) + ": " + m[1] + ": " + segs.length + " segments — use 3 or 6"); return; }
    /* v3.10.132 (fourth re-pass P3-10): a zero (or negative) width or
       height in a ratio row used to save cleanly — the row entered the
       map, Save reported success, and only the host refused at START.
       Every value in a row is a real length, so a non-positive one is
       an error at entry, naming the size and the segment, one error
       per row; the row stays out of the map. Segment names match the
       v127 P3-5 named-segment check. */
    var segNames132 = segs.length === 6 ? ["Front", "Half sleeve", "Full sleeve", "Back", "Pant", "Trouser"] : ["Front", "Sleeve", "Back"];
    for (var s132 = 0; s132 < segs.length; s132++) {
      for (var f132 = 0; f132 < 2; f132++) {
        /* v3.10.140 (seventh re-pass P3-4): "1e999" overflows to
           Infinity, which is not NaN and not <= 0, so the positivity
           check missed it. Non-finite values are refused here too,
           with the same message (the value prints as Infinity). */
        if (!isFinite(segs[s132][f132]) || segs[s132][f132] <= 0) {
          errors.push("Line " + (idx + 1) + ": " + m[1] + ": " + segNames132[s132] + " " + (f132 === 0 ? "width" : "height") + " is " + segs[s132][f132] + " — every size needs a real width and height; fix the row before saving");
          return;
        }
      }
    }
    /* v3.8.20 (R-M2): two spellings of one size in one table (3XL: and
       XXXL:) used to overwrite silently — the second row's numbers won and
       the first row's vanished with no error, here AND in the host (which
       re-keys by m1NormSize). That is an ERROR, not a warning: the two rows
       contradict each other, there is no safe winner, and a warning that
       still let the run proceed would discard one row's numbers. The first
       row stays in the map; the error blocks the ratio-table Save and the
       run (readOptions -> ratioErrors -> the host refuses), and names both
       spellings. A repeated identical spelling (two XXXL: rows) is the same
       silent overwrite and errors the same way. */
    var canon = normSize(m[1]);
    if (seen[canon]) {
      if (seen[canon] === m[1]) errors.push("Line " + (idx + 1) + ": " + m[1] + " appears twice — two rows for one size; remove one (the second row was not used)");
      else errors.push("Line " + (idx + 1) + ": " + m[1] + " and " + seen[canon] + " both mean " + canon + " — two rows for one size; remove one (the run cannot tell which numbers to use)");
      return;
    }
    seen[canon] = m[1];
    map[canon] = segs; /* v3.8.13 (H5): alias normalised to canonical (3XL -> XXXL), like presetTextToRows — the host looks the row up by the canonical size, so the old raw key was silently ignored and the user numbers never used */
  });
  return { map: map, errors: errors };
}
/* Plausibility warning (not an error): a row that jumps far from its
   neighbours, or a row identical to the one before it, is probably a wrong
   number in the table — wrong sizes cut real fabric. The known suspects
   (left 5Y …4.11…, left 8Y …19.4, AO 9Y/10Y) are caught by this. */
function ratioWarnings(map) {
  var sizes = Object.keys(map), warns = [];
  // Worst deviation of each row from the average of its two neighbours.
  var dev = {};
  function isKidSize(s) { return /Y$/.test(s); }
  for (var i = 1; i < sizes.length - 1; i++) {
    // v3.7: a kids row next to an adult row (12Y next to XS) is not a
    // neighbour — only compare within the same group.
    if (isKidSize(sizes[i]) !== isKidSize(sizes[i - 1]) || isKidSize(sizes[i]) !== isKidSize(sizes[i + 1])) continue;
    var cur = map[sizes[i]], worst = 0, worstTxt = "";
    for (var seg = 0; seg < cur.length; seg++) for (var f = 0; f < 2; f++) {
      /* v3.8 (C1): neighbours may be 3-segment rows while this one is
         6-segment (or the reverse) — skip segments a neighbour lacks. */
      if (!map[sizes[i - 1]][seg] || !map[sizes[i + 1]][seg]) continue;
      var avg = (map[sizes[i - 1]][seg][f] + map[sizes[i + 1]][seg][f]) / 2;
      if (avg > 0) {
        var d = Math.abs(cur[seg][f] - avg) / avg;
        if (d > worst) { worst = d; worstTxt = sizes[i] + " looks off (" + cur[seg][f] + " vs neighbours ~" + avg.toFixed(1) + ") — check it against your cutting table"; }
      }
    }
    if (worst > 0.10) dev[sizes[i]] = { d: worst, txt: worstTxt };
  }
  // A corrupt row drags its neighbours' averages, so the healthy rows
  // next to it look off too. Keep only local maxima — the worst row among
  // each run of adjacent flagged rows (e.g. 5Y, not its neighbours 4Y/6Y).
  Object.keys(dev).forEach(function (k) {
    var i = sizes.indexOf(k), nb = 0;
    if (i > 0 && dev[sizes[i - 1]]) nb = Math.max(nb, dev[sizes[i - 1]].d);
    if (i < sizes.length - 1 && dev[sizes[i + 1]]) nb = Math.max(nb, dev[sizes[i + 1]].d);
    if (dev[k].d >= nb) warns.push(dev[k].txt);
  });
  // Identical adjacent rows (same numbers for two different sizes).
  for (var j = 1; j < sizes.length; j++) {
    if (JSON.stringify(map[sizes[j]]) === JSON.stringify(map[sizes[j - 1]])) {
      warns.push(sizes[j] + " has exactly the same numbers as " + sizes[j - 1] + " — check it against your cutting table");
    }
  }
  /* v3.10.72 (P1-BackNeFront, section audit): Back must equal Front —
     the panel's own built-ins enforce it (v3.9.99) and grading copies
     Body→Back (v3.10.40), so a hand-typed row whose Back differs from its
     Front is a mistyped back that would silently draw wrong. A WARNING,
     not an error: P66 pins 6-segment preset rows keeping their Back pair
     as typed, and P138/P145 pin 3-segment rows parsing cleanly, so the
     parsers must keep accepting these rows; the warning surfaces on the
     ratio-box Save status line and the fabric-estimate line, naming both
     values. 3-segment rows carry the back as segment 3, 6-segment rows
     as segment 4 (host dimsFor reads the same two positions). */
  sizes.forEach(function (s) {
    var row = map[s];
    if (!row || !row[0]) return;
    var back = row.length === 6 ? row[3] : (row.length === 3 ? row[2] : null);
    if (!back) return;
    if (back[0] !== row[0][0] || back[1] !== row[0][1]) {
      warns.push(s + " Back " + back[0] + " x " + back[1] + " does not match Front " + row[0][0] + " x " + row[0][1] + " — Back must equal Front; check it against your cutting table");
    }
  });
  return warns;
}
/* v3.8.39 (M16): the shipped Size Ratios defaults carry two rows Help
   itself flags as looking wrong — 5Y sleeve 4.11 and 8Y back 19.4 — and
   the correct numbers need cutting-table verification, which only Md.
   can do. v3.9.69 (P1 size tables, deep audit C-B2/d2) fixed both rows in
   the shipped defaults (5Y sleeve 11 x 6.4, 8Y back Body 13.5 x 21) and
   the preset backs, so the warning under the Size Ratios box is hidden on
   the shipped defaults — but the check stays: it names whichever suspect
   values are still in the table and fires again if a preset, a grading
   write or a hand edit re-introduces one. No value is changed here.
   The check reads the raw lines (3-segment or 6-segment text
   alike), so a preset or grading write that re-introduces a suspect
   value re-shows the warning. The AO 9Y/10Y rows are NOT flagged: the
   original's malformed `14.20.5` was already corrected by pattern to
   `…,8-14.8,20.5` (README), so they are not open suspects — only the
   cutting table can confirm the pattern correction was right. */
function ratioSuspectRows(text) {
  var found = [];
  (text || "").split(/\r?\n|\r/).forEach(function (line) { /* v3.10.105 (DC-P2-14, deep check): lone carriage returns are line breaks too — a suspect on its own line after a lone CR was never seen. */
    var m = line.match(/^\s*(5Y|8Y)\s*:/i); /* v3.10.124 (re-pass2 P3-9): the match was case-sensitive, so a lowercase "5y:"/"8y:" row never flagged — the same "i" flag the earlier TR-regex fix added. The captured size is upper-cased before the comparisons below, or "5y" would match the regex and still miss both value checks. */
    if (!m) return;
    var sz = m[1].toUpperCase();
    /* v3.8.71 (S3-L3): compare the VALUES numerically, not the spellings —
       "4.110" is the same number as "4.11" (and "19.40" the same as "19.4"),
       but the old spelling regexes required a non-digit after "4.11"/"19.4",
       so the trailing-zero spellings slipped past the warning. The same
       decimal parses to the same double, so parseFloat("4.110") ===
       parseFloat("4.11"); a genuinely different value ("4.115", "14.11")
       still does not match, exactly as before. Which rows are suspect is
       unchanged — only the spelling-insensitivity. */
    /* v3.10.127 (third re-pass P3-5): the check matched ANY number on
       the line while the message named a segment — so the correct
       6-seg 8Y row flagged "8Y back 19.4" for the Full-sleeve H that
       sits in the Full-sleeve segment, and a 4.11 in the Body or the
       Back flagged as "5Y sleeve". The check now reads the value in
       the NAMED segment only: 3-seg rows are [Front, Sleeve, Back],
       6-seg rows are [Front, Half sleeve, Full sleeve, Back, Pant,
       Trouser] (presetExpandRow3). A row with any other segment count
       cannot name its segments, so it never flags. The numeric
       compare stays — parseFloat("4.110") === parseFloat("4.11") — so
       the trailing-zero true positives still flag. */
    var rest127 = line.slice(m[0].length);
    var pairs127 = rest127.split("-").map(function (s) { return s.split(",").map(function (t) { return parseFloat(t); }); });
    var segHas127 = function (idx, v) { var p = pairs127[idx]; return !!p && p.length === 2 && !isNaN(p[0]) && !isNaN(p[1]) && (p[0] === v || p[1] === v); };
    var sleeveIdx127 = pairs127.length === 3 ? [1] : pairs127.length === 6 ? [1, 2] : [];
    var backIdx127 = pairs127.length === 3 ? 2 : pairs127.length === 6 ? 3 : -1;
    if (sz === "5Y" && sleeveIdx127.some(function (i) { return segHas127(i, 4.11); })) found.push("5Y sleeve 4.11");
    if (sz === "8Y" && backIdx127 >= 0 && segHas127(backIdx127, 19.4)) found.push("8Y back 19.4");
  });
  return found;
}
function updateRatioWarn() {
  /* v3.10.128 (third re-pass P3-6): the watcher read only the Size
     box — a suspect re-introduced by an AO preset/grading write
     never surfaced, and Nesting/Canvas/Max Fill runs use the AO
     table. The AO box gets the same warning (its own note element
     under the AO box), mirroring the Size-box watcher exactly. */
  var note = el("ratioWarnLeft");
  if (note) {
    var rows = ratioSuspectRows(el("txtSizeRatios").value);
    if (!rows.length) { note.hidden = true; }
    else {
      note.hidden = false;
      note.textContent = "⚠ Unverified rows in these defaults: " + rows.join(" and ") + " look" + (rows.length > 1 ? "" : "s") + " wrong — check them against your cutting table before you cut.";
    }
  }
  var noteR = el("ratioWarnRight");
  if (noteR) {
    var rowsR = ratioSuspectRows(el("txtAORatios").value);
    if (!rowsR.length) { noteR.hidden = true; }
    else {
      noteR.hidden = false;
      noteR.textContent = "⚠ Unverified rows in these defaults: " + rowsR.join(" and ") + " look" + (rowsR.length > 1 ? "" : "s") + " wrong — check them against your cutting table before you cut.";
    }
  }
}

function computeStats(data) {
  var bySize = {}, half = 0, full = 0, blood = 0, sPant = 0, trouser = 0, total = 0;
  data.forEach(function (p) {
    if (p.disabled) return; // v3.8.110 (Category A, row disable): a disabled row counts nowhere — the only caller passes the effective roster (already filtered), but a direct call with the raw roster must give the same numbers, so the guard lives here, not only at the call site
    var qty = bulkQtyOf(p) || 1; // v3.8.8: a BULKQTY row stands for N pieces
    total += qty;
    var sizeKey = normSize(p.size); /* v3.8.43 (L14): stats key normalised — "3XL"/"XXXL" and "m"/"M" are one stats row, not two. Stored/displayed sizes and the host payload are untouched: only the key is normalised, exactly like H4/H5 did for filters/ratios */
    bySize[sizeKey] = (bySize[sizeKey] || 0) + qty;
    if (p.sleeve === "Half") half += qty; else if (p.sleeve === "Full") full += qty;
    if (bloodOn && normBlood(p.blood)) blood += qty;
    if (p.sPant) sPant += qty;
    if (p.trouser) trouser += qty;
  });
  return { total: total, bySize: bySize, half: half, full: full, blood: blood, sPant: sPant, trouser: trouser };
}
/* v3.8.8: the CSV Creator preview counts, in the original's format —
   Total Player | Full/Half Sleeve / Blood | Short Pant | Trouser |
   Age Size | Risk. v3.8.33 (M10): a bulk row counts BY QUANTITY for
   Half/Full/Blood/ShortPant/Trouser — the same multiplication
   computeStats() already does — so the preview shows the same numbers
   the roster stats show ("M 20 pcs" is Half 20 here, not Half 1).
   Total still counts ROWS (3 rows for M 20 + L 30 + XL 5, like the
   "Parsed 3 rows" line above it), and a bulk row still adds one Risk
   point, like the original.
   Note the deliberate difference: M1 still flags duplicate numbers
   in Risk, where the original shows Risk 0 for the same list. */
function previewRowStatus(p) {
  if (p.disabled) return "Disabled — excluded from the load"; // v3.8.110 (Category A, row disable): the preview row says so in its Status column, next to the greyed row
  if (bulkQtyOf(p)) return "OK (bulk quantity x" + p.bulkQty + ", no individual name/number)";
  if (!p.name && !p.num) return "Missing name No number";
  if (!p.name) return "Missing name"; // v3.8.10 (H2): a row with a number/size but no name is a row, flagged — not "OK"
  if (p.sleeve === "") return "Sleeve missing — pick Half or Full"; // v3.10.5 (hyphen format + sleeve auto-detect): a mixed list (both Half and Full typed, some rows untyped) leaves those rows blank for Md. to pick himself — flagged here, counted as an unusual sleeve in the Risk, and refused by validRoster
  return "OK";
}
function previewSummary(rows) {
  var seen = {}, dupKeys = {}, dupNums = [], missingSize = 0, unusualSleeve = 0, missingNum = 0, missingName = 0, bulk = 0, disabled = 0;
  var half = 0, full = 0, blood = 0, sPant = 0, trouser = 0, ageSize = 0;
  rows.forEach(function (p) {
    if (p.disabled) { disabled++; return; } // v3.8.110 (Category A, row disable): a disabled preview row counts nowhere — not in Total, not in any sleeve/blood/pants/age-size count, not in Risk (its duplicate number, missing name or missing size is not a risk while it is disabled). Re-enabling restores every count, because the row itself is untouched.
    var qty = bulkQtyOf(p) || 1; // v3.8.33 (M10): a bulk row counts by quantity for the sleeve/blood/pants counts, like computeStats() — "M 20 pcs" is Half 20, Blood 20 when it carries A+, not 1 each. v3.8.107 (S4-L14): the age-size count too — "5Y 20 pcs" is Age Size 20, not 1. Total and Risk are untouched (rows, +1 per bulk row).
    if (p.sleeve === "Half") half += qty; else if (p.sleeve === "Full") full += qty;
    if (normBlood(p.blood)) blood += qty;
    if (p.sPant) sPant += qty;
    if (p.trouser) trouser += qty;
    if (/Y$/.test(p.size || "")) ageSize += qty; // v3.8.107 (S4-L14): was ageSize++ — a 20-piece age-size bulk row counted as 1
    if (bulkQtyOf(p)) { bulk++; return; }
    if (!p.name) missingName++; // v3.8.10 (H2): nameless rows count in Risk, like missing numbers
    if (p.num) { noteDupNum(seen, dupKeys, dupNums, p.num); } // v3.8.36 (M13): same normalised key as computeRisks — "01" vs "1" is a duplicate
    else missingNum++;
    if (SIZES.indexOf(normSize(p.size)) < 0) missingSize++;
    if (SLEEVES.indexOf(p.sleeve) < 0) unusualSleeve++;
  });
  return { total: rows.length - disabled, half: half, full: full, blood: blood, sPant: sPant, trouser: trouser, ageSize: ageSize,
    risk: dupNums.length + missingSize + unusualSleeve + missingNum + missingName + bulk, dupNums: dupNums, missingName: missingName, bulk: bulk, disabled: disabled };
}
function renderStats() {
  updateReadyPill(); // v3.8.100 (S4-L7): every roster edit flows through here
  // v3.7: the counts are for the rows that will actually run — disabled
  // rows and filtered-out rows are excluded from the counts, and named
  // below so nothing is silently missing from the run.
  var eff = effectiveRoster();
  var s = computeStats(eff);
  var box = el("lblStats");
  box.innerHTML = "";
  if (!s.total) {
    box.appendChild(document.createTextNode("No player list loaded yet."));
    box.appendChild(document.createElement("br"));
    box.appendChild(document.createTextNode("Total Players: 0 | Half: 0 | Full: 0 | Blood: 0"));
    return;
  }
  var parts = Object.keys(s.bySize).sort(function (a, b) { return SIZES.indexOf(a) - SIZES.indexOf(b); }).map(function (k) { return k + ": " + s.bySize[k] + "pcs"; });
  box.appendChild(document.createTextNode("Total Players: " + s.total + " | Half: " + s.half + " | Full: " + s.full + " | Blood: " + s.blood));
  box.appendChild(document.createElement("br"));
  box.appendChild(document.createTextNode("Sizes: " + parts.join(" | ")));
  box.appendChild(document.createElement("br"));
  box.appendChild(document.createTextNode("Extras: Short Pant: " + s.sPant + " | Trouser: " + s.trouser)); /* v3.8.8: the original's Extras line */
  var dis = roster.filter(function (p) { return p.disabled; }).length;
  var fil = roster.filter(function (p) { return !p.disabled && filterReasonFor(p); }).length;
  if (dis || fil) {
    box.appendChild(document.createElement("br"));
    box.appendChild(document.createTextNode("Excluded from the next run: " +
      (dis ? dis + " disabled" : "") + (dis && fil ? ", " : "") + (fil ? fil + " filtered out" : "") + "."));
  }
  /* v3.10.76 (P2-B8, section audit): the Risks line counts the rows
     that will actually run — the effective roster, the same list
     START uses (computeRisks(effectiveRoster()) in startRun). The
     no-argument call counted the full roster: computeRisks skips
     disabled rows internally but never checks the filters, so a
     filtered-out row was reported as a risk the operator must fix
     even though START would never run it. */
  var risks = computeRisks(eff);
  if (risks.total) {
    var riskBits = [];
    if (risks.dupNums.length) riskBits.push(risks.dupNums.length + " duplicate number(s): " + risks.dupNums.join(", "));
    if (risks.missingSize) riskBits.push(risks.missingSize + " missing size(s)");
    if (risks.unusualSleeve) riskBits.push(risks.unusualSleeve + " unusual sleeve value(s)");
    if (risks.missingNum) riskBits.push(risks.missingNum + " missing number(s)");
    if (risks.missingName) riskBits.push(risks.missingName + " missing name(s)"); // v3.8.10 (H2)
    box.appendChild(document.createElement("br"));
    box.appendChild(document.createTextNode("Risks: " + riskBits.join("; ") + " — fix against the source list before START."));
  }
}
function renderFiltersLine() {
  var line = el("filtersLine");
  if (!line) return;
  if (!runFilters.length && !ignoredFilters.length) { line.hidden = true; line.textContent = ""; return; }
  line.hidden = false;
  line.textContent = "Filters for the NEXT run only: " +
    (runFilters.length ? runFilters.map(function (f) { return f.label; }).join("; ") : "none") +
    (ignoredFilters.length ? " | Ignored (not a command): " + ignoredFilters.join(", ") : "") +
    " — rows are filtered, not deleted. Clear filters to run the full list.";
}

function makeSelect(options, value, labelFn) {
  var sel = document.createElement("select");
  options.forEach(function (o) {
    var opt = document.createElement("option");
    opt.value = o; opt.textContent = labelFn ? labelFn(o) : o;
    if (o === value) opt.selected = true;
    sel.appendChild(opt);
  });
  return sel;
}
/* v3.8.8: typing a name or number into a BULKQTY row turns it into a
   single named player — the bulk quantity and its comment go away, so
   the run cannot silently expand it into N named copies. */
function clearBulkIfNamed(i) {
  var p = roster[i];
  if (p && p.bulkQty && (p.name || p.num)) {
    p.bulkQty = 0;
    /* v3.8.91 (S4-M14): the marker is now a prefix, so strip the whole
       prefix and keep the operator's comment behind it ("BULKQTY:20,
       urgent order" -> "urgent order"); the exact "BULKQTY:20" still
       clears to "", and a hand-typed comment with no marker is untouched. */
    var mark = bulkPrefixOf(p.comment || "");
    if (mark) p.comment = mark.rest;
  }
}
/* v3.10.145 (roster Size column drag-resize): the Size column's width
   is draggable -- a grip on the Size header lets the operator shrink
   it (to save room) or expand it (to see the size) in mobile view
   and on desktop, one control for both. The width is stored on this
   computer (localStorage "m1jersey_sizecolw", the same store/load
   helpers as the other panel choices) and restored on load; an
   invalid stored value falls back to the default. The stored width,
   when present, wins over the wider desktop default. Bounds: 68px
   minimum (still shows the longest short label, 4XL, plus the
   dropdown arrow) and 120px maximum (keeps the column from eating
   the table). */
var SIZE_COL_MIN_W = 68, SIZE_COL_MAX_W = 120;
var sizeColW = loadSizeColWidth145();
function loadSizeColWidth145() {
  var v = loadStored("m1jersey_sizecolw", null);
  if (typeof v !== "number" || isNaN(v)) return null;
  var w = Math.round(v);
  if (w < SIZE_COL_MIN_W || w > SIZE_COL_MAX_W) return null;
  return w;
}
function applySizeColWidth(sel) {
  if (!sel) return;
  if (sizeColW) { sel.style.width = sizeColW + "px"; sel.style.minWidth = sizeColW + "px"; }
}
function setSizeColWidth(w, persist) {
  if (typeof w !== "number" || isNaN(w)) return;
  var c = Math.max(SIZE_COL_MIN_W, Math.min(SIZE_COL_MAX_W, Math.round(w)));
  sizeColW = c;
  var sels = document.querySelectorAll("#tblRoster td:nth-child(3) select");
  for (var i = 0; i < sels.length; i++) applySizeColWidth(sels[i]);
  if (persist) store("m1jersey_sizecolw", c);
}
function renderTable() {
  var table = document.querySelector("#tblRoster");
  if (table) table.classList.toggle("classic-view", classicView);
  var tbody = document.querySelector("#tblRoster tbody");
  tbody.innerHTML = "";
  roster.forEach(function (player, i) {
    var tr = document.createElement("tr");
    if (player.disabled) tr.classList.add("disabled-row");
    if (i === selectedRow) tr.classList.add("selected-row");
    // Click a row (not its inputs) to select (highlight) it.
    tr.addEventListener("click", function (e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "BUTTON") return;
      selectedRow = i;
      renderTable();
    });
    function tdInput(val, onChange) {
      var td = document.createElement("td");
      var inp = document.createElement("input");
      inp.type = "text"; inp.value = val || "";
      inp.addEventListener("change", function () { onChange(inp.value); renderStats(); scheduleFabricEstimate(); });
      /* v3.9.51 (stale Risk display, live 2026-11-24): a typed value only
         reached the roster on blur (change), so while the operator typed
         "10" into the Number cell the box already showed it and the Risks
         line still read "1 missing number(s)" — the video (66 s) proves
         it. Commit live on input too — the same onChange + renderStats —
         so the Risks line (and the whole stats block) follows every
         keystroke; change stays as the final commit + fabric-estimate
         trigger. The fabric estimate still refreshes on blur, as before. */
      inp.addEventListener("input", function () { onChange(inp.value); renderStats(); });
      td.appendChild(inp); return td;
    }
    function tdCheck(val, onChange) {
      var td = document.createElement("td");
      var inp = document.createElement("input");
      inp.type = "checkbox"; inp.checked = !!val;
      inp.addEventListener("change", function () { onChange(inp.checked); renderStats(); scheduleFabricEstimate(); });
      td.appendChild(inp); return td;
    }
    tr.appendChild(tdInput(player.name, function (v) { roster[i].name = v.trim(); clearBulkIfNamed(i); })); // v3.8.11 (H3): typed names keep their capitalisation — only the sheet uppercases
    tr.appendChild(tdInput(player.num, function (v) { roster[i].num = v.trim(); clearBulkIfNamed(i); }));
    var tdSize = document.createElement("td");
    var selSize = makeSelect(SIZES, player.size, shortSizeLabel);
    applySizeColWidth(selSize);
    selSize.addEventListener("change", function () { roster[i].size = selSize.value; renderStats(); scheduleFabricEstimate(); });
    tdSize.appendChild(selSize); tr.appendChild(tdSize);
    var tdSleeve = document.createElement("td");
    var selSleeve = makeSelect(SLEEVES, player.sleeve);
    /* v3.10.106 (DC-P2-15, deep check): a blank sleeve showed Half — no option matches "", so the browser falls back to the first option, while the roster still holds "" and the row still fails validation. Show no selection until the user picks one; picking Half then fires a real change. */
    if (player.sleeve === "") selSleeve.selectedIndex = -1;
    selSleeve.addEventListener("change", function () { roster[i].sleeve = selSleeve.value; renderStats(); scheduleFabricEstimate(); });
    tdSleeve.appendChild(selSleeve); tr.appendChild(tdSleeve);
    tr.appendChild(tdInput(player.blood, function (v) { roster[i].blood = normBlood(v); })); /* v3.8.30 (M7): blood typed in the table is normalised at intake ("A POSITIVE" -> "A+"); a value normBlood does not recognise stores as "" (no blood), the same as the short-order, bulk and space parsers already did */
    tr.appendChild(tdCheck(player.sPant, function (v) { roster[i].sPant = v; }));
    tr.appendChild(tdCheck(player.trouser, function (v) { roster[i].trouser = v; }));
    tr.appendChild(tdInput(player.comment, function (v) { roster[i].comment = v; }));
    // Disable toggle: the row stays visible (greyed) but is EXCLUDED from
    // the run, the suggestion simulation and the export counts.
    var tdOff = document.createElement("td");
    /* v3.9.94 (E-P3a): Off / delete use the panel's small-button class — they were browser-default. */
    var btnOff = document.createElement("button"); btnOff.type = "button"; btnOff.className = "small-btn";
    btnOff.textContent = player.disabled ? "On" : "Off";
    btnOff.title = player.disabled ? "Enable this row (include it in the run)" : "Disable this row (exclude it from the run, keep it visible)";
    btnOff.addEventListener("click", function () {
      roster[i].disabled = !roster[i].disabled;
      renderTable(); scheduleFabricEstimate();
      log((roster[i].name || "Row " + (i + 1)) + (roster[i].disabled ? " disabled — excluded from the run." : " enabled."));
    });
    tdOff.appendChild(btnOff); tr.appendChild(tdOff);
    var tdDel = document.createElement("td");
    var btnDel = document.createElement("button"); btnDel.type = "button"; btnDel.className = "small-btn"; btnDel.textContent = "×";
    btnDel.addEventListener("click", function () {
      // Delete only removes a row after confirmation.
      if (typeof window.confirm === "function" && !window.confirm("Delete " + (player.name || "this row") + " (" + (player.num || "?") + ")?")) return;
      roster.splice(i, 1);
      if (selectedRow === i) selectedRow = -1;
      else if (selectedRow > i) selectedRow--;
      renderTable(); scheduleFabricEstimate();
    });
    tdDel.appendChild(btnDel); tr.appendChild(tdDel);
    // A disabled row's inputs stay readable but cannot be edited by
    // accident — only the Off button works on it.
    if (player.disabled) tr.querySelectorAll("input,select").forEach(function (e) { e.disabled = true; });
    tbody.appendChild(tr);
  });
  // While a run is in flight, the table is read-only — an edit between
  // Pack and Export would make the draw and the export disagree.
  if (running) tbody.querySelectorAll("input,select,button").forEach(function (e) { e.disabled = true; });
  var rc = el("roster-count"); if (rc) rc.textContent = roster.length + " players";
  renderStats();
}

function validRoster(noAsk) {
  if (!roster.length) { setStatus("Add at least one player first.", 0); return false; }
  /* v3.8 (H5): a run with no effective player must be refused, naming
     the cause — the v3.7 code ran Pack/Draw/Export "successfully" with
     0 panels and showed the completion modal for an empty order. */
  var eff = effectiveRoster();
  if (!eff.length) {
    var dis = roster.filter(function (p) { return p.disabled; }).length;
    var fil = roster.filter(function (p) { return !p.disabled && filterReasonFor(p); }).length;
    var cause = dis === roster.length ? "every row is disabled"
      : fil ? "the filters (" + runFilters.map(function (f) { return f.label; }).join("; ") + ") filter out every row"
      : "every row is disabled or filtered out";
    setStatus("Nothing to run — " + cause + ". Enable a row or clear the filters first.", 0);
    return false;
  }
  /* v3.8.75 (S4-H4): a pant-only run is a real run — the original's
     two-run workflow (body run, then pant-only run, video 2 8:10–9:10)
     turns all 6 body parts OFF and draws only the pant. The refusal
     fires only when there is genuinely nothing to draw: all 6 body
     parts OFF and no effective player needing a Short Pant or Trouser.
     The host already packs/draws that shape (PANT/TROUSER pieces pass
     partOn, m1ThrowIfNothingDrawn only fires on zero pieces) — the
     panel gate was the only blocker. A disabled/filtered row's pant
     flag does not count: only the effective roster can let the run
     through. */
  if (!activeParts.front && !activeParts.back && !activeParts.sleeveLHalf && !activeParts.sleeveRHalf && !activeParts.sleeveLFull && !activeParts.sleeveRFull && !activeParts.kidsSleeve) {
    var needsPant = eff.some(function (p) { return p.sPant || p.trouser; });
    if (!needsPant) {
      setStatus("Nothing to run — every part (Front, Back, Sleeve Half L/R, Sleeve Full L/R, Kids Sleeve) is OFF for this run and no player needs a Short Pant or Trouser. Turn at least one part back on, or tick Short Pant / Trouser for a player.", 0);
      return false;
    }
  }
  for (var i = 0; i < eff.length; i++) {
    if (SIZES.indexOf(normSize(eff[i].size)) < 0) { setStatus("Player " + eff[i].name + " has an unknown size.", 0); return false; }
  }
  /* v3.10.5 (hyphen format + sleeve auto-detect): a row whose sleeve
     was left blank (mixed list — both Half and Full typed, some rows
     untyped) must not run: the engine would silently treat it as Half.
     A hard refusal, not a Load Anyway risk — the row has no sleeve to
     draw — naming the player (or the number, or the row) before
     anything draws. */
  for (var i = 0; i < eff.length; i++) {
    if (eff[i].sleeve === "") { setStatus("Player " + (eff[i].name || eff[i].num || ("row " + (i + 1))) + " has no sleeve — pick Half or Full for this player first.", 0); return false; }
  }
  /* v3.8.11 (H3): nameless rows are NOT refused here any more, and there
     is no window.confirm here either — the v3.8.10 interim confirm is
     GONE (see the H3 note in WORKLOG). A row with a number/size but no
     name loads with status "Missing name" and a Risk point; START shows
     the Load Anyway / Review Again dialog for ANY risk (see
     showLoadAnywayDialog, called from startRun), and the operator
     chooses there. downloadCsv() still passes noAsk=true — a CSV
     download never pops the question, and neither does anything else
     that calls validRoster() directly. */
  /* v3.10.113 (DC-P3-31, deep check): Kids Sleeve ON but no kids sleeve design read - warn and continue; the kids players get the adult sleeve design (the standing rule), never a silent gap. Only when a kids-size player is in the run and this is a real START (a CSV download never pops the question either). */
  if (!noAsk && activeParts.kidsSleeve && eff.some(function (p) { return /Y$/.test(normSize(p.size || "")); }) && !kidsSleeveDesignRead()) {
    log("Kids sleeve ON but no kids sleeve design read — kids players get the adult sleeve design.");
  }
  return true;
}
// ===== END SECTION: State + panel helpers =====
// ===== SECTION: Load Anyway dialog + Manual Review =====
/* ---- v3.8.11 (H3, Feature 2): Load Anyway dialog + Manual Review ------ */
/* The video-3 dialog, verbatim. Shown at START when the rows that will
   actually run carry any risk (missing name/number, duplicate number,
   missing size, unusual sleeve — see computeRisks). Bulk rows do NOT
   trigger it: a BULKQTY row has no name/number by design and its Status
   is OK. Closing the modal with X / Esc / overlay click counts as
   Review Again (modalCloseHook) — the run only starts on an explicit
   "Load Anyway" click. */
function riskText(risks) {
  var bits = [];
  if (risks.missingName) bits.push(risks.missingName + " missing name(s)");
  if (risks.missingNum) bits.push(risks.missingNum + " missing number(s)");
  if (risks.dupNums.length) bits.push("duplicate number(s): " + risks.dupNums.join(", "));
  if (risks.missingSize) bits.push(risks.missingSize + " missing size(s)");
  if (risks.unusualSleeve) bits.push(risks.unusualSleeve + " unusual sleeve value(s)");
  return bits.join("; ");
}
function showLoadAnywayDialog(risks, onLoad, onReview) {
  openModal("Load to engine anyway?",
    "<p><b>Some rows have status/risk issue. Load to engine anyway?</b></p>" +
    "<p>Risks in the list that will run: " + escapeHtml(riskText(risks) || "none") + " (Risk: " + risks.total + ").</p>" +
    "<p class=\"note\">⚠ Some rows have status/risk issue. Review or press Load Anyway.</p>",
    [
      { label: "Load Anyway", onClick: function () { modalCloseHook = null; closeModal(); log("START with Risk " + risks.total + " — operator chose Load Anyway (" + riskText(risks) + ")."); onLoad(); } },
      { label: "Review Again", onClick: function () { modalCloseHook = null; closeModal(); onReview(); } }
    ], true);
  modalCloseHook = function () { onReview(); };
}
/* ---- v3.10.107 (DC-P2-21 S25, deep check): the missing-sizes dialog ---- */
/* When a roster references sizes the tables do not know, START used to
   hard-refuse (validRoster) with no way forward. The OG instead warns
   and lets the shopper continue — so M1 now asks: skip the players
   whose size is missing and continue without them, or cancel and fix
   the list. Skipping disables those rows for this run (they stay in
   the list, marked disabled, exactly like a row disabled by hand);
   closing the dialog (X / Esc) is the same as choosing to fix. */
function missingSizePlayers() {
  return effectiveRoster().filter(function (p) { return SIZES.indexOf(normSize(p.size)) < 0; });
}
function showMissingSizesDialog(missing, onSkip, onReview) {
  var names = missing.map(function (p) { return (p.name || ("#" + (p.num || "?"))) + (p.num ? " (" + p.num + ")" : ""); }).join(", ");
  openModal("Some players have no size",
    "<p><b>" + missing.length + " player(s) have a size the tables do not know: " + escapeHtml(names) + ".</b></p>" +
    "<p>Skip them and continue without them, or cancel and fix the list first \— the skipped players will not run.</p>",
    [
      { label: "Skip them and continue", onClick: function () { modalCloseHook = null; closeModal(); log("START with missing sizes \— operator chose Skip them and continue (" + names + ")."); onSkip(); } },
      { label: "Cancel and fix the list", onClick: function () { modalCloseHook = null; closeModal(); onReview(); } }
    ], true);
  modalCloseHook = function () { onReview(); };
}
// ===== END SECTION: Load Anyway dialog + Manual Review =====
// ===== SECTION: Disabled Parts Confirmation =====
/* ---- v3.8.83 (S4-M6): Disabled Parts Confirmation ----------------------- */
/* The original's dialog (video 2, 5:30 and 8:20): a modal titled
   "Disabled Parts Confirmation" with a bullet list of every disabled
   part, the question "Do you want to start the engine without these
   part(s)?", and buttons YES, START / NO, GO BACK. M1 used a native
   window.confirm with one comma-joined sentence instead, and Short Pant
   / Trouser could never appear in it at all (there is no Active Panel
   checkbox for them — Feature 3 unbuilt). disabledPartsForRun() is the
   list the dialog shows, in the same order the old confirm used.
   Body parts come from the Active Panel toggles: Front/Back are listed
   whenever OFF; a sleeve only when an effective player of that sleeve
   will run (the old confirm's need rule). Short Pant / Trouser have no
   Active Panel checkbox, so their switch for this run is the selected
   engine's Short Pant / Trouser checkbox — Classic uses the left pair,
   every other engine the right pair (the same left/right rule the host's
   m1EngineUsesRight uses) — and a part is listed when its switch is OFF
   and an effective player needs it (sPant / trouser ticked). In design
   mode a needed pant/trouser piece the read design does not contain is
   listed too, at any switch setting: the host silently skips it (no
   partSkip), so the switch alone would miss it. A slot whose design has
   not been read yet is NOT listed here — the missing-design confirm
   that runs right after this dialog already handles it. */
function disabledPartsForRun() {
  var eff = effectiveRoster();
  var off = [];
  if (!activeParts.front) off.push("Front");
  if (!activeParts.back) off.push("Back");
  if (!activeParts.sleeveLHalf && eff.some(function (p) { return p.sleeve !== "Full"; })) off.push("Sleeve Half L");
  if (!activeParts.sleeveRHalf && eff.some(function (p) { return p.sleeve !== "Full"; })) off.push("Sleeve Half R");
  if (!activeParts.sleeveLFull && eff.some(function (p) { return p.sleeve === "Full"; })) off.push("Sleeve Full L");
  if (!activeParts.sleeveRFull && eff.some(function (p) { return p.sleeve === "Full"; })) off.push("Sleeve Full R");
  /* Short Pant / Trouser: the engine's switch, plus design availability. */
  var useRight = engine !== "classic";
  var pantSwitchOn = useRight ? el("chkShortPantRight").checked : el("chkShortPantLeft").checked;
  var trouSwitchOn = useRight ? el("chkTrouserRight").checked : el("chkTrouserLeft").checked;
  var needPant = eff.some(function (p) { return p.sPant; });
  var needTrou = eff.some(function (p) { return p.trouser; });
  if (needPant && (!pantSwitchOn || designPantMissing(eff, "SHORT_PANT"))) off.push("Short Pant");
  if (needTrou && (!trouSwitchOn || designPantMissing(eff, "TROUSER"))) off.push("Trouser");
  return off;
}
/* True when an effective player needs a pant/trouser piece (kind
   "SHORT_PANT" / "TROUSER") from a design slot that HAS been read but
   holds no such piece — a generic PANT piece counts for either kind
   (the host packs it when either switch is on). A slot not read yet
   returns false: the missing-design confirm owns that case. */
function designPantMissing(eff, kind) {
  if (!designEnabled()) return false;
  var slots = {};
  eff.forEach(function (p) {
    if (singleSetSkips(p)) return;
    if (kind === "SHORT_PANT" ? p.sPant : p.trouser) slots[p.sleeve === "Full" ? "full" : "half"] = true;
  });
  return Object.keys(slots).some(function (slot) {
    var d = designs[slot];
    if (!d) return false;
    return !(d.pieces || []).some(function (pc) { return pc.role === kind || pc.role === "PANT"; });
  });
}
/* v3.10.113 (DC-P3-31, deep check): true when a read design slot holds a
   kids-sleeve piece. No such role exists in the host's design read yet,
   so this is false today - the ON warning above fires whenever the
   toggle is ON with kids players, until the role lands. */
function kidsSleeveDesignRead() {
  if (!designEnabled()) return false;
  return (designOn ? [designSet] : ["half", "full"]).some(function (slot) {
    var d = designs[slot];
    return d && (d.pieces || []).some(function (pc) { return pc.role === "KIDS_SLEEVE"; });
  });
}
/* Shows the Disabled Parts Confirmation modal (the openModal pattern
   from showLoadAnywayDialog: noAutoClose, and closing with X / Esc /
   overlay counts as NO, GO BACK via modalCloseHook — the run only
   starts on an explicit YES, START click). Returns true when the modal
   was shown; false when it could not be shown (missing modal DOM) —
   the caller then falls back to the old window.confirm, so the operator
   is still warned instead of running silently incomplete. */
function showDisabledPartsDialog(offParts, onYes, onNo) {
  try {
    openModal("⚠ Disabled Parts Confirmation",
      "<p>The following parts are OFF for this run:</p><ul>" + offParts.map(function (p) { return "<li>" + escapeHtml(p) + "</li>"; }).join("") + "</ul>" +
      "<p>Do you want to start the engine without these part(s)?</p>",
      [
        { label: "YES, START", onClick: function () { modalCloseHook = null; closeModal(); log("Disabled Parts Confirmation — operator chose YES, START (" + offParts.join(", ") + " OFF)."); onYes(); } },
        { label: "NO, GO BACK", onClick: function () { modalCloseHook = null; closeModal(); log("START stopped at Disabled Parts Confirmation — operator chose NO, GO BACK."); onNo(); } }
      ], true);
    modalCloseHook = function () { onNo(); };
  } catch (e) {
    modalCloseHook = null;
    log("Disabled Parts Confirmation modal could not be shown (" + (e && e.message ? e.message : e) + ") — falling back to the confirm.");
    return false;
  }
  return true;
}
/* Rows that will run and carry a real (non-bulk) comment. Only these are
   ever listed in Manual Review — a commented player is the operator's
   to-do, an uncommented one is not. Each entry carries its roster index
   so it can be matched to the host's sheet assignment. */
function commentedPlayers() {
  var out = [];
  roster.forEach(function (p, idx) {
    if (p.disabled || filterReasonFor(p)) return;
    if (!p.comment || /^BULKQTY:\d+$/.test(p.comment)) return;
    out.push({ index: idx, name: p.name, num: p.num, size: p.size, comment: p.comment });
  });
  return out;
}
/* Page name for one sheet, from the host's sheet assignment. A sheet
   holding body pieces is named after its number and the first player's
   size on it ("01_XXL", "02_XL" — the size is the canonical M1 name, so
   a pasted "2XL" shows as XXL, its canonical form). A sheet holding
   ONLY pant/trouser pieces is a pant page ("PANT_01", "PANT_02"). */
function pageNameFor(sheetEntry, playersOnSheet) {
  /* v3.10.69 (H6-H5, section audit): a remainder sheet is filed by its
     remainder-file stem (a string, e.g. SLEEVE_MIX_REMAINDER_01) — the
     stem IS its page name, not a number to pad. */
  if (typeof sheetEntry.sheet === "string") return sheetEntry.sheet;
  var pad = ("0" + sheetEntry.sheet).slice(-2);
  var kinds = sheetEntry.kinds || [];
  var pantOnly = kinds.length && kinds.every(function (k) { return k === "PANT" || k === "TROUSER"; });
  if (pantOnly) return "PANT_" + pad;
  if (playersOnSheet.length) return pad + "_" + (playersOnSheet[0].size || "");
  return pad;
}
/* Group the commented players by the sheet their pieces landed on.
   sheetPlayers is the host's per-sheet assignment ([{sheet, players:
   [expanded roster indices], kinds}]); a commented player whose pieces
   span two sheets is listed under both, so the operator can find every
   piece to fix. When the host did not report an assignment (old host),
   everything groups under the first sheet instead of vanishing. Only
   commented players are listed, and only sheets holding one appear. */
function groupCommentedByPage(sheetPlayers, commented) {
  if (!sheetPlayers || !sheetPlayers.length) {
    if (!commented.length) return [];
    return [{ sheet: 1, pageName: "01_" + (commented[0].size || ""), lines: commented.slice(0) }];
  }
  // The host's player indices are into the EXPANDED roster (bulk rows
  // expanded to N copies, as readOptions sends them). Map EVERY expanded
  // copy back to its table row — v3.10.21 (L17): the old map stored only
  // each row's FIRST copy, so a bulk row whose copies spanned two sheets
  // showed under the first sheet only and its later copies matched
  // nothing. A bulk row is listed once per sheet it touches, never once
  // per copy (the seen set below).
  var expandedOf = {}, expIdx = 0;
  roster.forEach(function (p, idx) { expandedOf[idx] = expIdx; expIdx += bulkQtyOf(p) || 1; });
  var tableOfExpanded = {};
  roster.forEach(function (p, idx) {
    var start = expandedOf[idx], qty = bulkQtyOf(p) || 1, i;
    for (i = 0; i < qty; i++) tableOfExpanded[start + i] = idx;
  });
  var byTable = {};
  commented.forEach(function (c) { byTable[c.index] = c; });
  var groups = [];
  sheetPlayers.forEach(function (entry) {
    var onSheet = [], seen = {};
    (entry.players || []).forEach(function (ei) {
      var ti = tableOfExpanded[ei];
      if (ti != null && byTable[ti] && !seen[ti]) { seen[ti] = true; onSheet.push(byTable[ti]); }
    });
    if (!onSheet.length) return;
    groups.push({ sheet: entry.sheet, pageName: pageNameFor(entry, onSheet), lines: onSheet });
  });
  return groups;
}
/* v3.8.22 (R-M4): the commented players the host did NOT render.
   groupCommentedByPage() only iterates sheetPlayers entries, and the
   host's m1SheetPlayersJson() is built solely from packed placements —
   so a player with no pieces (excluded for a missing design, or every
   part switched off) has no sheet and was silently absent from Manual
   Review: the operator never saw that a commented player was dropped.
   This is the panel-side diff the scan suggested: the panel knows the
   full roster (commentedPlayers, roster-indexed) and which expanded
   indices appear in sheetPlayers, so a commented player whose expanded
   indices appear on NO sheet is not rendered. The host DOES report a
   skip reason per player — Draw (and Pack) return `misses`
   ({name, num, reason}, whole-player skips and part skips) — so the
   reason is looked up there when the panel does not already know it
   exactly from its own missing-design exclusion list (index-keyed, so
   the R-M4 trigger — a Full player run without the unread Full design —
   is never misattributed to another player sharing the name/number).
   When neither source names a reason, reason is null and the modal
   says so ("reason unknown") rather than inventing one. With no
   sheetPlayers array at all (old host) nothing can be proven
   not-rendered, so the list is empty and the v3.8.11 fallback —
   everything grouped under the first sheet — is unchanged. A bulk row
   with a real comment counts as rendered if ANY of its expanded copies
   landed on a sheet, the same mapping groupCommentedByPage uses. */
function findNotRenderedCommented(sheetPlayers, commented, misses) {
  if (!sheetPlayers || !sheetPlayers.length || !commented || !commented.length) return [];
  var rendered = {};
  sheetPlayers.forEach(function (entry) {
    (entry.players || []).forEach(function (ei) { rendered[ei] = true; });
  });
  // The host's player indices are into the EXPANDED roster (see
  // groupCommentedByPage above) — same mapping, kept in step with it.
  var expandedOf = {}, expIdx = 0;
  roster.forEach(function (p, idx) { expandedOf[idx] = expIdx; expIdx += bulkQtyOf(p) || 1; });
  var out = [];
  /* v3.10.109 (DC-P3-8, deep check): the empty-key misses, in host order, for the positional match below — a bulk row's miss carries no name/number to key on. */
  var emptyKeyMisses = (misses || []).filter(function (m) { return missKey(m.name, m.num) === missKey("", ""); });
  var emptyMissAt = 0;
  commented.forEach(function (c) {
    var start = expandedOf[c.index], qty = (roster[c.index] && bulkQtyOf(roster[c.index])) || 1, i, isRendered = false;
    for (i = 0; i < qty; i++) if (rendered[start + i]) { isRendered = true; break; }
    if (isRendered) return;
    var reason = null;
    var excl = null;
    (missingDesignExclusions || []).forEach(function (e) { if (e.index === c.index) excl = e; });
    if (excl) reason = excl.reason || "Missing design — not read before this run";
    else {
      /* Misses are keyed by name+number — the host's own miss key, the
         same match the completion diagnosis uses. For a player with no
         pieces at all, every matching miss entry is a reason a piece
         was lost (a whole-player skip, or a part switched off), so the
         distinct reasons are joined; a part-OFF reason can only appear
         here for a player who lost EVERY piece, never for one who
         rendered. */
      /* v3.10.109 (DC-P3-8, deep check): an empty-key miss used to match EVERY bulk row, so two bulk rows dropped for different reasons each showed BOTH reasons joined. A bulk row has no name/number, so its miss carries no key to match on — empty-key misses are consumed in order instead: the n-th unrendered bulk row takes the n-th empty-key miss, because the host emits them in expanded-roster order (partSkip dedupes one miss per part per row). Named rows keep the key match below. */
      if (missKey(c.name, c.num) === missKey("", "")) {
        if (emptyMissAt < emptyKeyMisses.length) { reason = emptyKeyMisses[emptyMissAt].reason || null; emptyMissAt++; }
      } else {
        var reasons = [];
        (misses || []).forEach(function (m) {
          /* v3.10.76 (P2-B6, section audit): the miss match is the
             normalised key (missKey), not the raw name+number — the host
             fixed exactly this in v3.10.18 (H-B6) and the panel never
             got it, so a miss for "sheikh sumon"/"02" never matched the
             player "SHEIKH SUMON"/"2" and Manual Review said "reason
             unknown". */
          if (missKey(m.name, m.num) === missKey(c.name, c.num) && m.reason && reasons.indexOf(m.reason) < 0) reasons.push(m.reason);
        });
        if (reasons.length) reason = reasons.join("; ");
      }
    }
    out.push({ index: c.index, name: c.name, num: c.num, size: c.size, comment: c.comment, reason: reason });
  });
  return out;
}
/* The "last page" for the Saved status: the page name of the last sheet
   that holds any rendered player. */
function lastPageName(sheetPlayers, totalSheets) {
  if (sheetPlayers && sheetPlayers.length) {
    var last = null;
    sheetPlayers.forEach(function (e) { if ((e.players || []).length) last = e; });
    if (last) {
      // Host indices are expanded-roster indices — map them back to
      // table rows (see groupCommentedByPage) before reading a size.
      // v3.10.21 (L17): the same start-only map lived here, so a last
      // sheet holding only later copies of a bulk row named no size
      // ("02" instead of "02_M") — every copy maps back now.
      var expandedOf = {}, expIdx = 0;
      roster.forEach(function (p, idx) { expandedOf[idx] = expIdx; expIdx += bulkQtyOf(p) || 1; });
      var tableOfExpanded = {};
      roster.forEach(function (p, idx) {
        var start = expandedOf[idx], qty = bulkQtyOf(p) || 1, i;
        for (i = 0; i < qty; i++) tableOfExpanded[start + i] = idx;
      });
      var players = (last.players || []).map(function (ei) { return roster[tableOfExpanded[ei]]; }).filter(function (p) { return !!p; });
      return pageNameFor(last, players);
    }
  }
  return "Sheet " + (totalSheets || 1);
}
/* Manual Review (Feature 2): after Draw, the sheets are open and UNSAVED
   in Illustrator and nothing has been written to disk yet. The operator
   fixes the artwork directly on the pages with native Illustrator tools
   — e.g. Recolor Artwork (NOT an engine colour picker; the engine has
   none), or copy the correct piece from the main file, delete the
   rendered piece, paste it in — then presses Export & Finish. Only then
   does the panel call Export. "Stop — do not export" (and X / Esc /
   overlay click) leaves the sheets open and unsaved and exports nothing;
   pressing START again redraws them, so the fixes would be lost — the
   modal says so. */
function showManualReviewModal(groups, notRendered, onExport, onStop) {
  var html = "<p>The sheets are drawn and open in Illustrator — <b>unsaved, nothing written to disk yet</b>. " +
    "Fix the artwork directly on the pages with Illustrator's own tools (e.g. <b>Recolor Artwork</b> — there is no artwork colour picker in this panel for fixing rendered pieces; " +
    "or copy the correct piece from the main file, delete the rendered piece, paste it in), then press <b>Export & Finish</b>. Only then are the files written.</p>" +
    "<p class=\"note\">Only commented players are listed — uncommented players need no fix. If you stop here, the sheets stay open but unsaved; pressing START again redraws them, so export from this run instead.</p>";
  groups.forEach(function (g) {
    html += "<p><b>page " + (typeof g.sheet === "string" ? g.sheet : ("0" + g.sheet).slice(-2)) + " — " + escapeHtml(g.pageName) + ":</b><br>" +
      g.lines.map(function (c) {
        return escapeHtml((c.name || "(no name)") + " #" + (c.num || "?") + " [" + (c.size || "?") + "]") + " — " + escapeHtml(c.comment);
      }).join("<br>") + "</p>";
  });
  /* v3.8.22 (R-M4): the commented players with no pieces on any sheet.
     The section appears ONLY when such players exist — when every
     commented player rendered, there is nothing here at all. A
     not-rendered player has nothing to fix on the pages, so the line
     names the reason the run skipped them (missing design, part off —
     or "reason unknown" when neither the panel nor the host reported
     one); Export & Finish still exports the rendered sheets above,
     and the same players are listed under Missed in the completion
     diagnosis, which is built from the host's misses. */
  if (notRendered && notRendered.length) {
    html += "<p><b>Not rendered — these commented players have no pieces on any sheet, so there is nothing to fix for them on the pages:</b><br>" +
      notRendered.map(function (c) {
        return escapeHtml((c.name || "(no name)") + " #" + (c.num || "?") + " [" + (c.size || "?") + "]") + " — " + escapeHtml(c.comment) +
          " <i>(" + escapeHtml(c.reason || "reason unknown — the host did not report why this player was skipped") + ")</i>";
      }).join("<br>") + "</p>" +
      "<p class=\"note\">Export &amp; Finish still exports the rendered sheets above — a not-rendered player has no pieces to export.</p>";
  }
  openModal("Manual Review — check the commented players", html, [
    { label: "Export & Finish", onClick: function () { modalCloseHook = null; closeModal(); onExport(); } },
    { label: "Stop — do not export", onClick: function () { modalCloseHook = null; closeModal(); onStop(); } }
  ], true);
  modalCloseHook = function () { onStop(); };
}
/* v3.8.86 (S4-M9 / Deep #1): the bridge-call timeout, in milliseconds.
   The original wraps every evalScript in a 15-second timeout
   (thin-client.js:74-77) rejecting with "Illustrator bridge timeout:
   <label>"; M1 had none, so a hung ExtendScript call hung the panel
   silently with no stage and no error. The shipped default is 15 s.
   window.__M1_BRIDGE_TIMEOUT_MS is a TEST-ONLY override (the panel tests
   set it to ~60 ms so a hung-call test does not wait 15 s); nothing in
   the shipped panel ever sets it. */
var M1_BRIDGE_TIMEOUT_MS = 15000;
// ===== END SECTION: Disabled Parts Confirmation =====
// ===== SECTION: Host bridge + roster expansion =====
function callJsx(fn, payload, done, opts) {
  /* v3.8 (L6): JSON.stringify leaves U+2028/U+2029 raw, and ExtendScript
     (ES3) treats them as line terminators inside a string literal, so a
     pasted name containing one broke the call. Escape them here.
     v3.9.37 (from Md.'s JerseyAutomator v1.0 toScript, js/app.js): escape
     EVERY non-ASCII char as \uXXXX, not just U+2028/U+2029 — ExtendScript
     is not UTF-8-safe for raw non-ASCII in a script string, so a Bengali
     player or team name travelled raw and could corrupt on the bridge.
     The call string is now pure ASCII; ExtendScript's string-literal
     parser decodes \uXXXX back to the characters, and the host's
     JSON.parse (native or the ES3 polyfill, which handles \u escapes)
     restores the name verbatim. ASCII traffic is unchanged — no \u
     escape is ever emitted for a char below U+007F. */
  var label = (opts && opts.label) || fn;
  /* v3.9.50 (folder-picker timeout): a null timeoutMs means NO timer —
     the call is user-paced (choosing a folder in Illustrator's native
     dialog takes as long as it takes) and must not be killed by the
     15 s bridge timeout. A numeric timeoutMs still sets the timer; null
     is not a number, so without this check it would fall through to the
     default, and a timeoutMs of 0 would fire immediately. */
  var noTimeout = opts && opts.timeoutMs === null;
  var timeoutMs = noTimeout ? 0 : ((opts && typeof opts.timeoutMs === "number") ? opts.timeoutMs
    : (typeof window !== "undefined" && typeof window.__M1_BRIDGE_TIMEOUT_MS === "number" ? window.__M1_BRIDGE_TIMEOUT_MS : M1_BRIDGE_TIMEOUT_MS));
  var call = fn + "(" + JSON.stringify(JSON.stringify(payload)).replace(/[\u007f-\uffff]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); }) + ")";
  /* v3.8.86 (S4-M9): the timeout fires done() exactly once with the
     named failure "Illustrator bridge timeout: <label>" — the label is
     the stage (Pack / Draw / Export / Run) at the staged call sites, so
     a timeout says which stage hung instead of freezing the panel. A
     late reply after the timeout is ignored (settled), so a timed-out
     stage can never double-complete the run; the run then ends through
     the normal error path (finish/stopRun), leaving the panel in the
     same clean state as any other stage error — START can be pressed
     again. The timer is cleared if evalScript itself throws, so no
     stray timeout can fire after a synchronous throw. */
  var settled = false;
  var timer = noTimeout ? null : setTimeout(function () {
    if (settled) return;
    settled = true;
    done({ ok: false, message: "Illustrator bridge timeout: " + label });
  }, timeoutMs);
  try {
    csInterface.evalScript(call, function (result) {
      if (settled) return;
      settled = true; if (timer) clearTimeout(timer);
      var out;
      try { out = JSON.parse(result); } catch (e) { out = { ok: false, message: String(result || "Illustrator bridge error") }; }
      done(out);
    });
  } catch (e) { if (timer) clearTimeout(timer); throw e; }
  /* v3.9.50: the caller may abandon the wait (the picker Cancel) — the
     call is marked settled, so a late evalScript reply is ignored by the
     settled guard and can never overwrite state the operator has since
     set. The underlying evalScript cannot be aborted; only its result
     is discarded. Timed calls ignore the return value. */
  return function () { settled = true; if (timer) clearTimeout(timer); };
}
function expandBulkRows(list) {
  // v3.8.8: a BULKQTY row stands for N identical pieces. The table
  // keeps one row per bulk line; only the run payload expands it, so
  // the host (Pack/Draw/DryRun/Simulate) sees the true piece count
  // with no host change. Copies carry no name/number (backs blank,
  // like the original) and no BULKQTY comment (it would repeat N
  // times in the sheet notes).
  // v3.9.80: each copy also carries bulk:true — the host's duplicate
  // and empty-name refusals (C-B15) skip bulk copies, because a copy
  // is the same player repeated, not a nameless player or a second
  // player sharing a number. Without the flag the host cannot tell a
  // bulk copy from a genuinely nameless row, and refuses it.
  var out = [];
  list.forEach(function (p) {
    var qty = bulkQtyOf(p);
    if (!qty) { out.push(p); return; }
    for (var i = 0; i < qty; i++) {
      out.push({ name: "", num: "", size: p.size, sleeve: p.sleeve, blood: p.blood, sPant: p.sPant, trouser: p.trouser, comment: "", disabled: p.disabled, bulk: true });
    }
  });
  return out;
}
function expandExclusions(list, exclusions) {
  // v3.8.65 (S3-H2): missingDesignExclusions is keyed by TABLE row index,
  // but the payload roster is the EXPANDED roster (see readOptions) — a
  // bulk row before an affected player shifted every index, so the host
  // skipped a bulk copy instead of the affected player and the run then
  // died on the missing design after the operator had confirmed "Run
  // without them". Translate each exclusion to the expanded index basis
  // before sending: a bulk row expands to one entry per copy, so every
  // copy of an excluded bulk row is skipped and no other player is. Each
  // entry also carries the stable key (name + number + table index) so
  // the host can match the player even if the index basis ever drifts
  // again; bulk copies carry no name/number, so their key is empty and
  // they match by expanded index only. The panel's own
  // missingDesignExclusions stays table-indexed — findNotRenderedCommented
  // compares table indices, and that is unchanged.
  var out = [];
  var expandedOf = {}, expIdx = 0;
  (list || []).forEach(function (p, idx) { expandedOf[idx] = expIdx; expIdx += bulkQtyOf(p) || 1; });
  (exclusions || []).forEach(function (e) {
    var pl = (list || [])[e.index];
    if (!pl) return;
    var qty = bulkQtyOf(pl) || 1, start = expandedOf[e.index], i;
    for (i = 0; i < qty; i++) out.push({ index: start + i, tableIndex: e.index, name: pl.name || "", num: pl.num == null ? "" : String(pl.num), reason: e.reason });
  });
  return out;
}
/* v3.9.46: the selected export formats, from the Format card's toggle
   buttons (EPS/AI/TIFF/PDF/PNG/JPG, .is-on). */
function selectedFormats() {
  var out = [];
  document.querySelectorAll(".fmt-option[data-fmt]").forEach(function (b) { if (b.classList.contains("is-on")) out.push(b.getAttribute("data-fmt")); });
  return out;
}
function readOptions(ov) {
  /* ov (v3.8.3 Safe test): { roster, engine, formats, designOff } — the
     Safe test runs 1 player, Classic, EPS only, rectangle mode, no matter
     what the table and checkboxes say. Without ov, everything comes from
     the panel as before. */
  var runRoster = (ov && ov.roster) || roster;
  var runEngine = (ov && ov.engine) || engine;
  var runParts = (ov && ov.designOff) ? { front: true, back: true, sleeveLHalf: true, sleeveRHalf: true, sleeveLFull: true, sleeveRFull: true } : activeParts;
  var formats = (ov && ov.formats) ? ov.formats.slice() : [];
  /* v3.9.46 (UI rebuild): formats are toggle buttons in the Format card
     (.fmt-option.is-on), not checkboxes — read them from there. */
  if (!formats.length) formats = selectedFormats();
  var left = parseRatios(el("txtSizeRatios").value);
  var right = parseRatios(el("txtAORatios").value);
  /* v3.10.124 (re-pass2 P2-1): the host's 3-segment Pant/Trouser fallback used the length settings (Short Pant 12 in, Trouser 30 in, kids x0.66/x0.6) and disagreed with this panel's ONE derivation (Pant H 8 in kids / 12 in adults, Trouser H 14 in kids / 30 in adults with the M-6XL verbatim 42-48 in) — the same chart drew different trousers on the two sides (M 20.2x30 host vs 20.2x42 panel; Md. decided 2026-12-03 the panel charts win). The run now carries the expansion with it: for every 3-segment row in the table the selected engine uses, the Pant/Trouser pairs the shared row expansion derives from that row, keyed by canonical size. The host takes them for 3-segment rows and never invents Pant/Trouser from the settings; the settings still govern the last-resort fallback (no ratio row at all, or a payload without this map). A later edit or custom size flows through because the map is computed from the rows being sent, not from a stored copy. */
  var pantTrMap = {};
  var pantTrSrc = runEngine === "classic" ? left.map : right.map;
  for (var pts in pantTrSrc) {
    if (!Object.prototype.hasOwnProperty.call(pantTrSrc, pts)) continue;
    var pex = presetExpandRow3(pts, pantTrSrc[pts]);
    if (pex) pantTrMap[normSize(pts)] = [pex[4], pex[5]];
  }
  return {
    client: el("txtClient").value.trim(),
    folder: el("txtFolder").value.trim(),
    rollWidthIn: m1SaneLength(settings.rollWidthIn, 63, 24, 120),
    shortPantLen: m1SaneLength(settings.shortPantLen, 12, 4, 30),
    trouserLen: m1SaneLength(settings.trouserLen, 30, 10, 48),
    dpi: Math.max(72, Math.min(1200, parseInt(el("numDpi").value, 10) || 300)),
    /* v3.10.0: AI save options — the live checkbox state wins (a test or
       a click that never fired change still sends what the box shows);
       settings is the fallback when the boxes are absent. */
    aiEmbedLinks: el("chkAiEmbedLinks") ? el("chkAiEmbedLinks").checked : settings.aiEmbedLinks !== false,
    aiPdfCompatible: el("chkAiPdfCompatible") ? el("chkAiPdfCompatible").checked : settings.aiPdfCompatible !== false,
    outlineTextOnSave: el("chkOutlineText") ? el("chkOutlineText").checked : settings.outlineTextOnSave === true,
    formats: formats,
    roster: expandBulkRows(runRoster), /* v3.8.8: BULKQTY rows expand here — the table keeps one row per bulk line */
    engine: runEngine,
    // v3.7: the host skips disabled / filtered / excluded players itself
    // and reports them in the completion diagnosis — so the full roster
    // is sent, with the flags, not a pre-filtered copy.
    activeParts: runParts,
    runFilters: runFilters,
    excludedPlayers: expandExclusions(runRoster, missingDesignExclusions), /* v3.8.65 (S3-H2): exclusions are table-indexed, the roster is expanded — translate here, so the host skips the right players */
    /* v3.8 (M11): send the gap only when the user set it; otherwise the
       host keeps each engine's own default (0.25 in Canvas/Max Fill,
       0.5 in Classic/Nesting). Sending the 0.5 default used to silently
       widen Canvas/Max Fill gaps from 0.25 to 0.5 on upgrade.
       v3.10.27 (W8): when Per-side gaps is ticked, the single gap is
       NOT sent (null — the host derives the packing gap from the four
       sides instead) and the four side gaps go in inches; unticked,
       the four sides are null and the single gap rules as before. */
    mediaGapIn: mediaSettings.gapPerSide ? null : (mediaSettings.gapUserSet && typeof mediaSettings.gap === "number" && !isNaN(mediaSettings.gap) && mediaSettings.gap >= 0 ? mediaSettings.gap : null),
    mediaGapPerSide: !!mediaSettings.gapPerSide,
    mediaGapTop: mediaSettings.gapPerSide ? mediaSettings.gapTop : null,
    mediaGapRight: mediaSettings.gapPerSide ? mediaSettings.gapRight : null,
    mediaGapBottom: mediaSettings.gapPerSide ? mediaSettings.gapBottom : null,
    mediaGapLeft: mediaSettings.gapPerSide ? mediaSettings.gapLeft : null,
    sheetLengthIn: m1SaneLength(mediaSettings.sheetLen, 220, 10, 220),
    /* v3.10.10 (P-B1): the payload never carries two widths — the media
       copy's width is the roll width, whatever any stored copy held. */
    media: Object.assign({}, mediaSettings, { width: m1SaneLength(settings.rollWidthIn, 63, 24, 120), sheetLen: m1SaneLength(mediaSettings.sheetLen, 220, 10, 220) }),
    bloodOn: bloodOn,
    logging: loggingOn,
    kids: el("chkKidsNesting").checked,
    // v3.6: CANVAS and MAX are engines now, not checkboxes. The one
    // checkbox left is "Reuse my artboard as first sheet" — the old CANVAS
    // checkbox's job, renamed so it cannot be confused with the Canvas
    // engine. The host still honours old payloads that send canvas/max.
    canvas: el("chkReuseArtboard") ? el("chkReuseArtboard").checked : false,
    max: false,
    shortPantClassic: el("chkShortPantLeft").checked,
    shortPantNesting: el("chkShortPantRight").checked,
    trouserClassic: el("chkTrouserLeft").checked,
    trouserNesting: el("chkTrouserRight").checked,
    shortPant: el("chkShortPantLeft").checked || el("chkShortPantRight").checked,
    trouser: el("chkTrouserLeft").checked || el("chkTrouserRight").checked,
    saveFolder: saveFolder,
    targetLayer: targetLayer,
    design: (ov && ov.designOff) ? { enabled: false } : designPayload(),
    ratiosLeft: left.map,
    ratiosRight: right.map,
    pantTr: pantTrMap,
    // Only the table the selected engine uses can block a run — a typo
    // in the AO table must not block a Classic-only run (m3). Classic uses
    // the Size table; Nesting, Canvas and Max Fill use the AO table.
    ratioErrors: runEngine === "classic" ? left.errors : right.errors,
    ratioErrorsLeft: left.errors,
    ratioErrorsRight: right.errors
  };
}

// ===== END SECTION: Host bridge + roster expansion =====
// ===== SECTION: Fabric estimate + mode suggestion =====
/* ---- fabric estimate + mode suggestion (v3.6, true simulation) ---------- */
/* Before START, the host dry-runs EACH engine on the current roster and the
   panel shows one line in the original's format: the suggested engine
   first, then the other three engines with their real simulated yards.
   v3.9.20: the per-engine table and the bulb line are gone — the line
   carries all four engines, and the "Use suggested engine" button stays.
   The numbers are computed live from the roster — nothing is hardcoded —
   and the simulation creates no artboards or layers. One click accepts
   the suggestion; any engine can still be picked by hand. On an old host
   without M1JerseySimulate, the panel falls back to four separate
   dry-runs and builds the same line. */
var fabricTimer = null, fabricGen = 0;
var lastSimulation = null;
function engineLabel(e) {
  return { classic: "Classic", nesting: "Nesting", canvas: "Canvas", maxfill: "MAX FILL", lite: "Lite E." }[e] || e;
}
/* v3.9.33 (Classic estimate, test 2): when the Classic simulation fell
   back to the shelf packer, the suggestion line's Classic figure carries
   the reason — the failing Size Ratios rows, not a bare yard number.
   The host puts stripFallback + stripFailRows on the Classic engine
   object only; an old host (or a list that strips) sends none, and the
   note is empty, so the line is unchanged there. */
function classicStripNote(sim) {
  var cRow = null;
  (sim.engines || []).forEach(function (r) { if (r.engine === "classic") cRow = r; });
  if (!cRow || !cRow.stripFallback || !Array.isArray(cRow.stripFailRows) || !cRow.stripFailRows.length) return "";
  var rollIn = sim.rollWidthIn || 63;
  var parts = cRow.stripFailRows.map(function (fr) {
    /* v3.10.108 (DC-P3-3, deep check): a null fail row used to throw
       TypeError at fr.frontHIn below — treat it as an empty row, so it
       renders as "? front — + back — = — in (built-in default)", the
       same dash rendering the P2-B10 numeric guard already gives a
       row without figures. */
    if (!fr) fr = {};
    /* v3.10.83 (P2-B10, section audit): a fail row without the numeric
       fields threw TypeError out of renderSuggestion (the shipped host
       always emits them, so this is defensive-only). A missing,
       non-number or NaN figure shows a dash, like the completion
       diagnosis (P3-B6); a present figure renders exactly as before. */
    var fH = (typeof fr.frontHIn === "number" && isFinite(fr.frontHIn)) ? fr.frontHIn.toFixed(1) : "—";
    var bH = (typeof fr.backHIn === "number" && isFinite(fr.backHIn)) ? fr.backHIn.toFixed(1) : "—";
    var sIn = (typeof fr.stripIn === "number" && isFinite(fr.stripIn)) ? fr.stripIn.toFixed(1) : "—";
    return (fr.size || "?") + " front " + fH + " + back " + bH + " = " + sIn + " in" + (fr.fromBox ? " (Size Ratios box)" : " (built-in default)");
  });
  /* v3.10.123 (re-pass2 P3-6): the host builds the margin sentence in stripFailReason and the Simulate answer now carries it, but the note rendered from the rows alone, so a strip that fits the roll (59 in on a 60-in roll) read as "does not fit a 60-in roll" with no cause. The margin is the cause when the reason names it, or when every failing strip fits the roll alone — a strip that fits bare can only miss by a margin, so name the left margin then; a strip wider than the roll keeps the old wording. */
  var marginCaused = false;
  if (cRow.stripFailReason && /margin/i.test(cRow.stripFailReason)) marginCaused = true;
  else if (cRow.stripFailRows.every(function (fr) { return fr && typeof fr.stripIn === "number" && isFinite(fr.stripIn) && fr.stripIn <= rollIn; })) marginCaused = true;
  /* v3.9.44: a partial fallback names the shelf-packed sizes and says
     the yard figure mixes the strip and shelf packs; a whole-run
     fallback (stripPartial absent/false, as in P323's fabricated sim
     and every pre-3.9.44 host) keeps the old wording exactly. */
  if (cRow.stripPartial) {
    var sizes = cRow.stripFailRows.map(function (fr) { return fr ? fr.size : "?"; });
    return " (partial shelf pack \u2014 sizes " + sizes.join(", ") + " shelf-packed; the 90-degree strip does not fit a " + rollIn + "-in roll" + (marginCaused ? " with the left margin" : "") + " for them: " + parts.join("; ") + " \u2014 the Classic yard figure mixes the strip and shelf packs)";
  }
  return " (shelf pack \u2014 the 90-degree strip does not fit a " + rollIn + "-in roll" + (marginCaused ? " with the left margin" : "") + ": " + parts.join("; ") + " \u2014 the Classic yard figure is the shelf pack's price, not the strip price)";
}
/* v3.10.110 (DC-P3-13, deep check): the suggestion head was hardcoded English in both languages ("SUGGESTION: ... best for this list") and the engine cells read engineLabel(), which is English-only. The head and cells now come from the dict in Bangla mode (suggestTitle + the dict engine keys); English keeps the exact old wording (P40/P98/P297/P299/P323 pin it). engineLabel itself stays English on purpose: the Use button probe (DC-UI-03) requires the English engine name in the "(ENGINE)" suffix in both languages, so only the list head and cells read the dict. Shared by renderSuggestion and refreshSuggestionI18n so a render and a later language switch agree. */
function suggestHeadHtml(sim) {
  var dict = I18N[lang] || I18N.en;
  var suggRow = null;
  (sim.engines || []).forEach(function (r) { if (r.engine === sim.suggested) suggRow = r; });
  if (!suggRow) return "";
  var bestLabel = (sim.suggestedLabel || engineLabel(sim.suggested)).toUpperCase();
  var headEngine = (lang === "bn") ? (sim.suggestedLabel || dict[sim.suggested] || engineLabel(sim.suggested)) : bestLabel;
  var head = (lang === "bn")
    ? escapeHtml(dict.suggestTitle) + " " + escapeHtml(headEngine) + " (" + "\u2248" + suggRow.yards.toFixed(1) + " yd)"
    : "SUGGESTION: " + escapeHtml(bestLabel) + " best for this list (" + "\u2248" + suggRow.yards.toFixed(1) + " yd)";
  /* v3.10.123 (re-pass2 P3-7): the threshold-K note "(mode difference small)" arrived with no Bangla key, so it stayed English in Bangla mode. Translate it from the dict in Bangla mode; any other note value renders as sent (the host only ever sends this one). */
  var note = sim.suggestedNote || "";
  if (lang === "bn" && note === "(mode difference small)") note = dict.suggestNoteSmall || note;
  return head + (note ? " " + escapeHtml(note) : "");
}
function suggestCellLabel(engine) {
  var dict = I18N[lang] || I18N.en;
  return (lang === "bn") ? (dict[engine] || engineLabel(engine)) : engineLabel(engine);
}
function refreshSuggestionI18n() {
  /* The suggestion list renders once per simulation; a language switch after the render must re-translate the head and engine cells in place. This is NOT a re-render: renderSuggestion clears previewChoice and the hand arrangement, so only the head text and the first-column labels (via their data-eng-cell spans) are rewritten here. No-op when nothing was ever simulated. */
  if (!lastSimulation || !lastSimulation.engines || !lastSimulation.engines.length) return;
  var head = document.querySelector(".suggest-head");
  if (head) head.innerHTML = suggestHeadHtml(lastSimulation);
  document.querySelectorAll("[data-eng-cell]").forEach(function (span) {
    span.textContent = suggestCellLabel(span.getAttribute("data-eng-cell"));
  });
}
function renderSuggestion(sim) {
  lastSimulation = sim;
  /* v3.9.61: a new simulation clears the preview pick and the sheet
     pages — a roster change never runs a stale pick. */
  previewChoice = null; previewSheet = {};
  /* v3.9.62: a new simulation also clears the hand arrangement and
     closes the arrange box — the pack it was built from is gone, so a
     roster change never runs a stale arrangement. */
  if (activeArrangement) log("The manual arrangement is discarded — the new simulation replaces the pack it was built from.");
  activeArrangement = null; arrangeState = null; arrangeSelected = null;
  var ab0 = el("arrangeBox"); if (ab0) ab0.hidden = true;
  var box = el("suggestBox"), line = el("fabricLine");
  var sl0 = el("suggestLine"); if (sl0) sl0.hidden = true;
  var pv0 = el("previewBox"); if (pv0) pv0.hidden = true;
  if (!sim || !sim.engines || !sim.engines.length) { box.hidden = true; return; }
  /* v3.8.5 (P-M5): if the suggested engine has no row in engines, do
     not fabricate a suggestion line for it — hide the box, as the
     no-engines path already does. */
  var suggRow = null;
  sim.engines.forEach(function (r) { if (r.engine === sim.suggested) suggRow = r; });
  if (!suggRow) { box.hidden = true; if (sl0) sl0.hidden = true; if (pv0) pv0.hidden = true; line.textContent = ""; return; }
  var btn = el("btnUseSuggested");
  btn.textContent = (I18N[lang] || I18N.en).useSuggested + " (" + engineLabel(sim.suggested) + ")";
  box.hidden = false;
  /* v3.9.20 (Category D) + v3.9.46 (list rendering): the suggestion list
     — best engine as a head, then one row per engine in the host's fixed
     order, each with its real simulated yards and sheets. The old
     one-line strip is gone; the "Use suggested engine" button stays.
     With Kids Nesting on, the host labels the suggestion
     "DEFAULT NESTING" (the original's kids-list label). */
  var bestLabel = (sim.suggestedLabel || engineLabel(sim.suggested)).toUpperCase();
  var stripNote = classicStripNote(sim); /* kept for the log line only — the list no longer carries the Classic detail (Help step 2 does) */
  /* v3.9.46 (UI rebuild, visual8/visual14): the suggestion is a LIST, like
     the OG design — best engine first as a summary head, then one row per
     engine in the host's fixed order (yards + sheets), the best row starred
     and tinted. Same numbers as the old one-line strip, same suggestion
     logic — only the rendering changed. */
  var order = ["classic", "nesting", "canvas", "maxfill"], rows = [];
  order.forEach(function (e) { sim.engines.forEach(function (r) { if (r.engine === e) rows.push(r); }); });
  var sl = el("suggestLine");
  if (sl) {
    /* v3.10.73 (P1-I18N): the headers, the Rows/Waste columns and the
       table aria-label come from the dict at render time (a later
       applyLanguage re-translates the <th> cells through the generic
       [data-i18n] pass and refreshes the aria-label, but a render in
       Bangla mode must not show English headers until the next switch).
       Rows/Waste are the home of the thRows/thWaste keys; the cells read
       r.rows and r.wastePct, which the sim rows already carry. */
    var dict = I18N[lang] || I18N.en;
    sl.innerHTML = '<p class="suggest-head">' + suggestHeadHtml(sim) + '</p>' + /* v3.10.107 (DC-P2-22 S27, deep check): the threshold-K note, when the host says the modes are close. */
      '<table class="suggest-table" aria-label="' + escapeHtml(dict.suggestTitle) + '"><thead><tr><th data-i18n="thEngine">' + escapeHtml(dict.thEngine) + '</th><th class="num" data-i18n="thYards">' + escapeHtml(dict.thYards) + '</th><th class="num" data-i18n="thSheets">' + escapeHtml(dict.thSheets) + '</th><th class="num" data-i18n="thRows">' + escapeHtml(dict.thRows) + '</th><th class="num" data-i18n="thWaste">' + escapeHtml(dict.thWaste) + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var isBest = r.engine === sim.suggested;
        return '<tr' + (isBest ? ' class="best"' : '') + '><td><span data-eng-cell="' + r.engine + '">' + escapeHtml(suggestCellLabel(r.engine)) + '</span>' + (isBest ? ' \u2605' : '') + '</td><td class="num">\u2248' + r.yards.toFixed(1) + ' yd</td><td class="num">' + r.sheets + '</td><td class="num">' + r.rows + '</td><td class="num">' + r.wastePct + '%</td></tr>';
      }).join("") + '</tbody></table>';
    sl.hidden = false;
  }
  line.textContent = "";
  log("Mode suggestion: " + sim.engines.map(function (r) { return engineLabel(r.engine) + " " + r.yards + " yd, " + r.sheets + " sheets, " + r.rows + " rows, " + r.wastePct + "% waste"; }).join(" | ") + ". Suggested: " + engineLabel(sim.suggested) + "." + stripNote);
  renderPreview(sim);
}
/* ===== v3.9.61 (Layout preview, Feature 1): the visual map before
   START — one card per engine under the suggestion list, each with an
   SVG thumbnail of sheet 1 drawn from the host's own Simulate
   placements (never from sample data, never a drawn guess), yards,
   sheets, % used, BEST / +x, tap to pick. The pick only changes the
   button label until "Use chosen layout" is pressed; START then runs
   the picked engine through the normal selectEngine path. A new
   simulation clears the pick (renderSuggestion resets it), so a
   roster change never runs a stale pick. The unit toggle (Inch /
   Meter / Centimeter / Yard / Feet, remembered like the other
   settings) converts the card numbers and the compare line; the
   suggestion list above stays in yards. In Design mode the map is
   labelled "layout map, not the design" — rectangles show piece
   footprints, never artwork. An engine whose pack had no mappable
   placements shows its numbers with "no preview" and no rectangles;
   a failed engine has no card at all (it is absent from sim.engines,
   same as the list).
   v3.9.87 (A8): a pack over 120 placements carries a PARTIAL preview
   (sheet 1 only, "partial":1, "total":<pieces>) instead of null, so
   a 31-player order still gets a map and an arrange button. The card
   draws sheet 1, says plainly it shows sheet 1 only (with the total
   piece count), and hides the sheet pager — only sheet 1 is mapped,
   so flipping to sheet 2 would draw an empty sheet. The yards and
   sheets on the card are still the FULL order's. */
var previewChoice = null;
/* v3.9.97 (63-in + Inch defaults + unit set, Md. 2026-11-26): Inch is
   the base unit and the fresh-load default; the units are Inch, Meter,
   Centimeter, Yard, Feet. গজ is retired — 1 গজ = 1 yard exactly, so a
   stored গজ preference keeps working as Yard, and anything stored
   that is not a real unit falls back to Inch instead of breaking the
   panel. */
var previewUnit = loadStored("m1jersey_preview_unit", "in") || "in";
if (previewUnit === "goj") previewUnit = "yd";
if (["in", "m", "cm", "yd", "ft"].indexOf(previewUnit) === -1) previewUnit = "in";
var previewSheet = {}; /* engine -> sheet index shown (0-based) */
function previewKindColor(k) {
  return { FRONT: "#3f8cff", BACK: "#ff8c1a", SLEEVE: "#7dd87d", PANT: "#c46fd1", TROUSER: "#c46fd1" }[k] || "#9aa4ad";
}
function previewLen(yd, approx) {
  var pre = approx ? "\u2248" : "";
  if (previewUnit === "m") return pre + (yd * 0.9144).toFixed(2) + " m";
  if (previewUnit === "in") return pre + (yd * 36).toFixed(1) + " in";
  if (previewUnit === "cm") return pre + (yd * 91.44).toFixed(1) + " cm";
  if (previewUnit === "ft") return pre + (yd * 3).toFixed(2) + " ft";
  return pre + (+yd).toFixed(1) + " yd";
}
function previewAllUnits(yd) {
  return "<b>" + (yd * 36).toFixed(1) + " in</b> = " + (yd * 0.9144).toFixed(2) + " m = " + (yd * 91.44).toFixed(1) + " cm = " + (+yd).toFixed(1) + " yd = " + (yd * 3).toFixed(1) + " ft";
}
/* v3.9.96 (mockup-v6 preview upgrade, Option A — Md. picked 2026-11-26):
   the thumbnail frame is the WHOLE fabric piece — fabric width
   (settings.rollWidthIn) x the media sheet-length cap
   (mediaSettings.sheetLen, default 220 in), the actual piece length a
   sheet is cut from. The used sheet sits at the top; the unused cap
   below is the part of the piece the sheet does not fill. When the cap
   is 72 in the frame is exactly the mockup's 60 x 72 frame. The frame
   never clips a sheet: it is at least as wide and as tall as the sheet
   shown. The pv-line % is already cut usage (the host shrinks sheets
   to used height before m1WastePct), so the headline only RELABELS it
   — no second cut-usage number is computed anywhere. */
function previewFrameW() {
  var w = parseFloat(settings.rollWidthIn);
  if (isNaN(w) || w <= 0) w = 63;
  return w;
}
function previewFrameL() {
  var l = parseFloat(mediaSettings.sheetLen);
  if (isNaN(l)) l = 220;
  return Math.min(220, Math.max(10, l));
}
function previewFrame(sh) {
  return { w: Math.max(previewFrameW(), sh.w), l: Math.max(previewFrameL(), sh.h) };
}
function previewSheetPiecesArea(row, sheetIdx) {
  var a = 0;
  (row.preview.pieces || []).forEach(function (p) { if (p.s === sheetIdx) a += p.w * p.h; });
  return a;
}
/* v3.9.96 (Option A): the full-area figure for the sheet shown —
   pieces area on that sheet against the WHOLE piece (frame width x
   sheet-length cap). It is UNUSED CAP, not cut waste: the sheet is
   cut from a piece that long, and what the sheet does not fill stays
   on the piece. Never over 100% — the frame is at least the sheet. */
function previewFullAreaLine(row, sheetIdx) {
  var pv = row.preview;
  if (!pv || !pv.sheets || !pv.sheets.length) return "";
  var si = Math.min(sheetIdx, pv.sheets.length - 1), sh = pv.sheets[si];
  if (!sh || !(sh.w > 0) || !(sh.h > 0)) return "";
  var fr = previewFrame(sh);
  var used = Math.round(previewSheetPiecesArea(row, si) / (fr.w * fr.l) * 100);
  if (used > 100) used = 100; /* guard only — the frame is at least the sheet */
  return '<div class="pv-cap">Sheet ' + (si + 1) + ': ' + used + '% of the piece used · ' + (100 - used) + '% unused cap</div>';
}
function previewSvg(row, sheetIdx) {
  var pv = row.preview;
  if (!pv || !pv.sheets || !pv.sheets.length) return "";
  var si = Math.min(sheetIdx, pv.sheets.length - 1), sh = pv.sheets[si];
  if (!sh || !(sh.w > 0) || !(sh.h > 0)) return "";
  var fr = previewFrame(sh);
  var rects = '<rect x="0" y="0" width="' + fr.w + '" height="' + fr.l + '" fill="#232a33"/>' +
    '<rect x="0" y="0" width="' + sh.w + '" height="' + sh.h + '" fill="#10141a"/>';
  (pv.pieces || []).forEach(function (p) {
    if (p.s !== si) return;
    var kind = (p.k === "SLEEVE") ? "SLV" : p.k;
    var tx = "";
    /* One label line, kind + size, only when the rectangle is big
       enough to read at thumbnail scale; every rectangle keeps its
       full label in <title> for hover. */
    if (p.w >= 5 && p.h >= 4) {
      var fs = Math.max(1.1, Math.min(3, p.w / 6));
      tx = '<text x="' + (p.x + p.w / 2).toFixed(1) + '" y="' + (p.y + p.h / 2 + fs * 0.35).toFixed(1) + '" text-anchor="middle" font-size="' + fs.toFixed(1) + '" font-weight="700" fill="#141414">' + escapeHtml(kind + " " + (p.z || "")) + '</text>';
    }
    rects += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" fill="' + previewKindColor(p.k) + '" stroke="#14181d" stroke-width="0.3"><title>' + escapeHtml(p.l || "") + '</title></rect>' + tx;
  });
  /* The unused cap below the used sheet: a dashed cut line on the
     boundary and a plain label in the tail, when the tail is tall
     enough to read. */
  if (fr.l > sh.h + 0.01) {
    rects += '<line x1="0" y1="' + sh.h + '" x2="' + fr.w + '" y2="' + sh.h + '" stroke="#ff8c1a" stroke-width="0.4" stroke-dasharray="2 1.5"/>';
    if (fr.l - sh.h >= 8) {
      rects += '<text x="' + (fr.w / 2).toFixed(1) + '" y="' + (sh.h + (fr.l - sh.h) / 2 + 0.9).toFixed(1) + '" text-anchor="middle" font-size="2.5" fill="#9aa4ad">unused cap</text>';
    }
  }
  return '<svg viewBox="0 0 ' + fr.w + ' ' + fr.l + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Sheet ' + (si + 1) + ' layout">' + rects + '</svg>';
}
function previewUseBtnLabel() {
  var btn = el("btnUseSuggested");
  if (!btn || !lastSimulation || !lastSimulation.suggested) return;
  var eng = previewChoice || lastSimulation.suggested;
  var txt = (previewChoice && previewChoice !== lastSimulation.suggested) ? (I18N[lang] || I18N.en).useChosen : (I18N[lang] || I18N.en).useSuggested;
  btn.textContent = txt + " (" + engineLabel(eng) + ")";
}
function renderPreview(sim) {
  var box = el("previewBox");
  if (!box) return;
  if (!sim || !sim.engines || !sim.engines.length) { box.hidden = true; return; }
  var order = ["classic", "nesting", "canvas", "maxfill"], rows = [];
  order.forEach(function (e) { (sim.engines || []).forEach(function (r) { if (r.engine === e) rows.push(r); }); });
  if (!rows.length) { box.hidden = true; return; }
  var dict = I18N[lang] || I18N.en; /* v3.10.128 (third re-pass P3-8): the suggestion-area strings are translated below. */
  /* v3.9.81 (D7): the +x tag is measured against the SUGGESTED engine's
     yards, not the cheapest. The suggestion list above already calls the
     suggested engine "best for this list" and stars its row, so BEST and
     +0.0 must refer to the same engine — before this, a kids list whose
     suggestion was Nesting for a product reason tagged the cheaper
     Classic "+0.0" while Nesting wore BEST. A dearer engine reads +x
     vs the suggestion; a cheaper one reads −x (what it saves vs the
     suggestion); a rounded diff of 0.0 on a non-suggested engine reads
     ±0.0 — about the same as the suggestion at the shown precision —
     never +0.0 on a card that is not BEST. The suggestion, the yards
     and the packing are untouched. */
  var suggYd = null;
  rows.forEach(function (r) { if (r.engine === sim.suggested) suggYd = r.yards; });
  if (suggYd === null) suggYd = rows[0].yards;
  var chosen = previewChoice || sim.suggested;
  var cRow = null;
  rows.forEach(function (r) { if (r.engine === chosen) cRow = r; });
  var html = '<div class="pv-head"><b>' + dict.pvTitle + '</b>' +
    '<span class="pv-units" role="group" aria-label="Length unit">' +
    [["in", "Inch"], ["m", "Meter"], ["cm", "Centimeter"], ["yd", "Yard"], ["ft", "Feet"]].map(function (u) {
      return '<button type="button" class="pv-ubtn' + (previewUnit === u[0] ? " on" : "") + '" data-u="' + u[0] + '">' + u[1] + "</button>";
    }).join("") + "</span></div>";
  if (cRow) html += '<div class="pv-compare">' + dict.pvChosen + escapeHtml(engineLabel(cRow.engine)) + ": " + previewAllUnits(cRow.yards) + "</div>";
  if (designEnabled()) html += '<p class="pv-note">' + dict.pvNote + '</p>';
  html += '<div class="pv-cards">';
  rows.forEach(function (r) {
    var isBest = r.engine === sim.suggested, isChosen = r.engine === previewChoice;
    var diff = Math.round((r.yards - suggYd) * 10) / 10;
    var tag = isBest ? '<span class="pv-tag-best">' + dict.pvBest + '</span>' : '<span class="pv-tag-plus">' + (diff > 0 ? "+" + previewLen(diff, false) : diff < 0 ? "\u2212" + previewLen(-diff, false) : "\u00b1" + previewLen(0, false)) + "</span>";
    var sheets = (r.preview && r.preview.sheets) ? r.preview.sheets.length : 0;
    var partial = !!(r.preview && r.preview.partial); /* v3.9.87 (A8): sheet 1 only — no pager, and the card says so */
    var sheetIdx = previewSheet[r.engine] || 0;
    if (partial) sheetIdx = 0;
    if (sheetIdx >= sheets) sheetIdx = 0;
    var svg = previewSvg(r, sheetIdx);
    html += '<div class="pv-card' + (isBest ? " best" : "") + (isChosen ? " chosen" : "") + '" data-eng="' + r.engine + '" role="button" tabindex="0" aria-label="' + escapeHtml(engineLabel(r.engine)) + ' layout">' +
      (svg || '<div class="pv-nopreview">' + dict.pvNoPreview + '</div>') +
      '<div class="pv-line"><b>' + previewLen(r.yards, false) + "</b> · " + r.sheets + " " + dict.pvSheets + " · " + (100 - r.wastePct) + dict.pvUsedCut + " · " + tag + "</div>" +
      previewFullAreaLine(r, sheetIdx) +
      '<div class="pv-bar"><i style="width:' + (100 - r.wastePct) + '%"></i></div>' +
      '<div class="pv-label">' + escapeHtml(engineLabel(r.engine)) + " · " + dict.pvSheetOf.replace("{a}", sheetIdx + 1).replace("{b}", sheets || r.sheets) + "</div>" +
      (partial ? '<div class="pv-partial-note">' + dict.pvPartial.replace("{n}", r.preview.total || 0) + '</div>' : "") +
      (!partial && sheets > 1 ? '<div class="pv-pager"><button type="button" class="pv-pg" data-pg="-1" aria-label="Previous sheet">\u2039</button> Sheet <b>' + (sheetIdx + 1) + "</b> of <b>" + sheets + '</b> <button type="button" class="pv-pg" data-pg="1" aria-label="Next sheet">\u203a</button></div>' : "") +
      (r.engine === chosen ? arrangeCardExtra(r) : "") +
      "</div>";
  });
  html += '</div><div class="pv-legend"><span><i style="background:#3f8cff"></i>' + dict.pvFront + '</span>' +
    '<span><i style="background:#ff8c1a"></i>' + dict.pvBack + '</span>' +
    '<span><i style="background:#7dd87d"></i>' + dict.pvSleeve + '</span>' +
    '<span><i style="background:#c46fd1"></i>' + dict.pvPant + '</span>' +
    "<span>" + dict.pvLegend + "</span></div>";
  box.innerHTML = html;
  box.hidden = false;
  previewUseBtnLabel();
}
function previewBoxClick(e) {
  var t = e.target;
  var ub = t.closest ? t.closest(".pv-ubtn") : null;
  if (ub) {
    setSizeUnitSeg(ub.getAttribute("data-u")); /* v3.10.27 (W8): the preview's unit buttons share the size-unit setting with the [In|cm] segs — one helper for all of them */
    return;
  }
  var pg = t.closest ? t.closest(".pv-pg") : null;
  if (pg) {
    e.stopPropagation();
    var card = pg.closest(".pv-card");
    if (!card || !lastSimulation) return;
    var eng = card.getAttribute("data-eng"), row = null;
    (lastSimulation.engines || []).forEach(function (r) { if (r.engine === eng) row = r; });
    var n = (row && row.preview && row.preview.sheets) ? row.preview.sheets.length : 0;
    if (!n) return;
    if (row.preview.partial) return; /* v3.9.87 (A8): only sheet 1 is mapped — the pager is hidden, but never page a partial preview */
    var cur = previewSheet[eng] || 0;
    cur = ((cur + parseInt(pg.getAttribute("data-pg"), 10)) % n + n) % n;
    previewSheet[eng] = cur;
    renderPreview(lastSimulation);
    return;
  }
  var ar = t.closest ? t.closest(".ar-open") : null;
  if (ar) {
    e.stopPropagation();
    openArrangeBox(ar.getAttribute("data-ar-eng"));
    return;
  }
  var cd = t.closest ? t.closest(".pv-card") : null;
  if (cd) {
    previewChoice = cd.getAttribute("data-eng");
    renderPreview(lastSimulation);
    log("Layout preview picked: " + engineLabel(previewChoice) + " — press Use chosen layout to run it.");
  }
}
function previewBoxKey(e) {
  if ((e.key === "Enter" || e.key === " ") && e.target && e.target.classList && e.target.classList.contains("pv-card")) {
    e.preventDefault();
    previewChoice = e.target.getAttribute("data-eng");
    renderPreview(lastSimulation);
    log("Layout preview picked: " + engineLabel(previewChoice) + " — press Use chosen layout to run it.");
  }
}
/* ===== v3.9.62 (Block arrange, Feature 2): arrange the first sheet by
   hand — the chosen engine's sheet-0 pieces on a fabric-width x
   fabric-length frame, the rest in the tray. The geometry always comes
   from the host's own Simulate preview (never sample data, never a
   drawn guess): sheet-0 pieces start on the sheet, sheets 1+ in the
   tray, keyed by the preview's host piece index "i". Drag (mouse or
   finger, 1-in snap), tap to select, Rotate (or double-tap) turns a
   piece — rotation is off for Classic and in Design mode, and the
   host enforces the same rule. The stats keep the v6 two-number
   discipline: the headline is the CUT usage (what you pay for), the
   WASTE cell and the "Fabric used" line still show the full piece,
   tail included. "Use this arrangement" sends it with START as
   customArrangement; a new simulation, a width change, or a split
   order runs the auto pack instead. Per-size arrangements are saved
   to the host (M1JerseySaveArrangement) — host-stored, so a restart
   clears them; the panel re-saves from the block area. */
var activeArrangement = null; /* sent on the run payload when set: {engine, size, fabricWIn, sheetLenIn, rosterSig, pieces:[{piece,x,y,w,h,rotated}]} */
var arrangeState = null; /* {engine, viewSize, frameWIn, frameLIn, views, pieces, autoPieces, sizes, savedSizes, rosterSig, readout, scale, savedLogged} — v3.9.83 (D10): `pieces` is the ONE shared store, one object per host piece index; every view's `pieces` list holds the SAME objects (not copies), so an edit in any view is visible in every view that shows that piece. `autoPieces` is the one shared auto-layout snapshot the views' autoPieces filter. */
var arrangeSelected = null; /* host piece index in the current view, or null */
var arrangeDrag = null;
var arrangeLastTap = null;
function fabricLengthIn() {
  var v = parseFloat(settings.fabricLengthIn);
  if (isNaN(v)) return 72;
  return Math.min(220, Math.max(12, v));
}
function arrangeUnitLabel() { return { in: "in", m: "m", cm: "cm", yd: "yd", ft: "ft" }[previewUnit] || "in"; }
function arrangeInToUnit(inches) {
  if (previewUnit === "m") return inches * 0.9144 / 36;
  if (previewUnit === "in") return inches;
  if (previewUnit === "cm") return inches * 2.54;
  if (previewUnit === "ft") return inches / 12;
  return inches / 36; /* yd */
}
function arrangeUnitToIn(v) {
  if (previewUnit === "m") return v * 36 / 0.9144;
  if (previewUnit === "in") return v;
  if (previewUnit === "cm") return v / 2.54;
  if (previewUnit === "ft") return v * 12;
  return v * 36; /* yd */
}
function arrangeFmtUnit(v) {
  /* v3.10.78 (P3-B5, section audit): size/length fields keep one decimal
     in inches/cm — the stored values are already rounded to 0.1 in, so
     63.5 showed "64" and 100.4 showed "100". Whole values still show
     whole ("63", not "63.0"); ft/m/yd keep their 2 decimals. */
  if (previewUnit === "in" || previewUnit === "cm") return String(Math.round(v * 10) / 10);
  return v.toFixed(2);
}
/* v3.9.97: one helper for the min/max/step of a width/length input in
   the current unit, so the fabric row, the arrange bar and the Run
   Settings roll width cannot drift apart. Inches and centimeters step
   by 1, feet by 0.1, meters and yards by 0.01. */
function unitRange(minIn, maxIn) {
  if (previewUnit === "in") return { min: String(minIn), max: String(maxIn), step: "1" };
  if (previewUnit === "m") return { min: (minIn * 0.9144 / 36).toFixed(2), max: (maxIn * 0.9144 / 36).toFixed(2), step: "0.01" };
  if (previewUnit === "cm") return { min: String(Math.round(minIn * 2.54)), max: String(Math.round(maxIn * 2.54)), step: "1" };
  if (previewUnit === "ft") return { min: (minIn / 12).toFixed(2), max: (maxIn / 12).toFixed(2), step: "0.1" };
  return { min: (minIn / 36).toFixed(2), max: (maxIn / 36).toFixed(2), step: "0.01" }; /* yd */
}
function unitStep() {
  if (previewUnit === "in" || previewUnit === "cm") return "1";
  if (previewUnit === "ft") return "0.1";
  return "0.01";
}
/* v3.10.27 (W8): the GAP unit — its own [In|cm] setting, separate
   from the size unit above. Gaps are small (0–2 in, 0–5 in for the
   accessory gaps), so inch is too coarse a step for them sometimes
   and cm is offered. Stored in inches everywhere, like the size
   fields; only the display converts. Remembered on this computer. */
var gapUnit = loadStored("m1jersey_gap_unit", "in") || "in";
if (["in", "cm"].indexOf(gapUnit) === -1) gapUnit = "in";
function gapUnitLabel() { return gapUnit === "cm" ? "cm" : "in"; }
function gapInToUnit(inches) { return gapUnit === "cm" ? inches * 2.54 : inches; }
function gapUnitToIn(v) { return gapUnit === "cm" ? v / 2.54 : v; }
function gapFmtUnit(v) { return String(Math.round(v * 100) / 100); } /* gaps keep 2 decimals in both units (0.5 in, 1.27 cm); the size fields keep 1 decimal since v3.10.78 (P3-B5) */
/* v3.10.27 (W8): min/max/step of a gap input in the current gap unit
   — same reason as unitRange above, so the browser never range-blocks
   a Centimeter gap against the 0–2 in limits. cm steps by 0.1, in by
   0.05 (the mockup's steps). */
function gapUnitRange(minIn, maxIn) {
  if (gapUnit === "cm") return { min: String(Math.round(minIn * 2.54 * 100) / 100), max: String(Math.round(maxIn * 2.54 * 100) / 100), step: "0.1" };
  return { min: String(minIn), max: String(maxIn), step: "0.05" };
}
/* v3.10.27 (W8): set the SIZE unit from any of its switches — the
   preview's own unit buttons and the two [In|cm] segs (Media Control
   pair + fabric row) all share this ONE setting, so a click on any
   of them re-renders the same set: preview cards, fabric row, Media
   Control inputs, arrange bar. The stored inches never change. */
function setSizeUnitSeg(u) {
  previewUnit = u;
  store("m1jersey_preview_unit", previewUnit);
  renderPreview(lastSimulation);
  renderFabricRow();
  applyMediaInputs();
  renderLengthSuggestion(); /* v3.10.28 (W5a): the suggestion value is a size-unit display too — it follows the unit switch */
  if (arrangeState) renderArrangeBox();
}
function arrangeLen(inches) {
  if (previewUnit === "m") return (inches * 0.9144 / 36).toFixed(2) + " m";
  if (previewUnit === "in") return (+inches).toFixed(1) + " in";
  if (previewUnit === "cm") return (inches * 2.54).toFixed(1) + " cm";
  if (previewUnit === "ft") return (inches / 12).toFixed(2) + " ft";
  return (inches / 36).toFixed(1) + " yd";
}
function arrangeAllUnits(wIn, lIn) {
  return arrangeFmtUnit(arrangeInToUnit(wIn)) + " \u00d7 " + arrangeFmtUnit(arrangeInToUnit(lIn)) + " " + arrangeUnitLabel() + " = " +
    (wIn * 0.9144 / 36).toFixed(2) + " \u00d7 " + (lIn * 0.9144 / 36).toFixed(2) + " m = " +
    (wIn * 2.54).toFixed(1) + " \u00d7 " + (lIn * 2.54).toFixed(1) + " cm = " +
    Math.round(wIn) + " \u00d7 " + Math.round(lIn) + " in = " +
    (wIn / 36).toFixed(2) + " \u00d7 " + (lIn / 36).toFixed(2) + " yd = " +
    (wIn / 12).toFixed(2) + " \u00d7 " + (lIn / 12).toFixed(2) + " ft";
}
function arrangeRosterSig() {
  /* v3.9.70 (A4): sign the roster AS THE RUN SEES IT — bulk-expanded,
     disabled rows included — because the host signs data.roster, which
     readOptions already bulk-expands. Signing the table roster instead
     would refuse every arranged run that has a BULKQTY row (its copies
     carry empty name/num). Same string and hash as the host's
     m1RosterSig: name|num|size; per player, in roster order. */
  var list = expandBulkRows(roster);
  var s = "";
  list.forEach(function (p) { s += (p.name || "") + "|" + (p.num || "") + "|" + (p.size || "") + ";"; });
  var h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000000007;
  return "r" + list.length + "-" + h;
}
function arrangeCardExtra(row) {
  var pv = row.preview;
  if (!pv || !pv.sheets || !pv.sheets.length) return "";
  if (pv.sheets[0].c === 1) return '<p class="ar-canvas-note">Canvas reuse is on — the first sheet is your artboard, so it cannot be arranged. Turn off \u2018Reuse my artboard\u2019 to arrange it.</p>';
  var hasPieces = (pv.pieces || []).some(function (p) { return p.s === 0 && typeof p.i === "number"; });
  if (!hasPieces) return "";
  return '<button type="button" class="ar-open" data-ar-eng="' + row.engine + '">Arrange it myself \u2014 drag the blocks</button>';
}
function arrangeCurrentView() {
  if (!arrangeState) return null;
  return arrangeState.views[arrangeState.viewSize] || null;
}
function arrangeBuildViews(row) {
  var pieces = (row.preview && row.preview.pieces) || [];
  var sizes = [], seenSize = {};
  pieces.forEach(function (p) {
    var z = p.z || "?";
    if (!seenSize[z]) { seenSize[z] = true; sizes.push(z); }
  });
  sizes.sort(function (a, b) {
    var ia = CANONICAL_SIZES.indexOf(a), ib = CANONICAL_SIZES.indexOf(b);
    if (ia === -1 && ib === -1) return a < b ? -1 : 1;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  arrangeState.sizes = sizes;
  var keys = ["ALL"].concat(sizes);
  /* v3.9.83 (D10): ONE shared piece store, keyed by host piece index.
     Before, each view got its own mapped copy of the host pieces, so
     arrangeMovePiece mutated only the current view and an edit made in
     a size tab was silently discarded by "Use this arrangement" from
     ALL. Now every view holds the SAME piece objects — a drag, rotate
     or tray move in any view is visible in every view that shows that
     piece, because there is only one object to see. The per-view
     autoPieces are filters of the one shared auto snapshot, so a Reset
     restores the shared piece in place (arrangeRestoreAuto) instead of
     rebuilding a view-local copy. Per-size tabs still show only that
     size's pieces — the filter, not a copy, is what differs per view. */
  var shared = pieces.map(function (p) {
    return { i: p.i, x: p.x, y: p.y, w: p.w, h: p.h, rot: !!p.r, kind: p.k, size: p.z, label: p.l || "", placed: p.s === 0 };
  });
  arrangeState.pieces = shared;
  arrangeState.autoPieces = shared.map(function (p) { return { i: p.i, x: p.x, y: p.y, w: p.w, h: p.h, rot: p.rot, placed: p.placed, size: p.size }; });
  keys.forEach(function (key) {
    var list = shared.filter(function (p) { return key === "ALL" || p.size === key; });
    var auto = arrangeState.autoPieces.filter(function (p) { return key === "ALL" || p.size === key; });
    var autoUsed = 0;
    list.forEach(function (p) { if (p.placed) autoUsed = Math.max(autoUsed, p.y + p.h); });
    arrangeState.views[key] = { size: key, pieces: list, autoPieces: auto, autoUsed: autoUsed, saved: false, savedChecked: false };
  });
}
function openArrangeBox(engine) {
  if (!lastSimulation) return;
  var row = null;
  (lastSimulation.engines || []).forEach(function (r) { if (r.engine === engine) row = r; });
  if (!row || !row.preview || !row.preview.pieces || !row.preview.pieces.length) return;
  if (!row.preview.pieces.some(function (p) { return typeof p.i === "number"; })) return;
  arrangeState = { engine: engine, viewSize: "ALL", views: {}, sizes: [], savedSizes: [],
    frameWIn: settings.rollWidthIn || 63, frameLIn: fabricLengthIn(), rosterSig: arrangeRosterSig(), readout: "", scale: 5, savedLogged: false,
    /* v3.9.87 (A8): a partial preview maps sheet 1 only — the box says
       so plainly (renderArrangeBox), and the rest of the order stays on
       the auto pack: arrangeUse sends only the placed (sheet-0)
       pieces and the host re-packs every unplaced piece. */
    partial: !!(row.preview && row.preview.partial), totalPieces: (row.preview && row.preview.total) || 0 };
  arrangeBuildViews(row);
  arrangeSelected = null;
  var box = el("arrangeBox");
  if (box) box.hidden = false;
  renderArrangeBox();
  log("Block arrange opened for " + engineLabel(engine) + " — drag the blocks on the sheet, or tap one and press Rotate.");
  arrangeRefreshSaved();
}
function closeArrangeBox() {
  arrangeState = null; arrangeSelected = null; arrangeDrag = null;
  var box = el("arrangeBox");
  if (box) box.hidden = true;
}
function arrangeRotateAllowed() {
  if (arrangeState && arrangeState.engine === "classic") return { ok: false, reason: "Classic bodies are placed by the 90-degree strip and sleeves never turn — rotation is off for Classic." };
  if (designEnabled()) return { ok: false, reason: "Designs are never turned sideways — rotation is off in Design mode." };
  return { ok: true, reason: "" };
}
function arrangeOverlaps(view, x, y, w, h, skipI) {
  return view.pieces.some(function (q) {
    if (!q.placed || q.i === skipI) return false;
    var ox = Math.min(x + w, q.x + q.w) - Math.max(x, q.x);
    var oy = Math.min(y + h, q.y + q.h) - Math.max(y, q.y);
    return ox > 0.01 && oy > 0.01;
  });
}
function arrangeInFrame(view, x, y, w, h) {
  return x >= -0.01 && y >= -0.01 && x + w <= arrangeState.frameWIn + 0.01 && y + h <= arrangeState.frameLIn + 0.01;
}
function arrangeSetReadout(msg) {
  if (arrangeState) arrangeState.readout = msg;
  var r = el("arReadout");
  if (r) r.textContent = msg;
}
function arrangeFlash(i) {
  var box = el("arrangeBox");
  if (!box) return;
  var b = box.querySelector('.ar-block[data-i="' + i + '"]');
  if (!b) return;
  b.classList.add("flash");
  setTimeout(function () { b.classList.remove("flash"); }, 350);
}
/* v3.9.83 (D10): saved-arrangement invalidation follows the PIECE, not
   just the view it was edited in. Before, arrangeMarkEdited(view) only
   cleared the current view's saved flag — an edit made in ALL left the
   size view's saved copy standing (stale: it no longer matches the
   piece), and an edit in a size tab left ALL's view of it stale the
   other way. Now a single-piece edit clears the saved flag of every
   view holding that piece (its size view; ALL is never saved), and a
   view-wide edit (Reset / Clear) clears it for every piece in the
   view — so Reset in ALL clears every size's saved copy, whose pieces
   it just restored to auto. arrangeMarkEdited(view) is kept as the
   view-wide form (Reset / Clear call it); single-piece edits call
   arrangeMarkPieceEdited(i). Both re-render the tabs/saved line only
   when something was actually cleared. */
function arrangeMarkPieceEdited(i) {
  if (!arrangeState) return;
  var cleared = false;
  Object.keys(arrangeState.views).forEach(function (key) {
    var v = arrangeState.views[key];
    if (!v || !v.saved) return;
    var holds = false;
    v.pieces.forEach(function (p) { if (p.i === i) holds = true; });
    if (!holds) return;
    v.saved = false;
    cleared = true;
    if (v.size !== "ALL") {
      var idx = arrangeState.savedSizes.indexOf(v.size);
      if (idx !== -1) arrangeState.savedSizes.splice(idx, 1);
      callJsx("M1JerseyClearArrangement", { size: v.size }, function () {});
      log("Saved arrangement for " + v.size + " changed — the saved copy is cleared; save again to keep it.");
    }
  });
  if (cleared) { renderArrangeTabs(); renderArrangeSavedLine(); }
}
function arrangeMarkEdited(view) {
  if (!view || !arrangeState) return;
  var cleared = false;
  view.pieces.forEach(function (p) {
    Object.keys(arrangeState.views).forEach(function (key) {
      var v = arrangeState.views[key];
      if (!v || !v.saved) return;
      var holds = false;
      v.pieces.forEach(function (q) { if (q.i === p.i) holds = true; });
      if (!holds) return;
      v.saved = false;
      cleared = true;
      if (v.size !== "ALL") {
        var idx = arrangeState.savedSizes.indexOf(v.size);
        if (idx !== -1) arrangeState.savedSizes.splice(idx, 1);
        callJsx("M1JerseyClearArrangement", { size: v.size }, function () {});
        log("Saved arrangement for " + v.size + " changed — the saved copy is cleared; save again to keep it.");
      }
    });
  });
  if (cleared) { renderArrangeTabs(); renderArrangeSavedLine(); }
}
/* v3.9.83 (D10): restore a view's pieces to the auto layout IN PLACE.
   Before, Reset / Clear rebuilt view.pieces with fresh objects from
   autoPieces — with a shared store that would have silently un-shared
   the view (its pieces would be new copies again). Restoring the
   shared objects' fields keeps every view showing the same piece. */
function arrangeRestoreAuto(view) {
  if (!view) return;
  view.autoPieces.forEach(function (a) {
    var p = arrangeFindPiece(view, a.i);
    if (!p) return;
    p.x = a.x; p.y = a.y; p.w = a.w; p.h = a.h; p.rot = a.rot; p.placed = a.placed;
  });
}
function arrangeScale() {
  var wrap = el("arSheetWrap");
  var avail = wrap ? wrap.clientWidth : 0;
  if (avail > 0 && arrangeState) return Math.round(avail / arrangeState.frameWIn * 100) / 100;
  return 5;
}
function renderArrangeFabric() {
  if (!arrangeState) return;
  var w = el("arW"), l = el("arL"), u = el("arUnitLabel"), s = el("arFabricType"), line = el("arUnitsLine");
  if (w) {
    w.value = arrangeFmtUnit(arrangeInToUnit(arrangeState.frameWIn));
    var wr = unitRange(24, 120);
    w.min = wr.min; w.max = wr.max; w.step = wr.step;
  }
  if (l) {
    l.value = arrangeFmtUnit(arrangeInToUnit(arrangeState.frameLIn));
    var lr = unitRange(12, 220);
    l.min = lr.min; l.max = lr.max; l.step = lr.step;
  }
  if (u) u.textContent = arrangeUnitLabel();
  if (s) {
    var main = el("selFabricType");
    if (main) s.innerHTML = main.innerHTML;
    s.value = settings.fabricType || "";
  }
  if (line) line.textContent = arrangeAllUnits(arrangeState.frameWIn, arrangeState.frameLIn);
}
function renderArrangeTabs() {
  var tabs = el("arTabs");
  if (!tabs || !arrangeState) return;
  var html = "";
  ["ALL"].concat(arrangeState.sizes).forEach(function (key) {
    var label = key === "ALL" ? "All sizes" : key;
    var saved = arrangeState.savedSizes.indexOf(key) !== -1;
    html += '<button type="button" class="ar-tab' + (arrangeState.viewSize === key ? " on" : "") + '" data-size="' + key + '">' + escapeHtml(label) + (saved ? " \u2713" : "") + "</button>";
  });
  tabs.innerHTML = html;
}
function renderArrangeSavedLine() {
  var line = el("arSavedLine");
  if (!line || !arrangeState) return;
  line.textContent = arrangeState.savedSizes.length ? "Saved for: " + arrangeState.savedSizes.join(", ") : "";
}
function renderArrangeBox() {
  var box = el("arrangeBox");
  if (!box || !arrangeState) return;
  var view = arrangeCurrentView();
  var rot = arrangeRotateAllowed();
  var html = '<div class="ar-head"><b>Arrange it myself — ' + escapeHtml(engineLabel(arrangeState.engine)) + " · " + (arrangeState.viewSize === "ALL" ? "All sizes" : escapeHtml(arrangeState.viewSize)) + '</b><button type="button" class="ar-close" data-ar="close" aria-label="Close arrange">\u00d7</button></div>' +
    (arrangeState.partial ? '<div class="ar-partial-note">Only sheet 1 is shown — this order has ' + arrangeState.totalPieces + ' pieces, too many to map all at once. The rest stays on the auto pack: use this arrangement to arrange sheet 1 only.</div>' : "") +
    '<div class="ar-fabric">Width \u00d7 Height = <input type="number" id="arW" aria-label="Fabric width"> \u00d7 <input type="number" id="arL" aria-label="Fabric length"> <span id="arUnitLabel"></span> <select id="arFabricType" aria-label="Fabric type"></select><div class="ar-units-line" id="arUnitsLine"></div></div>' +
    '<div class="ar-tabs" id="arTabs"></div>';
  if (!view || !view.pieces.length) {
    var sz = arrangeState.viewSize === "ALL" ? "" : arrangeState.viewSize;
    html += '<div class="ar-empty">No ' + escapeHtml(sz) + ' players in this list — nothing to arrange. Pick another size above.</div>';
    box.innerHTML = html;
    renderArrangeTabs();
    renderArrangeFabric();
    return;
  }
  var sizeLabel = arrangeState.viewSize === "ALL" ? "All sizes" : arrangeState.viewSize;
  html += '<div class="ar-toolbar"><button type="button" data-ar="rotate" id="arRotate"' + (rot.ok ? "" : " disabled") + '>Rotate</button>' +
    (rot.ok ? "" : '<span class="ar-rot-note">' + escapeHtml(rot.reason) + "</span>") +
    '<button type="button" data-ar="reset">Reset</button>' +
    '<button type="button" data-ar="use">Use this arrangement</button>' +
    '<button type="button" data-ar="save" id="arSave"' + (arrangeState.viewSize === "ALL" ? " disabled" : "") + '>\u2713 Save arrangement for ' + escapeHtml(sizeLabel) + "</button>" +
    '<button type="button" data-ar="clear" id="arClear"' + (arrangeState.viewSize === "ALL" ? " disabled" : "") + '>Clear saved for ' + escapeHtml(sizeLabel) + "</button></div>" +
    '<div class="ar-stats" id="arStats"></div>' +
    '<div class="ar-cutline-note" id="arCutNote"></div>' +
    '<div class="ar-sheet-wrap" id="arSheetWrap"><div class="ar-sheet" id="arSheet"></div></div>' +
    '<div class="ar-tray" id="arTray"></div>' +
    '<p class="ar-readout" id="arReadout">' + escapeHtml(arrangeState.readout || "") + "</p>" +
    '<p class="ar-savedline" id="arSavedLine"></p>';
  box.innerHTML = html;
  renderArrangeTabs();
  renderArrangeFabric();
  renderArrangeSavedLine();
  renderArrangeSheet();
  renderArrangeStats();
}
function renderArrangeSheet() {
  var sheet = el("arSheet");
  var view = arrangeCurrentView();
  if (!sheet || !view || !arrangeState) return;
  var scale = arrangeScale();
  arrangeState.scale = scale;
  var W = arrangeState.frameWIn, L = arrangeState.frameLIn;
  sheet.style.height = (L * scale).toFixed(1) + "px";
  sheet.style.backgroundImage = "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)";
  sheet.style.backgroundSize = scale.toFixed(2) + "px " + scale.toFixed(2) + "px";
  var usedLen = 0;
  view.pieces.forEach(function (p) { if (p.placed) usedLen = Math.max(usedLen, p.y + p.h); });
  var html = "";
  view.pieces.forEach(function (p) {
    if (!p.placed) return;
    var kind = p.kind === "SLEEVE" ? "SLV" : (p.kind === "TROUSER" ? "TRSR" : p.kind);
    var fs = Math.max(8, Math.min(12, p.w * scale / 6));
    html += '<div class="ar-block' + (arrangeSelected === p.i ? " sel" : "") + '" data-i="' + p.i + '" style="left:' + (p.x * scale).toFixed(1) + "px;top:" + (p.y * scale).toFixed(1) + "px;width:" + (p.w * scale).toFixed(1) + "px;height:" + (p.h * scale).toFixed(1) + "px;background:" + previewKindColor(p.kind) + ";font-size:" + fs.toFixed(0) + 'px;line-height:' + Math.max(10, p.h * scale / 2).toFixed(0) + 'px" title="' + escapeHtml(p.label || "") + '">' + escapeHtml(kind + " " + (p.size || "")) + "</div>";
  });
  if (usedLen > 0 && usedLen < L - 0.01) html += '<div class="ar-usedline" style="top:' + (usedLen * scale).toFixed(1) + 'px"></div>';
  html += '<div class="ar-cutline" style="top:' + (L * scale - 1).toFixed(1) + 'px"></div>';
  sheet.innerHTML = html;
  var tray = el("arTray");
  if (tray) {
    var chips = '<span class="ar-tray-label">Tray — drag a piece onto the sheet, or tap Reset for the auto layout.</span>';
    view.pieces.forEach(function (p) {
      if (p.placed) return;
      chips += '<span class="ar-chip" data-i="' + p.i + '" style="background:' + previewKindColor(p.kind) + '" title="' + escapeHtml(p.label || "") + '">' + escapeHtml(p.label || ((p.kind === "SLEEVE" ? "SLV" : p.kind) + " " + (p.size || ""))) + "</span>";
    });
    tray.innerHTML = chips;
  }
}
function renderArrangeStats() {
  var stats = el("arStats"), note = el("arCutNote");
  var view = arrangeCurrentView();
  if (!stats || !note || !view || !arrangeState) return;
  var placed = view.pieces.filter(function (p) { return p.placed; });
  var usedLen = 0, area = 0;
  placed.forEach(function (p) { usedLen = Math.max(usedLen, p.y + p.h); area += p.w * p.h; });
  var rows = {};
  placed.forEach(function (p) { rows[Math.round(p.y * 10) / 10] = true; });
  var rowN = Object.keys(rows).length;
  var frameArea = arrangeState.frameWIn * arrangeState.frameLIn;
  var wasteFull = frameArea > 0 ? 100 - area / frameArea * 100 : 0;
  var cutUsed = usedLen > 0 ? area / (arrangeState.frameWIn * usedLen) * 100 : 0;
  var diff = view.autoUsed - usedLen; /* inches saved vs the auto layout (+ = saved) */
  var saving = "";
  if (Math.abs(diff) < 0.05) saving = "same as auto";
  else if (diff > 0) saving = "\u2212" + arrangeLen(diff) + " vs auto";
  else saving = "+" + arrangeLen(-diff) + " vs auto";
  var saveCls = Math.abs(diff) < 0.05 ? "" : (diff > 0 ? "ar-save-good" : "ar-save-bad");
  stats.innerHTML = '<div class="ar-stat"><b>' + escapeHtml(arrangeLen(usedLen)) + "</b><span>USED</span></div>" +
    '<div class="ar-stat"><b>' + placed.length + "</b><span>PANELS</span></div>" +
    '<div class="ar-stat"><b>' + rowN + "</b><span>ROWS</span></div>" +
    '<div class="ar-stat"><b>' + wasteFull.toFixed(1) + "%</b><span>WASTE</span></div>";
  var tail = Math.max(0, arrangeState.frameLIn - usedLen);
  note.innerHTML = "Used <b>" + cutUsed.toFixed(0) + "%</b> of the cut length <span class=\"" + saveCls + "\">" + escapeHtml(saving) + "</span> · Fabric used: " + escapeHtml(arrangeLen(usedLen)) + " of " + escapeHtml(arrangeLen(arrangeState.frameLIn)) + " · " + escapeHtml(arrangeLen(tail)) + " empty at the end";
}
function arrangeFindPiece(view, i) {
  var found = null;
  view.pieces.forEach(function (p) { if (p.i === i) found = p; });
  return found;
}
function arrangeMovePiece(i, x, y) {
  var view = arrangeCurrentView();
  if (!view || !arrangeState) return false;
  var piece = arrangeFindPiece(view, i);
  if (!piece) return false;
  x = Math.round(x); y = Math.round(y);
  if (piece.placed && x === piece.x && y === piece.y) return true;
  if (!arrangeInFrame(view, x, y, piece.w, piece.h)) {
    if (x + piece.w > arrangeState.frameWIn + 0.01) arrangeSetReadout("That piece sticks out past the edge of the roll — it stays where it was.");
    else if (y + piece.h > arrangeState.frameLIn + 0.01) arrangeSetReadout("That piece sticks out past the end of the fabric — it stays where it was.");
    else arrangeSetReadout("That piece does not fit on the sheet — it stays where it was.");
    arrangeFlash(i);
    return false;
  }
  if (arrangeOverlaps(view, x, y, piece.w, piece.h, i)) {
    arrangeSetReadout("That piece overlaps another one — it stays where it was.");
    arrangeFlash(i);
    return false;
  }
  piece.x = x; piece.y = y; piece.placed = true;
  /* v3.9.83 (D10): the piece IS the shared object, so this edit is
     already visible in every view holding it — no copy to sync. Only
     the saved flag follows the piece (arrangeMarkPieceEdited). */
  arrangeMarkPieceEdited(i);
  arrangeSetReadout("");
  return true;
}
function arrangeTrayPiece(i) {
  var view = arrangeCurrentView();
  if (!view || !arrangeState) return false;
  var piece = arrangeFindPiece(view, i);
  if (!piece || !piece.placed) return false;
  piece.placed = false;
  arrangeSelected = null;
  /* v3.9.83 (D10): shared object — the tray move shows in every view. */
  arrangeMarkPieceEdited(i);
  arrangeSetReadout("Back in the tray.");
  return true;
}
function arrangeRotatePiece(view, piece) {
  var origX = piece.x, origY = piece.y, w = piece.w, h = piece.h;
  var cands = [[origX, origY]];
  var d;
  for (d = 1; d <= 8; d++) { cands.push([origX - d, origY]); cands.push([origX, origY - d]); cands.push([origX - d, origY - d]); }
  for (var c = 0; c < cands.length; c++) {
    var cx = cands[c][0], cy = cands[c][1];
    if (arrangeInFrame(view, cx, cy, h, w) && !arrangeOverlaps(view, cx, cy, h, w, piece.i)) {
      piece.x = cx; piece.y = cy; piece.w = h; piece.h = w; piece.rot = !piece.rot;
      return { ok: true, moved: cx !== origX || cy !== origY };
    }
  }
  return { ok: false };
}
function arrangeRotateSelected() {
  var view = arrangeCurrentView();
  if (!view || !arrangeState) return;
  var rot = arrangeRotateAllowed();
  if (!rot.ok) { arrangeSetReadout(rot.reason); return; }
  if (arrangeSelected === null || arrangeSelected === undefined) { arrangeSetReadout("Tap a piece first, then press Rotate."); return; }
  var piece = arrangeFindPiece(view, arrangeSelected);
  if (!piece) { arrangeSetReadout("Tap a piece first, then press Rotate."); return; }
  if (!piece.placed) { arrangeSetReadout("Drag the piece onto the sheet first — the tray cannot be rotated."); return; }
  var r = arrangeRotatePiece(view, piece);
  if (!r.ok) {
    arrangeSetReadout("There is no room to turn that piece here — it stays as it was.");
    arrangeFlash(piece.i);
    return;
  }
  arrangeMarkPieceEdited(piece.i);
  arrangeSetReadout(r.moved ? "Turned — and nudged to the nearest spot it fits." : "Turned.");
  renderArrangeBox();
}
function arrangeResetView() {
  var view = arrangeCurrentView();
  if (!view || !arrangeState) return;
  /* v3.9.83 (D10): restore IN PLACE — rebuilding view.pieces would
     un-share the view. Resetting ALL restores every piece, so every
     size's saved copy is cleared by arrangeMarkEdited(view). */
  arrangeRestoreAuto(view);
  arrangeSelected = null;
  arrangeMarkEdited(view);
  arrangeSetReadout("Back to the auto layout for " + (arrangeState.viewSize === "ALL" ? "all sizes" : arrangeState.viewSize) + ".");
  renderArrangeBox();
}
/* v3.9.70 (D11): "Use this arrangement" validates the CURRENT view
   before staging — the same in-frame and overlap checks the drag path
   already uses (arrangeInFrame / arrangeOverlaps), so a piece that slid
   past the edge when the width shrank (the length shrink trays pieces,
   the width shrink does not) can never be sent to START. A failure
   refuses with a plain readout naming the piece and KEEPS THE BOX OPEN
   — nothing is silently trayed or clamped, the user sees what is wrong
   and fixes it. Returns {ok:true} or {ok:false, reason, piece}. */
function arrangeValidateForUse(view) {
  var placed = view.pieces.filter(function (p) { return p.placed; });
  var i, p;
  for (i = 0; i < placed.length; i++) {
    p = placed[i];
    if (!arrangeInFrame(view, p.x, p.y, p.w, p.h)) {
      if (p.x + p.w > arrangeState.frameWIn + 0.01) return { ok: false, piece: p.i, reason: "Piece \"" + (p.label || p.i) + "\" sticks out past the edge of the roll (it ends " + (p.x + p.w).toFixed(1) + " in across a " + arrangeState.frameWIn + "-in roll) — move it left, or back to the tray." };
      if (p.y + p.h > arrangeState.frameLIn + 0.01) return { ok: false, piece: p.i, reason: "Piece \"" + (p.label || p.i) + "\" sticks out past the end of the fabric (it ends " + (p.y + p.h).toFixed(1) + " in down a " + arrangeState.frameLIn + "-in piece) — move it up, or back to the tray." };
      return { ok: false, piece: p.i, reason: "Piece \"" + (p.label || p.i) + "\" is outside the fabric piece — move it back onto the sheet, or to the tray." };
    }
  }
  for (i = 0; i < placed.length; i++) {
    p = placed[i];
    if (arrangeOverlaps(view, p.x, p.y, p.w, p.h, p.i)) {
      var other = null;
      view.pieces.forEach(function (q) {
        if (!other && q.placed && q.i !== p.i) {
          var ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x);
          var oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
          if (ox > 0.01 && oy > 0.01) other = q;
        }
      });
      return { ok: false, piece: p.i, reason: "Piece \"" + (p.label || p.i) + "\" overlaps piece \"" + ((other && other.label) || (other && other.i) || "?") + "\" — move one of them apart." };
    }
  }
  return { ok: true, reason: "" };
}
function arrangeUse() {
  var view = arrangeCurrentView();
  if (!view || !arrangeState) return;
  var placed = view.pieces.filter(function (p) { return p.placed; });
  if (!placed.length) { arrangeSetReadout("Place at least one piece on the sheet first."); return; }
  var valid = arrangeValidateForUse(view);
  if (!valid.ok) { arrangeSetReadout(valid.reason); arrangeFlash(valid.piece); return; }
  activeArrangement = { engine: arrangeState.engine, size: arrangeState.viewSize, fabricWIn: arrangeState.frameWIn, sheetLenIn: arrangeState.frameLIn, rosterSig: arrangeState.rosterSig,
    pieces: placed.map(function (p) { return { piece: p.i, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, w: Math.round(p.w * 10) / 10, h: Math.round(p.h * 10) / 10, rotated: !!p.rot }; }) };
  var eng = arrangeState.engine;
  closeArrangeBox();
  engine = eng;
  store("m1jersey_engine", eng);
  syncEngineButtons();
  applyMediaInputs(); /* v3.10.106 (DC-P2-19, deep check): the arrange-box Use path also switches the engine — the Gap field needs the same refresh as the engine buttons. */
  log("Arrangement ready — press START to draw it.");
}
function arrangeReflowLength(newLen) {
  if (!arrangeState) return;
  arrangeState.frameLIn = newLen;
  var moved = 0;
  Object.keys(arrangeState.views).forEach(function (key) {
    var view = arrangeState.views[key];
    view.pieces.forEach(function (p) {
      /* v3.9.83 (D10): the piece is shared, so traying it here already
         trays it in its size view too — the second loop pass sees
         placed false and does not count it twice (before, each view's
         own copy was trayed and the same piece was counted twice). */
      if (p.placed && p.y + p.h > newLen + 0.01) { p.placed = false; moved++; arrangeMarkPieceEdited(p.i); }
    });
  });
  if (moved) arrangeSetReadout(moved + (moved === 1 ? " piece moved" : " pieces moved") + " back to the tray — past the end of the fabric.");
  renderArrangeBox();
}
function arrangeRefreshSaved() {
  if (!arrangeState) return;
  callJsx("M1JerseyListArrangements", {}, function (out) {
    if (!arrangeState) return;
    if (out && out.ok && out.sizes) {
      arrangeState.savedSizes = out.sizes.slice();
      renderArrangeTabs();
      renderArrangeSavedLine();
      if (arrangeState.viewSize !== "ALL" && arrangeState.savedSizes.indexOf(arrangeState.viewSize) !== -1) arrangeRestoreSaved(arrangeState.viewSize);
    } else if (!arrangeState.savedLogged) {
      arrangeState.savedLogged = true;
      log("Saved arrangements could not be listed — no saved marks shown.");
    }
  });
}
function arrangeRestoreSaved(size) {
  var view = arrangeState.views[size];
  if (!view || view.savedChecked) return;
  view.savedChecked = true;
  callJsx("M1JerseyGetArrangement", { size: size }, function (out) {
    if (!arrangeState || !arrangeState.views[size]) return;
    var rec = out && out.ok ? out.arrangement : null;
    var v = arrangeState.views[size];
    var ok = !!rec && Math.abs(rec.fabricWIn - arrangeState.frameWIn) <= 0.05 && Math.abs(rec.fabricLIn - arrangeState.frameLIn) <= 0.05 && rec.pieces && rec.pieces.length === v.pieces.length;
    if (ok) {
      var byI = {};
      v.pieces.forEach(function (p) { byI[p.i] = p; });
      rec.pieces.forEach(function (rp) {
        var p = byI[rp.i];
        if (!p) { ok = false; return; }
        var dw = Math.abs(rp.w - p.w), dh = Math.abs(rp.h - p.h);
        var swap = Math.abs(rp.w - p.h) < 0.06 && Math.abs(rp.h - p.w) < 0.06;
        if (!((dw <= 0.06 && dh <= 0.06) || swap)) { ok = false; return; }
        /* v3.9.83 (D10): p is the shared object, so restoring the saved
           size view also restores the piece in ALL. */
        p.x = rp.x; p.y = rp.y; p.w = rp.w; p.h = rp.h; p.rot = !!rp.rot; p.placed = !!rp.placed;
      });
    }
    if (ok) {
      v.saved = true;
      if (arrangeState.viewSize === size) { arrangeSetReadout("Saved arrangement for " + size + " restored."); renderArrangeBox(); }
    } else {
      if (arrangeState.viewSize === size) arrangeSetReadout("Saved arrangement for " + size + " no longer matches this list — auto layout.");
      log("Saved arrangement for " + size + " no longer matches this list — auto layout.");
    }
  });
}
function arrangeSaveCurrent() {
  var view = arrangeCurrentView();
  if (!view || !arrangeState || arrangeState.viewSize === "ALL") return;
  var size = arrangeState.viewSize;
  var rec = { size: size, engine: arrangeState.engine, fabricWIn: arrangeState.frameWIn, fabricLIn: arrangeState.frameLIn, designMode: designEnabled(),
    pieces: view.pieces.map(function (p) { return { i: p.i, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, w: Math.round(p.w * 10) / 10, h: Math.round(p.h * 10) / 10, rot: !!p.rot, placed: !!p.placed }; }) };
  callJsx("M1JerseySaveArrangement", rec, function (out) {
    if (!arrangeState) return;
    if (out && out.ok) {
      view.saved = true;
      if (arrangeState.savedSizes.indexOf(size) === -1) arrangeState.savedSizes.push(size);
      renderArrangeTabs();
      renderArrangeSavedLine();
      arrangeSetReadout("Arrangement saved for " + size + ".");
      log("Arrangement saved for " + size + ".");
    } else {
      arrangeSetReadout("Could not save: " + ((out && out.message) || "the host refused it.") + ".");
    }
  });
}
function arrangeClearSaved() {
  var view = arrangeCurrentView();
  if (!view || !arrangeState || arrangeState.viewSize === "ALL") return;
  var size = arrangeState.viewSize;
  callJsx("M1JerseyClearArrangement", { size: size }, function (out) {
    if (!arrangeState) return;
    var idx = arrangeState.savedSizes.indexOf(size);
    if (idx !== -1) arrangeState.savedSizes.splice(idx, 1);
    view.saved = false;
    /* v3.9.83 (D10): restore IN PLACE — rebuilding view.pieces would
       un-share the view. */
    arrangeRestoreAuto(view);
    arrangeSelected = null;
    renderArrangeBox();
    arrangeSetReadout("Saved arrangement for " + size + " cleared — back to the auto layout.");
    log("Saved arrangement for " + size + " cleared — back to the auto layout.");
  });
}
function arrangeSwitchView(size) {
  if (!arrangeState) return;
  arrangeState.viewSize = size;
  arrangeSelected = null;
  renderArrangeBox();
  var view = arrangeState.views[size];
  if (size !== "ALL" && view && !view.savedChecked && arrangeState.savedSizes.indexOf(size) !== -1) arrangeRestoreSaved(size);
}
function arrangeApplyFabricType(key) {
  var info = fabricTypeInfo(key);
  if (!info) {
    settings.fabricType = "";
    saveSettings();
    renderFabricRow();
    renderArrangeFabric();
    return;
  }
  settings.fabricType = key;
  if (info.width !== settings.rollWidthIn) {
    setFabricWidthIn(info.width); /* v3.10.10 (P-B1): the picked fabric's width moves the Media width too */
    renderFabricRow();
    applyMediaInputs();
    scheduleFabricEstimate(); /* a width change re-runs the estimate; the new simulation discards the arrangement (see renderSuggestion) */
  } else {
    saveSettings();
    renderFabricRow();
    renderArrangeFabric();
  }
}
function arrangeBoxChange(e) {
  if (!arrangeState) return;
  var t = e.target;
  if (!t) return;
  if (t.id === "arW") {
    var v = parseFloat(t.value);
    if (isNaN(v)) { renderArrangeFabric(); return; }
    var inW = Math.min(120, Math.max(24, arrangeUnitToIn(v)));
    if (Math.abs(inW - settings.rollWidthIn) > 0.001) {
      setFabricWidthIn(inW); /* v3.10.10 (P-B1): the arrange bar's width is the fabric width — it moves the Media width too */
      renderFabricRow();
      applyMediaInputs();
      scheduleFabricEstimate(); /* width change re-runs the estimate; the new simulation discards the arrangement */
    }
    return;
  }
  if (t.id === "arL") {
    var v2 = parseFloat(t.value);
    if (isNaN(v2)) { renderArrangeFabric(); return; }
    var inL = Math.min(220, Math.max(12, arrangeUnitToIn(v2)));
    if (Math.abs(inL - settings.fabricLengthIn) > 0.001) {
      settings.fabricLengthIn = Math.round(inL * 10) / 10;
      saveSettings();
      arrangeReflowLength(settings.fabricLengthIn);
    }
    return;
  }
  if (t.id === "arFabricType") arrangeApplyFabricType(t.value);
}
function arrangeBoxClick(e) {
  if (!arrangeState) return;
  var t = e.target;
  if (!t) return;
  var tab = t.closest ? t.closest(".ar-tab") : null;
  if (tab) { arrangeSwitchView(tab.getAttribute("data-size")); return; }
  var btn = t.closest ? t.closest("[data-ar]") : null;
  if (!btn) return;
  var act = btn.getAttribute("data-ar");
  if (act === "close") closeArrangeBox();
  else if (act === "rotate") arrangeRotateSelected();
  else if (act === "reset") arrangeResetView();
  else if (act === "use") arrangeUse();
  else if (act === "save") arrangeSaveCurrent();
  else if (act === "clear") arrangeClearSaved();
}
function arrangePointerDown(e) {
  if (!arrangeState) return;
  var view = arrangeCurrentView();
  if (!view) return;
  var sheet = el("arSheet");
  if (sheet && e.target === sheet) {
    arrangeSelected = null;
    var blocks = sheet.querySelectorAll(".ar-block.sel");
    for (var b = 0; b < blocks.length; b++) blocks[b].classList.remove("sel");
    return;
  }
  var block = e.target.closest ? e.target.closest(".ar-block") : null;
  var chip = !block && e.target.closest ? e.target.closest(".ar-chip") : null;
  if (!block && !chip) return;
  var i = parseInt((block || chip).getAttribute("data-i"), 10);
  var piece = arrangeFindPiece(view, i);
  if (!piece) return;
  if (e.preventDefault) e.preventDefault();
  arrangeSelected = i;
  if (block) {
    var all = sheet.querySelectorAll(".ar-block");
    for (var a = 0; a < all.length; a++) all[a].classList.toggle("sel", parseInt(all[a].getAttribute("data-i"), 10) === i);
  }
  var rect = sheet ? sheet.getBoundingClientRect() : { left: 0, top: 0 };
  var scale = arrangeState.scale || 5;
  arrangeDrag = { i: i, fromTray: !!chip, startX: e.clientX, startY: e.clientY, origX: piece.x, origY: piece.y,
    grabDX: (e.clientX - rect.left) / scale - piece.x, grabDY: (e.clientY - rect.top) / scale - piece.y,
    moved: false, t0: Date.now(), ghost: null };
  if (chip && sheet) {
    var ghost = document.createElement("div");
    ghost.className = "ar-block";
    ghost.style.background = previewKindColor(piece.kind);
    ghost.style.width = (piece.w * scale).toFixed(1) + "px";
    ghost.style.height = (piece.h * scale).toFixed(1) + "px";
    ghost.style.left = ((e.clientX - rect.left) - piece.w * scale / 2).toFixed(1) + "px";
    ghost.style.top = ((e.clientY - rect.top) - piece.h * scale / 2).toFixed(1) + "px";
    ghost.textContent = (piece.kind === "SLEEVE" ? "SLV" : piece.kind) + " " + (piece.size || "");
    sheet.appendChild(ghost);
    arrangeDrag.ghost = ghost;
  }
  window.addEventListener("pointermove", arrangePointerMove);
  window.addEventListener("pointerup", arrangePointerUp);
}
function arrangePointerMove(e) {
  if (!arrangeDrag || !arrangeState) return;
  var dx = e.clientX - arrangeDrag.startX, dy = e.clientY - arrangeDrag.startY;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) arrangeDrag.moved = true;
  if (!arrangeDrag.moved) return;
  var sheet = el("arSheet");
  if (!sheet) return;
  var scale = arrangeState.scale || 5;
  var rect = sheet.getBoundingClientRect();
  var leftPx = e.clientX - rect.left - arrangeDrag.grabDX * scale;
  var topPx = e.clientY - rect.top - arrangeDrag.grabDY * scale;
  var el2 = arrangeDrag.ghost;
  if (!el2) el2 = sheet.querySelector('.ar-block[data-i="' + arrangeDrag.i + '"]');
  if (el2) { el2.style.left = leftPx.toFixed(1) + "px"; el2.style.top = topPx.toFixed(1) + "px"; }
}
function arrangePointerUp(e) {
  if (!arrangeDrag) return;
  window.removeEventListener("pointermove", arrangePointerMove);
  window.removeEventListener("pointerup", arrangePointerUp);
  var drag = arrangeDrag;
  arrangeDrag = null;
  var view = arrangeCurrentView();
  if (!view || !arrangeState) return;
  var sheet = el("arSheet");
  var scale = arrangeState.scale || 5;
  var rect = sheet ? sheet.getBoundingClientRect() : { left: 0, top: 0 };
  var dt = Date.now() - drag.t0;
  var dist = Math.max(Math.abs(e.clientX - drag.startX), Math.abs(e.clientY - drag.startY));
  if (!drag.moved && dist < 12 && dt < 400) {
    /* tap: select, or double-tap the same piece to rotate */
    if (arrangeLastTap && arrangeLastTap.i === drag.i && Date.now() - arrangeLastTap.t < 400) {
      arrangeLastTap = null;
      arrangeRotateSelected();
    } else {
      arrangeLastTap = { i: drag.i, t: Date.now() };
    }
    if (drag.ghost) drag.ghost.remove();
    renderArrangeBox();
    return;
  }
  var xIn = (e.clientX - rect.left) / scale - drag.grabDX;
  var yIn = (e.clientY - rect.top) / scale - drag.grabDY;
  var tray = el("arTray");
  if (tray) {
    var tr = tray.getBoundingClientRect();
    if (tr.width > 0 && e.clientX >= tr.left && e.clientX <= tr.right && e.clientY >= tr.top && e.clientY <= tr.bottom) {
      arrangeTrayPiece(drag.i);
      if (drag.ghost) drag.ghost.remove();
      renderArrangeBox();
      return;
    }
  }
  var ok = arrangeMovePiece(drag.i, xIn, yIn);
  if (drag.ghost) drag.ghost.remove();
  if (ok && drag.fromTray) arrangeSetReadout("Placed on the sheet.");
  renderArrangeBox();
}
function suggestionFromDryRuns(results, kids) {
  // Fallback for an old host: four dry-runs, same line as the simulation.
  /* v3.10.109 (DC-P3-9, deep check): a DryRun answer without a yard figure used to reach the suggestion as yards NaN and render a literal "NaN yd" — a non-finite yard figure is a failed engine, like the malformed Simulate answer (G5, v107). A row without one fails the estimate, with the same shape as the dry-run failure branch. */
  var badDryRow = !results || !results.length || results.some(function (r) { return !r || typeof r.yards !== "number" || !isFinite(r.yards); });
  if (badDryRow) {
    /* v3.10.130 (fourth re-pass P3-2): this DryRun-fallback line stayed
       English in Bangla mode — a missed site of the v128 P3-8 fix
       (the Simulate-path twin already reads the dict). */
    var fl = el("fabricLine"); if (fl) fl.textContent = (I18N[lang] || I18N.en).fabricFailedNoYards;
    var sb = el("suggestBox"); if (sb) sb.hidden = true;
    var pb = el("previewBox"); if (pb) pb.hidden = true;
    return;
  }
  var minYd = Math.min.apply(null, results.map(function (r) { return r.yards; }));
  var order = ["maxfill", "canvas", "nesting", "classic"], suggested = "";
  order.forEach(function (e) {
    if (!suggested) results.forEach(function (r) { if (r.engine === e && r.yards <= minYd + 0.005) suggested = e; });
  });
  /* v3.9.20 (Category D): the same list-dependent rule as the host —
     with Kids Nesting on, the suggestion is Nesting, labelled
     "DEFAULT NESTING". Only when a Nesting row exists. */
  var label = "";
  if (kids) results.forEach(function (r) { if (r.engine === "nesting") { suggested = "nesting"; label = "DEFAULT NESTING"; } });
  /* v3.10.107 (DC-P2-22 S27, deep check): the dry-run fallback carries
     the same threshold K as the host (K = max(0.4, U x 0.03) yd, U = the
     suggested engine\’s yards) — a lead smaller than K means the
     modes are close. A NaN yard figure (G7, v108) yields no note. */
  var fbBest = null, fbSecond = null;
  results.forEach(function (r) { if (r.engine === suggested) fbBest = r.yards; });
  results.forEach(function (r) { if (r.engine !== suggested && (fbSecond === null || r.yards < fbSecond)) fbSecond = r.yards; });
  var fbK = Math.max(0.4, (fbBest || 0) * 0.03);
  /* v3.10.130 (fourth re-pass P3-3): the K test compared the SIGNED gap,
     so a forced suggestion that costs MORE than the cheapest engine went
     negative and the "(mode difference small)" note always fired. The
     absolute gap is what "the modes are close" means. Host site fixed too. */
  /* v3.10.138 (sixth re-pass P3-3): the yards are 2-decimal figures held
     as binary floats, so a decimal-exact-K gap (0.40) could subtract to
     0.3999999999999999 and the note fired where the rule says it must
     not. Round the gap to integer hundredths before the strict-< test,
     so the comparison is the decimal rule; fbK keeps its exact value. */
  var fbNote = (fbBest !== null && fbSecond !== null && Math.round(Math.abs(fbSecond - fbBest) * 100) / 100 < fbK) ? "(mode difference small)" : "";
  renderSuggestion({ engines: results, suggested: suggested || results[0].engine, suggestedLabel: label, suggestedNote: fbNote });
}
/* v3.10.28 (W5a): the length suggestion — a bodies-only estimate of
   the sheet length, shown BEFORE the run in the Fabric + suggestion
   area so Md. can sanity-check it against the original's 213.1.
   Formula per size: (Front size + Gap) x player number, summed across
   sizes. WHICH front size: Classic uses the VERTICAL front size
   (height — the jersey is used vertically in the strip); Nesting,
   Canvas and Max Fill use the HORIZONTAL front size (width — the
   Front is placed in the row horizontally). The front sizes come from
   the ratio table the selected engine uses — Classic the Size table
   (left), the others the AO table (right) — the same rule readOptions
   uses for ratioErrors. The gap is the packing gap the run will use,
   mirrored from the host derivation (v3.10.34 W6d): per-side on —
   Classic the Bottom gap (the strip-row pitch), Nesting/Canvas the
   Right gap (the body-to-body pitch in a row), Max Fill the larger of
   Right and Bottom (its one gap); per-side off — the user-set gap,
   else the engine default (0.25 in Canvas/Max Fill, 0.5 in
   Classic/Nesting/Lite). A side left unset falls back to the engine
   default — the old all-or-nothing guard is gone. Top/Left are sheet
   margins in the packers, so they never enter this gap. Bodies ONLY
   — no sleeves: the
   sleeves' length comes from the packer's actual placement in W5b
   (v3.10.33), so the sheet runs longer than this line once sleeves
   are added (mockup example: 4 M + 4 XL, Nesting, bodies only
   (20.2+0.5)x4 + (22.2+0.5)x4 = 173.6 in; the original's actual
   sheet for that run was 213.1 in — 39.5 in of sleeves + gaps).
   The line recomputes wherever the estimate re-runs (roster, sizes,
   mode, gap, ratio-table changes all flow through
   scheduleFabricEstimate) and on a size-unit switch (setSizeUnitSeg).
   The −/+ steppers tweak the shown value by one step in the current
   size unit (1 in / 1 cm / 0.1 ft / 0.01 m or yd, like unitRange);
   a recompute resets the tweak. Use applies the shown value to
   Fabric length + Sheet length (the same setting) through
   setSheetLenIn, so the 10–220 in cap still applies.
   v3.10.33 (W5b): the line now shows the FULL length — bodies +
   sleeves — from the packer's actual placement, not the bodies-only
   formula. updateFabricEstimate asks the host (M1JerseyAutoLength,
   a dry-run pack of the selected engine) and the answer replaces the
   formula value on the line; the formula stays as the fallback for
   the time before the host answers, and for an old host that has no
   auto-length entry. The full figure is M1's own arrangement: Nesting
   is per-size, so 4 M + 4 XL is two files (01_M 100 in + 02_XL
   125.5 in = 225.5 in), not the original's single mixed 213.1 in
   sheet; Classic's full figure can be LOWER than the bodies-only one
   (4-player Classic 116.8 in vs 123.5 in) because the strip packs
   Front+Back two-across per row while the formula counts one vertical
   body height per player. Over 220 in a size splits into numbered
   parts (02_M style) — the host returns one file per sheet, each at
   most 220 in. */
var lengthSuggestBaseIn = null; /* the computed value the tweak sits on; null = no value shown */
var lengthSuggestTweakIn = null; /* the stepper-tweaked value in inches; null = the computed value */
var autoLengthFullIn = null; /* v3.10.33 (W5b): the host-computed full length in inches (bodies + sleeves, from the packer's actual placement); null = the host has not answered for this estimate */
var autoLengthGen = -1; /* the fabricGen the full length belongs to — a newer estimate makes it stale */
var lengthSuggestHoldIn = null; /* v3.10.75 (P2-B4, section audit): the inches Use just applied — the line keeps showing this value until the new host answer lands, instead of flipping to the bodies-only formula at the start of the update. Set by useLengthSuggestion (after its schedule), cleared by any new schedule, by the AutoLength answer landing, and by any input change that moves the bodies-only value (the fingerprint below). */
var lengthSuggestHoldFull = false; /* whether the held value came from a full (packer) answer — kept so a second Use logs it honestly. */
var lengthSuggestHoldBaseIn = null; /* the bodies-only inches the held value was computed from — the hold's fingerprint. A roster or gap change that moves the bodies-only value drops the hold at once (P1026b caught a first-cut hold surviving a roster change that rendered without scheduling), so the line tracks the new inputs instead of showing the old applied value. */
function shownLengthSuggestion() {
  /* v3.10.33 (W5b): the value the line shows — the host-computed full
     length when it has answered for this estimate, else the bodies-only
     formula. Returns {inches, full, perSize, gap} or null when there
     is nothing to suggest. The tweak/base logic in renderLengthSuggestion
     treats the shown value as the computed value, so a fresh host
     answer (or a roster change) resets the tweak like any recompute. */
  /* v3.10.110 (DC-P3-17 U-L35c, deep check): Lite E. uses no fabric, so it gets no fabric-length suggestion — the host never answers a full length for Lite and the panel hides the sheet-length input for it, but the line permanently showed the bodies-only formula. */
  if (engine === "lite") return null;
  var s = computeLengthSuggestion();
  if (!s) return null;
  /* v3.10.75 (P2-B4): while Use's applied value is held and no fresh
     full answer exists for this estimate, the line shows the held
     value — the start-of-update render used to fall through to the
     bodies-only formula here (a 15-player list showed 327.5 in after
     Use applied 220), which defeated the comment's promise that the
     applied value stays on display until the new estimate answers. */
  if (lengthSuggestHoldIn != null && !(autoLengthFullIn != null && autoLengthGen === fabricGen)) {
    /* v3.10.75 (P2-B4, fingerprint): the hold only applies while the
       inputs still give the bodies-only value it was computed from. A
       roster or gap change that moves that value drops the hold here —
       a render without a schedule (a direct roster set) must track the
       new inputs, not show the old applied value. */
    if (s.inches !== lengthSuggestHoldBaseIn) { lengthSuggestHoldIn = null; lengthSuggestHoldFull = false; lengthSuggestHoldBaseIn = null; }
    else return { inches: lengthSuggestHoldIn, full: lengthSuggestHoldFull, perSize: s.perSize, gap: s.gap };
  }
  if (autoLengthFullIn != null && autoLengthGen === fabricGen) return { inches: autoLengthFullIn, full: true, perSize: s.perSize, gap: s.gap };
  return { inches: s.inches, full: false, perSize: s.perSize, gap: s.gap };
}
function computedLengthSuggestionIn() {
  /* v3.10.75 (P2-B4, Y125 follow-up): the COMPUTED length the tweak
     sits on — the fresh full answer if there is one, else the
     bodies-only formula. This is shownLengthSuggestion WITHOUT the Use
     hold: the hold is an applied value, not a computed one, and the
     base/tweak reset must key on the computed value. Keying it on the
     shown (held) value reset the base to the held value at the post-Use
     render and discarded the user's tweak, so a later hold-drop (a unit
     switch schedules, clearing the hold) showed the base 173.6 in
     instead of the tweaked 172.6 in. */
  if (autoLengthFullIn != null && autoLengthGen === fabricGen) return autoLengthFullIn;
  var c = computeLengthSuggestion();
  return c ? c.inches : null;
}
function effectivePackGapIn() {
  /* Mirror of the host's m1PackPieces gap derivation (v3.10.34 W6d):
     the gap the packer will actually use, in inches. Per-side on:
     Classic the Bottom gap (the strip-row pitch), Nesting/Canvas the
     Right gap (the body-to-body pitch in a row), Max Fill the larger
     of Right/Bottom (its one gap). A side left unset (NaN) falls back
     to the engine default — the old all-or-nothing guard is gone. */
  var m = mediaSettings;
  var engDef = (engine === "canvas" || engine === "maxfill") ? 0.25 : 0.5;
  if (m.gapPerSide) {
    var gB = parseFloat(m.gapBottom), gR = parseFloat(m.gapRight);
    var cB = isNaN(gB) ? engDef : Math.max(0, Math.min(2, gB));
    var cR = isNaN(gR) ? engDef : Math.max(0, Math.min(2, gR));
    return engine === "classic" ? cB : engine === "maxfill" ? Math.max(cR, cB) : cR;
  }
  if (m.gapUserSet) { var g = parseFloat(m.gap); return isNaN(g) ? engDef : Math.max(0, Math.min(2, g)); } /* v3.10.84 (P2-B13, section audit): a NaN user gap falls back to the engine default (0.25 Canvas/Max Fill), not the hardcoded 0.5 — like the per-side branch (P2-B5) and the host. */
  return engDef;
}
function computeLengthSuggestion() {
  /* Bodies-only length in inches, or null when there is nothing to
     suggest (no players that will run, a ratio-table error, or a size
     with no front row — the run cannot happen until the table is
     fixed, so no number is shown). */
  /* v3.10.110 (DC-P3-17 U-L35c, deep check): Lite E. uses no fabric — no bodies-only length either (shownLengthSuggestion gates the same way; the gate lives here too so a direct caller never gets a Lite figure). */
  if (engine === "lite") return null;
  /* v3.10.126 (third re-pass P2-1): the suggestion counts only the
     players that will run — in a single-set run the skipped set's
     players are left out, so Use no longer applies double the length.
     Unchecked runs are unaffected: singleSetSkips is false when the
     box is unticked. */
  var eff = expandBulkRows(effectiveRoster().filter(function (p) { return !singleSetSkips(p); }));
  if (!eff.length) return null;
  var ratios = parseRatios(el(engine === "classic" ? "txtSizeRatios" : "txtAORatios").value);
  if (ratios.errors.length) return null;
  var counts = {};
  eff.forEach(function (p) {
    var sz = normSize(p.size || "");
    if (!sz) return;
    counts[sz] = (counts[sz] || 0) + 1;
  });
  var gap = effectivePackGapIn();
  var total = 0, perSize = [];
  var sizes = Object.keys(counts);
  for (var i = 0; i < sizes.length; i++) {
    var row = ratios.map[sizes[i]];
    if (!row || !row[0] || !(row[0][0] > 0) || !(row[0][1] > 0)) return null;
    var front = engine === "classic" ? row[0][1] : row[0][0];
    var len = (front + gap) * counts[sizes[i]];
    perSize.push({ size: sizes[i], n: counts[sizes[i]], front: front, len: Math.round(len * 10) / 10 });
    total += len;
  }
  if (!perSize.length) return null;
  return { inches: Math.round(total * 10) / 10, perSize: perSize, gap: gap };
}
function renderLengthSuggestion() {
  var line = el("lengthSuggestLine"), val = el("lengthSuggestVal");
  if (!line || !val) return;
  var s = shownLengthSuggestion();
  if (!s) { line.hidden = true; lengthSuggestBaseIn = null; lengthSuggestTweakIn = null; lengthSuggestHoldIn = null; lengthSuggestHoldFull = false; lengthSuggestHoldBaseIn = null; return; }
  /* v3.10.75 (P2-B4, Y125 follow-up): the base/tweak reset keys on the
     COMPUTED value, not the shown value — when the hold is active
     s.inches is the held applied value, and resetting the base to it
     discards the user's tweak (a later hold-drop then shows the base
     instead of the tweaked value). */
  var computedIn = computedLengthSuggestionIn();
  if (lengthSuggestBaseIn == null || (computedIn != null && computedIn !== lengthSuggestBaseIn)) {
    lengthSuggestBaseIn = computedIn; lengthSuggestTweakIn = null;
  }
  var shown = lengthSuggestTweakIn != null ? lengthSuggestTweakIn : s.inches;
  val.textContent = arrangeLen(shown);
  line.hidden = false;
}
function lengthSuggestStep(dir) {
  var s = shownLengthSuggestion();
  if (!s) return;
  var computedIn = computedLengthSuggestionIn();
  if (lengthSuggestBaseIn == null || (computedIn != null && computedIn !== lengthSuggestBaseIn)) { lengthSuggestBaseIn = computedIn; lengthSuggestTweakIn = null; }
  var cur = lengthSuggestTweakIn != null ? lengthSuggestTweakIn : s.inches;
  var stepIn = arrangeUnitToIn(parseFloat(unitStep()) || 1);
  lengthSuggestTweakIn = Math.round(Math.max(10, cur + dir * stepIn) * 10) / 10; /* v3.10.85 (P2-F3, section audit): the stepper tweaks the suggestion — a multi-file total that legitimately exceeds 220 — so it must not clamp to the 220 per-file cap (+1 from 340.5 showed 220.0, then 219.0). Only the 10 in floor stays; Use still caps at 220 via setSheetLenIn. */
  renderLengthSuggestion();
}
function useLengthSuggestion() {
  var s = shownLengthSuggestion();
  if (!s) return;
  var v = lengthSuggestTweakIn != null ? lengthSuggestTweakIn : s.inches;
  var applied = setSheetLenIn(v);
  renderFabricRow(); applyMediaInputs(); scheduleFabricEstimate();
  /* v3.10.75 (P2-B4, section audit): the applied value stays on the
     line until the new estimate answers. The schedule above nulled the
     stored full length, and the debounced update re-renders the line
     before the host answers — without this hold that render flipped
     the line to the bodies-only formula (a 15-player list showed
     327.5 in after Use applied 220). The hold is the applied inches
     (capped, so the line agrees with the Fabric length field); the
     schedule clears any older hold, and the AutoLength answer clears
     this one. */
  lengthSuggestHoldIn = applied; lengthSuggestHoldFull = s.full;
  var baseNow = computeLengthSuggestion();
  lengthSuggestHoldBaseIn = baseNow ? baseNow.inches : null;
  renderLengthSuggestion();
  log("Length suggestion used: " + arrangeLen(applied) + " applied to Fabric length + Sheet length (" + (s.full ? "full length — bodies + sleeves from the packer" : "bodies only — the packer has not answered yet, sleeves add more") + ")." + (applied < v ? " Capped at the 220 in sheet cap." : ""));
}
function scheduleFabricEstimate() {
  /* v3.10.33 (W5b): the inputs just changed, so the stored full length
     is stale — drop it now, before the debounced estimate re-runs, so
     any render in between shows the bodies-only formula, not the old
     inputs' full length. A unit switch does not schedule an estimate,
     so the full value survives it; Use schedules one too, but it does
     not re-render the line, so the applied value stays on display
     until the new estimate answers.
     v3.10.74 (P2-B3, section audit): the gen guard is the real gate
     against stale replies, and this schedule is the moment the inputs
     change — so bump fabricGen HERE, at once. The debounced update
     bumps it again when it runs (its own gen), but any reply already
     in flight from the old inputs is stale the moment this runs, not
     500 ms later when the update starts.
     v3.10.75 (P2-B4, section audit): a new schedule also clears the
     Use hold (lengthSuggestHoldIn) — the inputs the applied value was
     computed from have changed, so the line may track the new inputs
     again. Use sets its hold AFTER calling this, so its own hold
     survives; the debounced update re-renders the held value, not
     the bodies-only formula, until the new host answer lands. */
  ++fabricGen;
  lengthSuggestHoldIn = null; lengthSuggestHoldFull = false; lengthSuggestHoldBaseIn = null;
  autoLengthFullIn = null; autoLengthGen = -1;
  if (fabricTimer) clearTimeout(fabricTimer);
  fabricTimer = setTimeout(updateFabricEstimate, 500);
}
function updateFabricEstimate() {
  var line = el("fabricLine");
  var slE = el("suggestLine"); if (slE) slE.hidden = true;
  renderLengthSuggestion(); /* v3.10.28 (W5a): the length suggestion is panel-side math — it recomputes with the estimate, before any host call */
  /* v3.10.77 (P2-B11, section audit): nothing will run when the
     roster is empty AND when every row is disabled or filtered out —
     the length line already hides then (computeLengthSuggestion
     returns null for an empty effective roster), but the mode
     suggestion still showed ("SUGGESTION: MAX FILL best for this list
     (≈13.7 yd)" for 15 disabled rows). effectiveRoster() is the run's
     own list, so this agrees with START by construction. */
  if (!roster.length || !effectiveRoster().length) { line.textContent = ""; el("suggestBox").hidden = true; el("previewBox").hidden = true; return; }
  // Design mode with a missing design must not silently estimate the
  // outline rectangles — say which design is needed (m2).
  // v3.10.126 (third re-pass P2-2): the gate warns only when a design
  // IS stored and the picked set's design is missing. A single-set run
  // with NOTHING read yet proceeds as rectangles — the host skips the
  // other set by singleSet, so there is nothing to warn about (P27).
  // An unchecked run never warns (P1144c): its estimate proceeds and
  // the missing-design guard handles the run itself.
  if (designOn && designEnabled()) {
    var need = designSlotsNeeded(), missing = [];
    if (need.half && !designs.half) missing.push("Half-sleeve");
    if (need.full && !designs.full) missing.push("Full-sleeve");
    if (missing.length) { line.textContent = (I18N[lang] || I18N.en).fabricNeedsDesign.replace("{m}", missing.join(" and ")); el("suggestBox").hidden = true; el("previewBox").hidden = true; return; }
  }
  var base = readOptions();
  if (base.ratioErrors.length) { line.textContent = (I18N[lang] || I18N.en).fabricUnavailable + base.ratioErrors.join("; "); el("suggestBox").hidden = true; el("previewBox").hidden = true; return; }
  var warns = ratioWarnings(base.ratiosLeft).concat(ratioWarnings(base.ratiosRight)).filter(function (w, i, arr) { return arr.indexOf(w) === i; }); /* v3.10.120 (re-pass P3-6, deep check): the two ratio boxes ship identical, so the same warning sentence was built twice and shown twice on the fabric line — keep each distinct sentence once. */
  var gen = ++fabricGen;
  line.textContent = (I18N[lang] || I18N.en).fabricSimulating;
  /* v3.10.77 (P2-B9, section audit): a synchronous bridge throw
     must not escape this estimate — callJsx rethrows a synchronous
     evalScript throw (unlike the timeout path, which answers
     {ok:false}), so without this the fabric line stayed
     "Simulating…" until the next input change. The failure text is
     the same shape as the Simulate callback's own failure branch
     below, so a bridge-down estimate reads like any other failed
     estimate. */
  try {
    callJsx("M1JerseySimulate", Object.assign({}, base, { formats: [] }), function (sim) {
      if (gen !== fabricGen) return; // a newer estimate started — ignore this stale one
      if (sim && sim.ok && Array.isArray(sim.engines) && sim.engines.length) {
        /* v3.10.107 (DC-P3-2, deep check): a Simulate answer whose rows
           lack a numeric yard figure must not reach renderSuggestion —
           suggRow.yards.toFixed throws in the async CEP callback and the
           fabric line sticks on "Simulating…". A malformed answer is
           a failed estimate, with the same shape as the failure branch
           below. */
        var badSimRow = sim.engines.some(function (r) { return !r || typeof r.yards !== "number" || !isFinite(r.yards); });
        if (!badSimRow) {
          renderSuggestion(sim);
          if (warns.length) { line.textContent += " \u26a0 " + warns.join("; "); log("Ratio warnings: " + warns.join("; ")); }
          return;
        }
        line.textContent = (I18N[lang] || I18N.en).fabricFailedNoYards;
        el("suggestBox").hidden = true; el("previewBox").hidden = true;
        return;
    }
      // Old host (no Simulate) or a simulation error: four dry-runs instead.
      if (sim && /EvalScript error/i.test(sim.message || "")) {
        var done = {}, results = [];
        /* v3.10.77 (P2-B9, section audit): one finisher for a dry-run —
           a bridge throw is a failed engine, not a thrown estimate (the
           same guard as the Simulate call below, per engine). A failed
           set must not leave the previous estimate's suggestion on
           screen, so the failure branch hides the boxes, like the
           Simulate callback's own failure branch. */
        var dryDone = function (eng, r) {
          /* v3.10.109 (DC-P3-9, deep check): a DryRun answer without a yard figure is a failed engine, not a NaN row — only finite yards count toward the four results, so one bad answer fails the estimate at the gate below instead of rendering "NaN yd". */
          var dryYd = (r && r.ok) ? parseFloat(r.fabricYd) : NaN;
          if (isFinite(dryYd)) results.push({ engine: eng, yards: dryYd, sheets: r.sheets, panels: r.panels, rows: r.rows || 0, wastePct: r.wastePct != null ? r.wastePct : 0 });
          done[eng] = true;
          if (Object.keys(done).length === 4) {
            if (results.length === 4) { suggestionFromDryRuns(results, base.kids); if (warns.length) log("Ratio warnings: " + warns.join("; ")); }
            else { line.textContent = (I18N[lang] || I18N.en).fabricFailedNotAll; el("suggestBox").hidden = true; el("previewBox").hidden = true; }
          }
        };
        ["classic", "nesting", "canvas", "maxfill"].forEach(function (eng) {
          try {
            callJsx("M1JerseyDryRun", Object.assign({}, base, { engine: eng, max: false, formats: [], ratioErrors: eng === "classic" ? base.ratioErrorsLeft : base.ratioErrorsRight }), function (r) {
              if (gen !== fabricGen) return;
              dryDone(eng, r);
            });
          } catch (e) {
            dryDone(eng, null);
          }
        });
        return;
      }
      line.textContent = (I18N[lang] || I18N.en).fabricFailed + ": " + (sim && sim.message ? sim.message : "host did not answer");
      el("suggestBox").hidden = true; el("previewBox").hidden = true;
    });
  } catch (e) {
    line.textContent = (I18N[lang] || I18N.en).fabricFailed + ": " + (e && e.message ? e.message : String(e));
    el("suggestBox").hidden = true; el("previewBox").hidden = true;
  }
  /* v3.10.33 (W5b): the full length, from the packer's actual placement
     — a dry-run pack of the SELECTED engine, alongside the simulation,
     so the length line is independent of the mode suggestion. The
     answer replaces the bodies-only formula on the line; a host that
     has no auto-length entry (an old host) answers ok:true with no
     totalIn, or ok:false — either way the line keeps the formula
     value. The gen guard is the same as the simulation's: a newer
     estimate makes this answer stale. */
  /* v3.10.77 (P2-B9): the same guard on the AutoLength call — a
     bridge throw there must not kill the estimate either. The
     Simulate answer (or its failure) already stands; the length
     line just falls back to the bodies-only formula, exactly as
     the callback's own failure branch does. */
  try {
    callJsx("M1JerseyAutoLength", Object.assign({}, base, { formats: [] }), function (al) {
      if (gen !== fabricGen) return; // a newer estimate started — ignore this stale one
      if (al && al.ok && typeof al.totalIn === "number" && isFinite(al.totalIn) && al.totalIn > 0) {
        autoLengthFullIn = Math.round(al.totalIn * 10) / 10;
        autoLengthGen = gen;
        log("Full length from the packer: " + arrangeLen(autoLengthFullIn) + " across " + al.sheets + " file(s) (" + (al.files || []).map(function (f) { return f.stem + " " + arrangeLen(f.lengthIn); }).join(", ") + ").");
      } else {
        autoLengthFullIn = null; autoLengthGen = gen;
      }
      /* v3.10.75 (P2-B4): the new answer has landed — the hold is over
         either way. On success the fresh full value replaces the held
         one; on failure there is no full value and the line falls back
         to the formula (the hold must not outlive the answer). */
      lengthSuggestHoldIn = null; lengthSuggestHoldFull = false;
      renderLengthSuggestion();
    });
  } catch (e) {
    autoLengthFullIn = null; autoLengthGen = gen;
    lengthSuggestHoldIn = null; lengthSuggestHoldFull = false;
    renderLengthSuggestion();
  }
}

// ===== END SECTION: Fabric estimate + mode suggestion =====
// ===== SECTION: Run ledger + Media Control rendering =====
/* ---- run ledger (local only, never gates a run) --------------------------- */
function saveRunLedger(entry) {
  /* v3.8.5 (P-M9): a wrong-type stored value (e.g. a JSON string) must
     fall back to [], not throw inside a successful run's finish path. */
  var runs = loadStored("m1jersey_runs", []);
  if (!Array.isArray(runs)) runs = [];
  runs.unshift(entry);
  store("m1jersey_runs", runs.slice(0, 50));
}
function saveRecentClient(name) {
  if (!name) return;
  var list = loadStored("m1jersey_clients", []);
  if (!Array.isArray(list)) list = [];
  list = list.filter(function (c) { return c !== name; });
  list.unshift(name);
  store("m1jersey_clients", list.slice(0, 10));
  renderClientList();
}
function renderClientList() {
  var dl = el("clientList");
  if (!dl) return;
  dl.innerHTML = "";
  var _clients = loadStored("m1jersey_clients", []);
  if (!Array.isArray(_clients)) _clients = [];
  _clients.forEach(function (c) {
    var o = document.createElement("option");
    o.value = c; dl.appendChild(o);
  });
}
function renderMedia() {
  var m = mediaSettings;
  /* v3.9.54 (Md. 2026-11-25): the Media Control card no longer shows
     the media summary line, the last run or the run history — that
     text is gone; the run ledger is still stored (localStorage
     m1jersey_runs) and only the per-field source hints below are
     rendered. `lastRun` is still set at run end and cleared on
     Undo — write-only now, no behaviour change. */
  /* v3.8.4: the Media Control card shows where each value came from. */
  function hint(id, txt) { var h = el(id); if (h) h.textContent = txt; }
  hint("srcWidth", m.widthFromFile ? "from file" : "stored");
  hint("srcNeck", m.neckFromFile ? (m.neckQty > 0 ? "from file" : "not in file") : "stored");
  hint("srcCuff", m.cuffFromFile ? (m.cuffQty > 0 ? "from file" : "not in file") : "stored");
  hint("srcRib", m.ribFromFile ? (m.ribQty > 0 ? "from file" : "not in file") : "stored");
}

// ===== END SECTION: Run ledger + Media Control rendering =====
// ===== SECTION: Active Panel auto-detect + Media Control from file =====
/* ---- v3.8.4: Active Panel auto-detect + Media Control from file -------- */
/* The scan (host M1JerseyScanDocument) reads the ACTIVE document's layer
 * and group names and its artboard size. The panel applies it like this:
 *  - a part FOUND in the file -> ticked ON (with what it matched);
 *  - a part NOT found -> left exactly as it is, and greyed as "not in
 *    file". v3.9.73 (deep audit C-B8): the scan only ever ADDS a tick,
 *    never removes one. The old rule ticked a not-found part OFF whenever
 *    at least one part was found — and a template layer (M1_TEMPLATE_HALF
 *    / M1_TEMPLATE_FULL, the stored design from a Read) genuinely
 *    contains only sleeve artwork, so opening the Active Panel after a
 *    Read ticked Front/Back OFF and a design-mode run skipped both body
 *    pieces. "Not found in this layer" is a true statement about the
 *    layer, but it is not "not in the design" — the Read knows the design
 *    HAS front/back pieces, and that knowledge now survives a re-scan. A
 *    flat file with no named parts (Md.'s jersey_0_6kwh.ai: ONE layer
 *    "Layer 1", ZERO groups) still keeps every part ON, because the
 *    design is read with the Read Half/Full design buttons, which guess
 *    the parts. A part goes OFF only by the user's own hand-tick (v3.8.5
 *    P-M1: manualParts — a re-scan never overwrites a hand-ticked part,
 *    ON or OFF — so a re-scan can never resurrect a part the user
 *    deliberately turned off, and can only turn a part ON when the scan
 *    actually finds it).
 *  - no document open -> card says so, all parts stay ON, never blocks.
 * Media: width and canvas height come from the active artboard; neck /
 * cuff / rib quantities count mapped M1_NECK_RIB / M1_CUFF_RIB /
 * M1_SLEEVE_RIB layers in the file (0 with a "not in file" hint when
 * there are none — never invented). Gap and collar stay stored values.
 * Only the gap feeds the packing (v3.7 rule, kept) — the collar length
 * and quantities are rendered as the accessories sheet (v3.8.85). */
/* v3.8.5 (P-M2): scanDocument(applyParts, applyMedia) — each card's
   Re-scan refreshes ONLY its own card. scanDocument(true) still means
   both (load + card open). */
/* v3.10.104 (DC-P2-6, deep check): two scans in flight — the later
   scan's reply must win. Each scan takes a sequence number; a reply
   whose number is not the latest is stale and ignored. */
var scanSeq = 0;
function scanDocument(applyParts, applyMedia) {
  var apply = (applyParts === undefined) ? true : !!applyParts;
  var applyM = (applyMedia === undefined) ? apply : !!applyMedia; /* one-arg call (true) still means both */
  var mySeq = ++scanSeq; /* v3.10.104 (DC-P2-6, deep check): this scan's sequence number — a reply is stale once a newer scan has started. */
  callJsx("M1JerseyScanDocument", {}, function (out) {
    if (mySeq !== scanSeq) return; /* v3.10.104 (DC-P2-6, deep check): stale reply — a newer scan already answered; ignore it, or the old document overwrites the fresh one. */
    var info = el("activeScanInfo"), minfo = el("mediaScanInfo");
    if (!out || !out.ok || !out.parts) {
      docScan = null;
      var msg = (!out || !out.ok) && out && out.message ? out.message : "Scan unavailable — all parts stay ON.";
      /* v3.8.5 (P-L1): the host message already says "Open the design
         file" — do not repeat the instruction. */
      if (info) info.textContent = msg + (msg.indexOf("Open the design file") >= 0 ? "" : " Open the design file, then press Re-scan.");
      if (minfo) minfo.textContent = "No document open.";
      /* v3.10.85 (P3-B9, section audit): a failed scan left the Media source hints stale — the *FromFile flags still said the values came from a file that is no longer open, and renderMedia() was never called on this path. Clear the flags (the values stay as stored values), persist, and re-render so the hints say "stored". */
      mediaSettings.widthFromFile = false; mediaSettings.canvasFromFile = false; mediaSettings.neckFromFile = false; mediaSettings.cuffFromFile = false; mediaSettings.ribFromFile = false;
      settings.media = mediaSettings; saveSettings();
      renderActiveCard();
      renderMedia();
      return;
    }
    docScan = out;
    var when = "";
    try { when = new Date(out.scannedAt).toLocaleTimeString(); } catch (e) { when = out.scannedAt || ""; }
    var found = out.foundCount || 0;
    var note;
    if (found === 0) {
      note = "Scanned " + out.docName + " at " + when + " — " + out.layerCount + " layer(s)" +
        (out.layers && out.layers.length ? " (" + out.layers.join(", ") + ")" : "") + ", " + out.groupCount + " group(s). " +
        "No named parts found in this file, so every part stays ON — the design is read with the Read Half/Full design buttons, which guess the parts.";
    } else {
      note = "Scanned " + out.docName + " at " + when + " — " + found + " of 6 parts found by layer/group name or note tag. Parts the scan did not find stay as they are — the scan only ticks parts ON, never OFF; a part not found is shown as 'not in file', and you can tick it OFF by hand if it is not in your design.";
    }
    if (info) info.textContent = note;
    if (minfo) minfo.textContent = "From " + out.docName + " (" + when + ").";
    if (apply) {
      ["front", "back", "sleeveLHalf", "sleeveRHalf", "sleeveLFull", "sleeveRFull", "kidsSleeve"].forEach(function (key) {
        /* v3.8.5 (P-M1): a hand-ticked part is not overwritten by the scan. */
        if (manualParts[key]) return;
        /* v3.9.73 (deep audit C-B8): the scan only ever ADDS a tick — a
           part the scan finds is turned ON; a part it does not find is
           left exactly as it is, never turned OFF. The old line below
           overwrote every non-manual tick with the scan's found-set, so
           a template-only re-scan (M1_TEMPLATE_HALF/FULL holds sleeve
           artwork only) ticked Front/Back OFF after a Read and a
           design-mode run skipped both body pieces. The scan's
           found-detection itself is unchanged. */
        var part = out.parts[key];
        if (part && part.found) activeParts[key] = true;
      });
    }
    if (applyM) applyScanToMedia();
    if (apply || applyM) {
      var mn = el("activeScanInfo");
      if (mn && (Object.keys(manualParts).length || Object.keys(manualMedia).length)) mn.textContent = note + " Hand-ticked parts / hand-edited Media values were kept.";
    }
    renderActiveCard();
    renderMedia();
    scheduleFabricEstimate();
    log("Document scan: " + out.docName + " — " + found + " of 6 parts found (" + out.layerCount + " layer(s), " + out.groupCount + " group(s)).");
  });
}
/* v3.10.113 (DC-P3-28, deep check): session reload (S23) - the Settings
   reload item. Re-reads the stored settings (language, theme, custom
   colour, engine, step-by-step, classic view, crash log, the settings
   object with its Media values, the ratio boxes, the formats and DPI,
   and the read designs), re-renders the panel and re-scans the
   document: the same work a panel reopen does, without closing
   Illustrator. Blocked while a run is in flight - it never interrupts a
   run. The roster is the operator's work, so it is never reset here and
   unsaved roster edits survive. A failure leaves the panel as it was,
   with a plain-words note. */
function reloadSession() {
  if (running) { setStatus("A run is in progress - reload is disabled until it finishes.", 0); log("Session reload blocked: a run is in progress."); return; }
  try {
    /* v3.10.122 (re-pass2 P2-2): after Reset the per-key keys are gone, so the re-reads below would fall back to the fresh-load values and throw the layered setup away — the same half-loss as the reload path. When the saved defaults exist and no display key does, layer their display half instead and skip the re-reads; the stored settings below still stand. */
    var layeredSession = false;
    var sessionUd = loadUserDefaults();
    /* v3.10.132 (fourth re-pass P3-12): layer per display key, not as a set — a stored key wins for its own value only. */
    /* v3.10.132 (fourth re-pass P3-12, reload follow-up): a stored display key wins for its own value even when saved defaults layered — the per-key guard above skips the saved default for that key, but nothing applied the stored value, so a theme stored without updating in-memory state was never applied (live leg P1984). Capture the stored values BEFORE the layering call (applyUserDefaults ends with setTheme(theme), which would overwrite the stored theme key with the in-memory value), then apply each captured value that exists (validated); absent keys keep the layered saved default. */
    var storedLangR = loadStored("m1jersey_lang", null);
    var storedThemeR = loadStored("m1jersey_theme", null);
    var storedColorR = loadStored("m1jersey_uicolor", null);
    var storedEngineR = loadStored("m1jersey_engine", null);
    var storedStepR = loadStored("m1jersey_step_by_step", null);
    var storedClassicR = loadStored("m1jersey_classic_view", null);
    var storedLoggingR = loadStored("m1jersey_logging", null);
    if (sessionUd) { m1MergeDisplayPerKey = true; layeredSession = applyUserDefaults(sessionUd, true); m1MergeDisplayPerKey = false; }
    if (typeof storedLangR === "string" && storedLangR) lang = storedLangR;
    if (typeof storedThemeR === "string" && storedThemeR) { theme = storedThemeR; setTheme(theme); }
    if (storedColorR !== null) { var cR = validUiColor(storedColorR); if (cR) uiColor = cR; }
    if (typeof storedEngineR === "string" && ["classic", "nesting", "canvas", "maxfill", "lite"].indexOf(storedEngineR) >= 0) engine = storedEngineR;
    if (typeof storedStepR === "boolean") stepByStep = storedStepR;
    if (typeof storedClassicR === "boolean") classicView = storedClassicR;
    if (typeof storedLoggingR === "boolean") loggingOn = storedLoggingR;
    if (!layeredSession) {
      var storedLang = loadStored("m1jersey_lang", "en");
      if (typeof storedLang === "string" && storedLang) lang = storedLang;
      var storedTheme = loadStored("m1jersey_theme", "blue");
      if (typeof storedTheme === "string" && storedTheme) theme = storedTheme;
      uiColor = validUiColor(loadStored("m1jersey_uicolor", null));
      var storedEngine = loadStored("m1jersey_engine", "nesting");
      if (typeof storedEngine === "string" && ["classic", "nesting", "canvas", "maxfill", "lite"].indexOf(storedEngine) >= 0) engine = storedEngine;
      var storedStep = loadStored("m1jersey_step_by_step", false);
      if (typeof storedStep === "boolean") stepByStep = storedStep;
      var storedClassic = loadStored("m1jersey_classic_view", true);
      if (typeof storedClassic === "boolean") classicView = storedClassic;
      var storedLogging = loadStored("m1jersey_logging", true);
      if (typeof storedLogging === "boolean") loggingOn = storedLogging;
    }
    var fresh = loadStored("m1jersey_settings", null);
    if (fresh && typeof fresh === "object" && !Array.isArray(fresh)) {
      Object.keys(fresh).forEach(function (k) { if (k !== "media") settings[k] = fresh[k]; });
      if (fresh.media && typeof fresh.media === "object") {
        Object.keys(fresh.media).forEach(function (k) { mediaSettings[k] = fresh.media[k]; });
        settings.media = mediaSettings;
      }
      /* v3.10.139 (seventh re-pass P3-9): this merge re-read the stored
         settings raw — the un-fixed twin of the v137 P3-2 merge point.
         A corrupt key written after boot (a non-numeric gap, a 999
         length) flowed into the fields, the payload and, on the next
         modal Save, back to disk, re-poisoning the key the load
         sanitiser had healed. The merged copy gets the same treatment
         the v137 fix gives the saved-defaults merge: a non-numeric or
         out-of-range length falls back to its default (healed, never
         clamped to the range edge — a 999 trouser length heals to 30,
         not to the 48 maximum), and a corrupt single gap stops counting
         as user-set. */
      settings.rollWidthIn = m1SaneLength(settings.rollWidthIn, 63, 24, 120);
      settings.shortPantLen = m1SaneLength(settings.shortPantLen, 12, 4, 30);
      settings.trouserLen = m1SaneLength(settings.trouserLen, 30, 10, 48);
      mediaSettings.sheetLen = m1SaneLength(mediaSettings.sheetLen, 220, 10, 220);
      (function () {
        var gap139 = (typeof mediaSettings.gap === "number") ? mediaSettings.gap : (typeof mediaSettings.gap === "string" && mediaSettings.gap.trim() !== "" ? Number(mediaSettings.gap) : NaN);
        if (isNaN(gap139) || gap139 < 0 || gap139 > 2) { mediaSettings.gap = 0.5; mediaSettings.gapUserSet = false; }
        else mediaSettings.gap = gap139;
      })();
      mediaSettings.gapTop = m1SaneLengthKeep(mediaSettings.gapTop, 0.5, 0, 2);
      mediaSettings.gapRight = m1SaneLengthKeep(mediaSettings.gapRight, 0.5, 0, 2);
      mediaSettings.gapBottom = m1SaneLengthKeep(mediaSettings.gapBottom, 0.5, 0, 2);
      mediaSettings.gapLeft = m1SaneLengthKeep(mediaSettings.gapLeft, 0.5, 0, 2);
      mediaSettings.collarIn = m1SaneLengthKeep(mediaSettings.collarIn, 0, 0, 220);
      mediaSettings.collarGap = m1SaneLengthKeep(mediaSettings.collarGap, 0.5, 0, 5);
      mediaSettings.neckGap = m1SaneLengthKeep(mediaSettings.neckGap, 0.5, 0, 5);
      mediaSettings.cuffGap = m1SaneLengthKeep(mediaSettings.cuffGap, 0.5, 0, 5);
      mediaSettings.ribGap = m1SaneLengthKeep(mediaSettings.ribGap, 0.5, 0, 5);
      mediaSettings.canvasIn = m1SaneLengthKeep(mediaSettings.canvasIn, 63, 0, 1000);
      mediaSettings.collarQty = m1SaneQty(mediaSettings.collarQty);
      mediaSettings.neckQty = m1SaneQty(mediaSettings.neckQty);
      mediaSettings.cuffQty = m1SaneQty(mediaSettings.cuffQty);
      mediaSettings.ribQty = m1SaneQty(mediaSettings.ribQty);
      mediaSettings.width = settings.rollWidthIn || 63;
      bloodOn = settings.bloodOn !== false;
      designOn = settings.designOn === true;
      designSet = (settings.designSet === "full") ? "full" : "half";
    }
    var freshDesigns = loadStored("m1jersey_designs", null);
    if (freshDesigns && typeof freshDesigns === "object" && !Array.isArray(freshDesigns)) designs = freshDesigns;
    var storedLeft = loadStored("m1jersey_ratios_left", null);
    var storedRight = loadStored("m1jersey_ratios_right", null);
    if (storedLeft != null) el("txtSizeRatios").value = storedLeft;
    if (storedRight != null) el("txtAORatios").value = storedRight;
    applyLanguage();
    applyTheme();
    applyStoredFormatPrefs();
    applyStoredViewPrefs();
    applyMediaInputs();
    renderMedia();
    renderFabricRow();
    renderActiveCard();
    renderTable();
    renderStats();
    updateRatioWarn();
    renderDesignLines();
    var bB = el("chkBloodGroup"); if (bB) bB.checked = !!bloodOn;
    var bD = el("chkUseDesign"); if (bD) bD.checked = !!designOn;
    refreshSingleSetUI();
    var bC = el("chkCrashLog"); if (bC) bC.checked = !!loggingOn;
    scanDocument(true);
    setStatus("Session reloaded - stored settings applied and the document re-scanned.", 0);
    log("Session reloaded (stored settings re-read, document re-scanned).");
  } catch (e) {
    setStatus("Session reload did not finish - the panel is as it was. Try again.", 0);
    log("Session reload failed: " + (e && e.message ? e.message : e));
  }
}
function renderActiveCard() {
  var map = { front: "chkApFront", back: "chkApBack", sleeveLHalf: "chkApSleeveLHalf", sleeveRHalf: "chkApSleeveRHalf", sleeveLFull: "chkApSleeveLFull", sleeveRFull: "chkApSleeveRFull", kidsSleeve: "chkApKidsSleeve" };
  Object.keys(map).forEach(function (key) {
    var box = el(map[key]);
    if (!box) return;
    box.checked = !!activeParts[key];
    var label = box.closest ? box.closest("label") : null;
    var src = el("src" + key.charAt(0).toUpperCase() + key.slice(1));
    var part = docScan && docScan.parts ? docScan.parts[key] : null;
    if (src) {
      /* v3.8.5 (P-L4): show the match source; (P-M1) a hand-ticked part
         says so instead of staying greyed as "not in file". */
      if (docScan && part && part.found) src.textContent = "\u2713 " + part.name + (part.source ? " (" + part.source + ")" : "");
      else if (manualParts[key] && activeParts[key]) src.textContent = "\u2713 hand-ticked";
      else if (docScan && (docScan.foundCount || 0) > 0) src.textContent = "not in file";
      else src.textContent = "";
    }
    if (label) label.classList.toggle("missing", !!(docScan && (docScan.foundCount || 0) > 0 && part && !part.found && !manualParts[key]));
  });
}
function applyScanToMedia() {
  if (!docScan || !docScan.media) return;
  var m = docScan.media;
  /* v3.8.5 (P-M3): a hand-edited field is not overwritten by the scan —
     the stored value takes over until the user edits it again. */
  if (!manualMedia.width && m.widthIn > 0) { setFabricWidthIn(m.widthIn); mediaSettings.widthFromFile = true; } /* v3.10.10 (P-B1): the scanned artboard width IS the fabric width — the roll width follows it, so the run never packs to a different width than the file shows */
  if (!manualMedia.canvasIn && m.heightIn > 0) { mediaSettings.canvasIn = m.heightIn; mediaSettings.canvasFromFile = true; }
  if (!manualMedia.neckQty) { mediaSettings.neckQty = m.neckQty; mediaSettings.neckFromFile = true; }
  if (!manualMedia.cuffQty) { mediaSettings.cuffQty = m.cuffQty; mediaSettings.cuffFromFile = true; }
  if (!manualMedia.ribQty) { mediaSettings.ribQty = m.ribQty; mediaSettings.ribFromFile = true; }
  settings.media = mediaSettings; saveSettings();
  applyMediaInputs();
  renderFabricRow(); /* v3.10.10 (P-B1): the scan may have moved the shared width — the fabric row follows it */
  renderReuseNote(); /* v3.10.27 (W8): the scan may have moved the artboard height — the Reuse note follows it */
}

/* Modal helpers */
/* v3.8.11 (H3): modalCloseHook runs once when the modal is closed WITHOUT
   a footer button — the X button, Esc, or an overlay click. The Load
   Anyway and Manual Review dialogs set it so closing the modal any other
   way counts as "Review Again" / "Stop", never as a silent yes: a run
   only proceeds on an explicit button click. Footer-button handlers
   clear the hook before they call closeModal().
   v3.10.79 (P3-B7): openModal clears any stale hook on open, and the
   four hook dialogs set theirs after opening — a hook never survives
   into an unrelated modal. */
var modalCloseHook = null;
// ===== END SECTION: Active Panel auto-detect + Media Control from file =====
// ===== SECTION: Modals =====
/* v3.9.98: modalClass is an optional extra class on the .modal element
   (e.g. "preset-wide" for the Size / AO Ratio Presets dialog, whose
   13-column table needs a wider modal). The class is normalised on every
   open, so it can never leak into the next modal. */
function openModal(title, bodyHtml, footButtons, noAutoClose, modalClass) {
  /* v3.10.79 (P3-B7, section audit): a new modal starts with no hook
     — the hook belongs to the modal being replaced, and that modal
     is gone. Every dialog that needs a hook sets it AFTER this call
     now; a stale hook could otherwise fire when an unrelated modal
     closed. */
  modalCloseHook = null;
  el("modalTitle").textContent = title;
  el("modalBody").innerHTML = bodyHtml;
  el("modalOverlay").querySelector(".modal").className = "modal" + (modalClass ? " " + modalClass : "");
  /* v3.10.147 (FIX 2 — preset dialog stays inside the border): a stored preset width applies only to the preset dialog, clamped to the viewport that is open right now, so a width stored on a wide desktop can never sit past the border on a narrow panel; every other dialog gets no inline width, so a preset width can never leak into the next modal. */
  if (modalClass === "preset-wide") { applyPresetModalWidth147(); }
  else { el("modalOverlay").querySelector(".modal").style.width = ""; }
  var foot = el("modalFoot"); foot.innerHTML = "";
  /* v3.9.94 (E-P3a, deep audit Phase 2 fix 30, the first P3): the foot
     buttons use the panel's button class — they were browser-default. */
  (footButtons || []).forEach(function (b) {
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "btn"; btn.textContent = b.label;
    btn.addEventListener("click", b.onClick); foot.appendChild(btn);
  });
  /* v3.8 (L7): no second dismiss button when the foot already has a
     Cancel (or Close) — the modal used to show both. */
  var hasDismiss = (footButtons || []).some(function (b) { return b.label === "Cancel" || b.label === "Close"; });
  /* v3.8.11 (H3): noAutoClose is for the two-button H3 dialogs (Load
     Anyway / Review Again, Export & Finish / Stop) — a third "Close"
     button next to them would be a second, unexplained way to stop. */
  if (!hasDismiss && !noAutoClose) {
    var close = document.createElement("button"); close.type = "button"; close.className = "btn"; close.textContent = "Close";
    close.addEventListener("click", closeModal); foot.appendChild(close);
  }
  el("modalOverlay").hidden = false;
}
function closeModal() {
  el("modalOverlay").hidden = true;
  if (modalCloseHook) { var h = modalCloseHook; modalCloseHook = null; h(); }
}
/* v3.10.147 (FIX 1 — preset dialog resize): the Size / AO Ratio Presets dialog can be dragged wider or narrower by its right-edge grip (mouse on desktop, touch in mobile view; the grip carries touch-action:none, so the drag resizes instead of scrolling the page). The width persists on this computer (localStorage "m1jersey_presetmodalw", the same pattern as the roster Size column width) with an invalid stored value falling back to the default full-bleed width; the stored width wins over the default. The dialog is resized by an inline width on the .modal element, capped by the preset-wide max-width rule, so it can never exceed the panel border. */
var PRESET_MODAL_MIN_W = 320, PRESET_MODAL_MAX_W = 1100;
var presetModalW = loadPresetModalWidth147();
function loadPresetModalWidth147() {
  var v = loadStored("m1jersey_presetmodalw", null);
  if (typeof v !== "number" || isNaN(v)) return null;
  var w = Math.round(v);
  if (w < PRESET_MODAL_MIN_W || w > PRESET_MODAL_MAX_W) return null;
  return w;
}
function clampPresetModalWidth147(w) {
  if (typeof w !== "number" || isNaN(w)) return null;
  var avail = window.innerWidth - 24;
  var lo = Math.min(PRESET_MODAL_MIN_W, avail);
  var hi = Math.min(PRESET_MODAL_MAX_W, avail);
  return Math.max(lo, Math.min(hi, Math.round(w)));
}
function applyPresetModalWidth147() {
  var modalEl = el("modalOverlay").querySelector(".modal");
  if (!modalEl || !presetModalW) return;
  var c = clampPresetModalWidth147(presetModalW);
  if (c !== null) modalEl.style.width = c + "px";
}
function setPresetModalWidth147(w, persist) {
  var c = clampPresetModalWidth147(w);
  if (c === null) return;
  presetModalW = c;
  var modalEl = el("modalOverlay").querySelector(".modal");
  if (modalEl) modalEl.style.width = c + "px";
  if (persist) store("m1jersey_presetmodalw", c);
}

// ===== END SECTION: Modals =====

// ===== SECTION: Completion diagnosis =====
/* ---- v3.7 completion diagnosis ------------------------------------------- */
/* After a run reaches 100% + completion, this panel shows the rendered
   count, yards, sheets, and the miss list — computed from the run (the
   host reports exactly which players were skipped and why), never a
   hardcoded "0 misses". */
function showCompletion(out) {
  /* v3.10.79 (P3-B6, section audit): a null reply must not throw,
     and a host reply that omits sheets/fabricYd must not print
     literal "undefined" — both fields fall back to the em dash. */
  out = out || {};
  var sheetsTxt = (typeof out.sheets === "number") ? out.sheets : "—";
  var fabricTxt = (typeof out.fabricYd === "number") ? out.fabricYd : "—";
  var misses = Array.isArray(out && out.misses) ? out.misses : []; /* v3.10.107 (DC-P3-1, deep check): a non-array misses (a string, a number, an object) used to reach .map below and throw. */
  /* v3.8 (M2): fall back to the effective roster, never roster.length —
     disabled/filtered players are not rendered and must not be counted.
     v3.8.33 (M10): fall back to the EXPANDED effective roster — a bulk
     row stands for N pieces, so 3 bulk rows render 55 players, not 3. */
  var rendered = (out && typeof out.renderedPlayers === "number") ? out.renderedPlayers : expandBulkRows(effectiveRoster()).length;
  var missHtml = misses.length
    ? "<ul>" + misses.map(function (m) { return "<li>" + escapeHtml((m.num ? m.num + " " : "") + (m.name || "") + " — " + (m.reason || "missed")) + "</li>"; }).join("") + "</ul>"
    : "<p>No players missed — every player in the run was rendered.</p>"; /* v3.8 (H6): names/reasons escaped */
  openModal("Run complete — diagnosis",
    "<p><b>Rendered:</b> " + rendered + " player(s) &nbsp; <b>Sheets:</b> " + sheetsTxt + " &nbsp; <b>Fabric:</b> " + fabricTxt + " yd</p>" +
    "<p><b>Missed (" + misses.length + "):</b></p>" + missHtml +
    "<p class=\"note\">Missed players were not deleted — fix the cause (disabled row, filter, missing design, part switched off) and run again. The miss list above is computed from this run.</p>", []);
  log("Completion: rendered " + rendered + " player(s), " + sheetsTxt + " sheet(s), " + fabricTxt + " yd, missed " + misses.length + (misses.length ? ": " + misses.map(function (m) { return (m.num ? m.num + " " : "") + (m.name || "") + " (" + (m.reason || "missed") + ")"; }).join("; ") : "."));
}
/* ---- v3.9.95 (Lite E.) -------------------------------------------------- */
/* The Lite completion modal — showCompletion expects sheets/fabricYd,
   which do not apply to Lite, so Lite gets its own: the files written,
   the players missed and why, and the folder, with the plain note that
   the Lite files (LITE_…) sit next to the nesting run's sheets in the
   same folder for comparison. */
function liteCompletionHtml(out) {
  var h = "<p>" + escapeHtml(out.message || "Lite E. run finished.") + "</p>";
  var files = out.files || [];
  if (files.length) {
    h += "<p><b>Files saved (" + files.length + "):</b></p><ul>";
    files.forEach(function (f) { h += "<li>" + escapeHtml(f) + "</li>"; });
    h += "</ul>";
  }
  var missed = out.missed || [];
  if (missed.length) {
    h += "<p><b>Missed (" + missed.length + "):</b></p><ul>";
    missed.forEach(function (m) { h += "<li>" + escapeHtml(((m.num ? m.num + " " : "") + (m.name || "")) || "?") + " — " + escapeHtml(m.reason || "") + "</li>"; });
    h += "</ul>";
  }
  /* v3.10.12 (H-B4): the host now drains the text-width warnings into
     out.warnings — show them here, in the same plain words as the
     normal Draw warnings, so a long name is seen before the file
     ships. A warning never changes the run: the files above still
     saved, and the text still prints as-is. */
  var liteWarns = out.warnings || [];
  if (liteWarns.length) {
    h += "<p><b>Warnings (" + liteWarns.length + "):</b></p><ul>";
    liteWarns.forEach(function (w) { h += "<li>" + escapeHtml(w) + "</li>"; });
    h += "</ul>";
  }
  if (out.folder) h += "<p>Folder: " + escapeHtml(out.folder) + "</p>";
  h += "<p class=\"note\">Compare these files with the nesting run's sheets in the same folder — the Lite files start with LITE_ and cannot overwrite a sheet.</p>";
  return h;
}

// ===== END SECTION: Completion diagnosis =====
// ===== SECTION: Size / AO Ratio Presets modal =====
/* ---- v3.7 Size / AO Ratio Presets ---------------------------------------- */
var presetEditorRows = null;
var presetEditorName = "Regular Without Cuff";
function presetChartNames() {
  var names = Object.keys(SIZE_PRESETS_BUILTIN);
  Object.keys(loadPersonalPresets()).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
  return names;
}
function openSizePresets() {
  var names = presetChartNames();
  var opts = names.map(function (n) { return '<option value="' + escapeHtml(n) + '"' + (n === presetEditorName ? " selected" : "") + ">" + escapeHtml(n) + (SIZE_PRESETS_BUILTIN[n] ? " (built-in)" : " (personal)") + "</option>"; }).join("");
  openModal("Size / AO Ratio Presets",
    '<p class="note">Six built-in charts: <b>Regular Without Cuff</b>, <b>Regular With Cuff</b> (cuff allowance on the sleeves), <b>Without Allowance</b> (ease allowance removed from the body), <b>Raglan Without Cuff</b> and <b>Raglan With Cuff</b> (wider/longer sleeves) and <b>Generic Sizes</b> (online generic/standard charts \u2014 a wider, looser cut than the Asian presets; no variant offsets). Each row is Body W/H, Half W/H, Full W/H, <b>Back W/H</b>, Pant W/H, TR W/H in inches — six segments, so the back pair is carried (the old 5-segment rows lost it). <b>All preset values are estimates — check them against your cutting table.</b></p>' +
    '<p>Saved Size: <select id="presetSelect">' + opts + '</select> &nbsp; Name for Save: <input type="text" id="presetName" value="' + escapeHtml(presetEditorName) + '" style="width:160px"></p>' +
    '<p>Apply to: <select id="presetTarget"><option value="left">Size Ratios box</option><option value="right">AO Ratios box</option></select></p>' +
    '<p id="presetLoadError" class="note"></p>' +
    '<div id="presetTableWrap"></div>' +
    '<p class="note">Add Size adds a row for a size not in the chart yet (it starts from the nearest size — edit it before you apply).</p>', [
    { label: "Apply to Box", onClick: function () {
      var rows = readPresetEditor();
      if (readPresetEditorErrors.length) { setStatus("Preset not applied: " + readPresetEditorErrors[0] + ".", 0); return; }
      var text = presetRowsToText(rows);
      var target = el("presetTarget").value === "right" ? "txtAORatios" : "txtSizeRatios";
      el(target).value = text;
      store(target === "txtSizeRatios" ? "m1jersey_ratios_left" : "m1jersey_ratios_right", text);
      setStatus("Preset applied to the " + (target === "txtSizeRatios" ? "Size" : "AO") + " Ratios box (" + Object.keys(rows).length + " sizes).", 0);
      log("Size preset applied to the " + (target === "txtSizeRatios" ? "Size" : "AO") + " Ratios box.");
      updateRatioWarn(); // v3.8.39 (M16): a preset re-introduces the suspect rows — re-show the flag
      closeModal(); scheduleFabricEstimate();
    } },
    { label: "Save Size", onClick: function () {
      var name = el("presetName").value.trim();
      if (!name) { setStatus("Type a name for the chart first.", 0); return; }
      if (SIZE_PRESETS_BUILTIN[name]) { setStatus("Built-in charts cannot be overwritten — save it under a different name.", 0); return; }
      var rows = readPresetEditor();
      if (readPresetEditorErrors.length) { setStatus("Preset not saved: " + readPresetEditorErrors[0] + ".", 0); return; }
      var personal = loadPersonalPresets();
      personal[name] = rows;
      savePersonalPresets(personal);
      presetEditorName = name;
      setStatus("Saved Size chart '" + name + "'.", 0);
      log("Size chart saved: " + name + ".");
      openSizePresets();
    } },
    { label: "Delete Size", onClick: function () {
      var name = el("presetSelect").value;
      if (SIZE_PRESETS_BUILTIN[name]) { setStatus("Built-in charts cannot be deleted.", 0); return; }
      if (typeof window.confirm === "function" && !window.confirm("Delete the personal chart '" + name + "'?")) return;
      var personal = loadPersonalPresets();
      delete personal[name];
      savePersonalPresets(personal);
      presetEditorName = "Regular Without Cuff";
      setStatus("Deleted Size chart '" + name + "'.", 0);
      openSizePresets();
    } },
    { label: "Add Size", onClick: function () {
      var rows = readPresetEditor();
      var missing = PRESET_SIZE_ORDER.filter(function (s) { return !rows[s]; });
      if (!missing.length) { setStatus("Every size is already in the chart.", 0); return; }
      var size = missing[0];
      /* v3.8 (L4): seed from the NEAREST size, preferring the same group
         (kids seed from kids, adults from adults) — the v3.7 code only
         looked at lower sizes, so adding XS to a kids-only chart seeded
         it with 12Y kids values. */
      var near = null, nearDist = 1e9;
      PRESET_SIZE_ORDER.forEach(function (s) {
        if (!rows[s]) return;
        var sameGroup = (/Y$/.test(s) === /Y$/.test(size)) ? 0 : 100;
        var dist = sameGroup + Math.abs(PRESET_SIZE_ORDER.indexOf(s) - PRESET_SIZE_ORDER.indexOf(size));
        if (dist < nearDist) { nearDist = dist; near = s; }
      });
      rows[size] = near ? rows[near].map(function (pr) { return [pr[0], pr[1]]; }) : presetBaseRow("1Y"); /* v3.10.120 (re-pass P3-2, deep check): the empty-chart seed carried Full [9, 10] against the verbatim 1Y Full [9.2, 12.9] — the v105 fix fixed only the Back half. The seed is the whole verbatim 1Y row now, so a 1Y Full sleeve no longer draws 2.9 in short. */
      presetEditorRows = rows;
      renderPresetEditor(rows);
      setStatus("Added " + size + " — edit its numbers, then Apply to Box or Save Size.", 0);
    } },
    { label: "← Size Converter", onClick: function () {
      var rows = readPresetEditor();
      if (readPresetEditorErrors.length) { setStatus("Size Converter not opened: " + readPresetEditorErrors[0] + ".", 0); return; }
      var unsaved = presetRowsToText(rows) !== presetRowsToText(presetEditorRows || {});
      openSizeGrading({ rows: rows, name: presetEditorName, unsaved: unsaved });
    } }
  ], undefined, "preset-wide"); /* v3.9.98: the wider preset modal (13 columns) */
  function loadChart(name) {
    presetEditorName = name;
    var personal = loadPersonalPresets(); /* v3.10.55 (P3-B2): fresh validation + normalisation on every load, so the errors below are always this load's */
    var rows = SIZE_PRESETS_BUILTIN[name] || personal[name];
    var deletedNote = "";
    if (!rows) {
      /* v3.10.80 (P3-B8, section audit): a stored chart name that no
         longer exists (Reset cleared the personal presets) used to open
         on an empty table with no message — 0 inputs, blank table,
         and the stale in-memory name persisted for the session. Never
         open on an empty table: show the Size Ratios box’s current
         table with a note instead. If the box is empty too, fall back
         to the first saved chart and point the editor at it, so the
         select and the Name field agree with the table. The deleted
         name stays in the Name field in the box-table case, so Save
         Size under it re-creates the chart. The box parse is wrapped
         so presetTextErrors / presetTextDroppedLines keep whatever the
         ratio-box parse last recorded. */
      var deletedName = name;
      var savedErrs = presetTextErrors, savedDropped = presetTextDroppedLines;
      var boxRows = presetTextToRows(el("txtSizeRatios").value);
      presetTextErrors = savedErrs; presetTextDroppedLines = savedDropped;
      if (Object.keys(boxRows).length) {
        rows = boxRows;
        deletedNote = "Saved chart '" + deletedName + "' no longer exists — showing the Size Ratios box instead.";
      } else {
        var fallback = presetChartNames()[0];
        rows = SIZE_PRESETS_BUILTIN[fallback] || personal[fallback] || {};
        presetEditorName = fallback;
        name = fallback;
        var sel = el("presetSelect"); if (sel) sel.value = fallback;
        deletedNote = "Saved chart '" + deletedName + "' no longer exists — showing '" + fallback + "' instead.";
      }
    }
    presetEditorRows = JSON.parse(JSON.stringify(rows));
    renderPresetEditor(presetEditorRows);
    /* v3.10.55 (P3-B2): a stored row that could not be used is named here
       (and on the status line) instead of being applied zero-filled — a
       dropped row never reaches the editor, so Apply cannot save it. */
    var loadErrs = loadPersonalPresetErrors.filter(function (e) { return e.indexOf(name + " ") === 0 || e.indexOf(name + ":") === 0; });
    var loadErrEl = el("presetLoadError");
    if (loadErrEl) loadErrEl.textContent = deletedNote || (loadErrs.length ? "Skipped in this chart: " + loadErrs.join("; ") + " — fix the stored chart or re-save it." : "");
    if (deletedNote) setStatus(deletedNote, 0);
    else if (loadErrs.length) setStatus("Preset '" + name + "': " + loadErrs.join("; ") + ".", 0);
    var nm = el("presetName"); if (nm) nm.value = name;
  }
  el("presetSelect").addEventListener("change", function () { loadChart(el("presetSelect").value); });
  loadChart(presetEditorName);
}
function renderPresetEditor(rows) {
  var wrap = el("presetTableWrap");
  if (!wrap) return;
  var html = '<table class="preset-table"><thead><tr><th>Size</th><th>Body W</th><th>Body H</th><th>Half W</th><th>Half H</th><th>Full W</th><th>Full H</th><th>Back W</th><th>Back H</th><th>Pant W</th><th>Pant H</th><th>TR W</th><th>TR H</th><th></th></tr></thead><tbody>'; /* v3.8 (C1): 6 segments incl Back */
  PRESET_SIZE_ORDER.forEach(function (size) {
    if (!rows[size]) return;
    html += "<tr><td>" + size + "</td>";
    rows[size].forEach(function (pair, gi) {
      html += '<td><input type="number" step="0.1" data-size="' + size + '" data-g="' + gi + '" data-f="0" value="' + pair[0] + '"></td>';
      html += '<td><input type="number" step="0.1" data-size="' + size + '" data-g="' + gi + '" data-f="1" value="' + pair[1] + '"></td>';
    });
    html += '<td><button type="button" class="row-del" data-del-size="' + size + '" title="Delete ' + size + ' row">×</button></td>';
    html += "</tr>";
  });
  html += "</tbody></table>";
  wrap.innerHTML = html;
  /* v3.10.112 (DC-P3-26, deep check): the editor had Delete Size for the whole chart only — every row now carries its own delete button, which drops just that size (edits in the other rows are read first, like Add Size does) and re-renders. */
  wrap.querySelectorAll("button.row-del").forEach(function (b) {
    b.addEventListener("click", function () {
      var size = b.getAttribute("data-del-size");
      var rows = readPresetEditor();
      delete rows[size];
      presetEditorRows = rows;
      renderPresetEditor(rows);
      setStatus("Deleted " + size + " from the chart — Apply to Box or Save Size to keep it.", 0);
    });
  });
}
/* v3.8 (M8): an empty or non-numeric cell is an ERROR, not a 0 — the
   v3.7 code wrote 0 and Apply to Box saved it, so the host then threw a
   zero-size-piece error at START. readPresetEditorErrors names the cell. */
var readPresetEditorErrors = [];
function readPresetEditor() {
  var rows = {};
  readPresetEditorErrors = [];
  var groupNames = ["Body", "Half", "Full", "Back", "Pant", "TR"];
  var seenInputs = {};
  var badRows135 = {};
  document.querySelectorAll("#presetTableWrap input").forEach(function (inp) {
    var size = inp.getAttribute("data-size"), g = parseInt(inp.getAttribute("data-g"), 10), f = parseInt(inp.getAttribute("data-f"), 10);
    if (!rows[size]) rows[size] = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
    seenInputs[size] = (seenInputs[size] || 0) + 1;
    var v = parseFloat(inp.value);
    if (inp.value === "" || inp.value == null || isNaN(v)) {
      readPresetEditorErrors.push(size + " " + groupNames[g] + " " + (f === 0 ? "W" : "H") + " is empty or not a number — fix the cell or it will not be applied");
      return;
    }
    /* v3.10.135 (fifth re-pass P3-6): a zero (or negative) width or
       height in the editor was stored and applied — Apply to Box
       reported success and Save Size persisted the bad row, and only
       the host refused at START. Every value in a row is a real
       length, so a non-positive one is an error at entry, naming the
       size, the group and the width/height; the row is dropped below
       (like the short-row rule), so it never reaches the box or a
       saved chart. */
    /* v3.10.140 (seventh re-pass P3-4): "1e999" overflows to
       Infinity, which is not NaN and not <= 0, so the positivity
       check missed it. Non-finite values are refused here too, with
       the same message (the value prints as Infinity). */
    if (!isFinite(v) || v <= 0) {
      readPresetEditorErrors.push(size + " " + groupNames[g] + " " + (f === 0 ? "W" : "H") + " is " + v + " — every size needs a real width and height; fix the cell or it will not be applied");
      badRows135[size] = true;
      return;
    }
    rows[size][g][f] = v;
  });
  /* v3.10.55 (P3-B2): a row that rendered with fewer than 6 segments is
     an ERROR, not a zero-fill — the old code seeded the missing segments
     with [0,0] and Apply to Box saved them, so a stored 3-segment chart
     applied as M:20,30-10,5-10,10-0,0-0,0-0,0. After the load
     normalisation no loaded chart can reach this, but a short row must
     still refuse rather than zero-fill — the row is dropped, and Apply /
     Save refuse on readPresetEditorErrors. */
  Object.keys(rows).forEach(function (size) {
    if ((seenInputs[size] || 0) < 12) {
      readPresetEditorErrors.push(size + " is missing segments in the editor — reload the chart");
      delete rows[size];
    }
  });
  /* v3.10.135 (fifth re-pass P3-6): drop every row that carried a
     non-positive cell — merely not storing the bad cell leaves the
     [0,0] seed in place, which Apply would still write out. */
  Object.keys(badRows135).forEach(function (size) { delete rows[size]; });
  return rows;
}

// ===== END SECTION: Size / AO Ratio Presets modal =====
// ===== SECTION: Asian / Custom Size Grading modal =====
/* ---- v3.7 Asian / Custom Size Grading ------------------------------------ */
function openSizeGrading(editorBase) {
  var baseNames = presetChartNames();
  var baseOpts = baseNames.map(function (n) { return '<option value="' + escapeHtml(n) + '">' + escapeHtml(n) + "</option>"; }).join(""); /* v3.8.5 (P-L2): escapeHtml, like openSizePresets */
  /* v3.10.113 (DC-P3-29, deep check): opened from the Size Presets editor - the editor's current table is the base, so the operator grades what they are looking at, not a different chart. */
  var editorBaseNote = "";
  if (editorBase && editorBase.rows) {
    var editorOptLabel = "Size Editor — " + editorBase.name + (editorBase.unsaved ? " (unsaved edits)" : "");
    baseOpts = '<option value="__editor__" selected>' + escapeHtml(editorOptLabel) + "</option>" + baseOpts;
    editorBaseNote = editorBase.unsaved
      ? '<p class="note">Grading your unsaved edits from the Size Editor — Generate writes the graded values back into the editor, not the Size Ratios box. Apply to Box or Save Size in the editor to keep them.</p>'
      : '<p class="note">Grading the Size Editor table (' + escapeHtml(editorBase.name) + ') — Generate writes the graded values back into the editor, not the Size Ratios box. Apply to Box or Save Size in the editor to keep them.</p>';
  }
  var groupChecks = GRADING_GROUPS.map(function (g) {
    var label = { body: "Body", half: "Half Sleeve", full: "Full Sleeve", pant: "Short Pant", tr: "Trouser" }[g];
    /* v3.10.112 (DC-P3-27, deep check): the two optional extras used to start ON — Short Pant and Trouser add cost, so they start OFF now; Body, Half and Full still start ON. */
    var on = (g === "pant" || g === "tr") ? "" : " checked";
    return '<label class="check"><input type="checkbox" class="grade-group" data-group="' + g + '"' + on + '> ' + label + "</label>";
  }).join(" ");
  var bandRows = GRADING_BANDS.map(function (b) {
    var cells = GRADING_GROUPS.map(function (g) {
      return '<td><input type="number" step="0.1" class="grade-in" data-group="' + g + '" data-band="' + b.key + '" data-f="w" placeholder="W"> <input type="number" step="0.1" class="grade-in" data-group="' + g + '" data-band="' + b.key + '" data-f="h" placeholder="H"></td>';
    }).join("");
    return "<tr><td>" + b.key + "</td>" + cells + "</tr>";
  }).join("");
  /* v3.10.80 (P3-B10, section audit): bands with a typed grade in a
     ticked group, where no size in the band has a base row —
     gradeSizes skips them whole, so the modal must name them instead
     of reporting one generic line. */
  function ungradedTypedBands(res, base) {
    var typed = [];
    Object.keys(res.grades).forEach(function (g) {
      if (!res.groups[g]) return;
      Object.keys(res.grades[g]).forEach(function (b) {
        var gr = res.grades[g][b];
        if ((gr.w != null || gr.h != null) && typed.indexOf(b) < 0) typed.push(b);
      });
    });
    return typed.filter(function (b) {
      var band = null;
      GRADING_BANDS.forEach(function (x) { if (x.key === b) band = x; });
      return band && !band.sizes.some(function (s) { return base[s]; });
    });
  }
  openModal("Asian / Custom Size Grading",
    '<p class="note">All inputs start blank — no hidden default grade. Check only the groups to grade. Kids Base 1Y, Adult Base XS. Each grade is added once per size step inside its band. <b>Generate to Size Editor</b> merges generated fields only — blank ranges leave your existing editor values untouched.</p>' +
    editorBaseNote + '<p>Base chart: <select id="gradeBase">' + baseOpts + '</select></p>' +
    '<p>' + groupChecks + '</p>' +
    '<table class="preset-table"><thead><tr><th>Band</th><th>Body W/H</th><th>Half W/H</th><th>Full W/H</th><th>Pant W/H</th><th>TR W/H</th></tr></thead><tbody>' + bandRows + "</tbody></table>" +
    '<p>Profile: <select id="gradeProfile"><option value="">— saved profiles —</option></select> <input type="text" id="gradeProfileName" placeholder="profile name" style="width:140px"></p>', [
    { label: "Generate to Size Editor", onClick: function () {
      var res = readGradingInputs();
      var baseName = el("gradeBase").value;
      /* v3.10.113 (DC-P3-29, deep check): the editor table is the base when the converter was opened from the Size Presets editor. */
      var base = (baseName === "__editor__" && editorBase && editorBase.rows) ? editorBase.rows : (SIZE_PRESETS_BUILTIN[baseName] || loadPersonalPresets()[baseName] || SIZE_PRESETS_BUILTIN["Regular Without Cuff"]);
      var baseDisplayName = (baseName === "__editor__" && editorBase) ? ("Size Editor (" + editorBase.name + ")") : baseName;
      /* v3.10.56 (P3-B3): gradeSizes can refuse a malformed base row —
         surface it in the status line instead of dying silently inside
         the click handler (the old TypeError did exactly that). */
      var gen;
      try { gen = gradeSizes(base, res.grades, res.groups); }
      catch (e) { setStatus("Size grading failed: " + e.message, 0); log("Size grading failed: " + e.message); return; }
      if (!gen.graded.length) {
        /* v3.10.80 (P3-B10, section audit): "No grade was entered" hid
           WHY nothing graded — three different silences shared one
           line. No group ticked, no grade typed in a ticked group, or
           the typed bands have no base rows in this base chart. */
        var anyGroupOn = GRADING_GROUPS.some(function (g) { return res.groups[g]; });
        if (!anyGroupOn) { setStatus("No group selected — tick at least one group (Body, Half, Full, Pant, TR) to grade.", 0); return; }
        var emptyBands = ungradedTypedBands(res, base);
        if (!emptyBands.length) { setStatus("No grade was entered — type a grade for at least one group and band first.", 0); return; }
        setStatus("No grade was entered — the base chart '" + baseDisplayName + "' has no rows in band" + (emptyBands.length > 1 ? "s " : " ") + emptyBands.join(", ") + ", so there is nothing to grade from. Add the sizes to the base chart first.", 0);
        return;
      }
      /* v3.10.80 (P3-B10): a typed band with no base rows is skipped
         even when other bands grade — name it on the success line,
         or the grade silently never happens for that band. */
      var skippedBands = ungradedTypedBands(res, base);
      var skippedSuffix = skippedBands.length ? (" Band" + (skippedBands.length > 1 ? "s " : " ") + skippedBands.join(", ") + " not graded — the base chart has no rows in it.") : "";
      if (baseName === "__editor__" && editorBase && editorBase.rows) {
        /* v3.10.113 (DC-P3-29, deep check): opened from the Size Presets editor — Generate writes back into the editor, not straight into the box. The merged rows are staged in the editor table (Apply to Box or Save Size still keeps them); the Size Ratios box is untouched. */
        var mergedEditor = mergeGradedIntoEditor(gen, gen.graded, presetRowsToText(editorBase.rows));
        if (mergeGradedErrors.length) log("Grading merge: malformed editor lines kept verbatim — " + mergeGradedErrors.join("; "));
        var mergedRows = presetTextToRows(mergedEditor);
        closeModal();
        openSizePresets();
        presetEditorRows = mergedRows;
        renderPresetEditor(mergedRows);
        var loadErrEl = el("presetLoadError"); if (loadErrEl) loadErrEl.textContent = "";
        setStatus("Grading generated into the Size Editor (" + gen.graded.length + " graded range(s)) — Apply to Box or Save Size to keep it." + skippedSuffix, 0);
        log("Size grading generated into the Size Editor: " + gen.graded.join(", ") + ".");
        updateRatioWarn();
        scheduleFabricEstimate();
        return;
      }
      var merged = mergeGradedIntoEditor(gen, gen.graded, el("txtSizeRatios").value);
      if (mergeGradedErrors.length) log("Grading merge: malformed editor lines kept verbatim — " + mergeGradedErrors.join("; "));
      el("txtSizeRatios").value = merged;
      store("m1jersey_ratios_left", merged);
      setStatus("Grading generated into the Size Ratios box (" + gen.graded.length + " graded range(s))." + skippedSuffix, 0);
      log("Size grading generated: " + gen.graded.join(", ") + ".");
      updateRatioWarn(); // v3.8.39 (M16): a grading write that keeps a suspect row keeps its flag
      closeModal(); scheduleFabricEstimate();
    } },
    { label: "Export TXT", onClick: function () {
      var res = readGradingInputs();
      var baseName = el("gradeBase").value;
      /* v3.10.113 (DC-P3-29, deep check): the editor table is the base when the converter was opened from the Size Presets editor. */
      var base = (baseName === "__editor__" && editorBase && editorBase.rows) ? editorBase.rows : (SIZE_PRESETS_BUILTIN[baseName] || loadPersonalPresets()[baseName] || SIZE_PRESETS_BUILTIN["Regular Without Cuff"]);
      var baseDisplayName = (baseName === "__editor__" && editorBase) ? ("Size Editor (" + editorBase.name + ")") : baseName;
      /* v3.10.56 (P3-B3): same refusal surfacing as Generate — a
         malformed base row must not download a chart built from a
         silently short row. */
      var gen;
      try { gen = gradeSizes(base, res.grades, res.groups); }
      catch (e) { setStatus("Size grading failed: " + e.message, 0); log("Size grading failed: " + e.message); return; }
      var txt = "M1 Jersey Engine — size chart (" + baseDisplayName + ", graded)\n" + gradingChartToTxt(gen.rows) + "\n\nAll values in inches. Estimates — check against your cutting table.\n";
      downloadTextFile("m1-size-chart.txt", txt);
      log("Size chart exported as TXT (" + Object.keys(gen.rows).length + " sizes).");
    } },
    { label: "Save profile", onClick: function () {
      var name = el("gradeProfileName").value.trim();
      if (!name) { setStatus("Type a profile name first.", 0); return; }
      var res = readGradingInputs();
      var profs = (function () { var _g = loadStored("m1jersey_grading_profiles", {}); return (_g && typeof _g === "object" && !Array.isArray(_g)) ? _g : {}; })();
      /* v3.10.113 (DC-P3-29, deep check): a profile cannot store the editor's unsaved table — it stores the chart name, so loading the profile later grades the named chart. */
      var profBase = el("gradeBase").value;
      if (profBase === "__editor__" && editorBase) profBase = editorBase.name;
      profs[name] = { grades: res.grades, groups: res.groups, base: profBase };
      store("m1jersey_grading_profiles", profs);
      setStatus("Grading profile '" + name + "' saved.", 0);
      openSizeGrading(editorBase);
    } },
    { label: "Delete profile", onClick: function () {
      var name = el("gradeProfile").value;
      if (!name) return;
      var profs = (function () { var _g = loadStored("m1jersey_grading_profiles", {}); return (_g && typeof _g === "object" && !Array.isArray(_g)) ? _g : {}; })();
      delete profs[name];
      store("m1jersey_grading_profiles", profs);
      setStatus("Grading profile '" + name + "' deleted.", 0);
      openSizeGrading(editorBase);
    } }
  ]);
  var sel = el("gradeProfile");
  Object.keys((function () { var _g = loadStored("m1jersey_grading_profiles", {}); return (_g && typeof _g === "object" && !Array.isArray(_g)) ? _g : {}; })()).forEach(function (n) {
    var o = document.createElement("option"); o.value = n; o.textContent = n; sel.appendChild(o);
  });
  sel.addEventListener("change", function () {
    var prof = (function () { var _g = loadStored("m1jersey_grading_profiles", {}); return (_g && typeof _g === "object" && !Array.isArray(_g)) ? _g : {}; })()[sel.value];
    if (!prof) return;
    document.querySelectorAll(".grade-group").forEach(function (cb) { cb.checked = !!prof.groups[cb.getAttribute("data-group")]; });
    document.querySelectorAll(".grade-in").forEach(function (inp) {
      var g = (prof.grades[inp.getAttribute("data-group")] || {})[inp.getAttribute("data-band")] || {};
      inp.value = g[inp.getAttribute("data-f")] != null ? g[inp.getAttribute("data-f")] : "";
    });
    if (prof.base) el("gradeBase").value = prof.base;
    el("gradeProfileName").value = sel.value;
  });
  function readGradingInputs() {
    var groups = {};
    document.querySelectorAll(".grade-group").forEach(function (cb) { groups[cb.getAttribute("data-group")] = cb.checked; });
    var grades = {};
    document.querySelectorAll(".grade-in").forEach(function (inp) {
      if (inp.value === "" || inp.value == null) return;
      var g = inp.getAttribute("data-group"), b = inp.getAttribute("data-band"), f = inp.getAttribute("data-f");
      if (!grades[g]) grades[g] = {};
      if (!grades[g][b]) grades[g][b] = {};
      grades[g][b][f] = parseFloat(inp.value);
    });
    return { grades: grades, groups: groups };
  }
}

// ===== END SECTION: Asian / Custom Size Grading modal =====
// ===== SECTION: Media Control inputs + sample list =====
/* ---- v3.7 Media Control inputs ------------------------------------------- */
function applyMediaInputs() {
  var m = mediaSettings;
  var map = { numMediaWidth: "width", numMediaGap: "gap", numGapTop: "gapTop", numGapRight: "gapRight", numGapBottom: "gapBottom", numGapLeft: "gapLeft", numMediaSheetLen: "sheetLen", numCollarQty: "collarQty", numCollarLen: "collarIn", numCollarGap: "collarGap", numNeckQty: "neckQty", numNeckGap: "neckGap", numCuffQty: "cuffQty", numCuffGap: "cuffGap", numRibQty: "ribQty", numRibGap: "ribGap" };
  /* v3.9.75 (D5): the LENGTH fields (width, sheet length, collar
     length) are shown in the current preview unit and converted to
     inches internally — same converters as the arrange bar, so 160 cm
     in Media width lands at 63.0 in, never the silent 24-in clamp.
     v3.10.27 (W8): the GAP fields (single gap, the four per-side
     gaps, collar/C-R/neck/cuff gaps) are shown in the GAP unit
     ([In|cm] seg in the gaps group, default inch) and converted to
     inches internally — same reason, so 1.27 cm in Gap lands at
     0.5 in. Quantities have no unit. The Collar label carries the
     size unit in its own span, the gap fields in the .u spans, and
     the min/max/step follow the unit — so the browser never
     range-blocks a Centimeter value against the inch limits. */
  var lenKeys = { width: true, sheetLen: true, collarIn: true };
  var gapKeys = { gap: true, gapTop: true, gapRight: true, gapBottom: true, gapLeft: true, collarGap: true, neckGap: true, cuffGap: true, ribGap: true };
  Object.keys(map).forEach(function (id) {
    var e = el(id); if (!e) return;
    var k = map[id];
    /* v3.10.75 (P2-B5): an unset per-side gap (NaN in memory, null
       after a JSON round-trip) shows as an empty field — gapFmtUnit
       would render it as "NaN" (or "0" for null), which is not what
       the user cleared. */
    /* v3.10.106 (DC-P2-19, deep check): the single Gap field showed the stored 0.5 for every engine, while the packer uses the engine default (0.25 for Canvas / Max Fill) when the gap is untouched. While the gap is untouched and per-side gaps are off, show the effective gap — the value the run will actually use — instead of the stored default. A gap the user set still shows their value. */
    var dv = m[k];
    if (k === "gap" && !m.gapUserSet && !m.gapPerSide) dv = effectivePackGapIn();
    e.value = lenKeys[k] ? arrangeFmtUnit(arrangeInToUnit(dv)) : gapKeys[k] ? ((k === "gapTop" || k === "gapRight" || k === "gapBottom" || k === "gapLeft") && (dv == null || isNaN(dv)) ? "" : gapFmtUnit(gapInToUnit(dv))) : String(dv);
  });
  var mu = { muCollar: 1 };
  Object.keys(mu).forEach(function (id) { var s = el(id); if (s) s.textContent = arrangeUnitLabel(); });
  document.querySelectorAll(".gaps .u").forEach(function (s) { s.textContent = gapUnitLabel(); });
  /* v3.10.110 (DC-P3-15, deep check): the collar cap is 220 in the JS clamp and in the host validation, but this bounds map still said [0, 600] — and applyMediaInputs rewrites e.max from it on every render, so the HTML max="220" alone would be undone at boot. Both now say 220. */
  var bounds = { numMediaWidth: [24, 120], numMediaSheetLen: [10, 220], numCollarLen: [0, 220] };
  Object.keys(bounds).forEach(function (id) {
    var e = el(id); if (!e) return;
    e.min = arrangeFmtUnit(arrangeInToUnit(bounds[id][0]));
    e.max = arrangeFmtUnit(arrangeInToUnit(bounds[id][1]));
    e.step = unitStep();
  });
  var gapBounds = { numMediaGap: [0, 2], numGapTop: [0, 2], numGapRight: [0, 2], numGapBottom: [0, 2], numGapLeft: [0, 2], numCollarGap: [0, 5], numNeckGap: [0, 5], numCuffGap: [0, 5], numRibGap: [0, 5] };
  Object.keys(gapBounds).forEach(function (id) {
    var e = el(id); if (!e) return;
    var r = gapUnitRange(gapBounds[id][0], gapBounds[id][1]);
    e.min = r.min; e.max = r.max; e.step = r.step;
  });
  /* v3.10.27 (W8): per-side gaps — the 2x2 grid shows when the
     checkbox is ticked, the single Gap input when it is not. The
     Artboard height field is gone (see the v3.7 comment above); the
     artboard height itself still comes from the file and is shown
     only as the Reuse-artboard note. */
  var ps = el("perSide"), sg = el("singleGap"), cb = el("chkPerSide");
  if (ps) ps.classList.toggle("on", !!m.gapPerSide);
  if (sg) sg.style.display = m.gapPerSide ? "none" : "";
  if (cb) cb.checked = !!m.gapPerSide;
  syncSizeSegs();
  syncGapSeg();
  renderReuseNote();
}

function loadSample() {
  roster = sampleRoster.map(function (p) {
    return { name: p.name, num: p.num, size: p.size, sleeve: p.sleeve, blood: p.blood, sPant: p.sPant, trouser: p.trouser, comment: p.comment, disabled: false };
  });
  selectedRow = -1;
  renderTable();
  log("Sample loaded: 15 players.");
  setStatus("Sample loaded: 15 players.", 0);
  scheduleFabricEstimate();
}

// ===== END SECTION: Media Control inputs + sample list =====
// ===== SECTION: List parsing (local only) =====
/* ---- list parsing (local only) ------------------------------------------- */
function banglaDigits(s) {
  var map = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
  return String(s == null ? "" : s).replace(/[০-৯]/g, function (c) { return map[c]; });
}
function splitCsvLine(line) {
  // Quoted fields may contain commas: "SHEIKH, SUMON",XL,Half,1
  // v3.8.104 (S4-L11): a doubled quote inside a quoted field is the
  // standard CSV escape for one literal quote — "SHEIKH ""SUMON""",1,XL,Half
  // must come back as SHEIKH "SUMON", not SHEIKH SUMON (the old code
  // toggled inQ on every quote and dropped both).
  // v3.8.105 (S4-L12): a quote in the MIDDLE of an unquoted field is a
  // stray literal, not the start of a quoted field — the old code toggled
  // inQ on it, so SHAKIL"X, XL, Half, 1 became one field and the line
  // failed as "no size found" even though XL is there. A quote now opens
  // a quoted field only at the start of a field (nothing before it but
  // whitespace, so SHAKIL, "SHEIKH, SUMON", XL still quotes); anywhere
  // else in an unquoted field it is kept as a literal character, so the
  // commas after it still split and the line parses. Inside a quoted
  // field a doubled quote is still one literal quote (v3.8.104) and a
  // single quote still closes the field, exactly as before.
  var out = [], cur = "", inQ = false;
  for (var i = 0; i < line.length; i++) {
    var ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; continue; }
      if (inQ) { inQ = false; continue; }
      if (cur === "" || /^\s*$/.test(cur)) { inQ = true; continue; }
      cur += '"'; continue;
    }
    if (!inQ && (ch === "," || ch === "\t" || ch === ";")) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map(function (s) { return s.trim(); });
}
/* v3.10.22 (L18): split pasted/file text into LOGICAL lines — a newline
   inside a double-quoted CSV field does NOT end the row (RFC 4180: a
   quoted field may hold a newline). Before this, parseRosterText and
   parseMessyList split on /\r?\n/ first, so a row like
   Rafi,7,XL,Half,B+,No,No,"line one<newline>line two" came back as a
   player with a truncated comment plus a phantom "no size found" error
   for the second fragment — and a name like "Rafi<newline>Khan XL",7,Half
   lost the player entirely (both fragments error). The quote rules
   mirror splitCsvLine exactly: a quote opens a quoted field only at the
   start of a field (nothing before it but whitespace); inside a quoted
   field a doubled quote is one literal quote and a single quote closes
   it; a quote in the middle of an unquoted field is a literal. A newline
   inside quotes is kept as "\n" (so a \r\n inside quotes normalises to
   \n); a newline outside quotes ends the line, exactly as before. An
   UNCLOSED quote never closes: when a newline is hit inside quotes and
   no closing quote exists anywhere later in the text, the newline DOES
   end the line and the quote state resets — so a broken line like
   '"SHAKIL, XL, Half, 1' still errors on its own line and the NEXT line
   still parses, exactly as before (P239). Returns [{ text, line }] —
   line is the 1-based physical line the logical line starts on, so
   import errors still name the line Md. sees in his file. The preset /
   ratio parsers keep their own /\r?\n/ split — a quoted newline means
   nothing there, so they are untouched. */
function splitLogicalLines(text) {
  var out = [], cur = "", inQ = false, fieldStart = true, lineNo = 1, startLine = 1, i, ch;
  function closesLater(from) {
    var j = from;
    while (j < text.length) {
      if (text[j] === '"') {
        if (text[j + 1] === '"') { j += 2; continue; }
        return true;
      }
      j++;
    }
    return false;
  }
  function endLine() {
    out.push({ text: cur, line: startLine });
    cur = ""; fieldStart = true; lineNo++; startLine = lineNo;
  }
  for (i = 0; i < text.length; i++) {
    ch = text[i];
    if (ch === "\r" && text[i + 1] === "\n") {
      if (inQ) {
        if (closesLater(i + 2)) { cur += "\n"; lineNo++; i++; continue; }
        inQ = false; /* unclosed: the break ends the line, exactly as before */
      }
      endLine(); i++; continue;
    }
    if (ch === "\r") {
      /* v3.10.81 (P4-CR, section audit): a lone \r (not followed by \n) is a line break too — old Mac line endings. Before this it fell through to `cur += ch` and two players merged into one row silently, no error. Mirrors the \n branch exactly: inside quotes it is kept as "\n" when a closing quote follows later, else it ends the line, exactly as before. */
      if (inQ) {
        if (closesLater(i + 1)) { cur += "\n"; lineNo++; continue; }
        inQ = false; /* unclosed: the break ends the line, exactly as before */
      }
      endLine(); continue;
    }
    if (ch === "\n") {
      if (inQ) {
        if (closesLater(i + 1)) { cur += "\n"; lineNo++; continue; }
        inQ = false; /* unclosed: the break ends the line, exactly as before */
      }
      endLine(); continue;
    }
    if (ch === '"') {
      if (inQ) {
        if (text[i + 1] === '"') { cur += '""'; i++; continue; }
        inQ = false; cur += ch; fieldStart = false; continue;
      }
      if (fieldStart) { inQ = true; cur += ch; continue; }
      cur += ch; fieldStart = false; continue;
    }
    if (!inQ && (ch === "," || ch === "\t" || ch === ";")) { cur += ch; fieldStart = true; continue; }
    if (!inQ && ch !== " " && ch !== "\r") fieldStart = false;
    cur += ch;
  }
  out.push({ text: cur, line: startLine });
  return out;
}
/* v3.8.108 (S4-L15): the 9th CSV field is the Status column, not a comment.
   Md.'s Gemini files carry header "Status" with "OK" on every row — so a
   recognised status is dropped, never stored: the failed v3.8.108 attempt
   folded it into the comment and every START then paused at Manual Review
   listing all players ("OK" is Gemini's confirmation marker, not a to-do).
   Any OTHER field beyond the 8th is real data, so it is appended to the
   comment (visible in the preview and in Manual Review) instead of being
   silently dropped. Only the 9th field is the Status column — a 10th
   field is data even when it reads OK, and an empty field carries nothing. */
function isStatusValue(v) { return /^(ok)$/i.test(String(v == null ? "" : v).trim()); }
function commentWithExtras(comment, parts) {
  var extras = [], i;
  for (i = 8; i < parts.length; i++) {
    if (i === 8 && isStatusValue(parts[i])) continue;
    if (parts[i] != null && String(parts[i]).trim() !== "") extras.push(parts[i]);
  }
  if (!extras.length) return comment;
  return comment ? comment + ", " + extras.join(", ") : extras.join(", ");
}
/* v3.9.63 (messy-list paste): a number written with a "#" — "Lee #23 L",
   "Lee, #23, L" — is the player's number 23, not part of the name. A "#"
   glued to the front of a number token is stripped wherever a number is
   read (space lines and comma lines); a "#" anywhere else is untouched,
   so a name that carries "#" away from a digit keeps it. A "#1 FAN"-style
   name is the one casualty: "#1" reads as the number 1 — a roster line
   never names a player that way, and a jersey number written "#23" is
   the real-world form. */
function stripHashNum(t) { return String(t == null ? "" : t).replace(/^#(?=[০-৯0-9])/, ""); }
function parsePlayerParts(parts) {
  // Returns a player object, or null when the parts do not parse.
  // Md.'s lists start with an auto serial ("01.Md Rohim mia, 07, XL, half, A+")
  // — the "01." is not part of the name, so it is stripped here. But when a
  // line has NO other number ("10. Name, M, Half"), the leading number IS
  // the player's number, not a serial — so it is kept as a fallback.
  var serialNum = "";
  if (parts.length && parts[0]) {
    parts[0] = stripHashNum(parts[0]); /* v3.9.63: "#01. Name, ..." — the "#" is not part of the serial */
    var sm = parts[0].match(/^(\d+)\.\s*/);
    if (sm) serialNum = sm[1];
    parts[0] = parts[0].replace(/^\d+\.\s*/, "");
  }
  var size, sleeve = "Half", num = "", comment = "", blood = "", sPant = false, trouser = false, name = "";
  function isSize(v) { return SIZES.indexOf(normSize(v)) >= 0; }
  function yes(v) { return /^(y|yes|true|1)$/i.test(String(v || "").trim()); } /* v3.8.42 (L13): "Y"/"YES" (any case) now count as Yes too — Gemini writes ShortPant/Trouser as "Y"; the old /^(yes|true|1)$/ treated them as No. The trim is inside yes() so the check holds whatever the caller passes (CSV fields already arrive trimmed from splitCsvLine). "Yep", "YES!", "0", "No" and "" are still No, exactly as before */
  if (parts.length >= 3 && isSpaceNumToken(stripHashNum(parts[0])) && !isSize(parts[1]) && isSize(parts[2])) {
    /* v3.9.63 (messy-list paste): number-first — "10, SMITH, XXL" is SMITH
       number 10 size XXL, not a player called "10" with number "SMITH".
       The download-order branch below would take name=parts[0] and
       num=parts[1] blindly. Only when parts[1] is not a size and parts[2]
       is one, so "10, XL, Half, 1" (a size in parts[1]) and the serial
       rows ("01. Md Rohim mia, 07, XL, ..." — parts[0] is a name after
       the serial strip above) are untouched. */
    name = parts[1]; num = banglaDigits(stripHashNum(parts[0])); size = normSize(parts[2]);
    /* v3.10.81 (P4-BlankSleeve, section audit): same present-vs-absent rule as the download-order branch (v3.10.14) — a sleeve field that is PRESENT but empty stays blank so the operator picks it himself (flagged by previewRowStatus, refused by validRoster naming the player); a row with NO sleeve field at all still defaults to Half. Before this the branch defaulted every blank to Half, so a blank sleeve was silently picked. */
    sleeve = parts[3] || (parts.length > 3 ? "" : "Half"); blood = normBlood(parts[4] || ""); sPant = yes(parts[5]); trouser = yes(parts[6]); comment = commentWithExtras(parts[7] || "", parts);
  } else if (isSize(parts[2])) {
    // Download order: Name, Num, Size, Sleeve, Blood, S.Pant, Trouser, Comment
    name = parts[0]; num = banglaDigits(stripHashNum(parts[1])); size = normSize(parts[2]); /* v3.9.63: "#23" in the number field is the number 23 */
    /* v3.10.14 (P-B2-3, deep audit 2026-11-27): a sleeve field that is
       PRESENT but empty stays blank (sleeve "") instead of defaulting
       to "Half" — the download writes the sleeve verbatim, so a blank
       row downloads as "Rafi,7,XL,,B+,No,No," and re-importing it must
       not silently pick the sleeve the operator was supposed to pick
       himself. The blank is flagged by previewRowStatus, counted in
       Risk, and refused by validRoster naming the player, exactly like
       a blank from a mixed hyphen list. A row with NO sleeve field at
       all ("Minhaz,10,XL" — 3 fields) still defaults to Half, as
       before (P898b); the number-first and short-order branches below
       are untouched, so messy-list lines keep their Half default too. */
    /* v3.10.144 (eighth re-pass CSV P3-1): blood written in the sleeve
       slot — "Rohim,10,XL,A+,Half" — used to parse as sleeve "A+" with
       no blood, slipping past the duplicate-blood refusal below (which
       only scans the sPant/trouser slots). When the sleeve slot holds a
       blood group: if the blood slot holds a sleeve, swap the two; if
       it holds a second blood group, refuse naming both; otherwise the
       blood moves to its own slot, the sleeve stays blank for the
       operator to pick, and the displaced word is kept as the comment. */
    if (normBlood(parts[3] || "")) {
      var swBlood144 = normBlood(parts[3]);
      var swSleeve144 = parts[4] ? normSleeve(parts[4]) : null;
      var swBlood2144 = parts[4] ? normBlood(parts[4]) : "";
      if (swBlood2144) return { dupBlood: true, first: swBlood144, second: swBlood2144 };
      if (swSleeve144) { parts[3] = parts[4]; parts[4] = swBlood144; }
      else {
        var swWord144 = parts[4] || "";
        parts[4] = swBlood144; parts[3] = "";
        if (swWord144) parts[7] = parts[7] ? swWord144 + ", " + parts[7] : swWord144;
      }
    }
    sleeve = parts[3] || (parts.length > 3 ? "" : "Half"); blood = normBlood(parts[4] || ""); sPant = yes(parts[5]); trouser = yes(parts[6]); comment = commentWithExtras(parts[7] || "", parts); /* v3.8.30 (M7): the download-order branch stored blood raw (".trim().toUpperCase()") while the short-order, bulk and space parsers all used normBlood — "A+ve"/"A POSITIVE" stored as "A+VE"/"A POSITIVE" and the raw string was sent to the host (host-side normalisation was never verified) and written back out by CSV download. A value that is not a real blood group at all stored raw too, counted 0 blood in stats and was logged "Blood NOT included". Unrecognised blood stores as "" (no blood), exactly like the other branches; normBlood itself is unchanged */
    /* v3.10.144 (eighth re-pass CSV P3-2): a non-blood token in the blood
       slot — "Rohim,10,XL,Full,Full" or "Full;urgent" — was silently
       dropped (the blood slot only ever read a blood group, and the
       comment only ever took the comment slot and beyond). The token is
       now kept as the comment, in front of any comment already in the
       comment slot — the same keep-the-word rule the short-order branch
       already uses for its 5th field. A real blood group in the slot is
       untouched. */
    if (parts[4] && !normBlood(parts[4])) {
      comment = parts[4] + (comment ? ", " + comment : "");
      parts[4] = "";
    }
  } else if (isSize(parts[1])) {
    // Short order: Name, Size, Sleeve, Num, Comment — but a 5th field can
    // also be a blood group, and 6th/7th Yes/No are S.Pant/Trouser
    // (v3.8, L10: "SHAKIL, XL, Half, 1, A+, Yes, No, hi" used to parse
    // the blood group as the comment and drop the Yes/No).
    name = parts[0]; size = normSize(parts[1]);
    /* v3.10.81 (P4-BlankSleeve, section audit): same rule as the number-first branch above and the download-order branch (v3.10.14) — a PRESENT but empty sleeve field stays blank; a row with NO sleeve field at all (2 fields) still defaults to Half. */
    sleeve = parts[2] || (parts.length > 2 ? "" : "Half"); num = banglaDigits(stripHashNum(parts[3])); /* v3.9.63: "#23" in the number field is the number 23 */
    if (parts[4] != null && parts[4] !== "") {
      if (normBlood(parts[4])) { blood = normBlood(parts[4]); sPant = yes(parts[5]); trouser = yes(parts[6]); comment = commentWithExtras(parts[7] || "", parts); }
      else comment = parts.slice(4).join(", ");
    }
  } else {
    return null;
  }
  sleeve = normSleeve(sleeve) || sleeve.charAt(0).toUpperCase() + sleeve.slice(1).toLowerCase(); /* v3.8.14 (H6): "hf" -> Half, "f" -> Full, "Full Sleeve" -> Full — the old title-case turned "f" into "F", which is not in SLEEVES, so a Full-intended player got the Half design */
  /* v3.8 (M9): do NOT silently normalise an unknown sleeve to "Half" —
     the risk count "unusual sleeve" could never fire because the parser
     hid the value first. An unknown sleeve is kept as typed (the host
     treats anything that is not Full as a Half sleeve) and flagged. */
  if (!num && serialNum) num = serialNum; // "10. Name, M, Half" — the 10 is the number
  /* v3.8.8: a downloaded bulk row (",,M,Half,,No,No,BULKQTY:20") round-
     trips back into one bulk row instead of failing on the empty name.
     v3.8.91 (S4-M14): the marker is now a PREFIX — the download writes
     "BULKQTY:20, urgent order" when the operator edited the comment, so
     a comment that merely STARTS with BULKQTY:N re-derives the quantity
     and keeps the rest as the comment. An old file with the exact
     "BULKQTY:20" comment still re-imports as 20 (rest empty, so the
     stored comment stays "BULKQTY:20", exactly as before). The quantity
     is only derived for a nameless/numberless row — a named row that
     still carries the marker (the old download wrote it before the name
     was typed) keeps its name and number, and the marker is stripped so
     the comment is just what the operator typed. */
  /* v3.10.141 (seventh re-pass P3-8): a duplicate blood group in a
     named row was silently resolved -- this CSV path kept the FIRST
     (parts[4]), the space parser kept the LAST, bulk refused. A second
     blood group in the structured sPant/trouser slots (parts[5]/
     parts[6]) is a duplicate: the row is refused with an error naming
     both groups, like the bulk path. The comment slot (parts[7]) is
     free text and is not checked. */
  if (blood) {
    for (var di141 = 5; di141 <= 6; di141++) {
      var dg141 = parts[di141] ? normBlood(parts[di141]) : "";
      if (dg141) return { dupBlood: true, first: blood, second: dg141 };
    }
  }
  var bulkMark = bulkPrefixOf(comment);
  if (bulkMark && isSize(size)) {
    if (!name && !num) {
      var bq = bulkMark.qty;
      if (bq >= 1 && bq <= 200) return { name: "", num: "", size: size, sleeve: sleeve, blood: blood, sPant: sPant, trouser: trouser, comment: bulkMark.rest ? bulkMark.rest : comment, bulkQty: bq, disabled: false };
      return null; // v3.8.10 (H2): a BULKQTY over the 200 cap is still refused — the old "!name → null" line below used to catch it
    }
    comment = bulkMark.rest;
  }
  /* v3.8.10 (H2): a row with a size but no name IS a row — video 3's Gemini
     CSV has all 11 names empty, and dropping those rows as "no size found"
     was wrong twice over (the sizes were there; the names were missing).
     The row loads with name "" and the preview flags it "Missing name"
     with a Risk point; START asks before running it (see validRoster). */
  /* v3.8.11 (H3): the name is stored exactly as pasted/typed — the
     preview keeps the original capitalisation ("Suzon sir", "SH. Hasor").
     Only the SHEET uppercases the back name (the host does that at Draw
     time), so a mixed-case name still prints in capitals on the jersey. */
  return { name: name, num: num, size: size, sleeve: sleeve, blood: blood, sPant: sPant, trouser: trouser, comment: comment, disabled: false };
}
/* v3.8.35 (M12): a space-format number can be alphanumeric — "30i", "10A",
   "7B" — not just pure digits. The old pre-size and post-size tests were
   /^[০-৯0-9]+$/, so "Riyad 30i XL Half" pushed "30i" into the name
   ("RIYAD 30I") and left num "" (missing-number risk). A number token
   starts with one or more digits (Bangla or ASCII) and may then have
   letters; it is kept exactly as typed via banglaDigits() (string only —
   no numeric conversion, so leading zeros survive). A token that does
   NOT start with a digit can never match, so a pure name token is never
   swallowed. The CSV parser already kept "30i" (P112), so it is untouched. */
function isSpaceNumToken(t) { return /^[০-৯0-9]+([A-Za-z\u0980-\u09FF]+)?$/.test(t); }
/* v3.9.76 (D9): the size-first gate. A size-first line parses only when
   the number comes before any name word after the size — the D9 shape
   ("M 7 RAFI", "M Half 7 RAFI", "8 YEAR 7 RAFI"): sleeve words/codes
   (one token, or the two-word "Half Sleeve"/"Full Sleeve" form) and blood
   groups are skipped, then the first remaining token must be a number
   token. A name word first ("M RAHIM L Half 1", "XL SHAKIL Half 1") or
   no number at all ("L Full") still returns null, so the S4-L10 guidance
   keeps firing for exactly the ambiguous initial-led lines it was built
   for — the leading letter there may be an initial, not a size, and the
   guidance's dot rewrite is the fix. A size token first ("M L 7 RAFI")
   is a name word for this gate: it fails, same as before. A bulk-unit
   word anywhere after the size ("pcs"/"pc"/"set"/"sets") also fails the
   gate: such a line is a bulk line with an unsupported extra word
   ("M 20 pcs Yes" — the bulk parser already refused it because a bare
   "Yes" cannot tell ShortPant from Trouser, v3.8.32 M9), not a player
   line, and without this the gate would let it parse as a player named
   "pcs Yes". */
/* v3.10.57 (P4-Blood, section audit 2026-11-29): a word-form blood group
   ("A POSITIVE", "B NEGATIVE") is TWO tokens in a space-format or bulk
   line, but every blood take in this section called normBlood on ONE
   token — so the group was never seen: "SHAKIL XL Half 1 A POSITIVE"
   came out blood "" with comment "A POSITIVE", and bulk "M 20 A
   POSITIVE" fell through to the space parser as a player named "A
   POSITIVE". normBlood already understands the joined form ("A
   POSITIVE" → "A+"), so these two helpers check a token AND the pair
   around it. bloodAt finds a group STARTING at i (one token, or the
   two-token pair); bloodEndingAt finds a group ENDING at i. A pair
   only matches when the two tokens together are a real group (letter
   + POSITIVE/NEGATIVE), so a comment word is never swallowed. */
function bloodAt(tokens, i) {
  if (i < 0 || i >= tokens.length) return null;
  var one = normBlood(tokens[i]);
  if (one) return { blood: one, span: 1 };
  if (i + 1 < tokens.length) {
    var two = normBlood(tokens[i] + " " + tokens[i + 1]);
    if (two) return { blood: two, span: 2 };
  }
  return null;
}
function bloodEndingAt(tokens, i) {
  if (i < 0 || i >= tokens.length) return null;
  var one = normBlood(tokens[i]);
  if (one) return { blood: one, start: i };
  if (i - 1 >= 0) {
    var two = normBlood(tokens[i - 1] + " " + tokens[i]);
    if (two) return { blood: two, start: i - 1 };
  }
  return null;
}
function sizeFirstNumFirst(rest) {
  var i = 0;
  while (i < rest.length) {
    var two = (i + 1 < rest.length) ? normSleeve(rest[i] + " " + rest[i + 1]) : null;
    if (two) { i += 2; continue; }
    if (normSleeve(rest[i])) { i++; continue; }
    if (normBlood(rest[i])) { i++; continue; }
    var bp = bloodAt(rest, i); /* v3.10.57 (P4-Blood): a word-form pair ("A POSITIVE") is a blood group too — skip both tokens */
    if (bp) { i += bp.span; continue; }
    return isSpaceNumToken(rest[i]);
  }
  return false;
}
function sizeFirstHasBulkUnit(rest) {
  for (var i = 0; i < rest.length; i++) {
    if (/^(pcs?|sets?)$/i.test(rest[i])) return true;
  }
  return false;
}
function parseSpaceLine(line) {
  // "SHAKIL XL Half 1", "SHAKIL 1 XL Half", "Name 10 M Half A+" — find the
  // size token; a number BEFORE the size is the player's number, the name
  // is everything else before it, the rest follows it.
  // v3.8.8: the customer's lists use "-" as a separator ("Sumon 10 -2XL",
  // "Alamin 10-2XL", "JUNAYED -10- 8 YEAR"), so dashes are treated as
  // spaces before tokenising — "10-2XL" becomes number 10, size 2XL.
  /* v3.8.14 (H6): shield a negative blood group ("B-", "O-", "AB-", "A-")
     from the dash split below — without this the "-" becomes a space and
     the group is lost ("B" is not a group). Only a letter group directly
     before "-" at a word end is shielded, so "10-2XL" / "MARY-JANE" still
     split as before. This is the minimum the specified "Obaidul 05 M B- hf"
     sample needs; hyphenated names (scan M8) are otherwise untouched.
     v3.8.21 (R-M1): the shield also covers a blood group dash-joined to a
     sleeve word/code ("B-Half", "O-Full", "AB-Half", "B-f") — the "-" is
     followed by the sleeve word, not a space, so the old lookahead left it
     unshielded and the group was lost. Only a sleeve word/code after the
     dash is shielded, so any other dash-joined word still splits as before.
     v3.8.31 (M8): a dash between two letters is now kept as part of the
     name ("MARY-JANE", "AL-AMIN") instead of being replaced with a space —
     the letter-letter dash is held aside with a second placeholder
     (\u0002) BEFORE the blanket dash split below, and restored after
     splitting. A dash still separates where the parser relies on it: a
     dash before/after a digit or next to a size token ("10-2XL", "-2XL",
     "-10-", "SUMON-XL") is left for the blanket split, and so is a dash
     next to a sleeve word/code ("MARY-Half", "MARY-F") — those cannot be
     told apart from a separator, so the separator wins there (see
     WORKLOG). Chains work ("MARY-JANE-SMITH") because the right side is
     a lookahead, not consumed. The blood shield above still runs first,
     so "B-Half" is already shielded and never reaches this step. */
  /* v3.9.39 (from Md.'s JerseyAutomator v1.0 parseLine, logic.js): a blood
     group written with a space ("A +", "B -") is joined before tokenising
     — the Automator's /\b(AB|A|B|O)\s+([+\-])(?=\s|$)/ rule, verbatim.
     Without it the "+" became its own token, normBlood saw neither "A"
     nor "+" as a group, and the blood was lost into the comment
     ("SHAKIL XL Half A + 1" came out blood "" with comment "A +"; "B -"
     lost the "-" to the dash split and left comment "B"). The join runs
     BEFORE the dash shield below, so "B -" joins to "B-" and is then
     shielded exactly like a glued "B-". A "+" in a name is essentially
     never a name character in a jersey list, and the Automator joins the
     whole line the same way. */
  line = line.replace(/\b(AB|A|B|O)\s+([+\-])(?=\s|$)/gi, "$1$2");
  /* v3.9.63 (messy-list paste): "#" before a number — "Lee #23 L" — is the
     number 23, not part of the name. Stripped here, before tokenising, so
     the pre-size number, the post-size number and the buried-number scan
     below all see "23". A "#" away from a digit is untouched. */
  line = line.replace(/#(?=[০-৯0-9])/g, "");
  var tokens = line.replace(/\b(AB|A|B|O)-(?=[\s,]|$|half\b|full\b|hf\b|f\b|h\b)/gi, "$1\u0001").replace(/([A-Za-z\u0980-\u09FF]+)-(?=([A-Za-z\u0980-\u09FF]+))/g, function (m, left, right) { if (SIZES.indexOf(normSize(left)) >= 0 || SIZES.indexOf(normSize(right)) >= 0 || normSleeve(left) || normSleeve(right)) return left + " "; return left + "\u0002"; }).replace(/-/g, " ").trim().split(/\s+/).map(function (t) { return t.replace(/\u0001/g, "-").replace(/\u0002/g, "-"); });
  /* v3.8.76 (S4-H5): a size word inside a name hijacked the size — the
     first size token won, so "SHAKIL M RAHIM XL Half 1" came out size M
     with the real size demoted to the comment and the number lost. A bare
     single-letter size (S/M/L) is also a person's initial, so when a
     longer size token exists anywhere in the line it wins: the LAST
     multi-character size token is the size, and the name is everything
     before it. When every size token is a bare single letter there is no
     longer token to prefer, so the first still wins, exactly as before. */
  var sizeIdx = -1, ageSize = null, sizeHits = [];
  for (var i = 0; i < tokens.length; i++) {
    if (SIZES.indexOf(normSize(tokens[i])) >= 0) sizeHits.push(i);
  }
  for (var k = sizeHits.length - 1; k >= 0; k--) {
    if (normSize(tokens[sizeHits[k]]).length > 1) { sizeIdx = sizeHits[k]; break; }
  }
  if (sizeIdx < 0 && sizeHits.length) sizeIdx = sizeHits[0];
  if (sizeIdx < 0) {
    // An age as the size: "8 YEAR" -> size 8Y (counts as an Age Size).
    for (var j = 0; j < tokens.length - 1; j++) {
      if (/^\d{1,2}$/.test(tokens[j]) && /^YEARS?$/i.test(tokens[j + 1])) { sizeIdx = j; ageSize = tokens[j] + "Y"; break; }
    }
  }
  /* v3.9.76 (D9): a size-first line parses when the number comes before
     any name word after the size (see sizeFirstNumFirst above) — "M 7
     RAFI" is a player, not an error. Before this the guard was
     `sizeIdx < 1`, so every size-first line returned null. */
  if (sizeIdx < 0) return null;
  if (sizeIdx === 0 && (!sizeFirstNumFirst(ageSize ? tokens.slice(sizeIdx + 2) : tokens.slice(sizeIdx + 1)) || sizeFirstHasBulkUnit(ageSize ? tokens.slice(sizeIdx + 2) : tokens.slice(sizeIdx + 1)))) return null;
  var preNum = "", kept = [];
  /* v3.10.141 (seventh re-pass P3-7): a decimal token where the number
     belongs ("Rohim 20.5 XL Half") was silently swallowed into the name
     -- the line printed with num "" and no error. A jersey number is a
     whole number, like the v140 decimal bulk quantity: refuse plainly,
     naming the number, instead of printing a nameless number. */
  for (var pi141 = 0; pi141 < sizeIdx; pi141++) if (/^[০-৯0-9]+\.[০-৯0-9]+$/.test(tokens[pi141])) return { decimalNum: true, token: tokens[pi141] };
  tokens.slice(0, sizeIdx).forEach(function (t) {
    if (isSpaceNumToken(t)) { if (!preNum) preNum = banglaDigits(t); } // v3.8.35 (M12): "30i"/"10A"/"7B" are numbers, not name words
    else kept.push(t);
  });
  var name = kept.join(" ");
  if (!preNum) {
    var serialM = name.match(/^(\d+)\.\s*/);
    if (serialM) preNum = serialM[1];
  }
  name = name.replace(/^\d+\.\s*/, "");
  var rest = ageSize ? tokens.slice(sizeIdx + 2) : tokens.slice(sizeIdx + 1); // skip the YEAR token for an age size
  var sleeve = "Half", num = "", comment = "", blood = "", sleeveSet = false;
  var dupBlood141 = null;
  /* v3.10.141 (seventh re-pass P3-8): a second blood group used to
     overwrite the first silently -- the space parser kept the LAST,
     the CSV path kept the FIRST, bulk refused. noteBlood141 records
     the first duplicate instead of overwriting; the row is refused at
     the end with an error naming both groups, like the bulk path. A
     second take of the SAME group is a duplicate too -- the bulk path
     refuses any second blood token, and no single blood group ever
     needs two takes (the takes look at different tokens). */
  function noteBlood141(g) { if (!g) return; if (blood) { if (!dupBlood141) dupBlood141 = { first: blood, second: g }; } else blood = g; }
  /* v3.8.17 (R-H1/R-H2): a sleeve word/code is taken ONLY while no sleeve
     has been set yet — the v3.8.14 trailing pop overwrote an already-set
     sleeve and ate comment words ("SHAKIL XL Half 1 pant full" came out
     Full with comment "pant"). Both helpers also recognise the two-word
     "Half Sleeve" / "Full Sleeve" form BEFORE single tokens, so
     "SHAKIL XL Half Sleeve 1" keeps its number instead of losing it into
     the comment. A sleeve word left over once the sleeve is known stays
     in the comment. */
  function takeSleeveAtStart() {
    if (sleeveSet || !rest.length) return;
    var two = rest.length >= 2 ? normSleeve(rest[0] + " " + rest[1]) : null;
    if (two) { sleeve = two; sleeveSet = true; rest.shift(); rest.shift(); return; }
    var one = normSleeve(rest[0]);
    if (one) { sleeve = one; sleeveSet = true; rest.shift(); }
  }
  function takeSleeveAtEnd() {
    if (sleeveSet || !rest.length) return;
    var two = rest.length >= 2 ? normSleeve(rest[rest.length - 2] + " " + rest[rest.length - 1]) : null;
    if (two) { sleeve = two; sleeveSet = true; rest.pop(); rest.pop(); return; }
    var one = normSleeve(rest[rest.length - 1]);
    if (one) { sleeve = one; sleeveSet = true; rest.pop(); }
  }
  /* v3.8.21 (R-M1): a dash-joined blood+sleeve token ("B-Half") survived
     the dash split above as one token — split it back into its blood and
     sleeve parts, so the sleeve and number steps below can see them. Only
     a sleeve word/code after the dash is split ("B-Half", "O-Full",
     "AB-Half"); any other dash-joined word stays whole, as before. */
  var splitRest = [];
  rest.forEach(function (t) {
    var bm = /^(AB|A|B|O)-(.+)$/i.exec(t);
    if (bm && normSleeve(bm[2])) splitRest.push(bm[1].toUpperCase() + "-", bm[2]);
    else splitRest.push(t);
  });
  rest = splitRest;
  /* v3.8.21 (R-M1): the blood group can also sit BEFORE the sleeve and the
     number ("SHAKIL XL B-Half 1", "SHAKIL XL B- Half 1") — the pops below
     only look at the END of the line, so a leading blood group was lost
     into the comment with the number. Take it while it is the first token
     left; a blood group later in the line is still taken by the trailing
     pops, and a comment word is never a valid blood group. */
  if (rest.length && normBlood(rest[0])) { blood = normBlood(rest.shift()); }
  takeSleeveAtStart(); /* v3.8.14 (H6): hf/f codes, not just Half/Full words — "SHAKIL XL f 1" used to drop "f 1" into the comment and lose the number */
  /* v3.8.68 (S3-M3): the blood group can also sit AFTER the sleeve and
     BEFORE the number ("SHAKIL XL Half B- 1") — the leading take above
     only sees rest[0] before the sleeve, and the number step below only
     checks rest[0], so both were lost into the comment. Take it here,
     while the sleeve is already set and no blood has been taken yet; a
     comment word is never a valid blood group, and when blood was already
     taken (leading position) this is skipped, so nothing already working
     changes. */
  if (!blood && rest.length && normBlood(rest[0])) { blood = normBlood(rest.shift()); }
  /* v3.10.141 (seventh re-pass P3-7): the same decimal refusal at the
     post-size number position ("Rohim XL 20.5 Half") -- the number
     belongs here too. */
  if (rest.length && /^[০-৯0-9]+\.[০-৯0-9]+$/.test(rest[0])) return { decimalNum: true, token: rest[0] };
  if (rest.length && isSpaceNumToken(rest[0])) { num = banglaDigits(rest.shift()); } // v3.8.35 (M12): post-size number too — "SHAKIL XL 30i Half"
  // The sleeve can also come after the number: "SHAKIL XL 1 Full" (m7).
  takeSleeveAtStart();
  /* v3.8.76 (S4-H5): the sleeve+number can sit buried after name words
     that follow the size — "SHAKIL XL RAHIM M Half 1" left "RAHIM M Half 1"
     as the comment and lost the number, because the sleeve steps above only
     look at the start/end of the remainder. When no sleeve has been set
     yet, take a sleeve token that is immediately followed by a number token
     ("Half 1", "Full Sleeve 1") wherever it sits in the remainder, and take
     that number too when no number is set yet (a number already taken
     earlier stays, and the extra number token stays in the comment, exactly
     as "SHAKIL XL 10 Half 1" does today). The number right after the sleeve
     is required, so a lone "half"/"full" comment word is never swallowed,
     and the sleeve is never re-set here. */
  if (!sleeveSet) {
    for (var mi = 0; mi < rest.length; mi++) {
      var mSleeve = null, mSpan = 0;
      if (mi + 1 < rest.length) {
        var mTwo = normSleeve(rest[mi] + " " + rest[mi + 1]);
        if (mTwo) { mSleeve = mTwo; mSpan = 2; }
      }
      if (!mSleeve) {
        var mOne = normSleeve(rest[mi]);
        if (mOne) { mSleeve = mOne; mSpan = 1; }
      }
      if (!mSleeve) continue;
      var mNumIdx = mi + mSpan;
      if (mNumIdx < rest.length && isSpaceNumToken(rest[mNumIdx])) {
        sleeve = mSleeve; sleeveSet = true;
        var takeNum = !num;
        if (takeNum) num = banglaDigits(rest[mNumIdx]);
        rest.splice(mi, mSpan + (takeNum ? 1 : 0));
        break;
      }
    }
  }
  // A trailing blood group: "SHAKIL XL Half 1 A+"
  if (rest.length && normBlood(rest[rest.length - 1])) { noteBlood141(normBlood(rest.pop())); }
  /* v3.8.14 (H6): the sleeve code can also come AFTER the blood group —
     "Zakaria 07 XL A+ hf", "Obaidul 05 M B- hf" — so check the last token
     too, after the blood pop. A lone "f" here cannot swallow a blood
     token: the blood pop above already ran, and a blood group never
     matches normSleeve, so a trailing "A+"/"B-" is left alone. */
  takeSleeveAtEnd();
  // The blood group can also sit behind that trailing sleeve code.
  if (rest.length && normBlood(rest[rest.length - 1])) { noteBlood141(normBlood(rest.pop())); }
  /* v3.8.68 (S3-M3): the blood group can also sit behind a trailing sleeve
     word/code when the sleeve is ALREADY set ("SHAKIL XL Half 1 A+ f",
     "SHAKIL XL Half 1 A+ Full") — takeSleeveAtEnd above is a no-op then
     (the v3.8.17 R-H1/R-H2 guard, which stays: the sleeve itself is never
     re-set here), so the sleeve token was never popped and the blood pop
     behind it never saw the group. Peek past a trailing sleeve word/code
     (one token, or the two-word "Half Sleeve"/"Full Sleeve" form) and take
     the blood behind it, dropping the redundant sleeve word from the
     comment — a blood group is never demoted to a comment, because a
     comment does not print on the jersey. Only when blood is actually
     there: a trailing sleeve word with no blood behind it ("SHAKIL XL
     Half 1 pant full") stays in the comment, exactly as v3.8.17 requires.
     The trailing pop after the peek keeps the existing "earlier blood
     wins" behaviour for a doubled blood group, as the pops above do. */
  if (sleeveSet && rest.length >= 2) {
    var tailTwo = normSleeve(rest[rest.length - 2] + " " + rest[rest.length - 1]);
    var tailSpan = tailTwo ? 2 : (normSleeve(rest[rest.length - 1]) ? 1 : 0);
    /* v3.10.57 (P4-Blood): the blood behind the trailing sleeve word
       can be a word-form pair too ("SHAKIL XL Half 1 A POSITIVE f") —
       bloodEndingAt finds a group ENDING at the token before the sleeve
       span (one token, or the two-token pair), and the trailing pop
       after the splice uses the same check, so a doubled group still
       resolves earlier-wins exactly as the single-token pops did. */
    var bk = rest.length - 1 - tailSpan;
    var bb2 = tailSpan ? bloodEndingAt(rest, bk) : null;
    if (tailSpan && rest.length > tailSpan && bb2) {
      noteBlood141(bb2.blood);
      rest.splice(bb2.start, (bk - bb2.start) + 1 + tailSpan);
      if (rest.length) { var bb3 = bloodEndingAt(rest, rest.length - 1); if (bb3) { noteBlood141(bb3.blood); rest.splice(bb3.start, rest.length - bb3.start); } }
    }
  }
  /* v3.8.89 (S4-M12): a blood group followed by any trailing comment word
     was lost into the comment ("SHAKIL XL Half 1 A+ urgent" came out
     blood "" with comment "A+ urgent"; same for "SHAKIL XL 1 A+ urgent"
     and "SHAKIL XL Half 1 A+ please hurry"). The pops above only look at
     the END of the remainder and the v3.8.68 peek only looks past a
     trailing sleeve word, so a blood token with a comment word after it
     was never seen — and blood is optional, so no risk fired and the
     preview said "OK", leaving the operator with zero signal that the
     blood group would not print. Scan the remainder for a blood-group
     token anywhere and take the first one, leaving the rest as comment —
     the same "blood is never demoted to a comment" rule v3.8.68 states.
     Placement is deliberate: the scan runs AFTER the trailing pops and
     the v3.8.68 peek, not before them — running it first would swallow
     the trailing sleeve word the peek is specified to drop ("SHAKIL XL
     Half 1 A+ f" would come out comment "f" instead of ""), and it
     would let the peek overwrite the first blood with a doubled second
     one ("B+ A+ f" would come out blood A+ instead of B+ — pre-fix the
     peek takes A+ and its own trailing pop then takes B+, so the outcome
     is blood B+, comment ""). Only when no blood has
     been taken yet, so the earlier takes (leading, after-sleeve, trailing
     pops, peek) keep their precedence and a doubled group stays exactly
     as the pops leave it. A comment word is never a valid blood group
     (normBlood only matches A/B/AB/O with +/-), so no comment word is
     swallowed. S4-L11 ("A POSITIVE" with a space) and S4-L16
     (non-adjacent number) share this function but are NOT fixed here —
     they are later versions. */
  /* v3.10.57 (P4-Blood): this scan only asked normBlood about ONE
     token, so a word-form group ("A POSITIVE") was never seen and fell
     into the comment. bloodAt checks the pair too — the first token or
     pair wins, exactly like the single-token scan before it. */
  if (!blood) {
    for (var bi = 0; bi < rest.length; bi++) {
      var bb = bloodAt(rest, bi);
      if (bb) { blood = bb.blood; rest.splice(bi, bb.span); break; }
    }
  }
  /* v3.9.23 (S4-L16): a number that is not adjacent to the size/sleeve
     was lost into the comment ("SHAKIL XL Half A+ urgent 1" came out
     num "" with comment "urgent 1"; same for "SHAKIL XL Half urgent 1").
     The number step above only checks rest[0], and the buried
     sleeve+number scan only runs while no sleeve is set — so a number
     after comment words was never seen. When no number has been taken
     yet, scan the remainder for the first number token and take it,
     leaving the rest as the comment — the same "first token wins"
     shape as the blood scan above. A number already taken (adjacent,
     pre-size, or by the buried sleeve scan) is untouched, and a line
     with no number token at all still raises its Risk exactly as
     before. */
  if (!num) {
    for (var ni = 0; ni < rest.length; ni++) {
      if (isSpaceNumToken(rest[ni])) { num = banglaDigits(rest[ni]); rest.splice(ni, 1); break; }
    }
  }
  /* v3.8.14 (H6): "no blood" is a blood-field value, not a comment —
     "Zohorul 10 XXL no blood f" means no blood group, sleeve Full.
     v3.8.21 (R-M5): only when it is the WHOLE remainder — the old pop ran
     whenever the line ENDED in "no blood", so "SHAKIL XL Half 1 print no
     blood" lost the words "no blood" from the comment (comment came out
     "print"). A trailing "no blood" after other comment words stays in the
     comment; the blood field is empty either way, so the run is unchanged. */
  if (rest.length === 2 && /^no$/i.test(rest[0]) && /^blood$/i.test(rest[1])) { rest.pop(); rest.pop(); }
  /* v3.9.76 (D8): a name written after the size/number was demoted to the
     comment — "7 M RAFI KHAN" came out name "" with comment "RAFI KHAN",
     a blank name printed on the jersey. The sleeve, blood and number
     takes above have already run, so whatever is left in the remainder
     is neither sleeve nor blood nor number: when no name was found
     before the size, those leftover words ARE the name. Only when the
     name is empty — a name found before the size ("SHAKIL XL RAHIM M
     Half 1", comment "RAHIM M; "SHAKIL XL Half 1 pant full", comment
     "pant") is untouched, so the comment keeps its existing meaning
     there. Runs after the "no blood" pop above, so a whole "no blood"
     remainder never becomes a name. A trailing "no blood" pair after name
     words is dropped first, for the same reason ("M 7 RAFI no blood" is
     name RAFI with no blood group, not a player called "RAFI no blood"):
     "no blood" is a blood-field value, never part of a name (v3.8.14 H6),
     and the pop above only fires when the WHOLE remainder is the pair. */
  if (!name && rest.length >= 2 && /^no$/i.test(rest[rest.length - 2]) && /^blood$/i.test(rest[rest.length - 1])) { rest.pop(); rest.pop(); }
  if (!name && rest.length) { name = rest.join(" "); rest = []; }
  comment = rest.join(" ");
  if (!num && preNum) num = preNum; // "Name 10 M Half A+" — the 10 is the number
  sleeve = sleeve.charAt(0).toUpperCase() + sleeve.slice(1).toLowerCase();
  /* v3.8 (M9): an unknown sleeve word is kept as typed (see
     parsePlayerParts) so the risk count can flag it. */
  /* v3.8.11 (H3): the name keeps its original capitalisation here too —
     see parsePlayerParts. Only the sheet uppercases it. */
  /* v3.10.141 (seventh re-pass P3-8): a row carrying two blood groups
     is refused here -- the marker reaches parseRosterText's central
     check, which errors naming both groups. */
  if (dupBlood141) return { dupBlood: true, first: dupBlood141.first, second: dupBlood141.second };
  return { name: name, num: num, size: normSize(ageSize || tokens[sizeIdx]), sleeve: sleeve, blood: blood, sPant: false, trouser: false, comment: comment, disabled: false };
}
function parserSignature(text) {
  /* v3.10.22 (L18): the first LOGICAL line, not the first physical one —
     a quoted newline in the first row used to sign the fragment ("Rafi)
     instead of the row, so the saved recipe keyed the wrong format. */
  var first = (splitLogicalLines(text).filter(function (e) { return e.text.trim(); })[0] || { text: "" }).text;
  var sep = first.indexOf("\t") >= 0 ? "tab" : (first.indexOf(";") >= 0 ? "semi" : (first.indexOf(",") >= 0 ? "comma" : "space"));
  var cols = sep === "space" ? first.trim().split(/\s+/).length : splitCsvLine(first).length;
  return sep + "|" + cols + "|" + (/name/i.test(first) ? "header" : "noheader");
}
function loadRecipes() { var v = loadStored("m1jersey_parser_recipes", {}); return (v && typeof v === "object" && !Array.isArray(v)) ? v : {}; } /* v3.8.5 (P-M9): wrong-type guard */
function saveRecipe(sig, mapping) {
  var rec = loadRecipes();
  rec[sig] = { mapping: mapping, uses: (rec[sig] ? rec[sig].uses + 1 : 1), lastUsed: new Date().toISOString().slice(0, 10) };
  store("m1jersey_parser_recipes", rec);
}
/* v3.8.102 (S4-L9): delete ONE saved parser recipe, with feedback. The
   scan's proof: the recipe store has lookup (loadRecipes()[sig]),
   save (saveRecipe) and a "Parser rules" list modal, but the modal's
   only action is "Forget all rules" — a recipe that mis-parses (e.g. a
   "space" recipe saved for a CSV list) could only be fixed by
   forgetting EVERY saved format. deleteRecipe removes just that key
   and returns true; deleting a key that was never saved is a no-op
   that returns false and changes nothing. Both paths give visible
   feedback (status line + run log), never silent. S4-M13's recipe
   fallback is untouched — this only removes a stored rule, it never
   changes how a remaining rule is applied. */
function deleteRecipe(sig) {
  var rec = loadRecipes();
  if (!Object.prototype.hasOwnProperty.call(rec, sig)) {
    setStatus("No parser rule '" + sig + "' to delete — nothing changed.", 0);
    log("Parser rule delete: no rule '" + sig + "' — nothing changed.");
    return false;
  }
  delete rec[sig];
  store("m1jersey_parser_recipes", rec);
  setStatus("Deleted parser rule '" + sig + "'.", 0);
  log("Parser rule deleted: '" + sig + "'.");
  return true;
}
/* v3.8.102 (S4-L9): the Parser rules modal, now with a Delete button
   per rule. After a delete the modal re-opens on the remaining rules
   with the deletion named at the top, so the operator sees both the
   feedback and what is left — "Forget all rules" is unchanged. */
function showParserRules(feedback) {
  var rec = loadRecipes(), keys = Object.keys(rec);
  var html = (feedback ? "<p><b>" + escapeHtml(feedback) + "</b></p>" : "") + (keys.length
    ? "<p>Saved list formats (remembered on this computer only):</p><ul>" + keys.map(function (k) {
        return "<li>" + escapeHtml(k) + " — used " + rec[k].uses + " time(s), last " + escapeHtml(rec[k].lastUsed) +
          ' <button type="button" data-delete-recipe="' + escapeHtml(k) + '">Delete</button></li>';
      }).join("") + "</ul>"
    : "<p>No list formats saved yet. Import a list once and its format is remembered, so the next list in the same format parses itself.</p>");
  openModal("Parser rules", html, [
    { label: "Forget all rules", onClick: function () { store("m1jersey_parser_recipes", {}); closeModal(); } }
  ]);
  Array.prototype.forEach.call(el("modalBody").querySelectorAll("[data-delete-recipe]"), function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-delete-recipe");
      var ok = deleteRecipe(k);
      showParserRules(ok ? "Deleted parser rule '" + k + "'." : "No parser rule '" + k + "' to delete — nothing changed.");
    });
  });
}
function parseBulkLine(line) {
  // v3.8.32 (M9): bulk lines accept the plausible variants the old single
  // regex rejected — "M 20 sets" (plural), "M 20 pc" (singular), "M 20 pcs
  // Half" (unit before the sleeve), "M 20 A+ Half" (blood before the
  // sleeve), "M,20,pcs" (commas), "M ২০ pcs" (Bangla digits — converted
  // with the existing banglaDigits helper, \d is ASCII-only), "M 10000"
  // (5 digits — the count is returned and the caller applies the 200 cap,
  // so it errors "bulk line capped at 200 per line" instead of falling
  // through to the "no size found" error). Returns { size, count, sleeve,
  // blood } or null when the line is not a bulk line at all. The 200/line
  // cap is applied by the caller, never here, so an over-cap count still
  // reaches the cap error. Token-based, not one regex: after SIZE COUNT
  // the sleeve, blood group and unit may come in ANY order, each at most
  // once. A token that is none of the three — a pants flag like "Yes", an
  // unknown word, a second unit/sleeve/blood — makes the whole line NOT
  // bulk, so it falls through to the CSV/space parsers exactly as before:
  // "M 20 pcs Yes" stays unsupported because a bare "Yes" cannot tell
  // ShortPant from Trouser (see WORKLOG), and no guess is made. Commas
  // route cleanly: this check runs BEFORE the CSV/space routing, and no
  // valid CSV player row matches SIZE + COUNT + bulk tokens (a CSV row
  // needs the size in parts[1]/parts[2], never first with a bare count
  // second), so a comma bulk line can never steal a real player row. A
  // count glued to its unit ("M 20pcs", accepted since v3.8.8) still
  // works — the glued suffix becomes a token of its own. Sleeve codes
  // hf/f/h map through normSleeve (v3.8.21 R-M6: title-case turned "hf"
  // into "Hf" and "f" into "F", neither a sleeve).
  // v3.9.24 (S4-L19): a trailing comma killed a bulk line ("M 20 pcs,"
  // -> 0 rows) — the split leaves a trailing empty token and the token
  // loop returns null on it. Strip trailing commas after the trim, so a
  // trailing comma behaves like trailing space (which already parses).
  // (A trailing comma after a single sleeve word already parsed — the
  // two-word sleeve check swallowed the trailing empty token as its
  // second word — and still does; a trailing comma after blood or a
  // two-word sleeve errored before and parses now.)
  /* v3.9.39 (JerseyAutomator "A +" join, logic.js — the same rule as
     parseSpaceLine): "M 20 A + Half" joins to "M 20 A+ Half" before
     tokenising, so a spaced blood group parses in a bulk line too. */
  /* v3.10.135 (fifth re-pass P3-5): a semicolon after a sleeve or blood
     word ("Full; urgent", "A+; urgent") was not a token separator, so
     the word fell into the comment and the sleeve/blood was lost — the
     named-row path treats ";" as a space, but the bulk path split on
     whitespace and commas only. Semicolons now split tokens too (and a
     trailing run of commas/semicolons is stripped, as a trailing comma
     already was), and the blood-group join allows a ";" or "," after
     the sign, so "A +;" joins like "A +" does.
     v3.10.141 (seventh re-pass P3-6): a leading run of separators
     (";;;M 20 pcs Full") killed the line with a false "no size found"
     -- the size search starts after the leading run now, exactly as it
     already skipped a trailing run. */
  var toks = banglaDigits(line.trim().replace(/^[,;]+/, "").replace(/[,;]+$/, "").replace(/\b(AB|A|B|O)\s+([+\-])(?=[\s;,]|$)/gi, "$1$2")).split(/[\s,;]+/);
  if (toks.length < 2 || SIZES.indexOf(normSize(toks[0])) < 0) return null;
  var cm = /^([0-9]+)(.*)$/.exec(toks[1]);
  if (!cm) return null;
  /* v3.10.140 (seventh re-pass P3-5): a decimal quantity ("20.5")
     matched the integer part and the ".5" fell into the comment, so
     the line silently printed 20 with no error — unlike the 0 and
     >200 cases, which both refuse loudly. A count token that is not
     a whole number is a refusal, not a truncation: the caller turns
     this marker into one error naming the line, like the cap error. */
  if (/^\.\d/.test(cm[2])) return { decimalQty: true, token: toks[1] };
  var count = parseInt(cm[1], 10);
  var rest = toks.slice(2);
  if (cm[2]) rest.unshift(cm[2]);
  var sleeve = "", blood = "", unit = false, commentWords132 = [];
  for (var i = 0; i < rest.length; i++) {
    var t = rest[i];
    var two = (i + 1 < rest.length) ? normSleeve(t + " " + rest[i + 1]) : null; // "Half Sleeve" / "Full Sleeve"
    if (two) { if (sleeve) return null; sleeve = two; i++; continue; }
    if (/^(pcs?|sets?)$/i.test(t)) { if (unit) return null; unit = true; continue; }
    var sv = normSleeve(t);
    if (sv) { if (sleeve) return null; sleeve = sv; continue; }
    var bl = normBlood(t);
    if (bl) { if (blood) return null; blood = bl; continue; }
    var bp = bloodAt(rest, i); /* v3.10.57 (P4-Blood): a word-form group ("A POSITIVE") is two tokens — the single-token check above never sees it, so the line fell through to the space parser as a player named "A POSITIVE" */
    if (bp) { if (blood) return null; blood = bp.blood; i += bp.span - 1; continue; }
    /* v3.10.132 (fourth re-pass P3-11): an unrecognised token used to
       make the whole line not-bulk, so a trailing comment ("urgent
       order") fell through to the space parser, which blamed a missing
       player number. Trailing words are now kept as the row comment
       while recognised tokens still take effect. */
    commentWords132.push(t);
  }
  /* v3.10.132 (fourth re-pass P3-11): a comment of exactly one
     pants-flag word is still not a bulk line — a bare Yes cannot tell
     ShortPant from Trouser (v3.8.32 M9) — so "M 20 pcs Yes" still
     returns null and keeps its has-a-size error. */
  if (commentWords132.length === 1 && /^(y|yes|true|1|n|no|false|0)$/i.test(commentWords132[0])) return null;
  return { size: normSize(toks[0]), count: count, sleeve: sleeve || "Half", blood: blood, comment: commentWords132.join(" ") };
}
/* v3.8.103 (S4-L10): a name starting with a bare size word failed with
   misleading guidance. The scan's proof: "M RAHIM XL Half 1" and
   "L RAHIM XL Half 1" errored "has a size but no player name/number …
   put the number before the size, e.g. '99 L Full'" — but the line HAS
   a name and a number. The v3.8.76 (S4-H5) fix already parses those two
   (the later multi-character size token wins, so the leading letter
   stays part of the name); what is left is the shape where EVERY size
   token is a bare single letter — "M RAHIM L Half 1", "S RAHIM M Half 1",
   "M RAHIM Half 1" — where the first size token still wins at index 0
   (parseSpaceLine returned null on sizeIdx < 1; since v3.9.76 (D9) a
   size-first line parses only when the number comes before any name word
   after the size, so these shapes — name word first, or no number — still
   fail) and the old guidance fires. The old advice does not even fix the line: "M RAHIM 1 L Half"
   fails the same way, because the leading M is still the first size
   token. The real cause is the leading initial: a bare S/M/L at the
   start of a space-format line is read as the size, so the parser finds
   no name before it. This helper detects exactly that shape — first
   token a bare single-letter size, and a name-like word after it
   (before the first number token) — and returns a reason that names the
   cause and gives a rewrite that parses (verified: "M. RAHIM L Half 1"
   parses as name "M. RAHIM", size L; the comma form parses too). A
   genuine size-first line ("L Full", "M Half 1", "L Full 1") has no
   name-like word after the size, so it keeps the old guidance; a bulk
   line with a trailing comma ("M 20 pcs,") used to keep the old guidance
   too (its cause was the comma, S4-L19, not the leading letter) — since
   v3.9.24 the trailing comma is tolerated in parseBulkLine, so such a
   line parses as bulk and never reaches this guidance. The two-word sleeve form is
   checked before the single token, so "M Half Sleeve 1" is not mistaken
   for a name ("Sleeve" alone is not a sleeve word). Guidance only —
   S4-H5's size-token parsing is untouched, and no line parses any
   differently; S4-L9's recipes, S4-L11/L12 and every other finding are
   untouched. Returns "" when the shape does not apply. */
function leadingSizeWordReason(line) {
  if (line.indexOf(",") >= 0 || line.indexOf("\t") >= 0 || line.indexOf(";") >= 0) return "";
  var tokens = line.trim().split(/\s+/);
  if (tokens.length < 2) return "";
  var first = normSize(tokens[0]);
  if (first.length !== 1 || SIZES.indexOf(first) < 0) return "";
  for (var i = 1; i < tokens.length; i++) {
    var t = tokens[i];
    if (isSpaceNumToken(t)) break;
    if (SIZES.indexOf(normSize(t)) >= 0) continue;
    if (i + 1 < tokens.length && normSleeve(t + " " + tokens[i + 1])) { i++; continue; }
    if (normSleeve(t)) continue;
    if (normBlood(t)) continue;
    var dotted = tokens[0] + ". " + tokens.slice(1).join(" ");
    return "the name starts with a bare size word ('" + tokens[0] + "') that the parser reads as the size, so it finds no name before it — write the initial with a dot, e.g. '" + dotted + "', or use commas (name, number, size, sleeve)";
  }
  return "";
}
/* v3.10.5 (CSV hyphen format + sleeve auto-detect): the hyphen line
   parser. A hyphen line is Name-Number-Size-F/H-Blood, e.g.
   "Minhaz-10-XL-H-B+" — the sleeve (H/Hf/Half, F/Full) and the blood
   group are both OPTIONAL, and names may contain spaces ("Abdul
   kader", "Rohim mia"). It parses from the RIGHT, never a naive
   split: blood groups ending in "-" (B-, O-, A-, AB-) contain the
   separator hyphen, so "Rohim mia-04-xl-F-A-" must read blood A-,
   not blood "A" plus a stray empty token. The steps, right to left:
   blood (last token, only when it matches a blood group), sleeve
   (the token before it, only when it normalises to Half/Full),
   size (the token before that), number (the token before that), and
   the REST is the name — spaces inside it are fine. A name that
   itself contains a hyphen is an edge the right-to-left parse
   handles when the tail still reads as number-size: "MARY-JANE-10-XL"
   reads name "MARY-JANE" (the first hyphen is inside the name, the
   rest is the tail). When the tail does NOT read cleanly the line
   returns null and the caller falls through to the space parser,
   which errors plainly rather than misreading it. Returns null when
   the line is not a hyphen line at all (no hyphen, or a hyphenated
   word with no number-size tail). The returned row carries
   sleeveTyped: true when a sleeve token was present; when the sleeve
   was left out the row carries sleeve "" and sleeveTyped: false, so
   the auto-detect pass below can tell a typed sleeve from a missing
   one — the space parser cannot supply that marker (it defaults a
   missing sleeve to Half with no trace), which is why this parser
   exists instead of reusing it. */
function parseHyphenLine(line) {
  if (line.indexOf("-") < 0) return null;
  var tail = line.trim();
  var blood = "";
  /* Blood last, two shapes: "…-B+" (the blood token is whole, after
     the last hyphen) and "…-A-" (the line ENDS with a hyphen — the
     blood group's own minus sign is the last character, so the blood
     token is the token BEFORE that final hyphen, plus "-"). A naive
     split would read "A-" as "A" plus a stray empty token. */
  var cut = tail.lastIndexOf("-");
  if (cut === tail.length - 1) {
    var before = tail.slice(0, cut);
    var cut2 = before.lastIndexOf("-");
    var tok = cut2 >= 0 ? before.slice(cut2 + 1) : before;
    if (normBlood(tok + "-")) { blood = normBlood(tok + "-"); tail = cut2 >= 0 ? before.slice(0, cut2) : ""; }
  } else {
    var last = tail.slice(cut + 1);
    if (normBlood(last)) { blood = normBlood(last); tail = tail.slice(0, cut); }
  }
  // Sleeve next: H/Hf/Half, F/Full (case-insensitive, normSleeve).
  var sleeve = "", sleeveTyped = false;
  cut = tail.lastIndexOf("-");
  if (cut >= 0) {
    var sl = normSleeve(tail.slice(cut + 1));
    if (sl) { sleeve = sl; sleeveTyped = true; tail = tail.slice(0, cut); }
  }
  // Size next, then number, then the rest is the name.
  cut = tail.lastIndexOf("-");
  if (cut < 0) return null;
  var size = normSize(tail.slice(cut + 1));
  if (SIZES.indexOf(size) < 0) return null;
  tail = tail.slice(0, cut);
  cut = tail.lastIndexOf("-");
  if (cut < 0) return null;
  var num = tail.slice(cut + 1).trim();
  if (!isSpaceNumToken(num) && !/^\d+$/.test(num)) return null;
  /* v3.10.14 (P-B2-2, deep audit 2026-11-27): Bangla digits in the
     number, like the other two parsers — parseSpaceLine and
     parsePlayerParts both convert via banglaDigits(), this one returned
     the number exactly as typed, so "Rohim-০৪-XL" printed ০৪ on the
     jersey while the same digits in a space/comma line printed 04. */
  num = banglaDigits(num);
  var name = tail.slice(0, cut).trim();
  if (!name) return null;
  return { name: name, num: num, size: size, sleeve: sleeve, blood: blood, sPant: false, trouser: false, comment: "", disabled: false, sleeveTyped: sleeveTyped };
}
/* v3.10.5 (CSV hyphen format + sleeve auto-detect): the two-pass
   sleeve fill, run AFTER all rows of a list are read (never per
   line — a per-line pass would fill Minhaz to Half before the list
   even sees Rakib's Half). Md.'s rule, decided 2026-11-26: if every
   typed sleeve is Half, every untyped player is Full; if every typed
   sleeve is Full, every untyped player is Half; if BOTH Half and Full
   are typed and some players have no sleeve, those stay BLANK (sleeve
   "") so Md. can pick them himself — the preview flags them and a
   run with a blank-sleeve row refuses naming the player; if NO sleeve
   is typed anywhere, every player is Half (the existing messy-list
   default). Only rows carrying the sleeveTyped marker (hyphen rows)
   are filled or left blank — comma/space rows keep the sleeve the
   parser gave them (their missing sleeve already defaulted to Half
   at parse time, and the marker is absent, so the pass leaves them
   alone). The marker is deleted after the fill, so a filled row is
   indistinguishable from a typed one downstream. */
function applySleeveAutoDetect(rows) {
  var typed = rows.filter(function (p) { return p.sleeveTyped === true; });
  var untyped = rows.filter(function (p) { return p.sleeveTyped === false; });
  if (!untyped.length) { rows.forEach(function (p) { delete p.sleeveTyped; }); return; }
  var hasHalf = typed.some(function (p) { return p.sleeve === "Half"; });
  var hasFull = typed.some(function (p) { return p.sleeve === "Full"; });
  untyped.forEach(function (p) {
    if (hasHalf && !hasFull) p.sleeve = "Full";
    else if (hasFull && !hasHalf) p.sleeve = "Half";
    else if (!hasHalf && !hasFull) p.sleeve = "Half";
    // Both typed: leave p.sleeve "" (blank) — Md. picks it himself.
  });
  rows.forEach(function (p) { delete p.sleeveTyped; });
}
function parseRosterText(text, skipSleeveAuto) {
  /* v3.8.41 (L9): strip a leading UTF-8 BOM here, the single entry
     point for pasted, OCR and file text — a BOM made the first field
     "\uFEFFName", so the header-skip regex missed the header line
     (it errored as "no size found") and a BOM'd first data row
     carried the BOM in the name. The signature is computed after
     the strip, so the same list with and without a BOM keeps the
     same parser recipe. */
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  var sig = parserSignature(text);
  var recipe = loadRecipes()[sig];
  var rows = [], errors = [], detected = null;
  /* v3.10.22 (L18): iterate LOGICAL lines — a newline inside a quoted
     field stays inside the row (splitLogicalLines); idx is the 0-based
     physical start line, so errors still name the line Md. sees. */
  splitLogicalLines(text).forEach(function (entry) {
    var line = entry.text, idx = entry.line - 1;
    if (!line.trim()) return;
    var parts = splitCsvLine(line);
    if (/^(name|s\/l\.?|sl|s\.?no\.?|#)$/i.test(parts[0])) return; // header line (also "S/L,Name,number,...")
    /* v3.9.39 (from Md.'s JerseyAutomator v1.0 parsePlayers, logic.js):
       a header row is a line starting with "name"/"player" AND containing
       "number"/"no"/"size"/"blood"/"sleeve" — the Automator's two regexes,
       verbatim. The first-cell check above only caught a header whose
       FIRST field was exactly "Name" (or S/L, #, ...), so "Player, Name,
       Number, Size, Sleeve, Blood", "Player Name, Number, Size" and the
       space-separated "Name Number Size Sleeve Blood" all errored as "no
       size found". A real player row is safe: "Player 10 XL Half" starts
       with "player" but contains none of the five header words, so it
       still parses as a player (pinned). The one inherited Automator
       edge: a player literally called "Player No ..." would be skipped
       as a header — the Automator skips it too, and no real list names a
       player that way. */
    if (/^\s*(name|player)\b/i.test(line) && /(number|no\b|size|blood|sleeve)/i.test(line)) return; // header line (Automator rule)
    // Bulk quantity: "M 20", "M 20 pcs", "m 20 set" — one line becomes
    // ONE preview row (BULKQTY:N), not N placeholder rows, so a 500-set
    // order does not blow up the table. It expands to N identical
    // pieces only when loaded into the engine (see expandBulkRows).
    // "pcs"/"pc" and "set"/"sets" are interchangeable; lowercase sizes
    // work; the sleeve, blood group and unit may come in any order after
    // the count ("M 20 pcs Half", "M 20 A+ Half"); commas work too
    // ("M,20,pcs") and Bangla digits ("M ২০ pcs"). See parseBulkLine.
    // Capped at 200 per line, so a typo cannot nest thousands of
    // jerseys; the cap is a safety limit, never a print limit on a real
    // order (split a bigger order across two lines).
    var bulk = parseBulkLine(line); /* v3.8.8: pcs/set suffix (video 2 bulk demo); v3.8 (H3): canonical sizes — "2XL 3" and "13Y 2" both parse now; v3.8.21 (R-M6): sleeve codes hf/f/h accepted here too, like normSleeve — "M 20 f" and "M 20 hf" are bulk rows, not errors; v3.8.32 (M9): token parser replaces the single regex — plural/singular units, sleeve/blood in either order, commas, Bangla digits, 5-digit counts reaching the cap error */
    if (bulk) {
      /* v3.10.140 (seventh re-pass P3-5): a decimal bulk quantity is
         refused with one error naming the line, like the cap error
         below — it never prints the truncated count. */
      if (bulk.decimalQty) { errors.push({ line: idx + 1, text: line, reason: "bulk quantity must be a whole number — " + bulk.token + " is not a whole count; use e.g. 20, not 20.5" }); return; }
      var count = bulk.count;
      if (count > 200) { errors.push({ line: idx + 1, text: line, reason: "bulk line capped at 200 per line — split it across two lines" }); return; }
      if (count < 1) { errors.push({ line: idx + 1, text: line, reason: "bulk count must be at least 1" }); return; }
      rows.push({ name: "", num: "", size: bulk.size, sleeve: bulk.sleeve, blood: bulk.blood, sPant: false, trouser: false, comment: "BULKQTY:" + count + (bulk.comment ? ", " + bulk.comment : ""), bulkQty: count, disabled: false });
      if (!detected) detected = "bulk";
      return;
    }
    /* v3.10.5 (hyphen format): a hyphen line (Name-Number-Size-F/H-
       Blood) is tried FIRST, before the recipe/mapping machinery —
       the recipe is keyed on the first line, so a hyphen first line
       would otherwise be forced through the CSV or space parser and
       misread. A hyphen row carries sleeveTyped, so the auto-detect
       pass at the end of this function can tell a typed sleeve from
       a missing one. When parseHyphenLine returns null the line is
       not a hyphen line and falls through to the usual path below,
       exactly as before. */
    var hyphenRow = parseHyphenLine(line);
    if (hyphenRow) {
      rows.push(hyphenRow);
      if (!detected) detected = "hyphen";
      return;
    }
    /* v3.8.106 (S4-L13): a semicolon in a space-format line killed the
       line. The scan's proof: "SHAKIL XL Half 1; urgent" -> 0 rows,
       "has a size but no player name/number…" — ";" is a CSV separator,
       so splitCsvLine cut the line into ["SHAKIL XL Half 1", "urgent"]
       and autoMapping routed it to the CSV parser, which found no size
       in parts[1]/parts[2]. The scan gives no explicit fix prescription
       (no Fix line for L13, unlike the other findings), only the routing
       cause — so the fix follows that cause: when a line has ";" but no
       "," or tab, and the text before the first ";" already parses as a
       complete space-format line, the ";" is treated as a space (every
       ";" becomes a space) and the whole line is parsed as a space line,
       so the suffix becomes the comment (or a blood group, via the
       space parser's own rules). The gate is the parse itself, so a
       genuine semicolon CSV is untouched: "SHAKIL;1;XL;Half" and
       "SHAKIL;XL;Half;1" have a first field ("SHAKIL") that is not a
       space line, so they stay CSV, exactly as before; a line with a
       comma ("SHAKIL, XL, Half, 1; urgent") already parses via the CSV
       path and is left alone; a line whose head does not parse ("GARBAGE
       NO SIZE; urgent") still errors exactly as before. splitCsvLine
       is untouched (S4-L11/L12), the recipe fallback below rescues a
       recipe-forced "csv" mapping for the same shape, and the error
       branch still reports the original line. */
    var semiSpaceLine = null;
    if (line.indexOf(";") >= 0 && line.indexOf(",") < 0 && line.indexOf("\t") < 0) {
      var semiHead = line.slice(0, line.indexOf(";"));
      if (parseSpaceLine(semiHead)) semiSpaceLine = line.replace(/;/g, " ");
    }
    var effLine = semiSpaceLine || line;
    var effParts = semiSpaceLine ? splitCsvLine(effLine) : parts;
    var player = null, mapping = recipe ? recipe.mapping : null;
    /* v3.8.90 (S4-M13): the per-line auto-detect, factored out so a line
       that fails under a forced recipe can fall back to it below. The
       rules are byte-identical to the old inline block: a size in the
       2nd/3rd CSV field means csv; a single field or no separator means
       space; anything else means csv. */
    function autoMapping() {
      if (effParts.length >= 2 && (SIZES.indexOf(normSize(effParts[2])) >= 0 || SIZES.indexOf(normSize(effParts[1])) >= 0)) return "csv";
      if (effParts.length === 1 || effLine.indexOf(",") < 0 && effLine.indexOf("\t") < 0 && effLine.indexOf(";") < 0) return "space";
      return "csv";
    }
    if (!mapping) {
      mapping = autoMapping();
      if (!detected) detected = mapping;
    }
    if (mapping === "space") player = parseSpaceLine(effLine);
    else player = parsePlayerParts(effParts);
    /* v3.8.90 (S4-M13): a saved parser recipe poisoned a mixed-format
       list — the recipe is keyed on the FIRST line's signature, so a
       paste whose first line is space-format saved "space", and on
       re-import every line was forced through the space parser: the CSV
       line "SHEIKH, SUMON, XL, Half, 2" errored ("has a size but no
       player name/number…") even though the identical text imported
       fine the first time. A line that fails under the forced mapping
       now falls back to per-line auto-detect before erroring, so only
       lines that match the recipe's format use it; a line that parses
       in the other format is rescued, and a line that fails in both
       still errors exactly as before. The recipe store, lookup and
       save are untouched, and the returned mapping stays the recipe's
       mapping (detected is only set on the no-recipe path), so a mixed
       list does not overwrite its own recipe with the fallback. */
    if (!player && recipe) {
      var fbMapping = autoMapping();
      if (fbMapping !== mapping) player = fbMapping === "space" ? parseSpaceLine(effLine) : parsePlayerParts(effParts);
    }
    /* v3.9.39 (JerseyAutomator parseLine, logic.js — tab/comma split,
       "the first cell is the name, later cells are tokenised on
       whitespace"): M1's CSV parser is positional, so a line whose
       second cell packs several values ("SHAKIL\tXL Half 1",
       "SHAKIL,XL Half 1") failed even though the values are all there.
       When — and only when — the chosen mapping (and the recipe fallback
       above) already failed, retry the line as a space line with its
       separators turned into spaces. Three gates keep the retry to
       exactly that shape, so deliberately-failing lines keep failing
       (P239): the line must split into at least two fields (an unclosed
       quote swallows the commas into one field, '"SHAKIL, XL, Half, 1',
       and stays an error); it must contain no quote at all (the S4-L11/
       L12 quote rules stay authoritative — a quoted packed cell keeps
       erroring instead of parsing with a mangled name); and the first
       cell must hold no size token (the Automator's "first cell is the
       name" — 'SHAKIL XL, Half' has its size in the first cell, so the
       Automator errors on it too, and M1 keeps its "has a size" error).
       A line that parses today never reaches this retry, and a line
       with no size still errors exactly as before. */
    if (!player && (effLine.indexOf("\t") >= 0 || effLine.indexOf(",") >= 0) && effParts.length >= 2 && effLine.indexOf('"') < 0 &&
        !effParts[0].split(/\s+/).some(function (t) { return SIZES.indexOf(normSize(t)) >= 0; })) player = parseSpaceLine(effLine.replace(/[,\t]/g, " "));
    /* v3.10.141 (seventh re-pass P3-7/P3-8): a decimal jersey number or
       a duplicate blood group is a refusal, not a silent swallow -- the
       parser returns a marker (like the v140 decimalQty marker) and this
       central check turns it into one error naming the number or both
       blood groups, so the row never reaches the preview. */
    if (player && player.decimalNum) { errors.push({ line: idx + 1, text: line, reason: "jersey number must be a whole number — \"" + player.token + "\" is not a whole number; use e.g. 20, not 20.5" }); return; }
    if (player && player.dupBlood) { errors.push({ line: idx + 1, text: line, reason: "two blood groups in one row — \"" + player.first + "\" and \"" + player.second + "\"; keep one blood group per player" }); return; }
    if (player) rows.push(player);
    else {
      /* v3.8.10 (H2): never say "no size found" when a size IS there — the
         old reason misled video 3's whole list (11 rows, sizes all present,
         names all missing). A line with a size token but nothing the parser
         could use gets a truthful reason instead. */
      var hasSize = parts.some(function (v) { return SIZES.indexOf(normSize(v)) >= 0; }) ||
        /* v3.8.105 (S4-L12, second half of the scan's proof): the fallback
           missed "XL," (trailing comma) — a size token that carries a
           trailing comma/semicolon or a stray quote is still a size, so
           strip those before the size check; otherwise a line whose size
           IS there reports "no size found". This only decides which
           reason is shown, never whether a line parses. */
        line.trim().split(/\s+/).some(function (t) { return SIZES.indexOf(normSize(t.replace(/^"+|[,;"]+$/g, ""))) >= 0; });
      /* v3.8.103 (S4-L10): when the line starts with a bare size word,
         the old reason below misleads — leadingSizeWordReason names the
         real cause and a rewrite that parses; any other shape keeps the
         old reason exactly. */
      var leadReason = hasSize ? leadingSizeWordReason(line) : "";
      errors.push({ line: idx + 1, text: line, reason: hasSize
        ? (leadReason || "has a size but no player name/number the parser could use — check the line format (a size-first line like 'L Full' does not parse; put the number before the size, e.g. '99 L Full')")
        : "no size found (need a size like M, L, XL or 5Y)" });
    }
  });
  // v3.10.5 (hyphen format + sleeve auto-detect): fill the missing
  // sleeves from the typed ones — all Half typed means the rest are
  // Full, and the other way round; both typed leaves the untyped
  // blank for Md. to pick; none typed means all Half. Runs once over
  // the whole list, never per line. parseMessyList passes
  // skipSleeveAuto and runs the pass over its own full list instead,
  // so a per-line call cannot fill a row before the list sees the
  // other rows' typed sleeves.
  if (!skipSleeveAuto) applySleeveAutoDetect(rows);
  // Remember the format actually detected — saving "csv" for a space list
  // made the second import of the same list parse nothing at all.
  return { rows: rows, errors: errors, sig: sig, mapping: rows.length ? (recipe ? recipe.mapping : (detected || "auto")) : "none" };
}
/* v3.9.63 (messy-list paste): the offline messy-list parser. Each line is
   parsed on its own through parseRosterText — the same per-line machinery
   as a CSV import (space lines via parseSpaceLine, comma lines via
   parsePlayerParts, with the recipe fallback and the packed-cell retry
   inside it) — but the result is STRICTER than a CSV import: a line only
   becomes a roster row when it carries BOTH a size and a number. A line
   with a size but no number ("RAFI KHAN M") is listed as unparsed, never
   loaded with an empty number and never defaulted; a bulk line ("M 20")
   is listed as unparsed too — it is not a player line (use Preview list
   for bulk quantities). A name may be empty (the preview flags "Missing
   name", exactly like a CSV import). Sleeve defaults to Half and blood to
   blank — the parsers' own defaults — and both stay editable in the list
   afterwards. Header lines are skipped exactly like a CSV import.
   Deterministic only: no AI call, no network. Returns {rows, errors, sig,
   mapping:"messy"} so it feeds the same import preview (Use these rows /
   Add to list / Discard). */
function parseMessyList(text) {
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  var rows = [], errors = [];
  /* v3.10.22 (L18): logical lines here too — a quoted newline in a
     messy-list line stays inside the row; idx is the 0-based physical
     start line, so errors still name the line Md. sees. */
  splitLogicalLines(text).forEach(function (entry) {
    var line = entry.text, idx = entry.line - 1;
    if (!line.trim()) return;
    var parts0 = splitCsvLine(line);
    if (/^(name|s\/l\.?|sl|s\.?no\.?|#)$/i.test(parts0[0])) return; // header line
    if (/^\s*(name|player)\b/i.test(line) && /(number|no\b|size|blood|sleeve)/i.test(line)) return; // header line (Automator rule)
    var one = parseRosterText(line, true); // v3.10.5: skip the per-line sleeve pass — it runs over the whole messy list below, so a hyphen line's untyped sleeve is not filled before the list sees the other lines' typed sleeves
    if (one.rows.length) {
      var p = one.rows[0];
      if (bulkQtyOf(p)) { errors.push({ line: idx + 1, text: line, reason: "bulk line — not a player line (use Preview list for bulk quantities)" }); return; }
      if (!p.num) { errors.push({ line: idx + 1, text: line, reason: "missing number — a player line needs a number (the line was not added)" }); return; }
      rows.push(p);
    } else if (one.errors.length) {
      one.errors.forEach(function (e) { errors.push({ line: idx + 1, text: line, reason: e.reason }); });
    }
    // A header line skipped inside parseRosterText returns no rows and no
    // errors — nothing is added and nothing is reported, exactly like the
    // CSV import's header skip.
  });
  /* v3.10.5 (hyphen format + sleeve auto-detect): the sleeve pass over
     the whole messy list — the same rule as a CSV import (all Half
     typed means the rest are Full, and the other way round; both typed
     leaves the untyped blank for Md. to pick; none typed means all
     Half). A blank sleeve is flagged in the preview and a run with
     one refuses naming the player. */
  applySleeveAutoDetect(rows);
  return { rows: rows, errors: errors, sig: parserSignature(text), mapping: "messy" };
}
function importParsed(parsed, replace) {
  // v3.6 review step: "Use these rows" REPLACES the current list, "Add to
  // list" appends to it. Nothing is replaced until you press one of them.
  // v3.8.110 (Category A, row disable): a disabled preview row is NOT
  // loaded at all — it stays in the preview, never enters the roster, so
  // it can never reach START, the stats, or the Load Anyway risks. The
  // row itself is untouched in the preview: re-enable it and press
  // "Use these rows" again and it loads like any other row.
  var loaded = parsed.rows.filter(function (p) { return !p.disabled; });
  var excluded = parsed.rows.length - loaded.length;
  if (replace) roster = [];
  loaded.forEach(function (p) { roster.push(p); });
  /* v3.8 (L9): "bulk" is a line form, not a parser mode — saving it as
     the recipe mapping made the next import of the same list mis-parse. */
  if (loaded.length && parsed.mapping !== "bulk" && parsed.mapping !== "none") saveRecipe(parsed.sig, parsed.mapping === "auto" ? "csv" : parsed.mapping);
  renderTable();
  var importBits = [];
  if (parsed.errors.length) importBits.push("skipped " + parsed.errors.length + " line(s)");
  if (excluded) importBits.push(excluded + " disabled row(s) excluded");
  setStatus("Imported " + loaded.length + " player(s)" + (importBits.length ? ", " + importBits.join(", ") + "." : "."), 0);
  log("CSV import: " + loaded.length + " added, " + parsed.errors.length + " skipped" + (excluded ? ", " + excluded + " disabled row(s) excluded." : "."));
  scheduleFabricEstimate();
}
function downloadCsvFor(rows) {
  if (!rows.length) { setStatus("Nothing to download.", 0); return; }
  // Quote any field containing a comma, quote or newline — otherwise a
  // name like "SHEIKH, SUMON" breaks apart on re-import and is lost.
  function q(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  var csv = "Name,Num,Size,Sleeve,Blood,S.Pant,Trouser,Comment\n" + rows.map(function (p) {
    var cmt = p.comment || "";
    /* v3.8.91 (S4-M14): a bulk row's quantity is carried in its comment
       as a prefix — "BULKQTY:20" on its own, "BULKQTY:20, urgent order"
       when the operator typed a comment — so editing the comment in the
       table can no longer lose the quantity on download + re-import.
       The download is authoritative on the quantity: any marker already
       in the comment is stripped first and the true bulkQtyOf(p) is
       written, so a hand-typed "BULKQTY:99" on a 20-piece row cannot
       change the quantity. A named row (bulkQtyOf 0) is untouched. */
    var bq = bulkQtyOf(p);
    if (bq) {
      var mark = bulkPrefixOf(cmt);
      var user = mark ? mark.rest : cmt;
      cmt = user ? "BULKQTY:" + bq + ", " + user : "BULKQTY:" + bq;
    }
    return [q(p.name), q(p.num), q(p.size), q(p.sleeve), q(p.blood || ""), p.sPant ? "Yes" : "No", p.trouser ? "Yes" : "No", q(cmt)].join(",");
  }).join("\n");
  try {
    var blob = new Blob([csv], { type: "text/csv" });
    var a = document.createElement("a");
    var url = URL.createObjectURL(blob);
    a.href = url;
    a.download = "m1-jersey-roster.csv";
    a.click();
    /* v3.10.100 (P1-Download, section audit): same leak as the text
       download above — the old code never released the temporary URL,
       so every CSV export leaked one for the panel session. Deferred
       by a second, not immediate, so the download is not cancelled
       before it starts. */
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus("CSV downloaded.", 0);
    log("CSV downloaded: " + rows.length + " players.");
  } catch (e) {
    openModal("CSV — copy the text", '<textarea readonly>' + csv.replace(/</g, "&lt;") + '</textarea><p class="note">The panel download was blocked (' + e.message + '). Copy the text above into a .csv file.</p>', []);
    setStatus("CSV download blocked — copy the text from the window instead.", 0);
  }
}
function downloadCsv() {
  if (!validRoster(true)) return; // v3.8.10 (H2): a CSV download never pops the nameless-rows question — only START asks
  downloadCsvFor(roster);
}

// ===== END SECTION: List parsing (local only) =====
// ===== SECTION: Photo list reading (local OCR, beta) =====
/* ---- photo list reading (local OCR, beta) -------------------------------- */
function ocrAvailable() { return typeof window.Tesseract !== "undefined"; }
/* v3.8.109: how long a photo read may run before the panel gives up on it.
   A global (not a literal) so a test can shorten it — readPhotoList reads
   it at call time. 60 s: a cold first read fetches the ~14 MB traineddata
   and compiles the WASM worker, so 15 s would be tight. */
var OCR_TIMEOUT_MS = 60000;
function readPhotoList(file, onText) {
  if (!ocrAvailable()) { onText(null, "OCR files are not loaded in this panel."); return; }
  setStatus("Reading photo… this takes a few seconds.", 10);
  var reader = new FileReader();
  /* v3.8.44 (L11): a failed photo read leaked its OCR worker — terminate()
     ran only on the recognise-success path, so every failure (bad photo,
     worker error) left a WASM worker alive until the panel reloaded. The
     worker is now kept in ocrWorker and stopped from the failure path too;
     ocrStopped guards the double call (the success path already terminated
     it, and a terminate() rejection must not try again). A createWorker()
     failure still has no worker to stop. The English-only half of L11 is
     NOT touched: Bangla OCR needs the "ben" traineddata file, which is not
     bundled — see WORKLOG. */
  var ocrWorker = null, ocrStopped = false;
  /* v3.8.109: one answer only, however the read ends. The success path,
     the failure path and the timeout below all report through ocrFinish,
     so a late worker can never call the callback twice, and a timeout
     that fires while the worker is terminating cannot turn a delivered
     text into an error, or the reverse. */
  var ocrDone = false, ocrTimer = null;
  function ocrFinish(text, err) {
    if (ocrDone) return;
    ocrDone = true;
    if (ocrTimer) clearTimeout(ocrTimer);
    onText(text, err);
  }
  ocrTimer = setTimeout(function () {
    ocrStop();
    ocrFinish(null, "Photo reading timed out after " + Math.round(OCR_TIMEOUT_MS / 1000) + " seconds — the photo may be too large or unclear. Try a smaller, clearer photo, or paste the list by hand instead.");
  }, OCR_TIMEOUT_MS);
  function ocrStop() {
    if (ocrWorker && !ocrStopped) {
      ocrStopped = true;
      try { var p = ocrWorker.terminate(); if (p && p.catch) p.catch(function () {}); } catch (e2) {}
    }
  }
  reader.onload = function () {
    window.Tesseract.createWorker("eng", 1, {
      workerPath: "lib/worker.min.js",
      corePath: "lib/tesseract-core-simd-lstm.wasm.js",
      langPath: "lib/",
      /* v3.8.109: the bundled eng.traineddata is UNCOMPRESSED, but
         tesseract.js 5.1.1 defaults to fetching eng.traineddata.gz —
         a file that is not bundled. The fetch 404'd and the read never
         settled: the panel sat at "Reading photo…" forever, modal
         closed, no error, no recovery. gzip:false makes the worker
         fetch the bundled eng.traineddata as-is. Proved in Chromium:
         the same photo reads in under a second with gzip:false. */
      gzip: false
    }).then(function (worker) {
      ocrWorker = worker;
      return worker.recognize(reader.result).then(function (res) {
        ocrStopped = true;
        return worker.terminate().then(function () { return res.data.text; });
      });
    }).then(function (text) {
      /* v3.8.109: a photo with no readable text used to report success
         ("Photo read — check the text") with an empty paste box. An
         empty result is a failed read, not a read to review. */
      if (!text || !text.trim()) { ocrFinish(null, "Photo read but no text was recognised — try a clearer, closer photo, or paste the list by hand instead."); return; }
      ocrFinish(text, null);
    })
      .catch(function (e) { ocrStop(); ocrFinish(null, "Photo reading failed: " + e.message + ". Paste the list by hand instead."); });
  };
  reader.onerror = function () { ocrFinish(null, "Could not read that photo file."); };
  reader.readAsDataURL(file);
}

// ===== END SECTION: Photo list reading (local OCR, beta) =====
// ===== SECTION: DPI + format memory + view prefs =====
/* ---- DPI + format memory (v3.6) ------------------------------------------ */
function applyStoredFormatPrefs() {
  /* v3.9.46: formats are .fmt-option toggle buttons in the Format card. */
  var fmts = loadStored("m1jersey_formats", null);
  if (fmts) document.querySelectorAll(".fmt-option[data-fmt]").forEach(function (b) {
    var on = fmts.indexOf(b.getAttribute("data-fmt")) >= 0;
    b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  /* v3.10.86 (P4-DPI, section audit): a stored out-of-range DPI was shown
     unclamped (stored 5000 showed 5000) — clamp the display to the same
     72–1200 range (300 fallback) that readOptions/saveFormatPrefs use. */
  var dpi = loadStored("m1jersey_dpi", null);
  if (dpi) el("numDpi").value = String(Math.max(72, Math.min(1200, parseInt(dpi, 10) || 300)));
  /* v3.10.0: AI save options — the two Format-card checkboxes, from the
     same settings object (absent in an old stored object means ON). */
  var aiE = el("chkAiEmbedLinks"); if (aiE) aiE.checked = settings.aiEmbedLinks !== false;
  var aiP = el("chkAiPdfCompatible"); if (aiP) aiP.checked = settings.aiPdfCompatible !== false;
  /* v3.10.4: outlines-at-save — the Format-card checkbox, from the
     same settings object (absent in an old stored object means OFF:
     outlining is destructive, so it is never the default). */
  var ol = el("chkOutlineText"); if (ol) ol.checked = settings.outlineTextOnSave === true;
}
function saveFormatPrefs() {
  store("m1jersey_formats", selectedFormats());
  store("m1jersey_dpi", Math.max(72, Math.min(1200, parseInt(el("numDpi").value, 10) || 300)));
}
/* v3.10.0: AI save-option checkboxes (Format card) — a change updates
   settings at once, so a reload restores the choice and readOptions
   always sends the live state. */
function saveAiSaveOpts() {
  var a = el("chkAiEmbedLinks"), b = el("chkAiPdfCompatible");
  if (a) settings.aiEmbedLinks = a.checked;
  if (b) settings.aiPdfCompatible = b.checked;
  saveSettings();
}
/* v3.10.4: outlines-at-save checkbox (Format card) — a change updates
   settings at once, so a reload restores the choice and readOptions
   always sends the live state. */
function saveOutlineOpt() {
  var o = el("chkOutlineText");
  if (o) settings.outlineTextOnSave = o.checked;
  saveSettings();
}
/* v3.8.96 (S4-L3): Classic view, the engine pick and Step-by-step are
   remembered on this computer (like theme, formats and DPI) — move the
   three controls to match the restored vars on load, so a reload keeps the
   operator's choices. Invalid stored values were already filtered to the
   defaults where the vars were declared, so this only positions controls;
   it logs nothing and never throws — every lookup is guarded, so a missing
   control just loses that one restore. */
function applyStoredViewPrefs() {
  var box = el("chkClassicView"); if (box) box.checked = classicView;
  renderTable();
  syncEngineButtons(); /* v3.9.46: Nesting hierarchy — modes under Nesting, Nesting default */
  var step = el("chkStepByStep"); if (step) step.checked = stepByStep;
}
/* v3.10.50 (View toggle, OG header): the header view-toggle button —
   the OG's uiCompactToggle (og-nesting-max.mp4 ~20.5–21 s; spec in the OG
   function map §12). One click shrinks the panel to the compact
   phone-width view and back. SIZES ARE M1'S OWN (Md., 2026-11-29): full
   820 x 640 (the manifest default), compact 470 x 640 — NOT the OG's
   870 x 720 / 470 x 700; copying the OG's exact size is not a good fit
   for M1's refined UI. The toggle writes m1_ui_compact ("1"/"0") on
   every change, like the OG's je_ui_compact key. On panel load the stored
   key is restored (v3.10.52, Md., 2026-11-29: closed in compact → reopen
   in compact — a deliberate M1 difference from the OG, whose init()
   forces full and whose videos all open full); a run end still forces
   full. The compact
   size is guarded the OG way (runtime-v2.js installCompactResizeGuard):
   while compact, EVERY resizeContent call is forced to 470 x 640, so no
   later resize can leave the panel half-sized. The OG's 900 ms
   re-enforcement interval is a window resize listener instead (same
   effect — a drag snaps back — without a permanent timer, which would
   hang the jsdom suite: it has no process.exit on success). */
var M1_VIEW_FULL_W = 820, M1_VIEW_FULL_H = 640;
var M1_VIEW_COMPACT_W = 470, M1_VIEW_COMPACT_H = 640;
var M1_VIEW_KEY = "m1_ui_compact";
function m1ViewIsCompact() { try { return document.body.classList.contains("ui-compact"); } catch (e) { return false; } }
function m1StoredViewCompact() {
  /* v3.10.52 (Restore-on-load): the stored toggle, read back — "1" means
     the panel was closed in the compact view, so load restores compact. */
  try { return localStorage.getItem(M1_VIEW_KEY) === "1"; } catch (e) { return false; }
}
function m1ResizePanel(w, h) { try { if (window.__adobe_cep__ && window.__adobe_cep__.resizeContent) window.__adobe_cep__.resizeContent(w, h); } catch (e) {} }
function m1ApplyView(compact) {
  /* v3.10.50 (View toggle): the one apply point — class, glyph, title,
     stored key and size all change together, so they can never disagree. */
  var btn = el("uiCompactToggle");
  try { document.body.classList.toggle("ui-compact", !!compact); } catch (e) {}
  if (btn) { btn.textContent = compact ? "⇱" : "⇲"; btn.title = compact ? "Full view" : "Compact view"; }
  try { localStorage.setItem(M1_VIEW_KEY, compact ? "1" : "0"); } catch (e) {}
  m1ResizePanel(compact ? M1_VIEW_COMPACT_W : M1_VIEW_FULL_W, compact ? M1_VIEW_COMPACT_H : M1_VIEW_FULL_H);
}
function m1ForceFullView() { m1ApplyView(false); }
function m1FitCompactHeight() { if (m1ViewIsCompact()) m1ResizePanel(M1_VIEW_COMPACT_W, M1_VIEW_COMPACT_H); }
function m1InstallCompactResizeGuard() {
  /* v3.10.50 (View toggle): the OG guard (runtime-v2.js
     installCompactResizeGuard), M1 sizes — wrap resizeContent once so
     every resize while compact is forced to 470 x 640. */
  try {
    var cep = window.__adobe_cep__;
    if (!cep || !cep.resizeContent || cep.__m1CompactResizeGuard) return;
    var nativeResize = cep.resizeContent;
    cep.resizeContent = function (width, height) {
      if (m1ViewIsCompact()) return nativeResize.call(cep, M1_VIEW_COMPACT_W, M1_VIEW_COMPACT_H);
      return nativeResize.call(cep, width, height);
    };
    cep.__m1CompactResizeGuard = true;
  } catch (e) {}
}

// ===== END SECTION: DPI + format memory + view prefs =====
// ===== SECTION: Init + event wiring =====
document.addEventListener("DOMContentLoaded", function () {
  /* v3.8.42 (L6): init-time listener guard - most direct listener attachments
     in this handler used to throw and abort the rest of init if the
     id was missing (every referenced id exists today, so this is latent
     only). on() attaches only when the element is there; a missing id now
     loses only that one control, never the whole panel. Already-guarded
     lookups (run-card buttons, crash-log/step-by-step boxes, Active Panel
     and Media inputs, mapping modal, Bijoy buttons) keep their own guards;
     document-level listeners and querySelectorAll loops need none. */
  function on(id, ev, fn) { var n = el(id); if (n) n.addEventListener(ev, fn); }
  var defaultLeft = el("txtSizeRatios").value;
  var defaultRight = el("txtAORatios").value;
  // Edited ratio tables are remembered (this computer only) — a correction
  // you made yesterday is still there when you reopen the panel.
  var storedLeft = loadStored("m1jersey_ratios_left", null);
  var storedRight = loadStored("m1jersey_ratios_right", null);
  if (storedLeft) el("txtSizeRatios").value = storedLeft;
  if (storedRight) el("txtAORatios").value = storedRight;
  updateRatioWarn(); // v3.8.39 (M16): flag the unverified default rows on load
  loadSample();
  renderClientList();
  renderMedia();
  setStatus("Core ready. Sample loaded — replace it with your own list.", 0);
  log("Core ready. Free, offline, no licence.");
  showLastStageWarning(); // v3.8.3: say which stage the previous run died in, if it did

  function selectEngine(which) {
    /* v3.9.46: Nesting hierarchy — picking "canvas"/"maxfill" selects
       Nesting + that mode (syncEngineButtons); the host still gets the
       one engine string, so "Use suggested engine" works for a suggested
       Canvas/Max Fill too. */
    engine = which;
    store("m1jersey_engine", which); // v3.8.96 (S4-L3): the engine pick survives a reload
    syncEngineButtons();
    applyMediaInputs(); /* v3.10.106 (DC-P2-19, deep check): the Gap field shows the engine default when untouched — refresh it when the engine changes, or Canvas / Max Fill keep showing the stored 0.5. */
    log("Engine: " + engineLabel(which).toUpperCase() + ".");
    scheduleFabricEstimate();
  }
  on("btnClassicEngine", "click", function () { selectEngine("classic"); });
  on("btnNestingEngine", "click", function () { selectEngine("nesting"); });
  on("btnCanvasEngine", "click", function () { selectEngine("canvas"); });
  on("btnMaxFillEngine", "click", function () { selectEngine("maxfill"); });
  on("btnLiteEngine", "click", function () { selectEngine("lite"); }); // v3.9.95 (Lite E.)
  on("previewBox", "click", previewBoxClick);
  on("previewBox", "keydown", previewBoxKey);
  on("arrangeBox", "click", arrangeBoxClick);
  on("arrangeBox", "change", arrangeBoxChange);
  on("arrangeBox", "pointerdown", arrangePointerDown);
  /* v3.10.145 (roster Size column drag-resize): pointer drag on the
     Size header grip -- mouse on desktop, touch in mobile view. The
     grip carries touch-action:none, so the drag resizes instead of
     scrolling the table; the window-level move/up listeners mirror
     the arrange-box drag. The width persists only on release. */
  on("sizeColGrip", "pointerdown", function (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
    var first145 = document.querySelector("#tblRoster td:nth-child(3) select");
    var startW145 = sizeColW || (first145 ? first145.offsetWidth : 0) || SIZE_COL_MIN_W;
    var startX145 = e.clientX;
    function move145(ev) {
      if (ev.preventDefault) ev.preventDefault();
      setSizeColWidth(startW145 + (ev.clientX - startX145), false);
    }
    function up145(ev) {
      window.removeEventListener("pointermove", move145);
      window.removeEventListener("pointerup", up145);
      setSizeColWidth(startW145 + (ev.clientX - startX145), true);
    }
    window.addEventListener("pointermove", move145);
    window.addEventListener("pointerup", up145);
    try { var g145 = el("sizeColGrip"); if (g145 && g145.setPointerCapture) g145.setPointerCapture(e.pointerId); } catch (err145) {}
  });
  /* v3.10.147 (FIX 1 — preset dialog resize): pointer drag on the dialog's right-edge grip -- mouse on desktop, touch in mobile view. The grip carries touch-action:none, so the drag resizes instead of scrolling the page; the window-level move/up listeners mirror the roster Size column drag. The width persists only on release. The drag starts from the dialog's rendered width, not the stored one -- a width stored on a wide desktop is clamped to this viewport on open (Fix 2), so starting from it would jump the dialog. */
  on("presetModalGrip", "pointerdown", function (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
    var modalEl147 = el("modalOverlay").querySelector(".modal");
    var startW147 = (modalEl147 ? modalEl147.offsetWidth : 0) || presetModalW || PRESET_MODAL_MIN_W;
    var startX147 = e.clientX;
    function move147(ev) {
      if (ev.preventDefault) ev.preventDefault();
      setPresetModalWidth147(startW147 + (ev.clientX - startX147), false);
    }
    function up147(ev) {
      window.removeEventListener("pointermove", move147);
      window.removeEventListener("pointerup", up147);
      setPresetModalWidth147(startW147 + (ev.clientX - startX147), true);
    }
    window.addEventListener("pointermove", move147);
    window.addEventListener("pointerup", up147);
    try { var g147 = el("presetModalGrip"); if (g147 && g147.setPointerCapture) g147.setPointerCapture(e.pointerId); } catch (err147) {}
  });
  window.addEventListener("resize", function () { if (arrangeState) renderArrangeBox(); });
  /* v3.10.147 (FIX 2 — preset dialog stays inside the border): resizing the panel (or rotating the phone) while the preset dialog is open re-clamps its width to the new viewport, so it can never sit past the new border. */
  window.addEventListener("resize", function () {
    var ov147 = el("modalOverlay");
    if (ov147 && !ov147.hidden) {
      var m147 = ov147.querySelector(".modal");
      if (m147 && m147.className.indexOf("preset-wide") >= 0) applyPresetModalWidth147();
    }
  });
  on("btnUseSuggested", "click", function () {
    if (!lastSimulation || !lastSimulation.suggested) return;
    /* v3.9.61: the button runs the preview pick when one is tapped,
       otherwise the suggestion — the label already says which. */
    var eng = previewChoice || lastSimulation.suggested;
    selectEngine(eng);
    log((previewChoice && previewChoice !== lastSimulation.suggested ? "Layout preview choice accepted: " : "Mode suggestion accepted: ") + engineLabel(eng) + ".");
  });
  /* v3.10.28 (W5a): the length suggestion's steppers + Use button. */
  on("btnLengthMinus", "click", function () { lengthSuggestStep(-1); });
  on("btnLengthPlus", "click", function () { lengthSuggestStep(1); });
  on("btnUseLength", "click", function () { useLengthSuggestion(); });
  ["chkKidsNesting", "chkReuseArtboard", "chkShortPantLeft", "chkShortPantRight", "chkTrouserLeft", "chkTrouserRight"].forEach(function (id) {
    on(id, "change", function () { scheduleFabricEstimate(); updateMoreLabels(); });
  });
  on("chkReuseArtboard", "change", function () { renderReuseNote(); }); /* v3.10.27 (W8): the artboard-height note shows only while Reuse is ticked */
  /* v3.8.4: language + theme pickers moved into the Settings dropdown
     (gear icon) — the top-of-panel selects are gone, one settings
     control only. The values are still remembered on this computer. */
  applyLanguage();
  applyTheme();
  /* v3.9.46: header theme switcher — the icon dots are the only theme control. */
  document.querySelectorAll("[data-theme-set]").forEach(function (b) {
    b.addEventListener("click", function () {
      /* v3.10.92 (UI Colour picker): picking a theme dot restores that
         theme's own accent — the custom override is cleared (memory +
         storage) before the theme applies. */
      uiColor = null; store("m1jersey_uicolor", null);
      setTheme(b.getAttribute("data-theme-set"));
      log("Theme changed: " + b.getAttribute("data-theme-set") + ".");
    });
  });
  /* v3.10.92 (UI Colour picker): live `input` (not `change`) so the panel
     recolours while dragging the picker; saved at once, so it survives
     a reload; applied through applyTheme, which sets the inline
     --brand (+ --brand-ink). */
  var picker = document.getElementById("uiColorPicker");
  if (picker) picker.addEventListener("input", function () {
    uiColor = validUiColor(picker.value) || null;
    store("m1jersey_uicolor", uiColor);
    applyTheme();
  });
  /* v3.9.46: "i" icons beside the Read buttons — tapping one pins its
     explanation bubble open (phones have no hover); hovering shows it on
     desktop via CSS. Tapping elsewhere closes it. */
  document.querySelectorAll(".info-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var tip = btn.parentElement.querySelector(".info-tip");
      if (!tip) return;
      var wasOpen = tip.classList.contains("show");
      document.querySelectorAll(".info-tip.show").forEach(function (t) { t.classList.remove("show"); });
      document.querySelectorAll(".info-btn[aria-expanded='true']").forEach(function (x) { x.setAttribute("aria-expanded", "false"); });
      if (!wasOpen) { tip.classList.add("show"); btn.setAttribute("aria-expanded", "true"); }
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".read-wrap")) {
      document.querySelectorAll(".info-tip.show").forEach(function (t) { t.classList.remove("show"); });
      document.querySelectorAll(".info-btn[aria-expanded='true']").forEach(function (x) { x.setAttribute("aria-expanded", "false"); });
    }
  });
  /* v3.9.46: "More options" buttons (mobile layout) — each shows or hides
     the rest of its engine area, and names what is switched on inside it. */
  function moreState(which) {
    var bits = [];
    if (which === "classic-more" && el("chkKidsNesting") && el("chkKidsNesting").checked) bits.push("Kids Nesting on");
    document.querySelectorAll("#" + which + " .extra-toggle").forEach(function (cb) { if (cb.checked) bits.push(cb.getAttribute("data-extra") + " on"); });
    return bits.join(", ");
  }
  function updateMoreLabels() {
    document.querySelectorAll("[data-more]").forEach(function (btn) {
      var label = btn.querySelector("span");
      if (!label) return;
      var st = moreState(btn.getAttribute("data-more"));
      label.textContent = st ? ("More options — " + st) : "More options";
    });
  }
  document.querySelectorAll("[data-more]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var area = el(btn.getAttribute("data-more"));
      var willOpen = !area.classList.contains("open");
      area.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      equalSideCards();
    });
  });
  window.addEventListener("resize", equalSideCards);
  updateMoreLabels();
  equalSideCards();
  /* v3.6: DPI + format choices are remembered across runs. */
  applyStoredFormatPrefs();
  applyStoredViewPrefs(); // v3.8.96 (S4-L3): Classic view, engine pick, Step-by-step survive a reload
  /* v3.10.82 (P4-Defaults, section audit): a fresh load never applied the saved defaults — Reset layered them in memory only and then cleared the stored settings, so a reload after Reset lost them. When the stored settings are gone (the post-Reset state) the saved defaults layer over the fresh-load defaults here, exactly as Reset does; when stored settings exist (a normal reload) they stand and the last session wins — the saved copy is the Reset target, not a load target, so a per-order client/folder is never snapped back. */
  /* v3.10.132 (fourth re-pass P3-12): layer the saved defaults per
     display key — a stored key wins for its own value only, so one
     fresh choice after Reset no longer clobbers or drops the others.
     The flag is reset right after this block; Reset's own layering
     call does not set it, so Reset still layers fully. */
  m1MergeDisplayPerKey = true;
  /* v3.10.139 (seventh re-pass P2-4, defence in depth): a corrupt saved
     defaults key used to throw out of applyUserDefaults here and abort
     the rest of init — every button wired after this point (including
     START and Reset) was never wired, and the panel looked loaded but
     was dead. A layering failure now logs and lets boot continue, so
     the panel always reaches a working state. */
  try {
  if (!loadStored("m1jersey_settings", null)) {
    if (applyUserDefaults(loadUserDefaults())) {
      applyMediaInputs(); renderFabricRow(); renderMedia(); renderStats();
    }
  } else if (loadUserDefaults()) {
    /* v3.10.122 (re-pass2 P2-2): a settings save after Reset recreates m1jersey_settings, which used to switch the layering above off for good even though no display key was ever stored again — the layered values were lost on the next reload. Layer the saved defaults' display values for each display key with no stored value (v3.10.132 P3-12: the all-or-nothing gate is gone); the stored settings stand (the last session wins for settings, blood and design), so only the display half is layered here. */
    if (applyUserDefaults(loadUserDefaults(), true)) {
      applyMediaInputs(); renderFabricRow(); renderMedia(); renderStats();
    }
  }
  } catch (eBootDefaults139) { try { console.warn("Saved defaults could not be layered at boot — fresh-load defaults stand.", eBootDefaults139); } catch (eW139) {} }
  m1MergeDisplayPerKey = false;
  /* v3.10.52 (Restore-on-load): the OG's guard + M1's load behaviour —
     install the compact resize guard, listen for drag resizes while
     compact, and restore the stored view on load (closed in compact →
     reopen in compact, Md., 2026-11-29; the OG forces full on load). */
  m1InstallCompactResizeGuard();
  window.addEventListener("resize", m1FitCompactHeight);
  m1ApplyView(m1StoredViewCompact());
  /* v3.9.46: Format card toggle buttons — click toggles .is-on and saves. */
  document.querySelectorAll(".fmt-option[data-fmt]").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = b.classList.toggle("is-on");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      saveFormatPrefs();
    });
  });
  on("numDpi", "change", saveFormatPrefs);
  /* v3.10.0: AI save-option checkboxes — a change stores the choice. */
  on("chkAiEmbedLinks", "change", saveAiSaveOpts);
  on("chkAiPdfCompatible", "change", saveAiSaveOpts);
  on("chkOutlineText", "change", saveOutlineOpt);

  function bindRatioEdit(textId, btnId, defaultText, label, storeKey) {
    var ta = el(textId), btn = el(btnId), editing = false;
    if (btn) btn.addEventListener("click", function () {
      if (!editing) {
        ta.readOnly = false; ta.classList.add("editing"); btn.textContent = "Save"; editing = true;
        setStatus(label + " editing — change the numbers, then press Save.", 0);
      } else {
        var r = parseRatios(ta.value);
        if (!Object.keys(r.map).length) r.errors.push("no valid ratio lines — Load restores the defaults");
        if (r.errors.length) {
          setStatus(label + " has errors: " + r.errors.join("; "), 0);
          log(label + " save failed: " + r.errors.join("; "));
          return;
        }
        ta.readOnly = true; ta.classList.remove("editing"); btn.textContent = "✎ Edit"; editing = false;
        store(storeKey, ta.value);
        var w = ratioWarnings(r.map);
        setStatus(label + " saved (" + Object.keys(r.map).length + " sizes)." + (w.length ? " ⚠ " + w.join("; ") : ""), 0);
        log(label + " saved.");
        if (w.length) log("Ratio warnings: " + w.join("; "));
        updateRatioWarn(); // v3.8.39 (M16): a corrected row clears its flag, a kept suspect row keeps it
        scheduleFabricEstimate();
      }
    });
  }
  function bindRatioLoad(textId, btnId, defaultText, label, storeKey) {
    on(btnId, "click", function () {
      // Loading the defaults wipes any correction made in the table —
      // ask first when the table differs (m6).
      if (el(textId).value !== defaultText && typeof window.confirm === "function" &&
          !window.confirm("Load the default " + label + " table? Your current table will be replaced.")) return;
      el(textId).value = defaultText;
      store(storeKey, defaultText);
      var r = parseRatios(defaultText);
      setStatus(label + " loaded (" + Object.keys(r.map).length + " sizes).", 0);
      log(label + " loaded from defaults.");
      updateRatioWarn(); // v3.8.39 (M16): loading the defaults re-shows the unverified-rows flag
      scheduleFabricEstimate();
    });
  }
  bindRatioEdit("txtSizeRatios", "btnEditLeft", defaultLeft, "Size Ratios", "m1jersey_ratios_left");
  bindRatioEdit("txtAORatios", "btnEditRight", defaultRight, "AO Ratios", "m1jersey_ratios_right");
  bindRatioLoad("txtSizeRatios", "btnLoadLeft", defaultLeft, "Size Ratios", "m1jersey_ratios_left");
  bindRatioLoad("txtAORatios", "btnLoadRight", defaultRight, "AO Ratios", "m1jersey_ratios_right");

  on("btnPlayerList", "click", function () {
    // Always a blank row — never the sample. After "Clear all", this
    // button used to resurrect the 15 sample players (M3).
    roster.push({ name: "", num: "", size: settings.defaultSize || "M", sleeve: "Half", blood: "", sPant: false, trouser: false, comment: "", disabled: false });
    renderTable();
    /* v3.8 (L8): focus the new row's first input directly — the old code
       assumed exactly 6 inputs per row (rows[length-6]) and broke if a
       column was ever added or removed. */
    var lastRowInput = document.querySelector("#tblRoster tbody tr:last-child input");
    if (lastRowInput) lastRowInput.focus();
    setStatus("New player row added.", 0);
  });

  // The pasted list survives opening the Preview (m4): the preview
  // modal replaces the textarea, so the text is saved first and restored
  // when the Creator is opened again.
  function openCsvCreator() {
    var ocrNote = ocrAvailable()
      ? '<p class="note">Photo reading is built in (offline, beta): choose a clear photo of a printed or handwritten list and the text lands in the box below — check it before you import.</p>'
      : '<p class="note">Photo reading needs the OCR files (client/lib in this extension). If the photo button is missing, re-install the extension.</p>';
    /* v3.8.110 (Category A, row disable): the preview table carries a
       checkbox per row, like the original's CSV Creator. Unchecking a row
       disables it: the row stays visible, greyed (class disabled-row, like
       the roster table), and is excluded from the List Summary, the load
       and every risk count, until it is checked again. A toggle flips the
       flag on the shared parsed object and re-renders this modal, so the
       summary, the greyed rows and the load buttons always agree — the
       buttons close over parsed, and importParsed() drops disabled rows.
       Only the first 20 rows are shown (as before), so only those rows can
       be disabled here; rows past 20 load enabled, exactly as before.
       The "Parsed N rows" line still counts what was parsed (with the
       disabled count named when any are disabled); the List Summary and
       the "✓ Parsed" line count what will load. */
    function showImportPreview(parsed, pasteKey) {
      /* v3.9.63 (messy-list paste): the same preview serves the messy list —
         pasteKey names the stored paste the load buttons clear ("m1jersey_csv_paste"
         for the CSV box, "m1jersey_messy_paste" for the messy box); the
         default keeps every existing caller unchanged. */
      pasteKey = pasteKey || "m1jersey_csv_paste";
      var sum = previewSummary(parsed.rows);
      var html = "";
      if (parsed.rows.length) {
        /* v3.8.8: the preview is the original's 9-column table with its
           List Summary and "Parsed N rows" lines — Bangla comments and
           "30i"-style numbers are shown exactly as pasted. v3.8.110 adds
           the Use checkbox as the first column. */
        html += "<p>Parsed " + parsed.rows.length + " rows" + (sum.disabled ? " (" + sum.disabled + " disabled — excluded from the load)" : "") + ". Review preview before Done.</p>" +
          "<p>List Summary: Total Player: " + sum.total + " | Full Sleeve: " + sum.full + " | Half Sleeve: " + sum.half +
          " / Blood: " + sum.blood + " | Short Pant: " + sum.sPant + " | Trouser: " + sum.trouser + " | Age Size: " + sum.ageSize + " | Risk: " + sum.risk + "</p>" +
          "<table class=\"preview-table\"><thead><tr><th>Use</th><th>Name</th><th>Number</th><th>Size</th><th>Sleeve</th><th>Blood</th><th>ShortPant</th><th>Trouser</th><th>Comment</th><th>Status</th></tr></thead><tbody>" +
          parsed.rows.slice(0, 20).map(function (p, i) { return "<tr" + (p.disabled ? " class=\"disabled-row\"" : "") + "><td><input type=\"checkbox\" data-preview-disable=\"" + i + "\"" + (p.disabled ? "" : " checked") + " title=\"" + (p.disabled ? "Enable this row (include it in the load)" : "Disable this row (exclude it from the load, keep it visible)") + "\"></td><td>" + escapeHtml(p.name) + "</td><td>" + escapeHtml(p.num) + "</td><td>" + escapeHtml(p.size) + "</td><td>" + escapeHtml(p.sleeve) + "</td><td>" + escapeHtml(p.blood || "") + "</td><td>" + (p.sPant ? "Yes" : "") + "</td><td>" + (p.trouser ? "Yes" : "") + "</td><td>" + escapeHtml(p.comment || "") + "</td><td>" + escapeHtml(previewRowStatus(p)) + "</td></tr>"; }).join("") +
          "</tbody></table>" + (parsed.rows.length > 20 ? "<p class=\"note\">…and " + (parsed.rows.length - 20) + " more.</p>" : "") +
          "<p>✓ Parsed " + sum.total + " rows" + (sum.disabled ? " (" + sum.disabled + " disabled)." : ".") + "</p>"; /* v3.8 (H6): pasted names escaped */
      } else html += "<p>No players found in the pasted text.</p>";
      if (parsed.errors.length) {
        html += "<p class=\"note\" style=\"color:#c0392b\">Skipped " + parsed.errors.length + " line(s) — nothing was dropped silently:</p><ul>" +
          parsed.errors.slice(0, 10).map(function (e) { return "<li>Line " + e.line + ": " + escapeHtml(e.text) + " — " + escapeHtml(e.reason) + "</li>"; }).join("") + "</ul>"; /* v3.8 (H6) */
      }
      openModal("Import preview", html, [
        { label: "Use these rows", onClick: function () { store(pasteKey, ""); importParsed(parsed, true); closeModal(); } },
        { label: "Add to list", onClick: function () { store(pasteKey, ""); importParsed(parsed, false); closeModal(); } },
        { label: "Discard", onClick: function () { closeModal(); } },
        { label: "Back to paste", onClick: function () { openCsvCreator(); } }
      ]);
      // Wire the per-row checkboxes AFTER the modal is in the DOM — a
      // toggle flips the row's flag and re-renders, so the List Summary
      // updates live. (Precedent: the Parser rules modal wires
      // [data-delete-recipe] the same way.)
      Array.prototype.forEach.call(el("modalBody").querySelectorAll("input[data-preview-disable]"), function (box) {
        box.addEventListener("change", function () {
          parsed.rows[parseInt(box.getAttribute("data-preview-disable"), 10)].disabled = !box.checked;
          showImportPreview(parsed);
        });
      });
    }
    openModal("CSV Creator", '<p class="note">ONE Player Per Line : Name-Number-Size-F/H-Blood Group(Optional).<br>Body size : 1Y-14Y or XS-6XL — comma lists still work too.<br>Sleeve is optional: if every typed sleeve is Half, the rest are Full (and the other way round); if both are typed, the rest stay blank for you to pick.</p>' +
      '<p class="csv-example"><span class="csv-example-label">example :</span><br>Minhaz-10-XL-H-B+<br>Rakib-09-L-Hf</p>' + ocrNote + '<textarea id="csvPaste" placeholder="Minhaz-10-XL-H-B+"></textarea><input type="file" id="ocrFile" accept="image/*" hidden>' +
      /* v3.9.63 (messy-list paste): a second box for a messy list — names,
         numbers and sizes in any order, one player per line. Lines without
         a size or a number are listed in the preview, never added. Sleeve
         defaults to Half and blood to blank, both editable in the list
         afterwards. The box is stored on this computer like the CSV box,
         so "Back to paste" restores it. */
      '<p class="note">Messy list — names, numbers and sizes in any order, one player per line. Lines without a size or a number are listed, never added. Sleeve defaults to Half and blood to blank. Hyphen lines (Name-Number-Size-F/H-Blood) work here too, and their sleeves follow the list — all Half typed means the rest are Full, and the other way round.</p>' +
      '<textarea id="messyPaste" placeholder="RAFI KHAN 7 M"></textarea>', [
      { label: "Preview list", onClick: function () {
        store("m1jersey_csv_paste", el("csvPaste").value);
        showImportPreview(parseRosterText(el("csvPaste").value));
      } },
      /* v3.9.63 (messy-list paste): the messy list feeds the same import
         preview (Use these rows / Add to list / Discard) through the
         stricter parseMessyList — size AND number required, never
         defaulted. An empty box says so instead of previewing nothing. */
      { label: "Preview messy list", onClick: function () {
        var t = el("messyPaste") ? el("messyPaste").value : "";
        if (!t.trim()) { setStatus("Paste a messy list first — names, numbers and sizes in any order, one player per line.", 0); return; }
        store("m1jersey_messy_paste", t);
        showImportPreview(parseMessyList(t), "m1jersey_messy_paste");
      } },
      { label: "Read list from photo (beta)", onClick: function () {
        if (!ocrAvailable()) { setStatus("OCR files are not loaded in this panel — re-install the extension.", 0); return; }
        el("ocrFile").click();
      } },
      { label: "Download CSV", onClick: function () {
        // Download the pasted list when there is one — otherwise the
        // button silently exports the old roster (m5).
        var pasted = el("csvPaste") ? el("csvPaste").value : "";
        if (pasted.trim()) {
          var parsed = parseRosterText(pasted);
          if (parsed.rows.length) { downloadCsvFor(parsed.rows); return; }
          /* v3.8.92 (S4-M15): a non-empty paste that parses to 0 rows
             used to fall through to downloadCsv() below, so the operator
             pasted a list, pressed Download CSV, and got a different
             list's file with no warning — the m5 comment above only
             covers the parses-successfully case. Refuse instead: nothing
             is downloaded and the status says so. An empty paste box
             still downloads the current roster, exactly as before. */
          setStatus("The pasted list did not parse — nothing downloaded", 0);
          log("CSV download refused: the pasted list did not parse — nothing downloaded.");
          return;
        }
        downloadCsv();
      } },
      { label: "Load sample (15)", onClick: function () {
        // Loading the sample wipes the current list — ask first (m12).
        if (roster.length && typeof window.confirm === "function" &&
            !window.confirm("Load the 15-player sample? Your current list (" + roster.length + " player(s)) will be replaced.")) return;
        loadSample();
      } },
      { label: "Parser rules", onClick: function () { showParserRules(); } },
      { label: "Clear all", onClick: function () { roster = []; selectedRow = -1; /* v3.10.84 (P2-B12, section audit): Clear all must reset the selection too — the next blank row rendered with the selected-row class. */ renderTable(); setStatus("Cleared.", 0); scheduleFabricEstimate(); /* v3.10.112 (DC-P3-25, deep check): "Clear all" used to clear only the roster and leave the pasted text in the box — the label means all of it, so the paste boxes are cleared too, with their stored copies. */ if (el("csvPaste")) el("csvPaste").value = ""; if (el("messyPaste")) el("messyPaste").value = ""; store("m1jersey_csv_paste", ""); store("m1jersey_messy_paste", ""); } }
    ]);
    // Restore the pasted list saved before the Preview (m4).
    var savedPaste = loadStored("m1jersey_csv_paste", "");
    if (savedPaste) el("csvPaste").value = savedPaste;
    /* v3.9.63 (messy-list paste): the messy box is restored the same way,
       from its own store, so "Back to paste" keeps it. */
    var savedMessy = loadStored("m1jersey_messy_paste", "");
    if (savedMessy) el("messyPaste").value = savedMessy;
    on("ocrFile", "change", function () {
      var file = el("ocrFile").files[0];
      if (!file) return;
      /* v3.8.109: save the pasted text before the modal closes — the
         callback re-opens the Creator, which restores the stored paste,
         so typed text that was never Previewed (m4 saves on Preview
         only) would otherwise be lost before the photo text is even
         added, and the append below would see an empty box. */
      store("m1jersey_csv_paste", el("csvPaste").value);
      closeModal();
      readPhotoList(file, function (text, err) {
        if (err) { setStatus(err, 0); log(err); openCsvCreator(); return; }
        openCsvCreator();
        /* v3.8.109: the photo text is ADDED to the paste box, never a
           silent replacement — a pasted list already in the box used to
           be destroyed with no undo. Nothing is loaded from it yet:
           the operator still checks the combined text and presses
           Preview list, so the review-before-load promise holds for
           both halves. The merged text is stored, so reopening the
           Creator keeps it (m4). */
        var before109 = el("csvPaste").value;
        var lines109 = text.split(/\n/).filter(function (l) { return l.trim(); }).length;
        if (before109.trim()) {
          el("csvPaste").value = before109.replace(/\s+$/, "") + "\n" + text;
          setStatus("Photo read — added below your pasted text, check it, then Preview list.", 0);
          log("Photo read: " + lines109 + " line(s) added below the pasted text.");
        } else {
          el("csvPaste").value = text;
          setStatus("Photo read — check the text, then Preview list.", 0);
          log("Photo read: " + lines109 + " lines.");
        }
        store("m1jersey_csv_paste", el("csvPaste").value);
      });
    });
  }
  on("btnCsvCreator", "click", openCsvCreator);

  /* v3.9.50 (folder-picker timeout): the typed-folder fallback, shared by
     the picker error path and the waiting-modal Cancel — factored out of
     the btnSaveFolder handler so both paths open the same modal. The
     typed folder is stored and becomes the output root for the next run,
     exactly as before. */
  function openTypedFolderFallback(reason) {
    openModal("Save Folder", '<p>Illustrator could not open a folder picker (' + reason + ').<br>Type a folder name (it will be created on your Desktop):</p><input type="text" id="folderName" value="M1Jersey_Output" style="width:100%">', [
      { label: "Use this folder", onClick: function () {
        var v = el("folderName").value.trim() || "M1Jersey_Output";
        saveFolder = "Desktop/" + v.replace(/[\\/:*?"<>|]/g, "_");
        store("m1jersey_save_folder", saveFolder);
        setStatus("Output folder set.", 0); log("Output folder: " + saveFolder); closeModal();
      } }
    ]);
  }

  on("btnSaveFolder", "click", function () {
    /* v3.9.50 (folder-picker timeout, live 2026-11-24): choosing a folder
       is user-paced — the Illustrator dialog stays open as long as the
       operator needs — so this call is exempt from the 15 s bridge
       timeout (timeoutMs null = no timer) and the panel shows a waiting
       modal with a Cancel that abandons the wait. A folder picked after
       a cancelled wait is ignored by callJsx's settled guard and never
       overwrites the output root; the underlying evalScript cannot be
       aborted, only its late result discarded. */
    var cancelPick = null;
    function closeWaitModal() { modalCloseHook = null; closeModal(); }
    function abandonFolderWait(openFallback) {
      /* The Cancel button and the modal X / Esc / overlay-close both land
         here. The X path keeps it a plain cancel (folder unchanged, no
         fallback modal — like "No folder chosen."); the Cancel button
         opens the typed-folder fallback. */
      if (cancelPick) { cancelPick(); cancelPick = null; }
      closeWaitModal();
      setStatus("Folder pick cancelled — output folder unchanged.", 0);
      if (openFallback) openTypedFolderFallback("Folder pick cancelled before a folder was chosen.");
    }
    setStatus("Waiting for folder choice… Choose a folder in the Illustrator dialog.", 0);
    openModal("Choose a folder in Illustrator", "<p>Waiting for the folder dialog in Illustrator… Pick a folder there.</p><p class=\"note\">If the dialog does not appear, cancel here and type a folder name instead — it will be created on your Desktop.</p>", [
      { label: "Cancel — type a folder name instead", onClick: function () { abandonFolderWait(true); } }
    ], true);
    modalCloseHook = function () { abandonFolderWait(false); };
    try {
      cancelPick = callJsx("M1JerseyPickFolder", { saveFolder: saveFolder }, function (out) {
        cancelPick = null;
        closeWaitModal();
        if (out && out.ok && out.path) {
          saveFolder = out.path;
          store("m1jersey_save_folder", saveFolder);
          setStatus("Output folder set.", 0);
          log("Output folder: " + saveFolder);
        } else if (out && out.message === "No folder chosen.") {
          setStatus("Folder picker cancelled — output folder unchanged.", 0);
        } else {
          openTypedFolderFallback(out && out.message ? out.message : "bridge unavailable");
        }
      }, { timeoutMs: null, label: "M1JerseyPickFolder" });
    } catch (e) {
      /* evalScript itself threw (bridge unavailable) — a genuine failure,
         so the typed-folder fallback still opens instead of leaving the
         waiting modal stuck. */
      cancelPick = null;
      closeWaitModal();
      openTypedFolderFallback("bridge unavailable: " + e.message);
    }
  });

  /* v3.8.4 (D): Settings is a DROPDOWN from the gear (like the
     * original's screenshot 27). The old settings modal is gone — one
     * settings control only. Run settings and the Bangla Composer are
     * items in it, opened as modals. "Free Forever" opens its own
     * Free Forever modal (it replaces the original's "Activate
     * License"); "About this version" opens About — the panel has
     * no update server and no licence check. */
  on("btnSettings", "click", toggleSettingsMenu);
  document.querySelectorAll("[data-close-menu]").forEach(function (b) {
    b.addEventListener("click", function () {
      var menu = el("settingsMenu"); if (menu) menu.hidden = true;
      var gear = el("btnSettings"); if (gear) gear.setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("click", function (e) {
    var menu = el("settingsMenu");
    if (!menu || menu.hidden) return;
    if (e.target === el("btnSettings") || menu.contains(e.target)) return;
    menu.hidden = true;
    var gear = el("btnSettings"); if (gear) gear.setAttribute("aria-expanded", "false");
  });
  document.querySelectorAll("#settingsMenu [data-menu]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var which = btn.getAttribute("data-menu");
      /* v3.9.94 (E-P3d): unreachable language-submenu branch removed — no menu item opens it. */
      el("settingsMenu").hidden = true;
      if (which === "run") openRunSettings();
      /* v3.10.113 (DC-P3-28, deep check): Session reload - re-reads the stored settings, re-renders the panel and re-scans the document, the same work a panel reopen does, without closing Illustrator. Blocked while a run is in flight; the roster is the operator's work, so it is never reset. */
      else if (which === "reload") reloadSession();
      /* v3.10.111 (DC-P3-22, deep check): Tutorials just opened Help under another name — it now opens its own Tutorials steps. */
      else if (which === "tutorials") openTutorialsModal();
      else if (which === "bijoy") openBanglaComposer();
      /* v3.10.112 (DC-P3-24, deep check): "Check for Updates" performed no check — there is no update server to check against, so the item is honestly named "About this version" now and opens About. */
      else if (which === "updates") openModal("About this version", aboutHtml(), []);
      /* v3.10.112 (DC-P3-23, deep check): Free Forever just opened About under another name — it now opens its own Free Forever modal. */
      else if (which === "free") openFreeForeverModal();
      else if (which === "help") openHelpModal();
      else if (which === "about") openModal("About", aboutHtml(), []);
      /* v3.10.111 (DC-P3-21, deep check): Contact only showed a toast — it now opens the M1 Shop Facebook Page in the browser, with a toast saying so. */
      else if (which === "contact") { window.open("https://www.facebook.com/Mob1.shop", "_blank"); showToast("Opening the M1 Shop Facebook Page."); }
    });
  });
  document.querySelectorAll("#settingsMenu [data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lang = btn.getAttribute("data-lang"); store("m1jersey_lang", lang); applyLanguage();
      el("settingsMenu").hidden = true;
      log("Language: " + (lang === "bn" ? "Bangla" : "English") + ".");
    });
  });
  /* v3.9.86 (D1, deep audit Phase 2 fix 22): Escape closes the Settings
     * menu too — closeCards() never touched it, so the menu stayed open.
     * One helper hides the menu and resets the gear, so the Escape path
     * cannot drift from the gear toggle. */
  function closeSettingsMenu() {
    var menu = el("settingsMenu");
    if (menu) menu.hidden = true;
    var gear = el("btnSettings");
    if (gear) gear.setAttribute("aria-expanded", "false");
  }
  function toggleSettingsMenu() {
    var menu = el("settingsMenu");
    if (!menu) return;
    menu.hidden = !menu.hidden;
    var gear = el("btnSettings");
    if (gear) gear.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
    if (!menu.hidden) {
      /* v3.9.46: opening Settings closes every tool card — only one
         floating layer is on top at a time (the menu is z-index 150). */
      closeCards();
    }
  }
  function openRunSettings() {
    var kidsOpts = ["", "1Y", "2Y", "3Y", "4Y", "5Y", "6Y", "7Y", "8Y", "9Y", "10Y", "11Y", "12Y", "13Y", "14Y"].map(function (s) { /* v3.8.43 (L7): 13Y/14Y added — the dropdown now matches the 1Y-14Y kids range Help already states (CANONICAL_SIZES) */
      return '<option value="' + s + '"' + (settings.defaultSize === s ? " selected" : "") + '>' + (s || "None (M)") + "</option>";
    }).join("");
    var pantOpts = '<option value=""' + (PANT_PRESETS[Object.keys(PANT_PRESETS).find(function (s) { return PANT_PRESETS[s] === settings.shortPantLen; })] == null ? " selected" : "") + '>Custom (use the number)</option>' + Object.keys(PANT_PRESETS).map(function (s) {
      return '<option value="' + s + '"' + (settings.shortPantLen === PANT_PRESETS[s] ? " selected" : "") + '>' + s + " (" + PANT_PRESETS[s] + " in)</option>";
    }).join("");
    var trouOpts = '<option value=""' + (TROUSER_PRESETS[Object.keys(TROUSER_PRESETS).find(function (s) { return TROUSER_PRESETS[s] === settings.trouserLen; })] == null ? " selected" : "") + '>Custom (use the number)</option>' + Object.keys(TROUSER_PRESETS).map(function (s) {
      return '<option value="' + s + '"' + (settings.trouserLen === TROUSER_PRESETS[s] ? " selected" : "") + '>' + s + " (" + TROUSER_PRESETS[s] + " in)</option>";
    }).join("");
    /* v3.9.75 (D5): the Roll width takes the current preview unit too —
       same conversion as the Fabric row, so 160 in Centimeter mode saves
       ~63 in instead of the silent 24-in clamp. The label names the unit
       and its range in that unit; Short Pant / Trouser below stay inches. */
    /* v3.10.2: the modal's numbers pressed into settings — shared by
       "Save settings" and "Save current settings as my defaults", so
       the saved copy always holds the numbers on screen. */
    function applySettingsModal() {
      var rollRaw = parseFloat(el("setRoll").value);
      setFabricWidthIn(arrangeUnitToIn(rollRaw)); /* v3.10.10 (P-B1): the modal's Roll width is the Media width too. v3.10.78 (P3-B4): an empty Roll width parses to NaN and the helper keeps the stored width — no more silent jump to 63. */
      var pantPreset = el("setPantPreset").value, trouPreset = el("setTrouPreset").value;
      settings.shortPantLen = PANT_PRESETS[pantPreset] != null ? PANT_PRESETS[pantPreset] : Math.min(30, Math.max(4, parseFloat(el("setPant").value) || 12));
      settings.trouserLen = TROUSER_PRESETS[trouPreset] != null ? TROUSER_PRESETS[trouPreset] : Math.min(48, Math.max(10, parseFloat(el("setTrou").value) || 30));
      settings.defaultSize = el("setKidsPreset").value || "M";
      saveSettings();
      renderFabricRow(); /* v3.9.58: the modal's Roll width is the same setting as the Fabric row — keep them in sync */
      applyMediaInputs(); /* v3.10.10 (P-B1): and the same setting as the Media width */
    }
    var rollUnitName = { in: "inches", m: "Meter", cm: "Centimeter", yd: "Yard", ft: "Feet" }[previewUnit] || "inches";
    var rollRange = unitRange(24, 120);
    var rollMin = rollRange.min;
    var rollMax = rollRange.max;
    var rollStep = rollRange.step;
    openModal("Run Settings", '<p class="note">Saved on this computer only. These numbers go into every run.</p>' +
      '<p class="note" id="userDefaultsNote">' + userDefaultsNoteText() + '</p>' +
      '<p>Roll width (' + rollUnitName + ', ' + rollMin + "\u2013" + rollMax + '): <input type="number" id="setRoll" value="' + arrangeFmtUnit(arrangeInToUnit(settings.rollWidthIn)) + '" min="' + rollMin + '" max="' + rollMax + '" step="' + rollStep + '"></p>' +
      '<p class="note">Roll width is used by all four engines when they work out the yards.</p>' +
      '<p>Short Pant length, adult (inches): <input type="number" id="setPant" value="' + settings.shortPantLen + '" min="4" max="30"> preset: <select id="setPantPreset">' + pantOpts + "</select></p>" +
      '<p>Trouser length, adult (inches): <input type="number" id="setTrou" value="' + settings.trouserLen + '" min="10" max="48"> preset: <select id="setTrouPreset">' + trouOpts + "</select></p>" +
      '<p>Kids-size preset \u2014 size of new player rows: <select id="setKidsPreset">' + kidsOpts + "</select></p>" +
      '<p class="note">Kids lengths are worked out from the adult ones (Short Pant \u00d7 0.66, Trouser \u00d7 0.6). Preset lengths are estimates \u2014 check them against your cutting table.</p>', [
      { label: "Save settings", onClick: function () {
        applySettingsModal();
        setStatus("Settings saved.", 0); log("Settings saved: roll " + settings.rollWidthIn + " in, Short Pant " + settings.shortPantLen + " in, Trouser " + settings.trouserLen + " in, new-row size " + settings.defaultSize + ".");
        closeModal(); scheduleFabricEstimate();
      } },
      { label: "Save current settings as my defaults", onClick: function () {
        /* v3.10.2: apply the numbers typed in this modal first, so the
           saved copy holds what the user sees — a changed Roll width
           that was never pressed into "Save settings" is not silently
           saved as the old one. The modal stays open. */
        applySettingsModal();
        saveUserDefaults();
        var note = el("userDefaultsNote"); if (note) note.textContent = userDefaultsNoteText();
        scheduleFabricEstimate();
      } },
      { label: "Forget my defaults", onClick: function () {
        /* v3.10.2: clears the saved-defaults key only — the current
           settings stay as they are, and Reset goes back to plain
           fresh-load defaults. The modal stays open. */
        forgetUserDefaults();
        var note = el("userDefaultsNote"); if (note) note.textContent = userDefaultsNoteText();
      } }
    ]);
  }
  function openBanglaComposer() {
    openModal("Bangla Composer (Unicode \u2192 Bijoy)",
      '<p>Offline. Type Unicode Bangla on the left, Generate Bijoy, copy the right box into Illustrator with a Bijoy font (e.g. SutonnyMJ).</p>' +
      '<p class="note">Covers common letters, vowel signs and conjuncts (kta = k&t, kha-joined = k&S, jna = j&F, reph, ra-phala, ya-phala). NOT covered: ri/rr letters (passed through unchanged) and uncommon conjuncts \u2014 they may need manual fixing. Always visually check spelling and conjuncts before use.</p>' +
      '<textarea id="bijoyIn" placeholder="\u0986\u09ae\u09bf \u09b6\u09be\u0995\u09bf\u09b2" style="height:60px"></textarea>' +
      '<div class="row"><button type="button" id="btnBijoyGenerate">Generate Bijoy</button><button type="button" id="btnBijoyCopy">Copy</button><button type="button" id="btnBijoyClear">Clear</button></div>' +
      '<textarea id="bijoyOut" placeholder="Bijoy text appears here \u2014 editable" style="height:60px"></textarea>', []);
    var bijoyGen = el("btnBijoyGenerate");
    if (bijoyGen) {
      bijoyGen.addEventListener("click", function () {
        el("bijoyOut").value = unicodeToBijoy(el("bijoyIn").value);
        setStatus("Bijoy generated \u2014 check the spelling and conjuncts before you use it.", 0);
        log("Bangla Composer: generated Bijoy for " + el("bijoyIn").value.length + " character(s).");
      });
      on("btnBijoyCopy", "click", function () {
        var out = el("bijoyOut");
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out.value);
          else { out.select(); document.execCommand("copy"); }
          setStatus("Bijoy text copied.", 0);
        } catch (e) { out.select(); setStatus("Copy failed \u2014 select the right box and copy it by hand.", 0); }
      });
      on("btnBijoyClear", "click", function () { el("bijoyIn").value = ""; el("bijoyOut").value = ""; });
    }
  }

  /* v3.9.46 (UI rebuild): Manual Layer Mapping is a FLOATING CARD now
     (the fourth tool card, under the tab row) — not a modal. The card's
     static shell (role grid, readout, target layer, warnings) lives in
     index.html; this wires it once and re-reads the mapping from
     Illustrator on every open. The mapping itself is unchanged: click a
     role to rename the selection to M1's exact layer name for that role.
     (Mockup note: the mockup drew role DROPDOWNS, but a dropdown cannot
     rename a selection — the role buttons are the real, working control,
     kept; the card otherwise matches the mockup, including the Auto catch
     button, which re-reads the mapping from Illustrator.) */
  var mappingMapped = loadStored("m1jersey_role_mapping", {});
  if (!mappingMapped || typeof mappingMapped !== "object") mappingMapped = {};
  var mappingFailed = {}; // role -> true when the last attempt for it failed (this panel session only)
  var mappingWired = false;
  function mappingDotClass(role) {
    if (mappingMapped[role]) return "dot-green";
    if (mappingFailed[role]) return "dot-red";
    return "dot-yellow";
  }
  function mappingRoleButtons() {
    return M1_ROLES.map(function (r) {
      return '<button type="button" class="role-btn" data-role="' + r.key + '"><span class="map-dot ' + mappingDotClass(r.key) + '"></span>' + escapeHtml(r.label) + (mappingMapped[r.key] ? " \u2713 mapped" : "") + "</button>";
    }).join("");
  }
  function renderMappingGrid() {
    var grid = el("roleGrid");
    if (grid) grid.innerHTML = mappingRoleButtons();
  }
  function mappingPlaceholderLines(role, ph) {
    if (!ph || typeof ph !== "object") return [];
    var tag = role + "_";
    return [
      "Number text \u2192 " + (ph.number ? tag + "NUMBER [content: " + ph.number + "]" : "NOT FOUND"),
      "Name text \u2192 " + (ph.name ? tag + "NAME [content: " + ph.name + "]" : "NOT FOUND"),
      "Blood text \u2192 " + (ph.blood ? tag + "BLOOD [content: " + ph.blood + "]" : "NOT FOUND")
    ];
  }
  function renderMapReadout(mappedList) {
    var box = el("mapReadout");
    if (!box) return;
    var lines = [];
    (mappedList || []).forEach(function (m) {
      if (!m || !m.placeholders) return;
      mappingPlaceholderLines(m.role, m.placeholders).forEach(function (ln) { lines.push(m.role + " \u2014 " + ln); });
    });
    box.innerHTML = lines.map(function (ln) { return escapeHtml(ln); }).join("<br>");
  }
  /* Re-read the mapping from Illustrator and re-render the buttons
     (dots + ticks). verify = {role, message} checks a just-mapped role
     is really in the document afterwards — a claimed success the
     re-read cannot find turns the dot RED and says so loudly. */
  function refreshMapping(statusText, verify) {
    callJsx("M1JerseyGetMapping", {}, function (out) {
      var st = el("mapStatus");
      if (!out || !out.ok || !out.mapped) {
        if (st) st.textContent = "Could not read the mapping from Illustrator: " + (out && out.message ? out.message : "bridge unavailable") + " — the ticks below are from this computer, not the document.";
        renderMapReadout([]);
        renderMappingGrid();
        return;
      }
      var fresh = {};
      out.mapped.forEach(function (m) { fresh[m.role] = true; });
      mappingMapped = fresh; store("m1jersey_role_mapping", mappingMapped);
      renderMapReadout(out.mapped);
      renderMappingGrid();
      var dupWarn = "";
      try {
        var dupRoles = {};
        (out.duplicates || []).forEach(function (dup) { dupRoles[dup.role] = (dupRoles[dup.role] || 1) + 1; });
        var dupParts = Object.keys(dupRoles).map(function (r) {
          var lbl = r;
          for (var k = 0; k < M1_ROLES.length; k++) if (M1_ROLES[k].key === r) lbl = M1_ROLES[k].label;
          return lbl + " is mapped " + dupRoles[r] + " times";
        });
        if (dupParts.length) dupWarn = " WARNING: " + dupParts.join("; ") + " — a design was duplicated in Illustrator. Delete the extra copy, then Re-scan.";
      } catch (eDW) {}
      if (verify) {
        if (mappingMapped[verify.role]) {
          delete mappingFailed[verify.role]; renderMappingGrid();
          if (st) st.textContent = verify.message + dupWarn;
        } else {
          mappingFailed[verify.role] = true; renderMappingGrid();
          if (st) st.textContent = verify.message + " — BUT Illustrator still does not list this role afterwards. The rename may not have stuck (locked item, locked layer or parent group, or the item is nested inside another group). Select the item again and retry.";
        }
        return;
      }
      if (st) st.textContent = (statusText || ("Mapped roles read from Illustrator (" + out.mapped.length + " role(s)).")) + dupWarn;
    });
  }
  function wireMappingCardOnce() {
    if (mappingWired) return;
    mappingWired = true;
    var targetInput = el("mapTargetLayer");
    if (targetInput) targetInput.addEventListener("change", function () {
      var v = targetInput.value.trim() || "M1_NESTING";
      targetLayer = v; store("m1jersey_target_layer", v);
      setStatus("Nesting target layer: " + v + ".", 0);
    });
    var autoBtn = el("btnMapAutoCatch");
    if (autoBtn) autoBtn.addEventListener("click", function () { mappingFailed = {}; refreshMapping(); log("Auto catch layer names: re-read from Illustrator."); });
    var rescanBtn = el("btnMapRescan");
    if (rescanBtn) rescanBtn.addEventListener("click", function () { mappingFailed = {}; refreshMapping(); });
    /* Delegated click handling on the grid container: re-rendering the
       buttons (after every GetMapping re-read) cannot remove this
       listener, so the buttons keep working after the card opens. */
    var grid = el("roleGrid");
    if (grid) grid.addEventListener("click", function (ev) {
      var btn = (ev.target && ev.target.closest) ? ev.target.closest(".role-btn") : null;
      if (!btn || !grid.contains(btn)) return;
      var role = btn.getAttribute("data-role");
      function doMap(replace) {
        callJsx("M1JerseyMapRole", { role: role, replace: !!replace }, function (out) {
          var st = el("mapStatus");
          if (!out || !out.ok) {
            if (out && out.code === "DUPLICATE_ROLE") {
              if (typeof window.confirm === "function" && window.confirm(out.message)) { doMap(true); return; }
              if (st) st.textContent = "Kept the existing " + role + " mapping.";
              return;
            }
            mappingFailed[role] = true; renderMappingGrid();
            var msg = "Could not map " + role + ": " + (out && out.message ? out.message : "bridge unavailable");
            if (st) st.textContent = msg;
            setStatus("Mapping failed: " + (out && out.message ? out.message : "bridge error"), 0);
            log(msg);
            return;
          }
          delete mappingFailed[role];
          var doneMsg = out.message + ((out.warnings && out.warnings.length) ? " \u26a0 " + out.warnings.join(" ") : "");
          if (st) st.textContent = doneMsg + " — checking Illustrator…";
          log(doneMsg);
          refreshMapping(null, { role: role, message: doneMsg });
        });
      }
      doMap(false);
    });
  }
  on("btnManualMapping", "click", function () {
    var card = el("mappingCard");
    var opening = card.hidden;
    closeCards("mapping");
    card.hidden = !opening;
    el("btnManualMapping").setAttribute("aria-expanded", opening ? "true" : "false");
    if (opening) { mappingFailed = {}; wireMappingCardOnce(); renderMappingGrid(); refreshMapping(); }
  });

  /* v3.8.4 (A, C): ACTIVE PANEL and MEDIA CONTROL are FLOATING CARDS
     * under the top button row (like the original's screenshots 25/26).
     * The old Main/Media Control tab switch is gone — the main grid never
     * hides behind the cards, and the cards are the only front door for
     * these controls. Opening one closes the other. */
  function closeCards(except) {
    /* v3.9.46: four tool cards now — Active Panel, Media Control, Format
       and Manual Layer Mapping, all sheets under the tab row. */
    if (except !== "active") el("activeCard").hidden = true;
    if (except !== "media") el("mediaCard").hidden = true;
    if (except !== "format") el("formatCard").hidden = true;
    if (except !== "mapping") el("mappingCard").hidden = true;
    ["tabActive", "tabMedia", "tabFormat", "btnManualMapping"].forEach(function (id) {
      var t = el(id); if (t && (except !== "active" || id !== "tabActive") && (except !== "media" || id !== "tabMedia") && (except !== "format" || id !== "tabFormat") && (except !== "mapping" || id !== "btnManualMapping")) t.setAttribute("aria-expanded", "false");
    });
  }
  on("tabActive", "click", function () {
    var card = el("activeCard");
    var opening = card.hidden;
    closeCards("active");
    card.hidden = !opening;
    el("tabActive").setAttribute("aria-expanded", opening ? "true" : "false");
    /* v3.8.5 (P-M7): re-scan on every card open — a scan from load may
       name a different document than the one open now. */
    if (opening) { renderActiveCard(); scanDocument(true); }
  });
  on("tabMedia", "click", function () {
    var card = el("mediaCard");
    var opening = card.hidden;
    closeCards("media");
    card.hidden = !opening;
    el("tabMedia").setAttribute("aria-expanded", opening ? "true" : "false");
    if (opening) { applyMediaInputs(); renderMedia(); scanDocument(true); }
  });
  on("tabFormat", "click", function () {
    var card = el("formatCard");
    var opening = card.hidden;
    closeCards("format");
    card.hidden = !opening;
    el("tabFormat").setAttribute("aria-expanded", opening ? "true" : "false");
  });
  document.querySelectorAll("[data-close]").forEach(function (b) {
    b.addEventListener("click", function () { el(b.getAttribute("data-close")).hidden = true; });
  });
  on("btnRescan", "click", function () { scanDocument(true, false); });
  on("btnMediaRescan", "click", function () { scanDocument(false, true); });
  on("btnOpenOutput", "click", function () {
    callJsx("M1JerseyOpenOutput", { saveFolder: saveFolder }, function (out) {
      setStatus(out && out.ok ? out.message : "Could not open output folder: " + (out && out.message ? out.message : "bridge unavailable"), 0);
    });
  });

  /* v3.9.55 (Md. 2026-11-25): the header Reset button resets EVERYTHING
     to the fresh-load defaults — theme, language, engine, formats, DPI,
     Media Control, Size/AO Ratios, the player list, client, folder, save
     folder, target layer, toggles, designs, role mapping, presets,
     recipes — not just the four the old handler restored. Every stored
     setting is cleared (removeItem); only the run-history ledger
     (m1jersey_runs), the recent-clients list (m1jersey_clients) and the
     crash record (m1jersey_lastStage) are kept — records of past runs,
     not settings. The scan-derived Media values and Active Panel parts
     are re-applied from the already-open document (docScan), exactly as
     a fresh load does — a hand-edited width goes back to the file's
     width. Nothing about a run changes: no pack/draw/export behaviour.
     v3.9.82 (deep audit D3+D4, Phase 2 fix 18): the preview unit and
     the messy-list paste complete the promise — the unit returns to
     the fresh-load default (in / Inch, in memory, in storage and on
     screen) and the messy box is emptied like the CSV box. */
  on("btnReset", "click", function () {
    // 1. In-memory vars back to the fresh-load defaults.
    theme = "blue"; lang = "en"; engine = "nesting";
    uiColor = null; /* v3.10.92 (UI Colour picker): Reset restores the theme's own accent too */
    applyTheme(); /* v3.10.92: re-sync the dots + drop the inline custom accent on screen — Reset without saved defaults never calls setTheme, so without this the old accent would stay visible until reload */
    /* v3.9.82 (deep audit D3, Phase 2 fix 18): the preview unit is a
       fresh-load default too — in (Inch), the value the load line reads
       when nothing is stored. It used to survive Reset, so the panel
       kept showing metres (or yards/feet) after a "reset to
       defaults". Set BEFORE the visible controls below, so the fabric
       row, the Media inputs and the preview re-render in Inch. */
    previewUnit = "in";
    /* v3.10.27 (W8): the gap unit is a fresh-load default too — in
       (Inch), like the size unit above. It used to survive Reset, so
       the panel kept showing centimetre gaps after a "reset to
       defaults". */
    gapUnit = "in";
    classicView = true; stepByStep = false; loggingOn = true;
    saveFolder = "Desktop/M1Jersey_Output"; targetLayer = "M1_NESTING";
    bloodOn = true; designOn = false; designSet = "half";
    /* v3.9.70 (D2): the hand arrangement goes too, HERE and NOW — the
       arrange box closes and the picked layout is cleared in this
       handler, synchronously. A stale arrangement used to survive Reset
       and ride on the next START inside the ~500 ms estimate window (or
       whenever the estimate was suppressed), drawing the old hand
       arrangement on a fresh 15-player list. */
    activeArrangement = null; closeArrangeBox(); previewChoice = null;
    designs = { half: null, full: null };
    settings = { rollWidthIn: 63, shortPantLen: 12, trouserLen: 30, bloodOn: true, fabricType: "", fabricLengthIn: 72, aiEmbedLinks: true, aiPdfCompatible: true, outlineTextOnSave: false };
    mediaSettings = { width: 63, gap: 0.5, gapUserSet: false, gapPerSide: false, gapTop: 0.5, gapRight: 0.5, gapBottom: 0.5, gapLeft: 0.5, canvas: false, canvasIn: 63, canvasFromFile: false, sheetLen: 220,
      collarQty: 0, collarIn: 0, collarGap: 0.5, neckQty: 0, neckGap: 0.5, cuffQty: 0, cuffGap: 0.5, ribQty: 0, ribGap: 0.5, gapPerSideSeeded: false };
    settings.media = mediaSettings;
    mappingMapped = {}; mappingFailed = {};
    manualParts = {}; manualMedia = {};
    activeParts = { front: true, back: true, sleeveLHalf: true, sleeveRHalf: true, sleeveLFull: true, sleeveRFull: true, kidsSleeve: false };
    runFilters = []; ignoredFilters = [];
    // 2. Visible controls back to the fresh-load state.
    setTheme("blue");
    applyLanguage();
    document.querySelectorAll(".fmt-option[data-fmt]").forEach(function (b) {
      var on = b.getAttribute("data-fmt") === "EPS";
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var dpi = el("numDpi"); if (dpi) dpi.value = "300";
    syncEngineButtons();
    var box;
    box = el("chkClassicView"); if (box) box.checked = true;
    box = el("chkStepByStep"); if (box) box.checked = false;
    box = el("chkCrashLog"); if (box) box.checked = true;
    box = el("chkBloodGroup"); if (box) box.checked = true;
    box = el("chkUseDesign"); if (box) box.checked = false;
    refreshSingleSetUI();
    box = el("chkKidsNesting"); if (box) box.checked = false;
    box = el("chkReuseArtboard"); if (box) box.checked = false;
    /* v3.10.0: AI save options back ON (the fresh-load default). */
    box = el("chkAiEmbedLinks"); if (box) box.checked = true;
    box = el("chkAiPdfCompatible"); if (box) box.checked = true;
    /* v3.10.4: outlines-at-save back OFF (the fresh-load default). */
    box = el("chkOutlineText"); if (box) box.checked = false;
    ["chkShortPantLeft", "chkShortPantRight", "chkTrouserLeft", "chkTrouserRight"].forEach(function (id) { var c = el(id); if (c) c.checked = false; });
    document.querySelectorAll("[data-more]").forEach(function (btn) {
      var area = el(btn.getAttribute("data-more"));
      if (area) area.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
    updateMoreLabels();
    var tc = el("txtClient"); if (tc) tc.value = "M1 Jersey";
    var tf = el("txtFolder"); if (tf) tf.value = "TEAM 01";
    var tl = el("mapTargetLayer"); if (tl) tl.value = "M1_NESTING";
    var sr = el("txtSizeRatios"); if (sr) sr.value = defaultLeft;
    var ar = el("txtAORatios"); if (ar) ar.value = defaultRight;
    var cp = el("csvPaste"); if (cp) cp.value = "";
    /* v3.9.82 (deep audit D4, Phase 2 fix 18): the messy-list box is
       emptied like the CSV box. The box only exists while the CSV
       Creator modal is open, so guard it the same way — the stored
       paste is cleared in step 4 below, which is what makes the box
       reopen empty. */
    var mp = el("messyPaste"); if (mp) mp.value = "";
    updateRatioWarn();
    mappingRoleButtons();
    renderDesignLines();
    renderFabricRow(); // v3.9.58: fabric row back to 63 in + Custom + no warning
    /* v3.9.82 (D3): the preview cards re-render in the restored unit —
       the unit buttons and the yard figures follow previewUnit, so
       without this the old cards would keep showing metres until the
       next estimate. The arrange box is closed by Reset (step 1), and
       it reads previewUnit live when it next opens. */
    if (lastSimulation) renderPreview(lastSimulation);
    loadSample(); // 15-player sample, selectedRow -1, renderTable
    // 3. Scan-derived state, as a fresh load has it: the file's media
    // values and part ticks, from the already-open document.
    if (docScan && docScan.media) {
      var m = docScan.media;
      if (m.widthIn > 0) { setFabricWidthIn(m.widthIn); mediaSettings.widthFromFile = true; } /* v3.10.10 (P-B1): Reset's scan re-apply moves the roll width too, as a fresh load does */
      if (m.heightIn > 0) { mediaSettings.canvasIn = m.heightIn; mediaSettings.canvasFromFile = true; }
      if (m.neckQty != null) { mediaSettings.neckQty = m.neckQty; mediaSettings.neckFromFile = true; }
      if (m.cuffQty != null) { mediaSettings.cuffQty = m.cuffQty; mediaSettings.cuffFromFile = true; }
      if (m.ribQty != null) { mediaSettings.ribQty = m.ribQty; mediaSettings.ribFromFile = true; }
      /* v3.9.73 (deep audit C-B8): same add-only rule as scanDocument —
         the stored scan only ever turns a found part ON; it never turns
         one OFF. Reset already set every part ON just above, so this
         loop re-asserts the found parts — the old line below ticked
         Front/Back OFF on a template-only doc, the same bug at this
         second site. */
      ["front", "back", "sleeveLHalf", "sleeveRHalf", "sleeveLFull", "sleeveRFull", "kidsSleeve"].forEach(function (key) {
        var part = docScan.parts ? docScan.parts[key] : null;
        if (part && part.found) activeParts[key] = true;
      });
    }
    /* v3.10.2 (save-my-defaults): the saved defaults layer over what
       Reset just restored — the setup Md. reuses order after order
       survives Reset instead of being thrown away. The player list
       still comes from loadSample() above (work, not settings).
       v3.10.10 (P-B1): this layering runs AFTER the scan step above
       on purpose — the file's width is one shared setting now, so a
       scan that ran after the layering would overwrite the saved
       width with the artboard width; the saved width is the choice
       Md. made, so it wins over the file. With no saved defaults
       the scan's width stands, as a fresh load has it. */
    /* v3.10.139 (seventh re-pass P2-4, defence in depth): the same
       corrupt-defaults throw aborted Reset mid-way, before the stored
       settings were cleared — the key survived the Reset click. A
       layering failure now leaves layeredDefaults false, so Reset
       finishes with the plain status message and still clears the
       stored settings. */
    var layeredDefaults = false;
    try { layeredDefaults = applyUserDefaults(loadUserDefaults()); } catch (eResetDefaults139) { layeredDefaults = false; }
    renderActiveCard();
    applyMediaInputs();
    renderFabricRow(); /* v3.10.10 (P-B1): Reset's scan re-apply may have moved the shared width — the fabric row follows it */
    renderMedia();
    renderStats();
    scheduleFabricEstimate();
    equalSideCards();
    // 4. Clear every stored setting — a reload must not bring the old
    // values back. The setters above re-saved the defaults; remove them
    // again so storage is empty, exactly as a fresh load leaves it.
    // (m1jersey_runs, m1jersey_clients, m1jersey_lastStage are NOT
    // cleared — records of past runs, not settings.)
    // v3.10.2: the saved defaults (m1jersey_user_defaults) are NOT
    // cleared either — that is what "Forget my defaults" is for.
    // v3.9.82 (D3+D4): the preview unit and the messy paste join the
    // list — a sweep of every m1jersey_* key the panel stores found
    // these two were the only ones Reset missed; the other 19 were
    // already cleared, and the 3 kept records stay kept.
    ["m1jersey_theme", "m1jersey_lang", "m1jersey_engine", "m1jersey_formats",
     "m1jersey_dpi", "m1jersey_classic_view", "m1jersey_step_by_step",
     "m1jersey_logging", "m1jersey_save_folder", "m1jersey_target_layer",
     "m1jersey_settings", "m1jersey_designs", "m1jersey_ratios_left",
     "m1jersey_ratios_right", "m1jersey_size_presets",
     "m1jersey_grading_profiles", "m1jersey_parser_recipes",
     "m1jersey_role_mapping", "m1jersey_csv_paste", "m1jersey_messy_paste",
     "m1jersey_preview_unit", "m1jersey_gap_unit", "m1jersey_uicolor"].forEach(function (k) { /* v3.10.27 (W8): the gap unit joins the preview unit in the cleared keys; v3.10.92: the custom colour joins them */
      try { localStorage.removeItem(k); } catch (e) {}
    });
    if (layeredDefaults) {
      var layeredSummary = userDefaultsSummary(loadUserDefaults());
      setStatus("Reset to defaults, layered with your saved defaults (" + layeredSummary + ", client " + (el("txtClient") ? el("txtClient").value : "?") + "). Run history and recent clients kept.", 0);
      log("Settings reset to fresh-load defaults layered with your saved defaults (" + layeredSummary + "). Run history and recent clients kept.");
    } else {
      setStatus("Reset to defaults: theme Blue, English, Nesting engine, EPS only, 300 DPI, 15-player sample, client M1 Jersey, folder TEAM 01, Size/AO Ratios + Media Control defaults, blood ON, design OFF. Run history and recent clients kept.", 0);
      log("Settings reset to fresh-load defaults (theme Blue, English, Nesting, EPS only, 300 DPI, 15-player sample, client M1 Jersey, folder TEAM 01, ratios + Media defaults, blood ON, design OFF). Run history and recent clients kept.");
    }
  });
  el("chkBloodGroup").checked = bloodOn;
  on("chkBloodGroup", "change", function () {
    bloodOn = el("chkBloodGroup").checked;
    settings.bloodOn = bloodOn; saveSettings();
    renderTable();
    log(bloodOn ? "Blood group printing ON — blood groups print above name and number." : "Blood group printing OFF — no blood groups will be printed for this order.");
  });
  // ---- selected designs (v3.4): one slot per sleeve ----
  // v3.10.125 (Use-design redesign): the checkbox is the single-set
  // gate — it never stops the engines from getting the design. The
  // Half/Full picker beside it (default Half) picks the set.
  el("chkUseDesign").checked = designOn;
  refreshSingleSetUI();
  on("chkUseDesign", "change", function () {
    designOn = el("chkUseDesign").checked;
    settings.designOn = designOn; saveSettings();
    refreshSingleSetUI(); renderDesignLines(); scheduleFabricEstimate();
    log(designOn ? "Single set only: " + (designSet === "half" ? "Half-sleeve" : "Full-sleeve") + " set — only those players print (the other set is skipped, logged)." : "All sets — every player prints with their sleeve's design, as per CSV.");
  });
  on("btnSetHalf", "click", function () { setDesignSet("half"); });
  on("btnSetFull", "click", function () { setDesignSet("full"); });
  function setDesignSet(set) {
    if (!designOn || designSet === set) return;
    designSet = set;
    settings.designSet = designSet; saveSettings();
    refreshSingleSetUI(); scheduleFabricEstimate();
    log("Single set: " + (designSet === "half" ? "Half-sleeve" : "Full-sleeve") + " set.");
  }
  function wireReadDesign(slot, btnId) {
    on(btnId, "click", function () {
      var label = slot === "half" ? "Half-sleeve" : "Full-sleeve";
      setStatus("Reading the " + label + " design from Illustrator…", 0);
      callJsx("M1JerseyReadDesign", { slot: slot }, function (out) {
        if (!out || !out.ok) {
          setStatus("Could not read the " + label + " design: " + (out && out.message ? out.message : "bridge unavailable"), 0);
          log("Read " + label + " design failed: " + (out && out.message ? out.message : "bridge error"));
          return;
        }
        designs[slot] = out; /* v3.9.42: a re-read replaces the design, so an override on the old design goes with it — the fresh auto-detection stands. */
        store("m1jersey_designs", designs);
        renderDesignLines(); scheduleFabricEstimate();
        /* v3.8.19 (R-M3): the read warnings ride on the status line too,
           not only in the log — an unflagged-mask warning must be seen at
           a glance, the way the mapping warnings already are. */
        var doneMsg = (out.message || (label + " design read.")) + ((out.warnings && out.warnings.length) ? " \u26a0 " + out.warnings.join(" ") : "");
        setStatus(doneMsg, 0);
        log(doneMsg);
        if (out.warnings && out.warnings.length) log(label + " design warnings: " + out.warnings.join("; "));
      });
    });
  }
  wireReadDesign("half", "btnReadHalfDesign");
  wireReadDesign("full", "btnReadFullDesign");
  renderDesignLines();
  on("btnUndoRun", "click", function () {
    callJsx("M1JerseyUndoRun", {}, function (out) {
      setStatus(out && out.ok ? out.message : "Nothing to undo: " + (out && out.message ? out.message : "bridge unavailable"), 0);
      log(out && out.message ? out.message : "Undo failed.");
      if (out && out.ok) { lastRun = null; renderMedia(); }
    });
  });
  /* v3.10.50 (View toggle): the header toggle — one click flips full /
     compact (OG uiCompactToggle). */
  on("uiCompactToggle", "click", function () { m1ApplyView(!m1ViewIsCompact()); });
  on("readyPill", "click", function () {
    /* v3.8.100 (S4-L7): the click reports the pill's own state — an Issue
       pill used to answer "Panel ready" with the roster empty. */
    var pill = el("readyPill");
    var pillText = pill ? pill.textContent : "Ready";
    if (pillText === "No CSV selected") setStatus("No CSV selected — load a player list first.", 0);
    else if (pillText === "No players to run") setStatus("No players to run — enable a row or clear the filters first.", 0);
    else if (pillText === "Invalid size in list") setStatus("Invalid size in list — fix the size in the table first.", 0);
    else setStatus("Panel ready — " + roster.length + " player(s) loaded.", 0);
  });
  /* v3.5: the log lives behind the Command Center label, not as a permanent
   * box in the right column. First click opens it. */
  on("cmdToggle", "click", function () {
    var wrap = el("cmdLogWrap");
    wrap.hidden = !wrap.hidden;
    if (!wrap.hidden) el("cmdCenter").scrollTop = el("cmdCenter").scrollHeight;
  });
  /* v3.5 Classic view toggle (default ON on first load). */
  on("chkClassicView", "change", function () {
    classicView = el("chkClassicView").checked;
    store("m1jersey_classic_view", classicView); // v3.8.96 (S4-L3): Classic view survives a reload
    renderTable();
    log("Classic view " + (classicView ? "ON (Name / Number / Size / Sleeve / Blood)" : "OFF (all columns)") + ".");
  });

  function aboutHtml() {
    return "<p><b>M1 Jersey Engine v3.10.147</b><br>Free sublimation jersey nesting for Adobe Illustrator.<br>By Md Mobasherul Hasan. MIT licence — free for all.<br><b>Free forever — no print limit, no licence, no reset.</b><br>No account, no licence server, no API key, no data leaves your computer. The run history only counts what already ran; it never limits a run.</p><p class=\"note\">Built from scratch. Not a copy of any other product. Photo list reading is offline OCR (beta). Nesting is the default engine, with Canvas and Max Fill as its two modes — Canvas fills a fixed-width canvas, Max Fill squeezes the most onto each sheet; Classic lays bodies out in a 90-degree strip. The panel simulates all four on your list and suggests the one that uses the least fabric.</p>";
  }
  /* v3.9.46 (UI rebuild): Help/About/Contact live in the Settings menu
     now — the footer links and the header About icon are gone. */
  function openHelpModal() {
    openModal("Help", "<p><b>Install \u2014 first time only</b><br>1. Unzip the release into the Illustrator extensions folder \u2014 Windows <b>%APPDATA%\\Adobe\\CEP\\extensions\\M1JerseyEngine</b>, Mac <b>~/Library/Application Support/Adobe/CEP/extensions/M1JerseyEngine</b>. (Windows: double-click <b>Install.bat</b> instead \u2014 it copies the folder and does step 2 for you.)<br>2. Allow unsigned panels once \u2014 Windows Registry Editor, <b>HKEY_CURRENT_USER\\Software\\Adobe\\CSXS.9</b> (or CSXS.10 to CSXS.20 \u2014 the key for your Illustrator version; the extension needs CSXS 9 or newer, and Install.bat sets CSXS 9-20 for you), String value <b>PlayerDebugMode = 1</b>; Mac Terminal: <b>defaults write com.adobe.CSXS.9 PlayerDebugMode 1</b> (use your CSXS version number \u2014 9 is the oldest). Restart Illustrator.<br>3. In your jersey design, name the groups <b>M1_FRONT</b>, <b>M1_BACK</b>, <b>M1_SLEEVE_L_HALF</b>, <b>M1_SLEEVE_R_HALF</b>, <b>M1_SLEEVE_L_FULL</b> and <b>M1_SLEEVE_R_FULL</b>; name the text frames <b>JERSEY_NAME</b>, <b>JERSEY_NUMBER</b> (or <b>FRONT_NUMBER</b> / <b>BACK_NUMBER</b>) and <b>BLOOD_GROUP</b> \u2014 those are the ones that get replaced. A sponsor line is recognised by its words, not by a frame name, and there is no COLLAR part name. (Full list is in the Auto-detect guide below.)<br>4. Open Window > Extensions > M1 Jersey Engine.<br>5. Read the designs \u2014 select the Half-sleeve design and press <b>Read Half - S.</b>, then the Full-sleeve design and press <b>Read Full - S.</b>. A blood group prints above the name when the player has one.<br>6. Add your players in CSV Creator \u2014 paste a list, or paste a messy list (names, numbers and sizes in any order) in the messy-list box \u2014 check the preview, then <b>Use these rows</b> or <b>Add to list</b>.<br>7. Set the fabric width \u2014 the usable width after the edges, on the main panel.<br>8. Press <b>START ENGINE</b>.</p><p>9. Load a player list (Add player adds one blank row — the row takes Name, Number, Size, Sleeve and Blood right in the list; Short Pant, Trouser and Comment come from the CSV, or from the full list view (turn Classic view off) — for the 15-player sample, use CSV Creator's 'Load sample (15)'. CSV Creator imports your own — paste a hyphen list (Name-Number-Size-F/H-Blood, e.g. 'Minhaz-10-XL-H-B+') or a comma list, or read a photo of a list). Check the preview, then press <b>Use these rows</b> to replace your list or <b>Add to list</b> to add to it; <b>Discard</b> keeps your current list. Lines that do not parse are listed, never dropped silently. CSV Creator also has a messy-list box: paste names, numbers and sizes in any order (for example 'RAFI KHAN 7 M', '10, SMITH, XXL', 'Lee #23 L'); lines without a size or a number are listed, never added; sleeve defaults to Half and blood to blank, both editable in the list afterwards.<br>10. Pick an engine. Classic lays bodies out in a 90° strip when it fits the roll. If a size group's strip (front + back heights) is wider than the roll, that group shelf-packs instead — a partial shelf pack — and the Classic yard figure mixes the strip and shelf packs. For example, on the 63-in default roll, XXXL (front 33.0 + back 33.0 = 66.0 in) shelf-packs while XXL and smaller strip. Nesting packs pieces tightly to save fabric. Canvas and Max Fill are Nesting's two modes: pick Nesting first, then Canvas (fills a fixed-width canvas) or Max Fill (squeezes the most onto each sheet). The suggestion list simulates the four packers (Classic, Nesting, Canvas, Max Fill) on your list first \u2014 Lite E. is not part of the simulation or the suggestion. <b>Lite E.</b> is a fifth engine, picked on its own: it makes one file per player, copied from the saved master, saved as LITE_&lt;NAME&gt;_&lt;NUMBER&gt;.ai in the same run folder as a nesting run\u2019s sheets, so the two can be compared side by side; the master must be saved in Illustrator first. Kids Nesting must be ON for kids sizes (1Y–14Y). Tick <b>Reuse my artboard as first sheet</b> to nest onto the artboard you already have instead of a fresh sheet.<br>11. Choose formats &amp; DPI. EPS is the print standard; select AI / PDF / PNG / JPG / TIFF as the shop needs — selected formats light up in colour. 300 DPI for print. Set Client and Folder. Media Control (gap, sheet length, collar and the neck/cuff/rib quantities) feeds the packing: the gap is the space between pieces, the sheet length caps how tall a sheet may grow (220 in, like the original's Canvas cap) — each sheet is only as tall as its packed content. Collar length (in) and the collar/neck/cuff/rib quantities are rendered as an accessories sheet (ACCESSORIES_1) — the collar length becomes a solid block the roll width wide and that many inches tall. All Media Control values are remembered on this computer. Fabric width sits on the main panel (see below) — Roll width in Settings (gear icon) is the same number. Short Pant and Trouser lengths (with size presets) and the kids-size preset are in Settings (gear icon). Exports go into a client folder, then a team folder inside it — the client folder is named after your Client text (or M1 Jersey when it is empty) and the team folder after your Folder text plus the true total prints — e.g. M1 Jersey / TEAM_01_15 for 15 players. A team folder that already exists is numbered _2, _3, and so on; the client folder is never numbered.<br>12. Nest a design. To nest your real designs instead of outline rectangles: read each design — select the Half-sleeve design in Illustrator and press Read Half - S., then select the Full-sleeve design and press Read Full - S. Check the two preview lines (pieces, name, number, drawn width), then press START ENGINE. Single set only: tick the box beside Read Half - S. to print only one set — Half or Full, picked with the set buttons — and the other set's players are skipped with a log line; leave the box unticked to print both sets, every player per the CSV. Each player gets the design matching their Half/Full column, scaled to that player's size — the design is scaled per player from its detected master size (per-axis: width by the Body W ratio, height by the Body H ratio), so the name, number and blood scale with it; Half/Full only picks which design, Size picks the scale. The name and number are replaced, and the blood group is added above the name when the player has one. The panel catches the master size itself when you read a design — \"Master size XL (auto-detected — measured 22.0 x 31.0 in)\" — and the size picker is always shown next to it, so you can pick a different master size if the guess is wrong.<br>13. Each sheet becomes a new artboard in a grid on Illustrator's canvas (to the right of your artboard, below it, or from the canvas left edge — never over your design); a run whose sheets cannot fit on the canvas (16,383 pt total) is refused with a clear message instead of crashing — split the order or move the artboard towards the canvas centre. A jersey file that is itself a Large Canvas document is refused the same way, with the fix named (copy the design into a new regular document). Exports go to your output folder, one file per sheet. The fabric estimate under the preview is a real simulation of all four engines, in yards.</p><p><b>Auto-detect names \u2014 what to name things</b><br>Name a layer or group exactly like this and the engine finds it on its own \u2014 no renaming, no Manual Layer Mapping click needed. Spelling is tolerant: spaces, underscores and hyphens are the same and case does not matter (\"jersey front\", \"Jersey-Front\" and JERSEY_FRONT all match); a near-miss (\"JERSEYFRONTIER\", \"FRONTNUMBER2\") matches nothing.<br><br><b>Parts \u2014 name it this:</b><br>M1_FRONT \u2014 Front piece<br>M1_BACK \u2014 Back piece<br>M1_SLEEVE_L_HALF \u2014 Left half sleeve<br>M1_SLEEVE_R_HALF \u2014 Right half sleeve<br>M1_SLEEVE_L_FULL \u2014 Left full sleeve<br>M1_SLEEVE_R_FULL \u2014 Right full sleeve<br>M1_COLOR_SOURCE \u2014 Colour source (the piece the colours are read from)<br>M1_NECK_RIB \u2014 Neck rib<br>M1_CUFF_RIB \u2014 Cuff rib<br>M1_SLEEVE_RIB \u2014 Sleeve rib<br>M1_SHORT_PANT \u2014 Short pant<br>M1_TROUSER \u2014 Trouser<br><br><b>Also recognised \u2014 the original\u2019s names, same as the M1 name beside them:</b><br>JERSEY_FRONT \u2014 same as M1_FRONT (Front)<br>JERSEY_BACK \u2014 same as M1_BACK (Back)<br>SLEEVE_L_H \u2014 same as M1_SLEEVE_L_HALF (Left half sleeve)<br>SLEEVE_R_H \u2014 same as M1_SLEEVE_R_HALF (Right half sleeve)<br>SLEEVE_L_F \u2014 same as M1_SLEEVE_L_FULL (Left full sleeve)<br>SLEEVE_R_F \u2014 same as M1_SLEEVE_R_FULL (Right full sleeve)<br>COLLAR_COLOR_SOURCE \u2014 same as M1_COLOR_SOURCE (Colour source)<br>RIB_MASTER \u2014 same as M1_SLEEVE_RIB (Sleeve rib)<br>ROUND_NECK_MASTER \u2014 same as M1_NECK_RIB (Neck rib)<br><br><b>Text placeholders \u2014 name a text frame this and the engine writes into it:</b><br>JERSEY_NAME \u2014 player name (unless the frame\u2019s contents are a sponsor line, e.g. \u201cSPONSORED BY \u2026\u201d \u2014 a sponsor line is never the player name)<br>JERSEY_NUMBER \u2014 player number (only when the frame holds digits, e.g. \u201c07\u201d \u2014 other contents do not claim the slot)<br>FRONT_NUMBER \u2014 number on the front piece (only when the frame holds digits \u2014 other contents do not claim the slot)<br>BACK_NUMBER \u2014 number on the back piece (only when the frame holds digits \u2014 other contents do not claim the slot)<br>BLOOD_GROUP \u2014 blood group (only when the frame holds a blood group, e.g. \u201cA+\u201d \u2014 other contents do not claim the slot)<br><br><b>Template layers \u2014 written by the engine, not by you:</b><br>M1_TEMPLATE_HALF \u2014 the half-sleeve design the engine stored when you pressed \"Read Half - S.\"<br>M1_TEMPLATE_FULL \u2014 the full-sleeve design the engine stored when you pressed \"Read Full - S.\"<br>These two layers are written by the engine itself when a design is read \u2014 do not name one of your own parts M1_TEMPLATE_HALF or M1_TEMPLATE_FULL. That name is not a part role: the scan only reads it as a design already read, and reading a design for that slot deletes a layer of exactly that name first and replaces it with the stored design.<br><br>These names are read-only: the engine never renames your layers \u2014 it only reads them. To rename by clicking instead, use Manual Layer Mapping \u2014 it renames the selection to the M1 name.</p><p class=\"note\">Blood = blood group (A+, B-, O+, AB+ …): type it in the Blood column, or put it in the Blood column of your CSV. On the FRONT and BACK pieces it prints above the name and number (in design mode the name lives on the BACK piece, so the blood prints there — above the name when the design has a name frame, otherwise above the back piece — and above the front piece too). The 'Blood group' checkbox above the table turns printing on/off for the whole order — some customers want it, some don't. The stats line counts how many players have a valid blood group that will be included. Half/Full only picks which design a player gets — it never changes a sleeve. (In rectangle mode, with no design, a Full sleeve piece is drawn twice as long as a Half sleeve piece — that is only an estimate for the outline rectangles, not a change to any design.) Kids sizes use the Size Ratios (Classic) or AO Ratios (Nesting, Canvas, Max Fill) tables — each row is front W,L - sleeve W,L - back W,L in inches, or six segments (front, sleeve, full, back, pant, trouser) as written by Size Presets / Grading. Sizes run 1Y–14Y and XS, S, M, L, XL, XXL, XXXL, XXXXL, 5XL, 6XL (2XL = XXL, 3XL = XXXL, 4XL = XXXXL — the digit forms are accepted when typed or pasted and shown as their X names). The original tables have three rows that look wrong (left 5Y …4.11…, left 8Y …19.4, AO 9Y/10Y were fixed by pattern) — check them against your cutting table. The two left-table rows are flagged again right under the Size Ratios box, which names them until they are corrected. JPG exports at quality 90 and scales with your DPI setting. PDF is vector, so the DPI setting does not apply to it. Photo reading is offline OCR, beta — check its text before you import. Language (English / বাংলা) and theme (Dark Orange / Dark Blue / Light) are in the Settings menu (gear icon, top right) and are remembered. This extension is free forever: no print limit, no licence, no reset — nothing counts your prints down.</p><p class=\"note\">v3.8.3: fixed the START crash — sheets were laid out in one row to the right of your artboard, past Illustrator's 16,383 pt canvas (a 10-sheet run reached x = 48,456 pt), and EPS/AI exports duplicated the whole document once per format; sheets now wrap in a grid that always fits the canvas (a run that cannot fit is refused with a clear message), EPS and AI share one export copy that keeps only the sheet layers, and raster exports over 32,000 px a side (or 1,000 megapixels) are refused with the DPI that would work. Safe test (next to START) runs 1 player, Classic, EPS only, rectangle mode; Step-by-step pauses after Pack and after Draw so you can see which stage Illustrator reaches; the Command Center log records every stage, and if Illustrator closes mid-run the next panel load says which stage it stopped at. v3.8.2: fixed the JSON-is-undefined error at START — Adobe ExtendScript has no native JSON object, so the host could not parse any payload in real Illustrator; the host now ships a small guarded JSON polyfill (plus Object.keys / Array indexOf / map) at the top of index.jsx. v3.8.1: fixed the stuck modal — an author display rule used to beat the [hidden] attribute, so the modal was always open on load and the X button could not close it; Esc now closes the modal too. v3.8.4: Active Panel and Media Control are floating cards under the top button row (like the original), with the sleeves split into Left/Right toggles; the panel scans the open .ai file on load and auto-ticks the parts it finds by layer/group name (M1 role names, \"Front Panel\", \"Sleeve Half L\" and the like — a side-less \"Sleeve Half\" ticks both half sides; a sleeve piece with no known side is drawn when either side is ON, so it is never silently dropped); Settings is a dropdown from the gear (Run settings, Language, Tutorials, Bangla Composer, About this version, Free Forever, Help); the UI Colour picker is not in this dropdown — it is the colour input in the header theme row, next to the theme dots; the preview shows a one-line SUGGESTION with the cheapest engine and the next-cheapest. v3.8.5: Safe test now runs even with an empty table or every row disabled (it uses one sample player, all parts ON); a Re-scan keeps parts you ticked by hand and Media values you edited by hand (Re-scan Parts and Re-scan Media only touch their own side); Language opens a submenu in the Settings dropdown; Esc or a click outside the floating cards closes them; the scan matches English layer names \u2014 Bangla layer names are not matched, so name parts in English (Front, Back, Sleeve\u2026) to auto-detect them. v3.8: ratio rows are 3 or 6 segments — the old 5-segment rows (which lost the back size) are rejected with a clear error; grading now grades from each size's own base row; the Media Control gap is only sent when you change it, otherwise each engine keeps its own default gap. v3.7: Manual Layer Mapping now maps parts by role (FRONT, BACK, sleeves, ribs, pant, trouser — each renames the selection to its M1 layer name). Size Presets and Size Grading are in the middle buttons; the Bangla Composer (Unicode to Bijoy) is in Settings; Media Control has collar/neck/cuff/rib quantities and a gap that sets the packing gap; the Command Center takes filters like ONLY KIDS; 10Y SIZE OFF (semicolons between them); click a table row to select it, or Off to disable it; the Active Panel card (Front, Back, Sleeve Half/Full L/R) chooses the parts for this run only — on load and on Re-scan it auto-ticks the parts it finds by layer/group name in the open file, and greys missing ones as \"not in file\" (a file with no named parts at all keeps every part ON, because the design is read with the Read Half - S. / Read Full - S. buttons); the Media Control card reads the artboard width and height and any mapped rib counts from the open file, the rest is stored — only the Gap feeds the packing; after a run the completion panel lists exactly which players were missed and why.</p><p class=\"note\">v3.8.6: the v3.8.5 Draw crash is still under investigation — clicking START showed \\\"Drawing sheets…\\\" and then Illustrator closed completely, with Pack already done. This version adds a crash-proof diagnostic log: every run writes, line by line, to Desktop\\M1JerseyEngine-RunLog.txt (open-write-close per line, so a line written before a crash is already on disk), recording the run header (version, engine, roster, design mode, formats, DPI, roll width, save folder), the document snapshot (name, artboard rect, layers, page items, design pieces), every stage entry/exit, and inside Draw, before/after every artboards.add (with its full rect — an invalid rect is now refused with a clear error instead of being handed to Illustrator), every design duplicate, every sheet and every player placed. If Illustrator closes mid-run, open that file on your Desktop and send it (or paste the last 20 lines) — the last line is the exact call that killed it. A small floating run card appears while a run is going, showing the same stage, sheet, player and last log line live (minimise/close buttons, top right — it never moves START); it dies with Illustrator if Illustrator crashes, so the Desktop log file is the record that survives. \\\"Open log\\\" (next to Safe test) opens the log file; Settings (gear) has a Crash log checkbox, on by default, remembered.</p><p class=\"note\">v3.8.7: the first crash log named the error AND exposed a logger bug. (1) Draw threw Illustrator error 1095724867 ('AOoC') — Artboard Out of Canvas: Illustrator's canvas is 16,383 pt TOTAL (about -8,192 to +8,192 pt), not ±16,383, so the v3.8.6 grid's first sheet [4608, 4536, 8928, 216] was already past the real edge. The grid now measures the live canvas bounds (or falls back to the centred range), places sheets inside them with a 1 in margin, and REFUSES a run at Draw time — before anything is drawn — when the sheets cannot fit (the 15-player sample at 60 in roll needs 10 sheets but only 5 fit, so split the order into two runs, use a narrower roll, or move the artboard towards the canvas centre). After a canvas error the host makes no further Illustrator calls. (2) The log itself was corrupted: the old code opened the file with mode 'e' (edit, pointer at byte 0) instead of 'a' (append), so every line overwrote the file from the start — only the last line plus the tails of the longest earlier lines survived. The logger now appends ('a'), checks after every write that the file actually grew, and also writes each run to its own file (Desktop\\M1JerseyEngine-RunLog-YYYY-MM-DD-HHMMSS.txt) so one bad append can never destroy earlier runs. (3) Manual Layer Mapping is fixed: clicking a role button did nothing live because the GetMapping callback replaced the buttons AFTER their click handlers were attached (in real CEP the callback is async; the test mock called it synchronously, so tests never saw it). The buttons now use one delegated listener, every role button has a status dot (green = mapped and found, yellow = not mapped yet, red = the last attempt failed), every attempt is re-read from Illustrator to verify it stuck, every failure shows the exact reason, and every attempt is logged to the Desktop run log.</p><p class=\"note\">v3.8.8: CSV Creator, from the tutorial videos — bulk quantity lines (\"M 20 pcs\", \"l 30 pcs\", \"xl 5 pcs\", \"m 20 set\") now parse: one line becomes one BULKQTY row (no name/number, Status \"OK (bulk quantity x20, no individual name/number)\", Risk +1 per bulk row), and it expands to that many pieces only when loaded into the engine — the preview shows 3 rows for M 20 + L 30 + XL 5, the list shows 55 players and the fabric suggestion is computed on 55. Free-text lists now handle the customer's dash separators (\"Sumon 10 -2XL\", \"Alamin 10-2XL\", \"JUNAYED -10- 8 YEAR\" — 2XL previews as XXL, \"8 YEAR\" becomes size 8Y and counts as an Age Size) and the preview now shows the full 9-column table (Name, Number, Size, Sleeve, Blood, ShortPant, Trouser, Comment, Status) with a List Summary (Total, Half/Full, Blood, Short Pant, Trouser, Age Size, Risk) and an \"Extras: Short Pant / Trouser\" line under the player list. A structured Gemini CSV (Name,Number,Size,SleeveType,BloodGroup,ShortPant,Trouser,Comment,Status) parses end to end — header skipped, leading zeros kept (05, 01, 07, 09), Bangla comments carried verbatim, \"30i\" kept as given. One deliberate difference from the original: M1 still flags duplicate numbers in Risk (the 17-player tutorial list shows Risk 1 here — number 13 twice — where the original shows 0); that flagging is unchanged.</p><p class=\"note\">v3.8.9: fixed the second-START failure (Critical, from the 2026-11-20 code scan): Draw fetched the nesting layer before cleanup, cleanup then deleted that very layer, and the stale reference meant no fresh layer was created — so the second START threw on the removed layer while the first and third worked. Draw now re-fetches the layer after cleanup, so a second START draws on a fresh layer. Also in this version: the size list is now 24 sizes (XS, S, M, L, XL, XXL, XXXL, XXXXL, 5XL, 6XL — 2XL = XXL, 3XL = XXXL, 4XL = XXXXL are accepted when typed or pasted and shown as their X names); check big sizes against your cutting table, the fronts run tight (XXXL front 24 in vs body half-chest 25-26 in).</p><p class=\"note\">v3.8.11: Manual Review + Load Anyway (High H3, from the 2026-11-20 code scan). START no longer asks with a temporary confirm: when the list that will run has any risk (missing name/number, duplicate number, missing size, unusual sleeve), the panel shows the dialog \"Some rows have status/risk issue. Load to engine anyway?\" with <b>Load Anyway</b> / <b>Review Again</b> — Review Again (or closing the dialog) stops, Load Anyway runs. After Draw, if any player carries a Comment, the run pauses at <b>Manual Review</b>: the sheets stay open and UNSAVED in Illustrator, the commented players are listed grouped by page (page name + player # + [size] + comment, e.g. page 01 — 01_XXL: Suzon sir #01 [XXL] — pant three quarter; a pant-only page is PANT_01), you fix the artwork directly on the pages with Illustrator's own tools (Recolor Artwork — there is no artwork colour picker in this panel for fixing rendered pieces — or copy the correct piece from the main file, delete the rendered piece, paste it in), then press <b>Export &amp; Finish</b>. Only then are the files written, and the status reads \"Saved: &lt;last page&gt;\" (e.g. Saved: 02_XL, Saved: PANT_02) instead of \"Done\". Only commented players are listed. Back names print UPPERCASE on the sheet while the preview keeps the name exactly as you pasted or typed it (\"Suzon sir\" in the preview, \"SUZON SIR\" on the back).</p><p class=\"note\">v3.8.12: fixed the Command Center SIZE_OFF filter for alias sizes (High H4, from the 2026-11-20 code scan). A filter like \"3XL SIZE OFF\" was accepted but silently did nothing, because the roster stores the size as XXXL while the filter compared the raw \"3XL\". The filter now normalises the size (2XL -> XXL, 3XL -> XXXL, 4XL -> XXXXL, XXXXXL -> 5XL, XXXXXXL -> 6XL) when it is typed and when it is compared, in the panel and in the host, so \"3XL SIZE OFF\" really turns those players off for the next run. Canonical sizes (XL, 5XL, 13Y) worked before and still work.</p><p class=\"note\">v3.8.13: fixed the Size/AO ratio tables for alias sizes (High H5, from the 2026-11-20 code scan). A custom ratio row typed as <b>3XL:24,30-12,10-12,20-24,30-…</b> was accepted but silently ignored, because the row was stored under the raw <b>3XL</b> key while the engine looks it up as <b>XXXL</b> — so the run fell back to the built-in sizes and your numbers were never used, with no warning. Ratio rows now normalise the size (2XL -&gt; XXL, 3XL -&gt; XXXL, 4XL -&gt; XXXXL, XXXXXL -&gt; 5XL, XXXXXXL -&gt; 6XL) when the table is read and again inside the engine, so a <b>3XL:</b> row really sizes the XXXL players. Canonical rows (M, XL, 5XL, 13Y) worked before and still work.</p><p class=\"note\">v3.8.14: fixed the sleeve codes hf / f (High H6, from the 2026-11-20 code scan). A sleeve typed as <b>f</b> used to become \"F\", which is not a sleeve the panel knows, so a Full-intended player silently got the Half design — and in a space-separated line like <b>SHAKIL XL f 1</b> the \"f 1\" fell into the Comment and the number was lost entirely. Now <b>hf</b> means Half and <b>f</b> means Full, in any case, in both comma lists and space-separated lists, before or after the number and after the blood group (\"Zakaria 07 XL A+ hf\", \"Obaidul 05 M B- hf\", \"Zohorul 10 XXL no blood f\" all parse — \"no blood\" means no blood group, not a comment). \"Half Sleeve\" / \"Full Sleeve\" work too. An unknown sleeve word is still kept as typed and flagged as an unusual sleeve, never silently turned into Half.</p><p class=\"note\">v3.8.15: fixed reading a single masked design (High H8, from the 2026-11-20 code scan). When one Clip Group alone was selected and read, its white mask shape was counted as a design piece — usually the biggest one — so it could steal the BACK or FRONT role and hide the real artwork. The reader now skips the Clip Group's own clipping path (found by its clipping property, never by shape or colour) when a lone group is opened, so the artwork alone is read as the piece. Reading a whole masked design (several Clip Groups, or one parent group holding them) is unchanged — each Clip Group is still one piece with its mask inside it — and the stored template still keeps the whole clipped design, mask included, so Draw duplicates it exactly as drawn.</p><p class=\"note\">v3.8.16: fixed the PDF export report (High H9, from the 2026-11-20 code scan). A PDF export that wrote no files used to be reported as BOTH exported and failed — the status said \"Exported PDF … Not exported: PDF\". PDF is now recorded as exported only after the folder listing finds the files, so a no-files PDF is reported only as failed. PNG/JPG/TIFF and EPS/AI already recorded only after success, so they are unchanged.</p><p class=\"note\">v3.8.17: fixed two regressions the v3.8.14 sleeve fix introduced (R-H1/R-H2, from the 2026-11-20 regression re-check). (1) A sleeve word at the end of a line used to overwrite a sleeve already set earlier and eat comment words — \"SHAKIL XL Half 1 pant full\" came out Full with comment \"pant\", and \"SHAKIL XL Half 1 f\" came out Full with no comment at all. Now a sleeve word/code is only taken while no sleeve has been set yet — the first sleeve wins, and any later sleeve word stays in the comment (\"pant full\" stays \"pant full\"). (2) \"Half Sleeve\" / \"Full Sleeve\" in a space-separated line lost the number into the comment (\"SHAKIL XL Half Sleeve 1\" gave sleeve Half but no number, comment \"Sleeve 1\"). The space parser now recognises the two-word form before single tokens, so it parses sleeve Half + number 1, before or after the number and after the blood group. Clean hf/f lines, sleeve before/after the number, sleeve after blood (\"Zakaria 07 XL A+ hf\"), \"no blood\" and names like Fahim/Faria are unchanged.</p><p class=\"note\">v3.8.18: fixed the stale-PDF report (R-H3, left over from the v3.8.16 PDF fix). A PDF export that wrote nothing used to be reported as a success when the same folder already held PDFs from an earlier run with the same name and player count — the folder listing found the old files and called them this run's output. A PDF now counts as exported only when its file was written during this run (checked by its modified time) and the fresh files cover every sheet, so a run that writes nothing says only \"Not exported: PDF\", and a run that writes only some sheets says how many it wrote. The old files are never deleted — they stay on disk, they are just not listed as this run's output.</p><p class=\"note\">v3.8.19: fixed the unflagged-mask fallback (R-M3, left over from the v3.8.15 masked-design fix). When one Clip Group alone was read and no path carried the clipping flag, the reader used to skip the FIRST child as the mask — but Illustrator stacks objects in creation order, first at the back, so the first child is the BOTTOMMOST, not the topmost, and in a real file the first child is the artwork: the fallback silently dropped the artwork and kept the mask as the piece. Now no path is ever skipped by position: a flagged mask is still skipped by its clipping property, and an unflagged mask is skipped only when one path strictly encloses all the others (and the stacking order agrees when it can be read) — and even then the read warns you. When the mask cannot be identified with confidence, nothing is skipped at all: the group is read as unmasked, all children stay pieces, and the warning tells you to check the mask is the topmost item or re-make the Clip Group. Reading a whole masked design is unchanged.</p><p class=\"note\">v3.8.20: fixed the alias-collision in the ratio tables (R-M2, left over from the v3.8.13 alias fix). A table with BOTH spellings of one size — a 3XL: row and an XXXL: row — used to silently throw one row away: the second row overwrote the first and its numbers vanished with no error, in the panel and in the engine. Now it is an ERROR, not a warning: the table cannot be saved and the run is refused until you remove one of the two rows, and the error names both spellings (3XL and XXXL both mean XXXL). There is no safe winner — the two rows give different numbers for the same size — so nothing is silently picked. The same check covers 2XL/XXL, 4XL/XXXXL, XXXXXL/5XL and XXXXXXL/6XL, a repeated identical spelling, and the Size Preset tables too. A table with only one spelling of each size works exactly as before.</p><p class=\"note\">v3.8.21: fixed three leftovers from the v3.8.14 sleeve fix (R-M1/R-M5/R-M6, from the 2026-11-20 regression re-check). (1) A blood group dash-joined to a sleeve word — \"SHAKIL XL B-Half 1\" — used to lose the blood group AND the number (sleeve Half, no number, comment \"B Half 1\"); it now parses as blood B-, sleeve Half, number 1, and the same for \"O-Full\" and \"AB-Half\". A blood group before the sleeve and number (\"SHAKIL XL B- Half 1\") parses too. (2) Bulk lines now accept the sleeve codes: \"M 20 f\" and \"M 20 hf\" used to parse as 0 rows with a misleading \"has a size but no player name/number\" error; they are now bulk rows of 20 Full / Half jerseys. (3) A comment ending in \"no blood\" is no longer eaten: \"SHAKIL XL Half 1 print no blood\" keeps the comment \"print no blood\" — \"no blood\" only means \"no blood group\" when it is the whole remainder after the sleeve and number (\"SHAKIL XL Half 1 no blood\" still means no blood group). \"SHAKIL XL Half 1 no blood f\" still keeps the comment \"no blood f\", as in v3.8.17. Hyphenated names are unchanged (\"MARY-JANE\" still becomes \"MARY JANE\").</p><p class=\"note\">v3.8.22: fixed the Manual Review blind spot (R-M4, left over from the v3.8.11 review fix). A commented player the run skipped used to vanish from Manual Review entirely — the host only reports players with pieces, so a player with no pieces (run without an unread design, or every part switched off) had no sheet and was never listed, with no warning that a commented player was dropped. Manual Review now lists such players under \"Not rendered\" (name, number, size and comment, plus why they were skipped — the missing-design reason when the panel excluded them, otherwise the host\'s own miss reason, or \"reason unknown\" when neither reported one). When every commented player rendered, there is no \"Not rendered\" section at all. Export & Finish is unchanged — it still exports the rendered sheets; a not-rendered player has no pieces to export.</p><p class=\"note\">v3.8.23: fixed two Lows from the 2026-11-20 regression re-check. (1) The staged Export response now returns sheetPlayers too — Pack, Draw and the single-call Run already did, but Export did not, so the four responses are now consistent; the panel already held Draw's copy, so nothing in the panel flow changes. (2) The Help text now says kids sizes are 1Y–14Y (it said 1Y–12Y, while the canonical kids sizes run to 14Y). The R-L2 preset-table alias collision (two spellings of one size in a Size Preset table) was checked and is already fixed — v3.8.20's claimSize check covers the preset tables, so nothing was changed there.</p><p class=\"note\">v3.8.24: fixed the nested name/number drag (Medium M1, from the 2026-11-20 code scan). When the name or number frame was grouped inside a piece other than its owner — for example inside the sleeve group while the owner is BACK — placing BACK used to move the WHOLE sleeve group by BACK's shift, so the sleeve landed in the wrong place on the sheet (twice over when both the name and the number lived there, once per frame). Now only the name/number frame itself moves with its owner, and the sleeve lands at its own packed spot, whichever piece is placed first. Designs where the name and number already sit inside the back group work exactly as before, and the blood group still prints above the name.</p><p class=\"note\">v3.8.25: mapping now checks the placeholders (Medium M5, from the 2026-11-20 code scan). Mapping a role used to only rename the selection, so mapping a wrong or empty group succeeded silently and the failure only showed up at Draw or as a missing-name warning at Read. Now, when you map FRONT or BACK, the panel also reports what placeholder texts it found inside the mapped item — one line per placeholder, e.g. \"Number text → FRONT_NUMBER [content: 02]\" and \"Blood text → NOT FOUND\" — and the same readout is shown for every mapped FRONT/BACK role whenever the mapping is re-read. A mapped item with no placeholders still maps fine; it reports NOT FOUND so you can see the gap and fix it before running. Sleeves, ribs, pant, trouser and colour source carry no placeholders, so they show no readout.</p><p class=\"note\">v3.8.26: fixed the per-run log file reuse (Medium M2, from the 2026-11-20 code scan). Pressing START twice with the same list used to append the second run's lines to the first run's own log file with no header, so two runs mixed in one file — every run now gets its own file (Desktop\\M1JerseyEngine-RunLog-YYYY-MM-DD-HHMMSS-N.txt, where N is a counter that keeps two runs in the same second apart) with its own header, and turning the crash log off and back on starts a fresh file instead of reusing a stale one. The single appended log (M1JerseyEngine-RunLog.txt) is unchanged — every line still lands there too.</p><p class=\"note\">v3.8.27: fixed the over-broad canvas-error check (Medium M3, from the 2026-11-20 code scan). A sheet whose artboard rect failed validation used to be treated as a canvas crash, so Draw skipped the rollback and left empty new layers plus a stray sheet artboard while the previous good draw was already gone. The refusal is now tagged as a validation error, not a canvas crash — a real canvas crash (Illustrator error 1095724867 'AOoC' from artboards.add) still skips the rollback exactly as before. Draw also checks every sheet rect BEFORE removing the previous draw, so a bad rect is refused while the previous draw is still intact and still exportable.</p><p class=\"note\">v3.8.28: fixed the ruler-origin canvas probe (Medium M4, from the 2026-11-20 code scan). The canvas probe reads the position of a text frame pushed to the canvas edge — but that position is relative to the document ruler origin, while the sheet grid and the canvas check work in absolute pasteboard coordinates. If you had moved the ruler origin (dragged from the corner where the rulers meet), the measured canvas bounds came back shifted by the full move, so valid sheets could be refused on one side and an out-of-canvas sheet could be passed on the other. The probe now adds the ruler origin back (read from the document) so the bounds are the true canvas, and the bounds are re-measured whenever the ruler origin changes. If you never moved the ruler origin, nothing changes for you — the default origin is [0,0] and the probe measures exactly as before.</p><p class=\"note\">v3.8.29: fixed Edit Selected Row silently resetting an unrecognised sleeve to Half (Medium M6, from the 2026-11-20 code scan). Opening Edit Row on a player whose sleeve was kept as typed — \"f\", \"Hf\" or \"Full sleeve\" — matched no option in the sleeve dropdown, so the browser showed the first option (Half) and Save wrote Half even when you only changed the name. The dropdown now normalises the sleeve when it opens (f means Full, hf means Half, \"Full sleeve\" means Full), so the right option is already selected, and a sleeve the panel does not recognise at all is shown as its own option (\"Long (unknown — kept as typed)\") instead of vanishing — Save keeps the original value unless you pick Half or Full yourself. The same guard covers the size dropdown (\"3XL\" preselects XXXL; an unknown size is kept as typed).</p><p class=\"note\">v3.8.30: fixed blood groups stored raw at three intake points (Medium M7, from the 2026-11-20 code scan). A Gemini row with blood \"A+ve\" or \"A POSITIVE\", or typing \"A POSITIVE\" in the Blood column, used to store the raw text (\"A+VE\" / \"A POSITIVE\") — the raw string was then sent to the host (whether the host normalises it was never verified) and written back out by CSV download, and a value that is not a real blood group at all stored raw too, counted 0 blood in stats and was logged \"Blood NOT included\". Blood is now normalised at every intake point (download-order CSV, the table Blood column, Edit Selected Row) with the same normBlood the other parsers already used, so \"A+ve\", \"A POSITIVE\", \"a+\" all store as \"A+\". A value that is not a real blood group stores as empty (no blood) — the same as the short-order, bulk and space parsers already did — never as raw text, and no new blood value is invented.</p><p class=\"note\">v3.8.31: fixed hyphenated names (Medium M8, from the 2026-11-20 code scan). A space-separated line like \"MARY-JANE 10 XL Half\" used to lose the hyphen — the dash was replaced with a space before tokenising, so the name came out \"MARY JANE\". A dash between two letters is now kept as part of the name (\"MARY-JANE\", \"AL-AMIN\", \"MARY-JANE-SMITH\"), while a dash still works as a separator where the parser relies on it: around numbers and sizes (\"Sumon 10 -2XL\", \"Alamin 10-2XL\", \"JUNAYED -10- 8 YEAR\") and next to a size or sleeve word (\"SUMON-XL\" still means name SUMON, size XL). Blood groups are unchanged — \"B-\"/\"O-\"/\"AB-\"/\"A-\" and dash-joined \"B-Half\" still parse as before. One deliberate limit: a hyphenated name whose second part is exactly a size or a sleeve word (\"MARY-Half\", \"MARY-F\", \"S-JANE\") still splits at that dash, because the dash there cannot be told apart from a separator — see WORKLOG.</p><p class=\"note\">v3.8.32: fixed the bulk lines (Medium M9, from the 2026-11-20 code scan). A bulk line like \"M 20 sets\", \"M 20 pc\", \"M 20 pcs Half\", \"M 20 A+ Half\", \"M,20,pcs\" or \"M ২০ pcs\" used to fail with a misleading \"has a size but no player name/number\" error — the old one-regex bulk match only allowed sleeve, then blood, then pcs/set, in that order, ASCII digits only, 1-4 digits. They now parse as bulk rows, exactly like \"M 20 pcs\" — plural \"sets\"/\"pcs\" and singular \"pc\", the sleeve and blood group in either order after the count, commas instead of spaces, and Bangla digits for the count. The 200-per-line cap is unchanged: \"M 10000\" now errors \"bulk line capped at 200 per line\" instead of failing as no size, so a typo still cannot nest thousands of jerseys. Two variants stay unsupported on purpose: \"M 20 pcs Yes\" — a bare \"Yes\" cannot tell ShortPant from Trouser, so it is not guessed — and semicolons (\"M;20;pcs\"); both still list as an error, never silently. See WORKLOG.</p><p class=\"note\">v3.8.33: fixed the bulk counts disagreeing (Medium M10, from the 2026-11-20 code scan). A bulk line like \"M 20 pcs\" used to count as 1 in the CSV Creator preview (Half Sleeve: 1) while the roster stats counted it as 20 (Half: 20), and when the host did not report its own counts the run log said \"Blood groups included: 1 of 3\" and the saved run ledger stored 3 players for a 3-row / 55-piece bulk run. The preview now counts a bulk row by its quantity for Half/Full, Blood, Short Pant and Trouser — the same numbers the roster stats show — and the run completion and ledger fall back to the expanded 55-piece roster when the host reports no counts. The preview Total still counts rows (3 rows for M 20 + L 30 + XL 5), Risk is still +1 per bulk row, and when the host does report its counts those are used exactly as before. See WORKLOG.</p><p class=\"note\">v3.8.34: fixed naming a bulk row in Edit Selected Row (Medium M11, from the 2026-11-20 code scan). A bulk row like \"M 20\" that you named TEST in Edit Row used to keep its bulk quantity and BULKQTY:20 comment, so a CSV download wrote \"TEST,,M,Half,,No,No,BULKQTY:20\" and re-importing it dropped the name TEST and brought the row back as a nameless bulk row of 20. Edit Row now clears the bulk quantity and the BULKQTY comment when you give a bulk row a name or a number — exactly like typing a name into the table already did — so the row becomes a normal named row and survives a CSV round-trip with its name. A bulk row edited for size or sleeve only, with no name and no number, stays a bulk row. See WORKLOG.</p><p class=\"note\">v3.8.35: fixed `30i`-style numbers in space format (Medium M12, from the 2026-11-20 code scan). A line like \"Riyad 30i XL Half\" used to treat \"30i\" as part of the name (\"RIYAD 30I\") and leave the number blank, because the space parser only accepted pure-digit numbers. A number token that starts with digits and then has letters (\"30i\", \"10A\", \"7B\") is now the player's number, kept exactly as typed — the CSV format already kept it. A name word that does not start with a digit is never taken as a number. See WORKLOG.</p><p class=\"note\">v3.8.36: fixed duplicate-number detection (Medium M13, from the 2026-11-20 code scan). Numbers that only differ in spelling — \"01\" vs \"1\", \"007\" vs \"7\", \"30i\" vs \"30I\" — used to be treated as different numbers, so no duplicate risk was flagged. The duplicate check now compares a normalised key (Bangla digits to ASCII, uppercased, leading zeros stripped from the leading digit run), so those pairs are flagged as one duplicate and the risk line names both spellings (\"01 / 1\"). The numbers themselves are never changed: \"01\" stays \"01\" in the table, the CSV and the host payload, and still prints as \"01\". Distinct numbers (\"1\" vs \"2\") are still not flagged, and the Risk model is unchanged — duplicates still count as Risk, one per duplicated number. See WORKLOG.</p><p class=\"note\">v3.8.37: fixed light-theme yellow text (Medium M14, from the 2026-11-20 code scan). The fabric line, the filters line, the mapping status and the match-source text were yellow (#ffcc00) with no Light-theme override, so in the Light theme they were unreadable on white (~1.5:1 contrast). In Light they are now the dark amber #8a6400 — the same override the suggestion line already used — and the grey notes (#999) are #666 in Light, like the scan/card notes. The Dark themes are unchanged: still yellow #ffcc00 and grey #999. See WORKLOG.</p><p class=\"note\">v3.8.38: fixed the mislabelled \"Player List\" button (Medium M15, from the 2026-11-20 code scan). The button only ever added one blank row, but it was labelled \"Player List\" and Help said it loaded the 15-player sample — so following Help gave one empty row instead of the sample. The button is now \"Add player\" (same in Bangla), Help says it adds one blank row and points at CSV Creator's \"Load sample (15)\" for the sample, and the README says the same. The button's behaviour is unchanged — it still adds exactly one blank row, never the sample. See WORKLOG.</p><p class=\"note\">v3.8.39: flagged the unverified default ratio rows visibly (Medium M16, from the 2026-11-20 code scan). The shipped Size Ratios defaults still carry 5Y sleeve 4.11 and 8Y back 19.4 — the two rows Help already called out as looking wrong — and the correct numbers need cutting-table verification, so no value was changed: the warning under the Size Ratios box now names whichever suspect values are still in the table (yellow in Dark, dark amber in Light) and hides only when both are corrected; Edit-save, Load, preset apply and grading all refresh it. The AO 9Y/10Y rows are not flagged — the original malformed 14.20.5 was already corrected by pattern to …,8-14.8,20.5. See WORKLOG.</p><p class=\"note\">v3.8.40: removed dead code and fixed stale strings (Lows L1, L2, L15, L17, L18, from the 2026-11-20 code scan). The run log now names the current version instead of v3.8.7; the dead kids-size preset list, the dead layer-list host entry and the dead .pref select rules are gone; and the logger comment now says the log opens in \"a\" (append) mode, which is what the code does. Nothing else changed — no behaviour, no numbers. L16 was left alone: the scan-time stamp is still shown in the panel, so its date call stays. See WORKLOG.</p><p class=\"note\">v3.8.41: three small input fixes (Lows L4, L5, L9, from the 2026-11-20 code scan). The DPI box is now a number field (72–1200, step 1 — the same limits the panel already clamped to, so an empty or out-of-range value still falls back to 300 / clamps as before); it is 52px wide so 1200 fits with the number spinners. The two footer rows now wrap instead of overflowing on a narrow panel. A leading UTF-8 BOM in a pasted or loaded list is now stripped where the list is read, so the first header or name can never carry it (the parsers already trimmed it — this is a guard, not a behaviour change; see WORKLOG). Nothing else changed — no behaviour, no numbers. See WORKLOG.</p><p class=\"note\">v3.8.42: three small defensive guards (Lows L13, L20, L6, from the 2026-11-20 code scan). A Short Pant / Trouser value of \"Y\" or \"YES\" in a CSV list now counts as Yes (it used to count as No — Gemini writes \"Y\"); \"Yes\", \"true\" and \"1\" still count as Yes, and \"No\", \"0\", \"Yep\" and a blank still count as No. The panel's startup buttons now survive a missing button — if a control is ever absent, only that control is lost, never the whole panel (every control is present today, so this changes nothing you can see). The engine now writes a number as text even if a list ever sends one instead of a word. Nothing else changed — no behaviour, no numbers. See WORKLOG.</p><p class=\"note\">v3.8.43: two small size fixes (Lows L7, L14, from the 2026-11-20 code scan). The Settings kids-size preset now offers 13Y and 14Y as well as 1Y–12Y, matching the 1Y–14Y kids range already stated here; the Short Pant and Trouser size presets stay S–XL — longer sizes still use the Custom number, because the preset inch values are estimates to check against your cutting table and no longer size has a verified preset value (see WORKLOG). The stats line now groups the same size under one name even if a list writes it two ways (3XL and XXXL, or m and M, are one size in the counts); the sizes stored in your list and shown in the table are unchanged. Nothing else changed — no behaviour, no numbers. See WORKLOG.</p><p class=\"note\">v3.8.44: one small photo-reading fix (Low L11, from the 2026-11-20 code scan). A photo that failed to read used to leave its OCR worker running — every failed photo leaked one worker until the panel reloaded; the worker is now stopped on failure too. Reading a photo still uses English only. Nothing else changed — no behaviour, no numbers. See WORKLOG.</p><p class=\"note\">v3.8.45: mapping is now durable (idea (3) from the ClipMask comparison). Mapping a part still renames it to its M1_* name, and now also writes an M1_BIND:&lt;ROLE&gt; tag into its note — your own note text is kept, the tag is just added. If you rename the layer back afterwards, the mapping still holds because of the tag, and it survives reopening the file. If you select a logo or path inside a masked (Clip Group) piece and click a role, the whole Clip Group is mapped, not the inner path. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.46: the auto-scan now reads layer names tolerantly (idea (4) from the ClipMask comparison). A part named Front-Panel, front_panel or FRONT PANEL is all the same Front, and an M1_* name in any spelling (m1_front, M1-Front) still counts as mapped — the name shown in the Layers panel is never changed by this, only how it is read. Collar, Coller and Neck all count as the neck/collar piece in the Media quantities. A near-miss such as FRONTIER still does not match Front. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.47: two small export/log helps (ideas (6) and (7) from the ClipMask comparison). The Command Center log now has a Copy log button — it copies the whole run log so you can paste it into a message; if the panel cannot reach the clipboard it says so in the log instead of failing quietly. And a second run into the same output folder no longer overwrites the first run's files: EPS/AI and PNG/JPG/TIFF files get _2, _3… before the extension (TEAM_01_-sheet-1_2.png), and PDF files get the same _2 on the name prefix (TEAM_01_2-M1 Sheet 1.pdf) because Export for Screens builds the PDF name itself — the sheet part of the name is unchanged, and the fresh-files-only PDF check is unchanged. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.48: mapping one item to a new role now clears its old role tag, so a remapped part never reports its old role. One item holds exactly one M1_BIND tag — the last mapping wins. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.49: when Clip Groups are nested, mapping now climbs to the OUTERMOST Clip Group — the piece — instead of the inner logo mask group. If the climb passes an inner Clip Group, the mapping warns and names both groups, so you can see which group was mapped; if the inner group is the real piece, select it directly and map it instead — a Clip Group selected directly still maps as-is. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.50: if a mapped design is duplicated in Illustrator, the mapping now lists each role once and warns about the extra copy instead of hiding it behind one green tick — the status line says which role is mapped twice, so you can delete the extra copy and Re-scan. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.51: the Active Panel auto-scan now reads note tags too — a mapped part renamed back to a plain name stays found (it shows as found by its note tag), so the scan and the mapping no longer disagree after a rename. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.52: Replace no longer blanks a tolerantly-spelled layer name — a descriptive name such as 'M1 Front' is renamed to 'M1 Front (old)' instead, so you can still find it and it never counts as mapped again; only the exact M1_FRONT name is cleared. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.53: Read design now honours tolerantly-spelled mapped names — a group named m1_front or M1-Front forces FRONT exactly like M1_FRONT, including the sleeve side (M1-SLEEVE-L-HALF reads as the left sleeve). Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.54: Copy log now really copies the whole run log — each host log line the live run card polls is added to the panel log too, so the pasted log holds the per-stage lines and export paths, not just the panel-side summary. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.55: the PDF prefix bump now stops at 100 prior runs — a 101st PDF run into the same folder fails cleanly with a Too many files message instead of silently overwriting the _100 run's PDFs. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.56: one run's raster files now all carry the same suffix number — deleting one _2 file between runs no longer makes a single sheet reuse _2 while its siblings go to _3. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.57: the auto-scan's neck count now treats M1 and trailing numbers as fillers — a layer named M1 Neck or Coller 2 counts like Neck does. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.58: tagging a note that already ends in a semicolon no longer doubles the separator — shop note; becomes shop note; M1_BIND:FRONT, not shop note;; M1_BIND:FRONT. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.59: a full output folder is now reported as exactly that for EPS/AI — Too many files named …, not export copy failed. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.60: Copy log on an empty log now says so instead of claiming Copied (or claiming the clipboard is broken). Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.61: mapping a path inside an unflagged group now warns that no Clip Group was found and the item itself was mapped — select the piece group directly if it is a masked piece. A top-level selection still maps silently. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.62: replacing a mapping no longer rewrites the old item note spacing — removing a tag drops only the tag segment and keeps the rest byte-for-byte. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.63: Copy log no longer claims Copied when the clipboard answer cannot be verified — a non-promise clipboard result falls through to the fallback instead. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.64: a quote or backslash in a tagged layer name (e.g. Front 12\") no longer breaks the mapping list — GetMapping escapes layer names, so the mapping modal reads them verbatim. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.65: \"Run without them\" no longer excludes the wrong players when a bulk row comes first — exclusions are now sent on the expanded-roster index basis (every copy of an excluded bulk row is skipped) with a stable name+number key the host also matches on. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.66: the shared raster suffix no longer names a file that already exists — after runs 1–4, deleting sheet-1_2 and sheet-2_4 made the next run reuse suffix 4 and silently overwrite sheet-1_4.png; the shared suffix now bumps until it is free for every sheet in the run. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.67: a failed re-draw no longer discards the previous good run — a 7-player draw followed by a 15-player re-draw that fails on canvas fit used to leave the stored run empty and Export refusing \"No packed run\" while the old sheets sat intact; the previous run is now restored when the failure comes before any document change, so Export still works on it. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.68: a space-separated line no longer loses the blood group (and the number) when the sleeve word comes first — \"SHAKIL XL Half 1 A+ f\" used to parse with the blood empty and the comment \"A+ f\", and \"SHAKIL XL Half B- 1\" lost both the blood and the number into the comment; the parser now takes a blood group after the sleeve and before the number, and looks past a trailing sleeve word for the blood behind it. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.69: a read no longer shows a Clip Group warning left over from an earlier read — the clip warning is now cleared at the start of every read, so a plain two-path read after an unflagged Clip Group read shows only its own warnings. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.70: tagging a design no longer strips the leading spaces from its note \"  shop note\" used to come back \"shop note; M1_BIND:FRONT\" after mapping; the note’s own text is now kept exactly as written, with the tag appended after it. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.71: the suspect-ratio warning no longer misses trailing-zero spellings — \"4.110\" and \"19.40\" are the same values as \"4.11\" and \"19.4\", so they now flag the 5Y sleeve and 8Y back rows just like the plain spellings; a genuinely different value still does not flag. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.72: PNG and JPG export no longer set artboardRange — that property does not exist on the PNG/JPG export options, so the export threw live (and the old artboardClipping spelling was wrong too); each sheet's artboard is now made active before its file is written and the active artboard is restored afterwards, so every sheet file holds its own sheet. TIFF is unchanged. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.73: TIFF export no longer sets artboardRange — that property is silently ignored live unless saveMultipleArtboards is true, so every sheet file held sheet 1 with no error; each sheet’s artboard is now made active before its file is written (the same loop PNG/JPG use since v3.8.72) and the active artboard is restored afterwards, so every sheet file holds its own sheet. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.74: design mode never rotates pieces \u2014 the packer used to rotate a design piece under Nesting, Canvas or Max Fill while Draw moved the duplicate straight, so the artwork landed off-sheet or in the wrong slot and the run still reported success; the design is now packed exactly as drawn, and a piece that only fits rotated is refused with a clear message instead. Rectangle mode still rotates exactly as before. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.75: a pant-only run is possible again \u2014 turning all 6 body parts OFF used to refuse the run even when players needed only the Short Pant or Trouser; the run now goes ahead when at least one player on the list needs a pant or trouser, and is only refused when there is genuinely nothing to draw. Pant-only sheets are named PANT_01, PANT_02. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.76: a size word inside a name no longer hijacks the size \u2014 \"SHAKIL M RAHIM XL Half 1\" used to come out size M with the real size demoted to the comment and the number lost; a bare single-letter size (S/M/L) is also a person's initial, so when a longer size token exists in the line it wins, and a sleeve+number buried after name words (\"SHAKIL XL RAHIM M Half 1\") is now found too. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.77: a locked text frame no longer aborts the whole Draw run \u2014 the contents write in m1SetText used to throw out of Draw with \"Draw error: contents assignment failed\", refusing a run whose sheets were already drawn; the write is now guarded like the textFont read/restore beside it, so the frame keeps its previous text (a fresh label/blood frame stays blank), the run carries on, and the affected piece is listed as a warning naming the player and piece \u2014 check the sheet before printing. A blood frame that could not be written is not counted as blood drawn. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.78: a renamed-back design now reads by its mapping, not by geometry guesswork \u2014 ReadDesign ignored M1_BIND: note tags at all three forced-role sites (selected group, per-piece, sleeve side), so a design renamed back to plain names read FRONT/BACK backwards and sleeves by their position; the tag is now consulted when the name is not itself a role name, the same rule GetMapping and the scan already use \u2014 a name that is a role name still wins over a stale tag. The scan's rib quantities are tag-fed too, so a tagged rib piece now counts toward neck/cuff/sleeve rib. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.79: a failed bigger re-run no longer strands the previous good draw \u2014 the S3-M2 restore was bypassed by the panel\'s real Pack-then-Draw order: Pack overwrote the stored run with the new (undrawn) pack, so Draw\'s stash held the new pack, not the last drawn run, and Export then refused \"roster or options changed\" while the old sheets sat intact. A separate drawn-run stash now holds only runs that were actually drawn, and the Draw catch restores from it; a successful new Pack-Draw-Export still exports the new run. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.80: a failed single-call Run no longer discards the previous good run \u2014 the Run catch nulled the stored run on every failure, even a canvas-fit refusal before any document change, so Export then refused \"No packed run\" while the old sheets sat intact. The Run catch now restores the stored run from the drawn-run stash on a pre-mutation failure, exactly as Draw does (only when the stash belongs to this document); a failure after the first mutation still clears the run, and a successful new Run still exports the new run. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.81: Pack and Run no longer claim Reuse artboard on a too-small artboard \u2014 the packer drops the canvas when the artboard cannot hold the largest piece, but both messages still claimed reuse (and labelled the engine \"reuse artboard\") whenever the option was on. Both messages now key off whether sheet 1 actually reuses the artboard, and say plainly when the artboard was too small instead. Pack does not refuse \u2014 a too-small artboard with fresh roll sheets is a valid run, just not a reuse. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.82: Export now verifies the sheet artboards before writing anything \u2014 a sheet artboard deleted or renamed after Draw (for example while fixing artwork during Manual Review) used to shift the stored indices, so the wrong sheet was exported under the right filename. Export now refuses with \"The sheets changed since Draw \u2014 press START again\" instead. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.83: the Disabled Parts Confirmation is a real dialog now \u2014 START used to ask with a native confirm (one comma-joined sentence), and Short Pant / Trouser could never appear in it at all. The run now stops at a modal titled \"Disabled Parts Confirmation\" with a bullet list of every disabled part (body parts from the Active Panel toggles; Short Pant / Trouser from the Short Pant / Trouser checkbox of the selected engine when a player needs one, or from a read design that holds no pant/trouser piece for a player who needs one) and the question \"Do you want to start the engine without these part(s)?\" \u2014 YES, START runs, NO, GO BACK (or X / Esc / overlay) stops the run, in the same place and order as the old confirm. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.84: the output folder now gets its report files \u2014 Export writes _MISS_REPORT.txt (from the completion miss list, so the printer sees exactly which players were missed and why) and Production_Report.txt (players, panels, sheets, fabric, formats and the file list) into the same client folder as the sheets. A second run into the same folder writes _MISS_REPORT_2.txt / Production_Report_2.txt instead of overwriting the first run's reports. With no misses the miss report is still written, saying so. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.85: Media Control is rendered now \u2014 the collar length (Collar (in), new field) and the collar/neck/cuff/rib quantities used to be recorded and never drawn. A collar length now becomes a solid block the roll width wide and that many inches tall, on its own accessories sheet (ACCESSORIES_1) after the player sheets, and the quantities are recorded on that sheet, in the run message and in the Production_Report. The solid is black \u2014 check the colour before printing, because the original picks it from a colour source this panel has no picker for. A run with no Media Control values set gets no accessories sheet at all. The player-sheet counts, the fabric estimate and the packing are unchanged. What is still missing: solid gap-fill blocks ON the player sheets \u2014 the video shows one but never demonstrates the rule for which gaps get filled, so that part is not built rather than guessed. v3.8.86: every bridge call now has a 15-second timeout \u2014 a hung ExtendScript call used to hang the panel silently with no stage and no error. Each staged call (Pack, Draw, Export) now fails after 15 s with \u201cIllustrator bridge timeout: \u201d plus the stage that hung, so the run stops with a named error instead of freezing, and START can be pressed again. A reply that arrives after the timeout is ignored, so a timed-out stage can never finish the run twice. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.87: the panel re-checks the host is alive before Pack and Draw - START first pings the host (M1JerseyPing) and only packs when the host answers with its version, and the same check runs again before Draw, so a bridge that dies during a step-by-step pause is caught before Draw instead of failing inside it. If the ping fails, the run refuses with 'Host bridge dead - the panel cannot reach Illustrator. Reload the panel...' instead of failing inside Pack or Draw, so a dead bridge can no longer be mistaken for a Draw crash. An older host without the ping is still usable - the panel notes it and continues. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.88: the modal titles and the mode-suggestion title are legible in the Light theme now - the modal title was #ffd27a on white (1.42:1) and the suggestion title #ffcc00 on white (1.51:1), so both now use the dark amber #8a6400 (5.38:1 on white) that the other yellow text already uses in Light. The Disabled Parts dialog title keeps the same #8a6400 - its old scoped rule is gone, the general modal-title rule covers it now. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.89: a blood group followed by any trailing comment word is no longer lost into the comment - \"SHAKIL XL Half 1 A+ urgent\" used to come out with no blood group and comment \"A+ urgent\", so the blood group never printed and nothing warned about it; the parser now scans the rest of the line for a blood group anywhere and takes the first one, leaving the rest as the comment. Blood at the end, blood before a trailing sleeve word, \"A+ve\" and the CSV blood column all still work as before. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.90: a saved parser recipe no longer poisons a mixed-format list on re-import - the recipe is keyed on the first line, so a paste starting with a space-format line saved space, and on the second import the CSV line was forced through the space parser and dropped with a has-a-size error even though the identical text imported fine the first time; a line that fails under the forced mapping now falls back to per-line auto-detect before erroring, so the second import gives the same rows as the first. Uniform space and CSV lists still import through their recipes exactly as before, the recipe store, lookup and save are unchanged, and a line that fails in both formats still errors exactly as before. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.91: editing a bulk row's comment no longer loses its quantity on download + re-import - \"M 20 pcs\" edited to comment \"urgent order\" used to download as \",,M,Half,,No,No,urgent order\" and re-import as 1 piece instead of 20, because the parser only recognised a comment that was exactly \"BULKQTY:20\"; the download now writes \"BULKQTY:20, urgent order\" and the parser re-derives the quantity from a comment that starts with \"BULKQTY:20\", keeping \"urgent order\" as the comment. An old file with the exact \"BULKQTY:20\" comment still re-imports as 20, and a normal row's comment edit round-trips unchanged. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.92: Download CSV no longer exports the old roster when the pasted list does not parse - the roster held \"SHAKIL, XL, Half, 1\", the paste \"GARBAGE NO SIZE HERE\" parsed to 0 rows, and the button silently downloaded the old roster; a non-empty paste that parses to 0 rows now refuses with \"The pasted list did not parse — nothing downloaded\" and downloads nothing. A paste that parses still downloads the pasted rows, and an empty paste box still downloads the current roster. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.93: a stored run-history entry without export formats no longer blocks the completion modal \u2014 an older or corrupt run-ledger entry (no `formats` field; the current writer always stores it) used to throw in the run-history line (`r.formats.join`), so the run finished and the status read Done but the \"Run complete \u2014 diagnosis\" modal never appeared; the history line now guards the formats read and shows \"no export\" for such an entry, and an entry with formats still shows them. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.97: The scan now finds a sleeve named after the body part - a layer called \"Front Sleeve Half L\" used to mark nothing at all, because the scan's front branch stopped at the front phrase check and never reached the sleeve check; the front and back branches now fall through to the sleeve check when their phrase check fails, so that name marks the left half sleeve, and \"Back Sleeve Full R\" marks the right full sleeve. A plain \"Front\" still marks Front, a plain sleeve name still marks its sleeve, and a name like \"Front Door\" still marks nothing. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.98: The sheet info frame no longer lists comments of players who were not drawn - a disabled player's comment used to appear in NOTES even though the misses correctly said they were excluded from the run; the info frame now lists comments only for players the run actually drew, so a disabled GHOST with comment \"DO NOT PRINT\" leaves no NOTES line at all. A drawn player's comment still lists exactly as before. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.99: A format listed twice no longer exports everything twice - PNG listed twice used to report Exported PNG x2, PNG x2 and write every sheet file twice; the format list is now deduped (keeping the order) before the export loop, so each format exports once per sheet. A single format and distinct formats are unchanged. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.100: The Ready/Issue pill now follows the player list - it used to say Ready even with no list loaded and there was no No CSV selected state at all. With no rows it shows Issue 'No CSV selected'; with rows but none able to run (all disabled or filtered out) it shows Issue 'No players to run'; with an effective row whose size is unknown it shows Issue 'Invalid size in list'; with a valid list it shows Ready. Clicking the pill reports its own state. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.101: The run card now carries the warning from the original run card: The engine can make mistakes. Please check the output files after it finishes. It used to show only the stage, sheet, player, last log line and log path, so a run that reported Exported could be trusted without ever looking at the files - the silent TIFF failure in the scan is the proof. The warning is part of the card itself, so it is there on every completed run, success or failure, not only when something goes wrong. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.v3.8.106: A semicolon in a space-format line no longer kills the line \u2014 `SHAKIL XL Half 1; urgent` used to fail as \"has a size but no player name/number\u2026\" because the semicolon routed the line to the CSV parser; when the text before the first semicolon already parses as a space-format line, the semicolon is now treated as a space, so the line parses as SHAKIL, size XL, sleeve Half, number 1, comment \"urgent\". A real semicolon-separated CSV line (SHAKIL;1;XL;Half) still parses as CSV, and a line whose text before the semicolon is not a player line still fails exactly as before. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.v3.8.107: The preview Age Size count now counts a bulk row at its full quantity \u2014 `5Y 20 pcs` used to count as Age Size 1 while Half counted 20, so the CSV Creator preview showed Age Size: 1 for 20 kids pieces; a bulk age-size row now adds its quantity, like Half, Full, Blood, Short Pant and Trouser already do. A single age-size row still counts as 1, and a bulk row of 1 is unchanged. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.v3.8.108: A download-order CSV line no longer drops fields beyond the 8th \u2014 the 9th field is the Status column, not a comment: a row like `SHAKIL,1,XL,Half,A+,Yes,No,hi,OK` now loads with comment `hi` and no Manual Review pause, while a genuinely extra field is kept in the comment (`hi, extra`) instead of being silently dropped. A bulk row with Status OK still re-derives its quantity, and an 8-field line is unchanged. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.109: photo list reading actually works now \u2014 the bundled OCR files are uncompressed, but tesseract.js 5.1.1 defaults to fetching eng.traineddata.gz, which is not bundled, so every photo read 404\u2019d and the panel sat at \u201cReading photo\u2026\u201d forever with no error; the worker now loads the bundled eng.traineddata as-is (gzip:false), a photo read that still hangs is refused after 60 seconds instead of hanging forever, a photo with no readable text reports that instead of an empty success, and the photo text is added below any pasted text instead of silently replacing it \u2014 nothing is loaded until you check the text and press Preview list. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.147 (preset dialog resize - the Size preset dialog can be dragged wider or narrower, and it stays inside the panel border): Md. live-tested v146 and the Size preset dialog ran out of the panel border, and in compact and mobile view he could not shrink it at all. The dialog now has a drag grip at its right edge - pull it left to shrink, right to expand - by mouse and by touch, and the chosen width is saved and kept when the dialog is reopened. A stored width is capped to the panel when the dialog opens and when the panel is resized, so it never runs past the border. The 13-column table still scrolls inside its own wrapper. Nothing else changed.</p><p class=\"note\">v3.10.146 (live v145 fix - Read Half gets the half sleeves, manual half mapping works, desktop preview sized like mobile): Md. live-tested v145 and Read Half caught bodies only, no sleeves, while Full was fine. Read Half now gets the half sleeves - a claimed sleeve keeps its length instead of being re-read as full, so a tall half sleeve no longer drops from the Half slot and a half sleeve the operator mapped survives the slot filter too. The shape extension now scans every page item at every depth, and a sleeve nested in a group, or a group mapped as both sleeves, is now read too, and the desktop preview cards are the small fixed mobile size, centered at every width. Nothing else changed.</p><p class=\"note\">v3.10.145 (last fix-chain version - CSV P3-3, unnamed-sleeve extension, roster size UI): a finite-huge sleeve is now refused under Classic instead of sailing through, an unnamed sleeve is now read by shape when no name claims it, the roster Size column shows the size without opening the dropdown (short labels 2XL/3XL/4XL, values still XXL/XXXL/XXXXL), and the Size column can be dragged wider or narrower in mobile view and on desktop. The fix chain stops after this version. Nothing else changed.</p><p class=\"note\">v3.10.144 (5 more eighth re-pass fixes - second fix-chain version): a read now keeps the own number when a neighbour number sits farther away in points, an on-piece name below the number is no longer lost when the picked name sits at the top edge, a mapped group holding both bodies is opened so the back is read, a blood group written before the sleeve is no longer read as the sleeve, and a non-blood word in the blood slot is kept as the comment instead of being dropped. One eighth re-pass bug remains for v145. Nothing else changed.</p><p class=\"note\">v3.10.143 (top 5 fixes - first fix-chain version): Pack, Run, Draw, DryRun and Simulate work again - the run entries no longer fail on a list check the panel engine never had. A plain Sleeve Half or Sleeve Full name now keeps its length even when the sleeve is tall, and two sleeves for one side no longer fold into each other, so Read Half stores 4 pieces and Read Full stores 4. Lite rewrites every copy of a duplicate name, and a read keeps the own name when it sits clearly nearer than a neighbour name. Seven eighth re-pass bugs remain for the next versions. Nothing else changed.</p><p class=\"note\">v3.10.142 (client > team save folders, feature): exports now go into a client folder, then a team folder inside it - the client folder is named after your Client text (or M1 Jersey when it is empty) and is reused, never numbered; the team folder is your Folder text plus the true total prints, numbered _2, _3, and so on when a folder of that name already exists. The Client box now shows M1 Jersey and the Folder box TEAM 01 by default. This version fixes none of the 9 open eighth re-pass bugs - the stop rule still stands. Nothing else changed.</p><p class=\"note\">v3.10.141 (LAST seventh re-pass fix version): a bulk line starting with a run of separators no longer fails with a false no-size-found; a decimal jersey number is now refused naming the number instead of being swallowed into the name; a row carrying two blood groups is now refused naming both groups instead of silently keeping one; accessory quantities are now clamped to whole numbers from 0 to 99 at entry and healed on load; and the v138 history note README line counts are corrected. Nothing else changed.</p><p class=\"note\">v3.10.140 (second seventh re-pass fix version): a design whose own name sits below its number no longer loses it to a neighbour name above the number; a mapping that names the same piece twice now warns naming the duplicated mapping instead of silently dropping the second piece; a piece too tall for the sheet when rotated is now refused naming the height instead of wrongly blaming the roll width; preset values that overflow to Infinity are now refused at entry in all three preset paths; and a decimal bulk quantity is now refused instead of silently printing the truncated count. Nothing else changed.</p><p class=\"note\">v3.10.139 (first seventh re-pass fix version): a neighbour drawn first no longer steals the stored name or number - the name search anchors on the number nearest the pieces and the stored number follows the pieces in document order; hidden and locked texts are no longer collected into a read; Lite rewrites every copy of a duplicate number instead of only the tallest; a stored defaults key with a missing media section no longer kills the panel at boot; and a reload no longer re-merges corrupt stored settings raw. Nothing else changed.</p><p class=\"note\">v3.10.138 (LAST sixth re-pass fix version): a shelf that misses only by the Left margin now names the Left margin instead of blaming the roll; the fabric-yards note at the exact K boundary is now decided on decimal-rounded values, so the same gap always gives the same answer in both the host and the panel; and the v135 and v136 history paragraphs carry their correct totals and version-slot ordinals. Nothing else changed.</p><p class=\"note\">v3.10.137 (first sixth re-pass fix version): a neighbour design's number and name no longer leak into the read; a year tag on the body no longer flips the stored number; a digits-only frame is never picked as the name; a wide-short body no longer refuses on a narrow artboard; and corrupt saved defaults now load as the clean default. Nothing else changed.</p><p class=\"note\">v3.10.136 (LAST fifth re-pass fix version): a gated kids estimate no longer disagrees by a hundredth of a yard between its two paths; a helper the run no longer calls and a display check nothing calls are both gone; and a number printed inside a group is now found by a read that maps the layers instead of selecting them. Nothing else changed.</p><p class=\"note\">v3.10.135 (second fifth re-pass fix version): A body wider than the roll is no longer also told it is taller than the sheet; a strip row that misses a fresh sheet only by the Top margin now names the margin instead of the sheet; a semicolon after a sleeve or blood word in a bulk line no longer loses the sleeve or the blood; a zero or negative width or height in a size chart is now refused at entry instead of being saved and applied; and a corrupt stored media length or gap now falls back to its default instead of flowing into the run and back onto disk. Nothing else changed.</p><p class=\"note\">v3.10.134 (first fifth re-pass fix version): A read no longer picks up a neighbouring design's texts from above; an extra digits-only frame no longer flips the stored number; copying one file per player no longer corrupts the name when the master carries two blood-like frames; empty role and design payloads now refuse in plain words instead of leaking raw error text; and a tiny tall-thin stray is no longer guessed as a pant. Nothing else changed.</p><p class=\"note\">v3.10.133 (fourth re-pass fix P3-14): The work log reference to the README paragraph for the Use-design redesign now points at the right line. Nothing else changed.</p><p class=\"note\">v3.10.132 (fourth re-pass fixes P3-9, P3-10, P3-11, P3-12, P3-13): A refusal that named both the width and the height when only one blocked now names only the one that blocks; a zero in a ratio row is refused at entry instead of only at START; a bulk line with trailing comment words parses instead of erroring; display choices after Reset layer per key instead of all-or-nothing; and stored length settings that were not numbers now fall back to their defaults on load. Nothing else changed.</p><p class=\"note\">v3.10.131 (fourth re-pass fixes P3-4, P3-5, P3-6, P3-7, P3-8): A refusal that used to name no cause or the wrong cause now names the margin that broke it — the gap-sweep, the remainder height and width guards, and the shelf width and height guards all name the Top or Left margin when it is the cause, and a genuinely too tall or too wide piece keeps the plain message. Nothing else changed.</p><p class=\"note\">v3.10.130 (fourth re-pass fixes P1-1, P2-1, P3-1, P3-2, P3-3): The Read neighbourhood is tightened — a second design sitting next to this one no longer has its texts collected, so the number stays this design’s own. A tiny top-level item is never a sleeve now, so a chest badge or size tag survives in every player’s file. The single-set gate accepts a truthy pick, not only a strict true. The DryRun fabric line reads the language dict like its twin, and the Kids suggestion note shows only when the modes really are close. Nothing else changed.</p><p class=\"note\">v3.10.129 (third re-pass fixes P3-11, P3-12): The Half/Full picker wrapper no longer carries an unused id — it was never read or styled, so it is gone and the picker itself is unchanged. The Read Half and Read Full tips and the v125 Help note now name all three Read sources — the Manual Layer Mapping pick, the auto-catch layers, and the selection in Illustrator — so a Read works from the mapping alone, from auto-catch, or from a selection. Nothing else changed.</p><p class=\"note\">v3.10.128 (third re-pass fixes P3-6, P3-7, P3-8, P3-9, P3-10): The AO Ratios box now gets the same suspect warning as the Size box — its own note under the AO box, mirroring the Size-box watcher. A height refusal now names its cause — a Top-margin miss says the margin and the sheet, and a body that fits only rotated says so; a genuinely-too-tall piece keeps the old message. The suggestion area now reads in Bangla in Bangla mode — the layout preview, the suggested-length line and the fabric estimate line all read the Bangla wording. Saved defaults no longer let the settings copy wipe the saved design and blood choices — the saved top-level choices win whenever provided and valid. The Run Settings presets now match the panel chart — Short Pant 12 in for every adult size, Trouser 30, 42, 43, 44 in for S, M, L, XL. Nothing else changed.</p><p class=\"note\">v3.10.127 (third re-pass fixes P3-1, P3-2, P3-3, P3-4, P3-5): A blank log or folder request no longer shows a raw error — it now says the request was empty in plain words. An unrecognised single-set pick is now ignored instead of silently running as Half, so a Full run no longer drops its players. The single-set gate no longer applies when design mode is off, so a stale pick cannot drop players from a rectangle run — it still applies when the Single-set-only box is ticked. Single-set skips are now reported as deliberate — the run header counts them separately, each skipped player gets a log line naming them, an all-skipped run says to pick the other set or untick Single-set-only, and the miss report no longer tells you to fix a deliberate skip. The ratio warning now checks the value in the named segment only, so the panel’s own correct 8Y row no longer flags. Nothing else changed.</p><p class=\"note\">v3.10.126 (third re-pass fixes P1-1, P1-2, P2-1, P2-2, P2-3): A Read from the mapping alone now also picks up the design’s name, number and blood texts, so a jersey no longer prints with no player name or number. Two sleeves with the same name are now told apart - left and right by position - and a sleeve group holding both sleeves now gives up the two sleeves instead of being stored twice. The length suggestion counts only the players that will print in a single-set run, so Use no longer applies double the length. A single-set run with nothing read yet still prints only the picked set, as rectangles, instead of printing both sets. Help step 12 and the README now describe the Single set only box as the single-set gate. Nothing else changed.</p><p class=\"note\">v3.10.125 (Use-design redesign): The Single set only checkbox now picks one set to print instead of switching designs on and off - the engines use a stored design whenever one is stored, checked or unchecked. With the box unticked every player prints with their own sleeve design, half or full, as the list says. With it ticked, only the picked set prints - half by default, full if you pick it - and the other set players are skipped with a simple log line instead of an error asking for the other design. Read Half and Read Full now pick up their four parts - front, back and the two sleeves of that length - from the layer mapping pick and the auto-catch layers as well as from the selection in Illustrator, so a Read works from the mapping alone. Nothing else changed.</p><p class=\"note\">v3.10.124 (re-pass fixes P2-1, P3-9, P3-10, P3-11): A 3-segment size row now draws its Short Pant and Trouser from the same preset chart the panel shows - the panel sends the Pant and Trouser sizes with the run, so a Medium trouser draws 42 in long as the chart says instead of 30 in, and an 8-year trouser draws 14 in instead of 18 in. A later edit or a custom size flows through to both sides because the sizes are computed from the rows being sent, not from a stored copy. A lowercase suspect size row in the ratios box is now flagged the same as an uppercase one. A too-wide name in a one-sheet Draw now reaches the run warnings, not just the log files. The version-history note no longer claims a raw count that changes whenever a bullet quotes the phrase. Nothing else changed.</p><p class=\"note\">v3.10.123 (re-pass fixes P3-4, P3-5, P3-6, P3-7, P3-8): A body that fits the roll alone but misses only by the left margin no longer gets told it is wider than the roll - the refusal now names the left margin as the cause, and only a body wider than the roll alone keeps the old message. A stored settings value that is a list instead of a settings object no longer slips past the guard - the fabric width field shows the real width again instead of going blank, and saving defaults no longer writes the bad value back. The Classic strip fallback note now names the left margin when the margin is the cause - a strip that fits the roll, 59 in on a 60-in roll, no longer reads as not fitting the roll. The small-difference note in the suggestion list now reads in Bangla after a language switch instead of staying English. A ratio row with the wrong number of numbers in one part now names the offending part instead of only the whole line. Nothing else changed.</p><p class=\"note\">v3.10.122 (re-pass fixes P2-2, P2-3, P3-1, P3-2, P3-3): Saved defaults that were half-lost after a settings save now survive Reset, a settings save and the next reload - the saved setup (theme, language, engine, formats, DPI, folder, layer) comes back whole, and a reload inside the panel brings it back too. Lite E. no longer refuses a player whose design has sleeves it cannot tell apart by name - it now reads each sleeve against the body, so a Full player gets its full sleeves and a Half player keeps only its half pair, with a warning in the log. Four arrangement and log entries that used to leak a raw error on bad input now refuse in plain words. After a PDF sheet fails mid-run, the files already saved are now listed, like the other formats already were. A body that fits the kept sheet except for the left margin no longer gets refused - it packs on a fresh roll sheet instead. Nothing else changed.</p><p class=\"note\">v3.10.121 (re-pass fixes P3-9, P3-10): The work log entries for the last nine versions are all present again and exactly one version is marked current - the five entries lost by an earlier log-writing slip are restored, and the test suite now checks the log structure on every run so a lost entry is caught at once. The history guard no longer pins line numbers that move whenever a new log entry is added - it pins the six history lines by their own wording instead, so it stays green as the log grows. Nothing else changed.</p><p class=\"note\">v3.10.120 (re-pass fixes P3-2, P3-3, P3-4, P3-5, P3-6): Add Size on an empty chart now seeds the whole verbatim 1Y row, so a 1Y Full sleeve no longer draws 2.9 in short. Draw, Lite E. run, Open output folder and Log now refuse garbage run data in plain words instead of showing the raw error text. Export formats given as a single name instead of a list are now refused in plain words instead of throwing a raw error. A format that fails mid-run now lists the sheets it already saved, so the files list matches what is on disk. The fabric-estimate warning now shows once instead of twice when both ratio boxes warn about the same size. Nothing else changed.</p><p class=\"note\">v3.10.119 (re-pass fixes P2-1, P2-2, P3-7, P3-8, P3-1): a read that catches only Trouser or Short Pant pieces no longer wipes the stored design - it refuses and the stored design stays as it was. Lite E. now reads sleeve lengths from the design itself, so a design wrapped in one group draws with the right sleeves. Canvas and Nesting no longer refuse a run when the body misses the reused artboard only by the Top or Left margin - the artboard is set aside and the run packs on a fresh roll sheet. Classic shelf and remainder rows now start at the Top and Left margins instead of the sheet edge. Grading from the Size Ratios box no longer logs a false warning about the legal TR line. Nothing else changed.</p><p class=\"note\">v3.10.118 (deep-check P3-38, wording fix): the panel bullet now states the sheet-1 rule as it really is - a pack over 120 placements shows sheet 1 only, with yards and sheets for the full order. The old wording counted players, but the live rule counts placements, not players: a 25-player order with Short Pant and Trouser on every player is 150 placements and shows sheet 1 only, while a 31-player order with sleeves off is 62 placements and gets the full preview. Nothing else changed.</p><p class=\"note\">v3.10.117 (deep-check P3-33 to P3-37, wording fixes): the Help how-to no longer lists UI Colour in the Settings dropdown - the UI Colour picker is the colour input in the header theme row, next to the theme dots - and the Manual Review text now says the panel has a colour picker for UI colour, just none for fixing rendered artwork. The README now says the themes are three fixed pickers plus a custom UI Colour picker, and the panel bullet names the picker too. The old 2XL strip figure is corrected to 63.0 in - the XXL table is now 23.2 by 31.5, so a 60-in roll with a 2XL player falls back instead of stripping, and the boundary is roll 62. Nothing else changed.</p><p class=\"note\">v3.10.116 (sequential Draw+Save, one file at a time): START used to build a fresh Illustrator document for every packed sheet and hold them all open until a later export pass, so a multi-sheet run crashed Illustrator. Draw now saves each sheet as it is drawn and closes it before the next - one file at a time, in the format you picked - and the staged export hands back those saved files instead of exporting again. The pack itself is unchanged: the same sheets, the same placements, the same file names. A run where a player carries a comment still holds its sheets open and unsaved, because Manual Review needs the pages open for you to fix them by hand - a very large commented run can still press on memory, and saving reviewed sheets is future work. If a sheet fails to build after earlier sheets were saved, those saved files stand and the error names the sheet that stopped the run. Nothing else changed.</p><p class=\"note\">v3.10.115 (Read buttons + Use design, two fixes): Read Half S. and Read Full S. now read only their own sleeve - Half reads Front, Back and the two half sleeves, Full reads Front, Back and the two full sleeves, four pieces each - before, both buttons stored all six pieces at once, so each slot held the other sleeve too. A sleeve whose length cannot be told from its name or its shape takes the length of the slot pressed - the button is the operator statement of which design this is - and the read says so in the warnings; a sleeve that is clearly the other length is left out. Pants and trousers are not read into either slot. Use design: when every duplicate fails, the copy now falls back to copy and paste across documents - before, the run died with a duplicate error and no design piece reached the sheet. The design line shows each sleeve length, so the filter can be seen working. Nothing else changed.</p><p class=\"note\">v3.10.114 (design-draw audit of v3.10.110, five fixes): the staging layer stays visible and unlocked while the design is copied into it - it is hidden only after the last copy lands, so a stored design can no longer fail to store. Cross-document copy: a design piece is now duplicated into the destination document and then moved into its player group - the old duplicate straight into a group in the other document threw error 1346458189 (PARM) and no piece ever reached the sheet. Strip rotation: strip FRONT and BACK pieces are now turned with the rotate call - the rotation setting was accepted and ignored, so strip pieces printed unrotated. Rotated names: a name or number nested inside a turned strip piece stays on the rotated piece - before, the placement snap dragged it to the unrotated spot, and an M BACK put its name ~200 pt above the artboard. PDF export: the export now lists the PDF subfolder as well as the folder, and the run start is floored to the second - before, a PDF written into the subfolder, or inside the same second as the run started, was reported as Not exported. Nothing else changed.</p><p class=\"note\">v3.10.113 (DC-P3-28 to DC-P3-32, deep check): the next five highest-risk P3s. Session reload: Settings has a Reload session item - it re-reads the stored settings, re-renders the panel and re-scans the document, the same work a panel reopen does, without closing Illustrator; it is blocked while a run is in flight, and the roster is never reset, so unsaved roster edits survive. Size Converter: the Size Presets editor has a Size Converter button - it opens the converter on the table being edited, unsaved edits included, and says so; Generate writes the graded values back into the editor, not straight into the box - Apply to Box or Save Size still keeps them. Top-Clip Masking: after Draw re-adds the logos and text, each piece is re-clipped by its own outline, so nothing spills past its edge; a piece with no clipping path is left as drawn, logged once per run, and a clip failure leaves that piece unclipped and names it in the run log, never stopping the run. Kids Sleeve: the Active Panel has a Kids Sleeve checkbox alongside the other six part toggles; it starts OFF, and ON with no kids sleeve design read warns and the kids players get the adult sleeve design, while OFF keeps that standing rule. Help escapes: the version notes showed raw escape codes instead of the real punctuation in 84 spots across 27 notes - they now show the real characters. Nothing else changed.</p><p class=\"note\">v3.10.112 (DC-P3-23 to DC-P3-27, deep check): the next five highest-risk P3s. Free Forever: the menu item just opened About under another name — it now opens its own Free Forever modal, saying plainly that the engine is free for every shop forever, with no licence key and no print limit. Check for Updates: the item performed no check — there is no update server to check against — so it is honestly named ‘About this version’ now and opens About. CSV Creator: ‘Clear all’ cleared only the roster and left the pasted text in the box — it now clears the paste boxes too, with their stored copies, and still sets the status to Cleared. Size Presets editor: a size could only be deleted by deleting the whole chart — every row now carries its own delete button, which drops just that size. Grading: Short Pant and Trouser used to start ticked — they add cost, so they start OFF now, while Body, Half and Full still start ON. Nothing else changed.</p><p class=\"note\">v3.10.111 (DC-P3-18 to DC-P3-22, deep check): the next five highest-risk P3s. Nesting: a piece that fit only the reused artboard was refused with a fresh-sheet message even when the artboard had already been dropped for being too small — the refusal now names the true wider-than-roll reason, like Canvas. Preset tables: a row with the right number of parts but one part holding the wrong number of numbers was blamed on the row count (‘6 segments’ / ‘3 segments’) — the error now names the offending part instead. Ratio tables: a lowercase TR line (‘tr-m:42, tr-l:43’) errored though lowercase sizes parse — TR lines are now case-insensitive like sizes, and a malformed TR line still errors. Contact: the menu item only showed a toast — it now opens the M1 Shop Facebook Page. Tutorials: the menu item just opened Help under another name — it now opens its own Tutorials steps. Nothing else changed.</p><p class=\"note\">v3.10.110 (DC-P3-13 to DC-P3-17, deep check): the next five highest-risk P3s. Suggestion list: in Bangla mode the suggestion head stayed English and the engine cells read the English-only engine names, though the Bangla keys exist. The head and cells now read the dict in Bangla mode, and a language switch after the render refreshes them in place — a re-render is forbidden, it clears the picked layout and the hand arrangement. The preview cards still read the English engine names; they are the layout preview, not the suggestion list. Language buttons: the EN/BN buttons carry aria-pressed but nothing ever synced them, so after a switch the English button still claimed pressed. The language pass now syncs them, like the theme dots. Collar: the collar input still said max 600 while the enforced cap is 220 — the HTML attribute and the bounds map both now say 220. Fabric fallback: the host no-width fallback was 60 in while the panel default is 63 in. It now returns 63. Lite E.: the fabric-length suggestion line showed for Lite E., which uses no fabric. Lite E. now gets no length suggestion at all. Nothing else changed.</p><p class=\"note\">v3.10.109 (DC-P3-8 to DC-P3-12, deep check): the next five highest-risk P3s. Bulk reasons: two bulk rows dropped for different reasons each showed BOTH reasons joined, because an empty-key miss matched every bulk row. Empty-key misses are now consumed in order — the n-th unrendered bulk row takes the n-th empty-key miss — while named rows keep the key match. DryRun NaN: a DryRun answer without a yard figure reached the suggestion as yards NaN and rendered a literal “NaN yd”. A non-finite yard figure is now a failed engine, like the malformed Simulate answer, so the estimate fails in plain words instead. Saved DPI: a saved out-of-range DPI was written back unclamped (saved 5000 showed 5000). The display is now clamped to the same 72–1200 range the stored-prefs path already uses. Picker ink: the luminance rule flipped the blue theme’s own accent to white text, while the blue theme itself uses dark ink on that colour. A theme’s own accent now yields the theme’s own ink. Use button: switching language overwrote the Use-suggested / Use-chosen button with the bare dict value, losing the “(ENGINE)” suffix and flipping a chosen-layout label back to suggested. The label writer now re-runs after the language pass, so the button keeps its engine suffix in both languages. Nothing else changed.</p><p class=\"note\">v3.10.108 (DC-P3-3 to DC-P3-7, deep check): the next five highest-risk P3s. Strip note: classicStripNote still threw when the Classic strip-fallback rows were malformed — a stripFailRows that was not an array, or a null row inside it. A stripFailRows that is not an array is now treated as no fail rows, and a null row renders as a dash row. Body grade: grading Body rewrote the step-0 anchor’s Back even though its Body never moved. The Back now follows the Body only when that row’s Body actually changed, so a typed Back survives grading untouched. Padded size key: a stored preset line with a leading space silently dropped the row, because no size list contains a space-padded key. Size keys are now trimmed on load, so the row survives. Suspect rows: ratioSuspectRows missed the 8Y suspect when the ratio table used lone carriage returns. That split was already fixed with the ratio tables in the earlier lone-carriage-return fix — this version pins it with a regression check and nothing else changed. Garbage payloads: a run payload that was not valid JSON returned the raw V8 SyntaxError text. The five run entries now refuse a garbage payload in plain words. Nothing else changed.</p><p class=\"note\">v3.10.107 (DC-P2-20 to DC-P2-22 and DC-P3-1 to DC-P3-2, deep check): the next five highest-risk fixes — the last three P2s, then the first two P3s. Save-my-defaults: saving defaults dropped the gap unit and the UI colour, so a saved-and-restored session lost them. Both are now saved and restored with the rest. Missing sizes: a roster with sizes the tables do not know used to hard-refuse at START with no way forward. START now asks — skip the players whose size is missing and continue without them, or cancel and fix the list. Suggestion threshold: the Simulate suggestion picked the least fabric with no sense of how close the modes were. It now carries the threshold K — K = max(0.4, U × 0.03) yd — and when the second-best mode is within K, the suggestion says the modes are close (mode difference small). Completion: showing the completion diagnosis with a non-array misses value threw. A non-array misses is now treated as no misses. Malformed Simulate: a Simulate answer whose engine row lacked a yard figure threw out of the suggestion and left the fabric line stuck on Simulating…. A malformed answer is now a failed estimate, in plain words. Nothing else changed.</p><p class=\"note\">v3.10.106 (DC-P2-15 to DC-P2-19, deep check): the next five highest-risk P2s. Blank sleeve: a roster row with a blank sleeve showed Half in its dropdown, while the roster still held nothing and the row still failed validation. The dropdown now shows no selection until the user picks one. Remainder sleeves: a remainder sheet holding only a rib and an unknown piece was reported as 2 sleeves under a sleeve-copy name. The count now counts only sleeve pieces, and a remainder sheet holding no sleeve takes a plain remainder name. Rib tag: a text frame’s tag could feed a rib quantity through a same-named non-text item, so a rib was counted that does not exist. Text frames are now skipped when tags are matched to pieces. Wrapper groups: a design wrapped in four pure wrapper groups still read as one giant piece — the group-open loop ran only three passes. It now runs until no pure-wrapper level remains. Gap display: the Gap field showed the stored 0.5 for every engine, while the packer uses the engine default — 0.25 for Canvas and Max Fill — when the gap is untouched. The field now shows the effective gap while it is untouched, and refreshes when the engine changes. Nothing else changed.</p><p class=\"note\">v3.10.105 (DC-P2-10 to DC-P2-14, deep check): the next five highest-risk P2s. Lowercase kids: a 3-segment row for a lowercase kids size such as 1y expanded with the adult Pant and Trouser pieces instead of the kids ones — the kid test read the raw size, and the raw size ends in a lowercase y. The test now reads the normalised size, so 1y gets the kids Pant and Trouser. Add Size: adding a size to an empty chart seeded Back two inches smaller than Body, against the Back = Front rule. An empty chart now seeds Back = Body. Lite blood: a blood frame holding A+ve or A POSITIVE was missed, so Lite E. took the blood frame for the player name and never printed the blood group. The Lite finder now normalises blood the same way the main path does. Lone carriage returns: pasting a preset table or a Size/AO ratio table with lone carriage returns lost every row — the parsers split only on line feeds. All three parsers now split on a lone carriage return as well. Nothing else changed.</p><p class=\"note\">v3.10.104 (DC-P2-5 to DC-P2-9, deep check): the next five highest-risk P2s. 120-second guard: when a run timed out with no answer from Illustrator, the panel recovered but the run’s missing-design exclusions stayed set, so the next fabric estimate still simulated the roster without those players. The guard now clears them, like the finish and stop paths already did. Stale scan: when two document scans were in flight, the earlier scan’s late reply could overwrite the fresh one, showing the old document. Scans are now numbered and a stale reply is ignored. Export: when a whole format failed before any sheet was written — too many files with the same name, for example — every sheet document was still closed, so the sheets could no longer be saved by hand. A failed format now leaves every sheet open. Refusal: when a run did not fit on the canvas, the refusal counted the reused-artboard sheet in the player figure while the total counted only new sheets, so the breakdown summed one more than the run needs. It now counts only new player sheets. Blank sleeve: a player with a blank sleeve was dropped by the ONLY HALF filter, although a blank sleeve means Half. The filter now keeps blank-sleeve players, the same way the host already did. Nothing else changed.</p><p class=\"note\">v3.10.103 (DC-P1-3 + the 4 highest-risk P2s, deep check): the last P1 and the four highest-risk P2s. DC-P1-3: a piece wider than the roll could land on a remainder sheet hanging off the edge while the run reported success — a 30-inch rib on a 24-inch roll was placed 6 inches off the edge. The remainder packer now refuses a piece wider than the roll, the same way it already refused one taller than the sheet. Lite bridge: if Illustrator stopped answering during a Lite run, the panel sat with START disabled until it was reloaded, with no way back. A Lite run now recovers on its own and arms its own 120-second guard. Pack/Ping bridge: the same stuck panel could happen on a normal run if the bridge failed at the Pack or Ping step — the staged calls now recover with a plain message instead. Null data: sending an empty run used to leak a raw TypeError instead of a plain refusal — Pack, Run, Draw, DryRun and AutoLength now refuse in plain words. Nothing else changed.</p><p class=\"note\">v3.10.102 (DC-P1-1 + DC-P1-2, deep check): the first two deep-check fixes. DC-P1-1: a Full sleeve drawn from a 3-segment size row came out at double the Half length instead of the stored full length — an 8-year Full drew 12.4 in tall instead of 19.4 in. The host now reads the same stored full-sleeve values the panel's preset expansion uses, so the same chart draws the same Full sleeve whether it arrives as 3 or 6 segments. DC-P1-2: a piece that fits only the reused artboard could land on a fresh roll sheet hanging off the edge — the packer now refuses it instead. Nothing else changed.</p><p class=\"note\">v3.10.101 (P1-Header, section audit): the last audit fix — the audit chain closes at 97/97. P1-Header: the panel file's header comment was stale — it named an old version while the panel reported the current one. The headers have tracked the current version every version since, so the header and the panel version agree; this version pins that agreement with regression tests. Nothing else changed.</p><p class=\"note\">v3.10.100 (M1-B11 + P1-Download, section audit): two cleanups. M1-B11: the workspace installer copy was still the old version, so it is refreshed to match the installer that ships. P1-Download: every download leaked its temporary URL for the whole panel session — the URL is now released a second after the download starts, so the download is never cancelled. Nothing else changed.</p><p class=\"note\">v3.10.99 (M1-B9 + M1-B10, section audit): two markup cleanups. M1-B9: eight class names in the panel did nothing — no style rule ever read them — so they are gone; three more the audit named are still read by the tests, so they stay. M1-B10: one id in the panel was never styled or read, so it is gone; the other three ids the audit named are still read, so they stay. Nothing else changed.</p><p class=\"note\">v3.10.98 (M1-B7 + M1-B8, section audit): two small cleanups. M1-B7: the Install (Windows) step 3 named an old version for the future signed release — it now names the current version. M1-B8: two class switches in the panel did nothing — no style rule ever read them — so they are gone; the language buttons and the Disabled Parts dialog work exactly as before. Nothing else changed.</p><p class=\"note\">v3.10.97 (H6-Dmsg2 + M1-B6, section audit): two small fixes. H6-Dmsg2: when a run cannot fit on the canvas, the refusal now names the remainder sheets too — a run of 3 player sheets and 4 remainder sheets says so, instead of saying nothing about the remainder; a run with accessories still says so the same way. M1-B6: the two file headers now say the current version. Nothing else changed.</p><p class=\"note\">v3.10.96 (H3-P3-7 + H5-2, section audit): two small fixes. H3-P3-7: a number typed as +60 or 1e2 used to be refused as not a number — both are valid numbers, so they now pass validation like 60 does; a typo like 60abc is still refused. H5-2: a leftover value inside the packer that nothing ever read is removed; packing behaves exactly as before. Nothing else changed.</p><p class=\"note\">v3.10.95 (H3-P3-5 + H3-P3-6, section audit): two run-input fixes. H3-P3-5: a part set to 0 used to count as ON — only the word false switched a part off. Now any empty value (0, blank, none) switches it off, like false; a part left out still stays on. H3-P3-6: a collar length of 500 in used to pass validation — the range was 0–600 in. The collar strip is cut from sheets of at most 220 in, so the range is now 0–220 in; 500 in is refused in plain words. Nothing else changed.</p><p class=\"note\">v3.10.94 (H3-P3-3 + H3-P3-4, section audit): two run-input fixes. H3-P3-3: a run called with no data, or with an empty row in the roster, used to crash with a TypeError — now it is refused in plain words, naming the empty row. H3-P3-4: a ratio row key with a trailing space ('M ') now serves its player instead of silently falling back to the built-in table — the key is trimmed before lookup. The trim has been in place since v3.10.47; this version proves it with a check-first probe and pins it with regression tests. Nothing else changed.</p><p class=\"note\">v3.10.93 (H3-P3-1 + H3-P3-2, section audit): two shelf-packer fixes. H3-P3-1: the packer wasted one gap on a fresh sheet when the first piece had to rotate — a lone 45x20 piece on a 40-in roll was placed at y=36, usedH 3276, instead of y=0, usedH 3240 — because the new-row step added the gap even when no row existed yet; the gap is now added only when a row exists, so rows in the middle of a sheet still get their gap. H3-P3-2: an empty input returned one empty sheet because the sheet was seeded before the loop; an empty input now returns no sheets. Nothing else changed.</p><p class=\"note\">v3.10.92 (UI Colour picker, Md. 2026-12-01): a colour picker is now the 4th option in the theme row, next to the blue/orange/light dots — pick your own accent colour (from M0's v3.9.24 code, adapted to this panel). Picking a colour recolours the panel live and saves it, so it survives a reload; picking a theme dot restores that theme's own accent. The custom colour sits on top of the current theme and only overrides the accent. Nothing else changed.</p><p class=\"note\">v3.10.91 (H1-P-poly + H1-R2b, section audit): the ES3 JSON polyfill accepted invalid JSON native JSON.parse rejects — a backslash-u escape with non-hex digits parsed as a NUL instead of throwing, and '-.5' parsed as -0.5; the escape now requires four hex digits and a number now requires an integer part before the fraction. The pre-validation filter still misread a lowercase sleeve — 'full' was filtered out by ONLY_FULL while validation kept it and the run drew Full sleeves, so the Pack log counted a player it included; the filter now normalises the sleeve exactly as validation does (trim, then case-insensitive 'half'/'full'), and a blank sleeve still counts as Half. Nothing else changed.</p><p class=\"note\">v3.10.90 (H1-N8 + H1-N9, section audit): m1ResolveFolder('Desktop') returned a relative Folder('Desktop') that does not exist — only the 'Desktop/' prefix and the 'Desktop\' prefix resolved against the real Desktop, and the panel always sends 'Desktop/…' so the bare word was never hit from the panel; the exact word 'Desktop' now resolves to Folder.desktop, while 'Desktop2/…' and lowercase 'desktop' stay relative as before. m1SetText could never warn when the old text read zero-width — the wBefore > 0 gate silenced the whole check, so a 22-character name written into an empty frame returned true with no warning at all; when the caller names the frame and the old width is zero there is no baseline slot width, so the write now records an 'unverifiable width' warning through the same channels as the over-125% warning instead of silently passing — never 'too wide', since there is nothing to compare against. A write of '' into a zero-width frame warns nowhere. Nothing else changed.</p><p class=\"note\">v3.10.89 (H1-N6 + H1-N7, section audit): a plain layer 'Front' was found by the scan but invisible to GetMapping — the mapping only read M1_* names and note tags, so a plain-named design listed nothing and MapRole let a second FRONT through; GetMapping now reads plain names with the scan's own phrase rules (m1PlainRole), one entry per role, and MapRole refuses or renames a plain-name duplicate the same way it treats an M1_* name or a tag — except a bare 'Sleeve' (no half/full, no side), which claims no sleeve piece, and a plain name on the piece itself, which is the piece, not a competitor. m1Clean missed dotted reserved Windows names — 'CON.txt' and 'COM1.txt' passed through unchanged though Windows refuses CON with any extension; the reserved test now reads the stem before the first dot. Nothing else changed.</p><p class=\"note\">v3.10.88 (H1-N3 + H1-N5, section audit): a double-tagged item used to block BOTH roles — MapRole read ANY tag while GetMapping reads the LAST tag, so an item noted 'M1_BIND:FRONT; M1_BIND:BACK' (BACK by the last-wins rule) refused a new FRONT mapping and a new BACK mapping; the duplicate check now reads the item's role with m1NoteRole, so only the role it actually holds blocks; MapRole rejected a padded role instead of trimming it — ' front ' came back 'Unknown role', now it trims and maps FRONT. Nothing else changed.</p><p class=\"note\">v3.10.87 (H1-N10b + H1-N1f, section audit): the host section map listed 33 sections but the file has 35 — it now lists all 35 in order, with Run-input validation and Lite E. as their own items; a SIZE_OFF filter with no size used to filter out size-less players, now it filters nothing. Nothing else changed.</p><p class=\"note\">v3.10.86 (P4-DPI + H1-N10a) — P4-DPI: a stored out-of-range DPI was displayed unclamped — stored 5000 showed 5000 in the Format card — the display now clamps to the same 72–1200 range (300 fallback) that readOptions and saveFormatPrefs use, so stored 5000 shows 1200 and stored 10 shows 72. H1-N10a: the host header banner still said v3.9.58 while the host was 3.10.85 — the banner now carries the live version. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.85 (P2-F3 + P3-B9) — P2-F3: the length-suggestion steppers clamped the tweak to the 220 in per-file cap, so +1 from a 340.5 in multi-file total showed 220.0 in — the stepper no longer clamps to 220 (only the 10 in floor stays); Use still caps at 220 via setSheetLenIn and logs the cap. P3-B9: a failed document scan left the Media source hints stale — the failure path never cleared the from-file flags and never re-rendered, so the hints kept saying ‘from file’ for a file that is no longer open — the flags are now cleared, persisted, and the Media list re-renders so the hints say ‘stored’ (the values stay). Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.84 (P2-B12 + P2-B13) — P2-B12: Clear all cleared the roster but kept the stale selectedRow, so the next blank row rendered with the selected-row class though nobody had clicked it — both Clear-all paths (the button and the CSV Creator menu item) now reset the selection to -1. P2-B13: effectivePackGapIn returned the hardcoded 0.5 for a NaN user gap even for Canvas/Max Fill — it now falls back to the engine default (0.25 for Canvas/Max Fill), like the per-side branch (P2-B5) and the host. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.83 (P1-ParseFloat + P2-B10) — P1-ParseFloat: parseFloat silently accepted garbage numbers in preset text (‘XL:22.2abc,...’ parsed as 22.2 with zero errors, then expanded to the built-in Full/TR values, so the typo was doubly hidden) — a token must now match the full number grammar, else the row errors naming the bad token; the same strict parse applies to ratio rows. P2-B10: classicStripNote threw when a strip-fail row lacked its numeric fields — a missing, non-number or NaN figure now shows a dash, like the completion diagnosis; a present figure renders exactly as before. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.82 (P4-Defaults + P1-LowerPreset) — P4-Defaults: Reset layered the saved defaults in memory only and then cleared the stored settings, so a reload after Reset lost them — a fresh load now layers the saved defaults when the stored settings are gone (the post-Reset state); a normal reload keeps the stored last session, so a per-order client or folder is never snapped back. P1-LowerPreset: a lowercase size in preset text (‘xl:...’) was an ‘Unrecognised line’ and the row was dropped — preset rows and ratio rows now accept lowercase sizes, like the roster parsers already did. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.81 (P4-BlankSleeve + P4-CR) — P4-BlankSleeve: a blank sleeve defaulted to Half in the number-first and short-order CSV branches while the download-order branch kept it blank — all three branches now use the same rule: a sleeve field that is present but empty stays blank (flagged, and the run refuses naming the player), a row with no sleeve field at all still defaults to Half. P4-CR: a paste with old-Mac \r-only line endings merged two players into one row silently — a lone \r is now a line break, like \n and \r\n; inside a quoted field it stays in the field. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.80 (P3-B8 + P3-B10) — P3-B8: a saved chart name that no longer existed opened the Size Presets modal on an empty table with no message — the editor now shows the Size Ratios box’s current table with a note instead, and falls back to the first saved chart when the box is empty too. P3-B10: grading silently graded nothing when the typed bands had no base rows — Generate now says why: no group selected, no grade typed, or the base chart has no rows in the named band; a typed band with no base rows is named on the success line too. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.79 (P3-B6 + P3-B7) — P3-B6: a completion reply that omitted the sheets or fabric numbers printed the literal word ‘undefined’, and a null reply crashed the diagnosis — a reply that omits a field now shows the dash (—) instead, and a null reply no longer throws. P3-B7: closing an unrelated modal fired an earlier dialog’s close hook — Load Anyway, Disabled Parts and Manual Review could run when they were never confirmed — opening a modal now clears any stale hook, so only the dialog’s own close runs its hook. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.78 (P3-B4 + P3-B5) — P3-B4: an empty numeric Media field silently jumped to an unrelated default — Sheet length to the 220 cap, Media width to 63 — so clearing a field rewrote the stored value; an empty field now puts the stored value back, like the fabric row already did, and the width/length helpers keep the stored value on a non-number instead of jumping to 63/220. P3-B5: size/length fields displayed whole inches while the stored values kept decimals — 63.5 showed ‘64’ and 100.4 showed ‘100’; the fields now keep one decimal in inches/cm, and whole values still show whole. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.77 (P2-B9 + P2-B11) — P2-B9: a bridge throw inside updateFabricEstimate was uncaught, so the fabric line stayed ‘Simulating…’ until the next input change — the Simulate, AutoLength and DryRun-fallback calls are now guarded, and a failed estimate reports itself instead of hanging. P2-B11: the mode suggestion showed for a list where nothing will run — it now hides when the effective roster is empty, the same list START uses. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.76 (P2-B6 + P2-B8) — P2-B6: Manual Review said ‘reason unknown’ for a commented player the host did miss, because the panel matched host misses by exact name+number — ‘sheikh sumon’/‘02’ never matched ‘SHEIKH SUMON’/‘2’. Misses now match by the host’s own key (name trimmed + uppercased, number through dupNumKey), the same normalisation the host fixed in v3.10.18. P2-B8: the Stats ‘Risks’ line counted filtered-out rows while START did not — it now counts the effective roster, the same list START uses. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.75 (P2-B4 + P2-B5) — P2-B4: after Use, the length line flipped to the bodies-only formula before the new host answer (a 15-player list showed 327.5 in after Use applied 220). Use now holds the applied value on the line until the new AutoLength answer lands; any new schedule clears the hold. P2-B5: clearing a per-side gap stored 0 instead of the engine default — a cleared side is now unset (NaN), so Classic/Nesting fall back to 0.5 in (Canvas/Max Fill 0.25 in) and the field shows empty. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.74 (compact length/width + P2-B3) — Compact length/width: in compact mobile view the fabric-row and Media Control length/width inputs scrolled under the sticky action row (470x640: the row is 128px tall and pins to the viewport bottom), so a tap hit START instead of the input. The action row is in-flow at phone widths now (max-width:600px) — START sits at the page bottom and is reached by scrolling, like the desktop view. The sticky rule itself is untouched; the later static rule wins the cascade. The run-card dock (bottom:220px) still clears the row at the true bottom. The Media Control inputs sit high in the document (docY 352/401) and were never covered — the probe proves it, and typing still sticks there. P2-B3: scheduleFabricEstimate dropped the stored full length but never bumped the gen guard, so a late stale reply re-rendered the old suggestion (a 15-player MAX FILL suggestion after the roster was cut to 14, and autoLengthFullIn restored to 225.5). The schedule now bumps fabricGen at once; the debounced update bumps it again when it runs. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.73 (P1-I18N + P1-KidsFull) — P1-I18N: 20 of the 33 I18N keys were dead — switching to Bangla translated only 13 labels. The engine buttons, the tabs, Read Half / Read Full, Help, About, Contact, the Language head and the theme key now read from the dict, and the suggestion table's headers, Rows and Waste columns and aria-label come from the dict too. English visible text is unchanged except Canvas ('Canvas' is now 'CANVAS ENGINE') and Max Fill ('Max Fill' is now 'MAX FILL ENGINE'), named in full like the other two engine buttons. P1-KidsFull: a hand-typed 3-segment kids row expanded its Full sleeve as 2 x Half — 1Y got [9.2, 10.6] instead of the stored [9.2, 12.9], 8Y [11.4, 12.4] instead of [12.4, 19.4], 14Y [13.6, 18] instead of [15.6, 21.9]. presetExpandRow3 now mirrors presetBaseRow: Full H comes from the stored 7th value and Full W from the stored 8th value, falling back to 2 x Half / Half W when a value is absent. Adults and 6-segment rows are unchanged. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.72 (P1-BackNeFront + P1-GradeAnchor) — P1-BackNeFront: a hand-typed 6-segment row whose Back differed from its Front was accepted silently — the ratio warnings never flagged it, so a mistyped back could draw wrong. ratioWarnings now flags any row whose Back differs from its Front, in 3-segment rows (back is segment 3) and 6-segment rows (back is segment 4), naming both values. It is a warning, not an error: the row is still accepted, and the warning shows on the ratio-box Save status line and the fabric-estimate line. P1-GradeAnchor: gradeSizes skipped a whole band when its first size had no base row, even when other sizes in the band had base rows — Generate then reported 'No grade was entered'. The band now falls back to the first size in the band that has a base row; sizes with a base row grade from their own base, sizes without one derive from the fallback anchor. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.71 (M1-B4 + M1-B5) — M1-B4: the README 'The panel' Top bullet said language and theme both live in the Settings dropdown; the theme dots are not in the dropdown at all — they live in the header, and the dropdown holds only the language buttons (English / বাংলা). The bullet now says language lives in the dropdown and is remembered, and the theme dots live in the header, not in the dropdown. M1-B5: the README engine sentences contradicted the v3.10.29–31 changelog — they said Nesting rotates a piece 90° to fit, Canvas bodies go largest first, and a sheet ends when the 60 in height is used up. Nesting bodies are never rotated (rows, unrotated, one size at a time, lowest first), Canvas bodies go lowest size first, and a sheet ends at the sheet-length cap (220 in by default), with a longer run splitting into numbered parts. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.70 (M1-B2 + M1-B3) — M1-B2: clicking a roster row selected it but nothing showed — the .selected-row class had no CSS rule, so the row looked unselected in every theme. The row now shows its theme accent background with dark text, the same accent idiom as a selected preview unit or arrange tab, in all three themes. M1-B3: the README 'The panel' bullets still described the panel before W8 and W5a — they named an Artboard height field (removed in v3.10.27), listed গজ among the preview units (removed in v3.9.97), and said nothing about the per-side gaps grid, the gaps box's own unit selector, the fabric length input, or the length-suggestion line. The bullets now match the live panel. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.69 (H6-E1 + H6-H5) — H6-E1: the reuse-artboard first sheet height was uncapped — a 227-in artboard made a 227-in sheet, past the 220-in sheet-length limit. The height is now capped at 220 in, the hard maximum m1SheetLengthIn enforces (10–220), at all four construction sites; a reuse artboard shorter than 220 in keeps its own height. H6-H5: a sleeves-only run listed no players in Manual Review — m1SheetPlayersJson skipped every remainder sheet. Remainder players are now filed by remainder-file stem, unique across split chunks, so a sleeves-only run lists its players under the stem. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.68 (H4-B2a + H4-B2b) — Nesting gap-sweep: the Phase-3 gap-sweep seeded its candidates at the sheet origin, so sleeves landed at (0, y) or (x, 0) while the row core honoured the Top/Left margins. Canvas gap-sweep: the same origin seed in the Canvas packer, so Full sleeves landed at the origin too. Both sweeps now seed at ml/mt — every sleeve respects the margins on every sheet, including a fresh spill sheet — and the Simulate yards are unchanged. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.67 (H3-P2-1 + H3-P2-2) — Blank sleeve: validation let a blank sleeve through, the builder drew it as Half while the ONLY_HALF filter dropped it as neither, so the same player drew Half sleeves and was filtered out. A blank sleeve is now Half explicitly, everywhere — builder, filters and design mode agree — and the live estimate keeps working while you type sleeves. Bulk numbers: a bulk copy number was never recorded, so a regular player sharing it was never flagged as a duplicate. Bulk numbers are now recorded — a regular player sharing one is flagged in either order — while two bulk copies sharing a number stay legal. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.66 (H2-P2g) — Undo: with no run recorded, pressing Undo deleted M1_NESTING and PRODUCTION_INFO and reported success. M1JerseyUndoRun fell back to those two layers when M1_RUN was null, so it fired after any host reload. It now refuses with no run recorded — no layers removed — and a real recorded run still undoes normally. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.65 (H2-P2f) — Mapping: a frame named JERSEY_NAME holding 'A+' was reported as the player name. The JERSEYNAME branch rejected only sponsor content, so 'A+' claimed the name slot and the blood slot stayed empty. The branch now tests m1NormBlood too, which already accepts 'A+ve' and 'A POSITIVE', so the frame claims no name slot and the blood search picks it up as blood instead: 'A+' reports blood 'A+'. A real name still reads, and a plain 'A+' frame is unchanged. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.64 (H2-P2e) — Mapping: a blood frame holding 'A+ve' or 'A POSITIVE' was missed and reported as the player name. The blood search tested only the raw pattern, so 'A+ve' was picked as the name and the blood slot stayed empty. The search now tests m1NormBlood, which already accepts those forms, and the returned blood is reported normalised, so 'A+ve' / 'A POSITIVE' report blood 'A+'. A real name still reads, and a plain 'A+' is unchanged. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.63 (H2-P2d) — Scan: a TextFrame named like a rib inflated the rib quantities. A TextFrame named 'Neck Rib' gave neckQty 1 while foundCount stayed 0, and the quantity was auto-filled into Media Control shown 'from file'. The rib loop now reads partNames (layers + non-text items) — the v3.9.40 text-frame guard — so a text-frame name counts by neither name nor tag. A real rib part still counts. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.62 (H2-P2c) — Scan: a part named on a sublayer of a locked parent layer was invisible. 'M1_FRONT' on a sublayer of a locked parent gave found:false, layers = [] and layerCount excluded it, while the same name on a GroupItem was found. The scan now visits the sublayers of a locked layer — the locked layer itself is still skipped (H-L6, T131). Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.61 (H2-P2b) — Scan: a name with front + back + a sleeve token marked nothing. 'Front and Back Sleeve Half L' failed the both-front-and-back phrase (sleeve is not a filler) and the branch continued unconditionally, so no part was marked at all. The branch now falls through to the sleeve check like the front/back branches (v3.8.97), so the sleeve is marked; Front/Back are NOT marked from a sleeve name. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.60 (H2-P2a) — The group-open loop never opened more than one level: a group with exactly one child was never opened, so a design wrapped in a single-child group read as one giant piece (3 pieces in one wrapper read as 1 piece, role BACK, 4000×2500 pt, drawn 55.6 in wide, ok:true), and two-level nesting opened only the outer group (2 pieces instead of 4). The loop now opens a lone wrapper group, then any plain container groups inside it, up to 3 passes, so a single-child wrapper opens to its pieces and two-level nesting opens both levels (4 pieces); the loop reaches depth 2–3. A masked piece group (a Clip Group) is never opened after the first pass — it stays one piece. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.59 (H1-N4) — MapRole let a multi-select create two M1_FRONTs: with [new item, old M1_FRONT] selected, mapping FRONT returned ok, and GetMapping then listed FRONT mapped + FRONT in duplicates. The duplicate check excused every selected item; now only the mapping target (sel[0] / its climbed parent) is excused, so the old FRONT in the selection is caught and the mapping is refused (or replaced with Replace). Re-mapping the same item stays allowed — the target is excused. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.58 (H1-N2) — MapRole warned that a sleeve sits inside a Front/Back group for ANY containing group, not only a body. A sleeve inside a plain wrapper group 'Design' warned 'The selected sleeve sits inside the Design group - sleeves must not be inside a Front/Back group', although the group is no body at all. Now the warning loop tests body-ness first: the container must be a body by tolerant name (M1_FRONT/M1_BACK or a JERSEY_* alias) or by note tag (M1_BIND:FRONT/BACK, last tag wins) — the same two ways GetMapping recognises a mapped body — so a plain wrapper group maps silently, while a sleeve inside M1_FRONT still warns naming M1_FRONT. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.57 (P4-Blood) — a word-form blood group ('A POSITIVE', 'B NEGATIVE') in a space-format or bulk line no longer loses the blood group. Before, every blood take in the list parser asked normBlood about ONE token, so 'SHAKIL XL Half 1 A POSITIVE' came out blood '' with comment 'A POSITIVE', and bulk 'M 20 A POSITIVE' fell through to the space parser as a player named 'A POSITIVE' — while the CSV path already gave A+. Now the parser checks the token pair too (normBlood already understands the joined form), so all eight word forms (A/B/AB/O × POSITIVE/NEGATIVE) parse in space lines, bulk lines and size-first lines, and a word-form group behind a trailing sleeve word is taken with the sleeve word dropped, exactly like the symbol form. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.56 (P3-B3) — grading a size chart with a 3-segment base row no longer throws a silent TypeError. Before, gradeSizes read segment 4/5 (Pant/TR) on a short base row and threw, and Generate died inside its click handler with nothing shown — the audit’s M row (20,30-10,5-10,10) graded nothing, and a Body-only grade returned a 4-segment row. Now every base row is normalised first through the one shared helper (presetExpandRow3, the same expansion hand-typed rows and stored charts get), so the same M row grades from M:20,30-10,5-10,26-10,10-18,12-20,42 (a TR grade of 0.5 on XS-XL gives TR [21,43]); a row of any other shape is refused with a plain error naming the size, shown in the status line by both Generate and Export TXT instead of dying silently. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.55 (P3-B2) — a stored 3-segment size chart no longer silently zero-fills Back, Pant and TR on Apply. Before, a saved chart with 3-segment rows (Body, Half, Back) was loaded as-is, so the editor showed only those three segments and Apply wrote 0,0 for Back, Pant and TR — M:20,30-10,5-10,10 came out as M:20,30-10,5-10,10-0,0-0,0-0,0. Now a stored 3-segment row expands the same way a hand-typed row does (Full from the stored sleeve values, Pant/TR from the one derivation, M–6XL taking the original’s TR H) — the same M row now applies as M:20,30-10,5-10,26-10,10-18,12-20,42. A stored row of any other shape is skipped and named in the presets modal instead of being applied. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.54 (P3-B1) — re-ticking “Per-side gaps” no longer wipes your per-side edits. Before, every tick copied the single gap over all four sides, so Gap 0.5, Top 1.5, untick, re-tick put Top back to 0.5, silently. Now the four sides are seeded from the single gap only the first time per-side gaps are ever ticked (gapPerSideSeeded); after that the stored sides survive untick and come back on re-tick, and the single gap never overwrites them again. A copy saved before this version is handled too — on load, any side that differs from the single gap counts as already seeded, so a re-tick after the upgrade keeps your edits. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.53 (M1-B1) — the selected-state accent colour is now defined in all three themes. Before, six rules used var(--accent) — the selected preview unit buttons, the selected arrange tabs, the chosen preview card’s border, the compare line, the selected arrange block’s outline and the grading checkboxes — but --accent was defined in no theme block, so a selected button showed no accent background at all (transparent, with dark text) and a chosen card’s border fell back to the ink colour. Now each theme defines --accent as its own brand colour (blue #4da3ff, orange #ff9d00, light #e07f00 — no new colour), so a selected button or tab shows its accent background and a chosen card shows its accent border. Nothing else changed — no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.52 (Restore-on-load) — the panel now reopens in the view it was closed in. Before, the panel always opened full even when it was closed in the compact view — the toggle wrote the stored key (m1_ui_compact \u201c1\u201d) but load ignored it and forced full. Now load reads the stored key back and restores the compact view when the key is \u201c1\u201d (470 × 640, single column, ⇱ glyph, \u201cFull view\u201d title); a key of \u201c0\u201d or no key opens full (820 × 640). The toggle itself is unchanged — one click still compacts and back — the compact resize guard still holds, and a run end still forces the full view. A deliberate M1 difference from the original, whose init() forces full on load (Md., 2026-11-29: closed in compact → reopen in compact). This is a small decided change, not an audit fix. See WORKLOG.</p><p class=\"note\">v3.10.51 (H6-KnownP1c) — the host now reads the Media width as the fabric width. Fabric width is the Media width — one width with two names, different place so different name but the same — and the panel already forces the two equal, so a run from the panel packs exactly as before. Before, the host never read Media width at all and packed everything at the roll width: on the 15-player sample, a Media width of 63 in with a roll width of 60 in still packed at 60 in (Classic 14.36 yd / 7 sheets instead of 11.1 yd / 3 sheets; Nesting 12.85 yd instead of 12.31 yd; Max Fill 13.62 yd instead of 13.08 yd), and the collar width followed the roll width too. Now a Media width, when sent, rules everywhere — packers, accessories, Simulate and AutoLength — and the roll width is only the fallback when no Media width is sent. A Media width outside 24–120 in is refused by name (\u201cMedia width\u201d); the roll width is only checked when no Media width is sent. Media length is still never read — the sheet length comes from the sheet-length setting. This is the last proved P1 from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.50 (View toggle) — the header now has a view-toggle button (⇲, leftmost of the header icons, before Settings): one click shrinks the panel to the compact phone-width view (470 × 640, single column, same controls, title truncated) and back to the full view (820 × 640). The sizes are M1’s own — full 820 × 640 (the manifest default), compact 470 × 640 — not the OG’s 870 × 720 / 470 × 700. The toggle writes the choice to localStorage, the panel opens full on load and returns to full when a run ends, and the compact size is guarded so no later resize leaves the panel half-sized (the OG’s resize guard, from og-nesting-max.mp4 ~20.5–21 s). This is a feature build, not an audit fix (2026-11-29).</p><p class=\"note\">v3.10.49 (H8-B2) — AutoLength no longer counts the reused first sheet in the fabric total. Before, with Reuse my artboard ticked, the length came out the same as unticked — or more: on the 4M+4XL sample at 63 in, Nesting reported 225.5 in either way, Classic 219.9 in against 214.6 unticked, Canvas 243.5 in both, Max Fill 234.3 in both. The reused artboard is fabric you already have, so its sheet is now dropped from the total and the remaining files renumber from 01 — Nesting now reports 125.5 in (one file, 01_XL), Classic 129.6 in, Canvas 154.5 in, Max Fill 140.8 in, all less than unticked, and the length-suggestion line shows the corrected value. This is the fifteenth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.48 (P2-B1/B2) — a design-mode run’s exclusions no longer leak into later estimates or Lite E. runs. Before, players excluded for a missing design stayed excluded after the run ended: every later fabric estimate simulated the roster without them, and a Lite E. run silently dropped a player that was only excluded for the previous design-mode run. Exclusions now belong to one run only — cleared when the run ends or stops, when a run aborts before starting, and at the start of a Lite run — while the run itself still excludes exactly the players whose design was not read. This is the fourteenth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p></p><p class=\"note\">v3.10.47 (H1-N1) — a lowercase kids size like \"5y\" no longer runs as an adult. Before, the kid test read the size exactly as typed, so \"5y\" failed it: ONLY KIDS filtered the kid out, ONLY ADULTS kept them in, and with Kids ticked the short pant came out adult-size (12 in instead of 7.92 in) while with Kids off the run went ahead silently instead of saying Kids Nesting must be ticked. Sizes are now trimmed and uppercased before the test, so \"5y\", \" 5Y \" and \"M \" behave like \"5Y\" and \"M\" — a padded ratio row (\" 5Y \") matches its player too. This is the thirteenth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.46 (H3-P1-2) — the shelf packer no longer refuses a piece that fits a fresh sheet. Before, a piece too wide for the current sheet that could not rotate in the remaining height was refused as \"wider than the roll even rotated\", even when it fit a fresh sheet rotated \u2014 or straight, on a narrower artboard sheet. Now the packer starts a new roll sheet instead, straight first when both orientations fit, and a piece wider than the roll in both orientations is still refused with the same plain message. This is the twelfth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.45 (H3-RIB) — Classic no longer silently drops a RIB piece (or a piece with an unknown role) from your design. Before, a design with FRONT, BACK, two sleeves and a RIB built 5 pieces but Classic placed only 4 — the RIB vanished while the run reported success. Now the strip packer hands RIB and unknown-role pieces to the remainder packer, so they land on a remainder sheet at their own size; a RIB taller than the sheet is refused with a plain message naming it. Canvas, Nesting and MaxFill already placed all 5 and are unchanged. This is the eleventh fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.44 (H5-1) \u2014 MaxFill no longer places a piece wider than your reused artboard straight off the first sheet. Before, a 40x10 in piece on a 20x30 in artboard was placed at x=0, 40 in wide on a 20 in sheet \u2014 20 in hanging off the edge \u2014 and a 1xXL MaxFill run put the FRONT 7.2 in over the edge of a 15 in artboard while the BACK correctly went to a fresh roll sheet. Now a piece that fits the first sheet neither straight nor rotated goes to a fresh roll sheet instead, so nothing overflows sheet 0; a piece that fits still stays on your artboard. This is the tenth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.43 (H4-B1) \u2014 Canvas no longer refuses a whole run when your artboard is smaller than a body. Before, sheet 0 always reused your artboard in Canvas, so a 10x10 in artboard refused a run with 'could not be placed on a fresh sheet', and a 20x40 in artboard refused with the false 'wider than the roll' message for a 20.2 in body on a 63 in roll. Now Canvas drops the artboard like Nesting does \u2014  sheet 0 becomes a fresh roll sheet and the run packs, and the message already says your artboard was too small. A big-enough artboard still reuses sheet 0. This is the ninth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.42 (H6-C2) \u2014 Classic now refuses a Full sleeve taller than the sheet instead of overflowing it. Before, the remainder packer placed a 25.47 in Full sleeve on a 24 in sheet and the sheet was sized to 25.47 in, silently breaking the sheet-length setting. Now the run refuses with a plain message — a Full sleeve is 25.47 in tall, taller than your 24 in sheet — lengthen the sheet or use Half sleeves. Half sleeves (8.6 in) always fit, and a sleeve exactly as tall as the sheet still fits. This is the eighth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.41 (H6-B1) \u2014 Classic remainder and pants now honour the Right per-side gap. Before, the Classic remainder packer and the pants shelf pack used the Bottom gap for the horizontal pitch too, so with Right 2 in and Bottom 0.25 in the remainder sleeves sat 0.25 in apart sideways and the pants landed at x=0, 18.43, 36.86 instead of 0, 20.18, 40.36; the Classic strip-fallback path had the same fault. Now the remainder sleeves sit 2 in apart sideways with rows 0.25 in apart, and the pants land at x=0, 20.18, 40.36. Single-gap mode is unchanged. This is the seventh fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.40 (P1-Grade) \u2014 a Body grade in Asian / Custom Size Grading no longer leaves the Back behind. Before, grading Body +0.5 per step on XS\u2013XL moved M Body to 21.2 x 30.5 but left M Back at 20.2 x 29.5 (XL Body 24.2 x 33, Back 22.2 x 31) \u2014 the graded chart and the Size Ratios box drew a back smaller than the front, the same failure v3.9.99 fixed in the preset charts. Now gradeSizes copies Body to Back whenever Body was graded for a band, and Generate to Size Editor carries that Back cell into the box with the graded Body. Grading Half alone leaves Back alone. This is the sixth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.39 (P1-Bijoy) \u2014 the Bangla Composer now converts Unicode Bangla to the correct SutonnyMJ bytes. Before, it mapped each letter to one byte on its own, so almost every word came out wrong (\u09ac\u09be\u0982\u09b2\u09be gave bvqlv, which pastes as \u09a8\u09be\u09df\u09b7\u09be, not \u09ac\u09be\u0982\u09b2\u09be; \u0986\u09ae\u09bf gave Awm; \u09a2\u09be\u0995\u09be gave Evkv). Now a consonant cluster is looked up whole: reph is \u00a9 typed after the cluster, ra-phala is a conjunct glyph, ya-phala is \u00a8, a trailing hasant is &, front kars (\u09bf/\u09c7/\u09c8) are typed before the cluster and \u09cb/\u09cc split into \u2021 before it and v/\u0160 after it (\u09b8\u09b0\u09cd\u0995\u09be\u09b0 is mK\u00a9vi, \u09ae\u09cb is \u2021gv). Table re-derived from the poriborton Bijoy 2000 table and cross-checked against four other converters. This is the fifth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.38 (H2-P1) \u2014 re-reading a design that fails to store no longer destroys the design already stored. Before, the read removed the stored template first and then copied the new design into it, so one failed duplicate left the template empty and the next Draw threw 'missing piece' (on a forced failure the template dropped from 10 stored items to 0; a half-copied design left 4 of 10). Now the new design is copied into a staging layer first and only replaces the stored template once every piece has landed; on any failure the staging layer is dropped and the old design stays, so the run can still draw from it. A successful re-read still replaces the design as before, and a failed first read leaves no template layer at all. This is the fourth fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.37 (H7-Bug1) \u2014 a failed export no longer closes sheets that were never exported. Before, if one sheet failed mid-export in one-sheet mode, the export stopped there but the sheets after it \u2014 never attempted for this format \u2014 stayed marked as fine, so the close step closed them although no file was ever written for them \u2014 and they could no longer be saved by hand from Illustrator (on a 4-sheet TIFF run with the 2nd sheet failing, sheets 3 and 4 were closed empty). Now a mid-export failure marks every sheet after the failed one as failed too, so those sheets stay open for a hand export; the failed sheet stays open as before, and a sheet whose formats all saved still closes normally. The failure is still named in the export message, and the run file list still counts only the files actually written. This is the third fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.36 (H7-Bug2) \u2014 TIFF, PNG and JPEG export no longer refuses a whole run for one long sheet. Before, the export size was worked out from the longest sheet in the run, so a normal 7-player Classic at the default 220-in sheet length packed to one 59x175.9-in sheet \u2014 17,700x52,770 px at the default 300 DPI, over Illustrator\u2019s 32,000 px limit \u2014 and the whole TIFF format was refused, even though every other sheet would have fitted (the refusal names the DPI that would work \u2014 181 DPI for that sheet). Now each sheet is judged on its own: only the sheet(s) over the limit are skipped for that format, with the DPI that would work for that sheet, and the other sheets still export \u2014 on the 15-player sample at 150-in sheets, 6 of 8 TIFF sheets export and the two long ones (125.5 and 123.5 in) are named with the DPI that would work (254 and 259). EPS, AI and PDF are unaffected, and a sheet whose vector formats saved still closes normally. This is the second fix from the section-by-section audit (2026-11-29). See WORKLOG.</p><p class=\"note\">v3.10.35 (H8-B1) \u2014 Simulate now honours \u201cReuse my artboard\u201d for every engine, not just Canvas. Before, the length suggestion line (Simulate) packed a first sheet from your artboard only for the Canvas row, so Classic, Nesting and Max Fill were quoted without the reuse saving \u2014 on the 15-player sample at 63 in, Classic 11.10 yd instead of 8.57, Nesting 12.31 instead of 9.53, Max Fill 13.08 instead of 10.48 \u2014 and the suggestion said Canvas when Classic was the true cheapest. Now every Simulate row packs the artboard as its first sheet and subtracts its used height from the fabric total, exactly like DryRun, so the suggestion is the true cheapest engine. Unticked, and with no document open, the figures are unchanged. AutoLength still counts the reused sheet (H8-B2) \u2014 that is a separate fix, not this one. This is the first fix from the section-by-section audit (2026-11-29). Runs, packs, exports and AutoLength are untouched. See WORKLOG.</p><p class=\"note\">v3.10.34: W6d \u2014 full per-side gaps + sleeves-last draw, twelfth and LAST of the 12-version final plan. The per-side gap grid now takes full effect: Right is the horizontal pitch between pieces, Bottom the vertical pitch between rows, Top/Left the sheet margins in Nesting, Canvas and Classic \u2014 before, the packer collapsed Right and Bottom into one gap (the larger of the two, or Bottom in Classic) and a side left unset kept the default for both. A side left unset now falls back to the engine default on its own (Right/Bottom) or 0 (Top/Left margins). With Per-side off, the single gap still means right + bottom only. Max Fill still takes one gap (the larger of Right/Bottom) and records Top/Left only. The draw order is the original's now: bodies first, sleeves last \u2014 the packer still computes every placement first (pack-then-draw stays), but the draw loop places bodies before sleeves, so the copy order per size follows the original's sequence. Yards, sheets and stems are unchanged by the reorder. The length suggestion line's gap mirror follows the same split (Classic Bottom, Nesting/Canvas Right, Max Fill max). See WORKLOG.</p><p class=\"note\">v3.10.33: W5b \u2014 full auto-length, eleventh of the 12-version final plan. The length suggestion line now shows the full length \u2014 bodies + sleeves \u2014 from the packer's actual placement, not the bodies-only formula: the panel asks the host to dry-run the pack of the selected engine and measures every sheet's used height. 4 M + 4 XL Nesting measures 225.5 in (01_M 100 in + 02_XL 125.5 in), was 173.6 in bodies only; 4-player Classic measures 116.8 in, was 123.5 in bodies only \u2014 the strip packs Front+Back two-across per row, so the formula counted one body height too many per player. Over 220 in a size splits into numbered parts (02_M style), each file at most 220 in. Before the host answers \u2014 or on an old host \u2014 the line keeps the bodies-only formula. Use still applies the shown value to Fabric length + Sheet length, capped at 220 in. Nesting rows, the Canvas middle column and Classic sleeves are untouched. See WORKLOG.</p><p class=\"note\">v3.10.32: W3 \u2014 Classic sleeves on body sheets, tenth of the 12-version final plan. Classic no longer sends every sleeve to a remainder sheet: the strip packer now routes its body rows through the same shared row core as Nesting and Canvas, and sleeves fill the gaps on the body sheets \u2014 first the right-side gap of each strip row, stacked one under another, then the empty band below the last body row, in rows across the sheet width. A sleeve goes in when a gap fits it Horizontally or Vertically (turned 90\u00b0 when straight does not fit); when the space is not enough, the black space filler stands instead, and sleeves that fit nowhere stay on the remainder COPY/MIX sheets as before. Sleeves stay inside their own size group, so the per-size file names stay clean, and in design mode a sleeve is never turned sideways. Per-side Top/Left gaps are sheet margins in Classic now too \u2014 Max Fill still records them only. Nesting, Canvas and Max Fill are untouched. On the 4-player mixed roster (2 L + 1 M + 1 XL) Classic measures 3.24 yd on 3 sheets with no remainder sheets, was 3.10 yd on 5 sheets with 2 remainder; on the 16-player roster it measures 11.92 yd on 4 sheets, was 12.29 yd on 10 sheets. See WORKLOG.</p><p class=\"note\">v3.10.31: W2 \u2014 Canvas middle column + rotated sleeves 90\u00b0, ninth of the 12-version final plan. Canvas now packs bodies in rows through the same shared row core as Nesting (Front, Back, Front, Back... in roster order), with a middle sleeve column in the centre of the sheet: Half sleeves sit there rotated 90\u00b0, one per row band, stacked two to a cell \u2014 the original\u2019s [FRONT][SLEEVE][BACK] shape. Full sleeves never enter the column (rotated, a Full sleeve is ~20 in wide, as wide as a body); they go to the gap-sweep with the accessories, and so does any Half sleeve that fits no column cell. Bodies are never rotated in Canvas now (fronts/backs only horizontal), so a body fitting only rotated is refused instead of placed rotated. Per-side Top/Left gaps are sheet margins in Canvas now too \u2014 Classic and Max Fill still record them only. Nesting, Classic and Max Fill are untouched. On the 4-player mixed roster (2 L + 1 M + 1 XL) Canvas measures 3.4 yd on 1 sheet, was 3.44 yd; on the 15-player sample it measures 12.76 yd on 3 sheets at 63 in, was 11.99 yd on 2 sheets \u2014 the row packer is less dense than the bottom-left packer on that roster, because the column takes a body\u2019s width per row, the original\u2019s own shape. See WORKLOG.</p><p class=\"note\">v3.10.30: W1 — Nesting rows + the shared row core, eighth of the 12-version final plan. Nesting default no longer uses the bottom-left packer: bodies now go in horizontal rows through one shared row core (Front, Back, Front, Back... in roster order, each row starting at the left margin), the way the original does it — and that same core is what Canvas (v3.10.31) and Classic sleeves (v3.10.32) will reuse. Row-end space that fits a sleeve but not a body takes sleeves stacked one under another; if no sleeve fits, the black filler stands. Bodies are never rotated in Nesting now (fronts/backs only horizontal), so a body fitting only rotated is refused instead of placed rotated. Per-side Top/Left gaps are sheet margins in Nesting now (the row core starts rows at Left/Top) — Classic, Canvas and Max Fill still record them only. Max Fill is untouched. On the 16-player roster (M 6, L 5, XL 4, XXL 1, all Half, 63.3-in roll) Nesting measures 14.26 yd on 4 sheets, was 14.6 yd; the 15-player sample is unchanged at 12.85 yd / 3 sheets. See WORKLOG.</p><p class=\"note\">v3.10.29: W4 \u2014 per-size lists (Nesting strict) + the Canvas mixed flow, seventh of the 12-version final plan. Nesting default now packs one size at a time, lowest size first: each size gets its own sheets, and a sheet never holds two sizes (mixed sizes are NOT in default Nesting). Canvas works the other way: it finishes one size's bodies, lowest first, then moves to the next higher size on the same sheets if space is left, else resumes in a new sheet and continues \u2014 the sleeves go in after all the bodies, in one gap-sweep \u2014 and the file is renamed by the sizes it includes (01_L_M, 02_M_XL), not 01_CANVAS any more. Max Fill and Kids Nesting are untouched, and the packer itself is unchanged \u2014 the same bottom-left placement, now run once per size instead of once for the whole roster. A 4-player mixed roster (2 L + 1 M + 1 XL) packs to 3 Nesting sheets (01_M, 02_L, 03_XL) and 1 Canvas sheet (01_XL_L_M). See WORKLOG.</p><p class=\"note\">v3.10.28: W5a \u2014 the fabric row now shows a suggested sheet length before the run: (Front size + Gap) x players per size, summed across sizes \u2014 Classic uses the front's vertical size, Nesting, Canvas and Max Fill the horizontal one. It is bodies only \u2014 no sleeves \u2014 so the sheet runs longer once sleeves are added (4 M + 4 XL, Nesting: 173.6 in bodies only; the original's actual sheet for that run was 213.1 in). The minus/plus buttons tweak the suggestion by one step in the current unit; Use applies it to Fabric length + Sheet length (the same setting, capped at 220 in). The line follows the [In|cm] switch in the fabric row and recomputes when the roster, sizes, mode or gap change. See WORKLOG.</p><p class=\"note\">v3.10.27: W8 \u2014 Media Control is reorganised: width and sheet length sit together at the top with one shared [In|cm] switch; the gaps have their own [In|cm] switch and a Per-side gaps checkbox that shows Top/Right/Bottom/Left; the fabric row shows the sheet length too, and it is the same setting as the Sheet length. The Artboard height field is gone \u2014 the height is now shown only next to \"Reuse my artboard as first sheet\", when it is ticked. Per-side gaps: Classic uses the Bottom gap as the row pitch; Nesting, Canvas and Max Fill use the larger of Right and Bottom. Top and Left are recorded and shown in the run summary \u2014 they do not move pieces in this version. See WORKLOG.</p><p class=\"note\">v3.10.26: W6c \u2014 the legacy draw now builds one fresh group per player per sheet, like the one-sheet draw already did. A player whose pieces span two sheets used to share one group across both, with fragile bookkeeping between sheets; each sheet now gets its own group, so nothing leaks from one sheet to another. A name or number grouped inside a sleeve is still placed with its owner and scaled to the player, and the sleeve sheet carries no stale copy. See WORKLOG.</p><p class=\"note\">v3.10.25: W6b \u2014 split chunks now draw one sheet at a time, like the rest of the run. A big order that does not fit the canvas used to split into chunks drawn in the source document, where adding artboards could throw AOoC 1095724867; each chunk is now built in its own fresh documents and exported one at a time, so the split never touches the source document artboards. If a chunk fresh-document attempt fails, that chunk falls back to the old in-document draw, and a chunk drawn one-sheet exports from its fresh documents. Only a big-roster live split test can prove the AOoC is gone. See WORKLOG.</p><p class=\"note\">v3.10.24: Classic column flip \u2014 the FRONT now sits on the left of the strip and the BACK on the right. The original puts the FRONT on the left (crest, no number) and the BACK on the right (name + number) \u2014 video part 3 ~16:00, 01_2XL sheet \u2014 and M1 had it reversed from a misread of the 04_M files, which are not Classic strip outputs. Each piece keeps its own rotation when the columns swap: FRONT still rotates 90 deg, BACK still 270 deg, so only the columns move and the rotated offsets are unchanged. Sleeves are untouched \u2014 they still go to the remainder sheets; Classic sleeves are v3.10.32. See WORKLOG.</p><p class=\"note\">v3.10.23: W6a \u2014 one shared duplication helper (C1+C2), and the black fillers (C4). The two places that copy a player\u2019s design pieces onto a sheet used to carry their own copies of the same duplication code, and only the per-sheet copy retried a failed copy. Both now use one helper, m1DuplicatePlayerPieces, which copies through the retrying duplicate \u2014 one retry with the source document active \u2014 and names the player and the piece if it still fails, so a single failed copy no longer fails the run. Nothing about the sheets changes: the same pieces, the same places, the same black filler rectangles. The fillers are solid black rectangles that fill leftover space on a sheet; they are part of the sheet and print and export with it, exactly like the original\u2019s \u2014 remove them by hand before printing. See WORKLOG.</p><p class=\"note\">v3.10.22: L18 \u2014 a CSV field holding a newline inside double quotes now imports as one row. The importer split the paste on every newline first, so a comment like \u201cline one\u201d on one line and \u201cline two\u201d on the next came back truncated with a phantom no-size error \u2014 and a name split the same way could lose the player entirely. Rows are now split into logical lines first (a newline inside quotes stays inside the row, kept as a newline in the comment or name), with the same quote rules the field splitter already uses; a quote that never closes still ends the line, so a broken line errors on its own line and the next line still parses. Comma lists, the hyphen format, messy-list strictness, Bangla digits and blank sleeves are unchanged. See WORKLOG.</p><p class=\"note\">v3.10.21: L17 \u2014 a bulk row with a comment now shows under every sheet its pieces land on in Manual Review. The sheet grouping only mapped each row\u2019s first expanded copy, so a bulk row spanning two sheets showed under the first sheet only; every copy maps back now, and the row is listed once per sheet, never once per copy. The last-page name had the same map, so a last sheet holding only later bulk copies named no size (02 instead of 02_M) \u2014 that is fixed too. Single-copy players, the not-rendered diff and the fallback groupings are unchanged. See WORKLOG.</p><p class=\"note\">v3.10.20: Phase 3 complete \u2014 the last markup/docs cleanup from the deep audit (C-P3-1 \u2013 C-P3-6). The three buttons that rendered browser-default \u2014 Open output folder, Use suggested engine and Retry failed chunks \u2014 now use the panel button style; the two file headers now say v3.10.20; dead CSS is gone (.checks, an empty phone media block and the doubled .dot rules \u2014 .check and the logIn keyframes stay); the Size Ratios warning no longer names the old 5Y/8Y values; the Help v3.9.96 note now says the 63-in default shipped in v3.9.97 and the README install step says a signed .zxp is a future release, not v3.10.20; and the stale v3.8.6 installer copy in the workspace was refreshed from this release. Phase 3 is complete: all 13 steps done, all 25 proved bugs fixed except the pager wrap (decided keep-wrapping, Md. 2026-11-27) and the MaxFill yard measurement (recorded only). See WORKLOG.</p><p class=\"note\">v3.10.19: two small panel fixes from the deep audit (P-B3-1 + P-B3-3) \u2014 a hand-typed 3-segment preset row now expands with the original\u2019s verbatim values, like the built-in rows: XL gives TR 44 and Full 28.6 (not the flat 30 and 2 \u00d7 Half 23.6), M gives TR 42 and Full 26; S and XS still keep TR H 30 (the original has no TR H value for them) and a kids 3-segment row still expands with Full = 2 \u00d7 Half and TR H 14, and 6-segment rows and the built-in Apply paths are unchanged. The Reset comment now says the fabric row goes back to 63 in, matching what Reset sets. The preview sheet pager still wraps by design \u2014 prev from sheet 1 goes to the last sheet \u2014 that was decided, not a bug (Md. 2026-11-27), so the pager code was not touched. See WORKLOG.</p><p class=\"note\">v3.10.18: three small host fixes from the deep audit (H-B5 + H-B6 + H-B7) \u2014 the design-scaling note now states the true worst aspect change, 22.8% at 13Y -> 6XL (the old \u201cworst 8.2% at XL -> XS\u201d is true only for the adult-to-adult pair); an exclusion by name and number now matches when the number is zero-padded (\u201c01\u201d for \u201c1\u201d) or the name differs only in case (\u201cfarhad\u201d for \u201cFARHAD\u201d); and the sheet grid now counts capacity by the sheets sized-to-content heights, so a run of short sheets is no longer refused for not fitting \u2014 on the audit shape the grid counts 15 cells where it counted 1. The scaling itself is unchanged (per-axis, bodies still land exactly on their rows), no cap or flag was added on extreme grades, and MaxFill measured 13.62 yd vs Nesting 12.86 yd on the 15-player mixed sample is recorded in the README \u2014 the \u201cmost aggressive\u201d engine is the least efficient there, and the packer was not re-tuned. See WORKLOG.</p><p class=\"note\">v3.10.17: the how-to and the control list now describe the panel as it is \u2014 the README \u201cThe panel\u201d Middle bullet used to list the middle column as one flat sequence, putting the fabric row and the preview cards before the roster and grouping the Blood and Classic view checkboxes together, although they live in different cards; it now names the three cards in their real order (top card Client/Folder, middle card Player Data Preview then Classic view then the roster, last card fabric and the canvas preview) and the 220px phone preview cap. Lite E. is now named where it was missing \u2014 Help step 10, \u201cThe panel\u201d, and \u201cWhat every control does\u201d \u2014 as a fifth engine you pick on its own: one file per player, copied from the saved master, not part of the simulation or the suggestion. Help step 10\u2019s example is corrected to the 63-in default roll, too. No behaviour change \u2014 docs only. See WORKLOG.</p><p class=\"note\">v3.10.16: the run card no longer covers START on your phone \u2014 with the card open and the page scrolled to the very bottom, it used to sit over the START button (a 47px overlap: the sticky action row rides 59px up at the page bottom while the card docked 140px up). On a phone the card now docks 220px up, clear of the row, open and minimised alike, and it stays visible while a run is live. Desktop and the docked panel are unchanged. See WORKLOG.</p><p class=\"note\">v3.10.15: Help and the Read-button tips now fit your phone \u2014 the Help window used to be 489px wide on a 390px phone with its left edge 50px off-screen and no way to scroll it back (one 69-character CSV column list with no spaces forced it wide); it now caps at the screen width and that long list wraps across lines instead, so nothing is cut off. The \u201ci\u201d tip beside Read Full - S. used to run 26px past the right edge; on a phone it now stays inside its own button\u2019s width. The words themselves are unchanged \u2014 only the fit. See WORKLOG.</p><p class=\"note\">v3.10.14: Bangla numbers and blank sleeves now survive the round-trip \u2014 a hyphen list with Bangla digits (e.g. \u201cRohim-\u09e6\u09ea-XL\u201d) used to keep the number as \u09e6\u09ea while the same digits in a space or comma list became 04, so the jersey printed the wrong number; the hyphen list now converts them too, so every list prints 04. And a player with no sleeve picked yet (a mixed list leaves them blank so you can pick Half or Full yourself) used to come back as Half when you downloaded the list as CSV and imported it again \u2014 the run was allowed with a sleeve you never picked. A downloaded blank sleeve now stays blank on re-import, the preview still flags it, and START still refuses naming the player until you pick. A comma line with no sleeve written at all still defaults to Half, as before. Nothing else changed \u2014 no packing, yards, Size Ratios, duplicate path, export, Lite, sleeve normalisation, sheetOk, width sync, strip gate or run-card change. See WORKLOG.</p><p class=\"note\">v3.10.13: closing the run card mid-run no longer hides your progress \u2014 the \u00d7 now shrinks the card to its small size while a run is going, and the run keeps updating it, so you can still watch the stage and the last log line. When a split run stops at a chunk, the card comes back with the \u201cRetry failed chunks\u201d button where you can see and press it. Closing the card when no run is going still hides it, as before. Nothing else changed \u2014 the completion modal still opens on success, the status line still reports errors, and START stays disabled until the run finishes. See WORKLOG.</p><p class=\"note\">v3.10.12: a long name in a Lite E. file now warns you before the file ships \u2014 the text-width warning (over 125% of the design\u2019s text) used to reach only the log file, so a Lite run with a too-wide name showed a clean success and the jersey shipped with the name overflowing its frame. The Lite completion now lists the warning in plain words (\u201cPlayer \u2026 \u2014 the name is too wide for its slot \u2026 It still prints as-is \u2014 check the sheet before printing.\u201d) and the run log carries the same \u201cRun warnings\u201d line as a normal run. A warning never changes the run: the file still saves, ok stays true, nothing is shrunk or refused. Nothing else changed \u2014 no packing, yards, Size Ratios, duplicate path, export, normal Draw drain, sleeve normalisation, sheetOk, width sync or strip gate change. See WORKLOG.</p><p class=\"note\">v3.10.11: Classic now reuses your artboard for a short sheet \u2014 a first group that fits your artboard no longer refuses with \u2018taller than a 10 in sheet\u2019. Before, Classic compared every body against the sheet length even when the first sheet was your own tall artboard, so a body that fit the artboard on screen was refused and you had to lengthen the sheet or switch engines for no real reason. A body that fits neither the sheet length nor your artboard still refuses in plain words, and a smaller group\u2019s bodies still pack on sheet-length sheets. Nothing else changed \u2014 no packing, yards, Size Ratios, duplicate path, export, Lite, sleeve normalisation or sheetOk change. See WORKLOG.</p><p class=\"note\">v3.10.10: One fabric width now \u2014 the fabric row and the Media Control width are the same setting. Typing a width in either place moves the other, the fresh-load default is 63 in in both, and Reset restores 63 in in both. Before, the two fields held different values (63 in the fabric row, 60 in Media Control) and the run packed to the fabric row\u2019s width while the Media width was sent along and ignored \u2014 a width typed in Media Control silently did nothing. The host never read the Media width; now there is only one width to read. Nothing else changed \u2014 no packing, yards, Size Ratios, duplicate path, export, Lite or sleeve change. See WORKLOG.</p><p class=\"note\">v3.10.9: A raster format that is too large no longer keeps every sheet open \u2014 when a PNG, JPG or TIFF at a high DPI is refused as too large, the sheets whose EPS or AI already saved now close as normal; only a sheet that genuinely fails its content check stays open. The refusal is still reported, and the log no longer says \"a format failed for it\" for those sheets. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.8: A sleeve typed in any case now draws the right sleeves \u2014 \"full\", \"FULL\" and \"Full\" all draw Full sleeves (and \"half\", \"HALF\" and \"Half\" all draw Half). Before, a lowercase \"full\" passed the check and then drew Half sleeves, used the Half design, and was dropped by the Full-only filter. An unknown sleeve (e.g. \"3/4\") is still refused with the same words. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.7: The middle column is three cards now \u2014 the top card holds Client/Folder only; the middle card holds Player Data Preview at its top, then the Classic view checkbox and the Roster table; the last card holds Fabric, suggestion and the canvas preview. On a phone the engine preview cards are capped at 220px so they look the same small size as on the docked panel (234px at 820px); wide desktop is unchanged. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.6: The middle column is two cards now \u2014 the upper card holds Client/Folder, Player Data Preview, Fabric, suggestion and preview; the lower card holds the Roster table with Add player, CSV Creator, Clear all, Size Presets and Size Grading, plus the status and progress. The Classic view checkbox moved into the lower card at the top, because it controls the player list; the Blood group checkbox stays in the upper card. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.10.5: CSV Creator now takes a hyphen list \u2014 Name-Number-Size-F/H-Blood, e.g. 'Minhaz-10-XL-H-B+'. The sleeve (H/Hf/Half, F/Full) and the blood group are both optional, and names may contain spaces ('Abdul kader'). Blood groups ending in '-' (B-, O-, A-, AB-) still read as blood, not as a stray token. A sleeve left out is filled from the rest of the list \u2014 if every typed sleeve is Half, the rest are Full, and the other way round; if both Half and Full are typed, the untyped rows stay blank for you to pick (the preview flags them, and a run with a blank-sleeve row refuses naming the player); if no sleeve is typed anywhere, every player is Half. Comma lists still work exactly as before, and hyphen lines work in the messy-list box too. Nothing else changed \u2014 no packing, detection, scaling, strip or yard change. See WORKLOG.</p><p class=\"note\">v3.10.4: Convert text to outlines when saving \u2014 the Format card has a new checkbox, \u201cConvert text to outlines when saving\u201d (OFF by default, remembered, Reset restores it OFF). When it is ON, the saved EPS/AI files have their text outlined, so they print correctly on a machine without the fonts \u2014 strictly stronger than font embedding, and what a print shop asks for when fonts are missing. Outlining is destructive \u2014 the saved file loses editable text \u2014 so it stays OFF unless you turn it on, and it only ever touches the saved copies: the master document and the live drawn sheets keep editable text. The run log names whether outlining was applied. Nothing else changed \u2014 no packing, yards, Size Ratios, duplicate path, sheet length, fabric row, preset charts or save change. See WORKLOG.</p><p class=\"note\">v3.10.3: Stopping a run mid-way — press Stop on the run card while a run is in progress and the run stops after the current stage finishes: after Pack the sheets are planned but nothing is drawn or exported; after Draw the sheets are drawn in Illustrator but nothing is exported; after a chunk's Export the exported chunks' files stand in the order folder and the rest of the order never runs. The status line, the run card and the run log name the stage reached and what did and did not happen, and START works again straight away. A Stop during the Lite run's single file-copy call cannot interrupt it — the call finishes and the log says so. Nothing else changed — no packing, yards, Size Ratios, duplicate path, sheet length, fabric row, preset charts or save change. See WORKLOG.</p><p class=\"note\">v3.10.2: Save current settings as my defaults \u2014 in Run Settings (the gear), press \u201cSave current settings as my defaults\u201d and the panel remembers your setup on this computer: fabric width, engine, folder, client, Size/AO Ratios, Media Control and the rest of the settings. Reset then restores the fresh-load defaults layered with your saved defaults instead of throwing your setup away, and \u201cForget my defaults\u201d clears the saved copy so Reset goes back to plain fresh-load defaults. Nothing else changed \u2014 no packing, yards, Size Ratios, duplicate path, sheet length, fabric row, preset charts or save change. See WORKLOG.</p><p class=\"note\">v3.10.1: A name, number or blood group that grows too wide for its slot now warns you — when the text written on a name, number or blood frame ends up over 125% as wide as the design's own text for that frame, the RunLog gets a plain-words warning naming the player and the frame (for example, the name on the BACK piece), and the warning shows with the run's other warnings. The text still prints as-is — nothing is refused, shrunk or moved differently, and the warning is only a warning. Nothing else changed — no packing, yards, Size Ratios, duplicate path, sheet length, fabric row, defaults, preset charts or save change. See WORKLOG.</p><p class=\"note\">v3.10.0: AI saves now embed their linked images and carry a PDF preview \u2014 the saved .ai used to only reference its links, so a file sent to a printer arrived without its images. The Format card has two new checkboxes, \u201cEmbed linked images in AI\u201d and \u201cPDF compatible AI\u201d (both ON by default, remembered, Reset restores them ON); the .ai is also always compressed with its colour profile embedded. Nothing else changed \u2014 no packing, yards, Size Ratios, duplicate, sheet-length, fabric-row or defaults change. See WORKLOG.</p><p class=\"note\">v3.9.99: Back is now the same size as Front in every preset chart \u2014 Md. 2026-11-26: the BACK block was bigger than the FRONT block for the same size (Raglan Without Cuff XXL was Front 22.7 x 31.5 vs Back 23.2 x 31.5; Without Allowance was 0.5 in bigger both ways). The variant offsets moved the Body and the sleeves but never moved the Back, and Apply to Box wrote the stale Back into the Size Ratios box, so the host drew the back bigger. The Back now tracks the Body in every chart, and re-applying a chart corrects a box that still carries the stale Back pair. Classic on the 15-player list with a Raglan chart is now 11.30 yd instead of 11.51 yd at 63 in. Nothing else changed \u2014 no other preset values, packing, duplicate, sheet-length, fabric-row or defaults change. See WORKLOG.</p><p class=\"note\">v3.9.98: The Size / AO Ratio Presets table now fits its modal \u2014 Md. 2026-11-26: the 13-column table (Size + Body/Half/Full/Back/Pant/TR W/H) used to blow past the 760px modal, so Full W was clipped at the modal edge and Full H / Back / Pant / TR were off-screen, reachable only by scrolling the whole page sideways; on a phone the modal itself sat 760px wide with its left edge off-screen. The table now scrolls inside its own area in the modal, the inputs are compact, and the dialog is wider (up to 1100px on a wide panel, shrinking to the viewport on a phone) \u2014 every column is reachable and editable inside the modal. The values are inches, as in the original \u2014 no conversion. Nothing else changed \u2014 no preset values, packing, yards, Size Ratios, duplicate, sheet-length, fabric-row or defaults change. See WORKLOG.</p><p class=\"note\">v3.9.97: The default fabric width is now 63 in and Inch is the base unit — Md. 2026-11-26 (most jersey shops print at 63 in fabric, and all measurements are done in inches). The unit toggle is now Inch, Meter, Centimeter, Yard, Feet — গজ is gone (1 গজ = 1 yard exactly, so Yard covers it; a stored গজ preference now shows as Yard). The hint under the fabric row now reads \"A 63-in roll is usually about 61 in usable\" (the same ~2-in selvage loss as the sourced 60-in roll at ~58 in usable). A stored width or unit is respected — only fresh defaults change — and Reset restores 63 in + Inch. At 63 in the 15-player Farhad list simulates Classic 11.51 yd (was 14.27 yd at 60 in — the strips now fit, so Classic is the suggestion), Nesting 12.04 yd, Canvas 11.94 yd, Max Fill 13.08 yd. Nothing else changed — no packing, yards math, Size Ratios, duplicate, sheet-length or fabric-type change. See WORKLOG.</p><p class=\"note\">v3.9.96: Preview cards show the whole piece \u2014 Md. 2026-11-26 (mockup v6, Option A): each card\u2019s thumbnail is now the whole fabric piece \u2014 fabric width x the sheet-length cap from Media Control (default 220 in), the actual piece length a sheet is cut from \u2014 with the used sheet at the top and the unused cap below it (dashed orange cut line, \u201cunused cap\u201d label). The card line now reads \u201c% used of the cut length\u201d \u2014 that number was already the cut usage, only the label is new \u2014 and under it a second line for the sheet shown: \u201cSheet N: X% of the piece used \u00b7 Y% unused cap\u201d. The unused cap is the part of the piece the sheet does not fill \u2014 it is NOT cut waste, and it is never over 100%. When the cap is 72 in the frame is exactly the mockup\u2019s 60 x 72 frame (sheet 1 92% cut usage, whole run 86%). Most jersey shops print at 63 in fabric width (Md. 2026-11-26) \u2014 the frame width follows the fabric width you set, and the 63-in default shipped in v3.9.97. Nothing else changed \u2014 no packing, yards, sheets, Size Ratios, duplicate, sheet-length or fabric-row change. See WORKLOG.</p><p class=\"note\">v3.9.95: Lite E. \u2014 a fifth engine, next to Classic and Nesting. Lite E. makes one file per player, copied from the saved master (the Automator\u2019s flow): it opens a temporary copy of the saved master, changes only the name, number and blood group, deletes the wrong sleeve pair, scales the layout to the player\u2019s size, fits one artboard, and saves it as LITE_&lt;NAME&gt;_&lt;NUMBER&gt;.ai \u2014 the master file itself is never changed. The files land in the same run folder as a nesting run\u2019s sheets, so the two can be compared side by side. The master must be saved in Illustrator first (Ctrl+S) \u2014 Lite E. copies the saved file. Classic, Nesting, Canvas and Max Fill are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.94: P3 cleanup \u2014 the modal foot buttons, the modal X and the roster Off/× buttons now use the panel's button classes instead of the browser default; 17 dead CSS selectors and the dead panel code are gone; the four duplicate CSS rules are one rule each, with no visual change; the installers agree Illustrator closes first and xcopy shows its failures. Cleanup + styling only \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.93: The run card no longer covers the action row on desktop \u2014 it docks 140px above the viewport bottom, the same dock phones already use, so Safe test, Open log, Step-by-step and Command Center stay visible and clickable at 820px; its max-height shrinks by the same 124px, so the worst-case top stays 227 and the Settings menu still ends above it. CSS position only \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.92: Safe test is now really hidden on phones \u2014 the phone media query hid it with \u201c.action-row #safe-test\u201d, a selector that matched nothing (the real button id is \u201cbtnSafeTest\u201d), so Safe test stayed visible on phones against the comment\u2019s intent; the selector now names the real id. CSS selector only \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.91: The tool cards now sit above the run card \u2014 .tabs-wrap was z-index 70, capping the tool cards (nominal z-80) at an effective 70 that tied the run card, so the run card painted over them where they overlapped; the wrapper is now z-index 80, still below the modal (100), the Settings menu (150) and the toast (200). CSS/DOM layering only \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.90: Help and README now name things as they really are \u2014 the Read buttons are \u201cRead Half - S.\u201d / \u201cRead Full - S.\u201d, one CSXS answer everywhere (CSXS 9 is the minimum the extension needs; Install.bat sets CSXS 9-20), the installer files say v3.9.90, the panel/control sections describe the current UI (fabric row, preview cards, arrange box, messy-list box, run card), kids means any size ending in Y, AO Ratios has 25 lines, the install troubleshooting quotes a message the panel really shows (\u201cbridge unavailable\u201d), the how-to steps run 1-13 with no restart, and the size picker is always shown. Docs only \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.89: A split run\u2019s info frames now read the sheets actually drawn \u2014 After the v3.9.71 fix the plan counted player sheets only, but its total was still the full order\u2019s pack \u2014 13 sheets \u2014 while the chunks re-packed to 14, so the last frame read \u201cSHEET 14/13.\u201d The plan now reports the chunk-sum (5+5+4 = 14 on the 15-player Farhad order at 60 in, A3 shape), so the frames read SHEET 1/14 \u2014 14/14 with no skips. Split runs where the chunks pack fewer sheets than the full order (9 against 10 on Canvas/Nesting) are fixed the same way. Unsplit runs are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.88: A front/back size disagreement is now named wherever the size is reported \u2014 When a design\u2019s front measures as one size and its back as another, the panel used to report the larger piece\u2019s size with no warning at all (a front measuring XXL with a back measuring XL just said \u201cXXL\u201d). Now the Read line, the detection note and the run\u2019s Design scaling line all name both sizes and which size the run uses \u2014 \u201cFront measures as XXL and back measures as XL \u2014 front and back disagree; the run uses XXL.\u201d The size the run uses is unchanged: the largest piece still wins, and picking a size in the override still overrules it. Designs whose front and back agree are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.87: A 31-player order now gets a preview of sheet 1 instead of no preview at all \u2014 Orders over 30 players used to get no layout preview and no arrange button, because the preview was dropped entirely once the pack passed 120 placements. Now a large order gets a partial preview: sheet 1 is drawn, every sheet is still listed, and the card says plainly it shows sheet 1 only, with the total piece count. Yards and sheets are still the full order’s. The arrange button is back too, and the arrange box says plainly only sheet 1 is shown \u2014 the rest stays on the auto pack. Orders of 30 players or fewer are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.86: Escape now closes the Settings menu, and the menu no longer reaches over the run card \u2014 Pressing Escape used to close only the modal and the floating cards, so the Settings menu stayed open until the gear was clicked again; now Escape closes the topmost layer first \u2014 the modal, then the menu, then the cards \u2014 and the run card is never an Escape target. The menu is also capped with its own scroll on desktop: 13 rows are ~416px uncapped, so at the 640px minimum height it reached over the run card; now it ends above the card even at its tallest, and every row stays reachable by scrolling. The menu keeps its topmost place above the tool cards. See WORKLOG.</p><p class=\"note\">v3.9.85: A failed 'Open log' now says so on the status line \u2014 Opening the crash log used to fail in silence: the only report was a line in the Command Center, which is hidden by default, so the click looked dead. Now a failure says so on the status line in plain words, naming what went wrong (no log file location, log folder unreachable, bridge error) and the log path, so you can open the file yourself; a success says so there too, like 'Open output folder' already does. A bridge throw is reported the same way, and a timed-out call names the bridge timeout. The run card is not used for this \u2014 it is hidden outside a run. What 'Open log' does, the log paths and the logging health flags are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.84: The run card now says when the Progress check fails \u2014 A run whose host had stopped answering used to leave the run card sitting on its last good line in silence until the 120-second guard fired: a failed Progress answer was simply ignored. Now the card counts the failures and says so in plain words (Progress check failed (n) \u2014 the run may still be going; check the log), and after 10 failures in a row (5 seconds) it stops checking and says the run state is unknown, with the log path, so you can check the log before pressing START again. A good answer clears the count and brings back the last good line. See WORKLOG.</p><p class=\"note\">v3.9.83: Arrange edits now reach every size view \u2014 Arranging in one size tab used to change only that tab: each view held its own copy of the pieces, so a piece dragged in the XL tab was still at its old spot in All sizes, and pressing Use this arrangement from All sizes silently sent the old position. Now all the views share one piece store, so a drag, a turn or a tray move in any view shows in every view that holds that piece, and Use this arrangement sends the edited positions whichever view it is pressed from. Per-size tabs still show only that size's pieces, and per-size saved arrangements still save and restore per size. See WORKLOG.</p><p class=\"note\">v3.9.82: Reset now restores the preview unit and clears the messy paste \u2014 Reset used to leave the preview unit and the messy-list paste in place, so the panel kept showing the old unit (Meter, Inch or Yard) and the old pasted list after a reset to defaults. Now Reset puts the preview unit back to goj, the fresh-load default, in memory, in storage and on screen \u2014 the preview cards, the fabric row and the Media inputs re-render in goj \u2014 and empties the messy-list box like the CSV box. A sweep of every stored setting found no other key Reset missed: all 21 stored settings are cleared, and run history, recent clients and the crash record are still kept. See WORKLOG.</p><p class=\"note\">v3.9.81: Preview BEST and +0.0 now agree \u2014 the +x figure on each layout-preview card is now measured against the suggested (BEST) engine's yards, not the cheapest engine's. A kids list whose suggestion is Nesting for a product reason used to tag the cheaper Classic '+0.0' while Nesting wore BEST. Now the suggested engine reads +0.0 and BEST together, a dearer engine reads +x against the suggestion, and a cheaper engine reads -x, what it saves against the suggestion. A card that is about the same as the suggestion at the shown precision reads +/-0.0, never +0.0 on a card that is not BEST. The suggestion, the yards and the packing are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.80: Host validation \u2014 the host now refuses bad run inputs instead of silently running them: an unknown sleeve (anything that is not Half or Full, like Medium), an unknown engine (like Turbo), a numeric setting that is not a number in range (roll width, sheet length, gap, collar, Short Pant and Trouser lengths), two players sharing a number, and a player with no name. Each refusal names the bad value and the player in plain words. A bulk row still works \u2014 its copies carry no name or number by design and are the same player repeated, not duplicates. A sleeve typed in lowercase (half) still works, a number typed as 60 still works, and an alias size like 3XL still works. See WORKLOG.</p><p class=\"note\">v3.9.79: First-sheet fit fixed \u2014 Canvas, Nesting and Max Fill used to refuse a piece that fits only the reused artboard (the first sheet): the fitsAlone gate tested the roll and the sheet length only, so a 50 by 80 in piece on a 100 in artboard with a 60 in sheet length was refused although it fits sheet 0. The gate now also accepts a piece that fits the first sheet, straight or rotated (design mode still never rotates); a piece that fits neither sheet is still refused with the same words. Max Fill also decides its row height against the sheet the row lands on now, so the tall piece is placed straight on sheet 0 instead of rotated wider than the sheet. Classic strip is unchanged \u2014 its tall-row gate is a follow-up. See WORKLOG.</p><p class=\"note\">v3.9.78: Docs and installer fixed \u2014 Help step 3 used to name parts and text boxes the engine does not recognise (FRONT, BACK, COLLAR, NAME, 00, SPONSOR); it now names exactly what the engine recognises \u2014 the M1_FRONT / M1_BACK / sleeve groups and the JERSEY_NAME, JERSEY_NUMBER, FRONT_NUMBER, BACK_NUMBER and BLOOD_GROUP text frames \u2014 the same names the Auto-detect section already listed. The installer folder is now one name everywhere, M1JerseyEngine (Help and README step 1 said m1-jersey-engine); the installer removes an old m1-jersey-engine folder, verified, so an upgrade never leaves two folders sharing one BundleId. The README no longer says only the Gap feeds the packing: the sheet length caps sheet height and the collar length renders as an accessories sheet. Uninstall now verifies the folder is really gone before printing Removed., and Install now stops with a plain message when the destination clean-out fails instead of overlaying onto a stale tree. See WORKLOG.</p><p class=\"note\">v3.9.77: Bengali miss report fixed \u2014 a missed player whose name uses characters Windows CP1252 cannot represent, for example a Bengali name, used to vanish from the _MISS_REPORT.txt file: the write threw on the first such letter, the file was left partial, and the run did not list it as written while the Production Report still pointed at it. Report lines are now sanitised the same way the run log already is, so each unrepresentable letter becomes a question mark and the player, the number and the reason are still listed. The Production Report now names the miss report only when it was fully written. See WORKLOG.</p><p class=\"note\">v3.9.76: Messy-list names after the size, and size-first lines, now parse \u2014 a name written after the size and number ('7 M RAFI KHAN') used to be demoted to the comment, so the player loaded nameless, and a size-first line ('M 7 RAFI') did not parse at all. Both now load with the name: words left over after the size, number, sleeve and blood are taken are the name when no name was found before the size, and a size-first line parses when the number comes before any name word after the size. A name found before the size still wins, so a comment after it stays a comment, and a line still needs BOTH a size and a number to become a row. A genuinely ambiguous initial-led line ('M RAHIM L Half 1', 'L Full') still fails with the earlier guidance, because the leading letter there may be an initial, not a size. See WORKLOG.</p><p class=\"note\">v3.9.75: Width and length inputs now take your chosen unit \u2014 the Fabric row, the Run Settings Roll width, and the Media Control length fields (Media width, Artboard height, Sheet length, Collar length) now show and accept the current preview unit (\u0997\u099c / Meter / Inch / Yard, the same toggle as the layout preview, remembered on this computer) and convert to inches internally, so typing 1.67 in \u0997\u099c mode stores about 60 in instead of being silently clamped to 24 in. Switching the unit only re-renders the numbers \u2014 the stored inches never change. The gaps stay in inches (0.5 in is 0.01 \u0997\u099c, too coarse to type in \u0997\u099c), and the host still receives inches, so packing and yards are unchanged. The arrange units line now labels the first pair with the actual current unit instead of always saying \u0997\u099c. See WORKLOG.</p><p class=\"note\">v3.9.74: Alias sizes now work everywhere \u2014 a size typed as 3XL, 2XL, 4XL, 3X or 1XL (or in lowercase) is now read as its canonical size (XXXL, XXL, XXXXL, XXXL, XL) wherever a size is looked up: the Size Ratios row, the built-in size table, and the design-mode scale. Before, a 3XL player with an XXXL ratio row missed the row and silently fell back to the built-in numbers, and a design-mode run with a 3XL player refused with Unknown size 3XL. The size tables themselves are unchanged \u2014 only the lookup is normalised \u2014 so a roster that already uses canonical sizes packs and draws exactly as before, with the same yards. A genuinely unknown size is still refused, naming the spelling typed. See WORKLOG.</p><p class=\"note\">v3.9.73: Re-scan no longer ticks parts OFF \u2014 a design read stores its artwork in a template layer (M1_TEMPLATE_HALF / M1_TEMPLATE_FULL) that holds sleeve artwork only, so opening the Active Panel after a Read used to tick Front/Back OFF and a design-mode run skipped both body pieces (the run\u2019s misses list did name the skips). The scan now only ever ticks parts ON: a part the scan finds is turned ON, a part it does not find stays as it is \u2014 shown as \u201cnot in file\u201d \u2014 and a part goes OFF only by your own hand-tick, which a re-scan never overwrites, so a hand-ticked OFF is never resurrected and a found part can still come back ON. The same rule now applies to Reset\u2019s re-apply of the stored scan. The scan\u2019s found-detection itself is unchanged. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.72: Blood-as-name and named placeholders fixed \u2014 a design with number \u201c33\u201d and blood \u201cA+\u201d above it, and no name text, used to read the blood group as the player name, so Draw overwrote the blood frame with the player name and the blood group was lost; the Read now excludes blood-group frames from the name pick the same way it excludes sponsor lines, so that design reads name \u201cnot found\u201d and blood \u201cA+\u201d, and the Draw-side blood rewrite (v3.9.65) now runs on the frame. A named placeholder frame also used to claim its slot whatever its contents said, so a FRONT_NUMBER holding \u201csponsored by ACME\u201d was reported as the number and a BLOOD_GROUP holding \u201cFARHAD\u201d as the blood group; contents now win over the name for every slot \u2014 a number name only claims digits, a blood name only claims a real blood group, a name only refuses a sponsor line \u2014 and anything else reports NOT FOUND in the mapping readout. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.71: Remainder and split naming fixed \u2014 a COPY group of sleeves split across two remainder sheets used to give both sheets the group\u2019s 6 sleeves (12 counted for 6) and the same file name, so the second file overwrote the first; each sheet now carries only its own sleeves and its own number (SLEEVE_HALF_1COPY, SLEEVE_HALF_2COPY), and the totals stay right. A split order\u2019s plan used to count remainder sheets as player sheets, so the second chunk\u2019s sheets were named too high (sheet 8 when only 5 player sheets came before it); the plan now counts player sheets only, so file names, artboard names and SHEET n/N run continuously across chunks. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.70: Arrangement hardening \u2014 the hand arrangement is now checked against the player list and the run it runs on. An arrangement whose roster changed (a renamed player, a changed number or size) is refused instead of applied, and one with no roster check is refused too. Placed pieces are checked against the shorter of the arrangement\u2019s length and the run\u2019s sheet length (the arrange frame is 72 in by default, the run\u2019s sheet length 220 in) \u2014 a 220-in arrangement on a 60-in run refuses as soon as a piece passes 60 in. A strip body pulled from another sheet onto sheet 1 keeps its strip turn, so its design still draws rotated. \u201cUse this arrangement\u201d now checks the pieces are inside the fabric and not overlapping before it stages \u2014 a piece past a shrunk edge is refused with its name, and the box stays open. Reset now clears the hand arrangement, closes the arrange box and clears the picked layout at once. See WORKLOG.</p><p class=\"note\">v3.9.69: Every size table now matches the researched cutting table \u2014 the host fallback, both ratio boxes, the kids preset backs and the Generic Sizes sleeves and trousers. Classic on the 15-player sample no longer strips XL and L (their strips need 62 and 61 in on a 60-in roll), so those groups shelf-pack and Classic costs more fabric; the other engines move too. A user-edited ratio box is untouched \u2014 only the shipped defaults changed. See WORKLOG.</p><p class=\"note\">v3.9.68: A failed legacy Draw no longer destroys the previous good draw \u2014 on an offset-artboard document a multi-sheet legacy draw used to pass preflight, delete the old draw, then throw AOoC (1095724867) on artboards.add, and Export refused with no recovery. The new artboards are now all created BEFORE the cleanup deletes anything: if an artboards.add throws, the artboards created in that attempt are removed again and the previous draw stays intact, so Export still works on it. Packing, yards, sheet counts and the one-sheet path are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.67: Split-run main EPS/AI files no longer overwrite each other \u2014 every chunk wrote the same TEAM_01_.eps / TEAM_01_.ai, so a later chunk overwrote the earlier chunk\u2019s main file while the run reported success. Each chunk\u2019s main file now carries its chunk (TEAM_01_CHUNK_1.eps, _CHUNK_2, _CHUNK_3), for EPS and AI alike; a re-run suffixes on top (_CHUNK_1_2.eps). A non-split run still writes the plain TEAM_01_.eps / TEAM_01_.ai. PDF and accessories are unchanged \u2014 PDF prefixes already bumped per chunk and accessories ride on the last chunk only. Nothing else changed \u2014 no packing, no yards, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.66: Split-run remainder files no longer overwrite each other \u2014 the single-call Run\u2019s split loop dropped the plan\u2019s per-chunk copy offset, so every chunk restarted COPY/MIX numbering at 1 (two chunks both wrote SLEEVE_HALF_1COPY, and the later file overwrote the earlier one while the run reported success). Each chunk now numbers its remainder files from the plan\u2019s offset, so COPY and MIX numbers continue across the whole order. The staged panel path already passed the offset and is unchanged. Nothing else changed \u2014 no packing, no yards, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.65: Blood double-print fixed \u2014 a design carrying its own blood-group frame (for example O+) used to print that group unchanged AND add a fresh roster-blood frame on FRONT and BACK, so the template group printed next to the roster group (twice on BACK when they agreed). The template frame is now the blood placeholder for its piece: it is rewritten in place with the roster player\u2019s blood, and no fresh frame is added for that piece; when the player has no blood group (or blood is off) the template frame is removed, so it never prints. A design with no blood frame still gets the fresh frame, as before. Nothing else changed \u2014 no packing, no yards, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.64: Install steps \u2014 Help now starts with the install steps: unzip into the CEP extensions folder (or Install.bat on Windows), PlayerDebugMode once, name the groups FRONT / BACK / SLEEVE L / SLEEVE R / COLLAR and the text boxes NAME / 00 / SPONSOR, Window > Extensions > M1 Jersey Engine, Read Half / Read Full, CSV Creator or the messy-list paste, fabric width, START. The same 8 steps are in README. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.63: Messy-list paste \u2014 CSV Creator now has a second box for a messy list: paste names, numbers and sizes in any order, one player per line ('RAFI KHAN 7 M', '10, SMITH, XXL', 'Lee #23 L'), and the same import preview shows the parsed rows with the unparsed lines listed, never dropped silently. A line only becomes a row when it carries both a size and a number \u2014 a missing size or number is never defaulted, and a bulk line ('M 20') is not a player line. Sleeve defaults to Half and blood to blank, both editable in the list afterwards. No AI, no network \u2014 the same offline parsers as the CSV import. See WORKLOG.</p><p class=\"note\">v3.9.62: Block arrange \u2014 under the chosen layout card, \u201cArrange it myself\u201d opens the first sheet as draggable blocks \u2014 drag the blocks on the sheet (the rest wait in the tray). Drag with a mouse or a finger, tap a piece to select it, press Rotate or double-tap to turn it; a piece that does not fit nudges to the nearest spot it fits, or snaps back with a plain note. Width \u00d7 Height take the same unit as the preview (\u0997\u099c, metres, inches or yards); Width is the same setting as the fabric row, Length is new (default 72 in). Per-size tabs arrange one size at a time; a size can be saved and restored later. The headline number is the cut usage \u2014 how much of the cut length is used \u2014 with the full-piece waste still shown. \u201cUse this arrangement\u201d sends it with START; a new list, a width change, or a split order runs the auto pack instead. Rotation is off for Classic and in Design mode. Packing and yards are untouched. See WORKLOG.</p><p class=\"note\">v3.9.61: Layout preview \u2014 under the suggestion list, each engine now shows a small picture of its first sheet (pieces as colour rectangles on the dark roll: blue Front, orange Back, green Sleeve, purple Pant/Trouser), with yards, sheets and % used, BEST / +x, and a sheet pager. Tap a card to pick that layout \u2014 the button becomes Use chosen layout \u2014 and START runs the picked engine; a new list clears the pick. Lengths can be shown in \u0997\u099c, metres, inches or yards with the unit toggle, remembered like the other settings. In Design mode the map is labelled layout map, not the design \u2014 the rectangles are piece footprints, never your artwork. An engine whose pack was too large to map shows its numbers with no preview instead of a drawn guess. Packing, yards and the suggestion logic are untouched. See WORKLOG.</p><p class=\"note\">v3.9.60: EPS embed flags \u2014 every EPS save now embeds linked files and all fonts, so the exported EPS is self-contained: no missing links or missing fonts when the file is opened on another machine or sent to a printer. Nothing else changed \u2014 no packing, no yards, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.59: Large Canvas preflight \u2014 before anything is drawn, the run now refuses a jersey file that is an Illustrator Large Canvas document, and refuses a sheet that would be bigger than Illustrator\u2014s 16,383 pt canvas (227.5 in). A large-canvas file is refused with the fix named (copy the design into a new regular document, any size up to 227 in, read the design again, then press START); an oversize sheet names the sheet and the too-big side and tells you to use a narrower Fabric width or a shorter sheet length. A normal file is untouched \u2014 the same run prices the same yards. Nothing else changed \u2014 no packing, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.58: Fabric width + fabric type \u2014 the Fabric row on the main panel (above the suggestion list) is the one number that drives the packing: type your fabric\u2019s usable width \u2014 after the edges/selvage \u2014 and every engine packs to it, on any printer. A 60-in roll is usually about 58 in usable. The fabric picker next to it only fills the width in (polyester interlock/mesh/spandex 58 in, poly-cotton 65/35 58 in faded, cotton 100% 58 in, nylon 58 in, polyester voile 54 in) \u2014 you can always type your own width after, which switches the picker to Custom. Picking cotton warns in plain words that sublimation ink cannot bond to cotton and the print will wash out (use DTG, screen printing or DTF instead); the warning never blocks a run. No printer is detected or named \u2014 only the size you type matters. See WORKLOG.</p><p class=\"note\">v3.9.57: Coordinate system — the host now sets document coordinates at every entry \u2014 Md. 2026-11-25 (research-led): app.coordinateSystem is a global that persists across scripts, and a previous script can leave it in artboard mode (Y-down from the active artboard top-left), which breaks placement math that assumes document coordinates (Y-up). Every entry point now sets DOCUMENTCOORDINATESYSTEM on entry and restores the previous value in a finally, so a run never leaves a changed global behind for the next script. No other change \u2014 no packing, detection, scaling, strip, yard, suggestion, tool-card, Settings, folder-picker, Risk, Simulate or run-card change. See WORKLOG.</p><p class=\"note\">v3.9.56: Duplicate visibility — designs now draw after a run \u2014 Md. 2026-11-25 (research-led): the design is stored in a hidden template layer, and duplicate() needs the source visible and non-locked — a hidden layer made every duplicate copy stay hidden, so the design existed on the sheet but never drew. Before each duplication batch the template layer and its items are now unhidden and unlocked, the duplicates run, and the recorded state is restored in a finally, so a crash mid-run can never leave the template layer visible; the layer and item state is logged at duplicate time, so the RunLog proves what the state was. No other change \u2014 no packing, detection, scaling, strip, yard, suggestion, tool-card, Settings, folder-picker, Risk, Simulate or run-card change. See WORKLOG.</p><p class=\"note\">v3.9.55: Edit Selected Row removed, Clear all added, minimised run card narrower, Reset resets everything \u2014 Md. 2026-11-25: the mid card\u2019s \"Edit Selected Row\" button is gone \u2014 a \"Clear all\" button sits beside CSV Creator instead and empties the player list exactly like the CSV Creator menu\u2019s Clear all; Short Pant, Trouser and Comment now come from the CSV, or from the full list view (turn Classic view off). The Active Panel card note is gone. The minimised floating run card is narrower (300px) so the header stays readable, and un-minimising restores the full width. The header Reset button now resets EVERYTHING to the fresh-load defaults \u2014 theme, language, engine, formats, DPI, Media Control, Size/AO Ratios, the player list, client, folder, save folder, target layer, toggles, designs, role mapping, presets, recipes \u2014 and clears the stored values, so a reload no longer brings the old values back; the run history, recent clients and crash record are kept. Nothing else changed \u2014 no host, packing, detection, scaling, strip, yard, suggestion, tool-card or Settings change. See WORKLOG.</p><p class=\"note\">v3.9.54: Three panel texts removed, Media Control explanation moved to Help \u2014 Md. 2026-11-25: the Active Panel \"Free forever \u2014 no print limit, no licence, no reset.\" line under the tabs and the footer \"Free \u2022 Unlimited\" pill are gone, and the Media Control card no longer shows its long note or the run history (last run / media summary / stored runs) \u2014 that explanation now lives in Help step 3 instead. The card keeps only the input grid, Read from file, Close and the Open output folder button; the per-field source hints (from file / stored) still update, and the run ledger is still stored on this computer. The About modal keeps its own \"Free forever\" copy, and the Settings menu \"Free Forever\" item still opens About. Nothing else changed \u2014 no host, packing, detection, scaling, strip, yard, suggestion, tool-card or Settings change. See WORKLOG.</p><p class=\"note\">v3.9.53: The run card really floats now \u2014 it was called the \"Live floating run card\" but sat in-flow in the middle column, so opening it grew the column and pushed the action row (START) down 239px, and it scrolled away with the page. It is now fixed to the viewport's bottom-right (z-index 70, above the sticky action row, below the modal, the Settings menu and the toast), so it overlays without moving any layout; on phone widths it docks above the sticky action row, so START stays reachable with the card open. Stage, Sheet, Player, last line, warning, log paths, minimise, retry and the Done / Stopped titles are unchanged. Nothing else changed \u2014 no host, packing, detection, scaling, strip, yard, suggestion, tool-card or Settings change. See WORKLOG.</p><p class=\"note\">v3.9.52: Simulate Canvas now prices reuse like DryRun \u2014 the suggestion over-priced Canvas with Reuse my artboard ticked: on the 3-player mixed design roster DryRun said 1.94 yd and the real run said 1.94 yd, but the Simulate Canvas row said 2.81 yd, because Simulate forgot to subtract the reused artboard sheet (it consumes no roll). The Canvas row now subtracts it, exactly like DryRun and the real Pack do, so with reuse ticked it reports 1.94 yd; without reuse it is unchanged (2.82 yd), and the other three rows are unchanged. Nothing else changed \u2014 no packing, detection, scaling, strip, sheet-count or tie-break change. See WORKLOG.</p><p class=\"note\">v3.9.51: The Risks line now follows what you type \u2014 the live 2026-11-24 run showed 'Risk: 1 missing number(s)' still on after the number was set to 10: a typed number only reached the roster when the cell lost focus (change), so while the operator typed, the box already showed 10 and the Risks line still said missing. Typing in a roster cell now commits live (input), so the Risks line clears on the first keystroke; the blur commit is unchanged. The CSV preview Risk and the Load Anyway dialog were checked and already refresh \u2014 the preview re-renders on every Use-checkbox toggle and the dialog recomputes at every START \u2014 so neither changed. Nothing else changed \u2014 no packing, detection, scaling, strip or yard change. See WORKLOG.</p><p class=\"note\">v3.9.50: The folder picker no longer times out while you are still choosing \u2014 the live 2026-11-24 run timed out after 15 seconds even though the Illustrator folder dialog was still open: a folder choice is user-paced, so the 15-second bridge timeout fired first and the folder picked afterwards was silently dropped. Choosing a folder now waits as long as it takes, with a Cancel button that abandons the wait and lets you type a folder name instead; a folder picked after a cancelled wait never overwrites the output folder, and a cancelled or failed pick still leaves the typed-folder fallback working. Nothing else changed \u2014 no packing, detection, scaling, strip or yard change. See WORKLOG.</p><p class=\"note\">v3.9.49: Logging can no longer die on an arrow \u2014 the live logs from 2026-11-23 and 2026-11-24 all ended mid-Export at the first line with a rightwards arrow: the file write failed on the character U+2192, which Windows CP1252 cannot represent, and the logger latched dead for the rest of the run, so no Saved, Export done or Run finished OK line ever landed. Log lines are now sanitised for the file only (the arrow becomes ->, any other unrepresentable character becomes ?), the panel still shows the original line, and a failed write no longer silences later lines \u2014 every log call still tries both files. Nothing else changed \u2014 no packing, detection, scaling, strip or yard change. See WORKLOG.</p><p class=\"note\">v3.9.48: Re-centre name and number after writing \u2014 the snap centres a name/number frame from the placeholder\u2019s bounds, and the frame is now re-centred after the player\u2019s name or number is written, so a longer name than the placeholder no longer drifts off-centre on the back (a shorter one no longer drifts the other way). The blood group still reads the name frame after the write, so it follows the corrected frame. Nothing else changed \u2014 no packing, detection, scaling, strip or yard change. See WORKLOG.</p><p class=\"note\">v3.9.47: Activate before touching \u2014 the host now activates a document before it reads or duplicates from it (the documented doc.activate()), instead of relying on whichever document happens to be active. The content check that used to read the source document\u2019s artboard for fresh sheets now reads each sheet\u2019s own artboard, the legacy Draw duplicate and the export copy activate their source document first, and the one-sheet duplicate helper uses activate() instead of assigning app.activeDocument. The previously active document is restored after each of these steps, and at run end as before, so a run never leaves you staring at a sheet document. Nothing else changed \u2014 no packing, detection, scaling, strip or yard change, and the template read is untouched (it duplicates inside the same document). See WORKLOG.</p><p class=\"note\">v3.9.45: Yard verification \u2014 the yard and sheet-count figures were checked against hand-computed values from the scaled piece dimensions (tolerance \u00b10.005 yd): on one 6-player roster shape, all-M / mixed M/XL/XXL / all-XXL cost Classic 4.37 / 5.63 / 6.32 yd, Nesting 4.99 / 5.75 / 6.33 yd, Canvas 4.95 / 5.67 / 6.28 yd and Max Fill 5.42 / 6.11 / 6.28 yd \u2014 an XXL roster takes more cloth than an M roster on every engine, and the mixed roster sits between. The suggestion follows the scaled yards and changes with the mix (Classic for all-M and mixed, MAX FILL for all-XXL). No yard gap was found \u2014 every engine, DryRun, Simulate and Pack already compute yards from the scaled pieces \u2014 so no packing, detection, scale or strip behaviour changed in this version. See WORKLOG.</p><p class=\"note\">v3.9.44: Classic-strip adaptation \u2014 the Classic strip now adapts to the scaled pieces per size group: a size group whose 2-across strip fits the roll strips as before, and the groups whose strips do not fit share one shelf pack \u2014 one oversize group no longer drags the fitting groups off the strip. The M1-corner text snap now applies on strip placements too, so a name/number nested in another piece lands exactly where the same text lands as a top-level frame. Nothing else changed \u2014 no preset values, no detection or scale rule, no yard proof in this version (yard verification is the step after this). See WORKLOG.</p><p class=\"note\">v3.9.43: Per-player design scaling \u2014 each player's design now scales from the master size (v3.9.42 auto-detection, or your override) to that player's roster size \u2014 per-axis, so every body lands exactly on its size row. The name, number and blood scale with the design, as Md. asked. A design with no master size still runs 1:1, as before, and says so in the warnings. Classic-strip adaptation is the next version (v3.9.44); Classic runs complete on scaled pieces but the strip itself is unchanged. Nothing else changed \u2014 no preset values, no detection behaviour, no yard proof in this version. See WORKLOG.</p><p class=\"note\">v3.9.42: Master-size detection is fully automatic \u2014 every Read measures the selected design and catches its size from the size table on its own \u2014 the Farhad design reads as XL (measured 22.0 x 31.0 in, 0.20 in from the XL row). The detected size just appears in the design line; the run proceeds either way, and nothing is scaled in this version. A quiet override select sits in the same line for a wrong guess only \u2014 it never gates a run. A design that fits no row closely says so plainly instead of silently picking a wrong size. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.41: Rectangle-mode sheets are now readable at fit-zoom \u2014 the panel outline is 2pt (was a 0.5pt hairline) and the piece labels are 16pt (were 9pt), blood 14pt (was 11pt); the label moved down so the bigger text keeps the same visible top and cannot overlap the blood. The 2026-11-24 live test proved the sheets were never empty \u2014 every EPS holds its 4 panels \u2014 they were just invisible at 24% zoom. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.40: A text frame is never a part \u2014 the mapping, the scan and Manual Layer Mapping now refuse a text frame as a piece (a frame named \\\"M1_FRONT\\\" used to list as FRONT and push the real piece into duplicates, and mapping one renamed it into a part the run could never use, because the read never treats a text frame as artwork). A text frame inside a real Front/Back piece is still read as its number/name/blood text. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.39: List-reading details from the JerseyAutomator \u2014 a header row starting with \\\"Player\\\" or \\\"Name\\\" is now skipped (it used to error as \\\"no size found\\\"), a blood group written with a space (\\\"A +\\\", \\\"B -\\\") is now read in space and bulk lines, the sleeve spellings \\\"hh\\\", \\\"hs\\\", \\\"fh\\\", \\\"fs\\\", \\\"halfhand\\\", \\\"fullhand\\\", \\\"halfsleeve\\\" and \\\"fullsleeve\\\" are now read, the size spellings \\\"1XL\\\", \\\"1X\\\", \\\"2X\\\", \\\"3X\\\", \\\"4X\\\" and \\\"5X\\\" are now read as XL, XXL, XXXL, XXXXL and 5XL, and a tab/comma line whose second cell packs several values (\\\"SHAKIL, XL Half 1\\\") now parses. A manual size like \\\"58x78\\\" is still not read \u2014 it needs a sizing decision first. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.38: Folder names are now Windows-safe \u2014 modelled on the JerseyAutomator\u2019s sanitizeFileName: the Folder text is cleaned before it becomes the client folder name (and the PDF export prefix) \u2014 control characters are stripped, a name longer than 120 characters is capped, and a Windows-reserved name (CON, PRN, AUX, NUL, COM1, LPT1) gets a _ prefix, so it is never written raw. Ordinary names are unchanged \u2014 TEAM still exports to TEAM_01_15. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.37: Bengali names survive the bridge \u2014 modelled on the JerseyAutomator\u2019s toScript: every panel-to-host call now sends its JSON with every non-ASCII character escaped as \\uXXXX, so Bengali player and team names cross the evalScript bridge as pure ASCII and the host reads them back exactly as typed. ASCII traffic is unchanged \u2014 no escape is ever sent for an ASCII character. No packing, yards, sheet counts or file names changed. See WORKLOG.</p><p class=\"note\">v3.9.36: Retry failed chunks + saved run log \u2014 modelled on the JerseyAutomator\u2019s retry-failed button and its saved log file: when a split order stops at one chunk, the run card now offers \u201cRetry failed chunks\u201d, which re-runs only the failed chunks \u2014 chunks already exported are never re-run and their files stand. A fully successful run offers no retry, and an unsplit failure offers none either (there is no clean part to skip). The run log is now also saved next to the outputs at the end of every run (success, failure or cancel between stages), under the same per-run file name as the Desktop log \u2014 one file per exported chunk in a split order \u2014 so the output folder carries its own record. The Desktop log files are unchanged and still the crash record. No packing, yards, sheet counts or file names changed. See WORKLOG.</p><p class=\"note\">v3.9.35: Run finish cleanup \u2014 every generate run (Draw, Export, and the single-call Run) now ends with one finish step, modelled on the JerseyAutomator\u2019s finishRun: Illustrator alerts are suppressed while the run works (and the previous setting is restored when it ends), the source document is made active again, and any fresh sheet document the failed run itself created is closed. Sheets from an earlier good draw are never touched, and a refused Export still leaves the drawn sheets open for hand-export. M1 creates no temp files, so there is no temp-copy fallback to add \u2014 the design is copied in memory, never as a file. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.34: Generate-loop preflight \u2014 before a run touches the document, the engine now checks the four things the JerseyAutomator checks before every run: the output folder is created (and the run refuses with a clear error if it cannot be created), the source document\u2019s saved state, the design\u2019s fonts, and the embedded raster images. The folder check is the one that matters: the export already created the folder but never checked it worked, so a bad Save Folder failed mid-Export instead of before Draw. The saved check is a warning only, not a refusal \u2014 M1 copies the design in memory and never needs the source file\u2019s path, so an unsaved document cannot break the run. A missing font warns only and never blocks a run; the raster count is an info line in the RunLog. No packing, yards, sheet counts or file names changed. See WORKLOG.</p><p class=\"note\">v3.9.33: Classic estimate \u2014 test 2 showed Classic at 15.3 yd where v3.9.24 suggested 11.4 yd, and that is NOT a miscalculation: the Size Ratios table on the machine now has back heights equal to front heights, so the 90-degree strip no longer fits the 60-in roll and the whole Classic pack runs on the shelf packer instead. The suggestion line now says so next to the Classic figure, naming the rows (size, front and back heights, strip needed, roll), and the RunLog logs the same line ONCE per run instead of once per pack call. No packing or yard arithmetic changed \u2014 the 15.3-yd figure is the honest shelf-pack price under the current table. Screenshot the Size Ratios box before deciding: restore the shipped defaults and Classic is back near 11.4 yd, or keep the back=front rows and accept 15.3 yd as correct. See WORKLOG.</p><p class=\"note\">v3.9.32: Logging fix \u2014 one failed log write used to silence logging for the whole Illustrator session, so a run that hit a write failure mid-Export left no 'Export done' line and the next run left no log file at all. The logger now resets at the start of every run, so a dead logger in one run can never silence the next, and the run card reports the main log and the per-run log separately: 'use the per-run file' only appears once the per-run file has actually received lines after the main file failed, and when neither file is receiving lines the card says so plainly instead. What tripped the first live failure is still unproved \u2014 the live test is the arbiter. See WORKLOG.</p><p class=\"note\">v3.9.31: Export verification fix \u2014 Draw now records the artboard name it actually read back (not the name it asked for), so a rename that did not take no longer guarantees a name mismatch at Export; and Export now reads each sheet's artboard with that sheet's document active (restoring the previous document afterwards), so the check compares against the sheet's own artboard instead of the source document's \u2014 test 2 showed both sheets re-reading the source rect [0, 0, 4536, -4536]. The RunLog now names, per sheet, the document actually read with the artboard name and rect it returned. A name or rect that differs is still a warning only, never a refusal. Packing, yards, rotation, design copy/edit, accessories, logging and the Classic estimate are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.30: Accessories empty-file fix \u2014 cuff/neck/rib quantities with no collar length no longer create an accessories sheet: the only fabric an accessories sheet ever draws is the collar solid, and with no collar length there is none, so the run now reports the quantities as counts only (\u201cquantities only \u2014 no fabric sheet\u201d) in the run message and the Production Report, with no ACCESSORIES_1 file. A collar length still draws its solid block, and the saved file\u2019s size matches it. Export also checks every sheet before saving it: a sheet whose drawn content covers less than 1% of its artboard is refused by name with its bounds instead of being exported as a label-only file, and the RunLog logs the content bounds vs artboard for every sheet. Packing, yards, rotation, design copy/edit, export verification, logging and the Classic estimate are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.29: Design copy/edit fix \u2014 the one-sheet path now makes the source document active before duplicating template artwork into a fresh sheet document (and retries once with the source active if the duplicate throws), so a live run can prove the cross-document duplicate from the RunLog, which names the active source document and the fresh destination document for every player; a duplicate that still fails names the item, both documents and the active document instead of the generic \u201cCould not duplicate the design\u201d message. A text frame named JERSEY_NAME whose contents are a sponsor line (e.g. \u201cSPONSORED BY \u2026\u201d) is never the player-name placeholder any more \u2014 content wins over name for sponsor text \u2014 while a JERSEY_NAME frame with a real name still is. Packing, yards, rotation, export, Draw routing, Add Player fields and L16/L19 are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.28: Resizable window \u2014 the panel was fixed size and would not get bigger. The manifest had no MaxSize (Adobe\u2019s CEP cookbook: a panel is resizable only when MaxSize and MinSize differ), and the card itself was capped at 800 px wide. The current size (820x640) is now the minimum size, the maximum is 1600x1200, and the card fills a wider window and grows taller with it \u2014 the roster table gets wider and taller instead of scrolling. Drag the panel edge or corner to grow it; dragging it back down stops at 820x640. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.27: Add Player parity \u2014 the front-menu list and Add player now match CSV Creator: Classic view shows Name, Number, Size, Sleeve and Blood (Number and Blood were hidden before, so a hand-added player could not show its number or blood group), and Edit Selected Row already exposes every field — Name, Number, Size, Sleeve, Blood, Short Pant, Trouser, Comment — so a hand-added player behaves exactly like a CSV-added one in the stats, the List Summary and the export payload. A hand-added player with no number is flagged the same way a CSV row with no number is (1 missing number in Risks). Short Pant, Trouser and Comment stay out of the Classic list only because the panel is ~344 px wide; turn Classic view off to see all 10 columns with a horizontal scroll. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.26: AOoC Draw fix \u2014 every run now builds its sheets in fresh documents, like Classic already did: the in-document artboards.add path is retired. On the live test 2026-11-23 the Nesting, Canvas and Max Fill draws all threw Illustrator error 1095724867 (\u2018AOoC\u2019) on a sheet rect the host believed was inside the canvas \u2014 Illustrator\u2019s 16,383 pt canvas is centred on the artboard, not on (0,0), and Md.\u2019s artboard sits at [0, 0, 4536, -4536], so the sheet landed 2,268 pt past the true canvas edge. Fresh documents put each sheet\u2019s artboard near the origin, so they never hit that edge. Packing, yards, sheet layout, file naming, rotation and the v3.9.25 Export path are unchanged. The legacy in-document draw survives only as the split fallback when fresh documents are unavailable. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.25: Export-loop fix \u2014 a one-sheet run no longer refuses Export with \u201cThe sheets changed since Draw\u201d on untouched fresh documents (live test 2026-11-23: 6/6 Classic runs failed that way, in the same second as Draw done, and re-START looped forever). Export now saves each drawn sheet document with saveAs, like JerseyAutomator does, instead of re-verifying the artboard name and rect Draw recorded; a name or rect that differs from the record is only a warning in the log now. A closed sheet document still refuses with \u201cnot drawn yet\u201d. Packing, yards, sheet layout, file names and the legacy multi-artboard check are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.24: Trailing-comma fix \u2014 a bulk line ending in a comma is now accepted instead of erroring (\u2018M 20 pcs,\u2019 now parses as bulk M x20 Half, like the trailing-space form; same for a trailing comma after blood or a two-word sleeve). Genuine errors still error, and every other bulk shape is unchanged. See WORKLOG.</p><p class=\"note\">v3.9.23: Buried-number fix \u2014 a number that is not right next to the size or sleeve is now recovered from the comment words instead of being lost into the comment (\u2018SHAKIL XL Half A+ urgent 1\u2019 now gets number 1 with comment \u2018urgent\u2019; same for a trailing number after comment words). Blood parsing, adjacent numbers and the Risk warning for a genuinely missing number are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.22: Chest-logo rotation fix \u2014 a child nested inside a strip-rotated body (e.g. the chest logo inside the front) now rotates WITH the group about the parent piece\u2019s centre, so it keeps its relative position and lands on the same spot of the piece it sits on in the source design. Front 90\u00b0, back 270\u00b0, any nested child. Yards, sheets and all other engines are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.21: Classic 90-degree strip \u2014 Classic bodies are now packed the original\u2019s way: rotated 90\u00b0, two across, backs on the left and fronts on the right, one size group per sheet (01_2XL, 02_XL, 03_L, 04_M), sleeves still in the remainder files. Yards on the 16-player Category-D roster (M 6, L 5, XL 4, XXL 1, all Half, 63.3-in roll) at 220 in: Classic 12.20 yd / 10 sheets (was 14.06 / 8), Nesting 13.14 / 3, Canvas 12.61 / 3, Max Fill 12.92 / 3. On a roll too narrow for the strip the whole Classic pack falls back to the shelf packer. In design mode the bodies are drawn rotated too. See WORKLOG.</p><p class=\"note\">v3.9.20: Suggestion line shows all four engines \u2014 the suggested engine first, then the other three, each with its real simulated yard, in the original\u2019s one-line format (the per-engine table and the bulb line are gone; the \u201cUse suggested engine\u201d button stays). The recommendation is list-dependent: with Kids Nesting on, the suggestion is Nesting, labelled \u201cDEFAULT NESTING\u201d \u2014 the original\u2019s kids list suggests that while every adult list suggests MAX FILL. Yards on the 16-player Category-D roster (M 6, L 5, XL 4, XXL 1, all Half, 63.3-in roll) at 220 in are unchanged: Classic 14.06 yd / 8 sheets, Nesting 13.14 / 3, Canvas 12.61 / 3, Max Fill 12.92 / 3. See WORKLOG.</p><p class=\"note\">v3.9.19: Remainder files + row/column-end filler \u2014 Classic\u2019s leftover sleeves now go to separate remainder files the original\u2019s way \u2014 SLEEVE_HALF_*COPY sheets (6 sleeves each, 3 across \u00d7 2 rows) plus a SLEEVE_MIX_REMAINDER_01 file for the final pair \u2014 placed at native 300 dpi (half 17.7 \u00d7 8.6 in, full 17.7 \u00d7 25.47 in), not table size. A leftover packing gap of 5 in or more is now filled with a solid black rectangle, sized to the gap with a 0.1-in inset, on every engine\u2019s player sheets; smaller gaps are left alone, and remainder and accessories sheets carry no filler. The run message, Production Report and Run JSON name the remainder sheets and sleeve count. Yards on the 16-player Category-D roster (M 6, L 5, XL 4, XXL 1, all Half, 63.3-in roll) at 220 in: Classic 14.06 yd / 8 sheets (2 body + 6 remainder, was 15.71 / 3); Nesting, Canvas and Max Fill unchanged. Small runs cost a little more (1 player 1.02 yd, was 0.78) because a MIX sheet costs a fixed 17.69 in for one pair. Two latent bugs found by the new tests are fixed: re-draw/Undo now also clears stale SLEEVE_* artboards, and a split plan no longer throws when a chunk candidate holds only disabled rows. See WORKLOG.</p><p class=\"note\">v3.9.18: Sheet length + original file names \u2014 Media Control now has a Sheet length (in) field, default 220 in like the original\u2019s Canvas cap: sheets grow as tall as the list needs, up to that cap, and each sheet is only as tall as its packed content (the original\u2019s 03_L_M sheet is 212.64 in, not 220). Sheet files are now named the original\u2019s way \u2014 size-grouped for Nesting and Classic (01_2XL, 02_XL, 03_L_M), mode-named for Canvas and Max Fill (01_CANVAS, 01_MAX) \u2014 instead of TEAM-sheet-1; accessories stay ACCESSORIES_1 and the single EPS/AI file per run keeps its plain name. A run that no longer fits the canvas still builds one sheet at a time, exactly as before.</p><p class=\"note\">v3.9.17: Nesting yard fix \u2014 the Nesting engine now packs bottom-left (bodies first, sleeves tucked into the gaps between them), so it uses far less fabric: on a 16-player list (M 6, L 5, XL 4, XXL 1, 63.3-in roll) it measures 13.2 yd instead of 18.3 yd. Classic, Canvas and Max Fill are unchanged, and the yard estimate now shows the new Nesting number.</p><p class=\"note\">v3.9.16: One-sheet-at-a-time export \u2014 an order whose sheets cannot fit on Illustrator\u2019s canvas is now built one sheet at a time in fresh documents and exported one at a time, instead of refusing or splitting (each sheet file is a standalone document, so EPS/AI come out one file per sheet, not one per run). The source document is never drawn on, the run card shows \u201cSheet 3 of 8\u201d as it goes, and the log says the run was one-sheet-at-a-time and why. A run that already fits is unchanged \u2014 it still draws in the source document \u2014 and auto-split stays as the fallback when the fresh-document export fails. \u201cReuse my artboard as first sheet\u201d is ignored in one-sheet mode (the first sheet is a fresh roll sheet, never drawn over your artboard). Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.15: Auto-split into multiple runs \u2014 an order whose sheets cannot fit on Illustrator\u2019s canvas is now split into chunks that each fit, and the chunks run one after another into the one order folder (sheet files numbered continuously across chunks, one Production Report and one miss report for the whole order, accessories exported once on the last chunk). The run card shows \u201cChunk 2 of 3\u201d as it goes, and the log says the order was split and why. A run that already fits is unchanged, and a chunk that still cannot fit refuses with the same clear message instead of running part of the order. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.14: New built-in preset \u201cGeneric Sizes\u201d (Category C, Sizes) \u2014 the online-found sizes as a NEW sixth preset, full chart, all 24 sizes (kids 1Y\u201314Y, adults XS\u20136XL), built from online generic/standard charts, not copied from M1. M1\u2019s sizes stay as-is \u2014 they are from the original extension \u2014 and the five existing presets are byte-identical. Body/Half/Full per size come from the online charts (adults Gildan 5000/64000 grade; kids 8Y\u201314Y consensus; kids 1Y\u20137Y from the toddler/youth charts); Full H is a stated derivation, Half H \u00d7 2.75, because most online long-sleeve lengths are the centre-back-to-wrist measure, not the shoulder-seam-to-cuff sleeve-piece height the host draws. Half W / Full W use M1\u2019s existing bodyW \u00d7 0.5 fallback, Back is Body, Pant/TR come from pantTrFor \u2014 no new derivation rule was invented. The generic cut runs about 1.5 in wider than the Asian preset on purpose, and its kids lengths run shorter (12Y 23 vs 25, 14Y 24.5 vs 27). No variant delta applies and no variant offset changed. See WORKLOG.</p><p class=\"note\">v3.9.13: AO Ratios box defaults corrected against the original (Category C, Sizes): the AO Ratios box now shows the original\u2019s full 24-row preset in compact form \u2014 kids 1Y\u201314Y and adults XS\u20136XL, Body/Half/Full from the corrected preset values \u2014 plus the original\u2019s TR line (TR-M:42 \u2026 TR-6XL:48), instead of the old graded kids-only set that matched the original on no row. The TR line is display-only: the parser accepts it without erroring and it adds no size row, and the TR H values themselves already live in the built-in charts since v3.9.9; a malformed TR line still errors. The Size Ratios box defaults are unchanged \u2014 they still carry the stale 5Y 4.11 row the warning flags. No variant offset changed \u2014 With Cuff, Without Allowance and Raglan are unverified and sit on the same base. Pant/TR widths, size names and the 24-size table are unchanged. The host\u2019s M1_SIZES_IN fallback table is untouched. See WORKLOG.</p><p class=\"note\">v3.9.12: XS row corrected against the original (Category C, Sizes): the built-in size charts now carry the original\u2019s XS row verbatim \u2014 Body 18.2x27.5, Half 16.7x9.6, Full 16.7x23.4 \u2014 instead of the old [18,27] row with the capped derivation (Half [9,10], Full [9,20]). XS now carries the original\u2019s sleeve lengths and sleeve width as 3rd/4th/6th values like S-6XL (null 5th \u2014 no TR H value, so TR H stays 30); the old capped derivation (Half H 10, Full H 20, Half W 9.0) is gone for every adult row. Pant W is 16.4 on the new Body W; Back is Body [18.2,27.5]. No variant offset changed \u2014 With Cuff still +0.5/+1, Without Allowance still -0.5 and Raglan still +1/+2 on the new base. Pant/TR widths, kids rows, other adults, size names and the 24-size table are unchanged. The host\u2019s M1_SIZES_IN fallback table is untouched \u2014 the panel always sends the preset-derived ratios, so the charts are the fix, and the fallback is a separate decision for Md. See WORKLOG.</p><p class=\"note\">v3.9.11: Kids 8Y-14Y rows corrected against the original (Category C, Sizes): the built-in size charts now carry the original\u2019s 8Y-14Y rows verbatim \u2014 8Y 13.5x21, Half 11.4x6.2, Full 12.4x19.4; 9Y 14x22, 12.8x7.4, 12.8x18; 10Y 14.5x23, 13.3x7.7, 13.3x18.7; 11Y 15x24, 13.7x7.9, 13.7x19.3; 12Y 15.5x25, 13.2x8.2, 12.2x20; 13Y 16x26, 14.7x8.5, 14.7x22.6; 14Y 17x27, 13.6x9, 15.6x21.9 \u2014 quirks included, not smoothed. Full W is not Half W for 8Y, 12Y and 14Y, so the kids rows now carry Full W as an 8th value (the v3.9.10 adult pattern); 1Y-7Y keep 7 elements and their Full W still falls back to the sleeveW. Back is Body for 8Y-14Y (Back H 21 to 27, Back W = Body W), fixing the column-shift error v3.9.6 fixed for 1Y-7Y. No variant offset changed \u2014 With Cuff still +0.5/+1, Without Allowance still -0.5 and Raglan still +1/+2 on the new base. Pant and TR are unchanged; XS, 1Y-7Y, adults, size names and the 24-size table are unchanged. The stale 1Y example (1Y:10,14.9,4.2,5.3,9,12.9) is the original\u2019s own Help, not M1\u2019s \u2014 M1\u2019s 1Y examples already carry the table values. See WORKLOG.</p><p class=\"note\">v3.9.10: Adults Half W / Full W corrected against the original (Category C, Sizes): the built-in size charts now carry the original\u2019s adult Half W / Full W for S-6XL \u2014 S 17.6, M 18.5, L 19.4, XL 20.3, XXL 21.2, XXXL 22.2, XXXXL 23.1, 5XL 24, 6XL 24.9 \u2014 instead of bodyW x 0.5 (M 10.1). Half W = Full W on every adult row, as in the original. The values are stored verbatim, not bodyW - 2 (M 18.5, not 18.2), as a 6th value in the adult base rows; S carries null as its 5th value (it has a sleeve W but no TR H value), XS has no 6th value and keeps the derived 9.0, and kids 1Y-7Y already match. The host uses the table value directly as the full sleeve-piece width, so the value feeds rectangle-mode layout and the yard estimate; a real XL sleeve piece in Md\u2019s Farhad file is 17.7 in wide. No variant offset changed \u2014 With Cuff touches no W, Without Allowance still -0.5 and Raglan still +1 on the new base. Body, Back, Half H / Full H, Pant and TR are unchanged. XS, kids, size names and the 24-size table are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.9: Adults TR H corrected against the original (Category C, Sizes): the built-in size charts now carry the original\u2019s adult TR H for M-6XL \u2014 M 42, L 43, XL 44, XXL 45, XXXL 45, XXXXL 46, 5XL 47, 6XL 48 \u2014 instead of the flat 30. S has no original TR H value and stays at 30, like XS. The TR H rides as a 5th value in the adult base rows and is read only in the adult branch, so kids keep TR H 14 and a user-typed 3-segment row still expands with TR H 30. No variant chart touches TR, so all five charts carry the new TR H; Body, Back, Half W / Full W, Half H / Full H, Pant and TR W are unchanged. XS, kids, size names and the 24-size table are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.8: Adults sleeve lengths corrected against the original (Category C, Sizes): the built-in size charts now carry the original\u2019s adult sleeve lengths for S-6XL \u2014 Half H S 10.2, M 10.7, L 11.2, XL 11.8, XXL 12.3, XXXL 12.8, XXXXL 13.3, 5XL 13.9, 6XL 14.4, and Full H S 24.7, M 26, L 27.3, XL 28.6, XXL 29.9, XXXL 31.1, XXXXL 32.4, 5XL 33.7, 6XL 35. The Half H cap of 10 is gone for adults, and Full H is the original\u2019s independent value \u2014 not 2 x Half. The With Cuff allowance (+0.5/+1) and the Raglan offsets (+1/+2, +1.5/+3) are unchanged and now sit on the new base; Body, Back, Half W / Full W, Pant/TR and TR H 30 are unchanged. XS keeps the old capped derivation (Half H 10, Full H 20 \u2014 the original\u2019s XS sleeve is unknown), kids keep their v3.9.6 values, size names and the 24-size table are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.7: Adults Body W/H corrected against the original (Category C, Sizes): the built-in size charts now carry the original\u2019s adult Body W/H for S-6XL (S 19.2 x 28.5, M 20.2 x 29.5, L 21.2 x 30.5, XL 22.2 x 31, XXL 23.2 x 31.5, XXXL 24.2 x 33, XXXXL 25.2 x 34, 5XL 26.2 x 35, 6XL 27.2 x 36) \u2014 Body W is +0.2 on every row and Body H now grows 28.5 \u2192 36 where M1 was flat 28-32. Back follows Body exactly, as before. Values computed from Body W at chart-build time move with it: Half W / Full W are +0.1 (still bodyW x 0.5 \u2014 the convention itself is v3.9.10\u2019s check-first item, not this version), Pant W +0.18 (still bodyW x 0.9) and TR W +0.2 (still bodyW). Half H stays capped at 10 and Full H at 20 \u2014 the sleeve lengths are v3.9.8, not this version \u2014 and Pant H 12 / TR H 30 are unchanged. XS, kids, size names and the 24-size table are unchanged. See WORKLOG.</p><p class=\"note\">v3.9.6: Kids preset values corrected against the original (Category C, Sizes): the built-in size charts no longer derive Full sleeve length as 2 x Half for kids 1Y-7Y — they now carry the original\u2019s independent Full H (1Y 12.9, 2Y 13.5, 3Y 14.2, 4Y 14.8, 5Y 15.4, 6Y 16.1, 7Y 16.7); the 5Y outlier row is fixed (Half 11 x 6.4, Full 11 x 15.4, Body 12 x 18); and kids Back H is now the Body H (1Y 14, 2Y 15, 3Y 16, 4Y 17, 5Y 18, 6Y 19, 7Y 20), like the adults — the old Back H was the original\u2019s Full H row-for-row, a sleeve length in a body column. Full W, Pant/TR widths, the With Cuff allowance, XS and 8Y-14Y are unchanged, and the Size Ratios box defaults are unchanged (the 5Y sleeve 4.11 there is still flagged under the box). All preset values are still estimates — check them against your cutting table before you cut. See WORKLOG.</p><p class=\"note\">v3.9.5: The two template layers M1_TEMPLATE_HALF / M1_TEMPLATE_FULL now have their own note in the \"Auto-detect names\" guide above \u2014 they are written by the engine itself when a design is read, not names you type on your own parts: that name is not a part role, and reading a design for that slot deletes a layer of exactly that name first. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.4: Help now lists every name the engine auto-detects \u2014 the 12 M1_* part names, the 9 also-recognised original names (JERSEY_FRONT/BACK, SLEEVE_L/R_H/F, COLLAR_COLOR_SOURCE, RIB_MASTER, ROUND_NECK_MASTER) and the 5 text placeholders (JERSEY_NAME, JERSEY_NUMBER, FRONT_NUMBER, BACK_NUMBER, BLOOD_GROUP) \u2014 in the \"Auto-detect names\" guide above, so you can see what to name things without guessing. The list is checked against the code by the tests, so if the engine learns a new name the guide must gain it too. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.3: the last two original layer names are recognised now \u2014 RIB_MASTER reads as the sleeve rib and ROUND_NECK_MASTER as the neck rib, everywhere a name is read as a role (the scan rib quantities, GetMapping, MapRole\u2019s duplicate check, ReadDesign). RIB_MASTER is the small red rib bar at the bottom of the left sleeve in the recordings; ROUND_NECK_MASTER is the template\u2019s round-neck collar piece. Read-only, never renamed; \"rib master\" and \"round-neck-master\" match too. Both are the closest M1 role from the evidence \u2014 if the mapping is wrong for a file, say so and it is one line to change. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.2: a text frame named as a placeholder is detected now \u2014 FRONT_NUMBER, BACK_NUMBER, JERSEY_NUMBER, JERSEY_NAME or BLOOD_GROUP counts as that placeholder even when its content is not digits (a named frame with non-digit content was never detected before \u2014 the Farhad file's JERSEY_NAME \"SUJON MIA\" is now recognised as the name placeholder). Read-only, never renamed; \"front number\" and \"Front_Number\" match too. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p></p><p class=\"note\">v3.9.1: every section of the code is marked now \u2014 each file carries a section map at the top and a marker comment at the start and end of every section, so a fix can stay inside its own section. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.9.0: the original\u2019s JERSEY_* layer names are recognised now \u2014 JERSEY_FRONT, JERSEY_BACK, SLEEVE_L_H, SLEEVE_R_H, SLEEVE_L_F, SLEEVE_R_F and COLLAR_COLOR_SOURCE read as Front, Back, Sleeve L/R Half, Sleeve L/R Full and Colour source in the scan, the mapping list, the duplicate check and the design read, so a Farhad file maps without renaming anything; your layer names are never changed, and mapping still renames only when you click a role button, only to the M1_* name. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.110: a preview row can be disabled now \u2014 the CSV Creator preview has a Use checkbox per row: uncheck a row and it stays visible, greyed, but is excluded from the List Summary, the loaded roster and every risk count, so its risks never trigger the Load Anyway dialog; check it again and it loads and counts like any other row. Only the first 20 shown rows can be disabled; rows past 20 load enabled, as before. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.105: A stray quote in the middle of an unquoted field no longer swallows the rest of the line \u2014 `SHAKIL\"X, XL, Half, 1` used to become one field and fail as \"no size found\" even though XL is right there; the quote is now kept as part of the name and the line parses as SHAKIL\"X, size XL, number 1. A quote at the start of a field still opens a quoted field (so a comma inside quotes still works), and a doubled quote inside a quoted field is still one literal quote. A line that still fails now reports the right reason too \u2014 a size token with a trailing comma is recognised, so it says the size is there instead of \"no size found\". Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.104: A doubled quote inside a quoted CSV field now survives as one quote \u2014 the standard CSV escape, so a name like SHEIKH \"SUMON\" downloaded as \"SHEIKH \"\"SUMON\"\"\" re-imports as SHEIKH \"SUMON\" instead of SHEIKH SUMON; the panel\u2019s own downloaded file now round-trips. A quote that is not doubled still just opens or closes a field, exactly as before. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.103: A name starting with a bare size word no longer fails with misleading guidance \u2014 \"M RAHIM L Half 1\" used to error \"put the number before the size\", which does not even fix the line, because the leading M is read as the size and there is no name before it. The error now names the real cause and shows a rewrite that parses (\"M. RAHIM L Half 1\", or the comma form). A genuine size-first line (\"L Full\") keeps the old guidance. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.102: A saved parser rule can now be deleted on its own - the Parser rules list has a Delete button per rule, and deleting one names the rule in the status line and the run log. Before, the only action was Forget all rules, so removing one bad saved format meant forgetting every saved format. Deleting a rule that was never saved changes nothing and says so. Nothing else changed - no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.96: Classic view, the engine pick and Step-by-step now survive a reload \u2014 they used to reset every time the panel reopened (Classic view back ON, Classic engine selected, Step-by-step OFF) because the choices lived only in memory; the three are now stored on this computer like the theme, formats and DPI, and restored on load, with a stored value that is not a real choice (a wrong type, or an engine name that does not exist) falling back to the default instead of breaking the panel. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.95: Mapping a path inside a Clip Group no longer leaves a phantom role behind \u2014 the selected path kept its M1_BIND: tag after the outer group was mapped, so GetMapping listed a second role for a path inside the mapped piece (e.g. a FRONT tag on a chest logo inside the BACK piece) and a real FRONT could not be mapped until Replace cleared it. When the selection climbs to its clipped parent, the stale tags on the climbed-from items are now stripped (the shop's own note text is kept) and the mapping warns naming each one; a part nested elsewhere inside the group keeps its own tag. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p><p class=\"note\">v3.8.94: Export of a run that was never drawn now says so plainly \u2014 the old guard compared artboardIndex with < 0, but the pack never set it, so a never-drawn run carried undefined and slipped past the guard; on v3.8.71 that reported ok and Exported PNG x10 with the files exported at artboardRange NaN, and since v3.8.82 it refused with the wrong message, the sheets-changed one. Every sheet is now born with artboardIndex -1 at pack time and the guard refuses anything that is not a drawn index, so a never-drawn run refuses with Sheets were packed but not drawn yet \u2014 press START again, before the sheets-changed check; a run whose artboard was deleted after Draw still refuses with the sheets-changed message. Nothing else changed \u2014 no behaviour, no numbers, no sizes. See WORKLOG.</p>", []);
  }

  function tutorialsHtml() {
    return "<p><b>Tutorials — first run in four steps</b><br>1. Load a roster — paste or import a CSV (Name-Number-Size-F/H-Blood) or type players into the list.<br>2. Pick an engine — Nesting is the default; Canvas and Max Fill are its two modes, Classic lays bodies in a 90-degree strip, Lite E. copies the real design.<br>3. Press START — the panel packs the sheets and draws them in Illustrator.<br>4. Check the run — the run log and the sheet count say what was placed, and the suggestion line names the engine that uses the least fabric.</p><p>The full how-to is in Help. Nothing here phones home — every step runs on your computer.</p>";
  }
  /* v3.10.111 (DC-P3-22, deep check): Tutorials opened Help under another name — it has its own steps now. */
  function openTutorialsModal() {
    openModal("Tutorials", tutorialsHtml(), []);
  }

  function freeForeverHtml() {
    return "<p><b>Free Forever — no licence, no limit</b><br>M1 Jersey Engine is free for every shop, forever. No licence key, no print limit, no trial that runs out — the panel never asks you to pay.<br>It is MIT-licensed open software by Md Mobasherul Hasan: use it, share it, keep it. Updates come as a new zip from the project, not from inside the panel.</p><p>Nothing here phones home — every step runs on your computer.</p>";
  }
  /* v3.10.112 (DC-P3-23, deep check): Free Forever opened About under another name — it has its own modal now, with what free forever actually means. */
  function openFreeForeverModal() {
    openModal("Free Forever", freeForeverHtml(), []);
  }

  on("modalClose", "click", closeModal);
  on("modalOverlay", "click", function (e) { if (e.target === el("modalOverlay")) closeModal(); });
  /* v3.8.1: Esc closes the modal too (X and overlay-click already did).
     v3.8.5 (P-M8): Esc also closes the floating cards. v3.9.86 (D1,
     deep audit Phase 2 fix 22): Esc closes the Settings menu too —
     closeCards() never touched it, so the menu stayed open. Order is
     topmost first: the modal, then the menu (z-index 150), then the
     cards. The menu and the cards are mutually exclusive in normal use
     (opening the menu closes the cards, v3.9.46), so the menu-before-
     cards step only shows in a forced both-open state. The run card is
     NOT an Escape target: it is live run state, and closing it mid-run
     stops the poll (D-U3). */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!el("modalOverlay").hidden) closeModal();
      else if (!el("settingsMenu").hidden) closeSettingsMenu();
      else closeCards();
    }
  });
  /* v3.8.5 (P-M8): clicking outside a floating card closes it (like the
     dropdown) — clicks on the card itself or its tab button do not. */
  document.addEventListener("click", function (e) {
    var cards = [el("activeCard"), el("mediaCard"), el("formatCard"), el("mappingCard")];
    if (cards.every(function (c) { return !c || c.hidden; })) return;
    /* v3.10.73 (P1-I18N): the tab labels live in <span data-i18n> now, so a
       real click lands on the span, not the button — contains(), not ===,
       or every tab click would close the card it just opened. */
    var tabs = [el("tabActive"), el("tabMedia"), el("tabFormat"), el("btnManualMapping")];
    if (tabs.some(function (t) { return t && t.contains(e.target); })) return;
    if (cards.some(function (c) { return c && !c.hidden && c.contains(e.target); })) return;
    closeCards();
  });

  /* v3.8.3: START and Safe test share one runner. Safe test = 1 player,
     Classic, EPS only, rectangle mode — the smallest possible run, so a
     crash can be pinned to a stage instead of a whole order. */
  function startRun(override) {
    var safeTest = !!(override && override.safeTest);
    var runRoster = safeTest ? [sampleRoster[0]] : roster;
    /* v3.8.5 (P-H1): Safe test is the diagnostic for a bad table — it
       must not be refused by the roster/part state it bypasses. The
       override itself is validated instead: 1 sample player, all parts
       forced ON (in readOptions), Classic, EPS only, rectangle mode. */
    /* v3.10.107 (DC-P2-21 S25, deep check): missing sizes get the
     skip-and-continue modal instead of the hard refusal below — the
     refusal still stands for every other bad row (no name, bad number,
     duplicate name) and for CSV downloads, which never pop a dialog. */
  if (!safeTest) {
    var missingSizes = missingSizePlayers();
    if (missingSizes.length) {
      showMissingSizesDialog(missingSizes, function () {
        missingSizes.forEach(function (p) { p.disabled = true; });
        renderTable();
        proceed();
      }, function () {
        setStatus("Stopped \— fix the missing sizes, then press START again (or press START again and choose Skip them and continue).", 0);
        log("START stopped at the missing-sizes dialog \— operator chose to fix the list.");
      });
      return;
    }
  }
  if (!safeTest && !validRoster()) return;
    /* v3.8.11 (H3): when the rows that will run carry any risk, START
       stops at the Load Anyway / Review Again dialog (verbatim wording
       from video 3) instead of running straight through. Bulk rows do
       not trigger it — their Status is OK by design. The rest of the
       run lives in proceed(), which the dialog calls only on Load Anyway. */
    if (!safeTest) {
      var startRisks = computeRisks(effectiveRoster());
      if (startRisks.total) {
        showLoadAnywayDialog(startRisks, function () { proceed(); }, function () {
          setStatus("Stopped — review the list, fix the risky rows, then press START again (or press START again and choose Load Anyway).", 0);
          log("START stopped at Load Anyway / Review Again — operator chose Review Again.");
        });
        return;
      }
    }
    proceed();
    /* v3.9.95 (Lite E.): the Lite run is a single host call — one file per
       player, copied from the saved master — so it does NOT go through
       the Pack/Draw/Export chain, the split plan, or Manual Review. It
       still uses the run card + poll (the host logs per player), the
       same button-disable/cleanup shape as finish()/stopRun(), and a
       Lite completion modal (showCompletion expects sheets/fabricYd,
       which do not apply to Lite). The bridge call has NO timeout
       (timeoutMs: null, v3.9.50 precedent) — opening and saving a heavy
       master can take longer than 15 s. A Lite run never rides on a
       Safe test (Safe test forces Classic) and never carries a custom
       arrangement. */
    function startLiteRun() {
      /* v3.10.48 (P2-B2): a Lite run excludes nobody unless a row is
         disabled/filtered — drop any exclusions a previous design-mode
         run left behind before readOptions() embeds them in the payload. */
      clearMissingDesignExclusions();
      var opts = readOptions(null);
      if (opts.ratioErrors.length) { setStatus("Ratio tables have errors: " + opts.ratioErrors.join("; "), 0); return; }
      if (!opts.client) { setStatus("Add a Client name first.", 0); return; }
      var done = false;
      running = true; renderTable();
      retryState = null; hideRetryButton();
      el("btnStartEngine").disabled = true;
      el("btnPlayerList").disabled = true; el("btnCsvCreator").disabled = true;
      setStatus("Lite E. running — one file per player…", 25);
      setLastStage("Lite E.", { engine: "lite", players: opts.roster.length });
      log("Lite E. run started — one file per player, copied from the saved master.");
      showRunCard(); startRunCardPoll();
      /* v3.10.103 (DC-P2 Lite bridge, deep check): a synchronous bridge
         throw used to escape this call — the panel sat with START
         disabled until a reload, and no guard was ever armed. The call
         is guarded now, and a Lite run arms its own 120 s guard, so a
         host that never answers recovers the same way a staged run
         does. */
      var liteGuard = null;
      function failLite(msg) {
        if (done) return;
        done = true;
        if (liteGuard) clearTimeout(liteGuard);
        stopRunCardPoll();
        hideStopButton();
        running = false; renderTable();
        el("btnStartEngine").disabled = false;
        el("btnPlayerList").disabled = false; el("btnCsvCreator").disabled = false;
        setLastStage("done");
        setRunCard("Lite E.", 0, 0, "", "Error: " + msg, "error");
        setStatus("Error: " + msg, 0);
        log("Error: " + msg);
      }
      liteGuard = setTimeout(function () {
        failLite("No answer from Illustrator after 120 seconds — check Illustrator first: the run may still have finished there.");
      }, 120000);
      try {
      callJsx("M1JerseyLiteRun", opts, function (out) {
        if (done) return;
        done = true;
        if (liteGuard) clearTimeout(liteGuard);
        stopRunCardPoll();
        hideStopButton();
        running = false; renderTable();
        el("btnStartEngine").disabled = false;
        el("btnPlayerList").disabled = false; el("btnCsvCreator").disabled = false;
        setLastStage("done");
        if (out && out.ok) {
          setRunCard("Lite E.", out.renderedPlayers, out.renderedPlayers, "", "Done: " + out.renderedPlayers + " file(s) saved.", true);
          setStatus(out.message || "Done.", 100);
          log(out.message || "Done.");
          /* v3.10.12 (H-B4): the Lite warnings ride on the completion now
             — log them the same way finish() logs a normal run's
             warnings ("Run warnings: ..."), so they are in the run log
             as well as in the completion modal. */
          if (out.warnings && out.warnings.length) log("Run warnings: " + out.warnings.join("; "));
          /* v3.10.3: a Lite run is ONE host call — there is no stage
             boundary to stop at, so a Stop pressed mid-run cannot
             interrupt it. The call finishes and the log says so
             plainly, instead of pretending the run was stopped. */
          if (runCancelRequested) log("Stop was pressed during the Lite run — the single file-copy call had already started, so it ran to completion: " + out.renderedPlayers + " file(s) saved. Nothing was cancelled.");
          saveRecentClient(opts.client);
          openModal("Lite E. run finished", liteCompletionHtml(out), []);
        } else {
          setRunCard("Lite E.", 0, 0, "", "Error: " + (out && out.message ? out.message : "Illustrator bridge error"), "error");
          setStatus("Error: " + (out && out.message ? out.message : "Illustrator bridge error"), 0);
          log("Error: " + (out && out.message ? out.message : "bridge error"));
        }
      }, { label: "Lite E.", timeoutMs: null });
      } catch (e) {
        failLite("Host bridge dead - the panel cannot reach Illustrator. Reload the panel and check Illustrator is open, then press START again.");
      }
    }
    function proceed() {
    /* v3.9.95 (Lite E.): Lite E. is its own engine, so it leaves the
       Pack/Draw/Export chain here, right after the Load Anyway dialog,
       and before the disabled-parts and missing-design checks (Lite
       needs neither; a missing-design check would wrongly block a Lite
       run when design mode is ON but nothing was read). The Safe test
       forces Classic anyway, so a Lite run never rides on a Safe test. */
    if (engine === "lite" && !safeTest) { startLiteRun(); return; }
    // v3.8.83 (S4-M6): warn when a part is OFF but players need it — never
    // silently produce incomplete jerseys — with the original's Disabled
    // Parts Confirmation modal (bullet list, YES, START / NO, GO BACK),
    // not the native confirm. (Safe test forces all parts ON in the
    // payload, so there is nothing to warn about.) The dialog fires here,
    // in the same place and order as the old confirm: after the Load
    // Anyway dialog, before the missing-design confirm. NO, GO BACK (or
    // X / Esc / overlay) aborts exactly as Cancel did — the run never
    // starts. The native confirm survives only as a fallback when the
    // modal cannot be shown.
    var offParts = [];
    if (!safeTest) offParts = disabledPartsForRun();
    if (offParts.length) {
      if (showDisabledPartsDialog(offParts, proceedAfterPartsCheck, function () {
        setStatus("Stopped — some parts are OFF for this run. Turn them back on, or press START again and choose YES, START.", 0);
      })) return;
      if (typeof window.confirm === "function" && !window.confirm(offParts.join(", ") + " is OFF for this run — players who need " + (offParts.length > 1 ? "those parts" : "that part") + " will come out incomplete. Run anyway?")) return;
    }
    proceedAfterPartsCheck();
    function proceedAfterPartsCheck() {
    // v3.7 missing designs: offer to run without the players who need the
    // missing design — they are listed as missed in the completion
    // diagnosis instead of blocking the whole order. If nobody can run,
    // refuse as before.
    clearMissingDesignExclusions(); /* v3.10.48 (P2-B1/B2): the START reset rides on the one clear point now */
    if (designEnabled() && !safeTest) {
      var need = designSlotsNeeded(), missing = [];
      if (need.half && !designs.half) missing.push("Half-sleeve");
      if (need.full && !designs.full) missing.push("Full-sleeve");
      if (missing.length) {
        var affectedIdx = [];
        roster.forEach(function (pl, idx) {
          if (pl.disabled || filterReasonFor(pl) || singleSetSkips(pl)) return;
          if (pl.sleeve === "Full" && missing.indexOf("Full-sleeve") >= 0) affectedIdx.push(idx);
          if (pl.sleeve !== "Full" && missing.indexOf("Half-sleeve") >= 0) affectedIdx.push(idx);
        });
        var unaffected = roster.filter(function (pl, idx) { return !pl.disabled && !filterReasonFor(pl) && !singleSetSkips(pl) && affectedIdx.indexOf(idx) < 0; });
        if (!unaffected.length) { setStatus("The " + missing.join(" and ") + " design" + (missing.length > 1 ? "s have" : " has") + " not been read — select " + (missing.length > 1 ? "each design" : "it") + " in Illustrator and press the matching Read button.", 0); return; }
        if (typeof window.confirm === "function" && !window.confirm(affectedIdx.length + " player(s) need the " + missing.join(" / ") + " design, which has not been read. Run without them? They will be listed as missed in the completion diagnosis.")) return;
        missingDesignExclusions = affectedIdx.map(function (idx) {
          var pl = roster[idx];
          return { index: idx, reason: "Missing " + (pl.sleeve === "Full" ? "Full-sleeve" : "Half-sleeve") + " design — not read before this run" };
        });
      }
    }
    var opts = readOptions(safeTest ? { roster: runRoster, engine: "classic", formats: ["EPS"], designOff: true } : null);
    /* v3.10.48 (P2-B1): the run aborts before starting — its exclusions
       die here too, or the next fabric estimate would simulate the
       roster without players that were only excluded for this aborted
       run. START re-derives them fresh on the next attempt. */
    if (opts.ratioErrors.length) { clearMissingDesignExclusions(); setStatus("Ratio tables have errors: " + opts.ratioErrors.join("; "), 0); return; }
    if (!opts.client && !safeTest) { clearMissingDesignExclusions(); setStatus("Add a Client name first.", 0); return; }
    if (safeTest && !opts.client) opts.client = "SAFE TEST";
    /* v3.9.15 (auto-split): the payload for the chunk currently running.
       runOpts IS opts on an unsplit run; on a split run it is the chunk
       slice (roster slice + shifted exclusions + m1Split metadata). The
       order opts stay untouched — finish() and the ledger use them. */
    var runOpts = opts;
    /* v3.9.62: a hand arrangement rides on the full-order run only — never
       the Safe test, never a split chunk (chunkOptsFor strips it below). */
    if (!safeTest && activeArrangement) opts.customArrangement = activeArrangement;
    var splitPlan = null, splitChunk = 0;
    var drawSequential = false; /* v3.10.116 (sequential Draw+Save): true when the Draw just run saved each sheet one at a time as it was drawn — the stop and step-by-step messages below say so instead of "nothing exported". Set from drawOut.sequential in the Draw callback; a hold-open run (a commented player, so Manual Review will show) reports false. */
    function chunkLabel() { return (runOpts && runOpts.m1Split) ? ("Chunk " + (runOpts.m1Split.chunkIndex + 1) + " of " + runOpts.m1Split.chunkCount + " — ") : ""; }
    function chunkOptsFor(ci, plan) {
      var chunk = plan.chunks[ci];
      var c = {};
      for (var k in opts) c[k] = opts[k];
      /* v3.9.62: a custom arrangement was made for the full order — a
         split chunk runs the auto pack (the host refuses it too). */
      delete c.customArrangement;
      c.roster = opts.roster.slice(chunk.start, chunk.start + chunk.count);
      /* Exclusions are expanded-index based (expandExclusions): keep the
         ones inside this chunk's range, shifted to the chunk's basis.
         An entry with no index carries only the name+number key — it
         cannot be ranged, so it rides along in every chunk and matches
         only where its player is. */
      c.excludedPlayers = (opts.excludedPlayers || []).filter(function (e) {
        return e.index == null || (e.index >= chunk.start && e.index < chunk.start + chunk.count);
      }).map(function (e) {
        if (e.index == null) return e;
        var n = {};
        for (var k2 in e) n[k2] = e[k2];
        n.index = e.index - chunk.start;
        return n;
      });
      c.m1Split = { chunkIndex: ci, chunkCount: plan.chunks.length, start: chunk.start,
        orderPlayers: plan.totalRendered, totalPlayerSheets: plan.totalPlayerSheets,
        totalPanels: plan.totalPanels, totalAccSheets: plan.totalAccSheets,
        copyOffset: chunk.copyOffset || { half: 0, full: 0, mix: 0 },
        sheetOffset: chunk.sheetOffset, lastChunk: ci === plan.chunks.length - 1 };
      return c;
    }
    /* Commented players for the chunk now running: a table row belongs
       to a chunk when any of its expanded copies falls in the chunk's
       range. Unsplit, every commented player. */
    function commentedForChunk() {
      var all = commentedPlayers();
      if (!runOpts.m1Split) return all;
      var expandedOf = {}, expIdx = 0;
      roster.forEach(function (p, idx) { expandedOf[idx] = expIdx; expIdx += bulkQtyOf(p) || 1; });
      var cs = runOpts.m1Split.start, ce = cs + runOpts.roster.length;
      return all.filter(function (c) {
        var start = expandedOf[c.index], qty = (roster[c.index] && bulkQtyOf(roster[c.index])) || 1, i;
        for (i = 0; i < qty; i++) if (start + i >= cs && start + i < ce) return true;
        return false;
      });
    }
    /* A chunk's sheetPlayers is chunk-local: sheet numbers restart at 1
       and player indices are into the chunk's roster. Remap both to the
       order basis (sheet += offset, player += chunk start) so Manual
       Review groups, the not-rendered diff and the last-page name all
       read the order, not the chunk. Unsplit, the input passes through. */
    function remapSheetPlayers(sheetPlayers) {
      if (!sheetPlayers || !runOpts.m1Split) return sheetPlayers;
      var off = runOpts.m1Split.sheetOffset || 0, start = runOpts.m1Split.start || 0;
      return sheetPlayers.map(function (e) {
        return { sheet: (typeof e.sheet === "string" ? e.sheet : (e.sheet || 0) + off), players: (e.players || []).map(function (ei) { return ei + start; }), kinds: e.kinds || [] };
      });
    }
    /* v3.10.142 (client > team save folders): the order folder name
       — the nested client / team form, same rule as the host's
       m1ResolveOutDir (cleaned client, then the
       cleaned folder text + "_" + order rendered total). The _2 / _3
       numbering is NOT shown here: it depends on disk state the panel
       cannot see, so a second run of the same team may land in a _2
       folder this message cannot name. */
    function orderFolderName() {
      var client = String(opts.client == null ? "" : opts.client).replace(/[\/\\:*?"<>|]/g, "_").replace(/^\s+|\s+$/g, "") || "M1 Jersey";
      var base = String(opts.folder == null ? "" : opts.folder).replace(/[\/\\:*?"<>|]/g, "_").replace(/^\s+|\s+$/g, "") || "TEAM";
      base = base.replace(/_+$/, "");
      var total = splitPlan ? splitPlan.totalRendered : (opts.roster || []).length;
      if (base.slice(-(String(total).length + 1)) !== "_" + total) base = base + "_" + total;
      return client + " / " + base;
    }
    /* A later chunk failed: name how many chunks already exported and
       where their files are. Nothing when unsplit, or when the first
       chunk failed before any export. */
    function splitStoppedNote() {
      if (!splitPlan || !runOpts.m1Split) return "";
      var done = runOpts.m1Split.chunkIndex;
      if (done <= 0) return " No chunk exported yet.";
      return " " + done + " chunk(s) already exported to the order folder " + orderFolderName() + " — those files stand, the rest of the order was not drawn.";
    }
    /* v3.9.36 (retry-failed chunks + saved run log, from Md.'s
       JerseyAutomator v1.0 retry-failed + saved-log flow, read
       2026-11-24): the Automator re-runs only its failed players and
       saves its log in the output folder at the end of every run. M1's
       unit of failure is the CHUNK (many players share one sheet), so
       the retry re-runs only the failed chunk(s) of a split order: the
       panel resumes the staged chain at the failed chunk with the same
       plan, and the host's split accumulator continues from there
       (chunks already exported are never re-run, their files stand).
       offerRetry arms the run-card button; resumeRetry re-enters the
       chain (guard re-arms per chunk, as in stagedChunk); clearRetry
       disarms it. saveRunLogToOutput asks the host to copy the current
       per-run log next to the outputs — used only from stopRun (a
       deliberate cancel between stages, Illustrator responsive); it is
       NOT called from finish() after an error, keeping the v3.8.7 AOoC
       rule that finish() makes no further host calls — the host already
       saves the log on its own failure paths. */
    function clearRetry() { retryState = null; hideRetryButton(); }
    function offerRetry(fromChunk, plan) {
      if (!plan || !plan.chunks || fromChunk == null || fromChunk < 0 || fromChunk >= plan.chunks.length) { clearRetry(); return; }
      retryState = { fromChunk: fromChunk, plan: plan, resume: resumeRetry };
      showRetryButton("Retry failed chunks — chunk " + (fromChunk + 1) + " of " + plan.chunks.length + " (" + fromChunk + " already exported)");
      log("Retry available: chunk " + (fromChunk + 1) + " of " + plan.chunks.length + " failed — " + fromChunk + " chunk(s) already exported, those files stand. Press 'Retry failed chunks' on the run card to run only the failed chunks.");
    }
    function resumeRetry() {
      if (!retryState) return;
      var rs = retryState;
      retryState = null; hideRetryButton();
      answered = false; running = true; renderTable();
      el("btnStartEngine").disabled = true;
      el("btnPlayerList").disabled = true; el("btnCsvCreator").disabled = true;
      splitPlan = rs.plan; splitChunk = rs.fromChunk;
      runOpts = chunkOptsFor(rs.fromChunk, rs.plan);
      log("Retrying failed chunks — chunk " + (rs.fromChunk + 1) + " of " + rs.plan.chunks.length + " (" + rs.fromChunk + " chunk(s) already exported — those files stand, only the failed chunks run).");
      showRunCard(); startRunCardPoll();
      stagedChunk();
    }
    function saveRunLogToOutput() {
      try { callJsx("M1JerseySaveRunLog", (runOpts && runOpts.m1Split) ? runOpts : opts, function (out) { if (out && out.ok && out.path) log("Run log saved to " + out.path + "."); }, { label: "SaveLog" }); } catch (e) {}
    }
    running = true; renderTable();
    clearRetry(); // a fresh START never inherits an old run's retry
    el("btnStartEngine").disabled = true;
    el("btnPlayerList").disabled = true; el("btnCsvCreator").disabled = true;
    var answered = false;
    var guard = null;
    /* v3.9.15 (auto-split): the 120 s guard re-arms per chunk — a split
       run waits on Illustrator again for each chunk, so one long chunk
       must not time the whole order out. Manual Review still clears it
       (the run is waiting on a human then); the next chunk re-arms it
       when its Export finishes. */
    function armGuard() {
      clearTimeout(guard);
      guard = setTimeout(function () {
        if (!answered) {
          answered = true;
          /* v3.10.104 (DC-P2-5, deep check): the 120 s guard used to end
             the run without clearing missingDesignExclusions, so the next
             Simulate still carried the stale exclusion — clear it here,
             like finish() and stopRun() do. */
          clearMissingDesignExclusions();
          stopRunCardPoll();
          hideStopButton();
          setRunCard("Run", 0, 0, "", "No answer from Illustrator after 120 seconds — check Illustrator first: the run may still have finished there.", "error");
          el("btnStartEngine").disabled = false;
          running = false; renderTable();
          el("btnPlayerList").disabled = false; el("btnCsvCreator").disabled = false;
          setStatus("No answer from Illustrator after 120 seconds — check Illustrator first: the run may still have finished there. Do not press START again until you have looked.", 0);
          log("START timed out after 120s with no answer from Illustrator — check before retrying, a late run may still have completed.");
        }
      }, 120000);
    }
    armGuard();
    function finish(out, review) {
      if (answered) return;
      answered = true; clearTimeout(guard);
      stopRunCardPoll();
      hideStopButton();
      /* v3.8.11 (H3): after Manual Review the run card and the status
         read "Saved: <last page>", not "Done" / "Task Complete" — the
         files were only written when the operator pressed Export &
         Finish, and the last page is the one just saved. */
      if (out && out.ok && review) setRunCard("Run", out.sheets, out.sheets, "", "Saved: " + review.lastPage + " — " + (out.panels || "?") + " panels on " + (out.sheets || "?") + " sheet(s).", true);
      else if (out && out.ok) setRunCard("Run", out.sheets, out.sheets, "", "Done: " + (out.panels || "?") + " panels on " + (out.sheets || "?") + " sheet(s).", true);
      else setRunCard("Run", 0, 0, "", "Error: " + (out && out.message ? out.message : "Illustrator bridge error"), "error");
      running = false; renderTable();
      el("btnStartEngine").disabled = false;
      el("btnPlayerList").disabled = false; el("btnCsvCreator").disabled = false;
      setLastStage("done"); // the run finished (or returned an error) — no crash to report on next load
      if (out && out.ok) {
        clearRetry(); // a fully successful run offers no retry
        if (out.logPath) log("Run log saved next to the outputs: " + out.logPath + ".");
        if (review) { setStatus("Saved: " + review.lastPage, 100); log("Saved: " + review.lastPage + " — Manual Review export finished (" + (out.message || "") + ")."); }
        else { setStatus(out.message || "Done.", 100); log(out.message || "Done."); }
        // Blood count: how many players had a valid blood group in the CSV
        // and got it included above their name and number. The host reports
        // how many blood groups it actually drew; fall back to the
        // panel-side count when the host does not report one.
        // v3.8.33 (M10): the fallback counts the EXPANDED effective roster
        // — 3 bulk rows are 55 pieces, so "Blood groups included: 20 of 55"
        // for M 20 A+ + L 30 + XL 5, not "1 of 3". Disabled/filtered rows
        // are not rendered, so they count in neither the blood nor the
        // rendered total (the old runRoster count included them while the
        // rendered total already excluded them). bloodBad is the same
        // population: a bulk row's blood is normBlood-normalised at intake,
        // so an expanded bulk row never carries an invalid group. When the
        // host DOES report bloodDrawn/renderedPlayers, its numbers are used
        // exactly as before.
        var fallbackRoster = expandBulkRows(safeTest ? runRoster : effectiveRoster());
        var bloodOk = fallbackRoster.filter(function (p) { return bloodOn && normBlood(p.blood); });
        var bloodBad = fallbackRoster.filter(function (p) { return p.blood && !normBlood(p.blood); });
        var drawn = (out && typeof out.bloodDrawn === "number") ? out.bloodDrawn : bloodOk.length;
        /* v3.8 (M2/L5): counts use the RENDERED players, not roster.length
           — disabled/filtered players were counted as printed. */
        var renderedCount = (out && typeof out.renderedPlayers === "number") ? out.renderedPlayers : fallbackRoster.length;
        if (!bloodOn) log("Blood group printing is OFF (checkbox) — no blood groups printed.");
        log("Blood groups included: " + drawn + " of " + renderedCount + " rendered player(s).");
        if (bloodBad.length) log("Blood NOT included (check the group): " + bloodBad.map(function (p) { return p.name + " (" + p.blood + ")"; }).join(", "));
        if (out.warnings && out.warnings.length) log("Run warnings: " + out.warnings.join("; "));
        lastRun = { sheets: out.sheets, panels: out.panels, fabricYd: out.fabricYd, files: out.files || [] };
        saveRunLedger({ date: new Date().toISOString().slice(0, 10), client: opts.client, folder: opts.folder, players: renderedCount, sheets: out.sheets, panels: out.panels, fabricYd: out.fabricYd, formats: opts.formats });
        saveRecentClient(opts.client);
        renderMedia();
        showCompletion(out);
      } else {
        setStatus("Error: " + (out && out.message ? out.message : "Illustrator bridge error"), 0);
        log("Error: " + (out && out.message ? out.message : "bridge error"));
        /* v3.9.36 (retry-failed): a split run that stopped at one chunk
           offers a retry of only the failed chunks — the staged path
           knows its own chunk; the single-call fallback carries the
           host's retry block (failed chunk + the same plan). Anything
           else (unsplit, one-sheet, validation) offers nothing: there
           is no clean part to skip. finish() still makes no further
           host calls here (v3.8.7 AOoC rule) — the host already saved
           the log on its own failure paths. */
        if (splitPlan && runOpts && runOpts.m1Split) offerRetry(runOpts.m1Split.chunkIndex, splitPlan);
        else if (out && out.retry && out.retry.plan) offerRetry(out.retry.chunkIndex, out.retry.plan);
        else clearRetry();
        /* v3.10.13 (P-B2-1): the card may have been minimised mid-run —
           bring it back fully when a retry is armed, so the button is
           visible and clickable instead of sitting on a hidden card. */
        if (retryState) reshowRunCard();
      }
      /* v3.10.48 (P2-B1): the run is over — its exclusions die with it,
         so a later fabric estimate simulates the roster as it stands.
         This runs after showCompletion() above, which never reads the
         list, and after Manual Review (which reads it during Draw,
         before finish), so no diagnosis loses its reason. A retry
         re-derives the exclusions fresh at START. */
      clearMissingDesignExclusions();
      /* v3.10.50 (View toggle): a run ends in the full view (OG run-end
         behaviour) — the panel is full again after the run, whatever view
         it was in when START was pressed. */
      m1ForceFullView();
    }
    /* v3.8.3: a deliberate stop at a step-by-step pause — not an error.
       Same cleanup as finish(), but the status says where it stopped.
       v3.10.3 (mid-run Cancel): the same cleanup serves a Stop press —
       the message names the stage reached and what did and did not
       happen, so a stopped run is never mistaken for a finished one.
       retryFrom (optional) is the chunk a stop-after-Export resumes
       from: the chunk just exported stands, so the retry starts at the
       NEXT chunk, not the one already on disk. */
    function stopRun(msg, retryFrom) {
      if (answered) return;
      answered = true; clearTimeout(guard);
      stopRunCardPoll();
      hideStopButton();
      setRunCard("Run", 0, 0, "", msg, "error");
      running = false; renderTable();
      el("btnStartEngine").disabled = false;
      el("btnPlayerList").disabled = false; el("btnCsvCreator").disabled = false;
      setLastStage("done");
      setStatus(msg, 0); log(msg);
      /* v3.9.36: a stop between stages is a cancel, not a crash — save
         the run log next to the outputs when the order folder exists
         (earlier chunks exported), and offer a retry from the stopped
         chunk when this is a split run. */
      if (splitPlan && retryFrom != null) offerRetry(retryFrom, splitPlan);
      else if (splitPlan && runOpts && runOpts.m1Split) offerRetry(runOpts.m1Split.chunkIndex, splitPlan);
      else clearRetry();
      /* v3.10.13 (P-B2-1): as in finish() — a retry armed by a stop
         between stages must be visible and clickable, not minimised
         away on a card the operator closed mid-run. */
      if (retryState) reshowRunCard();
      saveRunLogToOutput();
      /* v3.10.48 (P2-B1): as in finish() — a stopped run's exclusions
         die with it, so a later estimate simulates the roster as it
         stands. A retry re-derives them fresh at START. */
      clearMissingDesignExclusions();
      /* v3.10.50 (View toggle): as in finish() — a stopped run ends in
         the full view too. */
      m1ForceFullView();
    }
    /* v3.10.3 (mid-run Cancel): the stop messages — one per stage
       boundary, each naming what completed and what did not, so the
       report is plain about partial work. Partial sheets already on
       disk stay on disk and are named (the chunk-Export stop names the
       order folder and the chunk count); nothing half-exported is ever
       presented as complete. */
    function cancelBeforePackMsg() {
      return "Run stopped before Pack — nothing packed, nothing drawn, nothing exported. Press START again for the full run.";
    }
    function cancelAfterPackMsg(packOut) {
      return "Run stopped after Pack — " + ((packOut && packOut.sheets) || "?") + " sheet(s) planned, nothing drawn, nothing exported. Press START again for the full run." + (splitPlan ? splitStoppedNote() : "");
    }
    function cancelAfterDrawMsg(sheets) {
      if (drawSequential) return "Run stopped after Draw — " + (sheets || "?") + " sheet(s) drawn and saved to the output folder; those files stand. Press START again for the full run." + (splitPlan ? splitStoppedNote() : "");
      return "Run stopped after Draw — " + (sheets || "?") + " sheet(s) drawn, nothing exported. Press START again for the full run." + (splitPlan ? splitStoppedNote() : "");
    }
    function cancelAfterExportMsg() {
      var done = (runOpts && runOpts.m1Split) ? ((runOpts.m1Split.chunkIndex || 0) + 1) : 1;
      return "Run stopped after Export — " + done + " chunk(s) already exported to the order folder " + orderFolderName() + " — those files stand, the rest of the order was not drawn. Press 'Retry failed chunks' on the run card to run only the rest, or START again for the full run.";
    }
    /* v3.8.11 (H3): the one place Export is called from a staged run.
       review is { lastPage } when the export follows Manual Review, and
       null otherwise — finish() then writes "Saved: <last page>". */
    /* v3.9.15 (auto-split): Export's answer goes through onExportDone —
       on the last chunk (or an unsplit run) it finishes the run; on an
       earlier chunk it advances to the next chunk instead. */
    function onExportDone(out, review) {
      if (answered) return;
      if (!out || !out.ok) {
        if (out && splitPlan) out.message = (out.message || "") + splitStoppedNote();
        finish(out, review); return;
      }
      /* v3.10.3 (mid-run Cancel): Stop pressed while this chunk's Export
         was running — this chunk's files stand on disk, the rest of the
         order never runs. The retry resumes from the NEXT chunk (the
         exported one is never re-run). On an unsplit run, or the last
         chunk, Export WAS the final stage — the run finished, so it is
         reported finished, with a log line saying the stop arrived too
         late to cancel anything. */
      if (runCancelRequested) {
        if (splitPlan && runOpts.m1Split && !runOpts.m1Split.lastChunk) {
          stopRun(cancelAfterExportMsg(), (runOpts.m1Split.chunkIndex || 0) + 1);
          return;
        }
        log("Stop was pressed during Export — the final stage had already started, so it ran to completion; nothing was cancelled.");
      }
      if (splitPlan && runOpts.m1Split && !runOpts.m1Split.lastChunk) {
        log(out.message || "Chunk exported.");
        splitChunk++;
        runOpts = chunkOptsFor(splitChunk, splitPlan);
        log("Chunk " + (splitChunk + 1) + " of " + splitPlan.chunks.length + " — " + runOpts.roster.length + " player(s).");
        stagedChunk();
        return;
      }
      finish(out, review);
    }
    function doExport(review, sheets) {
      /* v3.10.3 (mid-run Cancel): Stop pressed during Manual Review, or
         after Draw — the sheets are drawn but not exported, so Export
         is never issued. (The run card sits behind the review modal in
         the real panel, so this is the belt-and-braces path for a Stop
         pressed before the modal opened, or from a test.) */
      if (runCancelRequested) { stopRun(cancelAfterDrawMsg(sheets)); return; }
      setStatus(chunkLabel() + "Exporting files…", 85);
      setLastStage("Export", { engine: runOpts.engine, players: runOpts.roster.length, sheets: sheets || 0, formats: runOpts.formats.join(", "), design: !!runOpts.design.enabled });
      log("Calling Export… formats: " + (runOpts.formats.join(", ") || "none") + ". (Illustrator bridge timeout: " + (M1_BRIDGE_TIMEOUT_MS / 1000) + " s)");
      hostLog("Panel", "Calling Export… formats: " + (runOpts.formats.join(", ") || "none") + ".");
      try {
        callJsx("M1JerseyExport", runOpts, function (out) { onExportDone(out, review || null); }, { label: "Export" });
      } catch (e) {
        finish({ ok: false, message: "Host bridge dead - the panel cannot reach Illustrator. Reload the panel and check Illustrator is open, then press START again." });
      }
    }
    /* v3.8.3 (CRASH): log every stage BEFORE the host call, and record
       the stage, so a crash leaves a trace: the Command Center log shows
       the last stage entered, and the next panel load says so too. */
    log((safeTest ? "SAFE TEST — " : "") + "START ENGINE — " + opts.engine + ", " + opts.roster.length + " player(s), " + (opts.design.enabled ? "design mode" : "rectangle mode") + ", formats: " + (opts.formats.join(", ") || "none"));
    log("Crash log: " + M1_LOG_PATH + " — if Illustrator closes mid-run, open this file and send it to us; the last line is where it stopped.");
    showRunCard();
    startRunCardPoll();
    /* v3.8.87 (S4-M10 / Deep #2): host-liveness re-check before Pack and
       before Draw. The original re-loads its bridge via $.evalFile before
       every engine start; the panel cannot do that (no $.evalFile in the
       panel), so M1's equivalent is this ping: M1JerseyPing through
       callJsx, so it also gets the 15 s timeout and the "Ping" stage
       label. A ping that answers proves the host is loaded and names
       its version (logged). A ping that fails refuses with the
       "host bridge dead" message before any Pack/Draw call, so a dead
       bridge can no longer be mistaken for a Draw crash - the exact
       ambiguity blocking the live test. An "EvalScript error" answer
       means an older host without M1JerseyPing (a mixed install - the
       panel and host ship together, so this should not happen); the
       run continues without the check, and the staged Pack keeps its
       own EvalScript-error fallback to the single-call Run. */
    var pingSupported = true;
    function checkHostAlive(thenRun) {
      if (!pingSupported) { thenRun(); return; }
      /* v3.10.103 (DC-P2 Pack/Ping bridge, deep check): a synchronous
         bridge throw used to escape the staged chain — the panel sat
         with START disabled until the 120 s guard, with no error shown.
         Every staged call (Ping, Pack, Run, Draw, Export) is guarded
         now, routing to the same bridge-dead refusal the liveness check
         already uses; that path also clears the run's exclusions. */
      try {
      callJsx("M1JerseyPing", {}, function (pingOut) {
        if (answered) return;
        if (pingOut && pingOut.ok) {
          log("Host alive: M1 Jersey Engine host v" + (pingOut.hostVersion || "?") + " (ping ok).");
          thenRun(); return;
        }
        var reason = (pingOut && pingOut.message) || "Illustrator bridge error";
        if (/EvalScript error/i.test(reason)) {
          pingSupported = false;
          log("Host has no M1JerseyPing (older host) - continuing without the liveness check.");
          thenRun(); return;
        }
        log("Host liveness check failed: " + reason + " - refusing before Pack/Draw, nothing drawn.");
        finish({ ok: false, message: "Host bridge dead - the panel cannot reach Illustrator. Reload the panel and check Illustrator is open, then press START again." });
      }, { label: "Ping" });
      } catch (e) {
        finish({ ok: false, message: "Host bridge dead - the panel cannot reach Illustrator. Reload the panel and check Illustrator is open, then press START again." });
      }
    }
    /* v3.9.15 (auto-split): the staged chain for ONE chunk —
       Pack -> Draw -> (Manual Review) -> Export. The full-order
       plan Pack and each chunk Export re-enter it via
       stagedChunk(); the guard re-arms on every entry. */
    function stagedChunk() {
      armGuard();
      setStatus(chunkLabel() + "Packing…", 25);
      setLastStage("Pack", { engine: runOpts.engine, players: runOpts.roster.length, formats: runOpts.formats.join(", "), design: !!runOpts.design.enabled });
      checkHostAlive(function () {
        /* v3.10.3 (mid-run Cancel): Stop pressed while the ping was in
           flight — Pack was never issued, so nothing is packed, drawn
           or exported. */
        if (runCancelRequested) { stopRun(cancelBeforePackMsg()); return; }
        log("Calling Pack… (Illustrator bridge timeout: " + (M1_BRIDGE_TIMEOUT_MS / 1000) + " s)");
        hostLog("Panel", "Calling Pack…");
        try {
        callJsx("M1JerseyPack", runOpts, function (packOut) {
        if (answered) return;
        /* v3.10.3 (mid-run Cancel): Stop pressed while Pack was running —
           Pack finished, so the stop is reported at the Pack boundary:
           sheets planned, nothing drawn, nothing exported. A Pack that
           itself failed is reported as its error, not as a stop. */
        if (runCancelRequested) {
          if (packOut && packOut.ok) stopRun(cancelAfterPackMsg(packOut));
          else stopRun("Run stopped — Pack did not finish (" + ((packOut && packOut.message) || "Illustrator bridge error") + "). Nothing drawn, nothing exported. Press START again for the full run.");
          return;
        }
        if (!packOut || !packOut.ok) {
          // Older host without staged calls — fall back to the single call.
          // Only before any split: once a split is running, a chunk Pack
          // failure is a real failure, not an old host (the single-call
          // restart would re-export chunks already on disk).
          if (packOut && /EvalScript error/i.test(packOut.message || "") && !splitPlan && !runOpts.m1Split) {
            log("Staged Pack not available — falling back to single run.");
            try {
              callJsx("M1JerseyRun", opts, finish, { label: "Run" });
            } catch (e) {
              finish({ ok: false, message: "Host bridge dead - the panel cannot reach Illustrator. Reload the panel and check Illustrator is open, then press START again." });
            }
            return;
          }
          if (packOut && splitPlan) packOut.message = (packOut.message || "") + splitStoppedNote();
          finish(packOut); return;
        }
        log(packOut.message || "Packed.");
        /* v3.9.15 (auto-split): the full-order Pack is only the plan — it
           reports the split and the chain restarts per chunk. The plan
           pack skips the Step-by-step confirm: nothing is drawn yet, so
           there is nothing to pause on. */
        /* v3.9.16 (one-sheet-at-a-time): the plan is kept in BOTH
           branches — the one-sheet fallback restarts from it — but the
           run splits ONLY when the host cannot do one-sheet-at-a-time.
           Pack reports oneSheet:true when the host can create fresh
           documents; false (or absent, on an old host) means split. */
        if (packOut.split && packOut.split.needed && !runOpts.m1Split) {
          splitPlan = packOut.split;
          if (packOut.oneSheet === true) {
            log("One-sheet-at-a-time: this run needs " + splitPlan.totalSheets + " sheet(s) but only " + splitPlan.capacity + " fit on Illustrator's canvas — each sheet is built in a fresh document and exported one at a time, so the order runs unsplit. Auto-split stays as the fallback if the fresh-document export fails.");
          } else {
            splitChunk = 0;
            var chunkBits = splitPlan.chunks.map(function (c, i) { return "Chunk " + (i + 1) + ": " + c.rendered + " player(s), " + c.playerSheets + " sheet(s)"; }).join("; ");
            log("Order split into " + splitPlan.chunks.length + " chunks — this run needs " + splitPlan.totalSheets + " sheet(s) but only " + splitPlan.capacity + " fit on Illustrator's canvas. " + chunkBits + ". Chunks run one after another into the one order folder.");
            /* v3.9.62: the arrangement was made for the full order — the chunks run the auto pack. */
            if (activeArrangement) log("Order split — the custom arrangement applies to the full order only, so the chunks run the auto pack.");
            runOpts = chunkOptsFor(0, splitPlan);
            stagedChunk();
            return;
          }
        }
        if (stepByStep && !safeTest) {
          if (typeof window.confirm === "function" && !window.confirm("Packed: " + (packOut.message || "") + "\n\nPress OK to Draw the sheets, Cancel to stop here (nothing drawn).")) { stopRun("Stopped after Pack — sheets are planned but not drawn. Press START again for the full run." + (splitPlan ? splitStoppedNote() : "")); return; }
          log("Step-by-step: continuing to Draw.");
        }
        checkHostAlive(function () {
          /* v3.10.3 (mid-run Cancel): Stop pressed while the Draw ping
             was in flight — Draw was never issued, so the run stops at
             the Pack boundary: sheets planned, nothing drawn. */
          if (runCancelRequested) { stopRun(cancelAfterPackMsg(packOut)); return; }
          setStatus(chunkLabel() + "Drawing sheets…", 60);
          setLastStage("Draw", { engine: runOpts.engine, players: runOpts.roster.length, sheets: packOut.sheets, formats: runOpts.formats.join(", "), design: !!runOpts.design.enabled });
          log("Calling Draw… " + (packOut.sheets || "?") + " sheet(s). (Illustrator bridge timeout: " + (M1_BRIDGE_TIMEOUT_MS / 1000) + " s)");
          hostLog("Panel", "Calling Draw… " + (packOut.sheets || "?") + " sheet(s).");
          try {
          callJsx("M1JerseyDraw", runOpts, function (drawOut) {
          if (answered) return;
          /* v3.8.7 (AOoC): on a Draw error the panel calls finish() only —
             finish() makes NO further host calls (no Undo, no retry, no
             re-scan), so nothing else goes into Illustrator after the
             error. The host's own error path is equally quiet on a canvas
             error (rollback skipped). */
          /* v3.9.16 (one-sheet-at-a-time): a one-sheet Draw failure
             restarts the run as a split — the host left no fresh
             documents open and the previous draw is intact, so the
             chunks re-draw cleanly. Only on the first Draw (no chunk
             running yet) and only when the plan says split. Any other
             Draw failure finishes with the error, as before — the
             v3.8.7 AOoC rule still holds: no retry after a real Draw
             error, only after this one documented fallback. */
          if (!drawOut || !drawOut.ok) {
            if (drawOut && drawOut.oneSheetFailed && splitPlan && splitPlan.needed && !runOpts.m1Split) {
              log("One-sheet-at-a-time export failed (" + (drawOut.oneSheetFailReason || drawOut.message || "?") + ") — restarting the run as a split (auto-split fallback).");
              /* v3.9.62: the arrangement was made for the full order — the chunks run the auto pack. */
              if (activeArrangement) log("Order split — the custom arrangement applies to the full order only, so the chunks run the auto pack.");
              splitChunk = 0;
              runOpts = chunkOptsFor(0, splitPlan);
              stagedChunk();
              return;
            }
            if (drawOut && splitPlan) drawOut.message = (drawOut.message || "") + splitStoppedNote();
            finish(drawOut); return;
          }
          /* v3.10.116 (sequential Draw+Save): the host says whether this
             run's sheets were saved one at a time as they were drawn —
             the stop and step-by-step messages below say so instead of
             "nothing exported". */
          drawSequential = !!(drawOut && drawOut.sequential);
          /* v3.10.3 (mid-run Cancel): Stop pressed while Draw was running —
             Draw finished, so the stop is reported at the Draw boundary:
             sheets drawn, nothing exported. A Draw that itself failed is
             reported as its error, not as a stop (the check sits after
             the error block on purpose). */
          if (runCancelRequested) { stopRun(cancelAfterDrawMsg(drawOut.sheets)); return; }
          log(drawOut.message || "Drawn.");
          /* v3.8.11 (H3, Feature 2) — Manual Review, built on the
             Step-by-step pause, not duplicating it: when any player who
             ran carries a Comment, the run pauses HERE instead of
             exporting straight away. The sheets are open and UNSAVED in
             Illustrator; the operator fixes the artwork on the pages and
             presses Export & Finish in the review modal — only that
             button calls Export. This pause replaces the Step-by-step
             Draw pause for this run (one pause, not two). The 120 s
             guard is cleared while the operator reviews: the panel is
             waiting on a human now, not on Illustrator, and a slow
             review must not time the run out from under them. */
          /* v3.9.15 (auto-split): Manual Review is per chunk — only this
             chunk's commented players, with the sheet assignment remapped
             to the order basis (sheet numbers and player indices continue
             across chunks). */
          var commented = safeTest ? [] : commentedForChunk();
          if (commented.length) {
            clearTimeout(guard);
            var sheetPlayers = remapSheetPlayers((drawOut && drawOut.sheetPlayers) || (packOut && packOut.sheetPlayers) || null);
            var groups = groupCommentedByPage(sheetPlayers, commented);
            /* v3.8.22 (R-M4): a commented player the host skipped (missing
               design, every part off) has no sheet, so groupCommentedByPage
               never lists them — find them by the panel-side diff and show
               them under "Not rendered", with the skip reason from the
               panel's own exclusion list first, then the host's misses. */
            var notRendered = findNotRenderedCommented(sheetPlayers, commented, (drawOut && drawOut.misses) || (packOut && packOut.misses) || []);
            var lastPage = lastPageName(sheetPlayers, runOpts.m1Split ? runOpts.m1Split.totalPlayerSheets : drawOut.sheets);
            log("Manual Review: " + commented.length + " commented player(s) on " + groups.length + " page(s)" + (notRendered.length ? " — " + notRendered.length + " commented player(s) NOT rendered: " + notRendered.map(function (c) { return (c.name || "(no name)") + " #" + (c.num || "?"); }).join(", ") : "") + " — sheets held open in Illustrator, unsaved; nothing exported yet.");
            showManualReviewModal(groups, notRendered, function () {
              doExport({ lastPage: lastPage }, drawOut.sheets);
            }, function () {
              stopRun("Stopped at Manual Review — sheets are drawn and left open in Illustrator, NOT exported. To save these sheets, press START again and choose Export & Finish at Manual Review (pressing START again redraws them, so export from this run)." + (splitPlan ? splitStoppedNote() : ""));
            });
            return;
          }
          if (stepByStep && !safeTest) {
            if (typeof window.confirm === "function" && !window.confirm("Drawn: " + (drawOut.message || "") + "\n\n" + (drawSequential ? "Press OK to finish, Cancel to stop here (sheets are drawn and saved — the saved files stand)." : "Press OK to Export the files, Cancel to stop here (sheets are drawn, not exported)."))) { stopRun(drawSequential ? "Stopped after Draw — sheets are drawn and saved to the output folder; those files stand. Press START again for the full run." + (splitPlan ? splitStoppedNote() : "") : "Stopped after Draw — sheets are drawn but not exported. Press START again for the full run." + (splitPlan ? splitStoppedNote() : "")); return; }
            log("Step-by-step: continuing to Export.");
          }
          doExport(null, drawOut.sheets);
        }, { label: "Draw" });
          } catch (e) {
            finish({ ok: false, message: "Host bridge dead - the panel cannot reach Illustrator. Reload the panel and check Illustrator is open, then press START again." });
          }
        });
      }, { label: "Pack" });
        } catch (e) {
          finish({ ok: false, message: "Host bridge dead - the panel cannot reach Illustrator. Reload the panel and check Illustrator is open, then press START again." });
        }
      });
    }
    stagedChunk();
    } // end proceedAfterPartsCheck()
    } // end proceed()
  }
  on("btnStartEngine", "click", function () { startRun(null); });
  on("btnSafeTest", "click", function () { startRun({ safeTest: true }); });
  /* v3.8.6 (CRASH LOG): "Open log" asks the host to open the Desktop
     crash log (the panel cannot open files itself). The run card's
     minimise/close buttons, and the Settings checkbox that turns the
     crash log on/off (remembered).
     v3.9.85 (deep audit D13, Phase 2 fix 21): a failed "Open log" used
     to say nothing visible — the failure path only called log(), which
     writes to the Command Center, hidden by default, so the click
     looked dead (no log file yet, log folder unreachable, bridge
     error). Now a failure says so on the status line in plain words,
     naming what failed and the log path, so the operator can open the
     file themselves; a success says so on the status line too, like
     "Open output folder" already does. The log() lines are kept. The
     run card is deliberately NOT used: it is hidden outside a run, and
     showing it for a log-open failure would mislabel its state. What
     "Open log" does on success, the log paths and the logging health
     flags (v3.9.32) are unchanged. A bridge throw (evalScript itself
     throwing) is a bridge error too, so the call is wrapped and reports
     the same way instead of dying silently. */
  on("btnOpenLog", "click", function () {
    var openLogFailed = function (reason) {
      var text = "Could not open the log — " + reason;
      if (text.charAt(text.length - 1) !== ".") text += ".";
      text += " Open " + M1_LOG_PATH + " yourself.";
      setStatus(text, 0);
      log("Could not open the crash log: " + reason);
    };
    try {
      callJsx("M1JerseyOpenLog", {}, function (out) {
        if (out && out.ok) {
          setStatus(out.message || "Crash log opened.", 0);
          log(out.message || "Crash log opened.");
        } else {
          var reason = (out && out.message) ? out.message : "bridge unavailable";
          /* The host's catch already says "Could not open the crash
             log: <err>" — strip that prefix so the status line does
             not repeat it ("Could not open the log — Could not open
             the crash log: ..."). */
          if (reason.indexOf("Could not open the crash log: ") === 0) reason = reason.substring("Could not open the crash log: ".length);
          openLogFailed(reason);
        }
      });
    } catch (e) {
      openLogFailed("bridge unavailable" + (e && e.message ? ": " + e.message : ""));
    }
  });
  var minBtn = el("btnRunCardMin"), closeBtn = el("btnRunCardClose");
  if (minBtn) minBtn.addEventListener("click", function () { runCardMinimised = !runCardMinimised; applyRunCardMin(); });
  if (closeBtn) closeBtn.addEventListener("click", hideRunCard);
  /* v3.9.36 (retry-failed chunks): the run card's Retry button re-runs
     only the failed chunk(s) — it calls the resume closure the failed
     run armed (retryState), never a full START. With no retry armed the
     button is hidden and the click does nothing. */
  var retryBtn = el("btnRunCardRetry");
  if (retryBtn) retryBtn.addEventListener("click", function () { if (retryState && retryState.resume) retryState.resume(); });
  /* v3.10.3 (mid-run Cancel): the run card's Stop button sets the
     cancel flag — requestRunCancel guards on `running`, so a click
     with no run in progress does nothing even if the button is ever
     shown outside a run. */
  var stopBtn = el("btnRunCardStop");
  if (stopBtn) stopBtn.addEventListener("click", function () { requestRunCancel(); });
  var logBox = el("chkCrashLog");
  if (logBox) {
    logBox.checked = loggingOn;
    logBox.addEventListener("change", function () {
      loggingOn = logBox.checked;
      store("m1jersey_logging", loggingOn);
      if (!loggingOn) { try { callJsx("M1JerseyLog", { stage: "Panel", text: "Crash logging turned OFF in Settings.", logging: false }, function () {}); } catch (e2) {} hideRunCard(); }
      log("Crash log " + (loggingOn ? "ON — runs are recorded to " + M1_LOG_PATH + "." : "OFF — runs are no longer recorded to the Desktop log file."));
    });
  }
  /* v3.8.3: Step-by-step checkbox — the run pauses after Pack and after
     Draw, so you can see exactly which stage Illustrator reaches. */
  var stepBox = el("chkStepByStep");
  if (stepBox) stepBox.addEventListener("change", function () {
    stepByStep = stepBox.checked;
    store("m1jersey_step_by_step", stepByStep); // v3.8.96 (S4-L3): Step-by-step survives a reload
    log("Step-by-step run " + (stepByStep ? "ON — the run will pause after Pack and after Draw, so you can see which stage Illustrator reaches." : "OFF."));
  });

  /* v3.8.4: Active Panel card — six part checkboxes (Front, Back, Sleeve
   * Half/Full L/R). Per run only, reset to all ON on fresh load (v3.7
   * rule, kept). The scan only ticks parts ON, never OFF — see scanDocument. */
  [["chkApFront", "front"], ["chkApBack", "back"], ["chkApSleeveLHalf", "sleeveLHalf"], ["chkApSleeveRHalf", "sleeveRHalf"], ["chkApSleeveLFull", "sleeveLFull"], ["chkApSleeveRFull", "sleeveRFull"], ["chkApKidsSleeve", "kidsSleeve"]].forEach(function (pair) {
    var box = el(pair[0]);
    if (!box) return;
    /* v3.10.113 (DC-P3-31, deep check): Kids Sleeve starts OFF, not ON like the other six - the host has no kids-sleeve design role yet, so ON with no kids design read would warn on every kids run. The operator turns it ON when they have a kids sleeve design; OFF keeps the standing rule (kids players get the adult sleeve design). */
    box.checked = (pair[1] === "kidsSleeve") ? false : true;
    box.addEventListener("change", function () {
      activeParts[pair[1]] = box.checked;
      /* v3.8.5 (P-M1): a hand tick is remembered — Re-scan keeps it —
         and the label re-renders, so an ON part stops looking OFF. */
      manualParts[pair[1]] = true;
      renderActiveCard();
      log("Active Panel: " + PART_LABELS[pair[1]] + " " + (activeParts[pair[1]] ? "ON" : "OFF") + " for this run (hand-ticked — kept on Re-scan).");
      scheduleFabricEstimate();
    });
  });
  /* v3.7: Command Center filters — semicolon commands for the NEXT run. */
  on("btnApplyFilters", "click", function () {
    var parsed = parseRunFilters(el("txtCmdFilters").value);
    runFilters = parsed.filters; ignoredFilters = parsed.ignored;
    renderFiltersLine(); renderTable(); scheduleFabricEstimate();
    log("Command Center filters: " + (runFilters.length ? runFilters.map(function (f) { return f.label; }).join("; ") : "none") + (ignoredFilters.length ? " — ignored: " + ignoredFilters.join(", ") : ""));
  });
  on("btnClearFilters", "click", function () {
    el("txtCmdFilters").value = ""; runFilters = []; ignoredFilters = [];
    renderFiltersLine(); renderTable(); scheduleFabricEstimate();
    log("Command Center filters cleared.");
  });
  /* v3.8.47 (idea (6)): Copy log sits next to the filter buttons, above
     the log it copies. */
  on("btnCopyLog", "click", function () { copyRunLog(); });
  renderFiltersLine();
  /* v3.7: Media Control inputs — remembered, gap feeds the packing.
   * v3.8.4: the inputs now live in the floating Media Control card.
   * Editing a value by hand clears its "from file" flag — the stored
   * value takes over. The old Canvas on/off checkbox is gone (its job
   * is the "Reuse my artboard as first sheet" checkbox). */
  applyMediaInputs();
  ["numMediaWidth", "numMediaGap", "numGapTop", "numGapRight", "numGapBottom", "numGapLeft", "numMediaSheetLen", "numCollarQty", "numCollarLen", "numCollarGap", "numNeckQty", "numNeckGap", "numCuffQty", "numCuffGap", "numRibQty", "numRibGap"].forEach(function (id) {
    var e = el(id);
    if (!e) return;
    e.addEventListener("change", function () {
      var key = { numMediaWidth: "width", numMediaGap: "gap", numGapTop: "gapTop", numGapRight: "gapRight", numGapBottom: "gapBottom", numGapLeft: "gapLeft", numMediaSheetLen: "sheetLen", numCollarQty: "collarQty", numCollarLen: "collarIn", numCollarGap: "collarGap", numNeckQty: "neckQty", numNeckGap: "neckGap", numCuffQty: "cuffQty", numCuffGap: "cuffGap", numRibQty: "ribQty", numRibGap: "ribGap" }[id];
      var v = parseFloat(e.value);
      if (key === "gap") {
        if (isNaN(v)) { mediaSettings.gapUserSet = false; settings.media = mediaSettings; saveSettings(); applyMediaInputs(); renderMedia(); scheduleFabricEstimate(); return; } /* v3.8 (M11): a NaN gap is not sent as 0 — and the estimate still re-runs, so the fabric line stops showing the old user gap. v3.8.5 (P-M4): the media list re-renders too, so it stops showing the old gap. */
        v = Math.max(0, Math.min(2, gapUnitToIn(v)));
        mediaSettings.gapUserSet = true; /* the user set a gap — send it */
      }
      /* v3.10.27 (W8): the per-side gaps and the accessory gaps are
         typed in the current GAP unit and converted to inches first,
         like the single gap above — 1.27 cm lands at 0.5 in. The
         per-side gaps clamp 0–2 in, the accessory gaps 0–5 in. */
      /* v3.10.75 (P2-B5, section audit): a cleared side is UNSET (NaN),
         not 0 — effectivePackGapIn and the host packer both fall back
         to the engine default for an unset Right/Bottom (0.5
         Classic/Nesting, 0.25 Canvas/Max Fill) and to 0 for an unset
         Top/Left margin, so a cleared side must stay unset through the
         intake. Storing 0 made Classic's effective gap 0 and the length
         suggestion understate by 0.5 in x players. Like the single gap
         above (NaN -> gapUserSet=false), the cleared side is stored
         unset, the field re-renders empty, and the estimate re-runs. */
      if (key === "gapTop" || key === "gapRight" || key === "gapBottom" || key === "gapLeft") {
        if (isNaN(v)) { mediaSettings[key] = NaN; settings.media = mediaSettings; saveSettings(); applyMediaInputs(); renderMedia(); scheduleFabricEstimate(); return; }
        v = Math.max(0, Math.min(2, gapUnitToIn(v)));
      }
      if (key === "collarGap" || key === "neckGap" || key === "cuffGap" || key === "ribGap") { v = Math.max(0, Math.min(5, isNaN(v) ? 0 : gapUnitToIn(v))); }
      if (key === "collarIn") { v = Math.round(Math.min(220, Math.max(0, isNaN(v) ? 0 : arrangeUnitToIn(v))) * 10) / 10; } /* v3.8.85 (S4-M8): the collar length in inches — 0 means no accessories sheet; the host clamps it the same way, so a stored value outside 0–220 can never disagree. v3.9.75 (D5): typed in the current preview unit, converted to inches first. v3.10.95 (H3-P3-6, section audit): tightened 600 -> 220, the sheet-length HARD MAX, with the host validation and the host downstream clamp. */
      if (key === "width") { if (isNaN(v)) { applyMediaInputs(); renderFabricRow(); return; } /* v3.10.78 (P3-B4): empty — put the stored width back, like the fabric-row handler already does */ v = Math.round(Math.min(120, Math.max(24, arrangeUnitToIn(v))) * 10) / 10; mediaSettings.widthFromFile = false; }
      if (key === "sheetLen") { if (isNaN(v)) { applyMediaInputs(); renderFabricRow(); return; } /* v3.10.78 (P3-B4): empty — put the stored length back, like the fabric-row handler already does */ v = setSheetLenIn(arrangeUnitToIn(v)); } /* v3.9.18: the sheet-length cap — 10–220 in, default 220 (the original's Canvas cap); the fabric estimate depends on it, so it re-runs like the gap. v3.9.75 (D5): typed in the current preview unit, converted to inches first. v3.10.27 (W8): through the shared helper now — the Fabric length input writes the same setting. */
      if (key === "neckQty") mediaSettings.neckFromFile = false;
      if (key === "cuffQty") mediaSettings.cuffFromFile = false;
      if (key === "ribQty") mediaSettings.ribFromFile = false;
      /* v3.8.5 (P-M3): hand-edited fields are remembered for Re-scan. */
      if (key === "width" || key === "neckQty" || key === "cuffQty" || key === "ribQty") manualMedia[key] = true;
      /* v3.10.141 (seventh re-pass P3-10): accessory quantities are
         clamped here, like every other media field in this handler -- a
         typed -1/999/2.7 used to reach the field, the payload and the
         disk with no clamp at all. */
      if (key === "collarQty" || key === "neckQty" || key === "cuffQty" || key === "ribQty") v = m1SaneQty(v);
      mediaSettings[key] = isNaN(v) ? 0 : v;
      settings.media = mediaSettings; saveSettings();
      /* v3.10.10 (P-B1): the Media width IS the fabric width — typing
         here moves the roll width too, so the run packs to the number
         on screen. */
      if (key === "width") { settings.rollWidthIn = mediaSettings.width; settings.media = mediaSettings; saveSettings(); renderFabricRow(); }
      if (key === "sheetLen") renderFabricRow(); /* v3.10.27 (W8): the Fabric length input follows the Sheet length, like the width follows the fabric row */
      /* v3.8.5 (P-M4): write the clamped stored value back into the
         input, so the field never shows a value the panel did not store. */
      applyMediaInputs();
      renderMedia();
      if (key === "gap" || key === "gapTop" || key === "gapRight" || key === "gapBottom" || key === "gapLeft" || key === "sheetLen" || key === "width") scheduleFabricEstimate(); /* v3.10.10 (P-B1): a width change re-runs the estimate, like the fabric row does */
    });
  });
  /* v3.10.27 (W8): the [In|cm] segmented buttons + the Per-side gaps
     checkbox. The size segs (Media Control pair + fabric row) share
     ONE setting — previewUnit — so a click on either re-renders both
     cards in the new unit, exactly like the preview's own unit
     buttons. The gap seg has its own setting, gapUnit. Ticking
     Per-side gaps hides the single Gap input and shows the 2x2 grid,
     starting the four sides from the single gap the user already had;
     unticking keeps the four values stored. v3.10.54 (P3-B1): the four
     sides are seeded from the single gap only on the FIRST tick
     (gapPerSideSeeded) — re-ticking restores the stored sides instead
     of overwriting them. */
  document.querySelectorAll(".size-seg").forEach(function (seg) {
    seg.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null;
      if (!b) return;
      setSizeUnitSeg(b.getAttribute("data-u"));
    });
  });
  var gapSeg = el("gapSeg");
  if (gapSeg) gapSeg.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b) return;
    gapUnit = b.getAttribute("data-u");
    store("m1jersey_gap_unit", gapUnit);
    applyMediaInputs();
  });
  var chkPS = el("chkPerSide");
  if (chkPS) chkPS.addEventListener("change", function () {
    mediaSettings.gapPerSide = chkPS.checked;
    /* v3.10.54 (P3-B1): seed the four sides from the single gap only the
       FIRST time per-side gaps are ever ticked (gapPerSideSeeded) —
       re-ticking used to overwrite the stored sides with the single gap,
       silently wiping edits (Gap 0.5, Top 1.5, untick, re-tick → Top back
       to 0.5). Once seeded, the stored sides survive untick and come back
       on re-tick; the single gap never overwrites them again. */
    if (chkPS.checked && !mediaSettings.gapPerSideSeeded) {
      mediaSettings.gapTop = mediaSettings.gap;
      mediaSettings.gapRight = mediaSettings.gap;
      mediaSettings.gapBottom = mediaSettings.gap;
      mediaSettings.gapLeft = mediaSettings.gap;
      mediaSettings.gapPerSideSeeded = true;
    }
    settings.media = mediaSettings; saveSettings();
    applyMediaInputs();
    scheduleFabricEstimate();
  });
  /* v3.9.58: the Fabric row — picking a fabric fills the width with
     its suggested cuttable width; typing a width switches the picker
     back to Custom. Either way the number is saved and the fabric
     estimate re-runs, so the suggestion list always packs to the width
     on screen. */
  (function () {
    var w = el("numFabricWidth"), s = el("selFabricType");
    if (w) w.addEventListener("change", function () {
      var v = parseFloat(w.value);
      if (isNaN(v)) { renderFabricRow(); return; } /* not a number — put the stored width back */
      /* v3.9.75 (D5): the typed value is in the current preview unit —
         convert to inches before clamping, so 160 cm lands at 63.0 in
         instead of being silently clamped to 24 in. */
      settings.fabricType = ""; /* a typed number is Custom — set BEFORE the width save below, so the stored copy holds Custom, not the old fabric */
      setFabricWidthIn(arrangeUnitToIn(v)); /* v3.10.10 (P-B1): typing here moves the Media width too */
      renderFabricRow(); applyMediaInputs(); scheduleFabricEstimate();
    });
    var fl = el("numFabricLen");
    if (fl) fl.addEventListener("change", function () {
      var v = parseFloat(fl.value);
      if (isNaN(v)) { renderFabricRow(); return; } /* not a number — put the stored length back */
      /* v3.10.27 (W8): the Fabric length input is the second writer of
         the sheet length — same setting as Media Control's Sheet
         length, typed in the current preview unit. */
      setSheetLenIn(arrangeUnitToIn(v));
      renderFabricRow(); applyMediaInputs(); scheduleFabricEstimate();
    });
    if (s) s.addEventListener("change", function () {
      var info = fabricTypeInfo(s.value);
      if (!info) { settings.fabricType = ""; saveSettings(); renderFabricRow(); return; } /* Custom — width untouched */
      settings.fabricType = s.value;
      setFabricWidthIn(info.width); /* v3.10.10 (P-B1): the picked fabric's width moves the Media width too */
      renderFabricRow(); applyMediaInputs(); scheduleFabricEstimate();
    });
  })();
  renderFabricRow();
  /* v3.8.4: scan the open document once on load — the Active Panel
   * card and the Media Control card are filled from the file. If the
   * host does not answer (or no document is open) the scan just says so
   * and every part stays ON; the panel never blocks on it. */
  scanDocument(true);

  /* v3.7: Size Presets, Size Grading. v3.9.55: Clear all — the same as
     the CSV Creator menu's Clear all (roster empty, status "Cleared."). */
  on("btnClearAll", "click", function () { roster = []; selectedRow = -1; /* v3.10.84 (P2-B12, section audit): Clear all must reset the selection too — the next blank row rendered with the selected-row class. */ renderTable(); setStatus("Cleared.", 0); scheduleFabricEstimate(); });
  on("btnSizePresets", "click", openSizePresets);
  on("btnSizeGrading", "click", openSizeGrading);

  scheduleFabricEstimate();
});
// ===== END SECTION: Init + event wiring =====
