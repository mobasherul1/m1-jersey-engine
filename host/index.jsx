/* ===== SECTION MAP (v3.9.1) =====
 * Every logical section in this file is marked with a
 * "// ===== SECTION: <name> =====" comment at its start and a
 * "// ===== END SECTION: <name> =====" comment at its end, so a
 * fix can stay inside its own section. Sections:
 * 1. Header + version
 * 2. ES3 polyfills
 * 3. JSON helper + size / sheet constants
 * 4. Manual layer mapping by role
 * 5. Tolerant name matching + JERSEY_* aliases
 * 6. Note-tag bindings + climb-to-clipped-parent
 * 7. Run-report helpers (warnings, skips, misses)
 * 8. Size normalisation + player filters
 * 9. Run state + document helpers
 * 10. Folder picker
 * 11. MapRole
 * 12. GetMapping
 * 13. ScanDocument
 * 14. OpenOutput + UndoRun
 * 15. Local date helper
 * 16. Crash-proof diagnostic log
 * 17. Canvas probe + rect validation
 * 18. Selected-design reading
 * 19. Selected designs + templates + ReadDesign
 * 20. Piece building
 * 21. Run-input validation (v3.9.80)
 * 22. Pure shelf packing
 * 23. Engines (Classic / Canvas / Max Fill)
 * 24. Per-sheet player assignment
 * 25. Media Control rendering + accessories plan
 * 26. Staged pipeline: pack
 * 27. Sheet placement + draw
 * 28. Export copy + vector save
 * 29. Run reports + accessories export
 * 30. Export internal + file naming
 * 31. Auto-split into multiple runs
 * 32. One-sheet-at-a-time export
 * 33. Public entry points
 * 34. Lite E. engine (v3.9.95)
 * 35. Crash-log host calls
 * ===== END SECTION MAP ===== */

// ===== SECTION: Header + version =====
// M1 Jersey Engine v3.10.147 — free forever, for everyone. No print pool, no
// licence, no machine lock, no monthly reset, no counter that can lock the
// panel. There is no code path anywhere in this file that refuses a run
// because of a print count, a date, or a licence — the run ledger only
// counts what has already been printed, and it never gates a run.
// Built from the original panel (zip mock UI) + the thin-client function list,
// rebuilt locally: no licence server, no machine ID, no API key, no Tesseract
// dependency at run time, no Node CEF flags. The real server engine was never
// in the original files, so packing here is original packing written
// from scratch — honest numbers, computed live, never hardcoded.
// Pipeline: M1JerseyPing (host-liveness check, no document access) ->
// M1JerseyPack (plan) -> M1JerseyDraw (artboards) ->
// M1JerseyExport (files). M1JerseyRun does all three in one call.
// M1JerseyDryRun packs without touching the document, for the fabric estimate.
// M1JerseySimulate dry-runs all four engines for the mode suggestion.
// Blood = the player's BLOOD GROUP (A+, B-, O+, AB+ …) from the CSV.
// It is printed above the name and number on the FRONT and BACK pieces.
// (v3.8, M1: in design mode the name/number live on the BACK piece, so
// blood prints above the name on the BACK — above the back piece when the
// design has no name frame — and above the front piece too.)
// It never changes piece size or fabric — it is text on the jersey.
// Called from the panel as: M1JerseyPack(JSON.stringify(payload)) etc.

/* v3.8.87 (S4-M10 / Deep #2): the host version the liveness ping
   reports. The panel logs it on every run ("Host alive: … host
   v3.9.14"), so a live RunLog names exactly which host answered. */
var M1_HOST_VERSION = "3.10.147";

// ===== END SECTION: Header + version =====
// ===== SECTION: ES3 polyfills =====
// ---- v3.8.2: ES3 polyfills — LIVE BUG FIX (NEVER REMOVE THIS BLOCK) -------
// Adobe ExtendScript (the language Illustrator runs .jsx in) is ECMAScript 3:
// it has NO native JSON object. This file called JSON.parse() at every entry
// point (Pack, DryRun, Simulate, Draw, Run, OpenOutput...), so in a real
// Illustrator every one of those calls threw "JSON is undefined" — Md. saw
// it as "Status: Error: Pack error: JSON is undefined" at START (v3.8.1).
// The Node test harness never caught it because Node HAS a native JSON.
// The panel side (Chromium/CEF) is fine — only the host needs this.
// Guarded, json2-style (Douglas Crockford, public domain): if a native JSON
// already exists (Node, a newer host) it is never replaced. The parser is
// a small recursive-descent parser, rewritten ES3-safe: no Object.keys,
// no Array.isArray, no regex features ES3 lacks, no self-reference to JSON.
// Also guarded polyfills for Object.keys, Array.prototype.indexOf and
// Array.prototype.map — the host uses all three (MapRole error path,
// Simulate failure path, array lookups) and they are ES5, so they are not
// guaranteed in ExtendScript either. Without this block the extension
// cannot run in Illustrator at all.
if (typeof JSON !== "object") { JSON = {}; }
if (typeof JSON.parse !== "function") {
  JSON.parse = function (text) {
    text = String(text);
    var at = 0, len = text.length;
    function error(msg) { throw new SyntaxError("JSON parse error: " + msg + " at position " + at); }
    function skipWhite() { while (at < len && text.charAt(at) <= " ") at++; }
    function parseString() {
      var str = "", c, hex, code;
      at++; // skip opening quote
      while (at < len) {
        c = text.charAt(at); at++;
        if (c === '"') return str;
        if (c === "\\") {
          if (at >= len) error("Unterminated escape");
          c = text.charAt(at); at++;
          if (c === "u") {
            hex = text.substr(at, 4);
            // v3.10.91 (H1-P-poly, section audit): all four chars must be
            // hex digits — parseInt("00zz", 16) is 0, not NaN, so the old
            // isNaN test let "\u00zz" through as a NUL instead of
            // throwing, while native JSON.parse rejects it.
            if (hex.length < 4 || !/^[0-9a-fA-F]{4}$/.test(hex)) error("Bad unicode escape");
            code = parseInt(hex, 16);
            if (isNaN(code)) error("Bad unicode escape");
            str += String.fromCharCode(code); at += 4;
          } else if (c === '"') str += '"';
          else if (c === "\\") str += "\\";
          else if (c === "/") str += "/";
          else if (c === "b") str += "\b";
          else if (c === "f") str += "\f";
          else if (c === "n") str += "\n";
          else if (c === "r") str += "\r";
          else if (c === "t") str += "\t";
          else error("Bad escape \\" + c);
        } else {
          if (c < " ") error("Control character in string");
          str += c;
        }
      }
      error("Unterminated string");
    }
    function parseNumber() {
      var start = at, hasExpDigit = false;
      if (text.charAt(at) === "-") at++;
      // v3.10.91 (H1-P-poly, section audit): an integer part is required
      // — "-.5" used to fall through to the fraction branch and parse as
      // -0.5, while native JSON.parse rejects it (a number is int, then
      // optionally frac, then optionally exp).
      if (!(text.charAt(at) >= "0" && text.charAt(at) <= "9")) error("Bad number");
      if (text.charAt(at) === "0") {
        at++;
        if (text.charAt(at) >= "0" && text.charAt(at) <= "9") error("Leading zero in number");
      } else {
        while (at < len && text.charAt(at) >= "0" && text.charAt(at) <= "9") at++;
      }
      if (text.charAt(at) === ".") {
        at++;
        if (!(text.charAt(at) >= "0" && text.charAt(at) <= "9")) error("Bad fraction");
        while (at < len && text.charAt(at) >= "0" && text.charAt(at) <= "9") at++;
      }
      if (text.charAt(at) === "e" || text.charAt(at) === "E") {
        at++;
        if (text.charAt(at) === "+" || text.charAt(at) === "-") at++;
        if (!(text.charAt(at) >= "0" && text.charAt(at) <= "9")) error("Bad exponent");
        while (at < len && text.charAt(at) >= "0" && text.charAt(at) <= "9") { at++; hasExpDigit = true; }
        if (!hasExpDigit) error("Bad exponent");
      }
      var num = parseFloat(text.substring(start, at));
      if (!isFinite(num)) error("Bad number");
      return num;
    }
    function parseArray() {
      var arr = [];
      at++; // skip [
      skipWhite();
      if (text.charAt(at) === "]") { at++; return arr; }
      while (true) {
        arr.push(parseValue());
        skipWhite();
        if (text.charAt(at) === "]") { at++; return arr; }
        if (text.charAt(at) !== ",") error("Expected ',' or ']' in array");
        at++; skipWhite();
      }
    }
    function parseObject() {
      var obj = {}, key;
      at++; // skip {
      skipWhite();
      if (text.charAt(at) === "}") { at++; return obj; }
      while (true) {
        skipWhite();
        if (text.charAt(at) !== '"') error("Expected string key");
        key = parseString();
        skipWhite();
        if (text.charAt(at) !== ":") error("Expected ':' in object");
        at++;
        obj[key] = parseValue();
        skipWhite();
        if (text.charAt(at) === "}") { at++; return obj; }
        if (text.charAt(at) !== ",") error("Expected ',' or '}' in object");
        at++;
      }
    }
    function parseValue() {
      skipWhite();
      if (at >= len) error("Unexpected end of input");
      var c = text.charAt(at);
      if (c === "{") return parseObject();
      if (c === "[") return parseArray();
      if (c === '"') return parseString();
      if (c === "-" || (c >= "0" && c <= "9")) return parseNumber();
      if (text.substr(at, 4) === "true") { at += 4; return true; }
      if (text.substr(at, 5) === "false") { at += 5; return false; }
      if (text.substr(at, 4) === "null") { at += 4; return null; }
      error("Unexpected character '" + c + "'");
    }
    var result = parseValue();
    skipWhite();
    if (at < len) error("Trailing characters");
    return result;
  };
}
// ===== END SECTION: ES3 polyfills =====
// ===== SECTION: JSON helper + size / sheet constants =====
function m1JsonQuoteString(s) {
  var out = '"', i, c, hex = "0123456789abcdef";
  s = String(s);
  for (i = 0; i < s.length; i++) {
    c = s.charAt(i);
    if (c === '"') out += '\\"';
    else if (c === "\\") out += "\\\\";
    else if (c === "\b") out += "\\b";
    else if (c === "\f") out += "\\f";
    else if (c === "\n") out += "\\n";
    else if (c === "\r") out += "\\r";
    else if (c === "\t") out += "\\t";
    else if (c < " ") out += "\\u00" + hex.charAt(c.charCodeAt(0) >> 4) + hex.charAt(c.charCodeAt(0) & 15);
    else out += c;
  }
  return out + '"';
}
if (typeof JSON.stringify !== "function") {
  JSON.stringify = function (value) {
    var type = typeof value, i, k, v, parts, out;
    if (value === null) return "null";
    if (type === "number") return isFinite(value) ? String(value) : "null";
    if (type === "boolean") return value ? "true" : "false";
    if (type === "string") return m1JsonQuoteString(value);
    if (type === "object") {
      if (Object.prototype.toString.call(value) === "[object Array]") {
        parts = [];
        for (i = 0; i < value.length; i++) {
          v = JSON.stringify(value[i]);
          parts.push(v === undefined ? "null" : v);
        }
        return "[" + parts.join(",") + "]";
      }
      out = [];
      for (k in value) {
        if (Object.prototype.hasOwnProperty.call(value, k)) {
          v = JSON.stringify(value[k]);
          if (v !== undefined) out.push(m1JsonQuoteString(k) + ":" + v);
        }
      }
      return "{" + out.join(",") + "}";
    }
    return undefined;
  };
}
if (typeof Object.keys !== "function") {
  Object.keys = function (obj) {
    if (obj === null || obj === undefined) throw new TypeError("Object.keys called on null or undefined");
    var keys = [], k;
    for (k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) keys.push(k);
    return keys;
  };
}
if (typeof Array.prototype.indexOf !== "function") {
  Array.prototype.indexOf = function (searchElement, fromIndex) {
    var len = this.length >>> 0, i = fromIndex | 0;
    if (i < 0) i = Math.max(len + i, 0);
    for (; i < len; i++) if (this[i] === searchElement) return i;
    return -1;
  };
}
if (typeof Array.prototype.map !== "function") {
  Array.prototype.map = function (callback, thisArg) {
    var len = this.length >>> 0, out = new Array(len), i;
    for (i = 0; i < len; i++) if (i in this) out[i] = callback.call(thisArg, this[i], i, this);
    return out;
  };
}

var M1_SIZES_IN = {
  // Adult body sizes in inches [width, length] — v3.9.69 (P1 size tables,
  // deep audit C-B1/d3): the original's verbatim preset rows, the same
  // table as M1_MASTER_BODY_IN and the panel's PRESET_BASE_ADULT [0..1]
  // (research: ~/workspace/jerseyengine-installer-analysis/
  // jersey-garment-sizes-2026-11-25.md §2 — the adopted table, corroborated
  // by factory charts within ~1 in and by the real Farhad file body raster
  // 22.0 x 31.0 in = XL). The old rounded rows ran 0.5–2 in short on length
  // (M 28 vs 29.5, L 29 vs 30.5, XL 29 vs 31, 6XL 32 vs 36) and flipped the
  // Classic strip decision (XL 2x29=58 fit a 60 in roll; verbatim 2x31=62
  // does not). The kids rows are NOT here — kids sizes come from the Size
  // Ratios box, never from this fallback (dimsFor throws for a kid with no
  // box row). Canonical names are the X forms (XXL, XXXL, XXXXL); the digit
  // forms 2XL/3XL/4XL and the long forms XXXXXL/XXXXXXL are kept as aliases
  // pointing at the same rows, so an old payload or saved list that
  // still says "3XL" keeps running instead of throwing "Unknown size".
  "XS": [18.2, 27.5], "S": [19.2, 28.5], "M": [20.2, 29.5], "L": [21.2, 30.5],
  "XL": [22.2, 31], "XXL": [23.2, 31.5], "XXXL": [24.2, 33], "XXXXL": [25.2, 34],
  "5XL": [26.2, 35], "6XL": [27.2, 36],
  "2XL": [23.2, 31.5], "3XL": [24.2, 33], "4XL": [25.2, 34],
  "XXXXXL": [26.2, 35], "XXXXXXL": [27.2, 36]
};
// v3.10.102 (DC-P1-1, deep check): verbatim Full-sleeve values for a
// 3-segment ratio row — the same values the panel's preset expansion
// derives from PRESET_BASE_ADULT / PRESET_BASE_KIDS. Adults carry only
// Full H (4th value, e.g. M 26.0, XL 28.6); kids carry Full H (7th
// value, e.g. 1Y 12.9, 8Y 19.4) and, for 8Y-14Y, Full W (8th value,
// e.g. 8Y 12.4). Keys are canonical sizes (m1NormSize output).
var M1_FULL_SLEEVE_H_IN = { "XS": 23.4, "S": 24.7, "M": 26, "L": 27.3, "XL": 28.6, "XXL": 29.9, "XXXL": 31.1, "XXXXL": 32.4, "5XL": 33.7, "6XL": 35 };
var M1_FULL_SLEEVE_KIDS_IN = { "1Y": [12.9], "2Y": [13.5], "3Y": [14.2], "4Y": [14.8], "5Y": [15.4], "6Y": [16.1], "7Y": [16.7], "8Y": [19.4, 12.4], "9Y": [18, 12.8], "10Y": [18.7, 13.3], "11Y": [19.3, 13.7], "12Y": [20, 12.2], "13Y": [22.6, 14.7], "14Y": [21.9, 15.6] };
function m1VerbatimFull3SegIn(sizeCanon, isKid, halfPair) {
  // Returns the verbatim Full pair in INCHES (the caller multiplies by
  // PT — PT is a local inside m1BuildPieces, not a top-level global).
  if (isKid) {
    var k = M1_FULL_SLEEVE_KIDS_IN[sizeCanon];
    if (!k) return null;
    return [(k.length > 1 ? k[1] : halfPair[0]), k[0]];
  }
  var h = M1_FULL_SLEEVE_H_IN[sizeCanon];
  if (h == null) return null;
  return [halfPair[0], h];
}

// v3.9.18 (Category D): the sheet-length cap, modelled on the original's
// Media Control "Canvas 220" — the tallest a sheet may grow. Default
// 220 in: every observed original sheet is under it (fullest 213.08 in
// Nesting, ~216 in estimated for 03_L_M), and 220 in = 15,840 pt still
// fits under Illustrator's 16,383 pt canvas as a single artboard, so a
// full-length sheet can be built in a fresh document (one-sheet export).
// The panel sends the value from Media Control; an absent value (an old
// payload, a direct caller) means the default. Out of range is refused,
// like the roll width — never silently clamped to a different length.
var M1_SHEET_LENGTH_IN = 220;
/* v3.9.19 (Category D): the row/column-end filler. The original fills a
   leftover packing gap of >= 5 in with a solid black rectangle, sized to
   the gap and inset ~0.1 in (Nesting report §6: 19.78 x 6.71 in in 01_2XL,
   4 x 18.81 x 7.21 in in 02_XL, 43.8 x 11.2 in in 04_L_M, none on
   03_L_M — Classic needs none, its strip packs with almost no gaps). */
var M1_FILLER_MIN_IN = 5;      // a packing gap smaller than this stays blank
var M1_FILLER_INSET_IN = 0.1;  // the filler is inset ~0.1 in from the gap's edges on every side
/* v3.9.19 (Category D): the native 300 dpi size of the engine-created
   sleeve raster (Classic report §5, §12 — the kids remainder EPS: half
   5311 x 2579 px, full 5311 x 7641 px, both placed at native 300 dpi).
   Remainder sleeves are placed at this size, NOT at table size. */
var M1_NATIVE_SLEEVE_W_IN = 5311 / 300;        // 17.7033 in
var M1_NATIVE_SLEEVE_HALF_H_IN = 2579 / 300;   // 8.5967 in
var M1_NATIVE_SLEEVE_FULL_H_IN = 7641 / 300;   // 25.47 in
function m1SheetLengthIn(data) {
  /* v3.9.80 (P1 host validation, deep audit C-B13): a non-numeric sheet
     length used to fall back to the 220 in default silently (parseFloat
     NaN -> default) — "abc" ran as 220 in. Now it is refused naming the
     value; a missing value still means the default, and an out-of-range
     value still refuses with the existing words. */
  var raw = (data && data.sheetLengthIn != null) ? data.sheetLengthIn : null;
  if (raw == null || raw === "") return M1_SHEET_LENGTH_IN;
  var v = m1NumValue(raw);
  if (isNaN(v) || !isFinite(v)) throw new Error("Sheet length \"" + raw + "\" is not a number — use 10–220 inches.");
  if (v < 10 || v > 220) throw new Error("Sheet length must be 10–220 inches.");
  return v;
}
function m1FabricWidthIn(data) {
  /* v3.10.51 (H6-KnownP1c, section audit): ONE width under two names —
     the fabric width IS the media width (Md. 2026-11-29: "Fabric width
     is the media width, just different place so different name but
     they are the same"). The host reads that single width from
     data.media.width when present, falling back to data.rollWidthIn
     for payloads that never saw the panel (and to 63 in when neither
     is there). The panel forces the two equal, so shipped-panel runs
     pack exactly as before; a divergent payload now packs at the
     Media width. A present-but-unusable value (non-numeric, or 0)
     falls back the same way — the entry validation in m1BuildPieces
     refuses it first, naming Media width. */
  var m = (data && data.media && typeof data.media === "object") ? data.media : null;
  if (m && m.width != null && m.width !== "") {
    var mw = m1NumValue(m.width);
    if (mw) return mw;
  }
  if (data && data.rollWidthIn != null && data.rollWidthIn !== "") {
    var rw = m1NumValue(data.rollWidthIn);
    if (rw) return rw;
  }
  /* v3.10.110 (DC-P3-16, deep check): the no-width fallback was 60 in while the panel default is 63 in. */
  return 63;
}
// ===== END SECTION: JSON helper + size / sheet constants =====
// ===== SECTION: Manual layer mapping by role =====
// ---- v3.7: manual layer mapping by role ----------------------------------
// The guide's role buttons rename the selected Illustrator object to the
// engine's exact layer name. M1 names only — no original names, no licence.
var M1_ROLE_LAYER_NAMES = {
  FRONT: "M1_FRONT", BACK: "M1_BACK",
  SLEEVE_L_HALF: "M1_SLEEVE_L_HALF", SLEEVE_R_HALF: "M1_SLEEVE_R_HALF",
  SLEEVE_L_FULL: "M1_SLEEVE_L_FULL", SLEEVE_R_FULL: "M1_SLEEVE_R_FULL",
  COLOR_SOURCE: "M1_COLOR_SOURCE", NECK_RIB: "M1_NECK_RIB", CUFF_RIB: "M1_CUFF_RIB",
  SLEEVE_RIB: "M1_SLEEVE_RIB", SHORT_PANT: "M1_SHORT_PANT", TROUSER: "M1_TROUSER"
};
var M1_LAYER_TO_ROLE = {};
(function () { for (var k in M1_ROLE_LAYER_NAMES) M1_LAYER_TO_ROLE[M1_ROLE_LAYER_NAMES[k]] = k; })();
// ===== END SECTION: Manual layer mapping by role =====
// ===== SECTION: Tolerant name matching + JERSEY_* aliases =====
// ---- v3.8.46: tolerant name matching for the auto-scan + mapping ------
// Idea (4) from the ClipMask comparison (2026-11-20,
// ~/workspace/goals/m1-jersey-engine/hidden_files/
// clipmask-extension-comparison-2026-11-20.md §6(4)): the uploaded
// extension lowercased names and stripped spaces/underscores/hyphens
// before comparing (its norm(), host.jsx:17) and treated COLLER/NECK
// as aliases of COLLAR (host.jsx:18). M1 does the same, in its own
// names — the idea only, none of its code, branding or JERSEY_* naming:
//   - m1RoleNameKey strips spaces/underscores/hyphens and uppercases,
//     so "m1_front", "M1-Front" and "M1 Front" are the same name as
//     "M1_FRONT". m1TolerantRole returns the role for any spelling of
//     an M1_* name, or null. It is used ONLY where a name is READ as a
//     role — the scan, GetMapping and MapRole's duplicate check — never
//     to rewrite a stored name: MapRole still renames to the exact
//     canonical M1_* name, and the scan still reports the raw name it
//     matched. A near-miss is still a miss: "FRONTIER" keys to
//     "FRONTIER", never to "M1FRONT", and its plain-name token
//     "frontier" is not the token "front" either.
//   - The collar aliases live in the scan's neck-rib media count (the
//     scan reports no collar part — the six parts are front/back/
//     sleeves, and collar has no file source beyond the neck quantity):
//     COLLAR, COLLER and NECK are one neck word there (see
//     m1ScanNeckName, beside the scan), so a layer named "Coller",
//     "Collar" or "Neck" counts toward neckQty, as do "Collar Rib" /
//     "Coller Rib" (the old neck+rib rule is unchanged).
//   - ReadDesign's name-forced roles read tolerantly since v3.8.53
//     (M4) — "m1_front" forces FRONT like "M1_FRONT" — and consult the
//     note tag since v3.8.78 (S4-M1), at all three forced-role sites,
//     with the same name-wins precedence as the scan and GetMapping.
//   - v3.9.0 (Category B, item 1 — JERSEY_* read-only aliases, approved
//     by Md. 2026-11-21): the original's layer names, actually observed
//     in the recordings and Md.'s Farhad file (JERSEY_FRONT, JERSEY_BACK,
//     SLEEVE_L_H/R_H, SLEEVE_L_F/R_F, COLLAR_COLOR_SOURCE), are read as
//     the matching M1 roles — JERSEY_FRONT→FRONT, JERSEY_BACK→BACK,
//     SLEEVE_L_H→SLEEVE_L_HALF, SLEEVE_R_H→SLEEVE_R_HALF,
//     SLEEVE_L_F→SLEEVE_L_FULL, SLEEVE_R_F→SLEEVE_R_FULL,
//     COLLAR_COLOR_SOURCE→COLOR_SOURCE — through the same normalisation,
//     so "Jersey Front", "jersey_front" and "JERSEY-FRONT" match too,
//     and a near-miss ("JERSEYFRONTIER") still matches nothing. The
//     alias map is consulted AFTER the canonical map, so an M1_* name
//     always wins; it is read-only — no stored name is ever rewritten,
//     the scan reports the raw JERSEY_* name (source "JERSEY alias
//     name"), and MapRole still renames only on a click, only to the
//     canonical M1_* name.
//   - v3.9.3 (fill the gaps — Md. 2026-11-21): the last two observed
//     original names join the alias map — RIB_MASTER→SLEEVE_RIB (the
//     only observed RIB_MASTER is the small red rib bar at the bottom
//     of the left sleeve in Part 1, a sleeve rib by position, not a
//     neck rib; the generic rib word feeds M1's generic Rib(qty) count)
//     and ROUND_NECK_MASTER→NECK_RIB (the template's round-neck collar
//     piece; M1 has no collar part role — the collar has no file source
//     beyond the neck quantity — and a neck/collar-named item already
//     counts toward neckQty, so the round-neck collar is the neck rib).
//     Both are the closest M1 role, not a proven original rule: the
//     rib button clicked in Part 1 is not visible in the frame (so
//     CUFF_RIB cannot be ruled out from the click alone), and no rename
//     was ever observed for ROUND_NECK_MASTER — if Md. says otherwise,
//     the fix is one line each in M1_ROLE_ALIASES.
function m1RoleNameKey(name) {
  return String(name || "").replace(/[\s_-]+/g, "").toUpperCase();
}
var M1_TOLERANT_ROLE = {};
(function () { for (var k in M1_ROLE_LAYER_NAMES) M1_TOLERANT_ROLE[m1RoleNameKey(M1_ROLE_LAYER_NAMES[k])] = k; })();
var M1_ROLE_ALIASES = {
  JERSEY_FRONT: "FRONT", JERSEY_BACK: "BACK",
  SLEEVE_L_H: "SLEEVE_L_HALF", SLEEVE_R_H: "SLEEVE_R_HALF",
  SLEEVE_L_F: "SLEEVE_L_FULL", SLEEVE_R_F: "SLEEVE_R_FULL",
  COLLAR_COLOR_SOURCE: "COLOR_SOURCE",
  RIB_MASTER: "SLEEVE_RIB", ROUND_NECK_MASTER: "NECK_RIB"
};
var M1_TOLERANT_ALIAS = {};
(function () { for (var a in M1_ROLE_ALIASES) M1_TOLERANT_ALIAS[m1RoleNameKey(a)] = M1_ROLE_ALIASES[a]; })();
function m1AliasRole(name) {
  var r = M1_TOLERANT_ALIAS[m1RoleNameKey(name)];
  return r || null;
}
function m1TolerantRole(name) {
  var r = M1_TOLERANT_ROLE[m1RoleNameKey(name)];
  if (r) return r;
  return m1AliasRole(name);
}
function m1TolerantTemplate(name) {
  var k = m1RoleNameKey(name);
  if (k === "M1TEMPLATEHALF") return "M1_TEMPLATE_HALF";
  if (k === "M1TEMPLATEFULL") return "M1_TEMPLATE_FULL";
  return null;
}
function m1TolerantSkipName(name) {
  var k = m1RoleNameKey(name);
  return k === "M1NESTING" || k === "PRODUCTIONINFO" || k === "M1COLORSOURCE";
}
function m1RoleLabel(role) {
  return { FRONT: "Front", BACK: "Back", SLEEVE_L_HALF: "Sleeve L Half", SLEEVE_R_HALF: "Sleeve R Half",
    SLEEVE_L_FULL: "Sleeve L Full", SLEEVE_R_FULL: "Sleeve R Full", COLOR_SOURCE: "Colour source",
    NECK_RIB: "Neck rib", CUFF_RIB: "Cuff rib", SLEEVE_RIB: "Sleeve rib",
    SHORT_PANT: "Short pant", TROUSER: "Trouser" }[role] || role;
}
// ===== END SECTION: Tolerant name matching + JERSEY_* aliases =====
// ===== SECTION: Note-tag bindings + climb-to-clipped-parent =====
// ---- v3.8.45: note-tag bindings + climb-to-clipped-parent -------------
// Idea (3) from the ClipMask comparison (2026-11-20,
// ~/workspace/goals/m1-jersey-engine/hidden_files/
// clipmask-extension-comparison-2026-11-20.md §6(3)): the uploaded
// extension stored its bindings in item.note instead of renaming, and
// climbed from a selected inner object to the nearest clipped parent.
// M1 does BOTH, in its own names — the idea only, none of its code,
// branding or JERSEY_* naming:
//   - MapRole still renames the selection to the M1_* name (visible in
//     the Layers panel, as before) AND writes M1_BIND:<ROLE> into the
//     item's note, MERGED with any existing note text — never overwriting
//     it, never duplicating the tag. (The uploaded ext overwrote the
//     whole note — M1 does not copy that flaw.)
//   - GetMapping finds a tagged item even when its layer name was changed
//     afterwards, so a binding survives a rename and a reopen (the note
//     persists in the .ai file).
//   - MapRole climbs from a selected inner object to the nearest clipped
//     parent GroupItem (GroupItem.clipped, the DOM's own marker — the
//     same marker m1ClipPathOf uses) and maps that parent.
// One source of truth when name and tag disagree: the NAME wins when it
// is a valid M1_* role name; the tag is consulted only when the name is
// not an M1_* name. So a group renamed M1_FRONT -> M1_BACK by hand is
// BACK (what the operator sees in the Layers panel), while a group
// renamed M1_FRONT -> "Front Panel" stays FRONT via its tag.
// Deliberate scope: the Active Panel auto-scan (M1JerseyScanDocument)
// matches by name AND by note tag since v3.8.51 (M2) — a mapped part
// renamed back to a plain name keeps its tag, and the scan finds it
// (source "note tag (M1_BIND:<ROLE>)"). The tag is consulted only when
// the name is not itself a valid M1_* role name, the same precedence
// GetMapping uses. ReadDesign's name-forced roles read tolerantly since
// v3.8.53 (M4) — "m1_front" forces FRONT like "M1_FRONT" — and consult
// the note tag since v3.8.78 (S4-M1), at all three forced-role sites
// (selected group, per-piece, sleeve side), with the same precedence;
// the scan's rib quantities are tag-fed since v3.8.78 too.
var M1_BIND_TAG = "M1_BIND:";
function m1NoteText(item) { var n = ""; try { n = item.note || ""; } catch (e) {} return String(n); }
function m1NoteHasTag(item, role) {
  var note = m1NoteText(item);
  /* Exact-token match on ";" segments, so M1_BIND:FRONT never matches
     M1_BIND:FRONT_PANEL or a longer token. */
  var parts = note.split(";");
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].replace(/^\s+|\s+$/g, "");
    if (p === M1_BIND_TAG + role) return true;
  }
  return false;
}
/* v3.8.48 (H1/L6): the LAST valid tag wins, not the first. One item
   holds exactly one role — MapRole strips the target's other-role tags
   before adding the new one — but a hand-written note can still carry
   two tags, and then the most recent mapping (the last tag) is the
   item's role, never the first. */
function m1NoteRole(item) {
  var note = m1NoteText(item);
  var parts = note.split(";");
  var found = null;
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].replace(/^\s+|\s+$/g, "");
    if (p.indexOf(M1_BIND_TAG) === 0) {
      var r = p.substring(M1_BIND_TAG.length);
      if (M1_ROLE_LAYER_NAMES[r]) found = r;
    }
  }
  return found;
}
function m1AddNoteTag(item, role) {
  try {
    if (m1NoteHasTag(item, role)) return false;
    var note = m1NoteText(item);
    /* v3.8.58 (L2): strip trailing ";" and whitespace before
       appending — a note ending in ";" ("shop note;") used to gain a
       doubled separator ("shop note;; M1_BIND:FRONT"). v3.8.70 (S3-L2):
       the strip is trailing ONLY — the original line also stripped the
       leading whitespace, so "  shop note" came back "shop note;
       M1_BIND:FRONT", silently rewriting the shop's own note text on
       every tag. A note of only separators is still emptied by the
       trailing strip alone, so it becomes just the tag; a ";" inside
       the note ("shop;note") is untouched. This matches v3.8.62 (L7),
       which keeps the other note segments byte-for-byte in
       m1RemoveNoteTag. */
    var trimmed = note.replace(/[;\s]+$/, "");
    item.note = trimmed ? trimmed + "; " + M1_BIND_TAG + role : M1_BIND_TAG + role;
    return true;
  } catch (e) { return false; }
}
function m1RemoveNoteTag(item, role) {
  /* v3.8.62 (L7): drop ONLY the tag segment, keeping the other
     segments byte-for-byte. The old code trimmed every segment and
     rejoined with "; ", so a note written "a;b" came back "a; b" —
     the shop's spacing was normalised on every replace. The tag
     segment itself is recognised by its TRIMMED form (the same
     exact-token match m1NoteHasTag uses); every other segment, empty
     ones included, is kept exactly as written and rejoined with the
     original ";". When the tag is absent the note is unchanged
     (split-then-join with ";" is identity), so the unguarded call in
     the replace loop is a no-op for a name-only duplicate. */
  try {
    var note = m1NoteText(item);
    var parts = note.split(";");
    var kept = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].replace(/^\s+|\s+$/g, "");
      if (p === M1_BIND_TAG + role) continue;
      kept.push(parts[i]);
    }
    item.note = kept.join(";");
    return true;
  } catch (e) { return false; }
}
/* Outermost clipped parent GroupItem above item (itself included when it
   already IS a clipped GroupItem), or null. Uses only the DOM's own
   marker (GroupItem.clipped) — never position, never shape. Guarded to
   30 parents, the same bound the idea source used.
   v3.8.49 (H2): the OUTERMOST clipped ancestor wins, not the nearest.
   Clip Groups can nest — a logo masked inside a masked front piece —
   and the nearest clipped group is then the inner logo mask, not the
   piece, so the climb keeps walking past inner clipped groups and
   returns the last one found. A parent-read failure keeps whatever was
   already found instead of losing it. */
function m1ClippedParentOf(item) {
  var cur = item, guard = 0, found = null;
  while (cur && guard < 30) {
    var tn = "";
    try { tn = cur.typename || ""; } catch (eT) {}
    if (tn === "GroupItem") {
      var cl = false;
      try { cl = (cur.clipped === true); } catch (eC) {}
      if (cl) found = cur;
    }
    try { cur = cur.parent; } catch (eP) { return found; }
    guard++;
  }
  return found;
}
/* Nearest clipped parent GroupItem above item (itself included), or
   null. v3.8.49 (H2): kept so MapRole can tell whether the climb passed
   an inner clipped group on its way to the outermost one — when it did,
   the mapping warns and names both groups. Same walk as
   m1ClippedParentOf, returning at the first clipped group found. */
function m1NearestClippedParentOf(item) {
  var cur = item, guard = 0;
  while (cur && guard < 30) {
    var tn = "";
    try { tn = cur.typename || ""; } catch (eT) {}
    if (tn === "GroupItem") {
      var cl = false;
      try { cl = (cur.clipped === true); } catch (eC) {}
      if (cl) return cur;
    }
    try { cur = cur.parent; } catch (eP) { return null; }
    guard++;
  }
  return null;
}
// Warnings recorded by the last m1BuildPieces call that are NOT skips:
// unparseable blood groups (L23), unknown filter types (M5). They are
// reported in the DryRun/Simulate/Pack JSON so the panel can log them.
// ===== END SECTION: Note-tag bindings + climb-to-clipped-parent =====
// ===== SECTION: Run-report helpers (warnings, skips, misses) =====
var M1_LAST_WARNINGS = [];
/* v3.10.1 (text-width >125% warning, top-5 item 2, Automator guide Step 7
   setText): the guide measures a text frame's visibleBounds width before
   and after the contents change and logs WARN when the new text is over
   125% of the original. M1 re-centres text after a change (v3.9.48) but
   never told the user a long name no longer fits its slot — so m1SetText
   now measures too, when the caller names the frame (label). The limit
   is the guide's number, exactly 125% — warn only, never refuse, never
   shrink, never re-centre differently. Warnings collect here per run
   (reset in m1LogInit) and drain into run.warnings at the end of
   m1DrawSheetInto, so they reach the panel the same way other run
   warnings do; the m1Log WARN line reaches both log files at once. */
var M1_TEXT_WIDTH_WARN_PCT = 125;
var M1_TEXT_WIDTH_WARNINGS = [];
var M1_LAST_IGNORED_FILTERS = [];
function m1UnknownFilters(filters) {
  var known = { ONLY_KIDS: 1, ONLY_ADULTS: 1, ONLY_HALF: 1, ONLY_FULL: 1, SIZE_OFF: 1 }, out = [];
  for (var i = 0; i < (filters || []).length; i++) {
    var t = filters[i] && filters[i].type;
    if (t && !known[t] && out.indexOf(t) < 0) out.push(t);
  }
  return out;
}
// Skips recorded by the last m1BuildPieces call (disabled rows, filtered-out
// players, excluded players, parts switched OFF). The completion diagnosis
// is built from this list — it is computed from the run, never hardcoded.
var M1_LAST_SKIPS = [];
function m1MissesJson(list) {
  var out = [];
  for (var i = 0; i < (list || []).length; i++) {
    var m = list[i];
    out.push('{"name":"' + m1JsonEscape(m.name || "") + '","num":"' + m1JsonEscape(m.num == null ? "" : String(m.num)) +
      '","reason":"' + m1JsonEscape(m.reason || "") + '"}');
  }
  return "[" + out.join(",") + "]";
}
function m1RenderedPlayers(pieces) {
  var seen = {}, n = 0;
  for (var i = 0; i < pieces.length; i++) if (!seen[pieces[i].player]) { seen[pieces[i].player] = true; n++; }
  return n;
}
// ===== END SECTION: Run-report helpers (warnings, skips, misses) =====
// ===== SECTION: Size normalisation + player filters =====
// v3.8.12 (H4): alias sizes normalised to canonical (2XL -> XXL, 3XL -> XXXL,
// 4XL -> XXXXL, XXXXXL -> 5XL, XXXXXXL -> 6XL), mirroring the panel's normSize —
// a SIZE_OFF filter typed as "3XL" must match players stored as "XXXL".
// v3.9.39: the Automator's 1XL/1X/2X/3X/4X/5X spellings too, mirroring the
// panel's normSize — a SIZE_OFF filter typed as "3X" must match XXXL players.
// v3.10.47 (H1-N1, section audit): TRIM first — "M " used to survive as
// "M " and throw "Unknown size M ", and a padded ratio key (" 5Y ") never
// matched its player. (ExtendScript has no String.trim, so the trim is
// the same leading/trailing-whitespace replace m1ExclusionKey uses.)
function m1NormSize(s) { s = String(s || "").replace(/^\s+|\s+$/g, "").toUpperCase();
  if (s === "2XL") return "XXL"; if (s === "3XL") return "XXXL";
  if (s === "4XL") return "XXXXL"; if (s === "XXXXXL") return "5XL";
  if (s === "XXXXXXL") return "6XL";
  if (s === "1XL" || s === "1X") return "XL"; if (s === "2X") return "XXL";
  if (s === "3X") return "XXXL"; if (s === "4X") return "XXXXL";
  if (s === "5X") return "5XL"; return s; }
// Command Center filters (v3.7): which players does a filter list skip?
// Returns the reason, or null when the player is kept.
function m1FilterSkipReason(player, filters) {
  if (!filters || !filters.length) return null;
  // v3.10.47 (H1-N1, section audit): the kid test reads the CANONICAL size —
  // the raw size ("5y") failed /Y$/, so ONLY_KIDS filtered a kid OUT and
  // ONLY_ADULTS kept one in.
  var isKid = /Y$/.test(m1NormSize(player.size));
  // v3.10.91 (H1-R2b, section audit): the sleeve, normalised exactly as
  // m1ValidateRunInput does (trim, then case-insensitive "half"/"full")
  // — a lowercase "full" used to be filtered out by ONLY_FULL here while
  // validation kept it and the run drew Full sleeves, so the Pack log
  // counted a player it included.
  var sl = (player.sleeve == null) ? "" : String(player.sleeve).replace(/^\s+|\s+$/g, "").toLowerCase();
  for (var f = 0; f < filters.length; f++) {
    var fl = filters[f];
    if (fl.type === "ONLY_KIDS" && !isKid) return "Filtered out by ONLY KIDS";
    if (fl.type === "ONLY_ADULTS" && isKid) return "Filtered out by ONLY ADULTS";
    // v3.10.67 (H3-P2-1, section audit): a blank sleeve is Half (see
    // m1ValidateRunInput, which normalises it) — the filter must agree
    // with the builder even on a path that never validated, so "" counts
    // as Half here too, never as neither.
    if (fl.type === "ONLY_HALF" && sl !== "half" && sl !== "") return "Filtered out by ONLY HALF";
    if (fl.type === "ONLY_FULL" && sl !== "full") return "Filtered out by ONLY FULL";
    // v3.10.87 (H1-N1f, section audit): a SIZE_OFF filter with no size
    // must filter nothing — m1NormSize("") is "", so a size-less player
    // used to match it and come back "Filtered out -  SIZE OFF".
    if (fl.type === "SIZE_OFF" && m1NormSize(fl.size) !== "" && m1NormSize(player.size) === m1NormSize(fl.size)) return "Filtered out - " + m1NormSize(fl.size) + " SIZE OFF";
  }
  return null;
}
// One skip check for every player, used by both piece builders: a disabled
// row, a player excluded for this run (e.g. their design was not read), or
// a Command Center filter. Returns the reason, or null.
// v3.10.18 (H-B6): the exclusion key is built with the same normalisation
// as the duplicate-number key — name case-insensitive, number via
// m1DupNumKey (leading zeros stripped) — so a stale-index exclusion
// naming "01" for roster number "1", or "farhad" for "FARHAD", still
// skips its player. m1ExclusionKeyUnique uses the same key.
function m1ExclusionKey(name, num) {
  return String(name || "").replace(/^\s+|\s+$/g, "").toUpperCase() + "\u0000" + (num == null ? "" : m1DupNumKey(num));
}
function m1PlayerSkip(player, idx, data) {
  if (player.disabled) return "Disabled row - excluded from this run";
  if (data.excludedPlayers) for (var e = 0; e < data.excludedPlayers.length; e++) {
    var ex = data.excludedPlayers[e];
    if (ex.index === idx) return ex.reason || "Excluded from this run";
    /* v3.8.65 (S3-H2): the panel now sends exclusions on the EXPANDED
       index basis with a stable name+number key — but an entry whose
       index does not match (a stale or table-basis payload) still names
       its player by that key, so match on it when the key is non-empty
       and UNIQUE in this roster. Uniqueness is the guard: two players
       sharing a name+number are never skipped by key, only by index,
       so a duplicate can never be wrongly skipped. Bulk copies carry
       no name/number, so their key is empty and they match by expanded
       index only. */
    if (ex.name || ex.num) {
      var key = m1ExclusionKey(ex.name, ex.num);
      var pKey = m1ExclusionKey(player.name, player.num);
      if (key === pKey && m1ExclusionKeyUnique(key, data)) return ex.reason || "Excluded from this run";
    }
  }
  /* v3.10.125 (Use-design redesign, Md. 2026-12-03): a single-set run
     prints only the picked set — the other set's players are skipped
     with a simple log line, never refused. The checkbox never stops
     the engines from getting the design; it only picks the set. */
  /* v3.10.127 (third re-pass P3-2/P3-3): the gate takes only an
     exact "half"/"full" pick — any other value (wrong case, trailing
     space, true, a stray word) is ignored, never silently read as
     Half; and it applies only when design mode is on or the payload
     carries the ticked-box flag (singleSetGate) — a stale singleSet in
     a design-off payload can no longer drop players from a rectangle
     run. The flag is the panel's own signal: designPayload sends it
     exactly when the Single-set-only box is ticked. */
  var ss127 = (data.design && typeof data.design.singleSet === "string") ? data.design.singleSet : null;
  /* v3.10.130 (fourth re-pass P3-1): the gate used to demand strict
     === true on both arms, while design mode is truthy everywhere else
     in the host — enabled "yes" + singleSet "half" silently printed
     both sets. Truthy checks now, consistent with the rest of the
     host. The v127 contract is untouched: a bare shape without
     singleSetGate still does not gate, and unrecognised singleSet
     values are still ignored. */
  var gate127 = (ss127 === "half" || ss127 === "full") && data.design && (data.design.enabled || data.design.singleSetGate);
  if (gate127) {
    var wantFull127 = ss127 === "full";
    var isFull127 = player.sleeve === "Full";
    if (isFull127 !== wantFull127) return "Skipped \u2014 single-set run: " + (wantFull127 ? "Full" : "Half") + " only";
  }
  return m1FilterSkipReason(player, data.runFilters);
}
/* v3.10.127 (third re-pass P3-4): a skip is a single-set skip when its
   reason names the single-set run — the run header, the all-skipped
   refusal and the miss report all key on this one test. */
function m1IsSingleSetSkipReason(r) { return (r || "").indexOf("single-set run") >= 0; }
// v3.8.65 (S3-H2): a stable name+number key identifies its player only
// when exactly one roster row carries it. The result is cached on the
// payload object (freshly parsed per host call), so the roster is scanned
// once per key per call, not once per player.
function m1ExclusionKeyUnique(key, data) {
  if (!data._m1ExclKeyCache) data._m1ExclKeyCache = {};
  var cached = data._m1ExclKeyCache[key];
  if (cached !== undefined) return cached;
  var found = 0, roster = data.roster || [];
  for (var i = 0; i < roster.length; i++) {
    var p = roster[i];
    // v3.10.18 (H-B6): the roster side of the key is built with the
    // same normalisation as the exclusion side (m1ExclusionKey), so
    // "01"/"1" and "farhad"/"FARHAD" count as the same player here too.
    if (m1ExclusionKey(p.name, p.num) === key) { found++; if (found > 1) break; }
  }
  data._m1ExclKeyCache[key] = (found === 1);
  return found === 1;
}
// ===== END SECTION: Size normalisation + player filters =====
// ===== SECTION: Run state + document helpers =====
var M1_RUN = null;
/* v3.8.79 (S4-M2): the last run that was actually DRAWN — its sheets
   exist in the document. Pack only sets M1_RUN (a merely-packed run);
   only a successful Draw/Run updates this stash, and Undo or a Draw/Run
   failure after the first mutation clears it (the draw it pointed at is
   gone by then). The Draw catch restores M1_RUN from this stash, never
   from the merely-packed run — in the panel's Pack→Draw order the old
   prevRun stash held the new pack, not the last drawn run, so a failed
   bigger re-run stranded the previous good draw — and only when the
   stash belongs to the current document (a run drawn on another
   document is never restored here). */
var M1_DRAWN_RUN = null;
var M1_LAST_ITEMS = []; // items created by the last successful draw, any layer

function m1JsonEscape(s) {
  s = String(s == null ? "" : s);
  s = s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  // Escape every control character below 0x20 (covers \n \r \t \b \f …).
  s = s.replace(/[\x00-\x1F]/g, function (c) { return "\\u" + ("000" + c.charCodeAt(0).toString(16)).slice(-4); });
  return s;
}
// A packed run is only usable while its document is still open and active.
// Pack on doc A, switch to doc B, then Draw/Export must NOT touch doc A.
function m1RunIsCurrent(run) {
  if (!run || !run.doc) return false;
  try {
    if (app.documents.length === 0) return false;
    if (run.doc !== app.activeDocument) return false;
    for (var i = 0; i < app.documents.length; i++) if (app.documents[i] === run.doc) return true;
    return false;
  } catch (e) { return false; }
}
/* v3.10.108 (DC-P3-7, deep check): the ONE JSON parse for the five run
   entries (Pack, Run, DryRun, AutoLength, Simulate). A garbage payload
   used to leak the raw V8 SyntaxError text into the user message, so the
   operator saw engine internals instead of a refusal. Parse here and
   refuse in plain words instead, the same shape as the null-payload
   refusal — the entry's own catch still adds its prefix. */
function m1ParseRunJson(jsonStr) {
  try { return JSON.parse(jsonStr); } catch (eJ) { throw new Error("The run data is not valid JSON — check the roster and try again."); }
}

function m1Result(ok, message, extra) {
  /* v3.9.16: optional extra fragment (already-escaped ,"key":value) so a
     failure can carry a machine-readable flag (oneSheetFailed) without
     changing the message any existing check pins. */
  return '{"ok":' + (ok ? "true" : "false") + ',"message":"' + m1JsonEscape(message) + '"' + (extra || "") + '}';
}
/* v3.9.38 (from Md.'s JerseyAutomator v1.0 sanitizeFileName, logic.js):
   m1Clean is M1's sanitizeFileName — the single choke point for the only
   user-derived name in any file/folder path (data.folder → the client
   folder name, and the PDF export prefix, which is base + "-"). It
   already replaced the nine Windows-illegal characters with _ and
   trimmed spaces, but it passed control characters through (illegal in
   a Windows name), put no cap on length (a long Folder text plus the
   save path can pass Windows MAX_PATH and fail folder creation), and
   let a Windows-reserved base (CON, PRN, AUX, NUL, COM1–COM9, LPT1–
   LPT9) through unchanged. The Automator's rules are applied here, in
   its order: illegal chars → _, control chars stripped, leading /
   trailing spaces and dots trimmed, 120-char cap, reserved base
   prefixed with _. v3.10.89 (H1-N7, section audit): a dotted reserved base is prefixed too — the test reads the stem before the first dot, since Windows refuses CON with any extension. Normal names are byte-identical — T391 pins TEAM,
   TEAM_01_, Farhad Cup and the 15-player folder name unchanged. (The
   folder itself could never be exactly a reserved name — m1FolderName
   always appends _<total> — but the sanitiser no longer lets one
   through bare, so no future caller can write it raw either.) NOT
   applied, deliberately: '%' is legal in a Windows name (the Automator
   strips it; M1 keeps it), and internal whitespace is legal too, so it
   is kept, not collapsed. */
function m1Clean(s) {
  var c = String(s == null ? "" : s).replace(/[\/\\:*?"<>|]/g, "_").replace(/[\x00-\x1F]/g, "").replace(/^\s+|\s+$/g, "").replace(/^\.+|\.+$/g, "");
  if (c.length > 120) c = c.slice(0, 120).replace(/[\s.]+$/, "");
  /* v3.10.89 (H1-N7, section audit): Windows refuses a reserved base
     with ANY extension, so the test reads the stem before the first
     dot — "CON.txt", "COM1.txt" and "CON.foo.bar" are prefixed too,
     while "CONSOLE.txt", "COM10.txt" and "my.con" are untouched. */
  if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(c.split(".")[0])) c = "_" + c;
  return c || "TEAM";
}
function m1ResolveFolder(spec) {
  spec = String(spec || "Desktop/M1Jersey_Output");
  /* v3.10.90 (H1-N8, section audit): the bare word "Desktop" is the
     Desktop too — without this it fell through to new Folder("Desktop"),
     a relative folder that does not exist. Only the exact word matches;
     "Desktop2/…" and lowercase "desktop" stay relative, as before. */
  if (spec === "Desktop") return new Folder(Folder.desktop.fsName);
  if (spec.indexOf("Desktop/") === 0) return new Folder(Folder.desktop.fsName + "/" + spec.substring(8));
  if (spec.indexOf("Desktop\\") === 0) return new Folder(Folder.desktop.fsName + "/" + spec.substring(8));
  return new Folder(spec);
}
function m1RemoveLayers(doc, names) {
  var removed = 0;
  for (var i = doc.layers.length - 1; i >= 0; i--) {
    var nm = doc.layers[i].name, hit = false;
    for (var j = 0; j < names.length; j++) { if (nm === names[j]) { hit = true; break; } }
    if (hit) { try { doc.layers[i].remove(); removed++; } catch (e) {} }
  }
  return removed;
}
function m1FindLayer(doc, name) {
  for (var i = 0; i < doc.layers.length; i++) { if (doc.layers[i].name === name) return doc.layers[i]; }
  return null;
}
function m1RemoveM1Artboards(doc) {
  var removed = 0;
  for (var i = doc.artboards.length - 1; i >= 0; i--) {
    try {
      var nm = doc.artboards[i].name || "";
      /* v3.8.85 (S4-M8): an accessories artboard is ours too — a re-draw
         must remove the old ACCESSORIES_1 artboard, or stale accessories
         artboards accumulate and shift every later sheet index.
         v3.9.19 (Category D): a remainder artboard is ours too — the
         same rule, or stale SLEEVE_* artboards accumulate on a re-draw
         and Undo leaves them behind (T7). */
      if (nm.indexOf("M1 Sheet") === 0 || nm.indexOf("ACCESSORIES_") === 0 || nm.indexOf("SLEEVE_") === 0) { doc.artboards.remove(i); removed++; }
    } catch (e) {}
  }
  return removed;
}
// Bangla / font-preserving text setter (rebuilt from the original's fallback
// idea): save the master font, set the contents, restore the font, so a
// Bangla name does not lose its font when the text is written.
// v3.8.77 (S4-H7): the contents assignment is guarded like its neighbours —
// a locked/fresh frame that refuses the write used to throw out of here and
// abort the whole Draw run. Now it logs a warning and returns false, so the
// caller can list the piece as a warning and the run carries on; the frame
// keeps its previous text (a fresh label/blood frame stays blank). The
// v3.8.42 (L20) String(text) coercion is kept, and both textFont guards are
// untouched.
// v3.10.1 (text-width >125% warning, top-5 item 2, Automator guide Step 7
// setText): the width of a text frame's rendered text, in points —
// visibleBounds first (the guide's measure: the text as drawn, not the
// frame box), geometricBounds as the fallback when visibleBounds is
// absent or throws. Returns 0 when no width can be read, so a caller
// never warns on a missing measurement.
function m1TextFrameWidth(tf) {
  var b = null;
  try { b = tf.visibleBounds; } catch (eV) { b = null; }
  if (!b || b.length !== 4) { try { b = tf.geometricBounds; } catch (eG) { b = null; } }
  if (!b || b.length !== 4) return 0;
  var w = b[2] - b[0];
  return (typeof w === "number" && !isNaN(w) && w > 0) ? w : 0;
}
// Drain the run's collected text-width warnings into run.warnings (once
// each — the list is cleared on drain, so a second Draw on the same run
// cannot list them twice). Called at the end of m1DrawSheetInto, before
// M1_LAST_WARNINGS is rebuilt from run.warnings — and at the end of
// M1JerseyLiteRun (v3.10.12, H-B4), into that run's warnings field.
function m1DrainTextWidthWarnings(run) {
  if (!run || !M1_TEXT_WIDTH_WARNINGS.length) return;
  run.warnings = run.warnings || [];
  for (var i = 0; i < M1_TEXT_WIDTH_WARNINGS.length; i++) run.warnings.push(M1_TEXT_WIDTH_WARNINGS[i]);
  M1_TEXT_WIDTH_WARNINGS = [];
}
function m1SetText(tf, text, label, stage) {
  var f = null;
  try { f = tf.textRange.characterAttributes.textFont; } catch (e0) {}
  /* v3.10.1 (text-width >125% warning): measure the rendered width
     BEFORE the write when the caller names the frame (label) — only a
     named name/number/blood frame is checked; labels, info lines and
     fresh frames pass no label and are never warned about. */
  var wBefore = 0;
  if (label) { try { wBefore = m1TextFrameWidth(tf); } catch (eW0) { wBefore = 0; } }
  try { tf.contents = String(text); } catch (eC) {
    m1Log("Draw", "WARNING: text frame contents could not be written — the frame keeps its previous text: \"" + String(text).substring(0, 60) + "\" (" + eC.message + ")");
    return false;
  }
  if (f) { try { tf.textRange.characterAttributes.textFont = f; } catch (e1) {} }
  if (label) {
    var wAfter = 0;
    try { wAfter = m1TextFrameWidth(tf); } catch (eW1) { wAfter = 0; }
    if (wBefore > 0) {
      /* Over 125% of the original, strictly — exactly 125% still fits.
         Warn only: the text stays as written, the frame is not shrunk
         and not re-centred differently (the v3.9.48 re-centre runs after
         this call as before). The WARN goes to both log files at once
         (m1Log writes the main log and the per-run file) and into the
         run's warning list, so the panel shows it like any other run
         warning. Nothing here throws — a bad bounds read skips the
         check and the write still stands. */
      if (wAfter > 0 && wAfter > wBefore * M1_TEXT_WIDTH_WARN_PCT / 100) {
        var pct = Math.round(wAfter / wBefore * 100);
        var msg = label + " is too wide for its slot: " + wAfter.toFixed(1) + " pt, " + pct + "% of the " + wBefore.toFixed(1) + " pt the design's text had (over the " + M1_TEXT_WIDTH_WARN_PCT + "% limit). It still prints as-is — check the sheet before printing.";
        try { m1Log(stage || "Draw", "WARNING: " + msg); } catch (eL) {}
        M1_TEXT_WIDTH_WARNINGS.push(msg);
      }
    } else if (wAfter > 0) {
      /* v3.10.90 (H1-N9, section audit): the old text read zero-width,
         so there is no baseline slot width to compare against — the
         over-125% check above can never fire for this frame. Warn that
         the width could not be checked instead of silently passing: the
         text stays as written, the frame is not shrunk and not
         re-centred differently. The WARN goes to both log files at once
         and into the run's warning list, like the over-125% warning.
         Never "too wide" — there is no measurement to compare against.
         A write of "" warns nowhere (wAfter is 0). */
      var msg0 = label + " — the design's text read zero-width, so the width could not be checked: the new text is " + wAfter.toFixed(1) + " pt wide. It still prints as-is — check the sheet before printing.";
      try { m1Log(stage || "Draw", "WARNING: " + msg0); } catch (eL0) {}
      M1_TEXT_WIDTH_WARNINGS.push(msg0);
    }
  }
  return true;
}

// ===== END SECTION: Run state + document helpers =====
// ===== SECTION: Folder picker =====
function M1JerseyPickFolder(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var f = Folder.selectDialog("Choose M1 Jersey Engine output folder");
    if (!f) return m1Result(false, "No folder chosen.");
    return '{"ok":true,"path":"' + m1JsonEscape(f.fsName) + '"}';
  } catch (err) { return m1Result(false, "Folder picker error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// ===== END SECTION: Folder picker =====
// ===== SECTION: MapRole =====
// ---- v3.7 manual layer mapping by role ---------------------------------
// Select a group/object in Illustrator, click a role button in the panel:
// the selection is renamed to the role's exact M1 layer name (e.g. the
// Front becomes M1_FRONT). Map each part once — if the role is already
// mapped to something else, the call refuses with code DUPLICATE_ROLE and
// the panel asks whether to replace it. A sleeve group must NOT sit inside
// a Front/Back group: that is a warning, not a refusal (the rename still
// happens, so the shop can fix the grouping and re-map).
/* v3.8.7 (MAPPING): every page item at any depth. doc.pageItems is
   top-level only, so a renamed group nested inside another group was
   invisible to GetMapping (the modal kept saying 0 roles) and to the
   duplicate check (two items could end up with the same M1_* name).
   The scan (M1JerseyScanDocument) already walks recursively; MapRole
   and GetMapping now use the same walk. */
function m1AllPageItems(doc) {
  var out = [];
  function walk(list) {
    if (!list) return;
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      out.push(it);
      var kids = null;
      try { kids = it.pageItems; } catch (eK) {}
      if (kids && kids.length) walk(kids);
    }
  }
  try { walk(doc.pageItems || []); } catch (eW) {}
  if (!out.length) {
    try {
      for (var li = 0; li < doc.layers.length; li++) {
        var lp = null;
        try { lp = doc.layers[li].pageItems; } catch (eLP) {}
        walk(lp);
      }
    } catch (eL) {}
  }
  return out;
}
function M1JerseyMapRole(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var req = {};
    try { req = JSON.parse(jsonStr || "{}"); } catch (eJ) {}
    /* v3.10.134 (fifth re-pass P3-1): a "null" payload parses to null
       and the req.role read below leaked the raw V8 TypeError text —
       the same class the Log/OpenOutput entries guard.
       A null payload refuses in plain words here. */
    if (req == null) throw new Error("No role data — the payload was empty.");
    /* v3.10.88 (H1-N5, section audit): trim the requested role before
       uppercasing — " front " is FRONT, not an unknown role. The host
       trim pattern, the same one m1NoteHasTag uses. */
    var role = String(req.role || "").replace(/^\s+|\s+$/g, "").toUpperCase();
    var layerName = M1_ROLE_LAYER_NAMES[role];
    if (!layerName) return m1Result(false, "Unknown role '" + role + "'. Pick one of: " + Object.keys(M1_ROLE_LAYER_NAMES).join(", ") + ".");
    if (app.documents.length === 0) return m1Result(false, "No active document open in Illustrator. Open the design file first.");
    var doc = app.activeDocument;
    var sel = doc.selection;
    var selCount = (sel && sel.length) || 0;
    /* v3.8.7 (MAPPING): every mapping attempt is logged to the Desktop
       run log (role, selection count, result) so a future live failure
       leaves evidence instead of silence. */
    m1Log("Map", "Map role '" + role + "' (" + layerName + "): selection " + selCount + " item(s)" + (req.replace ? ", replace existing" : "") + ".");
    if (!sel || sel.length === 0) { m1Log("Map", "Map role '" + role + "' FAILED: nothing is selected."); return m1Result(false, "Nothing is selected. Select the " + m1RoleLabel(role) + " group or object in Illustrator first, then click the role button again."); }
    /* v3.8.45: climb to the clipped parent. A user who clicks a logo or
       path inside a masked piece maps the Clip Group, not the inner
       path — the inner path alone is not a piece. When the selection
       itself is already a clipped GroupItem it maps as-is (the user
       chose that group directly); when no clipped parent exists the
       selection maps exactly as before. Only the first selected item
       is ever mapped (v3.8 L23), so only it climbs.
       v3.8.49 (H2): the climb goes to the OUTERMOST clipped ancestor.
       Clip Groups can nest — a logo masked inside a masked front
       piece — and the nearest clipped group is then the inner logo
       mask, not the piece. When the climb passes an inner clipped
       group, the mapping warns and names both groups: the outer group
       is mapped, but if the inner group is the real piece the user
       should select it directly and map it instead. The warning is
       held in climbWarning because the warnings array is declared
       below (after the duplicate check). */
    var target = sel[0], climbed = false, climbWarning = "";
    try {
      var selfClipped = false;
      try { selfClipped = (sel[0].typename === "GroupItem" && sel[0].clipped === true); } catch (eSC) {}
      if (!selfClipped) {
        var clipParent = m1ClippedParentOf(sel[0]);
        if (clipParent && clipParent !== sel[0]) {
          target = clipParent; climbed = true;
          try {
            var nearClip = m1NearestClippedParentOf(sel[0]);
            if (nearClip && nearClip !== clipParent) {
              var nearName = "", outerName = "";
              try { nearName = nearClip.name || ""; } catch (eNN) {}
              try { outerName = clipParent.name || ""; } catch (eON) {}
              climbWarning = "Selection climbed past the inner Clip Group '" + (nearName || "(unnamed group)") + "' to the outer Clip Group '" + (outerName || "(unnamed group)") + "' — the outer group is mapped. If the inner group is the real piece, select it directly and map it instead.";
            }
          } catch (eNW) {}
        } else {
          /* v3.8.61 (L5): no clipped parent exists, but the selection
             sits INSIDE a group — the inner item itself is mapped (the
             correct fallback for unmasked designs), so warn that it may
             be a masked piece whose Clip Group was not found. A
             top-level selection maps silently, exactly as before, and
             a clipped group selected directly never reaches this
             branch (selfClipped above). The warning rides in
             climbWarning, so it lands in the response's warnings array
             and the panel's status line, like the v3.8.49 climb
             warning. */
          try {
            var par61 = null;
            try { par61 = sel[0].parent; } catch (eP61) {}
            var pg61 = 0, inside61 = false;
            while (par61 && pg61 < 30) {
              var ptn61 = "";
              try { ptn61 = par61.typename || ""; } catch (ePT61) {}
              if (ptn61 === "GroupItem") { inside61 = true; break; }
              try { par61 = par61.parent; } catch (ePP61) { break; }
              pg61++;
            }
            if (inside61) climbWarning = "No Clip Group was found above the selection, so the selected item itself was mapped. If this is a masked piece, its Clip Group may not be flagged — select the piece's group directly and map it instead.";
          } catch (eIG61) {}
        }
      }
    } catch (eC2) {}
    /* v3.9.40 (text-frame guard — the Automator's rule, findRoles: a
       part role on a TextFrame is dropped): the mapping target must be
       artwork, never a lone text frame. ReadDesign never reads a
       TextFrame as a piece (m1AnalyseSelection skips them), so mapping
       one as a part used to succeed and then GetMapping listed a FRONT
       the run could never use. The check runs AFTER the climb, so a
       text frame selected inside a Clip Group still maps its clipped
       parent group (the target is the group, not the frame); only a
       target that IS a text frame is refused, before any rename or tag
       is written, so the frame keeps its own name and note. */
    var targetIsText = false;
    try { targetIsText = (target.typename === "TextFrame"); } catch (eTT) {}
    if (targetIsText) {
      m1Log("Map", "Map role '" + role + "' FAILED: the selection is a text frame, not a piece.");
      return m1Result(false, "A text frame cannot be the " + m1RoleLabel(role) + " piece — select the artwork group or object instead, then click the role button again.");
    }
    var dup = [], dupByTag = false, dupByPlain = false, dupPlainName = "";
    try {
      var all = m1AllPageItems(doc);
      for (var d = 0; d < all.length; d++) {
        var nm = ""; try { nm = all[d].name || ""; } catch (eN) {}
        /* v3.8.45: a tagged item counts as already mapped too — the tag
           is the durable record, so a second mapping to the same role
           must be refused (or replaced) exactly like a second M1_*
           name, or GetMapping would list two of one role. Only the
           mapping target (sel[0] / its climbed parent) never counts
           as a duplicate — re-mapping the same item after its name
           was changed back is allowed. Any OTHER selected item
           counts: mapping FRONT with [new item, old M1_FRONT]
           selected used to return ok:true and leave two FRONTs
           (v3.10.59 H1-N4, section audit). The
           tag counts ONLY when the name is not itself a valid M1_*
           role — the same precedence GetMapping uses: a group renamed
           M1_FRONT -> M1_BACK by hand is BACK, so its stale FRONT tag
           must not block a new FRONT mapping either. v3.8.46: "a valid
           M1_* role" is now read tolerantly (m1TolerantRole) — an item
           spelled "m1_front" counts as FRONT here exactly as GetMapping
           reads it, or the two would disagree and two FRONTs could
           exist. v3.9.0 (Category B, item 1): a JERSEY_* alias name
           counts the same way, so mapping FRONT while JERSEY_FRONT
           exists is a duplicate here exactly as GetMapping reads it. */
        var isDup = false, isTagDup = false, isPlainDup = false, dIsText = false;
        try { dIsText = (all[d].typename === "TextFrame"); } catch (eDT) {}
        if (m1TolerantRole(nm) === role) isDup = true;
        /* v3.10.88 (H1-N3, section audit): the dup test reads the role
           of the item with m1NoteRole (LAST tag wins, v3.8.48), not
           m1NoteHasTag (ANY tag) — a hand-written double tag
           ("M1_BIND:FRONT; M1_BIND:BACK" is BACK) used to block BOTH
           roles, contradicting GetMapping. Only the role the item
           actually holds blocks. */
        else if (!m1TolerantRole(nm) && m1NoteRole(all[d]) === role) { isDup = true; isTagDup = true; }
        /* v3.10.89 (H1-N6, section audit): a plain name holds its role
           too — the scan ticks it and GetMapping lists it, so mapping
           the same role onto another item must be refused exactly like
           an M1_* name or a tag. A text frame is never a piece
           (v3.9.40), so its plain name does not block either — the
           same guard GetMapping uses. A plain name on the target's
           own container or on a path inside it is the piece itself,
           not a competitor (m1InTargetChain), so it never blocks. */
        else if (!m1TolerantRole(nm) && !m1NoteRole(all[d]) && !dIsText && m1PlainRole(nm).indexOf(role) >= 0 && !m1InTargetChain(all[d], target)) { isDup = true; isPlainDup = true; }
        if (isDup) {
          /* v3.10.59 (H1-N4, section audit): only the mapping target
             is excused from the duplicate check — it IS the item
             being (re-)mapped, so it must not count as a duplicate
             of itself (sel[0] by identity, its climbed parent by
             ancestry). Every OTHER selected item counts: the old
             code excused every item in the selection, so mapping
             FRONT with [new item, old M1_FRONT] selected returned
             ok:true and GetMapping then listed two FRONTs (FRONT
             mapped + FRONT in duplicates). */
          if (all[d] !== target) { dup.push(all[d]); if (isTagDup) dupByTag = true; }
          if (all[d] !== target && isPlainDup && !dupPlainName) { dupByPlain = true; try { dupPlainName = all[d].name || ""; } catch (eDPN) {} }
        }
      }
    } catch (eD) {}
    var replaced = 0;
    if (dup.length && !req.replace) {
      m1Log("Map", "Map role '" + role + "' refused: " + layerName + " already exists in this document (DUPLICATE_ROLE).");
      return '{"ok":false,"code":"DUPLICATE_ROLE","message":"' + m1JsonEscape(m1RoleLabel(role) + " is already mapped (" + (dupByTag ? "another item already carries the " + M1_BIND_TAG + role + " tag" : dupByPlain ? "another item named \"" + dupPlainName + "\" already counts as " + m1RoleLabel(role) : layerName + " already exists in this document") + "). Replace the existing mapping?") + '"}';
    }
    if (dup.length && req.replace) {
      /* v3.8 (H7): replace means REPLACE — unmap the old item(s) first
         (clear their M1_* name) so the document never holds two FRONTs.
         The v3.7 code returned ok with renamed:1 while the old item
         still carried M1_FRONT, and GetMapping then listed two FRONTs.
         v3.8.45: the tag is unmapped too — and a tag-only old item
         keeps its own layer name (it is the user's name, not an M1_*
         name, so clearing it would destroy it). v3.8.46: the name is
         cleared when it IS this role's M1_* name in any spelling
         ("m1_front" is the role name, spelled tolerantly). v3.8.52
         (M3): only the EXACT canonical name is cleared — a
         tolerantly-spelled name ("M1 Front") is the user's own
         descriptive name, not an M1 mapping, so it is renamed to
         "<raw> (old)" instead of being blanked; the "(old)" breaks
         the tolerant match, so the old item never counts as mapped
         again. A tag-only old item still keeps its own name. */
      for (var u = 0; u < dup.length; u++) {
        try {
          if (m1TolerantRole(dup[u].name) === role) {
            if (dup[u].name === layerName) dup[u].name = "";
            else dup[u].name = dup[u].name + " (old)";
          } else if (m1PlainRole(dup[u].name || "").indexOf(role) >= 0) {
            /* v3.10.89 (H1-N6, section audit): a plain-named dup is the
               user's own descriptive name, not an M1 mapping — it is
               renamed to "<raw> (old)" instead of being blanked, the
               v3.8.52 (M3) rule for tolerantly-spelled names; the
               "(old)" breaks the plain phrase match, so the old item
               never counts as mapped again. (A multi-role plain name —
               "Front and Back" — loses all its roles by the same
               rename.) */
            dup[u].name = dup[u].name + " (old)";
          }
        } catch (eU) {}
        try { m1RemoveNoteTag(dup[u], role); } catch (eUT) {}
        replaced++;
      }
    }
    var warnings = [], warnedBodies = {};
    if (climbWarning) warnings.push(climbWarning); // v3.8.49 (H2): the climb passed an inner Clip Group.
    if (role.indexOf("SLEEVE") === 0) {
      for (var i = 0; i < sel.length; i++) {
        /* v3.8.45: the first item is tested by its climbed parent's
           bounds — the parent is the piece that would move with the
           body, not the inner path. */
        var subj = (i === 0) ? target : sel[i];
        var b = m1ItemBounds(subj);
        if (!b) continue;
        try {
          var items = m1AllPageItems(doc); // v3.8.7 (MAPPING): nested body groups too
          for (var j = 0; j < items.length; j++) {
            if (items[j] === subj) continue;
            var on = ""; try { on = items[j].name || ""; } catch (eN2) {}
            /* v3.8 (L22): warn for ANY containing body item, not only
               ones already named M1_FRONT/M1_BACK — an unmapped body
               gave no warning before. One warning per containing item.
               v3.10.58 (H1-N2, section audit): the loop tested
               containment only, never body-ness — a sleeve inside a
               plain wrapper group "Design" warned as if it sat inside
               a Front/Back group. A container is a body only by
               tolerant name (M1_FRONT/M1_BACK, JERSEY_* alias) or by
               note tag (M1_BIND:FRONT/BACK, last tag wins, via
               m1NoteRole) — the same two ways GetMapping recognises
               a mapped body. A plain wrapper group maps silently. */
            var bodyRole58 = m1TolerantRole(on);
            if (bodyRole58 !== "FRONT" && bodyRole58 !== "BACK") {
              var tagRole58 = null; try { tagRole58 = m1NoteRole(items[j]); } catch (eTR58) {}
              if (tagRole58 !== "FRONT" && tagRole58 !== "BACK") continue;
            }
            var ob = m1ItemBounds(items[j]);
            if (ob && b[0] >= ob[0] - 1 && b[1] <= ob[1] + 1 && b[2] <= ob[2] + 1 && b[3] >= ob[3] - 1) {
              var bodyLabel = (on === "M1_FRONT" || on === "M1_BACK") ? on : (on || "(unnamed group)");
              if (!warnedBodies[bodyLabel]) {
                warnedBodies[bodyLabel] = true;
                warnings.push("The selected sleeve sits inside the " + bodyLabel + " group - sleeves must not be inside a Front/Back group. Ungroup it first, or the run will move the sleeve with the body.");
              }
            }
          }
        } catch (eW) {}
      }
    }
    /* v3.8 (L23): rename ONLY the first selected item. Renaming every
       selected item to the same role name created duplicate mappings
       (two M1_FRONTs) on a multi-select. v3.8.45: the "first selected
       item" is the climbed parent when the selection climbed. */
    var renamed = 0;
    try { target.name = layerName; renamed = 1; } catch (eR) {}
    if (sel.length > 1) warnings.push("Only the first selected item was renamed to " + layerName + " — select one item at a time to map each part.");
    if (!renamed) { m1Log("Map", "Map role '" + role + "' FAILED: could not rename the selection (locked item, locked layer or locked parent group?)."); return m1Result(false, "Could not rename the selection — it may be locked (check the item, its layer and its parent group, then unlock and retry)."); }
    /* v3.8.45: tag IN ADDITION TO renaming — the note is the durable
       record that survives a later rename of the layer. The tag is
       merged into any existing note text, never overwriting it, and is
       never written twice. A tag that cannot be written (locked note)
       does not fail the mapping — the rename already happened and the
       name still maps — but it is logged, so the missing tag is not
       silent. */
    /* v3.8.48 (H1): one item holds exactly one role tag. Strip any
       OTHER role's tag from the target first — a remap of the same item
       (FRONT then BACK) used to leave "M1_BIND:FRONT; M1_BIND:BACK" in
       the note, and GetMapping then read the stale FRONT tag and a new
       FRONT mapping was refused for a mapping that no longer existed.
       The shop's own note text is untouched: only M1_BIND tags for
       other roles are removed. */
    try {
      for (var rK in M1_ROLE_LAYER_NAMES) {
        if (rK !== role && m1NoteHasTag(target, rK)) m1RemoveNoteTag(target, rK);
      }
    } catch (eST) {}
    var tagState = "tag already present";
    try {
      if (!m1NoteHasTag(target, role)) {
        if (m1AddNoteTag(target, role)) tagState = "note tag " + M1_BIND_TAG + role + " written";
        else tagState = "note tag NOT written (note could not be changed)";
      }
    } catch (eTG) { tagState = "note tag NOT written (note could not be changed)"; }
    /* v3.8.95 (S4-L2): the climb left the inner tag behind — the
       selected item (and anything under it) keeps its M1_BIND: tag
       after the outer Clip Group is mapped, so GetMapping then lists
       a phantom role for a path inside the mapped piece (the scan's
       proof: "Chest logo" tagged FRONT inside the "Back piece" group
       still read as FRONT after the group was mapped BACK, and a real
       FRONT could then not be mapped until Replace cleared it).
       When the selection climbed, strip every M1_BIND: tag from the
       climbed chain — the selected item, each ancestor up to (not
       including) the mapped group, and everything inside the selected
       item — after the rename and the target's own tag are written, so
       a failed rename strips nothing. The mapped group itself is
       never stripped (its tag was just written; its other-role tags
       were already stripped by v3.8.48 above). Only the chain is
       stripped, never the whole group: a legitimately mapped part
       nested elsewhere inside the group (a sleeve, say) keeps its tag
       — the scan's "climbed-from descendants" read narrowly, so this
       fix never silently unmaps a real part. The shop's own note text
       is untouched: m1RemoveNoteTag drops only the tag segment
       (v3.8.62). Each stripped tag is reported as a warning, so the
       operator can see the phantom is gone. S4-M1's tag fallback is
       untouched — the mapped group's own tag still feeds GetMapping,
       the scan and ReadDesign exactly as before. */
    var strippedCount = 0;
    if (climbed) {
      try {
        var stripRoles = [];
        for (var sRK in M1_ROLE_LAYER_NAMES) stripRoles.push(sRK);
        var stripOne = function (it) {
          if (!it || it === target) return;
          var nm95 = "";
          try { nm95 = it.name || ""; } catch (eN95) {}
          for (var sR = 0; sR < stripRoles.length; sR++) {
            var r95 = stripRoles[sR];
            var had95 = false;
            try { had95 = m1NoteHasTag(it, r95); } catch (eH95) {}
            if (had95) {
              try { m1RemoveNoteTag(it, r95); } catch (eR95) {}
              strippedCount++;
              warnings.push("Removed the stale " + M1_BIND_TAG + r95 + " tag from '" + (nm95 || "(unnamed item)") + "' inside the mapped group — it claimed a separate " + m1RoleLabel(r95) + " mapping inside this " + m1RoleLabel(role) + " piece.");
            }
          }
        };
        var stripSubtree = function (it) {
          stripOne(it);
          var kids95 = null;
          try { kids95 = it.pageItems; } catch (eK95) {}
          if (kids95) for (var k95 = 0; k95 < kids95.length; k95++) stripSubtree(kids95[k95]);
        };
        stripSubtree(sel[0]);
        var cur95 = null;
        try { cur95 = sel[0].parent; } catch (eP95) {}
        var guard95 = 0;
        while (cur95 && cur95 !== target && guard95 < 30) {
          stripOne(cur95);
          try { cur95 = cur95.parent; } catch (ePP95) { break; }
          guard95++;
        }
      } catch (eS95) {}
    }
    /* v3.8.25 (M5): placeholder detection — scan the mapped item for
       the name/number/blood texts the run will need (FRONT/BACK only).
       A mapped item with no placeholders still maps fine; the slots
       report NOT FOUND so the operator can see it before running. */
    var placeholders = null;
    if (role === "FRONT" || role === "BACK") {
      try { placeholders = m1DetectPlaceholders(target); } catch (eP) { placeholders = null; }
    }
    var warnJson = [];
    for (var w = 0; w < warnings.length; w++) warnJson.push('"' + m1JsonEscape(warnings[w]) + '"');
    m1Log("Map", "Map role '" + role + "' OK: renamed " + renamed + " item(s) to " + layerName + (climbed ? " (selection climbed to its clipped parent group)" : "") + "; " + tagState + (replaced ? ", replaced " + replaced + " old mapping(s)" : "") + (strippedCount ? ", stripped " + strippedCount + " stale tag(s) from the climbed-from item(s)" : "") + (placeholders ? "; placeholders: number " + (placeholders.number ? "'" + placeholders.number + "'" : "NOT FOUND") + ", name " + (placeholders.name ? "'" + placeholders.name + "'" : "NOT FOUND") + ", blood " + (placeholders.blood ? "'" + placeholders.blood + "'" : "NOT FOUND") : "") + ".");
    return '{"ok":true,"role":"' + role + '","layerName":"' + layerName + '","renamed":' + renamed +
      ',"replaced":' + replaced + ',"selectionCount":' + selCount +
      ',"warnings":[' + warnJson.join(",") + '],"placeholders":' + m1PlaceholdersJson(placeholders) +
      ',"message":"' + m1JsonEscape(m1RoleLabel(role) + " mapped to " + layerName + " (" + renamed + " item(s)" + (replaced ? ", replaced " + replaced + " old mapping(s)" : "") + ").") + '"}';
  } catch (err) { return m1Result(false, "Map role error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// Which roles are already mapped in this document (items named M1_*,
// or carrying an M1_BIND:<ROLE> note tag — v3.8.45).
// ===== END SECTION: MapRole =====
// ===== SECTION: GetMapping =====
// v3.8.7 (MAPPING): walks every item at any depth (m1AllPageItems) —
// a renamed group nested inside another group used to be missed here.
function M1JerseyGetMapping(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    if (app.documents.length === 0) return m1Result(false, "No active document open in Illustrator.");
    var doc = app.activeDocument, mapped = [], duplicates = [];
    try {
      var items = m1AllPageItems(doc);
      var seenRoles = {};
      var roleClaimedBy = {};
      for (var i = 0; i < items.length; i++) {
        var nm = ""; try { nm = items[i].name || ""; } catch (eN) {}
        /* v3.9.40 (text-frame guard — the Automator's rule, findRoles:
           a part role on a TextFrame is dropped): a text frame is never
           a piece — ReadDesign never reads one as a piece
           (m1AnalyseSelection skips TextFrames) — so a text frame named
           or tagged as a part must not claim the role here, or the
           mapping would list a FRONT the run can never use, and a text
           frame listed first would push the real piece into duplicates
           (first item wins). A text frame inside a real FRONT/BACK
           piece is still read as a placeholder there — this skips only
           the frame itself as a mapping candidate. */
        var mIsText = false;
        try { mIsText = (items[i].typename === "TextFrame"); } catch (eTX) {}
        if (mIsText) continue;
        /* v3.8.45: the name wins when it is a valid M1_* role name; the
           note tag is consulted only when the name is not an M1_* name,
           so a tagged item counts as mapped even after its layer name
           was changed (or the file was reopened). v3.8.46: "a valid
           M1_* role name" is read tolerantly (m1TolerantRole) — "m1_front",
           "M1-Front" and "M1 Front" are FRONT here, exactly as the
           scan reads them; the reported layerName is still the raw
           stored name, unchanged. v3.9.0 (Category B, item 1): a JERSEY_*
           alias name counts the same way, so a Farhad file lists its
           roles here with their raw JERSEY_* layer names, unchanged. */
        var mRole = m1TolerantRole(nm);
        if (!mRole) { try { mRole = m1NoteRole(items[i]); } catch (eT) {} }
        if (!mRole) continue;
        /* v3.8.50 (M1): a duplicated design lists the same role twice
           — the copy carries the same name AND the same note tag.
           The mapping lists each role once (the first item wins);
           the extra copies are reported separately in `duplicates`
           so the panel can warn instead of hiding the duplication
           behind one green tick. The run itself is unaffected — it
           consumes ReadDesign geometry, not this list. */
        if (seenRoles[mRole]) {
          /* v3.8.64 (S3-H1): the layer name is user text — escape it,
             so a `"` or `\` in the name cannot break this JSON. */
          duplicates.push('{"role":"' + mRole + '","layerName":"' + m1JsonEscape(nm) + '"}');
          continue;
        }
        seenRoles[mRole] = true;
        roleClaimedBy[mRole] = items[i];
        /* v3.8.25 (M5): each FRONT/BACK entry also carries the
           placeholder detection for that item (number/name/blood
           contents, "" = NOT FOUND); other roles carry null. The
           existing role/layerName fields are unchanged. */
        var mPh = "null";
        if (mRole === "FRONT" || mRole === "BACK") {
          try { mPh = m1PlaceholdersJson(m1DetectPlaceholders(items[i])); } catch (ePH) { mPh = "null"; }
        }
        mapped.push('{"role":"' + mRole + '","layerName":"' + m1JsonEscape(nm) + '","placeholders":' + mPh + '}');
      }
      /* v3.10.89 (H1-N6, section audit): second pass — plain names
         ("Front", "Front Panel", "Sleeve Half L"). A mapped name or
         tag always wins over a plain name, whatever the document
         order: a plain ancestor ("Front piece") must not steal the
         role from the M1_FRONT item nested inside it. A plain name
         on the claimed piece itself — a path inside it ("back body")
         or its container — is the piece, not a competitor, so it is
         skipped, never a duplicate. m1PlainRole shares the scan's
         phrase rules; a bare "Sleeve" (no half/full, no side) claims
         no sleeve piece (see m1PlainRole). One entry per role, first
         item wins per role, the rest are duplicates, exactly as for
         M1_* names. */
      for (var j = 0; j < items.length; j++) {
        var nm2 = ""; try { nm2 = items[j].name || ""; } catch (eN2) {}
        var mIsText2 = false;
        try { mIsText2 = (items[j].typename === "TextFrame"); } catch (eTX2) {}
        if (mIsText2) continue;
        if (m1TolerantRole(nm2)) continue;
        try { if (m1NoteRole(items[j])) continue; } catch (eT2) {}
        var pRoles = m1PlainRole(nm2);
        for (var rj = 0; rj < pRoles.length; rj++) {
          var rRole2 = pRoles[rj];
          if (seenRoles[rRole2]) {
            if (m1InTargetChain(items[j], roleClaimedBy[rRole2])) continue;
            duplicates.push('{"role":"' + rRole2 + '","layerName":"' + m1JsonEscape(nm2) + '"}');
            continue;
          }
          seenRoles[rRole2] = true;
          roleClaimedBy[rRole2] = items[j];
          var mPh2 = "null";
          if (rRole2 === "FRONT" || rRole2 === "BACK") {
            try { mPh2 = m1PlaceholdersJson(m1DetectPlaceholders(items[j])); } catch (ePH2) { mPh2 = "null"; }
          }
          mapped.push('{"role":"' + rRole2 + '","layerName":"' + m1JsonEscape(nm2) + '","placeholders":' + mPh2 + '}');
        }
      }
    } catch (eI) {}
    return '{"ok":true,"mapped":[' + mapped.join(",") + '],"duplicates":[' + duplicates.join(",") + ']}';
  } catch (err) { return m1Result(false, "Mapping list error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// ===== END SECTION: GetMapping =====
// ===== SECTION: ScanDocument =====
// ---- v3.8.4: scan the active document for the Active Panel ----------
// What Md. showed (learning chat, screenshots 25/26): the original's
// ACTIVE PANEL auto-ticks its six parts from the open .ai file's
// group/layer names. M1 does the same, offline, in the host:
//   M1JerseyScanDocument walks the active document's layers AND every
//   pageItem (groups included, at any depth) and reports, for each of the
//   six parts, whether a matching name exists and what it matched.
// Matching, in order (normalised: lowercase, non-letters dropped):
//   1. M1's own role names — M1_FRONT, M1_BACK, M1_SLEEVE_L_HALF ...
//      (source "M1 role name") and the template layers M1_TEMPLATE_HALF /
//      M1_TEMPLATE_FULL (a design already read — source "template layer").
//      v3.8.46: these match tolerantly — case-insensitive, spaces /
//      underscores / hyphens ignored ("m1_front", "M1-Front", "M1 Front"
//      are all M1_FRONT); a near-miss ("FRONTIER") still does not match.
//      v3.9.0: the original's JERSEY_* names match the same way, as
//      read-only aliases (JERSEY_FRONT→FRONT, JERSEY_BACK→BACK,
//      SLEEVE_L_H→SLEEVE_L_HALF, SLEEVE_R_H→SLEEVE_R_HALF,
//      SLEEVE_L_F→SLEEVE_L_FULL, SLEEVE_R_F→SLEEVE_R_FULL,
//      COLLAR_COLOR_SOURCE→COLOR_SOURCE; source "JERSEY alias name").
//      v3.9.3: RIB_MASTER→SLEEVE_RIB and ROUND_NECK_MASTER→NECK_RIB
//      join the map the same way (the scan reports no rib part —
//      ribs surface only in the media quantities below — but the
//      names now count there instead of counting toward nothing).
//      An alias never renames anything — the scan reports the raw
//      JERSEY_* name it matched, and a full sleeve is no longer
//      misread as a half sleeve by the plain-name path below.
//   2. Plain names: "Front Panel"/"Front", "Back Panel"/"Back";
//      "Sleeve Half L"/"Half Sleeve Left"/"Left Half Sleeve" and the R/Full
//      equivalents; a side-less "Sleeve Half"/"Sleeve Full" matches BOTH
//      sides of that sleeve (source "name").
// The honest rule the panel applies (see panel scanDocument): a part NOT
// found is ticked OFF only when at least one part WAS found in the
// document. A flat file with no named parts at all — Md.'s
// jersey_0_6kwh.ai is exactly that: ONE layer ("Layer 1"), ZERO groups,
// 7 placed raster images + text frames, no Front/Back/sleeve names
// anywhere in the file (verified by decompressing its ZStandard native
// data, 1.16 GB) — leaves every part ON, because the design is read with
// the Read Half/Full design buttons, which guess the parts. The scan
// reports layerCount/groupCount so the panel can say that plainly.
// Media read from the file: the ACTIVE artboard's width and height in
// inches (63 x 63 in for jersey_0_6kwh.ai — MediaBox 4536 x 4536 pt).
// Rib quantities count items named M1_NECK_RIB / M1_CUFF_RIB /
// M1_SLEEVE_RIB, plus name matches ("neck rib" etc.), plus note tags
// (v3.8.78: a renamed-back rib piece keeps its M1_BIND tag) — 0 for a
// file with no mapped rib layers, never invented. v3.9.3: the original's
// RIB_MASTER counts toward ribQty (SLEEVE_RIB alias) and its
// ROUND_NECK_MASTER toward neckQty (NECK_RIB alias), through the same
// m1TolerantRole call below — a template file with both now reports
// neck 1, rib 1 instead of 0, 0. v3.8.46: the M1_* rib names match
// tolerantly (as above), and COLLAR/COLLER/NECK are one neck word, so
// "Coller", "Collar", "Neck", "Collar Rib" and "Coller Rib" count toward
// neckQty. Collar has no file source: the scan does not report one, and
// the panel shows the stored value.
var M1_SCAN_PART_KEYS = ["front", "back", "sleeveLHalf", "sleeveRHalf", "sleeveLFull", "sleeveRFull"];
function m1ScanNorm(name) {
  /* v3.8.5 (H-M1): split camelCase first, so "FrontPanel" tokenises as
     "front panel" and "NeckRib" as "neck rib". */
  var s = String(name || "").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/^\s+|\s+$/g, "");
}
/* v3.8.5 (H-M2): phrase matching — a name matches a part only when its
   tokens are (near-)wholly the part phrase, not when it merely contains
   the token ("Front Door" must not tick Front found). */
var M1_SCAN_FILLERS = ["panel", "piece", "body", "part", "jersey", "design", "and", "the", "m1", "layer", "group"];
function m1ScanPhrase(toks, core) {
  if (toks.indexOf(core) < 0) return false;
  for (var i = 0; i < toks.length; i++) {
    var t = toks[i];
    if (t === core || t === "and" || t === "the") continue;
    if (M1_SCAN_FILLERS.indexOf(t) >= 0) continue;
    if (t === "half" || t === "full" || t === "l" || t === "r" || t === "left" || t === "right") continue;
    return false;
  }
  return true;
}
/* v3.10.89 (H1-N6, section audit): the plain-name role of a layer/item
   name, sharing the scan's phrase rules (m1ScanNorm + m1ScanPhrase +
   the sleeve token rules) so ScanDocument and GetMapping can never
   disagree again — a name the scan ticks found is a name GetMapping
   lists, except a bare "Sleeve" (no half/full, no side), which is too
   ambiguous to claim a piece (it could be a rib, a locked item, or a
   container — see the fall-through below). Returns an ARRAY: a name
   can hold two roles ("Front and Back", "Sleeve Half"), exactly as
   the scan marks two parts for it. Only the roles the scan would
   mark are returned — "Front Door" (a token that is not the phrase)
   and "FRONTIER" (a near-miss) return [].
   A name that IS an M1-star or JERSEY-star role name is never asked
   here: callers try m1TolerantRole (and the note tag) first. */
function m1PlainRole(name) {
  var norm = m1ScanNorm(name);
  var toks = norm ? norm.split(" ") : [];
  if (!toks.length) return [];
  var has = function (w) { return toks.indexOf(w) >= 0; };
  if (has("front") && has("back")) {
    var bothOk = true;
    for (var bi = 0; bi < toks.length; bi++) {
      if (["front", "back", "and", "the", "panel", "piece", "body", "part", "jersey", "design", "m1", "layer", "group"].indexOf(toks[bi]) < 0) bothOk = false;
    }
    if (bothOk) return ["FRONT", "BACK"];
  }
  if (has("front") && m1ScanPhrase(toks, "front")) return ["FRONT"];
  if (has("back") && m1ScanPhrase(toks, "back")) return ["BACK"];
  if (has("sleeve")) {
    var isHalf = has("half"), isFull = has("full");
    var isL = has("l") || has("left"), isR = has("r") || has("right");
    if (isHalf && isL) return ["SLEEVE_L_HALF"];
    if (isHalf && isR) return ["SLEEVE_R_HALF"];
    if (isFull && isL) return ["SLEEVE_L_FULL"];
    if (isFull && isR) return ["SLEEVE_R_FULL"];
    if (isHalf) return ["SLEEVE_L_HALF", "SLEEVE_R_HALF"];
    if (isFull) return ["SLEEVE_L_FULL", "SLEEVE_R_FULL"];
    if (isL) return ["SLEEVE_L_HALF"];
    if (isR) return ["SLEEVE_R_HALF"];
    /* A bare "Sleeve" (no half/full, no side) claims no sleeve piece:
       it is too ambiguous — it could be a rib ("SLEEVE RIB"), a locked
       item ("Locked Sleeve"), or a container. The scan still ticks it
       found for the Active Panel (its coarse found/not-found signal),
       but GetMapping/MapRole need at least a half/full or a side to
       claim a sleeve piece. */
    return [];
  }
  return [];
}
/* v3.10.89 (H1-N6, section audit): whether an item is the mapping
   target itself, or an ancestor or a descendant of it — a plain name
   on the target's own container ("Front piece" holding the inner
   group being mapped) or on a path inside the target ("back body"
   inside the Back piece) is the piece itself, not a competing piece,
   so it must not block the mapping or appear as a duplicate. Walks
   .parent chains both ways, guarded (a locked or unusual item must
   not break it) and capped. */
function m1InTargetChain(it, target) {
  if (!it || !target) return false;
  if (it === target) return true;
  var p = null, n = 0;
  try { p = it.parent; } catch (eP) { p = null; }
  while (p && n < 50) {
    if (p === target) return true;
    n++;
    try { p = p.parent; } catch (eP2) { break; }
  }
  var q = null;
  n = 0;
  try { q = target.parent; } catch (eQ) { q = null; }
  while (q && n < 50) {
    if (q === it) return true;
    n++;
    try { q = q.parent; } catch (eQ2) { break; }
  }
  return false;
}
/* v3.8.5 (H-L1): dead m1ScanHas deleted — zero callers. */
/* v3.8.46: the collar aliases (idea (4) — COLLAR/COLLER/NECK are one
   neck word). A name counts toward neckQty when it holds a neck word
   AND a rib word ("Neck Rib", "Collar Rib", "Coller Ribs" — the old
   neck+rib rule, with collar/coller added), or when it is wholly the
   collar phrase ("Coller", "Collar", "Neck" — no other word). A neck
   word beside any other word ("Neck Logo", "Front Neck") still does
   not count, exactly as before. v3.8.57 (L1): "m1" is a filler here
   too (as in the part-phrase rule) and a pure number is not another
   word — "M1 Neck" and "Coller 2" count like "Neck" does. */
function m1ScanNeckName(toks) {
  var hasNeck = false, hasRib = false, onlyNeckWords = true;
  for (var i = 0; i < toks.length; i++) {
    var t = toks[i];
    if (t === "neck" || t === "collar" || t === "coller") hasNeck = true;
    else if (t === "rib" || t === "ribs") hasRib = true;
    else if (t === "m1" || /^[0-9]+$/.test(t)) { /* filler — ignored */ }
    else onlyNeckWords = false;
  }
  if (hasNeck && hasRib) return true;
  return hasNeck && onlyNeckWords;
}
function M1JerseyScanDocument(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    if (app.documents.length === 0) return m1Result(false, "No active document open in Illustrator. Open the design file first, then re-scan.");
    var doc = app.activeDocument;
    var docName = "";
    try { docName = doc.name || ""; } catch (eN0) {}
    var layers = [], groups = [], items = [];
    var i, j;
    /* v3.8.5 (H-M3): recurse into sublayers — parts are commonly nested
       as sublayers, and the scan used to miss them entirely. Locked
       layers are skipped (H-L6); hidden layers are counted and reported
       (hiddenLayerCount) but still matched. v3.10.62 (H2-P2c): a locked
       layer's SUBLAYERS are still visited — only the locked layer
       itself is skipped. */
    var hiddenLayers = 0;
    function collectLayers(list) {
      if (!list) return;
      for (var li = 0; li < list.length; li++) {
        var lyr = list[li], ln = "", locked = false, vis = true;
        try { ln = lyr.name || ""; } catch (eL) {}
        try { locked = !!lyr.locked; } catch (eLK) {}
        try { if (lyr.visible === false) vis = false; } catch (eVS) {}
        /* v3.10.62 (H2-P2c, section audit): a locked layer is still
           skipped itself (H-L6, T131), but its sublayers are visited —
           a part named on a sublayer of a locked parent was invisible
           to Scan while the same name on a GroupItem was found
           (walk() ignores locked). */
        if (locked) {
          var subsLocked = null;
          try { subsLocked = lyr.layers; } catch (eSLL) {}
          if (subsLocked && subsLocked.length) collectLayers(subsLocked);
          continue;
        }
        if (!vis) hiddenLayers++;
        layers.push(ln);
        var subs = null;
        try { subs = lyr.layers; } catch (eSL) {}
        if (subs && subs.length) collectLayers(subs);
      }
    }
    try { collectLayers(doc.layers); } catch (eL2) {}
    function walk(list) {
      if (!list) return;
      for (var k = 0; k < list.length; k++) {
        var it = list[k], nm = "", tn = "", tg = "";
        try { nm = it.name || ""; } catch (e1) {}
        try { tn = it.typename || ""; } catch (e2) {}
        /* v3.8.51 (M2): the scan consults note tags too, so the tag role
           is read here (guarded — a locked or unusual item must not
           break the walk). m1NoteRole returns the last valid tag. */
        try { tg = m1NoteRole(it) || ""; } catch (eTg) {}
        items.push({ name: nm, typename: tn, tag: tg });
        if (tn === "GroupItem") groups.push(nm);
        var kids = null;
        try { kids = it.pageItems; } catch (e3) {}
        if (kids && kids.length) walk(kids);
      }
    }
    try { walk(doc.pageItems || []); } catch (eW) {}
    // Layer pageItems are the same items in most documents (layers own
    // them); walk them too only when doc.pageItems was empty.
    if (!items.length) {
      try {
        for (i = 0; i < doc.layers.length; i++) {
          var lp = null;
          try { lp = doc.layers[i].pageItems; } catch (eLP) {}
          walk(lp);
        }
      } catch (eL3) {}
    }
    var found = { front: null, back: null, sleeveLHalf: null, sleeveRHalf: null, sleeveLFull: null, sleeveRFull: null };
    function mark(key, source, matched) {
      if (!found[key]) found[key] = { source: source, name: matched };
    }
    /* v3.9.40 (text-frame guard — the same rule as GetMapping): a text
       frame is never a piece, so its name must not tick a part found
       here — a frame named "M1_FRONT" or "Front Panel" used to mark
       Front found. Layers keep their names (a layer is never a
       TextFrame). v3.10.63 (H2-P2d, section audit): the rib quantities
       below read partNames too — the rib loop used to read allNames
       (layers + every item name, text frames included), so a TextFrame
       named "Neck Rib" inflated neckQty to 1 while foundCount stayed 0.
       A text frame is never a rib piece either, so its name must not
       count here by name or through its tag. */
    var partNames = layers.slice();
    for (var pni = 0; pni < items.length; pni++) {
      var pIsText = false;
      try { pIsText = (items[pni].typename === "TextFrame"); } catch (ePT) {}
      if (!pIsText) partNames.push(items[pni].name);
    }
    for (i = 0; i < partNames.length; i++) {
      var raw = partNames[i];
      if (!raw) continue;
      /* v3.8.46: M1_* role names match tolerantly — case-insensitive,
         spaces/underscores/hyphens ignored ("m1_front", "M1-Front",
         "M1 Front" are all M1_FRONT). The plain-name path below already
         normalises the same way (m1ScanNorm); only the M1_* names were
         exact. The source stays "M1 role name" and the reported name is
         still the raw name as found — no stored name is changed. */
      var scanRole = m1TolerantRole(raw);
      /* v3.9.0 (Category B, item 1): an alias match is reported as one,
         so the panel shows how the part was found — "JERSEY alias name"
         for a JERSEY_* name, "M1 role name" for an M1_* name. */
      var scanSource = m1AliasRole(raw) ? "JERSEY alias name" : "M1 role name";
      if (scanRole === "FRONT") { mark("front", scanSource, raw); continue; }
      if (scanRole === "BACK") { mark("back", scanSource, raw); continue; }
      if (scanRole === "SLEEVE_L_HALF") { mark("sleeveLHalf", scanSource, raw); continue; }
      if (scanRole === "SLEEVE_R_HALF") { mark("sleeveRHalf", scanSource, raw); continue; }
      if (scanRole === "SLEEVE_L_FULL") { mark("sleeveLFull", scanSource, raw); continue; }
      if (scanRole === "SLEEVE_R_FULL") { mark("sleeveRFull", scanSource, raw); continue; }
      var scanTpl = m1TolerantTemplate(raw);
      if (scanTpl === "M1_TEMPLATE_HALF") { mark("sleeveLHalf", "template layer (design read)", raw); mark("sleeveRHalf", "template layer (design read)", raw); continue; }
      if (scanTpl === "M1_TEMPLATE_FULL") { mark("sleeveLFull", "template layer (design read)", raw); mark("sleeveRFull", "template layer (design read)", raw); continue; }
      if (m1TolerantSkipName(raw)) continue;
      var norm = m1ScanNorm(raw);
      var toks = norm ? norm.split(" ") : [];
      if (!toks.length) continue;
      var has = function (w) { return toks.indexOf(w) >= 0; };
      /* v3.8.5 (H-M1): a name containing BOTH front and back marks both,
         not neither ("Front and Back"). (H-M2): front/back only match
         when the name is (near-)wholly the part phrase. */
      /* v3.10.61 (H2-P2b, section audit): the both-front-and-back branch
         now falls through like the front/back branches (v3.8.97, S4-L4)
         when its phrase check fails, instead of continue-ing
         unconditionally - "Front and Back Sleeve Half L" failed the
         both-phrase (sleeve is not a filler) and never reached the
         sleeve check, so no part was marked at all. A phrase hit still
         marks both and continues, exactly as before; a miss falls
         through to the front phrase check (which fails on the "back"
         token), the back phrase check (which fails on the "front"
         token) and then the sleeve check, so the sleeve is marked and
         - per T270 - Front/Back are NOT marked from a sleeve name. */
      if (has("front") && has("back")) { var bothOk = true; for (var bi = 0; bi < toks.length; bi++) if (["front", "back", "and", "the", "panel", "piece", "body", "part", "jersey", "design", "m1", "layer", "group"].indexOf(toks[bi]) < 0) bothOk = false; if (bothOk) { mark("front", "name", raw); mark("back", "name", raw); continue; } }
      /* v3.8.97 (S4-L4): the front/back branches fall through to the
         sleeve check when their phrase check fails, instead of
         continue-ing unconditionally — "Front Sleeve Half L" failed
         the front phrase (sleeve is not a filler) and never reached
         the sleeve check, so no part was marked at all. A phrase hit
         still marks and continues, exactly as before. */
      if (has("front")) { if (m1ScanPhrase(toks, "front")) { mark("front", "name", raw); continue; } }
      if (has("back")) { if (m1ScanPhrase(toks, "back")) { mark("back", "name", raw); continue; } }
      if (has("sleeve")) {
        var isHalf = has("half"), isFull = has("full");
        var isL = has("l") || has("left"), isR = has("r") || has("right");
        if (isHalf && isL) { mark("sleeveLHalf", "name", raw); continue; }
        if (isHalf && isR) { mark("sleeveRHalf", "name", raw); continue; }
        if (isFull && isL) { mark("sleeveLFull", "name", raw); continue; }
        if (isFull && isR) { mark("sleeveRFull", "name", raw); continue; }
        if (isHalf) { mark("sleeveLHalf", "name", raw); mark("sleeveRHalf", "name", raw); continue; }
        if (isFull) { mark("sleeveLFull", "name", raw); mark("sleeveRFull", "name", raw); continue; }
        /* v3.8.5 (H-M1): bare "Sleeve" / "Sleeve L|R|Left|Right" (no
           half/full) is a sleeve match — side-less marks both half
           sides, sided marks that half side. */
        if (isL) { mark("sleeveLHalf", "name", raw); continue; }
        if (isR) { mark("sleeveRHalf", "name", raw); continue; }
        mark("sleeveLHalf", "name", raw); mark("sleeveRHalf", "name", raw); continue;
      }
    }
    /* v3.8.51 (M2): the scan consults note tags too. A mapped part
       renamed back to a plain name ("My front design") kept its
       M1_BIND tag, but the scan matched by name only, so it ticked the
       part OFF while GetMapping still listed it — the mapping v3.8.45
       built was meant to survive exactly this rename. The tag pass
       runs AFTER the name loop, so a name match keeps precedence
       (mark() only sets an unmarked part), and an item whose name IS
       itself a valid M1_* role name is skipped here — the same
       precedence GetMapping uses: a group hand-renamed M1_FRONT ->
       M1_BACK is BACK, so its stale FRONT tag must not mark a
       phantom FRONT here either. The source names the tag, so the
       panel shows how the part was found. Rib quantities are tag-fed
       too since v3.8.78 (S4-M1) — see the media loop below. */
    var tagKeyFor = { FRONT: "front", BACK: "back", SLEEVE_L_HALF: "sleeveLHalf", SLEEVE_R_HALF: "sleeveRHalf", SLEEVE_L_FULL: "sleeveLFull", SLEEVE_R_FULL: "sleeveRFull" };
    for (i = 0; i < items.length; i++) {
      var tagRole = items[i].tag || "";
      if (!tagRole || !tagKeyFor[tagRole]) continue;
      /* v3.9.40 (text-frame guard — the same rule as GetMapping): a
         tagged text frame is not a piece, so its tag must not tick the
         part found here either. */
      var tgIsText = false;
      try { tgIsText = (items[i].typename === "TextFrame"); } catch (eTGT) {}
      if (tgIsText) continue;
      try { if (m1TolerantRole(items[i].name || "")) continue; } catch (eTR) { continue; }
      mark(tagKeyFor[tagRole], "note tag (M1_BIND:" + tagRole + ")", items[i].name || "");
    }
    // Media: active artboard size in inches, rounded to 1 decimal.
    var widthIn = 0, heightIn = 0;
    try {
      var abIdx = 0;
      try { if (doc.artboards.getActiveArtboardIndex) abIdx = doc.artboards.getActiveArtboardIndex(); } catch (eA) {}
      var rect = doc.artboards[abIdx] ? doc.artboards[abIdx].artboardRect : null;
      if (!rect && doc.artboards[0]) rect = doc.artboards[0].artboardRect;
      if (rect) {
        widthIn = Math.round(((rect[2] - rect[0]) / 72) * 10) / 10;
        heightIn = Math.round(((rect[1] - rect[3]) / 72) * 10) / 10;
      }
    } catch (eM) {}
    // v3.8.5 (H-M4): rib quantities count LAYER names too (partNames),
    // with the same token matching as parts, accepting plural/joined
    // forms ("NeckRib", "Neck Ribs"). Each distinct name counts once.
    var neckQty = 0, cuffQty = 0, ribQty = 0, ribSeen = {};
    /* v3.8.78 (S4-M1): rib quantities are tag-fed too. A rib piece
       renamed back to a plain name ("Plain rib piece") keeps its
       M1_BIND tag, but the media counted names only, so neckQty stayed
       0 while GetMapping listed NECK_RIB. The tag is consulted only
       when the name is not itself a tolerant role name — the same
       precedence GetMapping (v3.8.45) and the parts tag pass above use:
       a name that IS a role name wins over a stale tag. Each distinct
       name counts once, as before. */
    var tagForName = {};
    for (var ti = 0; ti < items.length; ti++) {
      var tName = items[ti].name || "";
      /* v3.10.106 (DC-P2-17, deep check): a text frame is never a rib piece, so its tag must not feed a rib quantity through a same-named non-text item — the same text-frame guard the name pass and the tag pass above already use. */
      var tagIsText = false;
      try { tagIsText = (items[ti].typename === "TextFrame"); } catch (eTG) {}
      if (tagIsText) continue;
      if (tName && items[ti].tag && !tagForName[tName]) tagForName[tName] = items[ti].tag;
    }
    for (i = 0; i < partNames.length; i++) {
      var inm = partNames[i] || "";
      if (!inm || ribSeen[inm]) continue;
      ribSeen[inm] = true;
      var itoks = m1ScanNorm(inm).split(" ");
      var hasTok = function (w) { return itoks.indexOf(w) >= 0 || itoks.indexOf(w + "s") >= 0; };
      if (m1TolerantRole(inm) === "NECK_RIB" || m1ScanNeckName(itoks)) neckQty++;
      else if (m1TolerantRole(inm) === "CUFF_RIB" || (hasTok("cuff") && hasTok("rib"))) cuffQty++;
      else if (m1TolerantRole(inm) === "SLEEVE_RIB" || (hasTok("sleeve") && hasTok("rib"))) ribQty++;
      else if (!m1TolerantRole(inm) && tagForName[inm] === "NECK_RIB") neckQty++;
      else if (!m1TolerantRole(inm) && tagForName[inm] === "CUFF_RIB") cuffQty++;
      else if (!m1TolerantRole(inm) && tagForName[inm] === "SLEEVE_RIB") ribQty++;
    }
    var partsJson = [];
    var foundCount = 0;
    for (var pk = 0; pk < M1_SCAN_PART_KEYS.length; pk++) {
      var key = M1_SCAN_PART_KEYS[pk], f = found[key];
      if (f) foundCount++;
      partsJson.push('"' + key + '":' + (f ? '{"found":true,"source":"' + m1JsonEscape(f.source) + '","name":"' + m1JsonEscape(f.name) + '"}' : '{"found":false}'));
    }
    var layersJson = [];
    for (i = 0; i < layers.length; i++) layersJson.push('"' + m1JsonEscape(layers[i]) + '"');
    var when = "";
    try { when = new Date().toISOString(); } catch (eD) { when = String(new Date()); }
    return '{"ok":true,"docName":"' + m1JsonEscape(docName) + '","scannedAt":"' + m1JsonEscape(when) + '"' +
      ',"layerCount":' + layers.length + ',"groupCount":' + groups.length +
      ',"layers":[' + layersJson.join(",") + ']' +
      ',"parts":{' + partsJson.join(",") + '},"foundCount":' + foundCount +
      ',"media":{"widthIn":' + widthIn + ',"heightIn":' + heightIn +
      ',"neckQty":' + neckQty + ',"cuffQty":' + cuffQty + ',"ribQty":' + ribQty + ',"mediaOk":' + (rect ? 'true' : 'false') + '},"hiddenLayerCount":' + hiddenLayers + '}';
  } catch (err) { return m1Result(false, "Document scan error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// ===== END SECTION: ScanDocument =====
// ===== SECTION: OpenOutput + UndoRun =====
function M1JerseyOpenOutput(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    /* v3.10.120 (re-pass P3-3, deep check): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer — it goes through m1ParseRunJson now, like the five run entries since v3.10.108. */
    var data = m1ParseRunJson(jsonStr);
    /* v3.10.127 (third re-pass P3-1): a "null" payload parses to null
       and the data.saveFolder read below leaked the raw V8 TypeError
       text — the same class the five run entries guard since v3.10.103.
       A null payload refuses in plain words here. */
    if (data == null) throw new Error("No folder data — the payload was empty.");
    var outDir = m1ResolveFolder(data.saveFolder);
    if (!outDir.exists) outDir.create();
    outDir.execute();
    return m1Result(true, "Output folder opened: " + outDir.fsName);
  } catch (err) { return m1Result(false, "Could not open output folder: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyUndoRun(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    if (app.documents.length === 0) return m1Result(false, "No active document open in Illustrator.");
    var docU = app.activeDocument;
    // Never undo into another document: if the last run belongs to a
    // different or closed document, refuse instead of deleting this
    // document's M1 layers and forgetting the other run (M8).
    if (M1_RUN && !m1RunIsCurrent(M1_RUN)) return m1Result(false, "The last run belongs to a different or closed document — switch back to that document to undo it, or press START there first.");
    /* v3.10.66 (H2-P2g, section audit): with no recorded run (M1_RUN null —
       e.g. after a host reload) there is nothing to undo. The old fallback
       removed M1_NESTING + PRODUCTION_INFO and reported success, deleting
       layers no run had created. Refuse instead, removing nothing. A real
       recorded run still undoes normally below. */
    if (!M1_RUN) return m1Result(false, "No run has been recorded yet.");
    /* v3.9.16 (one-sheet-at-a-time): the last run's sheets live in fresh
       documents, not this one — close any that are still open and forget
       the run. The source document is never touched: it holds no sheet
       of this run. */
    if (M1_RUN && M1_RUN.drawMode === "one-sheet") {
      var closedU = 0;
      try { closedU = m1CloseOneSheetDocs(M1_RUN); } catch (eCU) { closedU = 0; }
      M1_RUN = null; M1_DRAWN_RUN = null; M1_LAST_ITEMS = [];
      return m1Result(true, closedU ? ("Removed the one-sheet run — closed " + closedU + " fresh sheet document(s). The source document was not changed.") : "No one-sheet run to remove — its sheet documents are already closed.");
    }
    // Remove only the items the last run created in a mapped layer — never
    // the mapped layer itself. M1_NESTING / PRODUCTION_INFO are ours.
    var tracked = 0;
    // Only a mapped layer needs item-by-item removal: M1_NESTING items go
    // away with their layer. Removing them twice would double-count.
    if (M1_RUN && M1_RUN.targetIsMapped && M1_RUN.createdItems) {
      for (var ti = M1_RUN.createdItems.length - 1; ti >= 0; ti--) {
        try { M1_RUN.createdItems[ti].remove(); tracked++; } catch (eT) {}
      }
    }
    /* v3.8.5 (H-L9): M1_NESTING is removed only when the undone run's
       target WAS M1_NESTING — a mapped-target run must not delete an
       unrelated M1_NESTING layer left by an earlier run. */
    var undoLayers = (M1_RUN && M1_RUN.targetIsMapped) ? ["PRODUCTION_INFO"] : ["M1_NESTING", "PRODUCTION_INFO"];
    var n = m1RemoveLayers(docU, undoLayers);
    var ab = m1RemoveM1Artboards(docU);
    M1_RUN = null; // the run is gone — a later Export must not re-export it
    M1_DRAWN_RUN = null; // v3.8.79 (S4-M2): Undo deleted the drawn sheets, so the drawn-run stash must not point at them either
    M1_LAST_ITEMS = []; // v3.8 (L12): the undo list was left stale, so the next draw re-tried removing dead items
    return m1Result(true, (n || ab || tracked) ? ("Removed " + n + " M1 layer(s)" + (tracked ? ", " + tracked + " item(s) from your mapped layer" : "") + " and " + ab + " M1 sheet artboard(s).") : "No M1 layers or sheets to remove.");
  } catch (err) { return m1Result(false, "Undo error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}

// ===== END SECTION: OpenOutput + UndoRun =====
// ===== SECTION: Local date helper =====
// v3.8.5 (H-C1/H-L11): ES3-safe local date — Date.prototype.toISOString
// is ES5 and does not exist in ExtendScript, so the v3.8.4 Draw threw on
// every run in real Illustrator. Built only from getFullYear/getMonth/
// getDate, and LOCAL (toISOString is UTC: at 00:30 Dhaka it printed
// yesterday's date). Zero-padded yyyy-mm-dd.
function m1LocalDate() {
  var d = new Date();
  var m = d.getMonth() + 1, day = d.getDate();
  return d.getFullYear() + "-" + (m < 10 ? "0" + m : "" + m) + "-" + (day < 10 ? "0" + day : "" + day);
}

// ===== END SECTION: Local date helper =====
// ===== SECTION: Crash-proof diagnostic log =====
// ---- v3.8.6: crash-proof diagnostic log ---------------------------------
// Md. (2026-11-19): v3.8.5 still closed Illustrator during Draw ("drawing
// sheet", then gone) — Pack had succeeded, so the crash is INSIDE Draw and
// the panel never learns which call killed it. This logger writes to a
// file on the user's Desktop, one line at a time, each line FLUSHED to
// disk before the next DOM call runs — so a crash leaves the exact call
// on disk. The panel's live run card shows the same lines while the run
// is alive; the file is the record that survives Illustrator dying.
//   File: Desktop\M1JerseyEngine-RunLog.txt (appended, never overwritten).
//   Fallback: Documents\M1JerseyEngine-RunLog.txt if Desktop is unreachable.
//   Flush rule: open in "a" mode (ExtendScript append: the file pointer
//   starts at the end), writeln ONE line, close — every time. No buffered
//   writer is ever held open across the run, so a line written before a
//   crash IS on disk after the crash. Logging can never fail the run.
//   v3.9.49 (logging failure, live 2026-11-23/24): the old code latched
//   dead on the first both-files write failure and skipped logging for
//   the rest of the run — and the trigger was the log line itself:
//   "Saving EPS → …" carries U+2192, which Windows CP1252 cannot
//   represent, so the write failed on every run at exactly that line.
//   There is no dead latch any more: every m1Log call attempts both
//   writes regardless of past failures, and m1Log never throws.
//   M1_LAST_PROGRESS always holds the last logged line in memory, so the
//   panel's run card can poll it (M1JerseyProgress) without touching the
//   file — the card and the file are fed by the same m1Log() call, so they
//   can never disagree.
var M1_LOG_PATH = null, M1_LOG_FALLBACK = false;
var M1_LOG_ENABLED = true, M1_LOG_LAST_KEY = null, M1_LAST_PROGRESS = null;
/* v3.8.7 (LOGGER): a per-run file next to the appended file, so one bad
   append can never destroy earlier runs. M1_LOG_DIR is the folder both
   files live in (Desktop, or Documents as fallback). M1_LOG_SELFCHECK_FAILED
   is set when a write's self-check fails (see m1LogWriteFile).
   v3.9.32 (logging, test 2): per-file health for this run — M1_LOG_MAIN_OK
   is the last main-file write's result (true/false, null before any write),
   M1_LOG_RUN_OK the last per-run-file write's result (null when there is
   no per-run file yet), M1_LOG_RUN_LIVE is true once a per-run write has
   succeeded AFTER a main write failed — the only condition under which the
   panel may advise "use the per-run file". All three reset in m1LogInit. */
var M1_LOG_DIR = null, M1_LOG_RUN_PATH = null, M1_LOG_SELFCHECK_FAILED = false;
var M1_LOG_MAIN_OK = null, M1_LOG_RUN_OK = null, M1_LOG_RUN_LIVE = false;
/* v3.9.33 (Classic estimate, test 2): the strip-fallback line is deduped
   per run — M1_STRIP_FALLBACK_LOGGED is true once the line has been
   written for this run (reset in m1LogInit, like the v3.9.32 logger
   flags), M1_STRIP_FALLBACK_COUNT counts every firing, including the
   silent ones after the first. Test 2's v3.9.24 run 10 logged the same
   line 7x in one second — one per m1PackInternal call, split-planning
   candidates included — and the count is what proves the later firings
   still happened. Subsequent firings are counted silently: no second
   log line, and the count is kept out of the RunLog. */
var M1_STRIP_FALLBACK_LOGGED = false, M1_STRIP_FALLBACK_COUNT = 0, M1_SCALE_LOGGED = false;
/* v3.8.26 (M2): per-process counter for per-run filenames — two runs in
   the same second would otherwise share a name (date+HHMMSS only). The
   counter is the uniqueness guarantee; ExtendScript milliseconds were
   not relied on. */
var M1_LOG_RUN_SEQ = 0;
function m1LogStamp() {
  var d = new Date();
  function p2(n) { return (n < 10 ? "0" + n : "" + n); }
  return m1LocalDate() + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()) + ":" + p2(d.getSeconds());
}
function m1LogResolvePath() {
  var cands = [], desktopPath = null;
  try { if (Folder.desktop) { desktopPath = Folder.desktop.fsName; cands.push(desktopPath); } } catch (e1) {}
  try { if (Folder.myDocuments) cands.push(Folder.myDocuments.fsName); } catch (e2) {}
  for (var i = 0; i < cands.length; i++) {
    var p = cands[i] + "/M1JerseyEngine-RunLog.txt";
    try {
      var f = new File(p);
      /* v3.8.7 (LOGGER): probe with "a" (append) — the same mode the
         writes use. The v3.8.6 probe used "e" too; harmless here (no
         write happens), but one mode everywhere leaves no doubt. */
      if (f.open("a")) { f.close(); M1_LOG_PATH = p; M1_LOG_FALLBACK = (cands[i] !== desktopPath); M1_LOG_DIR = cands[i]; return p; }
    } catch (e3) {}
  }
  return null;
}
/* v3.8.7 (LOGGER): ONE open-append-write-close per line, with a
   self-check. Root cause of the v3.8.6 corruption (proven byte-for-byte
   against Md.'s log, see WORKLOG v3.8.7): the old code opened the file
   with mode "e" (edit). In ExtendScript, "e" opens read/write with the
   file pointer at position 0 — NOT at the end (append is mode "a"). So
   every m1Log call overwrote the file from byte 0, and the file ended up
   holding only the last line complete plus the tails of the longest
   earlier lines. "a" positions the pointer at the end, so each line is
   appended. The self-check compares the file size before and after the
   write: it must have grown (a line that did not land is reported, not
   silently lost). Returns true when the line landed. */
/* v3.9.49 (logging failure, live 2026-11-23/24): sanitise a log line for
   the FILE write only. A File object's default encoding is the system
   codepage (CP1252 on Windows) and the encoder raises an error for a
   character it cannot represent — U+2192 RIGHTWARDS ARROW has no CP1252
   mapping, so the "Saving EPS → …" line failed its write on every live
   run and the old dead latch then silenced the rest of the run. The
   sanitiser maps "→" to "->" and "←" to "<-", and replaces any other
   character outside the CP1252-representable set with "?". CP1252 holds
   ASCII printable + Latin-1 0xA0–0xFF + the extras 0x80–0x9F below, so
   the lines already in the logs ("—" 0x97, "–" 0x96, "…" 0x85, "•" 0x95)
   pass through byte-identical. Only the string handed to
   m1LogWriteFile is sanitised — M1_LAST_PROGRESS.line keeps the
   original line, so the panel (Chromium, renders Unicode fine) and any
   test pinning the in-memory line are unchanged. ES3-safe: charCodeAt /
   charAt / indexOf only; astral characters arrive as two surrogates and
   each becomes "?" (no log line needs them). */
var M1_LOG_CP1252_EXTRA = "\u20AC\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\u017D\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\u017E\u0178";
function m1LogSafeLine(line) {
  var s = String(line == null ? "" : line), out = "", i, c;
  for (i = 0; i < s.length; i++) {
    c = s.charCodeAt(i);
    if (c === 0x2192) out += "->";
    else if (c === 0x2190) out += "<-";
    else if (c < 0x80 || (c >= 0xA0 && c <= 0xFF) || M1_LOG_CP1252_EXTRA.indexOf(s.charAt(i)) !== -1) out += s.charAt(i);
    else out += "?";
  }
  return out;
}
function m1LogWriteFile(path, line) {
  try {
    var before = 0;
    try { var fb = new File(path); before = fb.length || 0; } catch (eL0) { before = 0; }
    var f = new File(path);
    if (!f.open("a")) return false;
    f.writeln(line);
    f.close();
    var after = 0;
    try { var fa = new File(path); after = fa.length || 0; } catch (eL1) { after = 0; }
    return after > before;
  } catch (e) { return false; }
}
function m1Log(stage, msg, details) {
  /* v3.9.49 (logging failure, live 2026-11-23/24): the whole body is
     inside the try, and there is no dead latch any more. The old code
     built M1_LAST_PROGRESS OUTSIDE the try and latched dead on the
     first both-files failure (and again in the catch-all), so one
     bad line — the "Saving EPS → …" line, whose U+2192 Windows CP1252
     cannot represent — silenced every later line of the run, and a
     re-used packed run never re-ran m1LogInit, so the next run stayed
     silent too. Now: a failed write is reported (the ok flags, the
     panel) and forgotten — the next call tries both files again — and
     an exception anywhere in this call (a throwing stamp, a throwing
     details object) is swallowed here, so logging can never fail the
     run and never propagate to the caller. The line is sanitised for
     the FILE write only (m1LogSafeLine); M1_LAST_PROGRESS.line keeps
     the original line for the panel. */
  var line = "";
  try {
    line = m1LogStamp() + " [" + stage + "] " + msg;
    M1_LAST_PROGRESS = { stage: stage, text: msg, stamp: m1LogStamp(), line: line,
      sheet: (details && details.sheet) || 0, totalSheets: (details && details.totalSheets) || 0,
      player: (details && details.player) || "" };
    if (!M1_LOG_ENABLED) return line;
    if (!M1_LOG_PATH) m1LogResolvePath();
    if (!M1_LOG_PATH) { M1_LOG_MAIN_OK = false; return line; }
    /* v3.8.7 (LOGGER): every line goes to BOTH files — the single
       appended file Md. already knows, and the per-run file. The run
       survives even if the shared file's append fails.
       v3.9.32 (logging, test 2): record per-file health, so the panel can
       show WHICH file is live. M1_LOG_RUN_LIVE turns true only when a
       per-run write has actually succeeded AFTER a main write failed —
       never advise "use the per-run file" on a main failure alone, because
       a dead logger starves both files (test 2: the per-run file ended at
       the same 12:44:48 as the main file).
       v3.9.49: the self-check is REPORTING only — nothing latches on it.
       A both-files failure sets the ok flags false for this line and the
       next m1Log call tries both files again. */
    var safe = m1LogSafeLine(line);
    var okMain = m1LogWriteFile(M1_LOG_PATH, safe);
    var okRun = true;
    if (M1_LOG_RUN_PATH) okRun = m1LogWriteFile(M1_LOG_RUN_PATH, safe);
    M1_LOG_MAIN_OK = okMain;
    if (M1_LOG_RUN_PATH) M1_LOG_RUN_OK = okRun;
    if (!okMain && M1_LOG_RUN_PATH && okRun) M1_LOG_RUN_LIVE = true;
    if (!okMain) M1_LOG_SELFCHECK_FAILED = true;
    M1_LAST_PROGRESS.logMainOk = okMain;
    M1_LAST_PROGRESS.logRunOk = M1_LOG_RUN_PATH ? okRun : null;
    M1_LAST_PROGRESS.logRunLive = M1_LOG_RUN_LIVE;
  } catch (e) { /* v3.9.49: logging never throws — swallow and continue. */ }
  return line;
}
function m1DocSnapshotLine(doc) {
  try {
    var abIdx = -1;
    try { if (doc.artboards.getActiveArtboardIndex) abIdx = doc.artboards.getActiveArtboardIndex(); } catch (eA) {}
    var rect = (abIdx >= 0 && doc.artboards[abIdx]) ? doc.artboards[abIdx].artboardRect : (doc.artboards[0] ? doc.artboards[0].artboardRect : null);
    var layers = [];
    for (var i = 0; i < doc.layers.length && layers.length < 20; i++) layers.push(doc.layers[i].name);
    var pi = 0;
    try { pi = doc.pageItems.length; } catch (eP) {}
    var rectTxt = "none";
    if (rect) rectTxt = "[" + rect.join(", ") + "] pt (" + ((rect[2] - rect[0]) / 72).toFixed(1) + " x " + ((rect[1] - rect[3]) / 72).toFixed(1) + " in)";
    return "Document: " + (doc.name || "?") + " | artboards: " + doc.artboards.length + " | active artboard: " + abIdx + " rect " + rectTxt +
      " | layers: " + doc.layers.length + " [" + layers.join(", ") + "]" + (doc.layers.length > 20 ? " (first 20)" : "") + " | pageItems: " + pi;
  } catch (e) { return "Document snapshot failed: " + e.message; }
}
// Write the run header + document snapshot once per run (key = the run
// payload). EVERY call creates a fresh per-run file and writes the header
// — v3.8.26 (M2): the old same-key early return reused the previous run's
// per-run file and skipped the header, so two identical runs mixed their
// lines in one file. A staged Pack -> Draw still shares ONE per-run file,
// because Draw re-using a packed run does not call m1LogInit at all (see
// M1JerseyDraw) — only a new Pack / Run call starts a new file. The
// shared appended file is untouched by this: every line still lands there
// with its timestamp. Returns {enabled, path}.
/* v3.10.120 (re-pass P3-4, deep check): formats must be an array — a
   string ("EPS") used to throw a raw TypeError out of the log line in
   m1LogInit, before validation could refuse it in plain words. The log
   line uses this text, never a bare .join. */
function m1FormatsText(data) {
  if (!data || data.formats == null) return "none";
  /* v3.10.143 (live P1): Array.isArray does not exist in the ExtendScript engine the panel runs in, so this call threw on every Pack — the ES3-safe test the JSON polyfill already uses. */
  if (Object.prototype.toString.call(data.formats) === "[object Array]") return data.formats.join(", ") || "none";
  return String(data.formats);
}

function m1LogInit(key, data) {
  /* v3.9.32 (logging, test 2): the logger's sticky flags are reset at the
     start of EVERY run — a failed write in one run can never silence the
     next run. M1_LOG_SELFCHECK_FAILED is scoped to the current run only.
     v3.9.49: there is no dead latch any more, so there is nothing to
     reset here. What v3.9.32 could only reset, v3.9.49 removes: the
     trigger is now PROVED (the "Saving EPS → …" line's U+2192 has no
     CP1252 mapping, so the write failed and the latch silenced the rest
     of the run), and the sanitiser + no-latch fix in m1Log is the fix for
     the trigger itself. The per-file health trackers reset with the
     self-check flag, so a run starts with logging alive even if the
     previous run's logging died. */
  M1_LOG_SELFCHECK_FAILED = false;
  M1_LOG_MAIN_OK = null;
  M1_LOG_RUN_OK = null;
  M1_LOG_RUN_LIVE = false;
  /* v3.9.33 (Classic estimate, test 2): the strip-fallback dedupe resets
     with the logger flags — one Pack/Run entry logs the fallback line at
     most once, however many m1PackInternal calls it makes (split-planning
     candidates included). A later chunk Pack is a new entry, so it logs
     once in its own per-run file. */
  M1_STRIP_FALLBACK_LOGGED = false;
  M1_STRIP_FALLBACK_COUNT = 0;
  M1_SCALE_LOGGED = false; // v3.9.43: the design-scaling summary logs once per entry too
  M1_TEXT_WIDTH_WARNINGS = []; // v3.10.1: the text-width warnings of a run collect here, drained into run.warnings per Draw
  if (data && data.logging === false) { M1_LOG_ENABLED = false; M1_LOG_LAST_KEY = null; M1_LOG_RUN_PATH = null; return { enabled: false, path: null }; }
  M1_LOG_ENABLED = true;
  M1_LOG_LAST_KEY = key;
  /* v3.8.7 (LOGGER) + v3.8.26 (M2): the per-run file — one file per run,
     next to the appended file, named with the run's date and time plus a
     per-process counter suffix, so two runs in the same second never share
     a name. Set BEFORE the header lines are written, so the whole run
     lands in it too. */
  try {
    if (!M1_LOG_PATH) m1LogResolvePath();
    if (M1_LOG_DIR) {
      var rd = new Date();
      function rp2(n) { return (n < 10 ? "0" + n : "" + n); }
      M1_LOG_RUN_SEQ++;
      M1_LOG_RUN_PATH = M1_LOG_DIR + "/M1JerseyEngine-RunLog-" + m1LocalDate() + "-" + rp2(rd.getHours()) + rp2(rd.getMinutes()) + rp2(rd.getSeconds()) + "-" + M1_LOG_RUN_SEQ + ".txt";
    }
  } catch (eRP) { M1_LOG_RUN_PATH = null; }
  var total = 0, running = 0, disabled = 0, ssSkipped127 = 0;
  var ssNames127 = [];
  try {
    total = (data.roster || []).length;
    for (var i = 0; i < total; i++) {
      var rs127 = null;
      try { rs127 = m1PlayerSkip(data.roster[i], i, data); } catch (eS) { rs127 = null; }
      if (rs127) {
        if (m1IsSingleSetSkipReason(rs127)) { ssSkipped127++; ssNames127.push({ reason: rs127, name: data.roster[i].name, num: data.roster[i].num }); }
        else disabled++;
      } else running++;
    }
  } catch (e) { /* v3.10.103 (DC-P1-4, deep check): the fallback used to
     re-read the roster of the same payload that just threw — for a null
     payload the fallback itself threw, so the plain-words refusal below
     never ran. The re-read is guarded now; a payload with no readable
     roster counts nothing. */
    try { total = (data && data.roster || []).length; running = total; } catch (e2) { total = 0; running = 0; } }
  var dsg = (data.design && data.design.enabled) ? data.design : null;
  var dsgTxt = dsg ? ("ON (Half pieces " + ((dsg.half && dsg.half.pieces) ? dsg.half.pieces.length : 0) + ", Full pieces " + ((dsg.full && dsg.full.pieces) ? dsg.full.pieces.length : 0) + ")") : "OFF (rectangle mode)";
  m1Log("Run", "M1 Jersey Engine v3.10.147 — run started");
  m1Log("Run", "Engine: " + (data.engine || "?") + " | Players: total " + total + ", running " + running + ", disabled/filtered " + disabled +
    (ssSkipped127 ? ", single-set skipped " + ssSkipped127 : "") +
    " | Design mode: " + dsgTxt + " | Formats: " + m1FormatsText(data) + " | DPI: " + (data.dpi || 300) +
    " | Roll: " + m1FabricWidthIn(data) + " in | Save folder: " + (data.saveFolder || "?") + " | Client: " + (data.client || "-") + " | Folder: " + (data.folder || "-"));
  /* v3.10.127 (third re-pass P3-4a): the header counts single-set
     skips separately instead of lumping them under disabled/filtered,
     and each skipped player gets its own log line naming them — the
     simple log line the single-set spec promised. */
  for (var si127 = 0; si127 < ssNames127.length; si127++) {
    m1Log("Run", ssNames127[si127].reason + " — " + ((ssNames127[si127].num ? ssNames127[si127].num + " " : "") + (ssNames127[si127].name || "")));
  }
  try {
    if (app.documents.length) m1Log("Doc", m1DocSnapshotLine(app.activeDocument));
    else m1Log("Doc", "No document open.");
  } catch (eD) { m1Log("Doc", "Document snapshot failed: " + eD.message); }
  return { enabled: true, path: M1_LOG_PATH };
}
// v3.9.36 (retry-failed + saved run log, from Md.'s JerseyAutomator v1.0
// read 2026-11-24): the Automator's finishJob saves its panel log as
// JerseyAutomator_log.txt in the output folder at the end of EVERY run,
// and offers a Retry-failed button for only the failed players. M1
// already had the first half of the log in a different place — the
// per-run file on the Desktop (M1_LOG_RUN_PATH, v3.8.7/v3.8.26, one file
// per Pack/Run call, written line-by-line so a crash still leaves the
// record) — but nothing ever put a copy next to the outputs, so a
// printer holding only the output folder had no log. These helpers close
// that gap WITHOUT a second log: the copy keeps the per-run file's exact
// name, and the Desktop files are untouched (still the crash record).
// The copy is best-effort and can never fail a run: every failure
// returns null, the helpers never log (a save line would clobber the
// run card's last meaningful line — T144 — so the panel reports the
// saved path from the Export JSON's logFile/logPath instead), and a
// copy into the log folder itself is a no-op (the file is already
// there). The copy is taken AFTER the run's own finish line is logged,
// so it holds everything up to that line.
//   m1SaveRunLogToOutput(outDirFsName) copies the CURRENT per-run file
// into a folder (the Export's own outDir). The missing-folder guard is
// the File open itself: in real ExtendScript open("w") fails when the
// folder does not exist, so no copy is attempted into thin air — and the
// harness mock models that the same way (see the File mock). No
// Folder.exists check is used here: the mock's Folder is deliberately
// non-sticky (T369's folder refusal depends on it), so a fresh Folder
// would always read as missing.
//   m1SaveRunLogToOrderFolder(data, totalPlayers, resolvedFsName)
// copies into the resolved folder when one is given (a plain fsName
// string — the folder Export actually wrote to), else the split
// accumulator's stash for a split payload, else resolves the order
// folder the same way Export does (m1ResolveOutDir, no creation) and
// copies into it — again guarded only by the open, so a Pack-time
// failure (no folder yet) leaves the Desktop file as the only record.
// Precedence: the payload's m1Split.orderPlayers wins (the whole
// order), then the explicit total, then the roster length. v3.10.142
// (client > team save folders): a recomputed name can disagree with
// the _2-numbered folder Export wrote to, so callers pass the stash
// whenever they have one.
// (v3.9.36 fix: the explicit total from a stage catch is the CHUNK's
// rendered count — 1 for a 1-player chunk — which used to resolve the
// folder as TEAM_01_1 instead of the order folder; T383/T386 caught
// it on the failed chunk's Draw-catch save.)
//   m1RetryExtra(chunkIndex, plan) is the machine-readable retry block
// for a split run that stopped at one chunk — the panel resumes from
// chunkIndex with the same plan, so chunks already exported are never
// re-run. A whole-run (unsplit) failure carries no retry block: there
// is no clean part to skip, so the panel offers nothing there (a fresh
// START is the retry). One-sheet partial-format failures carry none
// either: the failed sheets stay open for hand-export (existing
// behaviour), and there is no per-sheet retry entry to resume from.
function m1SaveRunLogToOutput(outDirFsName) {
  try {
    if (!M1_LOG_RUN_PATH || !outDirFsName) return null;
    var base = M1_LOG_RUN_PATH.substring(M1_LOG_RUN_PATH.lastIndexOf("/") + 1);
    if (!base) return null;
    var destPath = outDirFsName + "/" + base;
    if (destPath === M1_LOG_RUN_PATH) return M1_LOG_RUN_PATH;
    var src = new File(M1_LOG_RUN_PATH);
    if (!src.exists) return null;
    var text = "";
    if (!src.open("r")) return null;
    try { text = src.read(); } catch (eR) { text = ""; }
    try { src.close(); } catch (eC0) {}
    if (text == null) text = "";
    var dest = new File(destPath);
    if (!dest.open("w")) return null;
    try { dest.write(text); } catch (eW) { try { dest.close(); } catch (eC1) {} return null; }
    try { dest.close(); } catch (eC2) {}
    return destPath;
  } catch (e) { return null; }
}
function m1SaveRunLogToOrderFolder(data, totalPlayers, resolvedFsName) {
  try {
    if (!data) return null;
    /* v3.10.142 (client > team save folders): the resolved folder wins
       when given (the folder Export actually wrote to); a split
       payload falls back to the accumulator's stash; else resolve
       fresh (no creation — the File open guards, as today). */
    var outDirFsName = resolvedFsName || ((data.m1Split && M1_SPLIT_ACC) ? M1_SPLIT_ACC.outDirFsName : null);
    if (!outDirFsName) {
      var total = (data.m1Split && data.m1Split.orderPlayers) || totalPlayers;
      if (typeof total !== "number" || isNaN(total)) total = (data.roster || []).length;
      outDirFsName = m1ResolveOutDir(data, total, null).fsName;
    }
    return m1SaveRunLogToOutput(outDirFsName);
  } catch (e) { return null; }
}
function m1RetryExtra(chunkIndex, plan) {
  return ',"retry":{"chunkIndex":' + chunkIndex + ',"chunkCount":' + plan.chunks.length + ',"exportedChunks":' + chunkIndex + ',"plan":' + m1SplitPlanJson(plan) + '}';
}
// ===== END SECTION: Crash-proof diagnostic log =====
// ===== SECTION: Canvas probe + rect validation =====
// v3.8.7 (AOoC): an artboard rect is validated BEFORE it is handed to
// Illustrator — an invalid rect used to be passed straight to
// artboards.add, and a native crash there leaves no error at all. Returns
// null when valid, else the reason.
var M1_CANVAS_PT = 16383; // Illustrator's canvas is 16,383 pt TOTAL (2^14)
// v3.8.7 (AOoC): the v3.8.3–v3.8.6 grid assumed the canvas ran ±16,383 pt
// around the origin. It does not: 16,383 pt is the TOTAL size, so the
// coordinates run roughly -8,191.5 to +8,191.5 (Adobe Help: maximum
// canvas 16,383 pt; a script setting an artboard at x=8,294 gets exactly
// error 1095724867 ('AOoC') — see WORKLOG v3.8.7). The bounds below are
// measured on the live document when possible (see m1MeasureCanvas) and
// fall back to the centred ±8,191.5 range. A 1 in margin absorbs probe
// error. v3.8.28 (M4): the probe is corrected for the document ruler
// origin (see m1RulerOrigin) — the margin does NOT absorb a moved
// origin, and never did; a move bigger than the margin used to shift
// the measured bounds by the full move.
var M1_CANVAS_MARGIN_PT = 72;
var M1_CANVAS_BOUNDS = null, M1_CANVAS_BOUNDS_KEY = "";
function m1CanvasCentered() {
  var h = M1_CANVAS_PT / 2;
  return { left: -h, top: h, right: h, bottom: -h, source: "centered" };
}
/* v3.8.28 (M4): the document ruler origin, in points, as a 2-number
   array — [0, 0] when it cannot be read. Evidence (verified
   2026-11-20, before this fix was written): Adobe Illustrator CC 2015
   Scripting Reference (JavaScript), Document object, lists
   `rulerOrigin` as a read/write property (an array of 2 numbers, in
   points); Adobe community threads use it both ways —
   `app.activeDocument.rulerOrigin = [0,0]`,
   `doc.rulerOrigin = [0,doc.height]`, `alert(aDoc.rulerOrigin)` — and
   m1b's coordinate experiment
   (community.adobe.com, "How to place an object at specified document
   coordinates?") proves a page item's `position` is read relative to
   `doc.rulerOrigin` in DOCUMENTCOORDINATESYSTEM (position [0,0] lands
   somewhere else when only the ruler origin changes). The same
   threads prove `artboardRect` is NOT ruler-relative: pasteboard
   coordinates are absolute, the pasteboard centre is (0,0), so an
   artboard rect does not move when the ruler origin moves — which is
   why the bounds cache key must carry the origin separately (see
   m1CanvasBounds). So: a probe reading is absolute-minus-origin, and
   the true (absolute) canvas edge is the reading PLUS the origin,
   on both axes — document coordinates run Y-up, and `rulerOrigin` is
   expressed in those same coordinates (setting it to [30,20] puts the
   zero point 30 right, 20 up from the document origin; the Y-flip
   confusion in the forums is about the per-artboard rulerOrigin,
   which is relative to the artboard's top-left corner and is NOT
   what is read here). Guarded: a document (or mock) without the
   property, or a non-numeric value, reads as [0,0] — the pre-v3.8.28
   behaviour — so the probe never throws on the read. */
function m1RulerOrigin(doc) {
  try {
    var ro = doc.rulerOrigin;
    if (ro && typeof ro.length === "number" && ro.length >= 2 &&
        typeof ro[0] === "number" && typeof ro[1] === "number" &&
        !isNaN(ro[0]) && !isNaN(ro[1])) return [ro[0], ro[1]];
  } catch (eRO) {}
  return [0, 0];
}
function m1MeasureCanvas(doc) {
  /* Best-effort measurement of the live canvas bounds (the temp-text-
     frame method used in the ExtendScript community, e.g. OMOTI /
     Carlos Canto): a text frame pushed to an extreme position is clamped
     by Illustrator to the canvas edge, so reading its bounds back gives
     the edge. The result is ACCEPTED only when the measured width and
     height are both close to 16,383 pt and the bounds straddle the
     origin — anything else falls back to the centred range. The probe
     layer and frame are removed again, whatever happens. If Illustrator
     throws instead of clamping (it may, on some versions), the catch
     returns null and the centred fallback applies.
     v3.8.28 (M4): tf.position is relative to the document ruler
     origin, while artboardRect / artboards.add / m1ValidRect all work
     in absolute pasteboard coordinates — so the raw probe readings
     are the canvas edges MINUS the ruler origin, and they are
     corrected back by ADDING the origin (m1RulerOrigin) before the
     acceptance checks. Before this fix a moved origin shifted the
     stored bounds by the full move (the 72 pt margin only absorbed
     moves smaller than itself), so m1ValidRect refused valid sheets
     on one side and could pass an out-of-canvas rect on the other.
     The width/height checks are origin-invariant (the offset cancels);
     the straddle check now runs on the corrected absolute bounds,
     which is what it always meant to test. */
  var layer = null, tf = null;
  try {
    layer = doc.layers.add(); layer.name = "M1_CANVAS_PROBE";
    tf = layer.textFrames.add(); tf.contents = "M1";
    /* Read back tf.position (the frame's top-left anchor), not its
       geometricBounds: if Illustrator clamps the anchor to the canvas
       edge, the anchor IS the edge; the bounds' right/bottom edges
       would overshoot it by the frame's own width/height. Either way
       the anchor can only land inside (or on) the canvas, so the
       measured bounds are conservative — plus the 1 in margin. */
    tf.position = [-20000, 20000];
    var p1 = tf.position;
    tf.position = [20000, -20000];
    var p2 = tf.position;
    try { tf.remove(); } catch (eR1) {}
    try { layer.remove(); } catch (eR2) {}
    if (!p1 || !p2) return null;
    var ro = m1RulerOrigin(doc);
    var b = { left: p1[0] + ro[0], top: p1[1] + ro[1], right: p2[0] + ro[0], bottom: p2[1] + ro[1], source: "measured" };
    var w = b.right - b.left, h = b.top - b.bottom;
    if (!(w > 16000 && w < 16800 && h > 16000 && h < 16800)) return null;
    if (!(b.left < 0 && b.top > 0 && b.right > 0 && b.bottom < 0)) return null;
    return b;
  } catch (e) {
    try { if (tf) tf.remove(); } catch (eR3) {}
    try { if (layer) layer.remove(); } catch (eR4) {}
    return null;
  }
}
/* v3.9.59 (Large Canvas preflight): doc.scaleFactor is 10 on a
   large-canvas document, 1 otherwise (Adobe Help: Large Canvas is
   2,270 x 2,270 in, 100x the standard canvas; internally a 10x scale
   factor, and doc.width/doc.height return 1/10 of the true size on
   such a document). Guarded: a document (or mock) without the property,
   or a non-numeric value, reads as 1 — a regular canvas — so the check
   never throws on the read. */
function m1ScaleFactor(doc) {
  try {
    if (doc) {
      var sf = doc.scaleFactor;
      if (typeof sf === "number" && !isNaN(sf) && sf > 0) return sf;
    }
  } catch (eSF) {}
  return 1;
}
function m1CanvasBounds(doc, ab0) {
  /* v3.8.28 (M4): the key carries the document ruler origin as well
     as the name and artboard 0 rect. artboardRect is in absolute
     pasteboard coordinates, so moving the ruler origin does NOT change
     ab0 — without the origin in the key, a moved origin reused the
     stale (wrongly offset) bounds measured under the old origin. The
     artboard part of the key stays: moving the artboard still
     re-measures too. */
  var key = "";
  var roKey = m1RulerOrigin(doc);
  try { key = (doc.name || "?") + "|" + (ab0 ? ab0.join(",") : "") + "|ro:" + roKey[0] + "," + roKey[1] + "|sf:" + m1ScaleFactor(doc); } catch (eK) {}
  if (M1_CANVAS_BOUNDS && M1_CANVAS_BOUNDS_KEY === key) return M1_CANVAS_BOUNDS;
  var b = null;
  try { b = m1MeasureCanvas(doc); } catch (eM) { b = null; }
  if (!b) b = m1CanvasCentered();
  M1_CANVAS_BOUNDS = b; M1_CANVAS_BOUNDS_KEY = key;
  return b;
}
function m1IsCanvasError(msg) {
  /* v3.8.7 (AOoC): a canvas/artboard failure. After one of these,
     Illustrator 26 itself may be unstable — the v3.8.6 log proves it
     was alive for the ERROR line and died afterwards — so the error
     path must not touch the document again (see M1JerseyDraw).
     v3.8.27 (M3): a validation refusal (M1_VALIDATION) is NOT a canvas
     error, even though its message names the artboard rect — it must
     take the rollback path (or, refused before any mutation, the
     leave-the-previous-draw-alone path), never the skip-rollback
     canvas path. */
  if (m1IsValidationRefusal(msg)) return false;
  return /AOoC|artboard|canvas/i.test(String(msg || ""));
}
/* v3.8.27 (M3): the invalid-rect refusal is a PRE-DRAW validation error,
   not a canvas crash. The "M1_VALIDATION: " prefix on its message is
   load-bearing: m1IsCanvasError tests for it first, so the refusal is
   never mistaken for a canvas crash. A genuine AOoC from artboards.add
   (error 1095724867 / 'AOoC') carries no such prefix and still takes
   the no-rollback canvas path. A message string (not an Error property)
   carries the tag, because the message is the one thing guaranteed to
   survive throw/catch in both ExtendScript and the Node harness. */
function m1IsValidationRefusal(msg) {
  return /M1_VALIDATION/i.test(String(msg || ""));
}
function m1InvalidRectError(i, rect, rectBad) {
  return new Error("M1_VALIDATION: Sheet " + (i + 1) + " has an invalid artboard rect [" + rect.join(", ") + "]: " + rectBad + " — the run was refused instead of handing Illustrator a bad rect.");
}
function m1ValidRect(rect, bounds) {
  if (!rect || rect.length !== 4) return "not a 4-number rect";
  for (var i = 0; i < 4; i++) if (typeof rect[i] !== "number" || isNaN(rect[i])) return "coordinate " + i + " is not a number (" + rect[i] + ")";
  if (!(rect[0] < rect[2])) return "left (" + rect[0] + ") is not less than right (" + rect[2] + ")";
  if (!(rect[1] > rect[3])) return "top (" + rect[1] + ") is not greater than bottom (" + rect[3] + ")";
  var b = bounds || M1_CANVAS_BOUNDS || m1CanvasCentered();
  var ml = b.left + M1_CANVAS_MARGIN_PT, mt = b.top - M1_CANVAS_MARGIN_PT,
      mr = b.right - M1_CANVAS_MARGIN_PT, mb = b.bottom + M1_CANVAS_MARGIN_PT;
  if (rect[0] < ml || rect[1] > mt || rect[2] > mr || rect[3] < mb)
    return "outside Illustrator's canvas (16,383 pt total; usable " + Math.round(ml) + " to " + Math.round(mr) + " pt horizontally, " + Math.round(mb) + " to " + Math.round(mt) + " pt vertically, source: " + b.source + ")";
  if (rect[2] - rect[0] > M1_CANVAS_PT || rect[1] - rect[3] > M1_CANVAS_PT) return "wider/taller than 16,383 pt";
  return null;
}
// Blood group: "A+", "B-", "O+", "AB+" … also accepts "A+ve", "A POSITIVE".
// Returns the group or "" when there is none / it is not a real group.
function m1NormBlood(v) {
  var s = String(v == null ? "" : v).toUpperCase().replace(/\s+/g, "");
  s = s.replace("POSITIVE", "+").replace("NEGATIVE", "-").replace(/VE$/, "");
  if (/^(A|B|AB|O)[+-]$/.test(s)) return s;
  return "";
}

// ===== END SECTION: Canvas probe + rect validation =====
// ===== SECTION: Selected-design reading =====
// ---- selected-design (v3.3) --------------------------------------------
// The design is whatever the user has selected in Illustrator. Inspect walks
// the selection, finds the name/number text frames, groups the artwork into
// pieces and guesses each piece's role and the size the design was drawn at.
// Nothing here changes the document. Draw then duplicates the selection once
// per player, scaled to that player's size from the detected master size
// (v3.9.43, m1DesignScaleFor — per-axis, from the measured master body to
// the size row), replaces the name/number and adds the blood group above
// the name.
// (v3.8, L11: the stale "scales it" comment is fixed and the dead
// m1ScaleItem helper, which had zero callers since v3.4, is deleted.)
// The outline rectangles are only the fallback when nothing is selected
// (or the design toggle is off).
function m1ItemBounds(it) {
  try { return it.geometricBounds; } catch (e) { return null; }
}
function m1CollectTexts(item, topItem, out) {
  var isText = false;
  try { isText = (item.typename === "TextFrame"); } catch (eT) {}
  if (isText) {
    var c = "";
    try { c = String(item.contents); } catch (eC) {}
    out.push({ item: item, contents: c, bounds: m1ItemBounds(item), topItem: topItem });
    return;
  }
  var kids = null;
  try { kids = item.pageItems; } catch (eK) {}
  if (kids) for (var i = 0; i < kids.length; i++) m1CollectTexts(kids[i], topItem, out);
}
function m1TextRole(contents, numBounds, nameBounds) {
  var t = String(contents == null ? "" : contents).replace(/^\s+|\s+$/g, "");
  if (/^\d+$/.test(t)) return "NUMBER";
  if (/sponsor/i.test(t)) return "SPONSOR";
  return "OTHER";
}
/* v3.8.25 (M5): placeholder detection for mapping. MapRole only renamed
   the selection and GetMapping only listed M1_* names, so mapping a
   wrong/empty group succeeded silently and the failure only surfaced at
   Draw ("name text changed") or as a missing-name warning at Read. The
   run needs, on FRONT/BACK, a number text, a name text and (when the
   player has one) a blood text — the video-3 Feature 10 readout reports
   exactly that ("Number text → FRONT_NUMBER [content: 02]" /
   "Blood text → NOT FOUND"). Detection reuses the read flow's rules:
   a number frame is digits-only (m1TextRole NUMBER, tallest wins); a
   blood frame is a blood-group string (A+, B-, O+, AB+ …); the name
   frame is the non-number, non-blood, non-sponsor text nearest above
   the number frame's centre (same column), else the largest such text
   — the same pick m1BuildPieces makes. Text frames are collected
   recursively (m1CollectTexts), so placeholders nested inside a
   sub-group are found too. Empty contents never count. A mapped item
   with NO placeholders does NOT fail the mapping — every slot reports
   "" (NOT FOUND) so the operator can see it and fix it before running.
   Only FRONT/BACK are scanned; other roles carry no placeholders.
   (v3.9.2: name-based recognition — a text frame NAMED as a
   placeholder is that placeholder even when its content is not
   digits. The placeholder names are the original's Manual Layer
   Rename Guide / Help names: FRONT_NUMBER, BACK_NUMBER,
   JERSEY_NUMBER, JERSEY_NAME, BLOOD_GROUP. M1 used to find
   placeholders by content only, so a named frame with non-digit
   content was never detected — the Farhad file's JERSEY_NAME frame
   ("SUJON MIA") was only found by content luck, and the real file's
   FARHAD frame sits nearer above the number than the sponsor line
   does. Read-only, never renamed, through the same tolerant
   normalisation as the v3.9.0 aliases (m1RoleNameKey: strip
   spaces/underscores/hyphens, uppercase), so "front number" and
   "Front_Number" match too and a near-miss ("FRONTNUMBER2") matches
   nothing. (v3.9.72, deep audit C-B10: content wins over name for EVERY
   slot now, not just JERSEY_NAME's sponsor check (v3.9.29) — a *_NUMBER
   frame claims the number only when its contents are digits (m1TextRole
   NUMBER), a BLOOD_GROUP frame only when its contents normalise to a
   blood group (m1NormBlood); anything else claims nothing and the slot
   falls through to the content rules, so the mapping readout says NOT
   FOUND instead of reporting sponsor text as the number or a name as the
   blood. A named frame with no contents passed still claims its slot —
   one-arg callers are unaffected.) A frame claimed by name is never
   re-picked as another slot by content.
   A named frame with empty contents claims nothing — the empty
   rule above still holds, and the slot falls through to content.) */
function m1PlaceholderNameRole(name, contents) {
  var k = m1RoleNameKey(name);
  if (k === "FRONTNUMBER" || k === "BACKNUMBER" || k === "JERSEYNUMBER") {
    /* v3.9.72 (deep audit C-B10): content wins over name for the number
       slots too — the v3.9.29 sponsor check covered JERSEY_NAME only, so
       a frame named FRONT_NUMBER holding "sponsored by ACME" claimed the
       number slot and the mapping readout reported it as the number. The
       test is the existing content rule (m1TextRole NUMBER: digits-only,
       the same test the content number search uses) — no new heuristic.
       A named number frame with no contents passed (one-arg callers)
       still claims the slot; empty contents claim nothing, as before
       (m1DetectPlaceholders skips empty frames). */
    if (contents != null && m1TextRole(contents) !== "NUMBER") return null;
    return "number";
  }
  if (k === "JERSEYNAME") {
    /* v3.9.29: content wins over name for sponsor text — a frame named
       JERSEY_NAME whose CONTENTS are a sponsor line (the same
       /sponsor/i test m1TextRole uses) is NEVER the player-name
       placeholder. The original engine bound the sponsor line's frame
       as JERSEY_NAME and wrote the player name into it; M1's Read path
       never did that, but the mapping/scan path did report the sponsor
       line as the name. The frame claims no name slot here; it may
       still be reported as a sponsor placeholder if such a slot
       exists — m1DetectPlaceholders has none, so it is not a name
       placeholder at all. A JERSEY_NAME frame with a real name (or no
       contents passed) is still the name placeholder. */
    if (contents != null && m1TextRole(contents) === "SPONSOR") return null;
    /* v3.10.65 (H2-P2f, section audit): content wins over name for blood
       content too — a frame named JERSEY_NAME holding a blood group
       ("A+", "A+ve", "A POSITIVE") is NEVER the player-name placeholder;
       the v3.10.64 (H2-P2e) blood content search picks it up as blood instead, so
       the readout is {number:"33", name:"", blood:"A+"} instead of
       {number:"33", name:"A+", blood:""}. The test is the existing
       normaliser m1NormBlood — the same test the named BLOOD_GROUP branch
       already uses, so no new heuristic. A JERSEY_NAME frame with a real
       name (or no contents passed) still claims the slot. */
    if (contents != null && m1NormBlood(contents)) return null;
    return "name";
  }
  if (k === "BLOODGROUP") {
    /* v3.9.72 (deep audit C-B10): content wins over name for the blood
       slot — a frame named BLOOD_GROUP holding "FARHAD" claimed the blood
       slot and the mapping readout reported it as the blood group. The
       test is the existing normaliser (m1NormBlood) — no new heuristic.
       A named blood frame with no contents passed still claims the slot;
       empty contents claim nothing, as before. */
    if (contents != null && !m1NormBlood(contents)) return null;
    return "blood";
  }
  return null;
}
function m1DetectPlaceholders(item) {
  var texts = [];
  try { m1CollectTexts(item, item, texts); } catch (eC) {}
  var i, c;
  // v3.9.2 (name-based, first): a frame named as a placeholder claims
  // that placeholder when its contents agree with the slot — v3.9.29:
  // a frame named JERSEY_NAME whose contents are a sponsor line never
  // claims the name slot (content wins over name for sponsor text);
  // v3.9.72 (deep audit C-B10): the same content-wins rule now covers
  // every slot — a *_NUMBER frame only when its contents are digits,
  // a BLOOD_GROUP frame only when its contents normalise to a blood
  // group. A frame whose contents disagree claims nothing here and falls
  // through to the content rules below.
  // First named frame per slot wins; a frame with no name (or an
  // unrelated name) is untouched by this pass and falls through to
  // the content rules below.
  var namedNum = -1, namedName = -1, namedBlood = -1;
  for (i = 0; i < texts.length; i++) {
    var nm = null;
    try { nm = texts[i].item ? texts[i].item.name : null; } catch (eN) { nm = null; }
    var cc0 = String(texts[i].contents == null ? "" : texts[i].contents).replace(/^\s+|\s+$/g, "");
    if (!cc0) continue;
    var pr = m1PlaceholderNameRole(nm, texts[i].contents);
    if (pr === "number" && namedNum < 0) namedNum = i;
    else if (pr === "name" && namedName < 0) namedName = i;
    else if (pr === "blood" && namedBlood < 0) namedBlood = i;
  }
  // Number: digits-only frame, tallest wins (same rule as the read flow).
  // Skipped when a frame is named as the number; a frame claimed as the
  // name or the blood by name is never re-picked as the number by content.
  var numIdx = namedNum, numH = 0;
  if (numIdx < 0) {
  for (i = 0; i < texts.length; i++) {
    if (i === namedName || i === namedBlood) continue;
    c = String(texts[i].contents == null ? "" : texts[i].contents).replace(/^\s+|\s+$/g, "");
    if (!c) continue;
    if (m1TextRole(c) === "NUMBER" && texts[i].bounds) {
      var h = texts[i].bounds[1] - texts[i].bounds[3];
      if (h > numH) { numH = h; numIdx = i; }
    }
  }
  }
  // Blood: a frame whose whole contents are a blood group (A+, B-, O+, AB+).
  // Skipped when a frame is named as the blood; a frame claimed as the
  // number or the name by name is never re-picked as the blood by content.
  /* v3.10.64 (H2-P2e, section audit): the search used to test the raw
     pattern /^(A|B|AB|O)[+-]$/ on the upper-cased, space-stripped
     contents, so a blood frame holding "A+ve" or "A POSITIVE" was missed
     and the name pick then took the blood frame as the name
     ({number:"33", name:"A+ve", blood:""}). It now tests the existing
     normaliser m1NormBlood, which already accepts those forms
     (POSITIVE->"+", NEGATIVE->"-", trailing VE stripped) — the same
     normaliser the named BLOOD_GROUP branch and the read flow already
     use, so no new heuristic. */
  var bloodIdx = namedBlood;
  if (bloodIdx < 0) {
  for (i = 0; i < texts.length; i++) {
    if (i === numIdx || i === namedName) continue;
    c = String(texts[i].contents == null ? "" : texts[i].contents);
    if (m1NormBlood(c)) { bloodIdx = i; break; }
  }
  }
  // Name: nearest above the number frame's centre (same column), else
  // the largest non-number, non-blood, non-sponsor text — the read
  // flow's pick (m1BuildPieces).
  function isNameCandidate(idx) {
    if (idx === numIdx || idx === bloodIdx) return false;
    var cc = String(texts[idx].contents == null ? "" : texts[idx].contents).replace(/^\s+|\s+$/g, "");
    if (!cc) return false;
    if (m1TextRole(cc) === "SPONSOR") return false;
    return true;
  }
  // Name: nearest above the number frame's centre (same column), else
  // the largest non-number, non-blood, non-sponsor text — the read
  // flow's pick (m1BuildPieces). Skipped when a frame is named as the
  // name; isNameCandidate already excludes the number/blood slots, so
  // a named number/blood frame is never re-picked as the name either.
  var nameIdx = namedName;
  if (nameIdx < 0) {
  if (numIdx >= 0 && texts[numIdx].bounds) {
    var numCx = (texts[numIdx].bounds[0] + texts[numIdx].bounds[2]) / 2;
    var numCy = (texts[numIdx].bounds[1] + texts[numIdx].bounds[3]) / 2, bestGap = 1e9;
    for (i = 0; i < texts.length; i++) {
      if (!isNameCandidate(i) || !texts[i].bounds) continue;
      var tcx = (texts[i].bounds[0] + texts[i].bounds[2]) / 2;
      var tcy = (texts[i].bounds[1] + texts[i].bounds[3]) / 2;
      if (tcy > numCy && Math.abs(tcx - numCx) < 400) {
        var gap = tcy - numCy;
        if (gap < bestGap) { bestGap = gap; nameIdx = i; }
      }
    }
  }
  if (nameIdx < 0) {
    var maxN = 0;
    for (i = 0; i < texts.length; i++) {
      if (!isNameCandidate(i) || !texts[i].bounds) continue;
      var a = (texts[i].bounds[2] - texts[i].bounds[0]) * (texts[i].bounds[1] - texts[i].bounds[3]);
      if (a > maxN) { maxN = a; nameIdx = i; }
    }
  }
  }
  function contentAt(idx) {
    if (idx < 0) return "";
    return String(texts[idx].contents == null ? "" : texts[idx].contents).replace(/^\s+|\s+$/g, "");
  }
  /* v3.10.64 (H2-P2e): the blood slot is reported normalised through
     m1NormBlood — a frame holding "A+ve" or "A POSITIVE" reports blood
     "A+", not the raw contents. contentAt(-1) is "", and m1NormBlood("")
     is "", so the NOT FOUND case still reports "". */
  return { number: contentAt(numIdx), name: contentAt(nameIdx), blood: m1NormBlood(contentAt(bloodIdx)) };
}
function m1PlaceholdersJson(ph) {
  if (!ph) return "null";
  return '{"number":"' + m1JsonEscape(ph.number || "") + '","name":"' + m1JsonEscape(ph.name || "") + '","blood":"' + m1JsonEscape(ph.blood || "") + '"}';
}
// Guess the role of each top-level piece. pieces: [{item,bounds,w,h,area}].
// texts: collected text frames. The BACK is the largest piece whose x-range
// holds the name/number centre-x; FRONT is the other largest piece; SLEEVE
// is wide and short; PANT is tall; EXTRA is tiny. A piece fully inside
// another is a child of the largest container (e.g. a chest logo on the
// front body) and moves with it — it is not packed on its own.
function m1GuessRoles(pieces, texts, anchorCx) {
  var i, j, p, q;
  for (i = 0; i < pieces.length; i++) pieces[i].role = "PIECE";
  // containment: child of the largest piece that fully contains it
  /* v3.10.143 (live P2): a sleeve never folds into another sleeve. When a half sleeve and a full sleeve for one side sit on the same artboard spot, the half sleeve used to become the full sleeve's child, so only top-level pieces reached the slot filter and the Half read stored 2 pieces. The fold was built for chest logos and badges sitting on a body, not for two alternative sleeves drawn in the same place — so a sleeve-named piece (mapped name or plain shop name) is never parented under another sleeve-named piece. A sleeve under a body still folds, as today. */
  var sleeveNamed143 = [];
  for (var sn143 = 0; sn143 < pieces.length; sn143++) {
    var nm143 = "";
    try { nm143 = pieces[sn143].item ? (pieces[sn143].item.name || "") : ""; } catch (eN143) {}
    var snr143 = null;
    try { snr143 = m1TolerantRole(nm143); } catch (eT143) {}
    var snp143 = null;
    try { snp143 = m1PlainRole(nm143); } catch (eP143) {}
    var isSl143 = !!(snr143 && snr143.indexOf("SLEEVE") === 0);
    if (!isSl143 && snp143 && snp143.length) {
      for (var sq143 = 0; sq143 < snp143.length; sq143++) if (snp143[sq143].indexOf("SLEEVE") === 0) { isSl143 = true; break; }
    }
    sleeveNamed143.push(isSl143);
  }
  for (i = 0; i < pieces.length; i++) {
    var best = -1, bestArea = 0;
    for (j = 0; j < pieces.length; j++) {
      if (i === j) continue;
      if (sleeveNamed143[i] && sleeveNamed143[j]) continue;
      var a = pieces[i].bounds, b = pieces[j].bounds;
      /* v3.8.5 (H-H6): the container must be STRICTLY larger — two
         pieces with identical bounds used to parent each other, so
         both vanished and the read returned 0 pieces with ok:true. */
      if (a && b && pieces[j].area > pieces[i].area && a[0] >= b[0] - 1 && a[1] <= b[1] + 1 && a[2] <= b[2] + 1 && a[3] >= b[3] - 1) {
        if (pieces[j].area > bestArea) { bestArea = pieces[j].area; best = j; }
      }
    }
    pieces[i].parent = best;
  }
  var tops = [];
  for (i = 0; i < pieces.length; i++) if (pieces[i].parent < 0) tops.push(i);
  // name/number centre-x, for the BACK rule. Prefer the anchor passed
  // in (the number, else the name frame) — the first NUMBER/OTHER text
  // could be a front print or a sponsor name and would pick the wrong body.
  var cx = (anchorCx != null) ? anchorCx : null;
  if (cx === null) {
    for (i = 0; i < texts.length; i++) {
      var r = m1TextRole(texts[i].contents);
      if ((r === "NUMBER" || r === "OTHER") && texts[i].bounds) {
        cx = (texts[i].bounds[0] + texts[i].bounds[2]) / 2;
        break;
      }
    }
  }
  var back = -1;
  if (cx !== null) {
    var bestBackArea = 0;
    for (i = 0; i < tops.length; i++) {
      p = pieces[tops[i]];
      if (p.bounds && cx >= p.bounds[0] && cx <= p.bounds[2] && p.area > bestBackArea) { bestBackArea = p.area; back = tops[i]; }
    }
  }
  if (back < 0) {
    // No text to anchor on: the largest piece is the back.
    var maxA = 0;
    for (i = 0; i < tops.length; i++) if (pieces[tops[i]].area > maxA) { maxA = pieces[tops[i]].area; back = tops[i]; }
  }
  if (back >= 0) pieces[back].role = "BACK";
  // FRONT = the other largest top-level piece
  var front = -1, maxF = 0;
  for (i = 0; i < tops.length; i++) {
    if (tops[i] === back) continue;
    if (pieces[tops[i]].area > maxF) { maxF = pieces[tops[i]].area; front = tops[i]; }
  }
  if (front >= 0) pieces[front].role = "FRONT";
  for (i = 0; i < tops.length; i++) {
    p = pieces[tops[i]];
    if (p.role !== "PIECE") continue;
    var wIn = p.w / 72, hIn = p.h / 72;
    /* v3.8.5 (H-H7): SLEEVE is not only "wide and short". A tall piece
       sitting BESIDE the body (its centre-x outside the back piece's
       x-range — the sleeve zone) is a sleeve, not a pant; a large piece
       beside the body is a sleeve too, not a free PIECE no toggle can
       remove. A tall piece inside the body's x-range stays PANT. */
    var pcx = p.bounds ? (p.bounds[0] + p.bounds[2]) / 2 : 0;
    /* Sleeve zone = beside the body AND at shoulder height: the piece's
       top edge is at or above the back piece's top edge. Pants also sit
       beside the body, but lower down (their tops are below the body's
       top), so they must stay PANT. */
    var besideBody = (back >= 0 && p.bounds && (pcx < pieces[back].bounds[0] || pcx > pieces[back].bounds[2]) && p.bounds[1] >= pieces[back].bounds[1] - 72);
    /* v3.10.130 (fourth re-pass P2-1): a tiny item is never a sleeve —
       a chest badge / size tag / mark (area < 10% of the back, the
       existing EXTRA threshold) used to be guessed SLEEVE here, given
       len "half" by the height rule, and then silently deleted from
       every Full player's file by Lite (and packed as a phantom 3rd
       sleeve by the main path). A real sleeve is never that small.
       The tiny item falls through to EXTRA below (never packed). */
    var tiny130 = (back >= 0 && p.area < pieces[back].area * 0.1);
    if (!tiny130 && wIn >= hIn && back >= 0 && (p.area < pieces[back].area * 0.6 || besideBody)) { p.role = "SLEEVE"; p.shapeGuessed = "SLEEVE"; }
    else if (!tiny130 && hIn > wIn * 1.3 && besideBody) { p.role = "SLEEVE"; p.shapeGuessed = "SLEEVE"; }
    /* v3.10.134 (fifth re-pass P3-2): the PANT branch lacked the tiny
       guard the two SLEEVE branches have, so a tiny tall-thin stray
       (350x1000 pt, 9.90% of the back) was guessed PANT and its H-H7
       warning pointed at the wrong piece. A tiny item now falls through
       to EXTRA, like the SLEEVE branches. */
    else if (!tiny130 && hIn > wIn * 1.3) { p.role = "PANT"; p.shapeGuessed = "PANT"; }
    else if (tiny130) p.role = "EXTRA";
    else p.shapeGuessed = "PIECE";
  }
  return tops;
}
// ===== END SECTION: Selected-design reading =====
// ===== SECTION: Selected designs + templates + ReadDesign =====
// ---- selected designs (v3.4) -------------------------------------------
// Md. has TWO designs: a Half-sleeve design and a Full-sleeve design. The
// Half/Full column in the CSV only tells the extension WHICH design to use
// for that customer. The Size column scales the design to that player's
// size (v3.9.43 — per-axis from the detected master size, m1DesignScaleFor):
// the whole unit scales, sleeves by the body factors, and the name, number
// and blood scale with it. Half/Full never squashes or stretches a sleeve
// on its own — it only picks the design.
// "Read Half design" / "Read Full design" copies the selected artwork into
// a hidden template layer (M1_TEMPLATE_HALF / M1_TEMPLATE_FULL) in the
// document, so both designs stay available for the whole run even though
// only one can be selected at a time. Draw duplicates from the template
// layer matching each player's sleeve, replaces the name/number and adds
// the blood group above the name. The outline rectangles are only the
// fallback when design mode is off.
function m1TemplateLayerName(slot) { return slot === "full" ? "M1_TEMPLATE_FULL" : "M1_TEMPLATE_HALF"; }
function m1SlotName(slot) { return slot === "full" ? "Full-sleeve" : "Half-sleeve"; }
function m1SlotReadButton(slot) { return slot === "full" ? "Read Full design" : "Read Half design"; }
// The effective selection: if the whole design is one group, open it
// and use its children instead — a single group would otherwise read as
// one giant piece (the whole 80-inch layout) instead of front/back/sleeves.
// A group that is really one piece (a body with its logo inside it) is
// safe to open: the containment rule re-attaches the logo to the body.
// ---- v3.8.15 (H8): the clipping (mask) path of a Clip Group --------
// Illustrator marks a Clip Group on the DOM itself — nothing is guessed
// from shape, colour or size:
//   - GroupItem.clipped === true on the group, and
//   - PathItem.clipping === true on the mask path itself (the white
//     pattern shape dragged onto the piece in the video). A compound-path
//     mask carries the flag on its first sub-path instead
//     (CompoundPathItem.pathItems[0].clipping).
// v3.8.19 (R-M3): the unflagged fallback is GONE. v3.8.15 fell back to
// kids[0] on the claim "the mask is the topmost item, which is the first
// child" — backwards. Adobe's own Help ("Change the stacking order of
// objects": objects stack in creation order, the first at the back and the
// most recent at the front) means pageItems[0] is the BOTTOMMOST child, not
// the topmost — so in the video-3 construction (artwork drawn first, mask
// dragged on last) the fallback skipped the ARTWORK and kept the mask as
// the piece: the exact H8 bug, silently, with no warning. There IS a DOM
// stacking signal, PageItem.zOrderPosition ("The drawing order of the art
// within its group or layer", CS5 type library) — a Layers-panel
// replication script sorts it DESCENDING to list topmost first, so the MAX
// is the topmost — but Adobe's own reference never states the direction,
// and the property is known to throw "Internal Error" on nested items, so
// it is used ONLY as a cross-check, never as the sole reason to drop a
// piece. An unflagged mask is skipped only when ONE path child STRICTLY
// encloses every other bounded child (a mask that merely equals the
// artwork — the usual case — can never pass, so a tie can never
// misidentify), and, when the stacking order could be read, that child is
// also the topmost path by zOrderPosition; any conflict means no skip.
// Anything less confident returns null and sets M1_CLIP_WARN: the group is
// read as unmasked, all children stay pieces, and the warning travels to
// the panel in the read response (merged into warnings by
// m1AnalyseSelection) instead of a piece being silently dropped. The
// flagged paths below are unchanged (v3.8.15 behaviour). Returns the mask
// item, or null when the group is not a Clip Group or no mask could be
// identified with confidence.
var M1_CLIP_WARN = null;
function m1ClipPathOf(group) {
  var kids = null, isClipped = false;
  try { kids = group.pageItems; } catch (eK) {}
  try { isClipped = (group.clipped === true); } catch (eC) {}
  M1_CLIP_WARN = null;
  if (!kids || kids.length === 0) return null;
  if (!isClipped) return null;
  for (var i = 0; i < kids.length; i++) {
    var k = kids[i], tn = "";
    try { tn = k.typename; } catch (eT) {}
    if (tn === "PathItem") {
      var cl = false;
      try { cl = (k.clipping === true); } catch (eCl) {}
      if (cl) return k;
    } else if (tn === "CompoundPathItem") {
      var subs = null;
      try { subs = k.pathItems; } catch (eS) {}
      if (subs && subs.length) {
        var cl2 = false;
        try { cl2 = (subs[0].clipping === true); } catch (eCl2) {}
        if (cl2) return k;
      }
    }
  }
  /* No child carries the clipping flag. Never guess by position — see the
     header note above. Two signals, both guarded, both required to agree
     before anything is skipped:
     (a) zTop: the path child with the highest zOrderPosition (the DOM's
     own drawing order). Every path child must report a number and the
     maximum must be unique; any throw or missing value makes the
     stacking order unreadable (zOk false) instead of guessed. Text
     frames are ignored here — only a path can be a mask, and a text
     added last would otherwise outrank the mask.
     (b) shapeTop: the ONE path child whose bounds STRICTLY enclose every
     other bounded child's bounds (at least one edge strictly outside
     each of them — identical bounds, the usual mask == artwork case,
     can never pass). A mask that merely equals the artwork is a tie,
     and a tie is never resolved by dropping a piece. */
  var zTop = null, zOk = false, shapeTop = null;
  var zVals = [], zMax = null, zMaxCount = 0, zTopIdx = -1;
  for (var zi = 0; zi < kids.length; zi++) {
    var zk = kids[zi], ztn = "";
    try { ztn = zk.typename; } catch (eZT) {}
    if (ztn !== "PathItem" && ztn !== "CompoundPathItem") { zVals.push(null); continue; }
    var zv = null;
    try { zv = zk.zOrderPosition; } catch (eZ) { zv = null; }
    if (typeof zv !== "number") { zVals.push(null); continue; }
    zVals.push(zv);
    if (zMax === null || zv > zMax) { zMax = zv; zMaxCount = 1; zTopIdx = zi; }
    else if (zv === zMax) { zMaxCount++; }
  }
  if (zTopIdx >= 0 && zMaxCount === 1) {
    var allPathsRanked = true;
    for (var zc = 0; zc < kids.length; zc++) {
      var zct = "";
      try { zct = kids[zc].typename; } catch (eZCT) {}
      if ((zct === "PathItem" || zct === "CompoundPathItem") && zVals[zc] === null) { allPathsRanked = false; break; }
    }
    if (allPathsRanked) { zTop = kids[zTopIdx]; zOk = true; }
  }
  for (var si = 0; si < kids.length; si++) {
    var sk = kids[si], stn = "";
    try { stn = sk.typename; } catch (eST) {}
    if (stn !== "PathItem" && stn !== "CompoundPathItem") continue;
    var sb = m1ItemBounds(sk);
    if (!sb) continue;
    var enclosesAll = true;
    for (var oi = 0; oi < kids.length; oi++) {
      if (oi === si) continue;
      var ob = m1ItemBounds(kids[oi]);
      if (!ob) continue;
      var inside = (sb[0] <= ob[0] && sb[1] >= ob[1] && sb[2] >= ob[2] && sb[3] <= ob[3]);
      var strict = (sb[0] < ob[0] || sb[1] > ob[1] || sb[2] > ob[2] || sb[3] < ob[3]);
      if (!inside || !strict) { enclosesAll = false; break; }
    }
    if (enclosesAll) {
      if (shapeTop) { shapeTop = "AMBIG"; break; }
      shapeTop = sk;
    }
  }
  if (shapeTop && shapeTop !== "AMBIG") {
    if (zOk && zTop !== shapeTop) {
      M1_CLIP_WARN = "This Clip Group has no clipping flag, and the stacking order and the shape disagree about which path is the mask, so NO path was skipped — the mask may be read as an extra piece. In Illustrator, select the mask path and check it is the topmost item, or re-make the Clip Group, then read the design again.";
      return null;
    }
    M1_CLIP_WARN = "This Clip Group has no clipping flag, so the mask was identified by its shape (the one path that encloses all the others" + (zOk ? " — and the stacking order agrees it is the topmost" : " — the stacking order could not be read") + "), not by Illustrator's clipping property. Check the read pieces: if the mask is listed as a piece, ungroup and re-make the Clip Group, then read again.";
    return shapeTop;
  }
  /* No confident identification: do NOT skip anything. The group is read
     as unmasked and the warning says so — a wrong silent skip (the old
     kids[0] fallback) dropped the artwork itself. */
  M1_CLIP_WARN = "This Clip Group has no clipping flag and the mask could not be identified with confidence (no single path encloses all the others), so NO path was skipped — the mask may be read as an extra piece. In Illustrator, select the mask path and check it is the topmost item, or re-make the Clip Group, then read the design again.";
  return null;
}
function m1EffectiveSelection(doc) {
  var sel = doc.selection, depth = 0, groupRole = null, clipPath = null;
  /* v3.8 (H8): remember the opened group's mapped name BEFORE opening
     it. The v3.7 code opened the group and the M1_FRONT name on it was
     never read again, so a grouped design lost its mapping. */
  if (sel && sel.length === 1) {
    try {
      var gName = sel[0].name || "";
      if (sel[0].typename === "GroupItem") {
        var gRole = m1TolerantRole(gName); // v3.8.53 (M4): tolerant — "m1_front" forces FRONT like "M1_FRONT".
        /* v3.8.78 (S4-M1): a renamed-back group keeps its M1_BIND tag — the
           tag is consulted when the name is not itself a tolerant role
           name, the same precedence GetMapping (v3.8.45) and the scan
           (v3.8.51) use. A name that IS a role name still wins over a
           stale tag. */
        if (!gRole) { try { gRole = m1NoteRole(sel[0]); } catch (eGT) {} }
        if (gRole) groupRole = gRole;
      }
    } catch (eG) {}
  }
  /* v3.10.60 (H2-P2a, section audit): the group-open loop never opened
     more than one level - two defects. (1) A group with exactly 1 child
     was never opened (kids.length < 2 broke), so a single-child wrapper
     read as one giant piece (role BACK, 4000x2500 pt, drawn 55.6 in wide).
     (2) After opening, sel = kids (length >= 2), so the sel.length !== 1
     test broke the next iteration - depth 2-3 was unreachable, and
     two-level nesting opened the outer only (2 pieces instead of 4).
     The loop now descends from a LONE group only: pass 1 opens the
     single selected group whatever it is (any child count >= 1, masked
     or not - the old pass-1 behaviour, mask remembered); passes 2 and
     later descend only through a PURE wrapper level, where every item is a
     group. A level that mixes groups with leaf pieces IS the piece list
     - a body group with its logo inside is a piece, not a wrapper - so
     nothing more opens there. A Clip Group (GroupItem.clipped === true,
     the DOM's own marker) IS one masked piece and is never opened after
     pass 1. A multi-item selection is already the pieces and is never
     opened at all, except a mapped FRONT/BACK group holding 2+
     side-by-side pieces (below). A pass with no group to open ends
     the loop. */
  /* v3.10.106 (DC-P2-18, deep check): the loop ran 3 passes, so a design wrapped in FOUR pure wrapper groups still read as one giant piece. It now runs until no pure-wrapper level remains — 30 passes is the safety cap; a pass with no group to open still ends it. */
  for (var d = 0; d < 30; d++) {
    if (!sel || sel.length === 0) break;
    /* Passes 2 and later descend only through a pure wrapper level: if the
       frontier mixes groups with leaf pieces, it IS the piece list and
       nothing more opens. */
    if (d > 0) {
      var allGroups = true;
      for (var gi = 0; gi < sel.length; gi++) {
        var gtn = "";
        try { gtn = sel[gi].typename; } catch (eGT) {}
        if (gtn !== "GroupItem") { allGroups = false; break; }
      }
      if (!allGroups) break;
    }
    var next = [], openedAny = false;
    for (var oi = 0; oi < sel.length; oi++) {
      var cand = sel[oi], ckids = null, cIsGroup = false;
      try { ckids = cand.pageItems; } catch (eK2) {}
      try { cIsGroup = (cand.typename === "GroupItem"); } catch (eT2) {}
      if (!cIsGroup || !ckids || ckids.length < 1) { next.push(cand); continue; }
      /* Pass 1 is the original selection: open only a lone group, exactly
         like the old loop. Passes 2 and later open only plain container groups. A
         Clip Group stays whole. The clipped test reads the DOM marker
         directly - it must NOT call m1ClipPathOf here, which resets
         M1_CLIP_WARN. */
      /* v3.10.144 (eighth re-pass READ P3-2): a mapped FRONT/BACK group
         pulled in with the other pieces used to stay whole — the
         auto-get makes the selection multi-item, and pass 1 opened a
         group only when it was the lone selection, so a group holding
         both bodies stored as one wide FRONT piece and the BACK was
         lost. A mapped FRONT/BACK group now opens in a multi-item
         selection too, but only when it holds 2+ pieces that sit side
         by side (no child geometrically inside another) — a grouped
         front with its logo inside it still reads as one piece, and a
         mapped sleeve group is never opened here. */
      if (d === 0 && sel.length !== 1) {
        var gRole144 = null;
        try { gRole144 = m1TolerantRole(cand.name || ""); } catch (eGR144) {}
        if (!gRole144) { try { gRole144 = m1NoteRole(cand); } catch (eGR144b) {} }
        if (gRole144 !== "FRONT" && gRole144 !== "BACK") { next.push(cand); continue; }
        var topKids144 = 0;
        for (var tk144 = 0; tk144 < ckids.length; tk144++) {
          var tb144 = null;
          try { tb144 = m1ItemBounds(ckids[tk144]); } catch (eTB144) {}
          if (!tb144 || tb144.length < 4) continue;
          var inside144 = false;
          for (var tj144 = 0; tj144 < ckids.length; tj144++) {
            if (tj144 === tk144) continue;
            var ob144 = null;
            try { ob144 = m1ItemBounds(ckids[tj144]); } catch (eOB144) {}
            if (!ob144 || ob144.length < 4) continue;
            var aArea144 = (tb144[2] - tb144[0]) * (tb144[1] - tb144[3]);
            var bArea144 = (ob144[2] - ob144[0]) * (ob144[1] - ob144[3]);
            if (bArea144 > aArea144 && tb144[0] >= ob144[0] - 1 && tb144[1] <= ob144[1] + 1 && tb144[2] <= ob144[2] + 1 && tb144[3] >= ob144[3] - 1) { inside144 = true; break; }
          }
          if (!inside144) topKids144++;
        }
        if (topKids144 < 2) { next.push(cand); continue; }
        if (!groupRole) groupRole = gRole144;
      }
      if (d > 0) {
        var cClipped = false;
        try { cClipped = (cand.clipped === true); } catch (eC2) {}
        if (cClipped) { next.push(cand); continue; }
      }
      /* v3.8.15 (H8): if the group just opened is a Clip Group, remember
         its mask path so the analyser can skip it as a piece (below). A
         further open replaces the mask, so a stale mask is never kept:
         opening a non-clipped group clears it (m1ClipPathOf returns
         null). The mask stays IN sel - only the piece list drops it - so
         the stored template still holds the whole clipped design and
         Draw duplicates it exactly as drawn. */
      clipPath = m1ClipPathOf(cand);
      for (var ci = 0; ci < ckids.length; ci++) next.push(ckids[ci]);
      openedAny = true;
    }
    if (!openedAny) break;
    sel = next; depth++;
  }
  var out = [];
  for (var i = 0; i < sel.length; i++) out.push(sel[i]);
  return { items: out, opened: depth, groupRole: groupRole, clipPath: clipPath };
}
// Walk the selection and work out what it is: pieces with roles, the
// name/number text frames, and how wide the design was drawn (BACK width
// in inches). Returns {ok:false,message} or the analysis. Changes nothing.
// NOTE: a text's "owner" is the TPL (selection index) of its piece, not the
// piece's position in the pieces list — the two differ whenever the
// selection has a text frame before the artwork, and v3.3 compared them
// as if they were the same, so name/number texts were never moved or
// replaced for such a selection.
/* v3.10.115 (FIX 1 — Read Half/Full slot filter): the sleeve LENGTH
   (half vs full) of one sleeve piece, from its name only. A mapped
   M1_SLEEVE_*_HALF/FULL name says it directly (tolerant, so any
   spelling works, and the SLEEVE_L_H / SLEEVE_R_F aliases too); a bare
   shop name says it too — R_H / R_HF / L_H / L_HF are the right/left
   HALF sleeve (HF = HalF, first+last letters), R_F / L_F the FULL
   sleeve. This is Read-local on purpose: the bare names must NOT enter
   the global tolerant map, or the scan and GetMapping would start
   treating every "RH" layer as a sleeve. Returns "half" | "full" |
   null (unknown). */
function m1SleeveLenOf(nm) {
  var fr = null;
  try { fr = m1TolerantRole(nm || ""); } catch (eT) {}
  if (fr === "SLEEVE_L_HALF" || fr === "SLEEVE_R_HALF") return "half";
  if (fr === "SLEEVE_L_FULL" || fr === "SLEEVE_R_FULL") return "full";
  var k = "";
  try { k = m1RoleNameKey(nm || ""); } catch (eK) {}
  if (k === "RH" || k === "RHF" || k === "LH" || k === "LHF") return "half";
  if (k === "RF" || k === "LF") return "full";
  /* v3.10.143 (live P1): a plain shop name ("Sleeve Half" / "Sleeve Full") carries its length in words, but neither the tolerant role nor the short keys see it — the name fell through to the shape guess, and a tall half sleeve (ratio over 0.7) was labelled full and dropped from the Half read. The plain role already parses the half/full word (the side it may also carry is not needed here), so it is consulted last; the shape rule now decides only for sleeves with no name hint at all. */
  var pr143 = null;
  try { pr143 = m1PlainRole(nm || ""); } catch (eP143) {}
  if (pr143 && pr143.length) {
    for (var q143 = 0; q143 < pr143.length; q143++) {
      if (pr143[q143].indexOf("HALF") >= 0) return "half";
      if (pr143[q143].indexOf("FULL") >= 0) return "full";
    }
  }
  return null;
}
function m1AnalyseSelection(doc) {
  /* v3.8.69 (S3-L1): the clip warning is per-read, not per-session.
     M1_CLIP_WARN was reset only inside m1ClipPathOf, which a read that
     never opens a group never calls — so a lone unflagged Clip Group read
     poisoned the NEXT read: a plain two-path read came back with a Clip
     Group warning about a design that has no Clip Group in it. Clear it
     here, at the start of every read, so a read carries only warnings from
     its own content. The reset inside m1ClipPathOf stays (each call there
     still starts fresh); a read that actually opens an unflagged group
     sets the warning again, exactly as before. */
  M1_CLIP_WARN = null;
  var eff = m1EffectiveSelection(doc);
  var sel = eff.items;
  if (!sel || sel.length === 0) return { ok: false, message: "Nothing is selected. Select the jersey design in Illustrator first, then read it again." };
  var pieces = [], texts = [], i;
  for (i = 0; i < sel.length; i++) {
    var it = sel[i];
    var isText = false;
    try { isText = (it.typename === "TextFrame"); } catch (eT) {}
    if (isText) { m1CollectTexts(it, it, texts); continue; }
    /* v3.8.15 (H8): the clipping (mask) path of a lone Clip Group is not
       a design piece. Read alone, the mask's bounds are the clip region
       — typically the largest piece — so it used to steal BACK (or FRONT)
       and the containment rule could swallow the real artwork as its
       child. It is skipped here by identity (the Clip Group's own
       clipping-path property, found by m1ClipPathOf — by its clipping
       flag, or, only for an unflagged group, by the warned
       shape + stacking-order agreement in v3.8.19, never by position),
       and only when the group was OPENED by
       m1EffectiveSelection. A Clip Group among other top-level items is
       still one piece, mask inside it, exactly as before. Texts are
       still collected from it (a path holds none) and its selection
       index (tpl) is untouched, so the stored template keeps the whole
       clipped design. */
    if (eff.clipPath && it === eff.clipPath) { m1CollectTexts(it, it, texts); continue; }
    var b = m1ItemBounds(it);
    if (!b) continue;
    pieces.push({ item: it, bounds: b, w: b[2] - b[0], h: b[1] - b[3], area: (b[2] - b[0]) * (b[1] - b[3]), tpl: i, parent: -1, role: "PIECE" });
    m1CollectTexts(it, it, texts);
  }
  if (pieces.length === 0) return { ok: false, message: "The selection has only text and no artwork. Select the design (the artwork) as well." };
  // number frame: contents all digits; if several, the tallest wins.
  // The name/number are found BEFORE the roles, because they anchor the
  // BACK piece (M4: the old code took the centre-x from the first
  // NUMBER/OTHER text, which could be a front print or a sponsor name,
  // and then attached the name/number to the wrong body).
  var numIdx = -1, numH = 0;
  for (i = 0; i < texts.length; i++) {
    if (m1TextRole(texts[i].contents) === "NUMBER" && texts[i].bounds) {
      var h = texts[i].bounds[1] - texts[i].bounds[3];
      if (h > numH) { numH = h; numIdx = i; }
    }
  }
  // name frame: the text frame whose centre sits nearest ABOVE the number
  // frame's centre (same column, higher y). Frames may overlap vertically
  // — a big number reaches up beside the name — so the centres, not the
  // edges, decide. Fallback: the largest non-number text frame.
  // v3.9.72 (deep audit C-B9): neither pick may be a blood-group frame —
  // a frame whose whole contents normalise to a blood group (m1NormBlood)
  // is excluded the same way SPONSOR frames are. The mapping path
  // (m1DetectPlaceholders) already excludes the blood slot first; this
  // search only excluded SPONSOR, so a design with number "33" and blood
  // "A+" above it (no name text) read the blood as the name, and Draw
  // then overwrote the blood frame with the player name (the v3.9.65
  // Draw-side blood rewrite never ran on it, because its role was NAME).
  // After this fix Read reports name "" and blood "A+" on that design,
  // and the two fixes agree. (Neighbouring searches checked: the number
  // search is digits-only and the sponsor search is /sponsor/i, so a
  // blood frame can be claimed by neither — no change there.)
  /* v3.10.137 (sixth re-pass P1-1, name side): document order for the
     name tie-break below -- a depth-first walk of doc.pageItems, each
     selection item mapped to the order it sits in the document, so a
     near-tie between two names above the number breaks toward the
     design's own name (drawn first), not the neighbour's. */
  var docIdx137 = {};
  var docOrd137 = 0;
  var walkDoc137 = function (it137) {
    if (!it137) return;
    var si137 = -1;
    for (var e137 = 0; e137 < sel.length; e137++) if (sel[e137] === it137) { si137 = e137; break; }
    if (si137 >= 0 && docIdx137[si137] === undefined) docIdx137[si137] = docOrd137++;
    var kids137 = null;
    try { kids137 = it137.pageItems; } catch (eK137) {}
    if (kids137) for (var k137 = 0; k137 < kids137.length; k137++) walkDoc137(kids137[k137]);
  };
  try {
    var top137 = null;
    try { top137 = doc.pageItems; } catch (eT137) {}
    if (top137) for (var t137 = 0; t137 < top137.length; t137++) walkDoc137(top137[t137]);
  } catch (eW137) {}
  /* v3.10.139 (seventh re-pass P2-1, name side): the v137 name search
     anchored on the TALLEST number and let document order override
     proximity inside a 600-pt window, so a neighbour drawn first stole
     the name even when the own name was nearer (N2/N4b/D3b), and a
     neighbour drawn first stole the number too (B1/C10/C11) because the
     name was picked from the neighbour's number. The anchor is now the
     NUMBER frame nearest the pieces' top edge (N0, the same pick the
     slot store makes), the window is a near-exact tie only (1 pt, so
     document order breaks a true tie and never overrides a nearer
     frame), and a name candidate already claimed by another NUMBER
     frame — it is that frame's nearest name above — is skipped, so a
     neighbour's name sitting nearer the anchor than the own name cannot
     win (B1/C10/C11); when every candidate is claimed, the nearest one
     is kept, so a design whose only name is shared with a second number
     (B3/T6) still reads its name. */
  var topEdge139 = null, bottomEdge139 = null;
  for (var pe139 = 0; pe139 < pieces.length; pe139++) {
    if (pieces[pe139].bounds && pieces[pe139].bounds.length >= 4) {
      if (topEdge139 === null || pieces[pe139].bounds[1] > topEdge139) topEdge139 = pieces[pe139].bounds[1];
      if (bottomEdge139 === null || pieces[pe139].bounds[3] < bottomEdge139) bottomEdge139 = pieces[pe139].bounds[3];
    }
  }
  var numIdx139 = -1, numDist139 = 1e9, numDoc139 = 1e9;
  for (var n139 = 0; n139 < texts.length; n139++) {
    if (m1TextRole(texts[n139].contents) !== "NUMBER" || !texts[n139].bounds) continue;
    var ncy139 = (texts[n139].bounds[1] + texts[n139].bounds[3]) / 2;
    var nd139 = (topEdge139 === null) ? 1e9 : Math.abs(ncy139 - topEdge139);
    var ndi139 = 1e9;
    for (var s139 = 0; s139 < sel.length; s139++) if (sel[s139] === texts[n139].item) { ndi139 = (docIdx137[s139] === undefined) ? 1e9 : docIdx137[s139]; break; }
    if (nd139 < 1e9 && (nd139 < numDist139 - 600 || (nd139 <= numDist139 + 600 && ndi139 < numDoc139))) { numDist139 = nd139; numDoc139 = ndi139; numIdx139 = n139; }
  }
  var nearestNameAbove139 = {};
  for (var m139 = 0; m139 < texts.length; m139++) {
    if (m1TextRole(texts[m139].contents) !== "NUMBER" || !texts[m139].bounds) continue;
    var mcx139 = (texts[m139].bounds[0] + texts[m139].bounds[2]) / 2;
    var mcy139 = (texts[m139].bounds[1] + texts[m139].bounds[3]) / 2;
    var best139 = 1e9, bestName139 = -1;
    for (var q139 = 0; q139 < texts.length; q139++) {
      if (q139 === m139 || !texts[q139].bounds) continue;
      if (m1TextRole(texts[q139].contents) === "SPONSOR") continue;
      if (m1NormBlood(texts[q139].contents)) continue;
      if (m1TextRole(texts[q139].contents) === "NUMBER") continue;
      var qcx139 = (texts[q139].bounds[0] + texts[q139].bounds[2]) / 2;
      var qcy139 = (texts[q139].bounds[1] + texts[q139].bounds[3]) / 2;
      if (qcy139 > mcy139 && Math.abs(qcx139 - mcx139) < 400) {
        var qg139 = qcy139 - mcy139;
        if (qg139 < best139) { best139 = qg139; bestName139 = q139; }
      }
    }
    nearestNameAbove139[m139] = bestName139;
  }
  var nameIdx = -1;
  if (numIdx139 >= 0 && texts[numIdx139].bounds) {
    var numCx = (texts[numIdx139].bounds[0] + texts[numIdx139].bounds[2]) / 2;
    var numCy = (texts[numIdx139].bounds[1] + texts[numIdx139].bounds[3]) / 2, bestGap = 1e9, bestDoc137 = 1e9;
    var bestGapAll139 = 1e9, bestDocAll139 = 1e9, nameIdxAll139 = -1;
    var bestClaimedGap143 = 1e9, bestClaimedDoc143 = 1e9, nameIdxClaimed143 = -1;
    for (i = 0; i < texts.length; i++) {
      if (i === numIdx139 || !texts[i].bounds) continue;
      if (m1TextRole(texts[i].contents) === "SPONSOR") continue;
      if (m1NormBlood(texts[i].contents)) continue; // v3.9.72 (deep audit C-B9): a blood-group frame is never the name
      if (m1TextRole(texts[i].contents) === "NUMBER") continue; // v3.10.137 (sixth re-pass P2-2): a digits-only frame is never the name
      var tcx = (texts[i].bounds[0] + texts[i].bounds[2]) / 2;
      var tcy = (texts[i].bounds[1] + texts[i].bounds[3]) / 2;
      if (tcy > numCy && Math.abs(tcx - numCx) < 400) {
        var gap = tcy - numCy;
        var di137 = 1e9;
        for (var s137 = 0; s137 < sel.length; s137++) if (sel[s137] === texts[i].item) { di137 = (docIdx137[s137] === undefined) ? 1e9 : docIdx137[s137]; break; }
        if (gap < bestGapAll139 - 1 || (gap <= bestGapAll139 + 1 && di137 < bestDocAll139)) { bestGapAll139 = gap; bestDocAll139 = di137; nameIdxAll139 = i; }
        var claimed139 = false;
        for (var c139 = 0; c139 < texts.length; c139++) {
          if (c139 === numIdx139) continue;
          if (nearestNameAbove139[c139] === i) { claimed139 = true; break; }
        }
        if (claimed139) {
          if (gap < bestClaimedGap143 - 1 || (gap <= bestClaimedGap143 + 1 && di137 < bestClaimedDoc143)) { bestClaimedGap143 = gap; bestClaimedDoc143 = di137; nameIdxClaimed143 = i; }
          continue;
        }
        if (gap < bestGap - 1 || (gap <= bestGap + 1 && di137 < bestDoc137)) { bestGap = gap; bestDoc137 = di137; nameIdx = i; }
      }
    }
    if (nameIdx < 0) nameIdx = nameIdxAll139;
    /* v3.10.143 (eighth re-pass READ P2-1): the claimed-name skip was a veto — any name claimed by another number was dropped however near it sat, so a second number (a neighbour's, or the design's own duplicate) claiming the own name let the neighbour's name win. A claim is only a tie-breaker now: when the nearest claimed name sits clearly nearer than the nearest unclaimed one (more than 100 pt farther apart), proximity wins and the claimed name is kept; inside 100 pt the two names are effectively at the same height, the claimed one belongs to the other number's design, and the unclaimed one wins — the shape the skip was built for. */
    else if (nameIdxClaimed143 >= 0 && bestGap - bestClaimedGap143 > 100) nameIdx = nameIdxClaimed143;
  }
  /* v3.10.140 (seventh re-pass P3-1): the name search only looked ABOVE
     the number, so a design whose own name sits below its number (on the
     body) lost to a neighbour name above it — the neighbour was the only
     candidate above, and the largest-text fallback never ran because a
     name had been found. A text printed ON the pieces unambiguously
     belongs to this design (it sits on the body), while a text above the
     top edge could belong to either design. So when the picked name
     sits above the pieces' top edge and a name candidate sits on the
     pieces (cy inside the pieces' y-range, below the number, in the
     same 400-pt column), the on-piece candidate wins — the nearest one
     below the number, mirroring the above loop's nearest-above pick.
     Tradeoff, stated plainly: a chest badge printed on the body in the
     number's column would now win over a real name above the number;
     no live test or re-pass probe covers that shape, and the on-piece
     text is the design's own by construction. */
  if (nameIdx >= 0 && texts[nameIdx].bounds && topEdge139 !== null && bottomEdge139 !== null) {
    var pickCy144 = (texts[nameIdx].bounds[1] + texts[nameIdx].bounds[3]) / 2;
    /* v3.10.144 (eighth re-pass READ P3-1): the v140 gate (pick above the top edge) never ran when the picked name sat at/below the top edge, so a neighbour name anywhere between the number and the top edge beat the own on-piece name below the number (E1/E3/E7). Dropping the gate entirely is wrong — a design whose OWN name sits above its number with another name below it on the body (the farhad design: own farhad 545 pt above the number, SUJON MIA 765 pt below it) would lose its own name to the lower one. So the gate is relaxed, not removed: the search runs when the pick sits above the top edge (the v140 case, N5) OR within 400 pt of the number — the 400-pt neighbourhood the column test already uses, so a neighbour crowding the number (E1 232 pt, E3 231 pt, E7 100 pt above it) is caught while an own name printed well clear of the number (farhad 545 pt) is left alone. */
    if (pickCy144 > topEdge139 || Math.abs(pickCy144 - numCy) <= 400) {
      var bestOn140 = -1, bestBelow140 = 1e9;
      var bestClaimedOn143 = -1, bestClaimedBelow143 = 1e9;
      for (var o140 = 0; o140 < texts.length; o140++) {
        if (o140 === numIdx139 || !texts[o140].bounds) continue;
        if (m1TextRole(texts[o140].contents) === "SPONSOR") continue;
        if (m1NormBlood(texts[o140].contents)) continue;
        if (m1TextRole(texts[o140].contents) === "NUMBER") continue;
        var ocx140 = (texts[o140].bounds[0] + texts[o140].bounds[2]) / 2;
        var ocy140 = (texts[o140].bounds[1] + texts[o140].bounds[3]) / 2;
        if (ocy140 >= numCy || ocy140 < bottomEdge139 || ocy140 > topEdge139) continue;
        if (Math.abs(ocx140 - numCx) >= 400) continue;
        var claimedOn140 = false;
        for (var co140 = 0; co140 < texts.length; co140++) {
          if (co140 === numIdx139) continue;
          if (nearestNameAbove139[co140] === o140) { claimedOn140 = true; break; }
        }
        var below140 = numCy - ocy140;
        if (claimedOn140) {
          if (below140 < bestClaimedBelow143) { bestClaimedBelow143 = below140; bestClaimedOn143 = o140; }
          continue;
        }
        if (below140 < bestBelow140) { bestBelow140 = below140; bestOn140 = o140; }
      }
      /* v3.10.143 (eighth re-pass READ P2-1): the on-piece override used the same veto — a low badge printed on the body claimed the on-piece name, so the override could never use it. The same near-tie rule as the above search: a claimed on-piece name is kept when it is the only one, or clearly the nearest below the number. */
      if (bestOn140 < 0) { if (bestClaimedOn143 >= 0) nameIdx = bestClaimedOn143; }
      else if (bestClaimedOn143 >= 0 && bestBelow140 - bestClaimedBelow143 > 100) nameIdx = bestClaimedOn143;
      else if (bestOn140 >= 0) nameIdx = bestOn140;
    }
  }
  if (nameIdx < 0) {
    var maxN = 0;
    for (i = 0; i < texts.length; i++) {
      if (i === numIdx || !texts[i].bounds) continue;
      if (m1TextRole(texts[i].contents) === "SPONSOR") continue;
      if (m1NormBlood(texts[i].contents)) continue; // v3.9.72 (deep audit C-B9): a blood-group frame is never the name
      if (m1TextRole(texts[i].contents) === "NUMBER") continue; // v3.10.137 (sixth re-pass P2-2): a digits-only frame is never the name
      var a = (texts[i].bounds[2] - texts[i].bounds[0]) * (texts[i].bounds[1] - texts[i].bounds[3]);
      if (a > maxN) { maxN = a; nameIdx = i; }
    }
  }
  // BACK anchor: the number frame's centre-x, else the name frame's,
  // else nothing (the guesser falls back to the first NUMBER/OTHER text).
  var anchorCx = null;
  if (numIdx >= 0 && texts[numIdx].bounds) anchorCx = (texts[numIdx].bounds[0] + texts[numIdx].bounds[2]) / 2;
  else if (nameIdx >= 0 && texts[nameIdx].bounds) anchorCx = (texts[nameIdx].bounds[0] + texts[nameIdx].bounds[2]) / 2;
  var groupRoleWarn = null;
  var tops = m1GuessRoles(pieces, texts, anchorCx);
  /* v3.8.5 (H-H6): a read that yields 0 top-level pieces is a refusal,
     not an ok:true with an empty design — re-reading the same selection
     used to "succeed" forever while the design vanished. */
  if (!tops.length) return { ok: false, message: "The selection read as 0 top-level pieces — the artwork may be stacked exactly on top of itself, or every piece may be inside another piece. Ungroup or separate the pieces and read the design again." };
  /* v3.8 (H8): the opened group's mapped role applies to the largest
     top-level piece inside it. A group named M1_FRONT holding two
     unnamed body pieces used to read as BACK + FRONT by guesswork —
     the mapping had zero effect. The group's own name now wins. */
  if (eff.groupRole && tops.length) {
    var largestTop = -1, largestArea = 0;
    for (var lt = 0; lt < tops.length; lt++) if (pieces[tops[lt]].area > largestArea) { largestArea = pieces[tops[lt]].area; largestTop = tops[lt]; }
    if (largestTop >= 0) {
      var gr = eff.groupRole;
      if (gr === "FRONT" || gr === "BACK") pieces[largestTop].role = gr;
      /* v3.9.3: the rib branch comes BEFORE the SLEEVE prefix branch —
         "SLEEVE_RIB".indexOf("SLEEVE") === 0, so the old order read a
         group named M1_SLEEVE_RIB (or the RIB_MASTER alias) as a SLEEVE
         piece with a guessed side, and the rib branch below was never
         reached. The piece-level forced roles below already order rib
         before sleeve-prefix; the group dispatch now matches. A group
         named M1_SLEEVE_RIB was misread the same way before this
         version — no earlier test covered a rib group. */
      else if (gr === "NECK_RIB" || gr === "CUFF_RIB" || gr === "SLEEVE_RIB") pieces[largestTop].role = "RIB";
      else if (gr.indexOf("SLEEVE") === 0) {
        pieces[largestTop].role = "SLEEVE";
        /* v3.8.4: the mapped group name carries the sleeve side. */
        if (gr === "SLEEVE_L_HALF" || gr === "SLEEVE_L_FULL") pieces[largestTop].side = "L";
        else if (gr === "SLEEVE_R_HALF" || gr === "SLEEVE_R_FULL") pieces[largestTop].side = "R";
        /* v3.10.115 (FIX 1): the mapped group name carries the sleeve length too. */
        if (gr === "SLEEVE_L_HALF" || gr === "SLEEVE_R_HALF") pieces[largestTop].sleeveLen = "half";
        else if (gr === "SLEEVE_L_FULL" || gr === "SLEEVE_R_FULL") pieces[largestTop].sleeveLen = "full";
      }
      else if (gr === "SHORT_PANT") pieces[largestTop].role = "SHORT_PANT";
      else if (gr === "TROUSER") pieces[largestTop].role = "TROUSER";
      /* v3.8 fix: warns is declared later in this function (var hoisting
         left it undefined here), so pushing straight to it threw and
         killed every grouped mapped read. Record it on the result object
         via groupRoleWarn, merged into warnings at the end. */
      groupRoleWarn = "Group mapping " + "M1_" + gr + " applied to the largest piece inside the group.";
    }
  }
  // v3.7 manual role mapping: an item already named M1_FRONT, M1_BACK,
  // M1_SLEEVE_L_HALF ... keeps the role its name says, instead of the
  // guessed one. COLOR_SOURCE is a colour reference, not a piece - it
  // becomes EXTRA (never packed). Ribs pack as RIB pieces.
  // v3.8 (H11): SHORT_PANT and TROUSER keep DISTINCT roles now — the
  // v3.7 code collapsed both to PANT, so one switch packed both pieces.
  for (var ri = 0; ri < pieces.length; ri++) {
    var rn = "";
    try { rn = pieces[ri].item.name || ""; } catch (eRN) {}
    var forced = m1TolerantRole(rn); // v3.8.53 (M4): tolerant — "m1_front" forces FRONT like "M1_FRONT".
    /* v3.8.78 (S4-M1): a renamed-back piece keeps its M1_BIND tag — the
       tag is consulted when the name is not itself a tolerant role name,
       the same precedence GetMapping (v3.8.45) and the scan (v3.8.51)
       use. A name that IS a role name still wins over a stale tag. */
    if (!forced) { try { forced = m1NoteRole(pieces[ri].item); } catch (eTF) {} }
    if (forced) {
      if (forced === "COLOR_SOURCE") pieces[ri].role = "EXTRA";
      else if (forced === "SHORT_PANT") pieces[ri].role = "SHORT_PANT";
      else if (forced === "TROUSER") pieces[ri].role = "TROUSER";
      else if (forced === "NECK_RIB" || forced === "CUFF_RIB" || forced === "SLEEVE_RIB") pieces[ri].role = "RIB";
      else if (forced === "FRONT" || forced === "BACK") pieces[ri].role = forced;
      else if (forced.indexOf("SLEEVE") === 0) { pieces[ri].role = "SLEEVE"; pieces[ri].sleeveLen = (forced.indexOf("HALF") >= 0) ? "half" : (forced.indexOf("FULL") >= 0) ? "full" : null; } // v3.10.115 (FIX 1): a mapped sleeve name carries its length — the slot filter reads it below.
    }
  }
  /* v3.8.4: sleeve SIDE (L/R) for the Active Panel's split toggles.
     A piece already named M1_SLEEVE_L_HALF / M1_SLEEVE_R_FULL ... carries
     its side in the name. Otherwise, with two or more SLEEVE pieces, the
     side is guessed from the centre-x against the design's own centre-x
     (the midpoint of all top-level pieces' bounding box) — left of it is
     L, right of it is R. A single SLEEVE piece gets no side: it is drawn
     when either side of that sleeve is ON (see partOn), so a forgotten
     toggle can never silently drop the only sleeve. The side is a guess
     for unmapped designs — the Read design line in the panel shows it,
     so Md. can see which sleeve was called L and which R. */
  (function () {
    var sleeveIdx = [];
    for (var si = 0; si < pieces.length; si++) if (pieces[si].role === "SLEEVE") sleeveIdx.push(si);
    if (!sleeveIdx.length) return;
    var anchorX = null;
    /* The design's own centre-x: the midpoint of the bounding box of all
       top-level pieces. (The BACK piece's centre was tried first and is
       WRONG for Md.'s real file — his back body sits on the right of the
       artboard at centre-x 3255, essentially on top of the right sleeve's
       centre 3254.5, so both sleeves would be guessed L. The bounding-box
       midpoint is 2415 there, and it splits the sleeves correctly.) */
    var minL = null, maxR = null;
    for (var ti = 0; ti < tops.length; ti++) {
      var pb = pieces[tops[ti]].bounds;
      if (pb) {
        if (minL === null || pb[0] < minL) minL = pb[0];
        if (maxR === null || pb[2] > maxR) maxR = pb[2];
      }
    }
    if (minL !== null && maxR !== null) anchorX = (minL + maxR) / 2;
    for (var qi = 0; qi < sleeveIdx.length; qi++) {
      var pc = pieces[sleeveIdx[qi]], nm2 = "";
      /* v3.8.5 (H-H5): a side already set — by mapped name, directly or
         via the group — wins over the guess. The guess used to overwrite
         it with the centre-x value, or null it for a single sleeve. */
      if (pc.side) continue;
      try { nm2 = pc.item.name || ""; } catch (eN2) {}
      var fr2 = m1TolerantRole(nm2); // v3.8.53 (M4): tolerant — "M1_SLEEVE_L_HALF" in any spelling carries its side.
      /* v3.8.78 (S4-M1): a renamed-back sleeve keeps its M1_BIND tag —
         the tag is consulted when the name is not itself a tolerant role
         name, the same precedence GetMapping (v3.8.45) and the scan
         (v3.8.51) use. A name that IS a role name still wins over a
         stale tag. */
      if (!fr2) { try { fr2 = m1NoteRole(pc.item); } catch (eT2) {} }
      if (fr2 === "SLEEVE_L_HALF" || fr2 === "SLEEVE_L_FULL") { pc.side = "L"; continue; }
      if (fr2 === "SLEEVE_R_HALF" || fr2 === "SLEEVE_R_FULL") { pc.side = "R"; continue; }
      if (sleeveIdx.length >= 2 && pc.bounds && anchorX !== null) {
        pc.side = ((pc.bounds[0] + pc.bounds[2]) / 2 < anchorX) ? "L" : "R";
      } else pc.side = null;
      /* v3.10.115 (FIX 1): a shape-guessed sleeve still carries its length
         in a bare shop name (R_H / R_HF / L_H / L_HF = half, R_F / L_F =
         full) — the mapped-name length above does not cover it. */
      if (!pc.sleeveLen) { var slN = m1SleeveLenOf(nm2); if (slN) pc.sleeveLen = slN; }
    }
  })();
  /* v3.10.115 (FIX 1 — Read Half/Full slot filter): a sleeve with no
     length in its name gets it from its SHAPE — its height against the
     body height (BACK, else FRONT). Real ratios: half ≈ 0.32–0.35, full
     ≈ 0.84–0.92, so the grey zone 0.5–0.7 holds no real sleeve; a sleeve
     inside it (or with no body to measure against) keeps an unknown
     length, and the read refuses below rather than guessing it into the
     wrong slot. Top-level sleeves only — children ride their parent. */
  (function () {
    var bodyH = 0;
    for (var bi = 0; bi < tops.length; bi++) {
      var bp = pieces[tops[bi]];
      if (bp.role === "BACK" && bp.h > 0) { bodyH = bp.h; break; }
    }
    if (!bodyH) for (var fi = 0; fi < tops.length; fi++) {
      var fp2 = pieces[tops[fi]];
      if (fp2.role === "FRONT" && fp2.h > 0) { bodyH = fp2.h; break; }
    }
    for (var si2 = 0; si2 < tops.length; si2++) {
      var sp = pieces[tops[si2]];
      if (sp.role !== "SLEEVE" || sp.sleeveLen) continue;
      if (!bodyH) continue; // no body to measure against — length stays unknown
      var ratio = sp.h / bodyH;
      if (ratio < 0.5) sp.sleeveLen = "half";
      else if (ratio > 0.7) sp.sleeveLen = "full";
    }
  })();
  // attach every text to a piece: the piece its centre sits over (largest
  // wins), else the nearest piece by centre distance. But the NAME and
  // NUMBER always belong to the BACK piece: they sit above the back body
  // (up in the sleeve's zone), so containment alone would attach the name
  // to a sleeve — and the blood group goes above the name on the back.
  var backIdx = -1;
  for (i = 0; i < pieces.length; i++) if (pieces[i].role === "BACK") backIdx = i;
  var textsOut = [], warns = [];
  for (i = 0; i < texts.length; i++) {
    var t = texts[i], role = m1TextRole(t.contents);
    if (i === numIdx) role = "NUMBER";
    if (i === nameIdx) role = "NAME";
    var ownerIdx = -1;
    if ((role === "NAME" || role === "NUMBER") && backIdx >= 0) ownerIdx = backIdx;
    else if (t.bounds) {
      var tc = [(t.bounds[0] + t.bounds[2]) / 2, (t.bounds[1] + t.bounds[3]) / 2];
      var bestA = 0;
      for (var j = 0; j < tops.length; j++) {
        var pp = pieces[tops[j]];
        if (pp.bounds && tc[0] >= pp.bounds[0] && tc[0] <= pp.bounds[2] && tc[1] <= pp.bounds[1] && tc[1] >= pp.bounds[3] && pp.area > bestA) { bestA = pp.area; ownerIdx = tops[j]; }
      }
      if (ownerIdx < 0 && backIdx >= 0) ownerIdx = backIdx;
    }
    // A design can carry the number (or name) on both front and back:
    // every frame with the same contents, on a body piece, is a
    // name/number frame too, so both get replaced (m10).
    if (ownerIdx >= 0) {
      var oRole = pieces[ownerIdx].role;
      if ((oRole === "BACK" || oRole === "FRONT") && numIdx >= 0 && t.contents === texts[numIdx].contents) role = "NUMBER";
      if ((oRole === "BACK" || oRole === "FRONT") && nameIdx >= 0 && t.contents === texts[nameIdx].contents) role = "NAME";
    }
    // isChild: the text lives inside its owner's group, so it moves
    // with the piece automatically and must not be moved a second time.
    var isChild = false;
    if (ownerIdx >= 0) { try { isChild = (t.topItem === pieces[ownerIdx].item); } catch (eC3) {} }
    // The owner the panel/host use is the piece's TPL (selection index).
    var ownerTpl = (ownerIdx >= 0) ? pieces[ownerIdx].tpl : -1;
    var tplOf = -1;
    for (var k = 0; k < sel.length; k++) if (sel[k] === t.topItem) { tplOf = k; break; }
    textsOut.push({ contents: t.contents, role: role, owner: ownerTpl, isChild: isChild, tpl: tplOf });
  }
  /* v3.8.5 (H-H7): warn whenever a top-level piece ends up PIECE/PANT
     by shape-guess alone, so Md. can check a misread sleeve. Mapped
     names clear the flag (role was forced, not guessed). */
  for (var gi = 0; gi < tops.length; gi++) {
    var gp = pieces[tops[gi]];
    if ((gp.role === "PIECE" || gp.role === "PANT") && gp.shapeGuessed) {
      var gnm = "";
      try { gnm = gp.item.name || ""; } catch (eGN2) {}
      if (!m1TolerantRole(gnm)) warns.push("Piece " + (gi + 1) + " (" + Math.round(gp.w) + "x" + Math.round(gp.h) + " pt) was guessed as " + gp.role + " by its shape only — if it is really a sleeve, name it M1_SLEEVE_L/R_HALF or FULL and read the design again."); // v3.8.53 (M4): tolerant — a tolerantly-spelled mapped name clears the guessed flag like the canonical spelling.
    }
  }
  if (numIdx < 0) warns.push("No number text found (a text frame with only digits) — the number will not be replaced.");
  if (nameIdx < 0) warns.push("No name text found — the name will not be replaced.");
  // drawn width: the BACK width in inches (information only — the base
  // size for per-player scaling is the detected master size, v3.9.42/43).
  var drawnWIn = 0;
  if (backIdx >= 0) drawnWIn = Math.round(pieces[backIdx].w / 72 * 10) / 10;
  // C2: a top-level piece fully inside another (a chest logo sitting on
  // the body, a pocket, a badge) is not packed on its own — it moves with
  // its parent piece. Record it as a child of that piece (by tpl), so Draw
  // duplicates it and moves it with the parent instead of dropping it.
  var childrenByTpl = {};
  for (i = 0; i < pieces.length; i++) {
    if (pieces[i].parent >= 0) {
      var pTpl = pieces[pieces[i].parent].tpl;
      if (!childrenByTpl[pTpl]) childrenByTpl[pTpl] = [];
      childrenByTpl[pTpl].push(pieces[i].tpl);
    }
  }
  var piecesOut = [];
  for (i = 0; i < tops.length; i++) {
    var pc = pieces[tops[i]];
    piecesOut.push({ w: Math.round(pc.w), h: Math.round(pc.h), role: pc.role, side: pc.side || null, tpl: pc.tpl, children: childrenByTpl[pc.tpl] || [], len: (pc.role === "SLEEVE") ? (pc.sleeveLen || null) : null }); // v3.10.115 (FIX 1): sleeves carry their length (half/full/null) for the slot filter.
  }
  if (eff.opened > 0) warns.push("The selected group was opened — " + piecesOut.length + " piece(s) found inside it. Ungroup the design first if the pieces look wrong.");
  /* v3.8.19 (R-M3): an unflagged Clip Group whose mask could not be
     identified with confidence (or was identified only by shape) says so
     here — the warning is set by m1ClipPathOf for the group that was
     actually opened, and the read proceeds with all children as pieces
     rather than silently dropping one. */
  if (M1_CLIP_WARN) warns.push(M1_CLIP_WARN);
  if (groupRoleWarn) warns.push(groupRoleWarn);
  return { ok: true, piecesOut: piecesOut, textsOut: textsOut,
    nameText: nameIdx >= 0 ? texts[nameIdx].contents : "",
    numberText: numIdx >= 0 ? texts[numIdx].contents : "",
    selectionCount: sel.length, warnings: warns, drawnWIn: drawnWIn, effSel: sel, clipPath: eff.clipPath }; // v3.10.115 (FIX 1): the lone Clip Group's mask, for the slot filter to keep.
}
// ===== v3.9.42 (master-size detection): the design's base size, caught automatically =====
// Md., 2026-11-24: "It should auto catch it." Every Read measures the
// selected design and catches its size from the size table on its own —
// no manual step, no confirm; the detected size just appears in the
// panel and the run proceeds. The override lives in the PANEL only, as a
// silent fallback for a wrong guess — it never gates a run, and nothing
// is scaled in this version (detection only; scaling is a later version).
// MATCHING RULE (pinned by host tests T403-T412): the body is the
// largest front/back piece by area (BACK wins a tie), and it must
// dominate the design (strictly larger than every non-body piece — a
// lone sleeve wearing the BACK role must not stand in for a body, host
// test T408); its bounds in inches are matched to the nearest row by
// Euclidean distance over (body W, body H). Confident iff the nearest
// row is <= 0.75 in away AND at least 0.15 in nearer than the next row
// (a near-tie is ambiguous, not a detection). Otherwise the size is
// null and the note says so plainly, naming the nearest row and its
// distance — never a silent wrong pick. A design will not measure
// exactly to its row (artwork, strokes, margins): the 0.75 in tolerance
// covers that, and adjacent rows sit 1.12-1.41 in apart, so a confident
// match is never a coin flip between neighbours.
// TABLE (read-only — do NOT change these values): the verbatim Body W/H
// of the original's preset rows, already in the panel as
// PRESET_BASE_ADULT [0..1] / PRESET_BASE_KIDS [0..1] — and, since v3.9.69
// (P1 size tables, deep audit C-B1/d3), in the host's own M1_SIZES_IN too
// (it used to carry rounded rows 0.5–2 in short on length). The real Farhad
// file proves it — its body rasters measure exactly 22.0 x 31.0 in, which
// is 0.20 in from XL [22.2, 31.0] on this table.
// Front and back disagreeing (different detected sizes) still reports
// the LARGEST piece's size — the pick, BACK only on a tie — and the
// note names both sizes and which one the run uses (v3.9.88, C-B11:
// the old note only fired when the front differed from the pick, so a
// FRONT-anchored disagreement vanished silently).
var M1_MASTER_BODY_IN = {
  "1Y": [10, 14], "2Y": [10.5, 15], "3Y": [11, 16], "4Y": [11.5, 17],
  "5Y": [12, 18], "6Y": [12.5, 19], "7Y": [13, 20], "8Y": [13.5, 21],
  "9Y": [14, 22], "10Y": [14.5, 23], "11Y": [15, 24], "12Y": [15.5, 25],
  "13Y": [16, 26], "14Y": [17, 27],
  "XS": [18.2, 27.5], "S": [19.2, 28.5], "M": [20.2, 29.5], "L": [21.2, 30.5],
  "XL": [22.2, 31], "XXL": [23.2, 31.5], "XXXL": [24.2, 33], "XXXXL": [25.2, 34],
  "5XL": [26.2, 35], "6XL": [27.2, 36]
};
var M1_MASTER_DETECT_TOL_IN = 0.75;   // nearest row must be this close, or no match
var M1_MASTER_DETECT_GAP_IN = 0.15;   // nearest row must beat the next row by this much, or ambiguous
// Pure: no document access. Returns {size, distance, secondSize,
// secondDistance, reason} — reason "ok" | "no-match" | "ambiguous" |
// "invalid". size is the canonical name (XXL, never 2XL) or null.
function m1DetectMasterSize(wIn, hIn) {
  var none = { size: null, distance: null, secondSize: null, secondDistance: null, reason: "invalid" };
  if (typeof wIn !== "number" || typeof hIn !== "number" || !isFinite(wIn) || !isFinite(hIn) || wIn <= 0 || hIn <= 0) return none;
  var best = null, second = null, s;
  for (s in M1_MASTER_BODY_IN) {
    var row = M1_MASTER_BODY_IN[s];
    var d = Math.sqrt((wIn - row[0]) * (wIn - row[0]) + (hIn - row[1]) * (hIn - row[1]));
    if (!best || d < best.distance) { second = best; best = { size: s, distance: d }; }
    else if (!second || d < second.distance) { second = { size: s, distance: d }; }
  }
  var out = { size: null, distance: Math.round(best.distance * 100) / 100,
    secondSize: second.size, secondDistance: Math.round(second.distance * 100) / 100, reason: "no-match" };
  if (best.distance > M1_MASTER_DETECT_TOL_IN) return out;
  if ((second.distance - best.distance) < M1_MASTER_DETECT_GAP_IN) { out.reason = "ambiguous"; return out; }
  out.size = best.size; out.reason = "ok";
  return out;
}
// The master body of a design: the LARGEST front/back piece by area
// (BACK wins a tie — the back carries the name/number and drawnWIn uses
// it). Roles alone are not trusted: the read's shape-guess labels the two
// largest pieces FRONT/BACK even when the real back is missing, so a lone
// sleeve can arrive wearing the BACK role (host test T408 — the sleeve
// measured 17.7 x 8.6 in as "BACK"). A body must also dominate the
// design: strictly larger than every non-body piece. If it does not, the
// role guess is suspect and the size is not guessed — null with a plain
// note, never a silent wrong pick.
// Pure: no document access. Returns {body, reason} — reason "ok" |
// "no-body" | "no-dominance". One definition, used by the detection
// (v3.9.42) and the per-player scaler (v3.9.43) alike, so the measured
// master body cannot drift between the two.
function m1DesignBodyPiece(pieces) {
  var cands = [], i, pc;
  for (i = 0; i < (pieces || []).length; i++) {
    pc = pieces[i];
    if (pc.role === "BACK" || pc.role === "FRONT") cands.push(pc);
  }
  if (!cands.length) return { body: null, reason: "no-body" };
  var body = null, bodyArea = -1;
  for (i = 0; i < cands.length; i++) {
    var a = cands[i].w * cands[i].h;
    if (a > bodyArea || (a === bodyArea && cands[i].role === "BACK")) { body = cands[i]; bodyArea = a; }
  }
  for (i = 0; i < (pieces || []).length; i++) {
    pc = pieces[i];
    if (pc.role === "BACK" || pc.role === "FRONT") continue;
    if (pc.w * pc.h >= bodyArea) return { body: null, reason: "no-dominance" };
  }
  return { body: body, reason: "ok" };
}
// The front's and the back's detected sizes, compared DIRECTLY —
// never front-vs-pick, which hid the disagreement whenever the FRONT
// anchored the pick (v3.9.88, deep audit C-B11: FRONT XXL + BACK XL
// reported size "XXL" with no note at all). One definition, used by
// the detection note and by the run's Design scaling summary alike.
// Pure: no document access. Returns {frontSize, backSize} — each the
// canonical size (XXL, never 2XL) or null when that piece is missing
// or fits no row. The FIRST front/back piece is measured, the same
// piece the old note measured.
function m1FrontBackSizes(pieces) {
  var front = null, back = null, i, pc;
  for (i = 0; i < (pieces || []).length; i++) {
    pc = pieces[i];
    if (pc.role === "BACK" && !back) back = pc;
    if (pc.role === "FRONT" && !front) front = pc;
  }
  function detOf(p) {
    if (!p) return null;
    var d = m1DetectMasterSize(Math.round(p.w / 72 * 10) / 10, Math.round(p.h / 72 * 10) / 10);
    return d.size;
  }
  return { frontSize: detOf(front), backSize: detOf(back) };
}
// Measure the body piece of a read (the LARGEST front/back piece by
// area, BACK only on a tie) and detect its size. pieces are the read's
// piecesOut ({w, h, role} in pt).
// Pure: no document access. Returns {size, from, wIn, hIn, distance,
// note, frontSize, backSize} — size null when nothing could be caught
// confidently; frontSize/backSize are the front's and the back's own
// detected sizes (null when undetected), so a reader can tell whether
// the two sides agree without re-measuring.
function m1DetectFromPieces(pieces) {
  // The body is the LARGEST front/back piece by area (BACK wins a tie —
  // the back carries the name/number and drawnWIn uses it). Roles alone
  // are not trusted: the read's shape-guess labels the two largest
  // pieces FRONT/BACK even when the real back is missing, so a lone
  // sleeve can arrive wearing the BACK role (host test T408 — the
  // sleeve measured 17.7 x 8.6 in as "BACK"). A body must also dominate
  // the design: strictly larger than every non-body piece. If it does
  // not, the role guess is suspect and the size is not guessed — null
  // with a plain note, never a silent wrong pick.
  var pick = m1DesignBodyPiece(pieces || []); // v3.9.43: one body pick, shared with the scaler
  if (pick.reason === "no-body") return { size: null, from: null, wIn: null, hIn: null, distance: null,
    note: "No body piece found — the design's size could not be detected. Pick the size in the panel if it matters for the next step.", frontSize: null, backSize: null };
  if (pick.reason === "no-dominance") { var fbND = m1FrontBackSizes(pieces || []); return { size: null, from: null, wIn: null, hIn: null, distance: null,
    note: "No body piece stood out — the largest front/back piece is no bigger than another piece, so the design's size could not be detected. Pick the size in the panel if it matters for the next step.", frontSize: fbND.frontSize, backSize: fbND.backSize }; }
  var body = pick.body;
  var from = body.role;
  var wIn = Math.round(body.w / 72 * 10) / 10, hIn = Math.round(body.h / 72 * 10) / 10;
  var det = m1DetectMasterSize(wIn, hIn);
  var measured = "Measured " + wIn.toFixed(1) + " x " + hIn.toFixed(1) + " in (" + from + ")";
  if (det.reason === "ok") {
    var note = measured + " — master size " + det.size + " (auto-detected, nearest row, " + det.distance.toFixed(2) + " in away; next " + det.secondSize + " " + det.secondDistance.toFixed(2) + " in away).";
    // v3.9.88 (C-B11): the front's and the back's detected sizes are
    // compared DIRECTLY — the old code only fired when the front's
    // detection differed from the pick, so FRONT XXL + BACK XL (pick
    // FRONT, size XXL) reported no disagreement at all, and the note
    // said "using the back" even when the run used the front. The pick
    // itself is unchanged — the largest piece still wins for scaling
    // and packing — only the missing note is fixed, naming both sizes
    // and which size the run uses.
    var fb = m1FrontBackSizes(pieces || []);
    if (fb.frontSize && fb.backSize && fb.frontSize !== fb.backSize) note += " Front measures as " + fb.frontSize + " and back measures as " + fb.backSize + " — front and back disagree, using " + det.size + " (the " + from + " piece).";
    return { size: det.size, from: from, wIn: wIn, hIn: hIn, distance: det.distance, note: note, frontSize: fb.frontSize, backSize: fb.backSize };
  }
  // det.size is null on both failure reasons; the nearest row is the
  // best entry, so name it from the sorted order instead: recompute.
  var nearest = null, nd = 1e9, s2;
  for (s2 in M1_MASTER_BODY_IN) { var r2 = M1_MASTER_BODY_IN[s2]; var d2 = Math.sqrt((wIn - r2[0]) * (wIn - r2[0]) + (hIn - r2[1]) * (hIn - r2[1])); if (d2 < nd) { nd = d2; nearest = s2; } }
  var why2 = (det.reason === "ambiguous")
    ? " — nearest " + nearest + " (" + det.distance.toFixed(2) + " in) is not clearly nearer than " + det.secondSize + " (" + det.secondDistance.toFixed(2) + " in), so no size was picked"
    : " — no size row fits closely (nearest " + nearest + ", " + det.distance.toFixed(2) + " in away)";
  // The pick's own detection failed here, so the pick side has no size
  // and the two sides cannot both be named — no disagreement sentence
  // is possible on this branch (the pick IS one side). The fields are
  // still returned, so the shape never varies by branch.
  var fbFail = m1FrontBackSizes(pieces || []);
  return { size: null, from: from, wIn: wIn, hIn: hIn, distance: det.distance,
    note: measured + why2 + ". Pick the size in the panel if it matters for the next step.", frontSize: fbFail.frontSize, backSize: fbFail.backSize };
}
// ===== END v3.9.42 master-size detection =====
// ===== v3.9.43 per-player design scaling =====
// THE SCALE RULE (Md., 2026-11-24 — the design now scales per player by
// size, reversing the v3.8 1:1 rule): PER-AXIS, from the MEASURED master
// body to the target size row — fx = target Body W / measured master Body
// W, fy = target Body H / measured master Body H, from the verbatim
// M1_MASTER_BODY_IN rows (read-only, never edited here).
// Why per-axis, not uniform: a uniform (width-ratio) scale would leave
// the drawn height off the row — an M body 1.29 in too short, XS 2.09 in
// too short (-7.6%), 6XL 1.98 in too long. Per-axis lands every body
// exactly on its row (within whole-point rounding, <= 0.007 in). The cost
// is the artwork's aspect: it changes by the table's own shape change
// between sizes — worst 22.8% at 13Y -> 6XL (fx 1.7 / fy 1.3846, aspect
// 1.2278), 8.2% at XL -> XS for the adult-to-adult case, typically 2-5% —
// because the table itself grades W and H at different rates; the design
// is graded the way the table grades bodies, not stretched arbitrarily.
// (v3.10.18, H-B5: the old comment put the worst at 8.2% —
// true for the adult-to-adult pair it named, wrong over all ordered
// master->target pairs of M1_MASTER_BODY_IN, where the kids-master to
// large-adult grade is the worst. No cap or flag was added on extreme
// grades — that needs Md.'s call, not a code change here. The scaling
// itself is unchanged: per-axis, bodies still land exactly on their rows.)
// The master SIZE name (detected at read, or the panel override) only
// AUTHORISES scaling and is reported; it is not an arithmetic input, so
// the 0.2 in detection residual on the Farhad master (22.0 measured vs
// the 22.2 XL row) is corrected, not kept — the master-size player gets
// the row, not the measurement. One (fx, fy) pair per player, from the
// master body (m1DesignBodyPiece — the same pick detection uses),
// applied to every piece of that player's design unit (front, back,
// sleeves, children, texts). Sleeves scale by the body factors — there
// is no sleeve row to match; the design's sleeve shape is its own
// artwork. Front/back disagreement scales the whole unit from the PICK
// (the largest piece, BACK on a tie — v3.9.88, C-B11: the old comment
// said "from the BACK", which is only true when the back anchors the
// pick). The note names both sizes and which one the run uses.
// (Md.'s answer 2 — no keepTextSize): a text frame inside the resized
// group rides the resize, and a top-level text is resized with it at
// Draw (m1ScaleDesignChild); blood is created fresh from the resized
// name frame, so it scales automatically.
// Pure: no document access. Returns {fx, fy, scaled, master, reason} —
// scaled false (fx = fy = 1) when there is no master size or no body, so
// a run never gates on detection; reason "ok" | "no-master" | "no-body".
// Throws on an unknown target size, like rectangle mode (m1BuildPieces
// dimsFor) — a mistyped Size column is refused, not silently drawn 1:1.
function m1DesignScaleFor(design, targetSize) {
  // v3.9.74 (P1 alias size normalisation, deep audit C-B7): the target
  // size is normalised to canonical FIRST (3XL -> XXXL, 2XL -> XXL,
  // 4XL -> XXXXL, 3X -> XXXL, 1XL -> XL, lowercase too) — the verbatim
  // M1_MASTER_BODY_IN table carries canonical names only, so a raw alias
  // used to throw "Unknown size 3XL" here while rectangle mode ran on.
  // The refusal still names the spelling the user typed.
  var canon = m1NormSize(targetSize);
  var row = M1_MASTER_BODY_IN[canon];
  if (!row) throw new Error("Unknown size " + targetSize + " — check the Size column in the CSV.");
  var master = (design && design.masterSizeOverride) || (design && design.detectedSize) || null;
  if (!master) return { fx: 1, fy: 1, scaled: false, master: null, target: canon, reason: "no-master" };
  var pick = m1DesignBodyPiece((design && design.pieces) || []);
  if (!pick.body) return { fx: 1, fy: 1, scaled: false, master: master, target: canon, reason: "no-body" };
  return { fx: row[0] / (pick.body.w / 72), fy: row[1] / (pick.body.h / 72), scaled: true, master: master, target: canon, reason: "ok" };
}
// ===== END v3.9.43 per-player design scaling =====
// Read one design (Half or Full) from the current selection and store it
// as a hidden template layer in the document, then return its geometry.
/* v3.10.125 (Use-design redesign, Md. 2026-12-03): the mapped item for
   one role — the Manual Layer Mapping pick (an M1_* name or M1_BIND tag
   first, a plain name second), first item wins, a text frame is never
   a piece. Same precedence M1JerseyGetMapping uses; ReadDesign consults
   it so a Read auto-gets the slot's 4 parts from the manual pick panels
   and the auto-catch layers, not only from the selection. A plain-named
   ancestor never steals the role from a plain-named piece inside it. */
/* v3.10.146 (FIX 3): descend into a both-sleeves container for a
   SLEEVE role. A group mapped M1_SLEEVE_L_HALF that holds BOTH sleeve
   artworks used to be returned whole -- it then stole the BACK role
   in the guess (largest piece holding the name/number centre-x) and
   the real Back was guessed PANT and dropped. When the group's
   non-text children straddle the group's own centre-x, the child on
   the requested side is the mapped sleeve. SLEEVE roles only: a
   M1_FRONT / M1_BACK group is never descended. A group with fewer
   than two non-text children, or children all on one side, returns
   null and the caller keeps the group whole, as before. */
function m1DescendSleeveGroup146(item, role) {
  if (role.indexOf("SLEEVE") !== 0) return null;
  var kids = null;
  try { kids = item.pageItems; } catch (eK146) {}
  if (!kids || kids.length < 2) return null;
  var gb = null;
  try { gb = m1ItemBounds(item); } catch (eG146) {}
  if (!gb || gb.length < 4) return null;
  var gcx = (gb[0] + gb[2]) / 2;
  var wantL = (role.indexOf("_L_") >= 0);
  var best = null, bestX = null, hasL = false, hasR = false;
  for (var i = 0; i < kids.length; i++) {
    var isTx = false;
    try { isTx = (kids[i].typename === "TextFrame"); } catch (eT146) {}
    if (isTx) continue;
    var cb = null;
    try { cb = m1ItemBounds(kids[i]); } catch (eCB146) {}
    if (!cb || cb.length < 4) continue;
    var ccx = (cb[0] + cb[2]) / 2;
    if (ccx < gcx) hasL = true;
    if (ccx > gcx) hasR = true;
    if (best === null || (wantL ? ccx < bestX : ccx > bestX)) { best = kids[i]; bestX = ccx; }
  }
  if (!hasL || !hasR) return null;
  return best;
}
function m1MappedItemForRole(doc, role, exclude) {
  /* v3.10.126 (third re-pass P1-2): exclude is the list of items already
     claimed for another role in this read — a same-named sleeve must
     never resolve to the item the other sleeve role already took. */
  var items = [];
  try { items = m1AllPageItems(doc); } catch (eM125) { return null; }
  var i, nm, r;
  var cxOf126 = function (it) {
    var b126 = null;
    try { b126 = m1ItemBounds(it); } catch (eB126) {}
    if (!b126) { try { b126 = it.geometricBounds; } catch (eG126) {} }
    if (!b126 || b126.length < 3) return null;
    return (b126[0] + b126[2]) / 2;
  };
  for (i = 0; i < items.length; i++) {
    var isText = false;
    try { isText = (items[i].typename === "TextFrame"); } catch (eT125) {}
    if (isText) continue;
    if (exclude && exclude.indexOf(items[i]) >= 0) continue;
    try { nm = items[i].name || ""; } catch (eN125) { nm = ""; }
    r = m1TolerantRole(nm);
    if (!r) { try { r = m1NoteRole(items[i]); } catch (eT125b) {} }
    if (r === role) {
      var d146 = m1DescendSleeveGroup146(items[i], role);
      if (d146) return d146;
      return items[i];
    }
  }
  var plain = [];
  for (i = 0; i < items.length; i++) {
    var isText2 = false;
    try { isText2 = (items[i].typename === "TextFrame"); } catch (eT125c) {}
    if (isText2) continue;
    if (exclude && exclude.indexOf(items[i]) >= 0) continue;
    try { nm = items[i].name || ""; } catch (eN125b) { nm = ""; }
    if (m1TolerantRole(nm)) continue;
    try { if (m1NoteRole(items[i])) continue; } catch (eT125d) {}
    var pr = m1PlainRole(nm);
    for (var j = 0; j < pr.length; j++) if (pr[j] === role) { plain.push(items[i]); break; }
  }
  var inner126 = [];
  for (var k = 0; k < plain.length; k++) {
    var anc = false;
    for (var m = 0; m < plain.length; m++) {
      if (m !== k && m1ItemContainsItem(plain[k], plain[m])) { anc = true; break; }
    }
    if (!anc) inner126.push(plain[k]);
  }
  if (!inner126.length) return plain.length ? plain[0] : null;
  var pick126 = inner126[0];
  if (role.indexOf("SLEEVE") === 0 && inner126.length > 1) {
    /* v3.10.126 (third re-pass P1-2): same-named sleeves disambiguated
       by x-position — the leftmost is L, the rightmost is R — so two
       items both named "Sleeve Half" resolve to the two different
       artworks instead of the first match twice. */
    var wantL126 = (role.indexOf("_L_") >= 0);
    var best126 = inner126[0], bestX126 = cxOf126(inner126[0]);
    for (var q126 = 1; q126 < inner126.length; q126++) {
      var qx126 = cxOf126(inner126[q126]);
      if (qx126 == null) continue;
      if (wantL126 ? (bestX126 == null || qx126 < bestX126) : (bestX126 == null || qx126 > bestX126)) { best126 = inner126[q126]; bestX126 = qx126; }
    }
    pick126 = best126;
  }
  if (role.indexOf("SLEEVE") === 0) {
    /* v3.10.126 (third re-pass P1-2): a side-ambiguous sleeve group
       holding both sleeves ("Sleeve Half" with two sleeve children)
       resolves to the child on the requested side, so the group is
       never stored twice and both sleeves survive. A group whose name
       already pins one side never descends. */
    var gnm126 = "";
    try { gnm126 = pick126.name || ""; } catch (eG126) {}
    var gpr126 = m1PlainRole(gnm126);
    var len126 = (role.indexOf("_HALF") >= 0) ? "HALF" : (role.indexOf("_FULL") >= 0) ? "FULL" : null;
    var both126 = false;
    if (len126) {
      var hasL126 = false, hasR126 = false;
      for (var gr126 = 0; gr126 < gpr126.length; gr126++) {
        if (gpr126[gr126] === "SLEEVE_L_" + len126) hasL126 = true;
        if (gpr126[gr126] === "SLEEVE_R_" + len126) hasR126 = true;
      }
      both126 = hasL126 && hasR126;
    }
    if (both126) {
      var kids126 = null;
      try { kids126 = pick126.pageItems; } catch (eK126) {}
      if (kids126 && kids126.length >= 2) {
        var wantL2126 = (role.indexOf("_L_") >= 0);
        var child126 = null, childX126 = null;
        for (var c126 = 0; c126 < kids126.length; c126++) {
          var isTx126 = false;
          try { isTx126 = (kids126[c126].typename === "TextFrame"); } catch (eTX126) {}
          if (isTx126) continue;
          var ccx126 = cxOf126(kids126[c126]);
          if (ccx126 == null) continue;
          if (child126 === null || (wantL2126 ? ccx126 < childX126 : ccx126 > childX126)) { child126 = kids126[c126]; childX126 = ccx126; }
        }
        if (child126) pick126 = child126;
      }
    }
  }
  return pick126;
}
/* v3.10.125: true when parent holds child anywhere below it (pageItems,
   any depth) — the plain-name ancestor guard above. */
function m1ItemContainsItem(parent, child) {
  var kids = null;
  try { kids = parent.pageItems; } catch (eK125) { return false; }
  if (!kids) return false;
  for (var i = 0; i < kids.length; i++) {
    if (kids[i] === child) return true;
    if (m1ItemContainsItem(kids[i], child)) return true;
  }
  return false;
}
function M1JerseyReadDesign(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var req = {};
    try { req = JSON.parse(jsonStr || "{}"); } catch (eJ) {}
    /* v3.10.134 (fifth re-pass P3-1): a "null" payload parses to null
       and the req.slot read below leaked the raw V8 TypeError text —
       the same class the Log/OpenOutput entries guard.
       A null payload refuses in plain words here. */
    if (req == null) throw new Error("No design data — the payload was empty.");
    var slot = (req.slot === "full") ? "full" : "half";
    if (app.documents.length === 0) return m1Result(false, "No active document open in Illustrator. Open the design file first, then select the design.");
    var doc = app.activeDocument;
    /* v3.10.125 (Use-design redesign): auto-get from the manual pick
       panels — the slot's 4 parts (Front, Back, the two sleeves of this
       slot's length) are pulled in from the Manual Layer Mapping pick
       (and the auto-catch layers) when they are not already selected,
       so a Read works from the mapping alone. Manual selection in
       Illustrator still works. The operator's selection is restored
       right after the analysis — the store below uses the analysis's
       own selection, never doc.selection again. */
    var origSel125 = [];
    try { origSel125 = doc.selection ? doc.selection.slice() : []; } catch (eS125) {}
    try {
      var wantRoles125 = (slot === "full") ? ["FRONT", "BACK", "SLEEVE_L_FULL", "SLEEVE_R_FULL"] : ["FRONT", "BACK", "SLEEVE_L_HALF", "SLEEVE_R_HALF"];
      var extra125 = [];
      var gotRole145 = {};
      var claim146 = [];
      for (var mr125 = 0; mr125 < wantRoles125.length; mr125++) {
        var mi125 = m1MappedItemForRole(doc, wantRoles125[mr125], extra125);
        if (!mi125) continue;
        gotRole145[wantRoles125[mr125]] = true;
        claim146.push({ item: mi125, len: (wantRoles125[mr125].indexOf("_FULL") >= 0) ? "full" : "half" });
        var already125 = false;
        for (var ai125 = 0; ai125 < origSel125.length; ai125++) if (origSel125[ai125] === mi125) { already125 = true; break; }
        for (var ei125 = 0; ei125 < extra125.length; ei125++) if (extra125[ei125] === mi125) { already125 = true; break; }
        if (!already125) extra125.push(mi125);
      }
      /* v3.10.140 (seventh re-pass P3-2): a mapping that names the same
         piece twice (two items both called M1_SLEEVE_R_HALF, or two
         M1_FRONT) silently dropped the second piece — m1MappedItemForRole
         returns the first match and the other is never claimed by any
         role, so the read stored an incomplete design (3 pieces when
         both sleeves were mapped as right) with no warning. Scan the
         wanted roles for a second M1_-named item and warn, naming the
         duplicated role (warn-and-continue: the read still stores the
         first match). A plain-named duplicate is NOT flagged — the v126
         P1-2 disambiguation already resolves plain same-named sleeves
         by x-position. An item inside another item carrying the same
         role (a group named M1_FRONT holding a piece named M1_FRONT)
         counts once — that is one mapping, not two. */
      /* v3.10.145 (T1534/T1535, unnamed-sleeve extension): a sleeve
         with no name at all matches nothing the name pass looks for --
         not the tolerant M1_ role, not a note tag, not a plain role --
         so a document holding both half and full pairs read only
         Front and Back: the unnamed sleeves never entered the
         selection, and the slot filter never saw them. When a wanted
         sleeve role found nothing by name, claim one unclaimed
         top-level non-text piece per side by SHAPE: tall-thin (or
         wide-short) beside the bodies at shoulder height, not tiny,
         whose shape length fits the wanted length -- a grey sleeve
         (ratio 0.5-0.7, length unknown) counts for either slot, a
         clearly full sleeve never fills a half role and vice versa.
         Among the candidates on one side the clearest match wins --
         for a full role the tallest ratio, for a half role the
         shortest -- so the true full pair wins the Full slot over a
         grey pair. The slot filter still decides keep/drop
         afterwards, exactly as for named sleeves. A named piece
         never qualifies here -- the name pass already claimed it, or
         the duplicate rule already warned about it. */
      try {
        var body145 = null, bodyH145 = 0, bodyArea145 = 0;
        for (var b145 = 0; b145 < extra125.length; b145++) {
          var isT145 = false;
          try { isT145 = (extra125[b145].typename === "TextFrame"); } catch (eBT145) {}
          if (isT145) continue;
          var bb145 = null;
          try { bb145 = m1ItemBounds(extra125[b145]); } catch (eBB145) {}
          if (!bb145 || bb145.length < 4) continue;
          if (!body145) body145 = bb145.slice();
          else {
            if (bb145[0] < body145[0]) body145[0] = bb145[0];
            if (bb145[1] > body145[1]) body145[1] = bb145[1];
            if (bb145[2] > body145[2]) body145[2] = bb145[2];
            if (bb145[3] < body145[3]) body145[3] = bb145[3];
          }
          var bh145 = bb145[1] - bb145[3];
          if (bh145 > bodyH145) bodyH145 = bh145;
          var ba145 = (bb145[2] - bb145[0]) * bh145;
          if (ba145 > bodyArea145) bodyArea145 = ba145;
        }
        if (body145 && bodyH145 > 0 && bodyArea145 > 0) {
          var top145 = null;
          /* v3.10.146 (FIX 2): scan every page item at every depth, not
             only the top level -- a sleeve nested inside a body group
             is invisible to a top-level scan, so the Half read stored
             Front and Back only while the top-level full sleeves were
             claimed normally. m1AllPageItems is the same walk the name
             pass already uses. The gates below are unchanged, so a
             logo or badge nested inside a body still stays out. */
          try { top145 = m1AllPageItems(doc); } catch (eTP145) {}
          if (!top145 || !top145.length) {
            top145 = [];
            try { for (var l145 = 0; l145 < doc.layers.length; l145++) { var lp145 = null; try { lp145 = doc.layers[l145].pageItems; } catch (eLP145) {} if (lp145) for (var q145 = 0; q145 < lp145.length; q145++) top145.push(lp145[q145]); } } catch (eL145) {}
          }
          var bodyCx145 = (body145[0] + body145[2]) / 2;
          var bodyTop145 = body145[1];
          for (var sr145 = 0; sr145 < wantRoles125.length; sr145++) {
            var role145 = wantRoles125[sr145];
            if (role145 !== "SLEEVE_L_HALF" && role145 !== "SLEEVE_R_HALF" && role145 !== "SLEEVE_L_FULL" && role145 !== "SLEEVE_R_FULL") continue;
            if (gotRole145[role145]) continue;
            var wantLen145 = (role145.indexOf("_FULL") >= 0) ? "full" : "half";
            var wantLeft145 = (role145.indexOf("_L_") >= 0);
            var best145 = null, bestRatio145 = 0;
            var cands146 = [];
            for (var c145 = 0; c145 < (top145 ? top145.length : 0); c145++) {
              var cand145 = top145[c145];
              var claimed145 = false;
              for (var a145 = 0; a145 < extra125.length; a145++) if (extra125[a145] === cand145) { claimed145 = true; break; }
              if (claimed145) continue;
              for (var o145 = 0; o145 < origSel125.length; o145++) if (origSel125[o145] === cand145) { claimed145 = true; break; }
              if (claimed145) continue;
              var isTx145 = false;
              try { isTx145 = (cand145.typename === "TextFrame"); } catch (eTX145) {}
              if (isTx145) continue;
              var nm145 = "";
              try { nm145 = cand145.name || ""; } catch (eNM145) {}
              var hasRole145 = false;
              try { if (m1TolerantRole(nm145)) hasRole145 = true; } catch (eTR145) {}
              if (!hasRole145) { try { if (m1NoteRole(cand145)) hasRole145 = true; } catch (eNR145) {} }
              if (!hasRole145) { try { if (m1PlainRole(nm145).length) hasRole145 = true; } catch (ePR145) {} }
              if (hasRole145) continue;
              var cb145 = null;
              try { cb145 = m1ItemBounds(cand145); } catch (eCB145) {}
              if (!cb145 || cb145.length < 4) continue;
              var cw145 = cb145[2] - cb145[0], ch145 = cb145[1] - cb145[3];
              if (cw145 <= 0 || ch145 <= 0) continue;
              if (cw145 * ch145 < bodyArea145 * 0.1) continue;
              var cx145 = (cb145[0] + cb145[2]) / 2;
              if (cx145 >= body145[0] && cx145 <= body145[2]) continue;
              if (cb145[1] < bodyTop145 - 72) continue;
              var tallThin145 = (ch145 > cw145 * 1.3);
              var wideShort145 = (cw145 >= ch145 && cw145 * ch145 < bodyArea145 * 0.6);
              if (!tallThin145 && !wideShort145) continue;
              var ratio145 = ch145 / bodyH145;
              var isLeft145 = (cx145 < bodyCx145);
              if (isLeft145 !== wantLeft145) continue;
              cands146.push({ item: cand145, ratio: ratio145 });
            }
            /* v3.10.146 (FIX 1): the length is decided RELATIVELY, not
               by the old absolute 0.7 line -- a ratio over 0.7 cannot
               tell a long half sleeve from a full sleeve (Md.'s live
               design proves it at 0.71: the v145 code deliberately
               returned 2 pieces on Half there, and the sleeves ARE
               half sleeves). With two or more candidates on this side
               the ranking decides -- shortest for half, tallest for
               full -- so the true pair still wins when both pairs are
               present. With exactly ONE candidate the old absolute
               rule still applies (grey counts for either slot, a
               clearly full sleeve never fills a half role and vice
               versa), so a document holding only full sleeves still
               reads an honest 2 pieces on Half instead of silently
               storing the full sleeves as the half design. The
               claimed length is recorded with the claim and applied
               to the piece below, so the slot filter reads the
               claimed sleeve as the claimed length instead of
               re-guessing it from shape. */
            for (var k146 = 0; k146 < cands146.length; k146++) {
              var cd146 = cands146[k146];
              if (cands146.length === 1) {
                var len146 = (cd146.ratio < 0.5) ? "half" : ((cd146.ratio > 0.7) ? "full" : null);
                if (len146 && len146 !== wantLen145) continue;
              }
              if (!best145 || (wantLen145 === "full" ? cd146.ratio > bestRatio145 : cd146.ratio < bestRatio145)) { best145 = cd146.item; bestRatio145 = cd146.ratio; }
            }
            if (best145) { extra125.push(best145); claim146.push({ item: best145, len: wantLen145 }); }
          }
        }
      } catch (e145) {}
      var dupWarn140 = [];
      try {
        var all140 = m1AllPageItems(doc);
        for (var dr140 = 0; dr140 < wantRoles125.length; dr140++) {
          var role140 = wantRoles125[dr140];
          var mapped140 = [];
          for (var dm140 = 0; dm140 < all140.length; dm140++) {
            var it140 = all140[dm140];
            var isTx140 = false;
            try { isTx140 = (it140.typename === "TextFrame"); } catch (eTX140) {}
            if (isTx140) continue;
            var r140 = null;
            try { r140 = m1TolerantRole(it140.name || ""); } catch (eR140) {}
            if (!r140) { try { r140 = m1NoteRole(it140); } catch (eR140b) {} }
            if (r140 !== role140) continue;
            var contained140 = false;
            for (var dc140 = 0; dc140 < all140.length; dc140++) {
              if (dc140 === dm140) continue;
              var other140 = all140[dc140];
              var or140 = null;
              try { or140 = m1TolerantRole(other140.name || ""); } catch (eOR140) {}
              if (!or140) { try { or140 = m1NoteRole(other140); } catch (eOR140b) {} }
              if (or140 !== role140) continue;
              try { if (m1ItemContainsItem(other140, it140)) { contained140 = true; break; } } catch (eC140) {}
            }
            if (!contained140) mapped140.push(it140);
          }
          if (mapped140.length > 1) dupWarn140.push("Two items are mapped as M1_" + role140 + " — only the first was read; rename one of them and read the design again.");
        }
      } catch (eD140) {}
      /* v3.10.126 (third re-pass P1-1): the auto-get also pulls in the
         design's top-level TextFrames near the pieces being read — the
         name/number/blood frames sit on or just above the body — so a
         Read from the mapping / auto-catch alone stores the texts like
         a manual selection does, instead of printing jerseys with no
         player name or number. Only the auto-get path collects: a read
         with nothing auto-got collects nothing, and texts the operator
         already selected are never added twice. The neighbourhood is
         the pieces' own x-range with the tallest piece's height above
         the top edge only (v3.10.130, fourth re-pass P1-1): the
         name/number/blood frames sit on or just above the body, so
         nothing below or beside the pieces is collected — a second
         design next to this one stays out. */
      var textExtra126 = [];
      if (extra125.length) {
        try {
          var union126 = null, bodyH126 = 0;
          var aug126 = origSel125.concat(extra125);
          for (var u126 = 0; u126 < aug126.length; u126++) {
            var isT126 = false;
            try { isT126 = (aug126[u126].typename === "TextFrame"); } catch (eUT126) {}
            if (isT126) continue;
            var ub126 = null;
            try { ub126 = m1ItemBounds(aug126[u126]); } catch (eUB126) {}
            if (!ub126) { try { ub126 = aug126[u126].geometricBounds; } catch (eUB126b) {} }
            if (!ub126 || ub126.length < 4) continue;
            if (!union126) union126 = ub126.slice();
            else {
              if (ub126[0] < union126[0]) union126[0] = ub126[0];
              if (ub126[1] > union126[1]) union126[1] = ub126[1];
              if (ub126[2] > union126[2]) union126[2] = ub126[2];
              if (ub126[3] < union126[3]) union126[3] = ub126[3];
            }
            var uh126 = ub126[1] - ub126[3];
            if (uh126 > bodyH126) bodyH126 = uh126;
          }
          if (union126 && bodyH126 > 0) {
            var exp130 = [union126[0], union126[1] + bodyH126, union126[2], union126[3]];
            var cand134 = [];
            var top126 = null;
            try { top126 = doc.pageItems; } catch (eTP126) {}
            if (!top126 || !top126.length) {
              top126 = [];
              try { for (var l126 = 0; l126 < doc.layers.length; l126++) { var lp126 = null; try { lp126 = doc.layers[l126].pageItems; } catch (eLP126) {} if (lp126) for (var q126 = 0; q126 < lp126.length; q126++) top126.push(lp126[q126]); } } catch (eL126) {}
            }
            /* v3.10.136 (fifth re-pass P3-11): the auto-get text scan
               only looked at top-level TextFrames, so a number inside
               a standalone group (not a piece) was invisible to a
               mapping-alone read — the read stored no number while a
               manual selection found it. The scan now descends into
               top-level groups, mirroring m1CollectTexts: every
               TextFrame found, at any depth, gets the same window
               test. An item already auto-got (in aug126) is skipped
               at every depth, so a text nested inside an auto-got
               piece still comes through the piece path only and is
               never collected twice. */
            /* v3.10.139 (seventh re-pass P2-2): the auto-get text scan
               ignored visible/locked, so a neighbour design the operator
               HID or LOCKED to isolate this read still leaked its texts
               into the template (8 items instead of 6, ok:true, no
               warning). A hidden or locked item — and everything inside
               it — is skipped, the same respect the selection already
               gives (a hidden/locked item cannot be selected). */
            var walk136 = function (ti136) {
              var hid136 = false, lck136 = false;
              try { hid136 = (ti136.visible === false); } catch (eH136) {}
              try { lck136 = (ti136.locked === true); } catch (eL136) {}
              if (hid136 || lck136) return;
              var inAug136 = false;
              for (var s136 = 0; s136 < aug126.length; s136++) if (aug126[s136] === ti136) { inAug136 = true; break; }
              if (inAug136) return;
              var isTx136 = false;
              try { isTx136 = (ti136.typename === "TextFrame"); } catch (eTX136) {}
              if (isTx136) {
                var tb136 = null;
                try { tb136 = m1ItemBounds(ti136); } catch (eTB136) {}
                if (!tb136) { try { tb136 = ti136.geometricBounds; } catch (eTB136b) {} }
                if (!tb136 || tb136.length < 4) return;
                var tcx136 = (tb136[0] + tb136[2]) / 2, tcy136 = (tb136[1] + tb136[3]) / 2;
                if (tcx136 >= exp130[0] && tcx136 <= exp130[2] && tcy136 <= exp130[1] + 500 && tcy136 >= exp130[3]) cand134.push({ item: ti136, cy: tcy136, cx: tcx136, inWin: (tcy136 <= exp130[1]) });
                return;
              }
              var kids136 = null;
              try { kids136 = ti136.pageItems; } catch (eK136) {}
              if (kids136) for (var k136 = 0; k136 < kids136.length; k136++) walk136(kids136[k136]);
            };
            for (var t126 = 0; t126 < top126.length; t126++) walk136(top126[t126]);
            /* v3.10.137 (sixth re-pass P1-1): the v134 chain still
               swallowed a neighbour design's texts from ABOVE — a shorter
               design above, or any design above with on-body texts, leaked
               its number into this read. Two rules close it. (i) Column: a
               chain step to a NEW row must stay in the same column as the
               previous kept text (the x-centres within 400 pt, as the
               lone-top check already does) — a bridge text at the far left
               no longer carries the chain sideways to a neighbour's
               number. A step in the SAME row (the y gap at most 100 pt
               from the previous kept text) is exempt: a digit text at the
               row's x-edge sits beside the number, not above it, and the
               column reference is the last kept NEW-row text, never a
               same-row digit. The lone-top admission needs the same
               column, or the bridge is re-admitted as lone.
               (ii) Blood/sponsor cap: once a blood-group or sponsor text
               has been kept above the top edge, a subsequent NUMBER-role
               candidate stops the chain — the own blood/sponsor is the top
               of this design's stack, and anything above it is the
               neighbour's. The cap runs only in the chain-step branch,
               never the lone-top branch (a lone digit stays collected by
               design), and an on-body blood never sets it. */
            cand134.sort(function (a134, b134) { return a134.cy - b134.cy; });
            var prevY134 = union126[1];
            var prevX134 = null;
            var capped137 = false;
            for (var c134 = 0; c134 < cand134.length; c134++) {
              if (!cand134[c134].inWin) continue;
              if (cand134[c134].cy <= union126[1]) { textExtra126.push(cand134[c134].item); continue; }
              var gap137 = cand134[c134].cy - prevY134;
              var sameRow137 = (prevX134 !== null && gap137 <= 100);
              var inCol137 = (prevX134 === null || Math.abs(cand134[c134].cx - prevX134) < 400);
              if (gap137 <= 500 && (sameRow137 || inCol137)) {
                var cont137 = null;
                try { cont137 = cand134[c134].item.contents; } catch (eC137) {}
                var role137 = (typeof cont137 === "string") ? m1TextRole(cont137) : null;
                if (capped137 && role137 === "NUMBER") break;
                textExtra126.push(cand134[c134].item);
                if (!sameRow137) prevX134 = cand134[c134].cx;
                prevY134 = cand134[c134].cy;
                if (role137 === "SPONSOR" || (typeof cont137 === "string" && m1NormBlood(cont137))) capped137 = true;
                continue;
              }
              var hasAbove134 = false;
              for (var d134 = 0; d134 < cand134.length; d134++) {
                if (cand134[d134].cy > cand134[c134].cy && cand134[d134].cy - cand134[c134].cy <= 500 && Math.abs(cand134[d134].cx - cand134[c134].cx) < 400) { hasAbove134 = true; break; }
              }
              if (!hasAbove134 && inCol137) { textExtra126.push(cand134[c134].item); prevY134 = cand134[c134].cy; prevX134 = cand134[c134].cx; continue; }
              break;
            }
          }
        } catch (eT126) {}
      }
      if (extra125.length) { try { doc.selection = origSel125.concat(extra125).concat(textExtra126); } catch (eSel125) {} }
    } catch (eM125) {}
    var a = null;
    try { a = m1AnalyseSelection(doc); } finally { try { doc.selection = origSel125; } catch (eR125) {} }
    if (!a.ok) return m1Result(false, a.message);
    /* v3.10.140 (seventh re-pass P3-2): merge the duplicate-mapping
       warnings found by the auto-get scan above into the read's
       warnings, so a mapping that names a piece twice is visible
       instead of silently dropping the second piece. */
    if (typeof dupWarn140 !== "undefined" && dupWarn140.length) for (var dw140 = 0; dw140 < dupWarn140.length; dw140++) a.warnings.push(dupWarn140[dw140]);
    var det3942 = m1DetectFromPieces(a.piecesOut); // v3.9.42: auto-detect, detection only — nothing here scales or gates
    /* v3.10.146 (FIX 1 — the claimed length reaches the slot filter):
       the auto-get knows each claimed sleeve's length at claim time
       (the wanted role says it), but the analysis re-derives the
       length from the item's own name/shape -- for a descended
       unnamed child or a shape-extension claim a tall half sleeve
       came out "full" and the Half slot filter dropped it. Each
       SLEEVE piece whose item was claimed for a role takes that
       role's length here, before the slot filter runs. Only pieces
       the analysis already calls SLEEVE are touched -- a piece
       guessed PANT (or anything else) keeps its own length, so this
       never resurrects a pant-guessed piece. */
    if (claim146 && claim146.length) {
      for (var cl146 = 0; cl146 < a.piecesOut.length; cl146++) {
        var cpo146 = a.piecesOut[cl146];
        if (cpo146.role !== "SLEEVE") continue;
        var cIt146 = null;
        try { cIt146 = a.effSel[cpo146.tpl]; } catch (eC146) {}
        if (!cIt146) continue;
        for (var ck146 = 0; ck146 < claim146.length; ck146++) {
          if (claim146[ck146].item === cIt146) { cpo146.len = claim146[ck146].len; break; }
        }
      }
    }
    /* v3.10.115 (FIX 1 — Read Half/Full slot filter): the read used to
       store the whole selection into whichever slot was pressed, so both
       buttons caught all 6 pieces. A slot keeps only its own 4 parts —
       Front, Back, and the two sleeves of ITS length; Pant and Trouser
       are not in use and are excluded from both slots. A sleeve whose
       length cannot be told apart takes the SLOT's length — the button
       pressed is the operator's statement of which design this is —
       and the read logs it in the warnings; a sleeve that is clearly
       the OTHER length (named so, or past the grey zone) is left out.
       A kept piece's children (a top-level logo sitting inside it) are
       kept too — the store copies them under their original tpl, or
       Draw would report the piece missing.
       Texts owned by a kept piece stay; texts with no owner stay too;
       a text owned by a dropped piece goes with it. selectionCount
       stays the ORIGINAL selection length — Draw loops to it and looks
       pieces up by their original tpl. */
    var slotPieces = [], slotTexts = [], keptTpls = {};
    var keepPiece115 = function (po) { slotPieces.push(po); keptTpls[po.tpl] = true; if (po.children) for (var ci = 0; ci < po.children.length; ci++) keptTpls[po.children[ci]] = true; };
    for (var fp = 0; fp < a.piecesOut.length; fp++) {
      var fpo = a.piecesOut[fp];
      if (fpo.role === "FRONT" || fpo.role === "BACK") { keepPiece115(fpo); continue; }
      if (fpo.role === "SLEEVE") {
        if (!fpo.len) { fpo.len = slot; a.warnings.push("Sleeve (" + Math.round(fpo.w) + "x" + Math.round(fpo.h) + " pt) has no clear Half/Full length — read as " + m1SlotName(slot) + " (the slot pressed)."); }
        if ((slot === "half" && fpo.len === "half") || (slot === "full" && fpo.len === "full")) { keepPiece115(fpo); }
        continue;
      }
      if (fpo.role !== "PANT" && fpo.role !== "SHORT_PANT" && fpo.role !== "TROUSER") { keepPiece115(fpo); } // RIB/EXTRA/PIECE and the rest stay as today — only Pant and Trouser are excluded from both slots.
    }
    if (a.clipPath) { for (var cti = 0; cti < a.effSel.length; cti++) if (a.effSel[cti] === a.clipPath) { keptTpls[cti] = true; break; } } // the lone Clip Group's mask is not a piece (skipped by identity in the analysis), but the stored template keeps the whole clipped design — its tpl is its index in effSel.
    for (var ft = 0; ft < a.textsOut.length; ft++) { var fto = a.textsOut[ft]; if (fto.owner < 0 || keptTpls[fto.owner]) { slotTexts.push(fto); keptTpls[fto.tpl] = true; } } // a kept text's own tpl joins the kept map, so the store keeps it under its ORIGINAL name (M1TPL_6/7) — the pieces-only map used to drop every text.
    var keptName = "", keptNum = "";
    /* v3.10.137 (sixth re-pass P2-1): the v134 nearest-to-top-edge rule
       still flipped the stored number — it clamped the distance to 0
       inside the pieces' y-range, so an on-body year tag (2026) or size
       tag (42) beat the real number above the body, and a frame 1 pt
       nearer flipped it. The stored number is now the NUMBER frame
       nearest the pieces' top edge by ABSOLUTE centre distance
       |cy - top edge|, with distances within 600 pt treated as ties,
       broken by DOCUMENT ORDER (earliest in a depth-first walk of
       doc.pageItems, mirroring the group recursion) — the design's own
       number is drawn first, an added tag later. No height in the
       tie-break, no "nearest to the name", no chain order (the chain is
       cy-sorted, so an extra below the number comes first there). A
       frame with no usable bounds never wins on position. When no
       NUMBER frame has usable bounds, the old last-wins fallback keeps
       the previous behaviour. The NAME is untouched (the analysis names
       exactly one frame). */
    var numTop134 = null, numBot134 = null;
    for (var pi134 = 0; pi134 < slotPieces.length; pi134++) {
      var pb134 = null;
      try { pb134 = m1ItemBounds(a.effSel[slotPieces[pi134].tpl]); } catch (ePB134) {}
      if (!pb134) { try { pb134 = a.effSel[slotPieces[pi134].tpl].geometricBounds; } catch (ePB134b) {} }
      if (pb134 && pb134.length >= 4) {
        if (numTop134 === null || pb134[1] > numTop134) numTop134 = pb134[1];
        if (numBot134 === null || pb134[3] < numBot134) numBot134 = pb134[3];
      }
    }
    var docIdx137 = {};
    var docOrd137 = 0;
    var walkDoc137 = function (it137) {
      if (!it137) return;
      var tpl137 = -1;
      for (var e137 = 0; e137 < a.effSel.length; e137++) if (a.effSel[e137] === it137) { tpl137 = e137; break; }
      if (tpl137 >= 0 && docIdx137[tpl137] === undefined) docIdx137[tpl137] = docOrd137++;
      var kids137 = null;
      try { kids137 = it137.pageItems; } catch (eK137) {}
      if (kids137) for (var k137 = 0; k137 < kids137.length; k137++) walkDoc137(kids137[k137]);
    };
    try {
      var top137 = null;
      try { top137 = doc.pageItems; } catch (eT137) {}
      if (top137) for (var t137 = 0; t137 < top137.length; t137++) walkDoc137(top137[t137]);
    } catch (eW137) {}
    /* v3.10.139 (seventh re-pass P2-1, number side): the v137
       nearest-to-top-edge rule still let a neighbour drawn first steal
       the number whenever it sat nearer the top edge — a low neighbour
       number (B1), a chest badge (B4), a size tag at the edge (B5/B6).
       The design's own number is drawn WITH the design: it sits nearest
       the slot pieces in the document (stacking) order, while a
       neighbour's number or tag sits in another block, farther away.
       The stored number is the NUMBER frame whose document-order index
       is nearest the slot pieces' block; on a tie, a frame drawn AFTER
       the pieces wins over one drawn before them (the design's texts
       are added after its artwork). When no NUMBER frame has a usable
       document order, the v137 nearest-to-top-edge rule is the
       fallback. */
    var bestNum137 = "", bestTpl144 = -1;
    for (var fk = 0; fk < slotTexts.length; fk++) {
      if (slotTexts[fk].role === "NAME") keptName = slotTexts[fk].contents;
    }
    var minDi139 = 1e9, maxDi139 = -1;
    for (var pd139 = 0; pd139 < slotPieces.length; pd139++) {
      var pdi139 = docIdx137[slotPieces[pd139].tpl];
      if (pdi139 !== undefined) { if (pdi139 < minDi139) minDi139 = pdi139; if (pdi139 > maxDi139) maxDi139 = pdi139; }
    }
    if (minDi139 < 1e9) {
      var bestDist139 = 1e9, bestAfter139 = -1, bestDi139 = 1e9;
      for (var fk2 = 0; fk2 < slotTexts.length; fk2++) {
        if (slotTexts[fk2].role !== "NUMBER") continue;
        var di139 = docIdx137[slotTexts[fk2].tpl];
        if (di139 === undefined) continue;
        var dist139 = (di139 >= minDi139 && di139 <= maxDi139) ? 0 : (di139 < minDi139 ? minDi139 - di139 : di139 - maxDi139);
        var after139 = (di139 > maxDi139) ? 1 : 0;
        if (dist139 < bestDist139 || (dist139 === bestDist139 && after139 > bestAfter139) || (dist139 === bestDist139 && after139 === bestAfter139 && di139 < bestDi139)) { bestDist139 = dist139; bestAfter139 = after139; bestDi139 = di139; bestNum137 = slotTexts[fk2].contents; bestTpl144 = slotTexts[fk2].tpl; }
      }
    }
    /* v3.10.144 (eighth re-pass READ P2-2): the document-order pick above
       is pure document order — a neighbour number far away in points but
       1 doc-index nearer the pieces' block stole the stored number
       while the name (anchored on the nearest-to-top-edge number)
       stayed own. Cross-check against point distance: when the
       point-nearest NUMBER sits more than 600 pt nearer the top edge
       than the document-order pick (the same 600-pt band the existing
       near-tie rules use), the document-order pick is a far neighbour
       and the point pick wins. Inside 600 pt the document-order pick
       stands, so a near neighbour number stays out. */
    if (bestNum137 !== "" && numTop134 !== null) {
      var docDist144 = null, pointNum144 = null, pointDist144 = 1e9;
      for (var fk4 = 0; fk4 < slotTexts.length; fk4++) {
        if (slotTexts[fk4].role !== "NUMBER") continue;
        var ti144 = null;
        try { ti144 = a.effSel[slotTexts[fk4].tpl]; } catch (eTI144) {}
        var isTx144 = false;
        try { isTx144 = (ti144 && ti144.typename === "TextFrame"); } catch (eTX144) {}
        var tb144 = null;
        if (isTx144) {
          try { tb144 = m1ItemBounds(ti144); } catch (eTB144) {}
          if (!tb144) { try { tb144 = ti144.geometricBounds; } catch (eTB144b) {} }
        }
        if (tb144 && tb144.length >= 4) {
          var d144 = Math.abs(((tb144[1] + tb144[3]) / 2) - numTop134);
          if (slotTexts[fk4].tpl === bestTpl144) docDist144 = d144;
          if (d144 < pointDist144) { pointDist144 = d144; pointNum144 = slotTexts[fk4].contents; }
        }
      }
      if (docDist144 !== null && pointNum144 !== null && docDist144 - pointDist144 > 600) bestNum137 = pointNum144;
    }
    if (bestNum137 === "") {
      var bestNumDist137 = 1e9, bestNumDoc137 = 1e9;
      for (var fk = 0; fk < slotTexts.length; fk++) {
        if (slotTexts[fk].role === "NUMBER") {
          var d137 = 1e9;
          if (numTop134 !== null) {
            var ti137 = null;
            try { ti137 = a.effSel[slotTexts[fk].tpl]; } catch (eTI137) {}
            var isTx137 = false;
            try { isTx137 = (ti137 && ti137.typename === "TextFrame"); } catch (eTX137) {}
            if (isTx137) {
              var tb137 = null;
              try { tb137 = m1ItemBounds(ti137); } catch (eTB137) {}
              if (!tb137) { try { tb137 = ti137.geometricBounds; } catch (eTB137b) {} }
              if (tb137 && tb137.length >= 4) {
                var cy137 = (tb137[1] + tb137[3]) / 2;
                d137 = Math.abs(cy137 - numTop134);
              }
            }
          }
          var di137 = (docIdx137[slotTexts[fk].tpl] === undefined) ? 1e9 : docIdx137[slotTexts[fk].tpl];
          if (d137 < 1e9 && (d137 < bestNumDist137 - 600 || (d137 <= bestNumDist137 + 600 && di137 < bestNumDoc137))) { bestNumDist137 = d137; bestNumDoc137 = di137; bestNum137 = slotTexts[fk].contents; }
        }
      }
    }
    if (bestNum137 !== "") keptNum = bestNum137;
    else for (var fk3 = 0; fk3 < slotTexts.length; fk3++) if (slotTexts[fk3].role === "NUMBER") keptNum = slotTexts[fk3].contents;
    /* v3.10.119 (re-pass P2-1 — empty-filter read): the slot filter above
       can leave slotPieces empty — a Trouser-only or Short-Pant-only
       selection has nothing this slot takes — and the store below would
       then replace the slot's good design with an empty layer. Refuse
       the read instead, in plain words, leaving the stored design
       untouched. (The v3.8.5 H-H6 rule — a read that yields 0 top-level
       pieces is a refusal — is bypassed downstream of its check: a
       Trouser-only selection HAS one top-level piece, so it passes
       H-H6 and only the slot filter empties it.) */
    if (slotPieces.length === 0) {
      var droppedRoles = [];
      for (var dr = 0; dr < a.piecesOut.length; dr++) { var drole = a.piecesOut[dr].role; var dname = drole === "TROUSER" ? "Trouser" : drole === "SHORT_PANT" ? "Short Pant" : drole === "PANT" ? "Pant" : null; if (dname && droppedRoles.indexOf(dname) === -1) droppedRoles.push(dname); }
      var droppedTxt = droppedRoles.length ? droppedRoles.join(" and ") : "pieces this slot does not take";
      return m1Result(false, "Nothing to read for the " + m1SlotName(slot) + " slot — the selection has only " + droppedTxt + " piece(s), which this slot does not take. The stored " + m1SlotName(slot) + " design is unchanged. Select the Front, Back and sleeves and press '" + m1SlotReadButton(slot) + "' again.");
    }
    m1StoreTemplate(doc, slot, a.effSel, keptTpls);
    var pieceJson = [], textJson = [], i;
    for (i = 0; i < slotPieces.length; i++) { var po = slotPieces[i]; var ch = (po.children && po.children.length) ? ',"children":[' + po.children.join(",") + ']' : ''; var sd = (po.role === "SLEEVE" && po.side) ? ',"side":"' + po.side + '"' : ''; var ln = (po.role === "SLEEVE" && po.len) ? ',"len":"' + po.len + '"' : ''; pieceJson.push('{"w":' + po.w + ',"h":' + po.h + ',"role":"' + po.role + '"' + sd + ln + ',"tpl":' + po.tpl + ch + '}'); }
    for (i = 0; i < slotTexts.length; i++) { var to = slotTexts[i]; textJson.push('{"contents":"' + m1JsonEscape(to.contents) + '","role":"' + to.role + '","owner":' + to.owner + ',"isChild":' + (to.isChild ? "true" : "false") + ',"tpl":' + to.tpl + '}'); }
    var warnJson = [];
    for (i = 0; i < a.warnings.length; i++) warnJson.push('"' + m1JsonEscape(a.warnings[i]) + '"');
    var msg = m1SlotName(slot) + " design read and stored: " + slotPieces.length + " piece(s), name " + (keptName ? '"' + keptName + '"' : "not found") + ", number " + (keptNum ? '"' + keptNum + '"' : "not found") + ", drawn " + a.drawnWIn + " in wide.";
    return '{"ok":true,"slot":"' + slot + '","pieces":[' + pieceJson.join(",") + '],"texts":[' + textJson.join(",") + ']' +
      ',"nameText":"' + m1JsonEscape(keptName) + '","numberText":"' + m1JsonEscape(keptNum) + '"' +
      ',"selectionCount":' + a.selectionCount + ',"drawnWIn":' + a.drawnWIn + ',"warnings":[' + warnJson.join(",") + ']' +
      ',"detectedSize":' + (det3942.size ? '"' + det3942.size + '"' : 'null') +
      ',"detectedFrom":' + (det3942.from ? '"' + det3942.from + '"' : 'null') +
      ',"measuredWIn":' + (det3942.wIn == null ? 'null' : det3942.wIn) +
      ',"measuredHIn":' + (det3942.hIn == null ? 'null' : det3942.hIn) +
      ',"detectedDistance":' + (det3942.distance == null ? 'null' : det3942.distance) +
      ',"frontSize":' + (det3942.frontSize ? '"' + det3942.frontSize + '"' : 'null') +
      ',"backSize":' + (det3942.backSize ? '"' + det3942.backSize + '"' : 'null') +
      ',"detectionNote":"' + m1JsonEscape(det3942.note) + '"' +
      ',"message":"' + m1JsonEscape(msg) + '"}';
  } catch (err) { return m1Result(false, "Read design error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// Copy the selected artwork into the template layer for this slot, so the
// design stays available for the whole run. The new design is duplicated
// into a staging layer FIRST (M1_TEMPLATE_HALF_NEW / M1_TEMPLATE_FULL_NEW)
// and only replaces the old template once every piece has landed —
// v3.10.38 (H2-P1, section audit): the old code removed the stored design
// before duplicating, so one failed duplicate left the template empty and
// the next Draw threw "missing piece". On any failure the staging layer is
// dropped and the old template stays, so the run can still draw from it.
// Each copied item is named M1TPL_<selection index> so Draw can find it
// again. The layer is hidden: it must not show on the canvas or in exports.
function m1StoreTemplate(doc, slot, sel, tpls) {
  var layerName = m1TemplateLayerName(slot);
  var stagingName = layerName + "_NEW";
  m1RemoveLayers(doc, [stagingName]); // a failed earlier store must not leave a stale staging layer
  var layer = doc.layers.add();
  layer.name = stagingName;
  // v3.10.114 (design-draw audit #1): the staging layer stays VISIBLE
  // and UNLOCKED while the pieces are copied into it — an audit found
  // the copy throwing "Cannot modify a layer that is locked" and the
  // design was never stored. It is hidden only after the last copy lands.
  try { layer.visible = true; } catch (eV) {}
  try { layer.locked = false; } catch (eL) {}
  /* v3.10.115 (FIX 1): tpls is the kept-selection map from the slot
     filter (M1JerseyReadDesign) — only kept items are stored, each still
     named M1TPL_<its ORIGINAL selection index>, so Draw's tpl lookup
     (which loops to the original selectionCount) still lands. Without
     tpls every item stores, exactly as before. */
  try {
    for (var i = 0; i < sel.length; i++) {
      if (tpls && !tpls[i]) continue;
      try {
        var dup = sel[i].duplicate(layer, ElementPlacement.PLACEATEND);
        try { dup.name = "M1TPL_" + i; } catch (eN) {}
      } catch (eD) { throw new Error("Could not store the " + m1SlotName(slot) + " design: " + eD.message); }
    }
  } catch (eS) {
    // The new design did not store — drop the half-filled staging layer
    // and keep the old template, so the next Draw still works.
    m1RemoveLayers(doc, [stagingName]);
    throw eS;
  }
  // Every piece stored — hide the staging layer, and only now replace
  // the old template.
  try { layer.visible = false; } catch (eV2) {}
  m1RemoveLayers(doc, [layerName]);
  layer.name = layerName;
  return layer;
}
// The template items for a slot, indexed by the selection index they were
// read from (M1TPL_<n>). Verifies each recorded piece still matches its
// size — if the stored design changed, the run must not use stale geometry.
function m1GetTemplateItems(doc, slot, design) {
  var layer = m1FindLayer(doc, m1TemplateLayerName(slot));
  if (!layer) throw new Error("The " + m1SlotName(slot) + " design has not been read in this document — select it in Illustrator and press '" + m1SlotReadButton(slot) + "'.");
  var items = {}, named = 0;
  for (var i = 0; i < layer.pageItems.length; i++) {
    var it = layer.pageItems[i], nm = "";
    try { nm = it.name || ""; } catch (eN) {}
    if (nm.indexOf("M1TPL_") === 0) { var n = parseInt(nm.substring(6), 10); if (!isNaN(n)) { items[n] = it; named++; } }
  }
  // Fallback: unnamed items (an older stored template) in layer order.
  if (named === 0) for (var j = 0; j < layer.pageItems.length; j++) items[j] = layer.pageItems[j];
  for (var p = 0; p < design.pieces.length; p++) {
    var pc = design.pieces[p], src = items[pc.tpl];
    if (!src) throw new Error("The stored " + m1SlotName(slot) + " design is missing piece " + (p + 1) + " (" + pc.role + ") — read the design again.");
    var b = m1ItemBounds(src);
    if (!b) throw new Error("Design piece " + (p + 1) + " (" + pc.role + ") has no bounds any more — read the design again.");
    if (Math.abs((b[2] - b[0]) - pc.w) > 1 || Math.abs((b[1] - b[3]) - pc.h) > 1) throw new Error("Design piece " + (p + 1) + " (" + pc.role + ") changed size since it was read — read the design again.");
  }
  // The name/number texts must still say what they said when read — if
  // the design was edited after Read, replacement would silently stop
  // (and no blood frame would be created). Check the contents, not just
  // the piece sizes.
  if (design.texts) {
    for (var t = 0; t < design.texts.length; t++) {
      var tx = design.texts[t];
      if (tx.role !== "NAME" && tx.role !== "NUMBER") continue;
      var topIt = items[tx.tpl];
      if (!topIt) continue;
      if (!m1FindTextByContent(topIt, tx.contents)) throw new Error("The " + (tx.role === "NAME" ? "name" : "number") + " text ('" + tx.contents + "') changed since the design was read — read the design again.");
    }
  }
  return items;
}
function m1MoveItem(item, dx, dy) {
  try { item.translate(dx, dy); return; } catch (eT) {}
  try {
    var p = item.position;
    item.position = [p[0] + dx, p[1] + dy];
  } catch (eP) {}
}
/* v3.8.24 (M1): move one top-level duplicate by (dx, dy) AND remember the
   move on the player group, so a name/number text nested inside it can be
   compensated (see the text loop in m1DrawSheetInto). A text already moved
   with its owner lives inside this duplicate: the container move just
   dragged it along, so move it back by the same delta and drop the
   pending entry. A duplicate is moved exactly once per run — as its own
   piece, or as a child of its parent piece — so the remembered delta is
   the container's whole move. */
function m1MoveDup(dg, tpl, dx, dy) {
  var dup = dg.dups[tpl];
  if (!dup) return;
  m1MoveItem(dup, dx, dy);
  if (!dg.movedByTpl) dg.movedByTpl = {};
  var m = dg.movedByTpl[tpl] || [0, 0];
  dg.movedByTpl[tpl] = [m[0] + dx, m[1] + dy];
  if (dg.pendingTexts) {
    for (var pi = dg.pendingTexts.length - 1; pi >= 0; pi--) {
      if (dg.pendingTexts[pi].tpl !== tpl) continue;
      m1MoveItem(dg.pendingTexts[pi].tf, -dx, -dy);
      dg.pendingTexts.splice(pi, 1);
    }
  }
}
/* v3.9.21 (Category D): rotate one duplicated design piece for the
   Classic strip — FRONT 90 deg, BACK 270 deg (= 90 deg + the 180 deg
   back flip, per the OG matrices: front [0 -s s' 0], back [0 +s -s' 0]).
   The rotation property rotates the group about its own centre, so the
   caller's bounds read after this call is the swapped footprint the
   strip packer placed. A duplicate is rotated exactly once per run —
   as its own piece — the same once-only rule as m1MoveDup. Real
   Illustrator rotation-about-centre is proved in the mock only (the
   mock's `rotation` property swaps w/h in bounds at 90/270 deg); Md.'s
   live test must confirm it (see WORKLOG). A child nested inside the
   piece rotates WITH the group (v3.9.22 below) — it is never translated
   separately. */
/* v3.10.114 (design-draw audit #3): rotate one item by degrees. The
   rotation PROPERTY is accepted by Illustrator 2025 and IGNORED — a
   strip piece set that way prints unrotated. rotate(angle) is the call
   that turns the artwork about its own centre; the property is kept
   only as the fallback for a host that has no rotate() at all. A
   rotate() that exists but throws is NOT fallen back from — the
   caller's error names the piece, so a failed turn is a loud failure,
   never a silent unrotated print. */
function m1RotateItemDegrees(item, angle) {
  if (item && typeof item.rotate === "function") { item.rotate(angle); return; }
  item.rotation = angle;
}
function m1RotateStripDup(dup, kind, label) {
  var angle = (kind === "BACK") ? 270 : 90;
  try { m1RotateItemDegrees(dup, angle); }
  catch (e) { throw new Error("Design piece " + label + " could not be rotated " + angle + " deg for the Classic strip: " + e.message); }
}
/* v3.9.22: rotate an offset vector (dx, dy) by the Classic strip angle,
   in Illustrator document coordinates (y up). The strip rotates
   clockwise on screen, so angle 90 maps (dx, dy) -> (dy, -dx) and angle
   270 maps (dx, dy) -> (-dy, dx) — the same matrices the original's
   output files carry (front [0 -s s' 0], back [0 +s -s' 0]; see
   WORKLOG). Pure: no document access, so the check-first probe can call
   it directly and Pack/Simulate stay untouched. */
function m1StripRotOffset(dx, dy, angle) {
  if (angle === 90) return [dy, -dx];
  if (angle === 270) return [-dy, dx];
  throw new Error("m1StripRotOffset: unsupported strip angle " + angle + " (only 90 and 270).");
}
/* v3.9.22: rotate one separate child duplicate about its parent piece's
   centre by the strip angle — the GROUP-level transform, applied to a
   member of the group. The child is part of its group object: it keeps
   its relative position inside the group, so it is NOT rotated about its
   own centre alone and NOT translated separately. New centre =
   parentCentre + m1StripRotOffset(childCentre - parentCentre, angle);
   the child's own orientation turns by the same angle — that is the
   orientation half of the same parent-centre rotation, not an independent
   rotation. The displacement is recorded on the player group (m1MoveDup)
   so a text nested inside the child is compensated exactly like a text
   inside any moved piece. DOM-nested children need no call here: the
   parent's own rotation carries them (real Illustrator, and the mock's
   rotation setter). */
function m1RotateStripChildAboutParent(dg, childTpl, parentCentre, angle, label) {
  var child = dg.dups[childTpl];
  if (!child) return;
  var cb = m1ItemBounds(child);
  if (!cb) return;
  var ccx = (cb[0] + cb[2]) / 2, ccy = (cb[1] + cb[3]) / 2;
  var off = m1StripRotOffset(ccx - parentCentre[0], ccy - parentCentre[1], angle);
  var ncx = parentCentre[0] + off[0], ncy = parentCentre[1] + off[1];
  try { m1RotateItemDegrees(child, angle); }
  catch (e) { throw new Error("Design piece " + label + " (child) could not be rotated " + angle + " deg for the Classic strip: " + e.message); }
  m1MoveDup(dg, childTpl, ncx - ccx, ncy - ccy);
}
/* v3.9.43 (per-player design scaling): scale one duplicated design item
   by (fx, fy). resize() scales the item about its own centre in the mock
   (and whatever anchor real Illustrator uses, the caller's placement move
   measures bounds AFTER the resize, so the sheet spot is right either
   way); the seven arguments match Illustrator's resize(scaleX, scaleY,
   changePositions, changeFillPatterns, changeFillGradients,
   changeStrokePattern, scaleLineWeight) — everything scales with the
   artwork, including stroke weights, because those sizes are at master
   scale (the v3.9.41 legibility fix: a 16pt label at master size becomes
   16 x factor at the target size). A group resize scales a contained
   text frame's font size with it (real Illustrator, and the mock) — that
   is the point: text scales WITH the design, no keepTextSize. A
   duplicate is scaled exactly once per run (dg.scaledByTpl), the same
   once-only rule as m1MoveDup/m1RotateStripDup. */
/* v3.9.43 (M1-corner guard): resize a duplicate while protecting any
   text frame already placed for this player and nested inside it. A
   container placed AFTER its owner's texts were moved (the v3.8.24 M1
   corner — the name/number live inside the sleeve group) would otherwise
   have its resize re-scale the texts' already-placed positions about the
   container's source centre (T199: 81 pt off). The frames are found by
   reference (dg.movedTexts), never by contents — the owner's placement
   already replaced their text — and their CENTRES are restored after the
   resize, so the position stays exactly where the owner's placement (and
   the snap below) put it while the font size still scales with the
   design. A text not yet placed rides the resize normally and is put
   exactly by the snap at its owner's placement. */
function m1ScaleDesignResizeGuarded(dg, dup, fx, fy) {
  var prot = [];
  if (dg.movedTexts) {
    var found = [];
    try { m1CollectTexts(dup, dup, found); } catch (eC) {}
    for (var i = 0; i < found.length; i++) {
      var moved = false;
      for (var j = 0; j < dg.movedTexts.length; j++) if (dg.movedTexts[j] === found[i].item) { moved = true; break; }
      if (!moved) continue;
      var b = m1ItemBounds(found[i].item);
      if (b) prot.push({ tf: found[i].item, cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 });
    }
  }
  try { dup.resize(fx * 100, fy * 100, true, true, true, true, true); }
  catch (e) { throw new Error("Design piece could not be scaled " + fx.toFixed(3) + " x " + fy.toFixed(3) + ": " + e.message); }
  for (var k = 0; k < prot.length; k++) {
    var b2 = m1ItemBounds(prot[k].tf);
    if (!b2) continue;
    var acx = (b2[0] + b2[2]) / 2, acy = (b2[1] + b2[3]) / 2;
    m1MoveItem(prot[k].tf, prot[k].cx - acx, prot[k].cy - acy);
  }
}
function m1ScaleDesignPiece(dg, tpl, fx, fy) {
  var it = dg.dups[tpl];
  if (!it) return null;
  if (!dg.scaledByTpl) dg.scaledByTpl = {};
  if (dg.scaledByTpl[tpl]) return it;
  dg.scaledByTpl[tpl] = true;
  m1ScaleDesignResizeGuarded(dg, it, fx, fy);
  return it;
}
/* v3.9.43: scale a SEPARATE child duplicate (or a top-level text frame
   owned by the piece) and re-centre it on its scaled spot relative to
   its parent piece: newCentre = parentCentreNow + (fx, fy) .*
   (childCentreSource - parentCentreSource). Both centres are measured,
   never assumed — the resize's anchor is not trusted, so the child is
   moved by (target - actual-after-resize). A child DOM-nested inside its
   parent needs no call here: the parent's own resize carries it (real
   Illustrator, and the mock). A text nested inside a NON-owner piece
   (the v3.8.24 M1 corner) is not resized here either — it rides its
   container's resize for size, and its repositioning still uses the
   pre-scale compensation, so its spot may be off by the scale
   difference; that corner is a documented limitation, not a silent
   fix. The re-centring uses m1MoveItem, not m1MoveDup, so it never
   pollutes movedByTpl (the M1-corner bookkeeping counts placement
   moves only). */
function m1ScaleDesignChild(dg, tpl, fx, fy, parentSrcCentre, parentNowCentre) {
  var it = dg.dups[tpl];
  if (!it) return;
  if (!dg.scaledByTpl) dg.scaledByTpl = {};
  if (dg.scaledByTpl[tpl]) return;
  dg.scaledByTpl[tpl] = true;
  var b0 = m1ItemBounds(it);
  if (!b0) return;
  var cx0 = (b0[0] + b0[2]) / 2, cy0 = (b0[1] + b0[3]) / 2;
  m1ScaleDesignResizeGuarded(dg, it, fx, fy);
  var ncx = parentNowCentre[0] + (cx0 - parentSrcCentre[0]) * fx, ncy = parentNowCentre[1] + (cy0 - parentSrcCentre[1]) * fy;
  var b1 = m1ItemBounds(it);
  if (b1) { var acx = (b1[0] + b1[2]) / 2, acy = (b1[1] + b1[3]) / 2; m1MoveItem(it, ncx - acx, ncy - acy); }
}
// ===== END SECTION: Selected designs + templates + ReadDesign =====
// ===== SECTION: Piece building =====
// ---- piece building (shared by dry-run, pack, run) -----------------------
// ---- v3.8.4: the Active Panel is SIX parts, sleeves split L/R --------
// Panel payload (v3.8.4): {front, back, sleeveLHalf, sleeveRHalf,
// sleeveLFull, sleeveRFull}. Old 4-key payloads {front, back, half, full}
// still work — half expands to both half sides, full to both full sides.
// A missing key is ON; nothing here defaults a part OFF.
function m1NormaliseParts(ap) {
  var d = { front: true, back: true, sleeveLHalf: true, sleeveRHalf: true, sleeveLFull: true, sleeveRFull: true, kidsSleeve: false };
  if (!ap) return d;
  /* v3.10.95 (H3-P3-5, section audit): 0 used to count as ON —
     `!== false` means only literal false turns a part off. A falsy
     value (0, "", null) now turns it off, like false; a missing key
     still stays ON (the !== undefined guard on each line). */
  if (ap.front !== undefined) d.front = !!ap.front;
  if (ap.back !== undefined) d.back = !!ap.back;
  /* v3.8.5 (H-M8): mixed old+new payloads — an old key still applies
     PER SIDE when that side's new key is absent, even if other new keys
     are present (v3.8.4 let the new keys silently win and ignored an
     explicit old half:false). */
  if (ap.sleeveLHalf !== undefined) d.sleeveLHalf = !!ap.sleeveLHalf;
  else if (ap.half !== undefined) d.sleeveLHalf = !!ap.half;
  if (ap.sleeveRHalf !== undefined) d.sleeveRHalf = !!ap.sleeveRHalf;
  else if (ap.half !== undefined) d.sleeveRHalf = !!ap.half;
  if (ap.sleeveLFull !== undefined) d.sleeveLFull = !!ap.sleeveLFull;
  else if (ap.full !== undefined) d.sleeveLFull = !!ap.full;
  if (ap.sleeveRFull !== undefined) d.sleeveRFull = !!ap.sleeveRFull;
  else if (ap.full !== undefined) d.sleeveRFull = !!ap.full;
  /* v3.10.113 (DC-P3-31, deep check): Kids Sleeve - the panel's seventh part toggle. A missing key stays OFF, not ON like the other six: the host has no kids-sleeve design role yet, so there is nothing to read until the operator turns it on with a kids sleeve design. */
  if (ap.kidsSleeve !== undefined) d.kidsSleeve = !!ap.kidsSleeve;
  return d;
}
function m1SleevePartLabel(player, side) {
  /* v3.8.4: the label matches the panel's Active Panel wording
     ("Sleeve Half L") so the miss list and the card say the same thing. */
  var base = (player.sleeve === "Full") ? "Full" : "Half";
  if (side === "L") return "Sleeve " + base + " L";
  if (side === "R") return "Sleeve " + base + " R";
  return "Sleeve " + base;
}
// ===== SECTION: Run-input validation (v3.9.80) =====
// ---- v3.9.80 (P1 host validation theme, deep audit Phase 2 fix 16:
// C-B12 unknown sleeve + C-B14 unknown engine + C-B13 garbage numerics
// + C-B15 duplicate numbers / empty names). Until now the host trusted
// every value the panel (or a direct caller) sent: an unknown sleeve
// silently drew Half, an unknown engine silently ran Classic, a garbage
// numeric silently packed nonsense fabric, and duplicate numbers / empty
// names silently printed. The panel flags all four in Risk only — a
// warning the operator can click through. The host is the last gate
// before fabric is cut, so the host now REFUSES each one with a
// plain-words message naming the bad value and the player, in the
// codebase's own style (a thrown Error -> m1Result {"ok":false,
// "message":...} — no separate error/line field). The gate is
// m1ValidateRunInput, called first in m1BuildPieces (so DryRun,
// Simulate per-engine, Pack, Draw and Run all pass through it) and at
// the top of M1JerseySimulate (so an unknown engine is refused outright
// instead of simulating all four engines, and garbage numerics are
// refused before the first pack). Refusals are for values that will
// actually run: a disabled / filtered / excluded player draws nothing,
// so its sleeve, name and number are not validated (the panel's Risk
// counts skip disabled rows the same way). A bulk copy (bulk:true,
// set by the panel's expandBulkRows) is one player repeated, not a
// nameless player — it is skipped by the NAME check even when it
// carries the bulk row's number, but its number IS recorded for the
// duplicate check (v3.10.67, H3-P2-2): a regular player sharing a
// bulk copy's number is a duplicate, while two bulk copies sharing
// one number stay legal (same bulk row repeated). A
// nameless numberless row WITHOUT the bulk flag is refused: the host
// cannot tell it from a bulk copy any other way. Alias sizes are
// untouched — 3XL still normalises to XXXL (v3.9.74) and an unknown
// size still refuses with its own words.
function m1NumValue(v) {
  // A number, or a string that parses cleanly as a whole ("60", "60.5",
  // "+60", "1e2"). "60abc", "abc", true, {} and Infinity are not numbers
  // — parseFloat would have taken the "60" off "60abc" and hidden the typo.
  // v3.10.96 (H3-P3-7, section audit): the old regex had no leading "+" and
  // no exponent, so "+60" and "1e2" were refused as "not a number". Both are
  // valid numbers — the panel's own strictFloat (main.js:249) already accepts
  // them, so this regex now matches it exactly.
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    var t = v.replace(/^\s+|\s+$/g, "");
    if (/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return parseFloat(t);
  }
  return NaN;
}
// One numeric setting: missing/empty means the default (an old payload);
// a clean number in range is returned; anything else is refused naming
// the setting and the bad value. rangeMsg, when given, is the exact
// out-of-range wording an older check already used.
function m1CheckedNum(obj, key, label, min, max, def, rangeMsg) {
  var raw = obj ? obj[key] : undefined;
  if (raw == null || raw === "") return def;
  var v = m1NumValue(raw);
  if (isNaN(v) || !isFinite(v)) throw new Error(label + " \"" + raw + "\" is not a number — use " + min + "–" + max + " inches.");
  if (v < min || v > max) throw new Error(rangeMsg || (label + " " + raw + " is out of range — use " + min + "–" + max + " inches."));
  return v;
}
// The duplicate-number comparison key, mirroring the panel's dupNumKey
// (client/main.js, v3.8.36): leading zeros stripped from the leading
// digit run, uppercased, so "01" and "1" are the same number. The panel
// also converts Bangla digits on intake, so a host-received number is
// ASCII in practice; the host carries no Bangla-digit table.
function m1DupNumKey(num) {
  return String(num).replace(/^\s+|\s+$/g, "").toUpperCase().replace(/^0+(?=\d)/, "");
}
// How a refusal names its player: name + number when both are there,
// the number when the name is missing, the row position when neither is.
function m1PlayerTag(p, i) {
  var nm = (p.name != null && String(p.name).replace(/^\s+|\s+$/g, "") !== "") ? String(p.name) : null;
  var num = (p.num != null && String(p.num).replace(/^\s+|\s+$/g, "") !== "") ? String(p.num) : null;
  var size = "size " + (p.size || "?");
  if (nm && num) return nm + " (number " + num + ", " + size + ")";
  if (nm) return nm + " (" + size + ")";
  if (num) return "number " + num + " (" + size + ")";
  return "row " + (i + 1) + " in the list (" + size + ")";
}
function m1ValidateRunInput(data) {
  /* v3.10.94 (H3-P3-3, section audit): null data used to pass this
     validation silently — every check below guards its own read — and
     then throw a TypeError downstream ("Cannot read properties of null
     (reading 'runFilters')"). Refuse it here, in plain words, before
     any check runs: validation is the first call in m1BuildPieces and
     M1JerseySimulate, so one guard covers both paths. */
  if (data == null) throw new Error("No run data — there is no roster to pack.");
  /* v3.10.120 (re-pass P3-4, deep check): formats must be a list — a
     string ("EPS" instead of ["EPS"]) used to throw a raw TypeError out
     of the log line in m1LogInit, before validation could refuse it.
     The panel always sends an array, so only a direct host call can
     trip this. */
  /* v3.10.143 (live P1): same Array.isArray removal as m1FormatsText — the ExtendScript engine has no Array.isArray, so validation threw here on every Simulate. */
  if (data.formats != null && Object.prototype.toString.call(data.formats) !== "[object Array]") throw new Error("Export formats must be a list of format names (for example EPS, PNG) — send one format as a one-item list, not as a single name.");
  // Engine first: m1NormalizeEngine throws naming an unknown engine.
  m1NormalizeEngine(data);
  // Sheet length: m1SheetLengthIn throws naming a non-numeric or
  // out-of-range value; a missing value still means the 220 in default.
  m1SheetLengthIn(data);
  // Gap: null/empty means "never set" — each engine keeps its own
  // default (0.25 in Canvas/Max Fill, 0.5 in Classic/Nesting).
  m1CheckedNum(data, "mediaGapIn", "Gap", 0, 2, null);
  // Per-side gaps (v3.10.27, W8): null/empty means "per-side off" —
  // each side is 0–2 in, like the single gap. A non-numeric or
  // out-of-range side refuses the run naming it, like the gap does.
  m1CheckedNum(data, "mediaGapTop", "Top gap", 0, 2, null);
  m1CheckedNum(data, "mediaGapRight", "Right gap", 0, 2, null);
  m1CheckedNum(data, "mediaGapBottom", "Bottom gap", 0, 2, null);
  m1CheckedNum(data, "mediaGapLeft", "Left gap", 0, 2, null);
  // Collar length, where it reaches the host (data.media, the Media
  // Control values): a missing media block or collar means none.
  // Fabric width IS the media width — one width under two names
  // (Md. 2026-11-29: "Fabric width is the media width, just different
  // place so different name but they are the same"), and the host now
  // reads that single width (v3.10.51, H6-KnownP1c): a present
  // data.media.width is checked in m1BuildPieces and rules every
  // pack. Media LENGTH is still never read here — the sheet length
  // comes from sheetLengthIn, and a garbage media.length cannot
  // change a pack. DPI is only logged, not packed.
  var m = (data && data.media && typeof data.media === "object") ? data.media : null;
  /* v3.10.95 (H3-P3-6, section audit): 500 in used to pass — the range
     was 0–600. The collar solid is one strip rollW wide, sliced across
     sheets of at most the 220 in sheet-length HARD MAX, and 220 in of it
     already holds far more collars than a run needs (cut across the
     63 in width); 500 in is a mistyped length. Tightened to 0–220. */
  if (m && m.collarIn != null && m.collarIn !== "") m1CheckedNum(m, "collarIn", "Collar length", 0, 220, 0);
  var roster = (data && data.roster) || [];
  var seenNum = {};
  var seenBulkNum = {}; // v3.10.67 (H3-P2-2): numbers carried by bulk copies, kept apart so two bulk copies sharing one stay legal
  for (var i = 0; i < roster.length; i++) {
    var p = roster[i];
    /* v3.10.94 (H3-P3-3, section audit): a null (or undefined) roster
       entry used to throw a TypeError on the next line ("Cannot read
       properties of null (reading 'sleeve')"). Refuse it in plain
       words, naming the row, like the nameless-player refusal below. */
    if (p == null) throw new Error("Row " + (i + 1) + " in the list is empty — give every player a name, number and size, or remove the empty row.");
    var sl = (p.sleeve == null) ? "" : String(p.sleeve).replace(/^\s+|\s+$/g, "");
    /* v3.10.8 (H-B1, Phase 3 fix 1): normalise the sleeve to the canonical
       "Half"/"Full" BEFORE the skip check — the check below accepts any
       case, so a lowercase "full" used to pass validation and then draw
       Half sleeves (rect 720 pt instead of 1440 pt, the Half design
       instead of the Full design, and an ONLY_FULL filter dropped the
       player outright). Every downstream use is an exact match against
       "Full", so the canonical value must be in place before any of them
       reads it — including the skip/filter check on the next line, since
       validation runs first in m1BuildPieces and M1JerseySimulate. Same
       treatment the size already gets via m1NormSize.
       v3.10.67 (H3-P2-1, section audit): a blank sleeve is Half,
       EXPLICITLY — the builder already drew it as Half (non-"Full"
       means Half) while the ONLY_HALF filter dropped it as neither,
       so the same player drew Half sleeves in one place and was
       filtered out in another. The line below makes every downstream
       exact match agree. REFUSE was considered and rejected: the panel
       already refuses a blank sleeve at START (validRoster), so no real
       run ever carries an unpicked sleeve — but the live fabric
       estimate (Simulate) runs while Md. is still typing sleeves in a
       mixed list, and refusing here would make the estimate fail with
       the suggestion hidden for that whole window. An unknown sleeve
       is left alone here and refused by the check below with its
       usual words. */
    if (sl.toLowerCase() === "half") p.sleeve = "Half";
    else if (sl.toLowerCase() === "full") p.sleeve = "Full";
    else if (sl === "") p.sleeve = "Half"; // v3.10.67 (H3-P2-1): blank is Half, explicitly — see the comment above
    if (m1PlayerSkip(p, i, data)) continue; // draws nothing — not validated
    if (p.bulk === true) { // a bulk copy: one player repeated, not a nameless player — its NAME is not checked, but its NUMBER is recorded (v3.10.67, H3-P2-2): a regular player sharing it is a duplicate in either order; two bulk copies sharing one number stay legal (same bulk row repeated, T603f)
      if (p.num != null && String(p.num).replace(/^\s+|\s+$/g, "") !== "") {
        var bkey = m1DupNumKey(p.num);
        if (seenNum[bkey]) throw new Error("Two players share number " + String(p.num) + ": \"" + seenNum[bkey].name + "\" and a bulk row — give every player a different number.");
        seenBulkNum[bkey] = { name: p.name, num: p.num };
      }
      continue;
    }
    if (sl !== "" && sl.toLowerCase() !== "half" && sl.toLowerCase() !== "full")
      throw new Error("Player " + m1PlayerTag(p, i) + " has sleeve \"" + p.sleeve + "\" — use Half or Full.");
    if (p.name == null || String(p.name).replace(/^\s+|\s+$/g, "") === "")
      throw new Error("Player " + m1PlayerTag(p, i) + " has no name — give every player a name.");
    if (p.num != null && String(p.num).replace(/^\s+|\s+$/g, "") !== "") {
      var key = m1DupNumKey(p.num);
      if (seenNum[key] || seenBulkNum[key]) { var other = seenNum[key] || seenBulkNum[key]; var otherName = other.name ? "\"" + other.name + "\"" : "a bulk row"; throw new Error("Two players share number " + String(p.num) + ": " + otherName + " and \"" + p.name + "\" — give every player a different number."); }
      seenNum[key] = { name: p.name, num: p.num };
    }
  }
}
// ===== END SECTION: Run-input validation (v3.9.80) =====
function m1BuildPieces(data) {
  m1ValidateRunInput(data); // v3.9.80: refuse unknown sleeve/engine, garbage numerics, duplicate numbers, empty names — before any piece is built
  /* v3.9.95 (Lite E.): the single choke point for all packing — a Lite
     payload must never silently run a packing engine. M1JerseySimulate
     never trips this (it overwrites the engine per loop before packing)
     and the panel never sends Lite to Pack/DryRun; this is the backstop
     for any other caller. */
  if (m1NormalizeEngine(data) === "lite") throw new Error("Lite E. runs do not pack pieces — run it with the Lite E. run instead (START with Lite E. picked). The Classic, Nesting, Canvas and Max Fill engines are unchanged.");
  var PT = 72;
  var skips = [], partSkips = [];
  M1_LAST_WARNINGS = []; M1_LAST_IGNORED_FILTERS = m1UnknownFilters(data.runFilters);
  var activeParts = m1NormaliseParts(data.activeParts);
  function partOn(kind, player, side) {
    if (kind === "FRONT") return activeParts.front !== false;
    if (kind === "BACK") return activeParts.back !== false;
    if (kind === "SLEEVE") {
      var isFull = (player.sleeve === "Full");
      if (side === "L") return isFull ? activeParts.sleeveLFull !== false : activeParts.sleeveLHalf !== false;
      if (side === "R") return isFull ? activeParts.sleeveRFull !== false : activeParts.sleeveRHalf !== false;
      /* v3.8.4: a sleeve piece with no known side (an old stored design,
         or a design with a single sleeve piece) is drawn when EITHER
         side of that sleeve is ON — it is only dropped when both are OFF,
         so a forgotten toggle can never silently eat the only sleeve. */
      return isFull ? (activeParts.sleeveLFull !== false || activeParts.sleeveRFull !== false)
        : (activeParts.sleeveLHalf !== false || activeParts.sleeveRHalf !== false);
    }
    return true;
  }
  /* v3.8 (M3): dedupe part skips per (player, part) — a design with two
     sleeve pieces used to log two identical "Half sleeve part OFF" lines
     for one player (15 players x 2 sleeves = 30 identical lines). */
  var partSkipSeen = {};
  var partSkipSleeve = {}; /* v3.8.4: (player, sleeve type) -> partSkips index */
  function partSkip(player, partLabel, pIdx) {
    /* v3.8.5 (H-M11): keyed by player INDEX — two players sharing a
       name AND number used to collapse into one miss line. */
    var key = (pIdx != null ? pIdx : "?") + "|" + player.name + "|" + (player.num || "") + "|" + partLabel;
    if (partSkipSeen[key]) return;
    partSkipSeen[key] = true;
    /* v3.8.4: a sleeve-OFF miss is ONE line per player per sleeve TYPE,
       listing the side(s) — "Sleeve Half L" when only L is OFF,
       "Sleeve Half L+R" when both are. (M3 dedupe from v3.8: with the
       L/R split the two sides would otherwise be two lines for one
       player, and the completion modal would read like a duplicate.) */
    var sm = /^Sleeve (Half|Full) (L|R)$/.exec(partLabel);
    if (sm) {
      var skey = (pIdx != null ? pIdx : "?") + "|" + player.name + "|" + (player.num || "") + "|Sleeve " + sm[1];
      var idx = partSkipSleeve[skey];
      if (idx !== undefined) {
        partSkips[idx].reason = "Sleeve " + sm[1] + " L+R part OFF - neither " + sm[1].toLowerCase() + " sleeve drawn for this player";
        return;
      }
      partSkipSleeve[skey] = partSkips.length;
    }
    partSkips.push({ name: player.name, num: player.num, reason: partLabel + " part OFF - " + partLabel.toLowerCase() + " not drawn for this player" });
  }
  /* v3.8 (L23): an unrecognised blood group is warned about, not silently
     dropped ("A POS" used to vanish with no trace). */
  function bloodWarn(player) {
    if (player.blood && !m1NormBlood(player.blood)) {
      M1_LAST_WARNINGS.push("Blood group '" + player.blood + "' for " + player.name + " is not a real group (use A+, B-, O+ or AB+) — no blood printed for this player.");
    }
  }
  if (!data.roster || data.roster.length === 0) throw new Error("Roster is empty.");
  if (data.ratioErrors && data.ratioErrors.length) throw new Error("Ratio tables have errors: " + data.ratioErrors.join("; "));
  // v3.9.80 (C-B13): the roll width is a checked number now, not
  // `data.rollWidthIn || 60` — "abc" used to pass the range test
  // (a string never compares < 24) and pack with a NaN roll.
  // v3.10.51 (H6-KnownP1c, section audit): ONE width under two names —
  // the fabric width IS the media width (Md. 2026-11-29), so a present
  // Media width is the fabric width and is checked like the roll width
  // was; a missing one falls back to rollWidthIn (payloads that never
  // saw the panel). A garbage Media width refuses naming Media width;
  // a garbage rollWidthIn only matters when no Media width is sent.
  var mediaObj = (data && data.media && typeof data.media === "object") ? data.media : null;
  var rollIn = (mediaObj && mediaObj.width != null && mediaObj.width !== "")
    ? m1CheckedNum(mediaObj, "width", "Media width", 24, 120, 60, "Media width must be 24–120 inches.")
    : m1CheckedNum(data, "rollWidthIn", "Roll width", 24, 120, 60, "Roll width must be 24–120 inches.");
  var rollW = rollIn * PT;
  // v3.6: Classic uses the Size Ratios table; Nesting, Canvas and Max Fill
  // all rotate pieces, so they use the AO Ratios table.
  /* v3.8.13 (H5): normalise the ratio keys to canonical sizes, so a row
     typed as "3XL" — or sent raw by a caller that never saw the panel —
     still matches the canonical XXXL player size. Without this the host
     looked up ratioMap["XXXL"], found nothing, and silently fell back to
     the built-in M1_SIZES_IN defaults, never using the user's numbers. */
  var ratioMapRaw = m1EngineUsesRight(data) ? (data.ratiosRight || {}) : (data.ratiosLeft || {});
  var ratioMap = {};
  /* v3.8.20 (R-M2): two raw keys that normalise to one size ("3XL" and
     "XXXL") used to overwrite silently here too — the second row's numbers
     won and the first row's vanished, with no warning anywhere. That is an
     ERROR: the rows contradict each other and there is no safe winner, so
     the run is refused naming both spellings. The panel already blocks this
     in parseRatios; this guards any caller that never saw the panel (a
     stored payload, a stale ratio map). A ratio map can only carry both keys
     when it was built outside the panel, because the panel's map is already
     normalised to one key per size. */
  var ratioSeenRaw = {};
  for (var rk in ratioMapRaw) { if (Object.prototype.hasOwnProperty.call(ratioMapRaw, rk)) {
    var rkCanon = m1NormSize(rk);
    if (ratioSeenRaw[rkCanon]) throw new Error("Ratio table has two rows for size " + rkCanon + ": '" + ratioSeenRaw[rkCanon] + "' and '" + rk + "' — remove one row (the run cannot tell which numbers to use).");
    ratioSeenRaw[rkCanon] = rk;
    ratioMap[rkCanon] = ratioMapRaw[rk];
  } }
  // v3.9.80 (C-B13): Short Pant / Trouser lengths are checked numbers
  // too — "abc" used to flow into the piece math as NaN. The ranges
  // are the panel's own save clamps (Run Settings: 4–30 in, 10–48 in).
  var pantLen = m1CheckedNum(data, "shortPantLen", "Short Pant length", 4, 30, 12), trouLen = m1CheckedNum(data, "trouserLen", "Trouser length", 10, 48, 30);

  function dimsFor(player) {
    // v3.10.47 (H1-N1, section audit): the kid test reads the CANONICAL size,
    // computed once here — the raw size ("5y", " 5Y ") failed /Y$/, so a
    // lowercase kid ran as an adult (adult pant/trouser) and never threw
    // with Kids OFF. Error messages still name the spelling the user typed.
    var sizeCanon = m1NormSize(player.size);
    var isKid = /Y$/.test(sizeCanon);
    if (isKid && !data.kids) throw new Error("Kids size " + player.size + " (" + player.name + ") needs Kids Nesting ticked.");
    // v3.9.74 (P1 alias size normalisation, deep audit C-B7): the ratio
    // row AND the built-in fallback are both looked up by the CANONICAL
    // size (3XL -> XXXL, 2XL -> XXL, 4XL -> XXXXL, 3X -> XXXL, 1XL -> XL,
    // lowercase too). The ratio map's keys were normalised at v3.8.13,
    // but the PLAYER size was never normalised here, so a "3XL" player
    // with an XXXL ratio row missed the row and silently fell back to the
    // built-in table — and a "3X"/"1XL"/lowercase player threw "Unknown
    // size" because the built-in table carries no such key. The refusal
    // and segment errors still name the spelling the user typed.
    // (v3.10.47 H1-N1: sizeCanon is computed once at the top of dimsFor now.)
    var r = ratioMap[sizeCanon] || null;
    var tableName = m1EngineUsesRight(data) ? "AO" : "Size";
    if (r) {
      /* v3.8 (C1/H4): the 6-segment contract — [front, sleeve, full,
         back, pant, trouser]. Segment 4 is the BACK pair. A 5-segment
         row is the old v3.7 format with no back pair and is refused
         here too, with the reason named. Adult rows are honoured when
         present (H4: v3.7 ignored them entirely); otherwise the adult
         falls back to M1_SIZES_IN below. */
      if (r.length === 5) throw new Error("Ratio row for size " + player.size + " has 5 segments — the v3.7 format did not carry the back size; use 3 segments (front, sleeve, back) or 6 (front, sleeve, full, back, pant, trouser).");
      if (r.length !== 3 && r.length !== 6) throw new Error("Ratio row for size " + player.size + " has " + r.length + " segments — use 3 or 6.");
      // v3.10.102 (DC-P1-1, deep check): a 3-segment row carries no
      // Full pair, so fullSleeve used to be null here and the build fell
      // back to 2 x Half — 8Y drew 12.4 in instead of the verbatim 19.4
      // in, M drew 21.4 in instead of 26.0 in. The shipped Size/AO boxes
      // are 3-segment and readOptions sends them verbatim, so every
      // Full-sleeve run from the defaults was affected. The fallback
      // below reads the same verbatim values the panel's
      // preset expansion derives; sizes with no verbatim value keep
      // the 2 x Half fallback.
      var six = (r.length === 6);
      var full3 = six ? null : m1VerbatimFull3SegIn(sizeCanon, isKid, r[1]);
      /* v3.10.124 (re-pass2 P2-1): a 3-segment row carries no Pant/Trouser, so the build below invented them from the length settings (Short Pant 12 in, Trouser 30 in, kids x0.66/x0.6) — but the panel derives them from the preset chart (Pant H 8 in kids / 12 in adults, Trouser H 14 in kids / 30 in adults with the M-6XL verbatim 42-48 in), so the same chart drew different trousers on the two sides (M 20.2x30 here vs 20.2x42 in the panel). The panel now sends the expansion with the run (one Pant/Trouser pair per 3-segment row, computed from the rows being sent), and a 3-segment row takes the sent pairs. Without the sent map (an old payload, a direct host call) the old settings fallback below still applies — and it still governs sizes with no ratio row at all. A later edit or custom size flows through because the map is computed from the rows being sent, never from a stored copy. */
      var pt = null;
      if (!six && data.pantTr) { var pte = data.pantTr[sizeCanon]; if (pte && pte.length === 2 && pte[0] && pte[0].length === 2 && pte[1] && pte[1].length === 2) pt = pte; }
      return { front: [r[0][0] * PT, r[0][1] * PT], sleeve: [r[1][0] * PT, r[1][1] * PT],
        fullSleeve: six ? [r[2][0] * PT, r[2][1] * PT] : (full3 ? [full3[0] * PT, full3[1] * PT] : null),
        back: [(six ? r[3][0] : r[2][0]) * PT, (six ? r[3][1] : r[2][1]) * PT], kid: isKid,
        pant: six ? [r[4][0] * PT, r[4][1] * PT] : (pt ? [pt[0][0] * PT, pt[0][1] * PT] : null),
        trouser: six ? [r[5][0] * PT, r[5][1] * PT] : (pt ? [pt[1][0] * PT, pt[1][1] * PT] : null) };
    }
    if (isKid) throw new Error("No ratio for kids size " + player.size + " in the " + tableName + " Ratios table.");
    var d = M1_SIZES_IN[sizeCanon]; // v3.9.74 (C-B7): canonical lookup — see dimsFor above
    if (!d) throw new Error("Unknown size " + player.size + " (" + player.name + ") — check the Size column in the CSV.");
    return { front: [d[0] * PT, d[1] * PT], sleeve: [d[0] * 0.5 * PT, Math.min(d[1] * 0.45, 10) * PT], back: [d[0] * PT, d[1] * PT], kid: false };
  }
  var pieces = [];
  // ---- design mode (v3.4, scaled per player since v3.9.43): the pieces
  // are the template pieces, scaled per player from the master size to
  // that player's size (m1DesignScaleFor — per-axis, from the measured
  // master body to the size row). Half/Full only picks WHICH design (the
  // Half-sleeve or Full-sleeve design) each player gets; Size picks the
  // scale. The name/number/blood scale with the design — no keepTextSize.
  if (data.design && data.design.enabled) {
    var halfD = data.design.half || null, fullD = data.design.full || null;
    if (!halfD && !fullD) throw new Error("Design mode is on but no design was read — select the Half-sleeve design and press 'Read Half design', then the Full-sleeve design and press 'Read Full design'.");
    var warnedScale = {}; // v3.9.43: (slot) -> the no-master/no-body warning fired once
    for (var di = 0; di < data.roster.length; di++) {
      var pl2 = data.roster[di];
      var skip2 = m1PlayerSkip(pl2, di, data);
      if (skip2) { skips.push({ name: pl2.name, num: pl2.num, reason: skip2 }); continue; }
      bloodWarn(pl2);
      var isFull2 = (pl2.sleeve === "Full");
      var dsg2 = isFull2 ? fullD : halfD;
      if (!dsg2) throw new Error("Player " + pl2.name + " (" + (pl2.num || "?") + ") needs the " + (isFull2 ? "Full-sleeve" : "Half-sleeve") + " design, but it has not been read — select that design in Illustrator and press '" + (isFull2 ? "Read Full design" : "Read Half design") + "'.");
      if (!dsg2.pieces || !dsg2.pieces.length) throw new Error("The " + (isFull2 ? "Full-sleeve" : "Half-sleeve") + " design has no pieces — read it again.");
      var label2 = (pl2.num ? pl2.num + " " : "") + String(pl2.name || "").toUpperCase() + " " + pl2.size; // v3.8.11 (H3): the back name prints UPPERCASE on the sheet, whatever case the list used
      var blood2 = (data.bloodOn === false) ? "" : m1NormBlood(pl2.blood);
      var slot2 = isFull2 ? "full" : "half";
      var sc2 = m1DesignScaleFor(dsg2, pl2.size); // v3.9.43: throws on an unknown size, like rectangle mode
      if (!sc2.scaled && !warnedScale[slot2]) {
        warnedScale[slot2] = true;
        M1_LAST_WARNINGS.push(sc2.reason === "no-body"
          ? "The " + m1SlotName(slot2) + " design has no body piece to measure — its pieces are used as drawn (1:1) for every player."
          : "The " + m1SlotName(slot2) + " design has no master size (it could not be detected and no size was picked in the panel) — its pieces are used as drawn (1:1) for every player.");
      }
      for (var tp = 0; tp < dsg2.pieces.length; tp++) {
        var tpc = dsg2.pieces[tp];
        if (tpc.role === "EXTRA") continue; // a logo moves with its piece
        // v3.7 Active Panel toggles: a part switched OFF for this run is
        // not drawn. The player still gets their other parts, and the
        // switch is recorded as a miss so the diagnosis can name it.
        if (tpc.role === "FRONT" && !partOn("FRONT", pl2)) { partSkip(pl2, "Front", di); continue; }
        if (tpc.role === "BACK" && !partOn("BACK", pl2)) { partSkip(pl2, "Back", di); continue; }
        /* v3.8.4: design sleeves carry a side (L/R, recorded when the
           design was read — by mapped name, else by x-position against
           the design's own centre-x (midpoint of all top-level pieces'
           bounding box)). A side-less sleeve piece is drawn when either
           side of that sleeve is ON (see partOn). */
        if (tpc.role === "SLEEVE" && !partOn("SLEEVE", pl2, tpc.side || null)) { partSkip(pl2, m1SleevePartLabel(pl2, tpc.side || null), di); continue; }
        /* v3.8 (H11): Short Pant and Trouser are separate pieces with
           separate switches. A generic PANT piece (shape-guessed, not
           mapped) is packed when either switch is on. */
        if (tpc.role === "SHORT_PANT") {
          var wantPant2 = m1EngineUsesRight(data) ? data.shortPantNesting : data.shortPantClassic;
          if (!wantPant2 && !pl2.sPant) continue;
        } else if (tpc.role === "TROUSER") {
          var wantTrou2 = m1EngineUsesRight(data) ? data.trouserNesting : data.trouserClassic;
          if (!wantTrou2 && !pl2.trouser) continue;
        } else if (tpc.role === "PANT") {
          var wantPant2b = m1EngineUsesRight(data) ? data.shortPantNesting : data.shortPantClassic;
          var wantTrou2b = m1EngineUsesRight(data) ? data.trouserNesting : data.trouserClassic;
          if (!wantPant2b && !wantTrou2b && !pl2.sPant && !pl2.trouser) continue;
        }
        pieces.push({ w: Math.round(tpc.w * sc2.fx), h: Math.round(tpc.h * sc2.fy), label: label2 + " " + tpc.role, kind: tpc.role, blood: blood2, player: di, tpl: tpc.tpl, slot: slot2, children: tpc.children || [], fx: sc2.fx, fy: sc2.fy });
      }
    }
    for (var vk = 0; vk < pieces.length; vk++) {
      if (!(pieces[vk].w > 0) || !(pieces[vk].h > 0)) throw new Error("Piece " + pieces[vk].label + " has a zero or negative size.");
      if (pieces[vk].w > rollW && pieces[vk].h > rollW) throw new Error("Piece " + pieces[vk].label + " is wider than the " + rollIn + " in roll in both orientations.");
    }
    M1_LAST_SKIPS = skips.concat(partSkips);
    m1ThrowIfNothingDrawn(pieces, skips, partSkips);
    return pieces;
  }
  for (var i = 0; i < data.roster.length; i++) {
    var player = data.roster[i];
    var skipR = m1PlayerSkip(player, i, data);
    if (skipR) { skips.push({ name: player.name, num: player.num, reason: skipR }); continue; }
    bloodWarn(player);
    var d = dimsFor(player);
    var label = (player.num ? player.num + " " : "") + String(player.name || "").toUpperCase() + " " + player.size; // v3.8.11 (H3): sheet label uppercases the name (see design mode label2)
    var sleeveLen = d.sleeve[1];
    // Full sleeve is a real, longer sleeve piece — v2 made Half and Full
    // identical. v3.8 (C1): a 6-segment ratio row carries the Full pair,
    // so use it; otherwise Full = same width, double the length
    // (estimate, see README).
    if (player.sleeve === "Full") sleeveLen = d.fullSleeve ? d.fullSleeve[1] : sleeveLen * 2;
    // Blood group, if the CSV had one for this player ("" if not).
    // Printing it is optional — the panel's Blood group checkbox turns it
    // off for the whole order (some customers want it, some don't).
    // data.bloodOn absent means ON (old payloads).
    var bloodGroup = (data.bloodOn === false) ? "" : m1NormBlood(player.blood);
    function mk(w, h, tag, kind) {
      return { w: w, h: h, label: label + tag + (player.sleeve === "Full" && tag.indexOf("SLEEVE") >= 0 ? " FULL" : ""), kind: kind, blood: bloodGroup, player: i };
    }
    if (partOn("FRONT", player)) pieces.push(mk(d.front[0], d.front[1], " FRONT", "FRONT")); else partSkip(player, "Front", i);
    if (partOn("BACK", player)) pieces.push(mk(d.back[0], d.back[1], " BACK", "BACK")); else partSkip(player, "Back", i);
    /* v3.8.4: rectangle mode draws TWO sleeve pieces, L and R, each
       gated by its own Active Panel toggle (Sleeve Half/Full L/R). */
    /* v3.8.5 (H-M5): a 6-segment Full sleeve uses its OWN width
       (segment 3 is a full pair) — v3.8.4 used the half-sleeve width. */
    var sleeveW = (player.sleeve === "Full" && d.fullSleeve) ? d.fullSleeve[0] : d.sleeve[0];
    if (partOn("SLEEVE", player, "L")) pieces.push(mk(sleeveW, sleeveLen, " SLEEVE L", "SLEEVE"));
    else partSkip(player, m1SleevePartLabel(player, "L"), i);
    if (partOn("SLEEVE", player, "R")) pieces.push(mk(sleeveW, sleeveLen, " SLEEVE R", "SLEEVE"));
    else partSkip(player, m1SleevePartLabel(player, "R"), i);
    // v3.6: Classic uses the left pant/trouser pair; Nesting, Canvas and
    // Max Fill use the right pair.
    var wantPant = m1EngineUsesRight(data) ? data.shortPantNesting : data.shortPantClassic;
    if (wantPant || player.sPant) {
      var pd = d.pant || [d.front[0] * 0.9, (d.kid ? pantLen * 0.66 : pantLen) * PT];
      pieces.push(mk(pd[0], pd[1], " SHORT PANT", "PANT"));
    }
    var wantTrouser = m1EngineUsesRight(data) ? data.trouserNesting : data.trouserClassic;
    if (wantTrouser || player.trouser) {
      var td = d.trouser || [d.front[0], (d.kid ? trouLen * 0.6 : trouLen) * PT];
      pieces.push(mk(td[0], td[1], " TROUSER", "TROUSER"));
    }
  }
  for (var k = 0; k < pieces.length; k++) {
    if (!(pieces[k].w > 0) || !(pieces[k].h > 0)) throw new Error("Piece " + pieces[k].label + " has a zero or negative size — check the ratio table for size " + data.roster[pieces[k].player].size + ".");
    if (pieces[k].w > rollW && pieces[k].h > rollW) throw new Error("Piece " + pieces[k].label + " is wider than the " + rollIn + " in roll in both orientations.");
  }
  M1_LAST_SKIPS = skips.concat(partSkips);
  m1ThrowIfNothingDrawn(pieces, skips, partSkips);
  return pieces;
}
/* v3.8 (H5): a fully-filtered / all-disabled / all-parts-OFF run is a
   refusal, not a 0-panel "success". The cause is named from the skips. */
function m1ThrowIfNothingDrawn(pieces, skips, partSkips) {
  if (pieces.length > 0) return;
  var dis = 0, fil = 0, exc = 0, ss127 = 0, off = (partSkips || []).length;
  for (var i = 0; i < (skips || []).length; i++) {
    var r = skips[i].reason || "";
    if (r.indexOf("Disabled row") === 0) dis++;
    else if (r.indexOf("Filtered out") === 0) fil++;
    else if (m1IsSingleSetSkipReason(r)) ss127++;
    else exc++;
  }
  /* v3.10.127 (third re-pass P3-4b): when every skip is a single-set
     skip, the refusal names the gate and the real remedy (pick the
     other set, or untick Single-set-only) — the players were not
     disabled or filtered, and "enable a row" was the wrong fix. A
     mixed refusal keeps the old wording with the single-set cause
     listed among the causes. */
  if (ss127 && !dis && !fil && !exc && !off) throw new Error("Nothing to draw — every player was skipped by the single-set gate (" + ss127 + " single-set skipped player(s)). Pick the other set, or untick Single-set-only to print both sets.");
  var causes = [];
  if (dis) causes.push(dis + " disabled row(s)");
  if (fil) causes.push(fil + " filtered-out player(s)");
  if (ss127) causes.push(ss127 + " single-set skipped player(s)");
  if (exc) causes.push(exc + " excluded player(s)");
  if (off) causes.push(off + " part-OFF miss(es)");
  throw new Error("Nothing to draw — every player is disabled/filtered or every part is OFF" + (causes.length ? " (" + causes.join(", ") + ")" : "") + ". Enable a row, clear the filters, or turn a part back on.");
}

// ===== END SECTION: Piece building =====
// ===== SECTION: Pure shelf packing =====
// ---- pure shelf packing (no Illustrator objects) -------------------------
// Local coords: x from the sheet's left edge, y down from the sheet's top.
// Mirrors the v2.1 placement rules: try to fit on the row, rotate only for
// Nesting, else a new row, else a new sheet. Returns sheets, placements,
// totalPanels and the used fabric length in points.
function m1ShelfPack(pieces, rollW, sheetH, gap, allowRotate, canvasW, canvasH, designMode, marginLeft, marginTop) {
  /* v3.10.119 (re-pass P3-8 — shelf margins): the shelf starts at the
     Top/Left margins (ml/mt), not the sheet origin — every new row and
     every new sheet resets to them. The fit checks count the margins
     too: a piece wider than the usable width (roll minus the Left
     margin) refuses instead of landing off the right edge. */
  /* v3.10.93 (H3-P3-2, section audit): an empty input used to return one
     empty sheet — the sheet was seeded before the loop, so `m1ShelfPack([])`
     came back with one sheet, zero panels, zero fabric. No pieces means
     no sheets. In-flow unreachable: both callers guard (the strip
     fallback only runs when a group failed, pants only when pantIdx is
     non-empty). */
  if (pieces.length === 0) return { sheets: [], placements: [], totalPanels: 0, fabricInPt: 0, error: null };
  /* v3.10.41 (H6-B1, section audit): gap may be the per-side gaps object
     (Right = horizontal pitch, Bottom = vertical pitch) or the legacy
     single number (the same gap both ways). */
  var gapR = (gap && typeof gap === "object") ? (gap.right || 0) : (gap || 0);
  var gapB = (gap && typeof gap === "object") ? (gap.bottom || 0) : (gap || 0);
  var ml = marginLeft || 0, mt = marginTop || 0;
  var maxPieceW = 0, maxPieceH = 0, maxW = 0, maxH = 0;
  for (var m = 0; m < pieces.length; m++) {
    var pw = Math.min(pieces[m].w, pieces[m].h), ph = Math.max(pieces[m].w, pieces[m].h);
    if (pw > maxPieceW) maxPieceW = pw;
    if (ph > maxPieceH) maxPieceH = ph;
    if (pieces[m].w > maxW) maxW = pieces[m].w;
    if (pieces[m].h > maxH) maxH = pieces[m].h;
  }
  // Classic never rotates, so a piece must fit the canvas unrotated;
  // Nesting may rotate, so the rotation-tolerant check applies.
  /* v3.10.122 (re-pass2 P3-3): the fit counts the margins - placements
     start at (ml, mt), so a piece that fits the canvas bare but not with
     its Left/Top margin must NOT take the canvas sheet (it was then
     refused as wider than the roll); it packs on a fresh roll sheet
     instead. */
  var useCanvas = allowRotate
    ? !!(canvasW && canvasH && canvasW >= maxPieceW + ml && canvasH >= maxPieceH + mt)
    : !!(canvasW && canvasH && canvasW >= maxW + ml && canvasH >= maxH + mt);
  function sW(i) { return (i === 0 && useCanvas) ? canvasW : rollW; }
  function sH(i) { return (i === 0 && useCanvas) ? canvasH : sheetH; }
  var sheets = [{ index: 0, canvas: useCanvas, w: sW(0), h: sH(0), panels: 0, area: 0, usedH: 0, artboardIndex: -1 }];
  var placements = [], cur = 0, x = ml, y = mt, rowH = 0;
  for (var k = 0; k < pieces.length; k++) {
    var w = pieces[k].w, h = pieces[k].h, rotated = false;
    var W = sW(cur), H = sH(cur);
    if (x + w > W) {
      // v3.8 (M4): rotate ONLY when it does not cost more fabric than
      // starting a new row. Rotating makes the row as tall as the old
      // width (w); a new row costs rowH + gap + h. The v3.7 code rotated
      // whenever it fit, and a rotated 20 in row cost more than two
      // short rows (Nesting 1440 pt vs Classic 1332 pt on the probe).
      var rotateCostsMore = (y + Math.max(rowH, w) > y + rowH + gapB + h);
      if (allowRotate && !rotateCostsMore && x + h <= W && y + w <= H) { var t = w; w = h; h = t; rotated = true; }
      else {
        /* v3.10.93 (H3-P3-1, section audit): on a fresh sheet there is no
           row above to separate from — adding gapB here wastes one gap
           (a lone 45x20 piece on a 40-in roll was placed at y=36,
           usedH 3276, instead of y=0, usedH 3240). Add the gap only
           when a row exists. */
        x = ml; y += rowH + (rowH > 0 ? gapB : 0); rowH = 0;
        if (w + ml > W) {
          if (allowRotate && h + ml <= W && y + w <= H) { var t0 = w; w = h; h = t0; rotated = true; }
          else if (allowRotate && w + ml <= rollW && h + mt <= sheetH) {
            /* v3.10.46 (H3-P1-2, section audit): the piece fits a fresh
               roll sheet straight even though it is too wide for this
               sheet (a canvas narrower than the roll) — start a new
               sheet instead of refusing. */
            cur++;
            sheets.push({ index: cur, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
            W = rollW; H = sheetH; x = ml; y = mt; rowH = 0;
          }
          else if (allowRotate && h + ml <= rollW && w + mt <= sheetH) {
            /* v3.10.46 (H3-P1-2, section audit): the rotated piece fits a
               fresh roll sheet even though it cannot rotate in the
               remaining height — start a new sheet instead of refusing. */
            cur++;
            sheets.push({ index: cur, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
            W = rollW; H = sheetH; x = ml; y = mt; rowH = 0;
            var t1 = w; w = h; h = t1; rotated = true;
          }
          /* v3.10.131 (fourth re-pass P3-7): the piece fits the roll
             bare but the Left margin pushes it over (w <= rollW with
             w + ml > rollW) — the old message claimed it was wider
             than the roll, which is false. Name the margin; a
             genuinely-too-wide piece keeps the old message. */
          else if (pieces[k].w <= rollW && pieces[k].w + ml > rollW) return { error: "Piece " + pieces[k].label + " does not fit a " + (Math.round(rollW / 72 * 10) / 10) + "-in roll with a " + (ml / 72).toFixed(1).replace(/\.0$/, "") + "-in left margin even alone." };
          /* v3.10.138 (sixth re-pass P3-1): the v131 branch above checks
             only the STRAIGHT width — a piece too wide straight but
             fitting rotated, whose ROTATED width + Left margin breaks the
             roll, fell through to "wider than the roll even rotated",
             which is false (the rotated width fits the roll bare). Name
             the margin when the rotated width fits bare but not with it. */
          else if (allowRotate && pieces[k].h <= rollW && pieces[k].h + ml > rollW) return { error: "Piece " + pieces[k].label + " does not fit a " + (Math.round(rollW / 72 * 10) / 10) + "-in roll with a " + (ml / 72).toFixed(1).replace(/\.0$/, "") + "-in left margin even alone." };
          /* v3.10.140 (seventh re-pass P3-3): the final else below blamed
             the roll whenever the rotated orientation failed on HEIGHT —
             a piece too wide straight whose rotated width fits the roll
             but whose rotated height (+ Top margin) breaks the sheet
             fell through to "wider than the roll even rotated", which is
             false (rotated it fits the roll width). The two branches
             partition the fall-through exactly: reaching here with
             allowRotate and the rotated width fitting means the fresh-
             sheet rotated branch already failed, so the rotated height
             + Top margin breaks the sheet — either the height fits bare
             and the Top margin is the cause, or the height exceeds the
             sheet bare. The v131 straight-Left and v138 rotated-Left
             branches above still fire first. */
          else if (allowRotate && pieces[k].h <= rollW && pieces[k].w <= sheetH && pieces[k].w + mt > sheetH) return { error: "Piece " + pieces[k].label + " does not fit a " + (Math.round(sheetH / 72 * 10) / 10) + " in sheet with a " + (mt / 72).toFixed(1).replace(/\.0$/, "") + "-in top margin even alone (rotated)." };
          else if (allowRotate && pieces[k].h <= rollW && pieces[k].w > sheetH) return { error: "Piece " + pieces[k].label + " is " + (Math.round(pieces[k].w / 72 * 10) / 10) + " in tall, taller than a " + (Math.round(sheetH / 72 * 10) / 10) + " in sheet even rotated — lengthen the sheet." };
          else return { error: "Piece " + pieces[k].label + " is wider than the roll" + (allowRotate ? " even rotated." : (designMode ? " and design pieces are never rotated." : " and Classic does not rotate pieces.")) };
        }
      }
    }
    if (y + h > H) {
      cur++;
      sheets.push({ index: cur, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
      W = rollW; H = sheetH; x = ml; y = mt; rowH = 0;
      // Start from the piece's own size again — never re-swap a piece that
      // was already rotated on the previous sheet.
      w = pieces[k].w; h = pieces[k].h; rotated = false;
      /* v3.8.5 (H-H3): on a fresh sheet, also rotate a piece that is too
         TALL but narrow — rotated it fits (mirror of the too-wide branch). */
      if (allowRotate && w > W && h <= W) { var t2 = w; w = h; h = t2; rotated = true; }
      else if (allowRotate && h > H && w <= H && h <= W) { var t2b = w; w = h; h = t2b; rotated = true; }
    }
    /* v3.10.131 (fourth re-pass P3-8): the piece fits the sheet bare
       but the Top margin pushes it over (y == mt on the fresh sheet
       with h <= sheetH) — the old message claimed it was taller than
       the sheet, which is false. Name the margin; a genuinely-too-tall
       piece keeps the old message. */
    if (y + h > H && y === mt && h <= sheetH) return { error: "Piece " + pieces[k].label + " does not fit a " + (Math.round(sheetH / 72 * 10) / 10) + " in sheet with a " + (mt / 72).toFixed(1).replace(/\.0$/, "") + "-in top margin even alone." };
    if (y + h > H) return { error: "Piece " + pieces[k].label + " is taller than a " + (sheetH / 72) + " in sheet even alone." };
    placements.push({ piece: k, sheet: cur, x: x, y: y, w: w, h: h, rotated: rotated });
    sheets[cur].panels++; sheets[cur].area += w * h;
    if (y + h > sheets[cur].usedH) sheets[cur].usedH = y + h;
    x += w + gapR;
    if (h > rowH) rowH = h;
  }
  var fabric = 0;
  for (var s = 0; s < sheets.length; s++) fabric += sheets[s].usedH;
  return { sheets: sheets, placements: placements, totalPanels: pieces.length, fabricInPt: fabric, error: null };
}

// ===== END SECTION: Pure shelf packing =====
// ===== SECTION: Engines (Classic / Canvas / Max Fill) =====
// ---- v3.6 engines ---------------------------------------------------------
// Four engines, one name each. Old payloads used two checkboxes instead:
// CANVAS (reuse my artboard as the first sheet) and MAX (tallest-first).
// Those are still honoured as modifiers, not engines: CANVAS still means
// "reuse my artboard as the first sheet" (data.canvas) and MAX on a
// Classic/Nesting payload now routes to the Max Fill engine, which is the
// same idea done properly. The panel in v3.6 sends engine only.
// Free forever: nothing here counts prints, checks a date, or asks for a
// licence — see the file header.
function m1NormalizeEngine(data) {
  /* v3.9.80 (P1 host validation, deep audit C-B14): an unrecognised
     engine used to fall through to "classic" silently — engine "nest"
     ran the Classic ratios. Now it is refused naming the value. A
     missing/empty engine still means Classic (old payloads), and the
     spellings the normaliser already accepted (max-fill, max_fill,
     any case) still work. Every caller is a run path, so a refusal
     here is a refused run, never a half-built one. */
  var raw = (data && data.engine != null) ? String(data.engine) : "";
  if (raw.replace(/^\s+|\s+$/g, "") === "") return "classic";
  var e = raw.toLowerCase().replace(/^\s+|\s+$/g, "");
  if (e === "canvas") return "canvas";
  if (e === "maxfill" || e === "max-fill" || e === "max_fill") return "maxfill";
  if (e === "nesting") return data.max ? "maxfill" : "nesting";
  if (e === "classic") return data.max ? "maxfill" : "classic";
  /* v3.9.95 (Lite E.): "lite" is a real engine — the file-copy engine,
     one file per player — but it never packs, so it never reaches
     m1BuildPieces (which refuses it, below). The old "max" modifier
     does not apply to Lite: a Lite payload with max set still runs
     Lite, it never routes to Max Fill. */
  if (e === "lite") return "lite";
  throw new Error("Unknown engine \"" + data.engine + "\" — use Classic, Nesting, Canvas, Max Fill or Lite E.");
}
// Which ratio table an engine uses for kids sizes: Classic uses the Size
// Ratios table; Nesting, Canvas and Max Fill all rotate pieces, so they use
// the AO Ratios table. Which per-engine pant/trouser checkboxes apply:
// Classic uses the left pair, the other three use the right pair.
function m1EngineUsesRight(data) { return m1NormalizeEngine(data) !== "classic"; }
// Rows in a pack: distinct (sheet, y) positions in the placements.
function m1CountRows(placements) {
  var seen = {}, n = 0;
  for (var i = 0; i < placements.length; i++) {
    var k = placements[i].sheet + "|" + placements[i].y;
    if (!seen[k]) { seen[k] = true; n++; }
  }
  return n;
}
// Waste % for a pack: 100 minus the share of sheet area the pieces cover.
function m1WastePct(packed) {
  var totalArea = 0, sheetArea = 0;
  for (var i = 0; i < packed.sheets.length; i++) { totalArea += packed.sheets[i].area; sheetArea += packed.sheets[i].w * packed.sheets[i].h; }
  return sheetArea ? Math.round((1 - totalArea / sheetArea) * 100) : 0;
}

/* v3.10.29 (W4): per-size piece lists — the original's step (a)
   ("separate all players by body size; in the background make its own
   list per size from the main player data"). m1GroupPiecesBySize splits
   a piece list into one group per player size, ordered LOWEST size to
   HIGHEST by the canonical size order (M1_SIZE_ORDER: XS, S, M, L, XL,
   XXL, ...), so a caller can work one size at a time. Each group is
   { size, rank, idx } — size the canonical size string, rank its
   position in M1_SIZE_ORDER, idx the piece indices (into the pieces
   array passed in) of that size, in roster order. A piece whose player
   has no size in the canonical order (a direct caller with a size the
   table never heard of — a real run throws "Unknown size" in
   m1BuildPieces long before packing) groups under its own spelling and
   sorts AFTER every known size, in first-appearance order, so the
   grouping never drops a piece. A piece with no player at all (never
   built by m1BuildPieces, only by a direct caller) groups under "?".
   roster may be null/undefined — then there is nothing to group by and
   the function returns null, and the caller packs the whole list
   together exactly as before (the old direct-caller behaviour). */
function m1GroupPiecesBySize(pieces, roster) {
  if (!roster) return null;
  var bySize = {}, order = [];
  for (var i = 0; i < pieces.length; i++) {
    var pc = pieces[i];
    var size = "?";
    if (pc && pc.player != null && roster[pc.player] && roster[pc.player].size) size = m1NormSize(roster[pc.player].size);
    var g = bySize[size];
    if (!g) { g = { size: size, rank: M1_SIZE_ORDER.indexOf(size), idx: [] }; bySize[size] = g; order.push(g); }
    g.idx.push(i);
  }
  order.sort(function (a, b) {
    var ra = a.rank, rb = b.rank;
    if (ra < 0 && rb < 0) return 0; // both unknown sizes: keep first-appearance order
    if (ra < 0) return 1; // an unknown size sorts after every known size
    if (rb < 0) return -1;
    return ra - rb; // lowest size first
  });
  return order;
}

// Canvas packing (v3.10.31 W2): bodies in ROWS through the shared row
// core (m1RowLayout), the way the original does it — Front, Back, Front,
// Back... in roster order, each row starting at the left margin — with a
// MIDDLE SLEEVE COLUMN: a vertical strip in the middle of the sheet
// where Half sleeves sit rotated 90°, one per row band (the original's
// part-4 sheet 01 is [FRONT][SLEEVE][BACK] triples, rows 1–4, with a
// black filler bar in the middle column between the sleeve pairs).
// Bodies are NEVER rotated in Canvas rows (fronts/backs only horizontal
// — the plan rule, same as Nesting W1); a body fitting only rotated is
// refused. This replaces the bottom-left free-rectangle packer
// (v3.6–v3.10.30): bodies largest-first by area, then a global
// smallest-first gap-sweep for everything small.
// v3.10.29 (W4): Canvas mixed flow — the pieces are worked ONE SIZE AT
// A TIME, lowest size first (m1GroupPiecesBySize): finish one size's
// bodies (copy/paste/edit/arrange, the plan's steps (b)–(d)), move to
// the next higher size if space is left, else resume in a new sheet and
// continue; sizes SHARE sheets (that is what Canvas is for — Nesting
// strict, the same version, gives each size its own sheets instead).
// The file is renamed by the sizes it includes (m1SheetStem: 01_L_M,
// not 01_CANVAS). The two-phase structure stays: Phase 1 bodies, one
// size at a time; Phase 2 the smaller pieces AFTER all the bodies —
// but the sleeves now go into the middle column first (rotated 90°),
// and only the ones that fit no column cell fall through to the
// gap-sweep (the plan's step (e)).
// The middle column: its width is the tallest HALF sleeve's height
// plus the gap (a rotated sleeve is sleeve-h wide), centred in the
// usable width [marginLeft, W). Full sleeves NEVER enter the column —
// a Full sleeve is double the Half length (m1BuildPieces), so rotated
// it is ~20 in wide, as wide as a body, and cannot sit beside bodies
// in a middle column; Full sleeves fall through to the gap-sweep.
// With no Half sleeves there is no column and the rows span the full
// width, like Nesting. A body wider than both sides of the column on a
// fresh row spans the column instead (the row core flags it colBlocked,
// so no sleeve goes in that row's cell). First sheet, when given, is
// {w,h} for reusing your own artboard as sheet 0 — v3.10.43 (H4-B1,
// section audit): the T263n first-sheet drop, mirroring m1NestingPack
// (see below) — sheet 0 reuses the artboard only when it can hold the
// largest piece; otherwise sheet 0 is a fresh roll sheet, so a
// too-small artboard is a valid run, just not a reuse.
// v3.8.74 (S4-H3): allowRotate is false in design mode — a design must
// never be turned sideways, so the rotated try is skipped entirely and
// a piece that only fits rotated is refused instead of packed rotated
// and drawn straight. Omitted (undefined) means true, so direct callers
// that never pass it keep the old behaviour. marginLeft/marginTop are
// the per-side Top/Left gaps (v3.10.27 W8), passed through by
// m1PackPieces since W2 — the row core starts rows at (Left, Top).
// Omitted (undefined) margins mean 0.
/* v3.10.132 (fourth re-pass P3-9): the fitsAlone refusal named BOTH
   dimensions even when only one blocks — a tall-only piece was refused
   as "wider than the roll and taller than a sheet". The message now
   names only the dimensions that actually block, in the orientations
   the piece may take: wider when the piece exceeds the roll width
   straight (or rotated, when rotation is allowed), taller when it
   exceeds the sheet height straight (or rotated). A piece that blocks
   in both orientations on different dimensions — too tall straight,
   too wide rotated — still gets the combined message, truthfully on
   both halves (T883: 20x225 on 60x220). A piece that never exceeds the
   roll width in any orientation gets the tall-only message (B3:
   20.2x29.5 on 63x10.5). The refusals themselves are unchanged. */
function m1FitsAloneMessage(p, rollW, sheetH, rot) {
  var wider = p.w > rollW || (rot && p.h > rollW);
  var taller = p.h > sheetH || (rot && p.w > sheetH);
  if (wider && taller) return "Piece " + p.label + " is wider than the roll and taller than a " + (sheetH / 72) + " in sheet even alone.";
  if (wider) return "Piece " + p.label + " is wider than the roll even alone.";
  return "Piece " + p.label + " is taller than a " + (sheetH / 72) + " in sheet even alone.";
}
function m1CanvasPack(pieces, rollW, sheetH, gap, firstSheet, allowRotate, roster, marginLeft, marginTop) {
  var rot = (allowRotate !== false);
  var ml = marginLeft || 0, mt = marginTop || 0;
  /* v3.10.34 (W6d): gap is a per-side object {right, bottom} or a
     plain number (legacy: the same gap on both sides). Right is the
     horizontal pitch (body-to-body in a row, the middle-column width,
     gap-sweep candidates); Bottom is the vertical pitch (row-to-row,
     column-cell stacking). */
  var gapR = (gap && typeof gap === "object") ? (gap.right || 0) : (gap || 0);
  var gapB = (gap && typeof gap === "object") ? (gap.bottom || 0) : (gap || 0);
  function rank(p) { if (p.kind === "FRONT" || p.kind === "BACK") return 0; if (p.kind === "SLEEVE") return 1; return 2; }
  /* v3.10.31 (W2): a sleeve is Full when its design slot is "full", or
     its player asked for a Full sleeve, or its label carries " FULL"
     (rectangle mode via m1BuildPieces). Full sleeves never enter the
     middle column — rotated they are ~20 in wide, as wide as a body. */
  function sleeveIsFull(pi) {
    var pc = pieces[pi];
    if (pc.slot === "full") return true;
    var pl = roster ? roster[pc.player] : null;
    if (pl && pl.sleeve === "Full") return true;
    return / FULL$/.test(pc.label || "");
  }
  /* v3.10.29 (W4): one size at a time, lowest first (m1GroupPiecesBySize).
     Without a roster there is nothing to group by — one group holding
     every piece, so the sort and the sheet range are all computed over
     the whole list exactly as before. With no pieces at all, one empty
     group keeps the old one-sheet return shape. */
  var groups = m1GroupPiecesBySize(pieces, roster);
  if (!groups) { groups = [{ size: null, rank: -1, idx: [] }]; for (var n0 = 0; n0 < pieces.length; n0++) groups[0].idx.push(n0); }
  if (!groups.length) groups = [{ size: null, rank: -1, idx: [] }];
  /* v3.10.43 (H4-B1, section audit): the first-sheet drop (T263n),
     mirroring m1NestingPack — sheet 0 reuses the artboard only when it
     can hold the largest piece (rotation-tolerant when rotation is
     allowed); otherwise sheet 0 is a fresh roll sheet, so a too-small
     artboard is a valid run, just not a reuse. Before, sheet 0 ALWAYS
     reused the artboard in Canvas, so a 10x10 artboard refused a whole
     run ("could not be placed on a fresh sheet") and a 20x40 artboard
     refused with the false "wider than the roll" message for a 20.2-in
     body on a 63-in roll. Canvas packs all sizes sharing sheets, so the
     drop is decided once over every piece (Nesting decides it per size
     group, first group only). */
  var maxPieceW = 0, maxPieceH = 0;
  for (var m = 0; m < pieces.length; m++) {
    /* v3.10.137 (sixth re-pass P2-3): bodies never rotate in the row
       core, so the drop must use a body's STRAIGHT width and height --
       a wide-short body on a tall narrow artboard was kept (rotated it
       fits) and then refused as "wider than the roll", when a fresh
       roll sheet holds it. Sleeves and the rest keep the
       rotation-tolerant size, as before. */
    var isBody137 = (pieces[m].kind === "FRONT" || pieces[m].kind === "BACK");
    var pw = (rot && !isBody137) ? Math.min(pieces[m].w, pieces[m].h) : pieces[m].w;
    var ph = (rot && !isBody137) ? Math.max(pieces[m].w, pieces[m].h) : pieces[m].h;
    if (pw > maxPieceW) maxPieceW = pw;
    if (ph > maxPieceH) maxPieceH = ph;
  }
  /* v3.10.119 (re-pass P3-7 — artboard margins): the drop must count the
     Top/Left margins — a body that misses the reused artboard only by
     the margin is a valid run on a fresh roll sheet, not a reuse, so
     the artboard is dropped when it cannot hold the largest piece PLUS
     the margins (H4-B1 precedent: a too-small artboard is a valid run,
     just not a reuse). With zero margins this is the old test exactly,
     and the Phase-1 guards below can then only fire when the piece
     genuinely fits no sheet with margins. */
  var useCanvas = !!(firstSheet && firstSheet.w >= maxPieceW + ml && firstSheet.h >= maxPieceH + mt);
  var canvasActive = useCanvas ? firstSheet : null;
  var sheets = [{ index: 0, canvas: useCanvas, w: useCanvas ? firstSheet.w : rollW, h: useCanvas ? firstSheet.h : sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 }];
  var placements = [];
  /* v3.10.31 (W2): the middle column, sized once for the whole run —
     the tallest HALF sleeve's height plus the gap (a rotated sleeve is
     sleeve-h wide). Full sleeves never enter it, so they do not widen
     it. With no Half sleeves colW stays 0 and there is no column. */
  var colW = 0;
  for (var ci = 0; ci < pieces.length; ci++) {
    if (pieces[ci].kind === "SLEEVE" && !sleeveIsFull(ci) && pieces[ci].h + gapR > colW) colW = pieces[ci].h + gapR;
  }
  function colFor(W) {
    if (!colW || colW >= W - ml) return null;
    return { x: ml + (W - ml - colW) / 2, w: colW };
  }
  function overlaps(x, y, w, h, rects) {
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (x < r.x + r.w + gapR && x + w + gapR > r.x && y < r.y + r.h + gapB && y + h + gapB > r.y) return true;
    }
    return false;
  }
  function fitsAlone(p) {
    var W = rollW, H = sheetH;
    if ((p.w <= W && p.h <= H) || (rot && p.h <= W && p.w <= H)) return true;
    // v3.9.79 (P1 firstSheet fitsAlone, deep audit A7): a piece that fits
    // only the reused-artboard first sheet fits alone too — sheet 0 is
    // that artboard, not a roll sheet. v3.10.43 (H4-B1, section audit):
    // this branch reads canvasActive (null when the T263n drop dropped
    // the artboard), so a piece fitting only a dropped artboard no
    // longer passes fitsAlone and then fails placement — it is refused
    // here, with the true "wider than the roll" message.
    if (canvasActive) return (p.w <= canvasActive.w && p.h <= canvasActive.h) || (rot && p.h <= canvasActive.w && p.w <= canvasActive.h);
    return false;
  }
  function tryPlace(pi, sheetIdx) {
    var p = pieces[pi], W = sheets[sheetIdx].w, H = sheets[sheetIdx].h;
    var rects = [];
    for (var q = 0; q < placements.length; q++) if (placements[q].sheet === sheetIdx) rects.push(placements[q]);
    /* v3.10.68 (H4-B2b, section audit): seed the gap-sweep candidates
       at the Top/Left margins, not the sheet origin — a sleeve landing
       at (0, y) or (x, 0) ignored the margins the row core honours.
       Every other candidate comes from a placed rect's right/bottom
       edge, and every placed rect already sits at x >= ml / y >= mt
       (Phase-1 rows start at ml/mt, Phase-2 column cells at x = colX
       >= ml), so the seed is the only origin point. placeNewSheet
       delegates here, so a fresh sheet starts at (ml, mt) too. */
    var xs = [ml], ys = [mt];
    for (var i = 0; i < rects.length; i++) { xs.push(rects[i].x + rects[i].w + gapR); ys.push(rects[i].y + rects[i].h + gapB); }
    var cands = [];
    for (var a = 0; a < xs.length; a++) for (var b = 0; b < ys.length; b++) cands.push({ x: xs[a], y: ys[b] });
    cands.sort(function (u, v) { return (u.y - v.y) || (u.x - v.x); });
    for (var r = 0; r < (rot ? 2 : 1); r++) {
      var w = r === 0 ? p.w : p.h, h = r === 0 ? p.h : p.w;
      if (w > W || h > H) continue;
      for (var c = 0; c < cands.length; c++) {
        var cx = cands[c].x, cy = cands[c].y;
        if (cx + w > W || cy + h > H) continue;
        if (!overlaps(cx, cy, w, h, rects)) {
          placements.push({ piece: pi, sheet: sheetIdx, x: cx, y: cy, w: w, h: h, rotated: r === 1 });
          var s = sheets[sheetIdx]; s.panels++; s.area += w * h; if (cy + h > s.usedH) s.usedH = cy + h;
          return true;
        }
      }
    }
    return false;
  }
  function placeNewSheet(pi) {
    sheets.push({ index: sheets.length, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
    return tryPlace(pi, sheets.length - 1);
  }
  /* v3.10.31 (W2): Phase 1 — bodies in rows, one size at a time, lowest
     first, SHARING sheets (that is what Canvas is for). Bodies go in
     rows through the shared row core (m1RowLayout) against the CURRENT
     sheet's width, with the middle column reserved; rows are assigned
     top to bottom from the cursor, and a row that does not fit the
     remaining height starts a new sheet and the remaining bodies are
     re-laid against the new sheet's width (the first sheet may be the
     narrower/wider artboard). Unlike Nesting (W1, strict), a size group
     does NOT start a fresh sheet — it continues on the current sheet,
     and only spills to a new sheet when no open sheet fits. Bodies are
     NEVER rotated (the row core lays them unrotated); a body fitting
     only rotated is refused, same as Nesting's T595 rule. */
  var gi, k, placed;
  var sleeveAll = [], otherAll = [];
  var sheetRows = {};
  var curSheet = 0, curW = sheets[0].w, curH = sheets[0].h, cursorY = mt, rowsOnSheet = 0;
  for (gi = 0; gi < groups.length; gi++) {
    var gidx = groups[gi].idx;
    var bodyIdx = [], sleeveIdx = [], otherIdx = [];
    for (var q0 = 0; q0 < gidx.length; q0++) {
      var rk = rank(pieces[gidx[q0]]);
      if (rk === 0) bodyIdx.push(gidx[q0]);
      else if (rk === 1) sleeveIdx.push(gidx[q0]);
      else otherIdx.push(gidx[q0]);
    }
    // Bodies refuse alone exactly as before (same message).
    for (var bi = 0; bi < bodyIdx.length; bi++) {
      if (!fitsAlone(pieces[bodyIdx[bi]])) return { error: m1FitsAloneMessage(pieces[bodyIdx[bi]], rollW, sheetH, rot) };
    }
    var remaining = bodyIdx.slice();
    while (remaining.length) {
      var col = colFor(curW);
      var lay = m1RowLayout(pieces, remaining, curW, gap, ml, mt, col ? col.x : 0, col ? col.w : 0);
      var placedAny = false;
      for (var r = 0; r < lay.rows.length; r++) {
        var row = lay.rows[r];
        if (cursorY + row.h > curH) {
          // A row that fits no fresh sheet either — it is taller than a
          // sheet — refuses with the old packer's cannot-place message,
          // never placed overflowing the sheet (W1 T597, same rule).
          // On a sheet with rows already placed this just means a new
          // sheet: break and re-lay there.
          if (rowsOnSheet === 0) {
            /* v3.10.128 (third re-pass P3-7): the refusal was right
               but the message named no cause — a Top-margin miss and
               a fits-only-rotated body read exactly like a genuinely
               too-tall piece. The cause is distinguishable here:
               cursorY == mt with row.h <= curH means the Top margin
               alone broke it (the row fits the sheet, the margin
               pushes it over); a piece that fits alone only rotated
               is named the way the Classic strip path names it. The
               genuinely-too-tall case keeps the old message. */
            var first128 = pieces[row.items[0].pi];
            if (cursorY === mt && row.h <= curH) return { error: "Piece " + first128.label + " does not fit a " + (Math.round(curH / 72 * 10) / 10) + " in sheet with a " + (mt / 72).toFixed(1).replace(/\.0$/, "") + "-in top margin even alone." };
            if (rot && first128.h <= curW && first128.w <= curH && (first128.w > curW || first128.h > curH)) return { error: "Piece " + first128.label + " is taller than a " + (Math.round(curH / 72 * 10) / 10) + " in sheet even alone (rotated)." };
            return { error: "Piece " + first128.label + " could not be placed on a fresh sheet." };
          }
          break;
        }
        // Single-body width guard: a body wider than the sheet minus
        // the left margin fits no sheet of this width (fitsAlone only
        // checks the un-margined sheet) — refuse it, same message.
        // v3.10.123 (re-pass2 P3-4): the refusal is right but the message
        // was wrong when the margin is the cause — a body that fits the
        // roll alone (23.2 in on a 24-in roll) is NOT wider than the
        // roll; the left margin pushes it over (m1RowLayout starts the
        // row at ml, so x + w > curW with w <= curW means ml is the
        // cause — a body at the column offset only gets there when it
        // misses at ml too). Only a body wider than the roll alone keeps
        // the old message; a margin-caused refusal names the roll and
        // the left margin instead (the strip packer names the margin the
        // same way).
        if (row.items.length === 1 && row.items[0].x + row.items[0].w > curW) {
          /* v3.10.135 (fifth re-pass P3-3): the single-body width guard
             claimed "wider than the roll and taller than a sheet" for
             any body wider than the sheet — but a 20-in-tall body on a
             220-in sheet is not taller than the sheet. The refusal now
             routes through m1FitsAloneMessage (the v132 union rule),
             which names only the dimension that actually blocks. */
          if (row.items[0].w > curW) {
            return { error: m1FitsAloneMessage(pieces[row.items[0].pi], curW, sheetH, rot) };
          }
          return { error: "Piece " + pieces[row.items[0].pi].label + " does not fit a " + (Math.round(curW / 72 * 10) / 10) + "-in roll with a " + (ml / 72).toFixed(1).replace(/\.0$/, "") + "-in left margin even alone." };
        }
        for (var it = 0; it < row.items.length; it++) {
          var item = row.items[it];
          placements.push({ piece: item.pi, sheet: curSheet, x: item.x, y: cursorY, w: item.w, h: item.h, rotated: false });
          var s = sheets[curSheet]; s.panels++; s.area += item.w * item.h; if (cursorY + item.h > s.usedH) s.usedH = cursorY + item.h;
        }
        (sheetRows[curSheet] = sheetRows[curSheet] || []).push({ y: cursorY, h: row.h, endX: row.endX, colX: col ? col.x : 0, colW: col ? col.w : 0, colBlocked: !!row.colBlocked });
        cursorY += row.h + gapB;
        rowsOnSheet++;
        remaining = remaining.slice(row.items.length);
        placedAny = true;
      }
      if (!placedAny) {
        // The next row fits no remaining height on this sheet — new
        // sheet, same group (sizes share sheets in Canvas, W4).
        sheets.push({ index: sheets.length, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
        curSheet = sheets.length - 1; curW = rollW; curH = sheetH; cursorY = mt; rowsOnSheet = 0;
      }
    }
    // Collect this group's small pieces for the two later phases — the
    // sleeves go in AFTER all the bodies (W4 two-phase), not size by
    // size in front of the next size's bodies.
    for (var s0 = 0; s0 < sleeveIdx.length; s0++) {
      if (sleeveIsFull(sleeveIdx[s0])) otherAll.push(sleeveIdx[s0]);
      else sleeveAll.push(sleeveIdx[s0]);
    }
    for (var o0 = 0; o0 < otherIdx.length; o0++) otherAll.push(otherIdx[o0]);
  }
  /* v3.10.31 (W2): Phase 2 — the middle column. The Half sleeves,
     smallest-first, into the column cells (one cell per body row: the
     row's middle-column rectangle), rotated 90° when rotation is
     allowed — a rotated sleeve is sleeve-h wide, so it fits the column
     by construction, and sleeve-w tall, so it fits the row when the row
     is taller than the sleeve is wide. Sleeves stack in a cell while
     they fit (cursorY), one under another; a sleeve that fits no cell
     falls through to the gap-sweep. In design mode rotation is off, so
     a sleeve goes in the column only when it fits straight. */
  var colSleeves = sleeveAll.slice();
  colSleeves.sort(function (a, b) { return (pieces[a].w * pieces[a].h) - (pieces[b].w * pieces[b].h); });
  var cells = [];
  for (var s3 = 0; s3 < sheets.length; s3++) {
    var srows = sheetRows[s3] || [];
    for (var r3 = 0; r3 < srows.length; r3++) {
      var rw3 = srows[r3];
      if (rw3.colW > 0 && !rw3.colBlocked) cells.push({ sheet: s3, x: rw3.colX, y: rw3.y, w: rw3.colW, h: rw3.h, cursorY: rw3.y });
    }
  }
  var placedSleeve = {};
  for (var si = 0; si < colSleeves.length; si++) {
    var spi = colSleeves[si], sp = pieces[spi];
    for (var st = 0; st < cells.length; st++) {
      var cell = cells[st];
      if (rot && sp.h <= cell.w && cell.cursorY + sp.w <= cell.y + cell.h) {
        placements.push({ piece: spi, sheet: cell.sheet, x: cell.x, y: cell.cursorY, w: sp.h, h: sp.w, rotated: true });
        var ss = sheets[cell.sheet]; ss.panels++; ss.area += sp.w * sp.h; if (cell.cursorY + sp.w > ss.usedH) ss.usedH = cell.cursorY + sp.w;
        cell.cursorY += sp.w + gapB;
        placedSleeve[spi] = true;
        break;
      }
      if (!rot && sp.w <= cell.w && cell.cursorY + sp.h <= cell.y + cell.h) {
        placements.push({ piece: spi, sheet: cell.sheet, x: cell.x, y: cell.cursorY, w: sp.w, h: sp.h, rotated: false });
        var ss2 = sheets[cell.sheet]; ss2.panels++; ss2.area += sp.w * sp.h; if (cell.cursorY + sp.h > ss2.usedH) ss2.usedH = cell.cursorY + sp.h;
        cell.cursorY += sp.h + gapB;
        placedSleeve[spi] = true;
        break;
      }
    }
  }
  /* v3.10.31 (W2): Phase 3 — gap-sweep fallback: accessories, Full
     sleeves, plus any Half sleeve that fit no column cell,
     smallest-first into the gaps the bodies left — all sheets first,
     a new sheet only if no gap fits. (The old packer's whole sweep,
     kept so nothing is ever dropped.) */
  var rest = otherAll.slice();
  for (var ui = 0; ui < colSleeves.length; ui++) if (!placedSleeve[colSleeves[ui]]) rest.push(colSleeves[ui]);
  rest.sort(function (a, b) { return (pieces[a].w * pieces[a].h) - (pieces[b].w * pieces[b].h); });
  for (k = 0; k < rest.length; k++) {
    if (!fitsAlone(pieces[rest[k]])) return { error: m1FitsAloneMessage(pieces[rest[k]], rollW, sheetH, rot) };
    placed = false;
    for (var s2 = 0; s2 < sheets.length; s2++) { if (tryPlace(rest[k], s2)) { placed = true; break; } }
    if (!placed && !placeNewSheet(rest[k])) {
      /* v3.10.131 (fourth re-pass P3-4): the refusal was right but the
         message named no cause — fitsAlone ignores margins while
         tryPlace enforces them, so a piece that fits the sheet bare but
         misses by a margin fell through to the generic fresh-sheet
         message. At this return fitsAlone passed, so the piece fits
         bare in at least one orientation and a margin blocks every
         bare-fitting one; name the blocking margin the way the v128
         row-core fix does (straight blocker first). The
         genuinely-unplaceable case keeps the generic message. */
      var pc131 = pieces[rest[k]];
      var top131c = false, left131c = false;
      if (pc131.w <= rollW && pc131.h <= sheetH) {
        if (mt + pc131.h > sheetH) top131c = true;
        else if (ml + pc131.w > rollW) left131c = true;
      }
      if (!top131c && !left131c && rot && pc131.h <= rollW && pc131.w <= sheetH) {
        if (mt + pc131.w > sheetH) top131c = true;
        else if (ml + pc131.h > rollW) left131c = true;
      }
      if (top131c) return { error: "Piece " + pc131.label + " does not fit a " + (Math.round(sheetH / 72 * 10) / 10) + " in sheet with a " + (mt / 72).toFixed(1).replace(/\.0$/, "") + "-in top margin even alone." };
      if (left131c) return { error: "Piece " + pc131.label + " does not fit a " + (Math.round(rollW / 72 * 10) / 10) + "-in roll with a " + (ml / 72).toFixed(1).replace(/\.0$/, "") + "-in left margin even alone." };
      return { error: "Piece " + pc131.label + " could not be placed on a fresh sheet." };
    }
  }
  var fabric = 0;
  for (var f = 0; f < sheets.length; f++) fabric += sheets[f].usedH;
  return { sheets: sheets, placements: placements, totalPanels: pieces.length, fabricInPt: fabric, error: null };
}

/* v3.10.30 (W1): the shared row core — fronts/backs in horizontal rows
   + the row-end leftover of each row. W2 (Canvas middle column) and W3
   (Classic sleeves on body sheets) build on this instead of a third
   row implementation. Pure geometry: given an ordered list of body
   piece indices (roster order — Front, Back, Front, Back...), a sheet
   width W and the packing gap, it lays the bodies left to right, top
   to bottom, unrotated (fronts/backs are only horizontal in Nesting):
   the first body starts at (marginLeft, marginTop); the next body goes
   beside the previous one when it fits, else at the left of the next
   row. A body that fits no row on its own is still laid (the caller
   refuses it — see m1NestingPack's single-body width guard). Returns
   { rows, usedH }: rows[i] = { y, h, endX, leftover, items } where
   items are { pi, x, y, w, h } in layout order, endX is the x where
   the next body would go (last right edge + gap), leftover is the
   row-end rectangle { x: endX, y, w: W - endX, h } (w <= 0 means the
   row is full — no sleeve fits there), and usedH is the bottom of
   the last row, no trailing gap. marginLeft/marginTop are the
   per-side Top/Left gaps (v3.10.27 W8): the left edge is x = marginLeft
   and the top edge y = marginTop — before W1 both were always 0.
   Omitted (undefined) margins mean 0.
   v3.10.34 (W6d): gap is a per-side object {right, bottom} or a plain
   number (legacy callers — Classic strip passes 0, tests pass a
   number — mean the same gap on both sides). Right is the horizontal
   pitch between bodies in a row (and the trailing gap in endX);
   Bottom is the vertical pitch between rows. A caller that passes
   only one side gets 0 on the other — the packers always pass both.
   v3.10.31 (W2): optional reserved column (colX, colW) — a vertical
   strip bodies must not cross (Canvas's middle sleeve column). A body
   that would start inside or cross the column jumps past it (to
   colX + colW); on a FRESH row, a body that fits the full row width
   but neither side alone spans the column instead (x = marginLeft)
   and the row is flagged colBlocked, so the caller puts no sleeve in
   that row's column cell. A column outside [marginLeft, W] (too wide
   for the sheet, or none passed) is ignored — the rows are plain.
   Rows carry colBlocked (false when there is no column). The row-end
   leftover is unchanged (Canvas ignores it — its sleeves use the
   column, not the leftover). */
function m1RowLayout(pieces, bodyIdx, W, gap, marginLeft, marginTop, colX, colW) {
  var ml = marginLeft || 0, mt = marginTop || 0;
  /* v3.10.34 (W6d): per-side gap — an object {right, bottom} or a
     plain number (legacy: the same gap on both sides). */
  var gapR = (gap && typeof gap === "object") ? (gap.right || 0) : (gap || 0);
  var gapB = (gap && typeof gap === "object") ? (gap.bottom || 0) : (gap || 0);
  var cx = colX || 0, cw = colW || 0;
  if (!cw || cx < ml || cx + cw > W) { cx = 0; cw = 0; }
  var rows = [], y = mt, cur = null;
  function newRow() { cur = { y: y, h: 0, endX: ml, leftover: null, items: [], colBlocked: false }; rows.push(cur); }
  function bodyX(p) {
    // Where the next body goes in the current row: past the column when
    // it would cross it; spanning the column (at ml) only on a fresh row
    // when the body fits the full row width but neither side alone.
    var x = cur.items.length ? cur.endX : ml;
    if (cw && x < cx + cw && x + p.w > cx) {
      if (!cur.items.length && ml + p.w <= W) { cur.colBlocked = true; return ml; }
      return cx + cw;
    }
    return x;
  }
  newRow();
  for (var i = 0; i < bodyIdx.length; i++) {
    var pi = bodyIdx[i], p = pieces[pi];
    var x = bodyX(p);
    if (cur.items.length && x + p.w > W) { y = cur.y + cur.h + gapB; newRow(); x = bodyX(p); }
    cur.items.push({ pi: pi, x: x, y: cur.y, w: p.w, h: p.h });
    cur.endX = x + p.w + gapR;
    if (p.h > cur.h) cur.h = p.h;
  }
  if (!cur.items.length) rows.pop();
  for (var r = 0; r < rows.length; r++) {
    var rw = rows[r];
    rw.leftover = { x: rw.endX, y: rw.y, w: W - rw.endX, h: rw.h };
  }
  var usedH = rows.length ? rows[rows.length - 1].y + rows[rows.length - 1].h : mt;
  return { rows: rows, usedH: usedH };
}

// Nesting packing (v3.10.30 W1): bodies in ROWS through the shared row
// core (m1RowLayout), the way the original does it — Front, Back, Front,
// Back... in roster order, each row starting at the left margin; a body
// that fits no row on its own sheet starts a new sheet. Row-end
// leftovers that fit a sleeve but not a body take sleeves stacked one
// under another (a sleeve is shorter than a body — row placement would
// waste the space under it); accessories and unplaced sleeves fall
// through to the gap-sweep, so nothing is ever dropped. Bodies are
// NEVER rotated in Nesting (fronts/backs only horizontal — the plan
// rule); a body fitting only rotated is refused. This replaces the
// bottom-left free-rectangle packer (v3.9.17–v3.10.29): v3.9.16 and
// earlier packed Nesting in roster-order rows too, but with the sleeves
// IN the body rows, so a 31-in body row left ~20 in of dead space above
// the 11-in sleeves sharing the row — on the 16-player Category-D roster
// (M 6, L 5, XL 4, XXL 1, all Half, 63.3-in roll) that cost 18.32 yd
// against the original's ~13.27 yd; the bottom-left packer measured
// 14.60 yd on 4 sheets (v3.10.29, per-size strict — was 13.22 yd on 3
// sheets before W4); the row packer measures 14.26 yd on 4 sheets.
// Classic keeps
// the Shelf packer (its 90° strip model is a separate, bigger change).
// Two Nesting behaviours the Canvas packer does NOT have, kept from the
// shelf packer:
//   - the first-sheet drop (T263n): sheet 0 reuses the artboard only
//     when it can hold the largest piece (rotation-tolerant); otherwise
//     sheet 0 is a fresh roll sheet, so a too-small artboard is a valid
//     run, just not a reuse.
//   - allowRotate false in design mode (v3.8.74): a design is never
//     turned sideways, so the rotated try is skipped entirely.
// Omitted (undefined) allowRotate means true, so direct callers that
// never pass it keep the old behaviour.
// v3.10.29 (W4): per-size lists, STRICT — one canvas per size. The
// roster's sizes are worked lowest first (m1GroupPiecesBySize) and each
// size packs onto its OWN sheet sequence: a size's pieces never share a
// sheet with another size's pieces (that sharing is what Canvas is for).
// The first-sheet drop (T263n) is decided per size group, but only the
// FIRST group's sheet 0 may reuse the artboard — later groups start on
// fresh roll sheets. The median split is GONE (v3.10.30 W1): the group
// splits by rank — bodies for the rows, sleeves for the stack, the rest
// for the gap-sweep — so a big sleeve can never be mistaken for a body.
function m1NestingPack(pieces, rollW, sheetH, gap, firstSheet, allowRotate, roster, marginLeft, marginTop) {
  var rot = (allowRotate !== false);
  var ml = marginLeft || 0, mt = marginTop || 0;
  /* v3.10.34 (W6d): gap is a per-side object {right, bottom} or a
     plain number (legacy: the same gap on both sides). Right is the
     horizontal pitch (body-to-body in a row, gap-sweep candidates);
     Bottom is the vertical pitch (row-to-row, sleeve-stack steps). */
  var gapR = (gap && typeof gap === "object") ? (gap.right || 0) : (gap || 0);
  var gapB = (gap && typeof gap === "object") ? (gap.bottom || 0) : (gap || 0);
  /* v3.10.29 (W4): the size groups — one group per player size, lowest
     first. Without a roster there is nothing to group by: one group
     holding every piece, the old behaviour exactly. With no pieces at
     all, one empty group keeps the old one-sheet return shape. */
  var groups = m1GroupPiecesBySize(pieces, roster);
  if (!groups) { groups = [{ size: null, rank: -1, idx: [] }]; for (var n0 = 0; n0 < pieces.length; n0++) groups[0].idx.push(n0); }
  if (!groups.length) groups = [{ size: null, rank: -1, idx: [] }];
  var sheets = [];
  var placements = [];
  /* v3.10.29 (W4): the artboard belongs to the FIRST size group only.
     Later groups pack on roll sheets, so their fitsAlone must not
     count the artboard (firstSheetActive is null past group 0). */
  var firstSheetActive = firstSheet;
  function rank(p) { if (p.kind === "FRONT" || p.kind === "BACK") return 0; if (p.kind === "SLEEVE") return 1; return 2; }
  function overlaps(x, y, w, h, rects) {
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (x < r.x + r.w + gapR && x + w + gapR > r.x && y < r.y + r.h + gapB && y + h + gapB > r.y) return true;
    }
    return false;
  }
  function fitsAlone(p) {
    var W = rollW, H = sheetH;
    if ((p.w <= W && p.h <= H) || (rot && p.h <= W && p.w <= H)) return true;
    // v3.9.79 (P1 firstSheet fitsAlone, deep audit A7): a piece that fits
    // only the reused-artboard first sheet fits alone too — sheet 0 is
    // that artboard, not a roll sheet. v3.10.29 (W4): only the FIRST size
    // group may reuse the artboard, so this branch reads
    // firstSheetActive (null past group 0), not firstSheet.
    if (firstSheetActive) return (p.w <= firstSheetActive.w && p.h <= firstSheetActive.h) || (rot && p.h <= firstSheetActive.w && p.w <= firstSheetActive.h);
    return false;
  }
  function tryPlace(pi, sheetIdx) {
    var p = pieces[pi], W = sheets[sheetIdx].w, H = sheets[sheetIdx].h;
    var rects = [];
    for (var q = 0; q < placements.length; q++) if (placements[q].sheet === sheetIdx) rects.push(placements[q]);
    /* v3.10.68 (H4-B2a, section audit): seed the gap-sweep candidates
       at the Top/Left margins, not the sheet origin — a sleeve landing
       at (0, y) or (x, 0) ignored the margins the row core honours.
       Every other candidate comes from a placed rect's right/bottom
       edge, and every placed rect already sits at x >= ml / y >= mt
       (Phase-1 rows start at ml/mt), so the seed is the only origin
       point. placeNewSheet delegates here, so a fresh sheet starts at
       (ml, mt) too. */
    var xs = [ml], ys = [mt];
    for (var i = 0; i < rects.length; i++) { xs.push(rects[i].x + rects[i].w + gapR); ys.push(rects[i].y + rects[i].h + gapB); }
    var cands = [];
    for (var a = 0; a < xs.length; a++) for (var b = 0; b < ys.length; b++) cands.push({ x: xs[a], y: ys[b] });
    cands.sort(function (u, v) { return (u.y - v.y) || (u.x - v.x); });
    for (var r = 0; r < (rot ? 2 : 1); r++) {
      var w = r === 0 ? p.w : p.h, h = r === 0 ? p.h : p.w;
      if (w > W || h > H) continue;
      for (var c = 0; c < cands.length; c++) {
        var cx = cands[c].x, cy = cands[c].y;
        if (cx + w > W || cy + h > H) continue;
        if (!overlaps(cx, cy, w, h, rects)) {
          placements.push({ piece: pi, sheet: sheetIdx, x: cx, y: cy, w: w, h: h, rotated: r === 1 });
          var s = sheets[sheetIdx]; s.panels++; s.area += w * h; if (cy + h > s.usedH) s.usedH = cy + h;
          return true;
        }
      }
    }
    return false;
  }
  function placeNewSheet(pi) {
    sheets.push({ index: sheets.length, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
    return tryPlace(pi, sheets.length - 1);
  }
  /* v3.10.30 (W1): the size loop — rows, not the bottom-left sweep.
     Each size packs onto its OWN sheet sequence (W4 strict). Bodies go
     in rows through the shared row core (m1RowLayout): Front, Back,
     Front, Back... in roster order, unrotated, left to right, top to
     bottom — the plan's steps (b)–(d). A row that does not fit the
     remaining height starts a new sheet, and the remaining bodies are
     re-laid against the new sheet's width (the first sheet may be the
     narrower/wider artboard). Then the sleeves stack in the row-end
     leftovers (post-fill pass, smallest-first, one under another), and
     whatever is left — accessories, plus any sleeve that fit no
     leftover — falls through to the old gap-sweep, so nothing is ever
     dropped. The median split is gone: rank decides (bodies / sleeves /
     accessories), so a big sleeve can never be mistaken for a body. */
  var gi, k, placed;
  for (gi = 0; gi < groups.length; gi++) {
    var gidx = groups[gi].idx;
    firstSheetActive = (gi === 0) ? firstSheet : null;
    // First-sheet drop (T263n) for THIS group's first sheet: the
    // group's largest piece, rotation-tolerant when rotation is
    // allowed, decides whether the artboard is reused — only the first
    // group may reuse it at all.
    var maxPieceW = 0, maxPieceH = 0;
    for (var m = 0; m < gidx.length; m++) {
      /* v3.10.137 (sixth re-pass P2-3): bodies never rotate in the row
         core, so the drop must use a body's STRAIGHT width and height --
         a wide-short body on a tall narrow artboard was kept (rotated it
         fits) and then refused as "wider than the roll", when a fresh
         roll sheet holds it. Sleeves and the rest keep the
         rotation-tolerant size, as before. */
      var isBody137 = (pieces[gidx[m]].kind === "FRONT" || pieces[gidx[m]].kind === "BACK");
      var pw = (rot && !isBody137) ? Math.min(pieces[gidx[m]].w, pieces[gidx[m]].h) : pieces[gidx[m]].w;
      var ph = (rot && !isBody137) ? Math.max(pieces[gidx[m]].w, pieces[gidx[m]].h) : pieces[gidx[m]].h;
      if (pw > maxPieceW) maxPieceW = pw;
      if (ph > maxPieceH) maxPieceH = ph;
    }
    /* v3.10.119 (re-pass P3-7 — artboard margins): same margin gate as
       Canvas above — the first group's artboard is dropped when it
       cannot hold the group's largest piece PLUS the Top/Left margins,
       so the Phase-1 guards below can only fire when the piece
       genuinely fits no sheet with margins. */
    var useCanvas = (gi === 0) && !!(firstSheet && firstSheet.w >= maxPieceW + ml && firstSheet.h >= maxPieceH + mt);
    /* v3.10.111 (DC-P3-18, deep check): the drop above decides whether sheet 0 reuses the artboard, but the alone check still read the artboard even when it was dropped — a piece fitting only the dropped artboard passed the alone check and failed later with a fresh-sheet message. Gate the artboard on the drop, like Canvas does: when the artboard is dropped it is no longer a sheet at all, so the piece is refused with the true wider-than-roll message. */
    firstSheetActive = useCanvas ? firstSheet : null;
    var groupFirstSheet = sheets.length;
    sheets.push({ index: sheets.length, canvas: useCanvas, w: useCanvas ? firstSheet.w : rollW, h: useCanvas ? firstSheet.h : sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
    // Split the group by rank, in roster order: bodies (FRONT/BACK)
    // for the rows, sleeves (SLEEVE) for the stack, the rest
    // (PANT/TROUSER/SHORT_PANT) for the gap-sweep.
    var bodyIdx = [], sleeveIdx = [], otherIdx = [];
    for (var q0 = 0; q0 < gidx.length; q0++) {
      var rk = rank(pieces[gidx[q0]]);
      if (rk === 0) bodyIdx.push(gidx[q0]);
      else if (rk === 1) sleeveIdx.push(gidx[q0]);
      else otherIdx.push(gidx[q0]);
    }
    // Bodies refuse alone exactly as before (same message).
    for (var bi = 0; bi < bodyIdx.length; bi++) {
      if (!fitsAlone(pieces[bodyIdx[bi]])) return { error: m1FitsAloneMessage(pieces[bodyIdx[bi]], rollW, sheetH, rot) };
    }
    // Phase 1 — bodies in rows (the shared row core). Rows are laid
    // out against the CURRENT sheet's width and assigned top to
    // bottom; sheetRows[sheetIdx] records each sheet's rows for the
    // sleeve stack below.
    var sheetRows = {};
    var remaining = bodyIdx.slice();
    var curSheet = groupFirstSheet, curW = sheets[curSheet].w, curH = sheets[curSheet].h, cursorY = mt;
    var rowsOnSheet = 0;
    while (remaining.length) {
      var lay = m1RowLayout(pieces, remaining, curW, gap, ml, mt);
      var placedAny = false;
      for (var r = 0; r < lay.rows.length; r++) {
        var row = lay.rows[r];
        if (cursorY + row.h > curH) {
          // v3.10.30 (W1): a row that fits no fresh sheet either — it
          // is taller than a sheet (a body that fits the reused
          // artboard but not a fresh roll sheet, e.g. an 80 in body on
          // 60 in sheets) — refuses with the old packer's
          // cannot-place message, never placed overflowing the sheet
          // (T597). On a sheet with rows already placed this just
          // means a new sheet: break and re-lay there.
          if (rowsOnSheet === 0) {
            /* v3.10.128 (third re-pass P3-7): the refusal was right
               but the message named no cause — a Top-margin miss and
               a fits-only-rotated body read exactly like a genuinely
               too-tall piece. The cause is distinguishable here:
               cursorY == mt with row.h <= curH means the Top margin
               alone broke it (the row fits the sheet, the margin
               pushes it over); a piece that fits alone only rotated
               is named the way the Classic strip path names it. The
               genuinely-too-tall case keeps the old message. */
            var first128 = pieces[row.items[0].pi];
            if (cursorY === mt && row.h <= curH) return { error: "Piece " + first128.label + " does not fit a " + (Math.round(curH / 72 * 10) / 10) + " in sheet with a " + (mt / 72).toFixed(1).replace(/\.0$/, "") + "-in top margin even alone." };
            if (rot && first128.h <= curW && first128.w <= curH && (first128.w > curW || first128.h > curH)) return { error: "Piece " + first128.label + " is taller than a " + (Math.round(curH / 72 * 10) / 10) + " in sheet even alone (rotated)." };
            return { error: "Piece " + first128.label + " could not be placed on a fresh sheet." };
          }
          break;
        }
        // Single-body width guard: a body wider than the sheet minus
        // the left margin fits no sheet of this width (fitsAlone only
        // checks the un-margined sheet) — refuse it, same message.
        // v3.10.123 (re-pass2 P3-4): the refusal is right but the message
        // was wrong when the margin is the cause — a body that fits the
        // roll alone (23.2 in on a 24-in roll) is NOT wider than the
        // roll; the left margin pushes it over (m1RowLayout starts the
        // row at ml, so x + w > curW with w <= curW means ml is the
        // cause — a body at the column offset only gets there when it
        // misses at ml too). Only a body wider than the roll alone keeps
        // the old message; a margin-caused refusal names the roll and
        // the left margin instead (the strip packer names the margin the
        // same way).
        if (row.items.length === 1 && row.items[0].x + row.items[0].w > curW) {
          /* v3.10.135 (fifth re-pass P3-3): the single-body width guard
             claimed "wider than the roll and taller than a sheet" for
             any body wider than the sheet — but a 20-in-tall body on a
             220-in sheet is not taller than the sheet. The refusal now
             routes through m1FitsAloneMessage (the v132 union rule),
             which names only the dimension that actually blocks. */
          if (row.items[0].w > curW) {
            return { error: m1FitsAloneMessage(pieces[row.items[0].pi], curW, sheetH, rot) };
          }
          return { error: "Piece " + pieces[row.items[0].pi].label + " does not fit a " + (Math.round(curW / 72 * 10) / 10) + "-in roll with a " + (ml / 72).toFixed(1).replace(/\.0$/, "") + "-in left margin even alone." };
        }
        for (var it = 0; it < row.items.length; it++) {
          var item = row.items[it];
          placements.push({ piece: item.pi, sheet: curSheet, x: item.x, y: cursorY, w: item.w, h: item.h, rotated: false });
          var s = sheets[curSheet]; s.panels++; s.area += item.w * item.h; if (cursorY + item.h > s.usedH) s.usedH = cursorY + item.h;
        }
        (sheetRows[curSheet] = sheetRows[curSheet] || []).push({ y: cursorY, h: row.h, endX: row.endX });
        cursorY += row.h + gapB;
        rowsOnSheet++;
        remaining = remaining.slice(row.items.length);
        placedAny = true;
      }
      if (!placedAny) {
        // The next row fits no remaining height on this sheet — new
        // sheet, same group (a size never shares sheets, W4).
        sheets.push({ index: sheets.length, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
        curSheet = sheets.length - 1; curW = rollW; curH = sheetH; cursorY = mt; rowsOnSheet = 0;
      }
    }
    // Phase 2 — the sleeve stack (post-fill pass): the group's sleeves,
    // smallest-first, into the row-end leftovers, one under another.
    // A sleeve goes in a leftover when it fits the leftover width and
    // the stack height left in that row (straight first, rotated when
    // rotation is allowed and the straight shape does not fit). A
    // sleeve that fits no leftover falls through to the gap-sweep.
    var sleeves = sleeveIdx.slice();
    sleeves.sort(function (a, b) { return (pieces[a].w * pieces[a].h) - (pieces[b].w * pieces[b].h); });
    var stackSpots = [];
    for (var s3 = groupFirstSheet; s3 < sheets.length; s3++) {
      var srows = sheetRows[s3] || [];
      for (var r3 = 0; r3 < srows.length; r3++) {
        var rw3 = srows[r3], lw3 = sheets[s3].w - rw3.endX;
        if (lw3 > 0) stackSpots.push({ sheet: s3, x: rw3.endX, y: rw3.y, w: lw3, h: rw3.h, cursorY: rw3.y });
      }
    }
    var placedSleeve = {};
    for (var si = 0; si < sleeves.length; si++) {
      var spi = sleeves[si], sp = pieces[spi];
      for (var st = 0; st < stackSpots.length; st++) {
        var spot = stackSpots[st];
        if (sp.w <= spot.w && spot.cursorY + sp.h <= spot.y + spot.h) {
          placements.push({ piece: spi, sheet: spot.sheet, x: spot.x, y: spot.cursorY, w: sp.w, h: sp.h, rotated: false });
          var ss = sheets[spot.sheet]; ss.panels++; ss.area += sp.w * sp.h; if (spot.cursorY + sp.h > ss.usedH) ss.usedH = spot.cursorY + sp.h;
          spot.cursorY += sp.h + gapB;
          placedSleeve[spi] = true;
          break;
        }
        if (rot && sp.h <= spot.w && spot.cursorY + sp.w <= spot.y + spot.h) {
          placements.push({ piece: spi, sheet: spot.sheet, x: spot.x, y: spot.cursorY, w: sp.h, h: sp.w, rotated: true });
          var ss2 = sheets[spot.sheet]; ss2.panels++; ss2.area += sp.w * sp.h; if (spot.cursorY + sp.w > ss2.usedH) ss2.usedH = spot.cursorY + sp.w;
          spot.cursorY += sp.w + gapB;
          placedSleeve[spi] = true;
          break;
        }
      }
    }
    // Phase 3 — gap-sweep fallback: accessories, plus any sleeve that
    // fit no leftover, smallest-first into the gaps the bodies left —
    // the group's sheets first, a new sheet only if no gap fits.
    // (The old packer's whole sweep, kept so nothing is ever dropped.)
    var rest = otherIdx.slice();
    for (var ui = 0; ui < sleeves.length; ui++) if (!placedSleeve[sleeves[ui]]) rest.push(sleeves[ui]);
    rest.sort(function (a, b) { return (pieces[a].w * pieces[a].h) - (pieces[b].w * pieces[b].h); });
    for (k = 0; k < rest.length; k++) {
      if (!fitsAlone(pieces[rest[k]])) return { error: m1FitsAloneMessage(pieces[rest[k]], rollW, sheetH, rot) };
      placed = false;
      for (var s2 = groupFirstSheet; s2 < sheets.length; s2++) { if (tryPlace(rest[k], s2)) { placed = true; break; } }
      if (!placed && !placeNewSheet(rest[k])) {
        /* v3.10.131 (fourth re-pass P3-4): the refusal was right but the
           message named no cause — fitsAlone ignores margins while
           tryPlace enforces them, so a piece that fits the sheet bare but
           misses by a margin fell through to the generic fresh-sheet
           message. At this return fitsAlone passed, so the piece fits
           bare in at least one orientation and a margin blocks every
           bare-fitting one; name the blocking margin the way the v128
           row-core fix does (straight blocker first). The
           genuinely-unplaceable case keeps the generic message. */
        var pn131 = pieces[rest[k]];
        var top131n = false, left131n = false;
        if (pn131.w <= rollW && pn131.h <= sheetH) {
          if (mt + pn131.h > sheetH) top131n = true;
          else if (ml + pn131.w > rollW) left131n = true;
        }
        if (!top131n && !left131n && rot && pn131.h <= rollW && pn131.w <= sheetH) {
          if (mt + pn131.w > sheetH) top131n = true;
          else if (ml + pn131.h > rollW) left131n = true;
        }
        if (top131n) return { error: "Piece " + pn131.label + " does not fit a " + (Math.round(sheetH / 72 * 10) / 10) + " in sheet with a " + (mt / 72).toFixed(1).replace(/\.0$/, "") + "-in top margin even alone." };
        if (left131n) return { error: "Piece " + pn131.label + " does not fit a " + (Math.round(rollW / 72 * 10) / 10) + "-in roll with a " + (ml / 72).toFixed(1).replace(/\.0$/, "") + "-in left margin even alone." };
        return { error: "Piece " + pn131.label + " could not be placed on a fresh sheet." };
      }
    }
  }
  var fabric = 0;
  for (var f = 0; f < sheets.length; f++) fabric += sheets[f].usedH;
  return { sheets: sheets, placements: placements, totalPanels: pieces.length, fabricInPt: fabric, error: null };
}

// Max Fill packing (v3.6): aggressive, three passes.
// Pass 1 — first-fit decreasing height: tallest pieces first into shelf
// rows with a tight 0.25 in gap; a sleeve rotates to tuck tight against the
// body beside it when the straight shape does not fit the row.
// Pass 2 — gap-sweep: smallest pieces first, each one is tried in every
// earlier row's leftover width (same sheet or an earlier sheet); a piece
// that fits moves out of its late row, closing half-empty rows.
// Pass 3 — sheets left empty by pass 2 are dropped and the rest renumbered.
// v3.8.74 (S4-H3): allowRotate is false in design mode, for the same
// reason as m1CanvasPack — a design is never turned sideways. Omitted
// (undefined) means true.
function m1MaxFillPack(pieces, rollW, sheetH, gap, firstSheet, allowRotate) {
  var rot = (allowRotate !== false);
  var idx = [];
  for (var n = 0; n < pieces.length; n++) idx.push(n);
  idx.sort(function (a, b) { return (pieces[b].h - pieces[a].h) || (pieces[b].w - pieces[a].w); });
  var sheets = [{ index: 0, canvas: !!firstSheet, w: firstSheet ? firstSheet.w : rollW, h: firstSheet ? firstSheet.h : sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 }];
  var placements = [];
  var rows = []; // {sheet, y, h, x, items:[placement]}
  function sheetUsedH(si) {
    var m = 0;
    for (var i = 0; i < rows.length; i++) if (rows[i].sheet === si && rows[i].y + rows[i].h > m) m = rows[i].y + rows[i].h;
    return m;
  }
  function fitsAlone(p) {
    if ((p.w <= rollW && p.h <= sheetH) || (rot && p.h <= rollW && p.w <= sheetH)) return true;
    // v3.9.79 (P1 firstSheet fitsAlone, deep audit A7): a piece that fits
    // only the reused-artboard first sheet fits alone too — sheet 0 is
    // that artboard, not a roll sheet.
    if (firstSheet) return (p.w <= firstSheet.w && p.h <= firstSheet.h) || (rot && p.h <= firstSheet.w && p.w <= firstSheet.h);
    return false;
  }
  function placeInRow(pi, row, rotated) {
    var p = pieces[pi];
    var w = rotated ? p.h : p.w, h = rotated ? p.w : p.h;
    var pl = { piece: pi, sheet: row.sheet, x: row.x, y: row.y, w: w, h: h, rotated: rotated };
    placements.push(pl); row.items.push(pl); row.x += w + gap;
    var s = sheets[row.sheet]; s.panels++; s.area += w * h; if (row.y + h > s.usedH) s.usedH = row.y + h;
    return pl;
  }
  function tryRow(pi, row) {
    var p = pieces[pi], W = sheets[row.sheet].w;
    if (p.h <= row.h && row.x + p.w <= W) { placeInRow(pi, row, false); return true; }
    if (rot && p.w <= row.h && row.x + p.h <= W) { placeInRow(pi, row, true); return true; }
    return false;
  }
  function newRow(si, h) {
    var y = sheetUsedH(si);
    if (y > 0) y += gap;
    if (y + h > sheets[si].h) return null;
    var row = { sheet: si, y: y, h: h, x: 0, items: [] };
    rows.push(row);
    return row;
  }
  for (var k = 0; k < idx.length; k++) {
    var pi = idx[k], p = pieces[pi];
    if (!fitsAlone(p)) return { error: m1FitsAloneMessage(p, rollW, sheetH, rot) };
    var done = false;
    for (var r = 0; r < rows.length; r++) { if (tryRow(pi, rows[r])) { done = true; break; } }
    if (done) continue;
    // New row: tallest remaining piece sets the row height (unrotated);
    // a piece too tall for a fresh row goes in rotated if that fits.
    // v3.9.79 (P1 firstSheet fitsAlone, deep audit A7): the row height is
    // decided against the sheet the row lands on, not sheetH — sheet 0
    // may be the reused artboard, taller than a roll sheet, so a piece
    // that fits it straight must NOT be rotated onto it (rotated it
    // would be wider than the sheet). The rotated footprint must fit
    // the destination sheet too.
    var dest = sheets[sheets.length - 1];
    var rowH = p.h, rotated = false;
    // A straight row must fit the destination sheet BOTH ways: placeInRow
    // never checks width, so a piece that only fits the sheet rotated
    // (tall first sheet, narrow artboard) would otherwise land straight
    // and wider than the sheet.
    if (rot && (rowH > dest.h || p.w > dest.w) && p.w <= dest.h && p.h <= dest.w) { rowH = p.w; rotated = true; }
    // v3.10.44 (H5-1, section audit): if the piece fits the destination
    // sheet neither straight nor rotated, do NOT start a row on it —
    // placeInRow never checks width, so the piece would land straight
    // and hang off the sheet edge while the run reports success. Fall
    // through to a fresh roll sheet instead.
    var fitsDest = (p.w <= dest.w && p.h <= dest.h) || (rot && p.h <= dest.w && p.w <= dest.h);
    var row = fitsDest ? newRow(sheets.length - 1, rowH) : null;
    if (!row) {
      sheets.push({ index: sheets.length, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
      // Re-decide for the fresh roll sheet: the first-sheet decision
      // above may have left the piece unrotated because it fits sheet 0
      // straight, but a fresh sheet is only sheetH tall.
      rowH = p.h; rotated = false;
      if (rot && (rowH > sheetH || p.w > rollW) && p.w <= sheetH && p.h <= rollW) { rowH = p.w; rotated = true; }
      // v3.10.102 (DC-P1-2, deep check): the fresh-sheet branch
      // re-decides rotation, but newRow() checks only height — a piece
      // that fits the fresh roll sheet neither straight nor rotated
      // (e.g. an artboard-only piece wider than the roll) was placed
      // straight, hanging off the sheet edge, while the run reported
      // success. The v3.10.44 fix gates the destination sheet only.
      // Refuse here instead of placing it.
      var fitsFresh = (p.w <= rollW && p.h <= sheetH) || (rot && p.h <= rollW && p.w <= sheetH);
      if (!fitsFresh) return { error: "Piece " + p.label + " does not fit a fresh " + (rollW / 72) + " in roll sheet in either orientation." };
      row = newRow(sheets.length - 1, rowH);
      if (!row) return { error: "Piece " + p.label + " is taller than a " + (sheetH / 72) + " in sheet even alone." };
    }
    placeInRow(pi, row, rotated);
  }
  // Pass 2 — gap-sweep, smallest first: move pieces out of late rows into
  // earlier rows' leftover width.
  var late = rows.slice().reverse();
  for (var l = 0; l < late.length; l++) {
    var lateRow = late[l];
    var items = lateRow.items.slice().sort(function (a, b) { return (pieces[a.piece].w * pieces[a.piece].h) - (pieces[b.piece].w * pieces[b.piece].h); });
    for (var it = 0; it < items.length; it++) {
      var pl = items[it];
      if (rows.indexOf(lateRow) < 0) break; // the row was emptied already
      for (var e = 0; e < rows.length; e++) {
        var early = rows[e];
        if (early === lateRow) break; // only earlier rows
        var pp = pieces[pl.piece], W2 = sheets[early.sheet].w;
        var moved = false;
        if (pp.h <= early.h && early.x + pp.w <= W2) { pl.sheet = early.sheet; pl.x = early.x; pl.y = early.y; pl.w = pp.w; pl.h = pp.h; pl.rotated = false; moved = true; }
        else if (rot && pp.w <= early.h && early.x + pp.h <= W2) { pl.sheet = early.sheet; pl.x = early.x; pl.y = early.y; pl.w = pp.h; pl.h = pp.w; pl.rotated = true; moved = true; }
        if (moved) {
          early.items.push(pl); early.x += pl.w + gap;
          var se = sheets[early.sheet]; se.panels++; se.area += pl.w * pl.h; if (pl.y + pl.h > se.usedH) se.usedH = pl.y + pl.h;
          var sl = sheets[lateRow.sheet]; sl.panels--; sl.area -= pl.w * pl.h;
          lateRow.items.splice(lateRow.items.indexOf(pl), 1);
          // Recompute the late row's right edge from what is left in it.
          var nx = 0;
          for (var q = 0; q < lateRow.items.length; q++) if (lateRow.items[q].x + lateRow.items[q].w > nx) nx = lateRow.items[q].x + lateRow.items[q].w;
          lateRow.x = nx ? nx + gap : 0;
          break;
        }
      }
    }
    if (lateRow.items.length === 0) rows.splice(rows.indexOf(lateRow), 1);
  }
  // Pass 3 — drop emptied sheets, renumber the rest, recompute used height.
  var keep = {}, remap = {}, ns = 0;
  for (var si = 0; si < sheets.length; si++) if (sheets[si].panels > 0) { keep[si] = true; remap[si] = ns++; }
  var newSheets = [];
  for (var sj = 0; sj < sheets.length; sj++) {
    if (!keep[sj]) continue;
    var os = sheets[sj];
    var usedH = 0;
    for (var pi2 = 0; pi2 < placements.length; pi2++) if (placements[pi2].sheet === sj && placements[pi2].y + placements[pi2].h > usedH) usedH = placements[pi2].y + placements[pi2].h;
    newSheets.push({ index: remap[sj], canvas: os.canvas, w: os.w, h: os.h, panels: os.panels, area: os.area, usedH: usedH });
  }
  for (var pm = 0; pm < placements.length; pm++) placements[pm].sheet = remap[placements[pm].sheet];
  var fabric = 0;
  for (var f = 0; f < newSheets.length; f++) fabric += newSheets[f].usedH;
  return { sheets: newSheets, placements: placements, totalPanels: pieces.length, fabricInPt: fabric, error: null };
}

// Route a piece list to the right packer for the engine in data.
// v3.8.74 (S4-H3): design mode never rotates — the packer used to rotate
// design pieces (Nesting/Canvas/Max Fill all rotate) while Draw moved the
// duplicate straight (translate only), so the artwork landed off-sheet /
// in the wrong slot and the run still reported success. A design must
// never be turned sideways, so in design mode every
// packer gets allowRotate false; a piece that only fits rotated is refused
// with a clear message instead. The refuse-the-combination route was not
// taken: design + Nesting/Canvas/Max Fill keep working, they just pack
// without rotation. Rectangle mode is unchanged — it still rotates under
// Nesting/Canvas/Max Fill exactly as before.
// ---- m1PackPieces (replace the whole function) ----
/* v3.9.21 (Category D): the Classic 90-degree strip packer — the
   original's Classic model, proven from its output files (Classic
   report §5–§6). Bodies lie sideways in a 2-across strip: each body
   is rotated 90 deg, so its placed footprint is table H wide x table
   W tall; one FRONT+BACK pair per row (a player = a row); the BACK
   sits in the LEFT column (x=0) and the FRONT in the RIGHT column
   (x=back width) — the column assignment is from the body-raster
   image matrices (front tx=2204 right, back tx=2211 left in 04_M
   part 1), NOT from the parsed-JSON group bboxes, which are the
   edge-label bars and misattribute across clip groups. Rows are
   grouped by size, largest first, one size group per sheet (01_2XL,
   02_XL, 03_L, 04_M); a group whose rows exceed the sheet-length cap
   splits across sheets of the same size. The sheet width follows the
   packed strip (2 x table H), NOT the roll — 04_M's artboard is
   59.65 in wide on a ~63.3-in roll. Row pitch is row height + the
   media gap; the sheet height is rows x pitch, sized to content.
   Roll-fit (v3.9.44): the strip needs 2 x table H <= rollW PER SIZE
   GROUP, not per run. A group whose strip fits strips; the groups
   whose strips do not fit share ONE shelf pack (m1ShelfPack, Classic
   no-rotate) — one oversize group no longer drags the fitting groups
   off the strip model, and a run where nothing strips packs exactly
   as the old whole-run fallback did (T13). Strip groups stay
   largest-first, one size group per sheet set; a group that strips
   never shares a sheet with the next group. The shelf sheets come
   first: a group's strip width grows with its size in every shipped
   table, so the failing groups are the largest ones and shelf-first
   IS largest-first order. Canvas: the first sheet is the artboard
   when the FIRST pack fits it — the shelf pack when any group fails
   (by the shelf packer's own rule: canvasW >= widest piece,
   canvasH >= tallest piece), else the first (largest) strip group
   by the strip's unit (its strip width and tallest row); a canvas
   that fits one piece but not the 2-across strip is not reused for
   a strip group, because a row could never be placed on it. Groups
   may split at the canvas boundary; numbering continues (stems
   derive from the sheet's sizes).
   Pants/trousers are NOT strip pieces — the caller packs them on
   trailing shelf sheets. Sleeves are NOT strip pieces either — they
   go to the remainder files (v3.9.19). Strip placements carry
   rotated:true (w/h ARE swapped vs the piece) AND strip:true, so
   Draw knows the rotation is structural; shelf placements carry
   neither. Pure: no document access, no logging — the caller logs
   the fallback. Returns classicStripFallback (any group shelved),
   stripPartial (some group shelved AND some group stripped),
   stripFailReason / stripFailRows (every failing size, in row-scan
   order, the reason naming the first failing row — unchanged from
   v3.9.33), stripFallbackSizes (the shelved sizes, largest first)
   and stripMaxWIn (the widest strip in the run, over ALL rows — a
   shelved group's strip is still measured, for the 2XL boundary
   proof). stripFits stays true on every success return (there is no
   whole-run failure any more); the rowH error return keeps it for
   compatibility. */
function m1ClassicStripPack(bodyPieces, roster, rollW, sheetH, gap, canvasW, canvasH, designMode, sleevePieces, sleeveMap, allowRotate, marginLeft, marginTop) {
  var PT = 72;
  // v3.10.32 (W3): sleeves on the body sheets + Top/Left sheet margins.
  // The strip rows go through the shared row core (m1RowLayout) — one
  // call per player row, on virtual rotated pieces — and the row core's
  // leftover rects + each sheet's bottom leftover take the sleeves
  // (row-end gaps first, then the bottom; remainder COPY/MIX only for
  // sleeves that fit nowhere). sleevePieces/sleeveMap are the run's
  // sleeves (piece objects + their full-array indices); allowRotate is
  // false in design mode (a design is never turned sideways — the same
  // rule as Nesting/Canvas). All three are optional: direct callers
  // that pass 8 args (T598/T736) get the old behaviour — bodies only,
  // no sleeve phase. marginLeft/marginTop are the per-side Top/Left
  // gaps (W8 deferred them to W3): the strip rows start at (Left, Top).
  var rot = (allowRotate !== false);
  var ml = marginLeft || 0, mt = marginTop || 0;
  /* v3.10.34 (W6d): gap is a per-side object {right, bottom} or a
     plain number (legacy: the same gap on both sides). Bottom is the
     vertical pitch between strip rows and the bottom-band start;
     Right is the horizontal clearance beside a strip (row-end sleeve
     spots) and the pitch inside the bottom sleeve rows. v3.10.41
     (H6-B1, section audit): the shelf fallback below now takes the full
     gaps object, so Right is its horizontal pitch too — before it took
     Bottom for both. */
  var gapR = (gap && typeof gap === "object") ? (gap.right || 0) : (gap || 0);
  var gapB = (gap && typeof gap === "object") ? (gap.bottom || 0) : (gap || 0);
  function sizeRank(size) {
    var i = M1_SIZE_ORDER.indexOf(m1NormSize(size));
    return i < 0 ? -1 : i; // an unknown size sorts smallest (last), like m1SheetSizeLabel
  }
  // Rows: one per player with a body piece, FRONT and/or BACK.
  var rows = [], byPlayer = {};
  for (var i = 0; i < bodyPieces.length; i++) {
    var pc = bodyPieces[i];
    if (pc.kind !== "FRONT" && pc.kind !== "BACK") continue;
    var r = byPlayer[pc.player];
    if (!r) {
      var pl = roster ? roster[pc.player] : null;
      r = { player: pc.player, size: pl ? m1NormSize(pl.size) : "", front: -1, back: -1 };
      byPlayer[pc.player] = r;
      rows.push(r);
    }
    if (pc.kind === "FRONT") r.front = i; else r.back = i;
  }
  // Row geometry (placed, rotated 90 deg): width = unrotated height,
  // height = unrotated width. FRONT left (x=0), BACK right (x=front w).
  // v3.10.24 (Classic column flip): the original puts the FRONT on the
  // left (crest, no number) and the BACK on the right (name + number) —
  // video part 3 ~16:00, 01_2XL sheet. M1 had it reversed (Back left /
  // Front right) from a misread of the 04_M matrices; those files are
  // NOT Classic strip outputs, so that reading does not stand. Each
  // piece keeps its OWN rotation when the columns swap (FRONT 90 deg,
  // BACK 270 deg — m1RotateStripDup keys the angle on pc.kind, not the
  // column), so only the x coordinates change here.
  // v3.9.33 (Classic estimate, test 2): a failing row no longer returns
  // at once — the scan continues so stripFailRows can name EVERY failing
  // size, not just the first, and the reason string still names the
  // first failing row, exactly as before (T337/T340 pin it).
  // v3.9.44: a failing row no longer fails the run — it marks its size
  // group for the shelf packer below. A row whose strip fits the roll
  // but whose rowH exceeds the sheet length cannot strip either: with
  // no earlier failure that is still the v3.9.21 error, exactly as
  // before; after an earlier failure the group shelves instead and the
  // shelf packer refuses the oversize piece with its own message (the
  // run still refuses, as it did through the old whole-run fallback).
  // v3.10.11 (H-B3) excepts a group-0 row that fits the reused artboard
  // — it strips onto sheet 0, the canvas, not a sheet-length sheet.
  // maxStripW is the widest strip in the run, for the 2XL boundary
  // proof (stripMaxWIn on the success return).
  var failRows = [], failSeen = {}, firstFail = null, maxStripW = 0;
  // v3.10.11 (H-B3, Phase 3 fix 4, deep audit 2026-11-27): the scan gate
  // below compares a row against the sheet it will land on. Group 0
  // (the largest size group, first after the largest-first sort) lands
  // on the reused artboard when nothing fails, so a group-0 row that
  // fits the artboard is not too tall even when it is taller than a
  // short sheet length. Two guards keep the relaxation honest: it only
  // applies when no row anywhere fails the strip-width check (otherwise
  // the shelf pack takes the canvas and group 0 strips on plain
  // sheet-length sheets), and the whole group-0 strip must fit the
  // artboard's width too (the canvas gate below also needs
  // canvasW >= firstW, and firstW is this group's widest strip).
  var group0Rank = -1, group0StripW = 0, anyStripFail = false;
  for (var g0 = 0; g0 < rows.length; g0++) {
    var r0 = rows[g0];
    var r0StripW = (r0.back >= 0 ? bodyPieces[r0.back].h : 0) + (r0.front >= 0 ? bodyPieces[r0.front].h : 0);
    if (r0StripW > rollW) anyStripFail = true;
    var r0Rank = sizeRank(r0.size);
    if (r0Rank > group0Rank) { group0Rank = r0Rank; group0StripW = r0StripW; }
    else if (r0Rank === group0Rank && r0StripW > group0StripW) group0StripW = r0StripW;
  }
  for (var g = 0; g < rows.length; g++) {
    var rw = rows[g];
    var bW = rw.back >= 0 ? bodyPieces[rw.back].h : 0;
    var fW = rw.front >= 0 ? bodyPieces[rw.front].h : 0;
    var bH = rw.back >= 0 ? bodyPieces[rw.back].w : 0;
    var fH = rw.front >= 0 ? bodyPieces[rw.front].w : 0;
    rw.stripW = bW + fW;
    rw.rowH = Math.max(bH, fH);
    rw.frontW = fW;
    rw.tooTall = false;
    if (rw.stripW > maxStripW) maxStripW = rw.stripW;
    // v3.10.32 (W3): the left margin is part of the strip's footprint —
    // a strip that fits the roll but not with the margin falls back to
    // the shelf pack, exactly like a strip wider than the roll.
    if (ml + rw.stripW > rollW) {
      if (!failSeen[rw.size]) {
        failSeen[rw.size] = true;
        failRows.push({ size: rw.size, frontHIn: Math.round(fW / PT * 10) / 10, backHIn: Math.round(bW / PT * 10) / 10, stripIn: Math.round(rw.stripW / PT * 10) / 10 });
      }
      if (!firstFail) firstFail = { size: rw.size, stripW: rw.stripW };
      continue;
    }
    if (rw.rowH > sheetH) {
      // v3.10.11 (H-B3): a group-0 row that fits the reused artboard
      // strips onto sheet 0, the canvas — not a sheet-length sheet — so
      // it is neither an error nor a shelf row. Every group-0 row
      // passes this same check, so firstH <= canvasH holds for the
      // canvas gate below, exactly as the v3.9.79 gates do for the
      // other packers.
      var fitsCanvas0 = !anyStripFail && canvasH && sizeRank(rw.size) === group0Rank && mt + rw.rowH <= canvasH && ml + group0StripW <= canvasW;
      if (!fitsCanvas0) {
        if (firstFail) { rw.tooTall = true; continue; }
        return { sheets: [], placements: [], totalPanels: bodyPieces.length, fabricInPt: 0,
          error: "Player " + (rw.player + 1) + " (" + (rw.size || "?") + ") body is taller than a " + (sheetH / PT) + " in sheet even alone (rotated).", stripFits: true };
      }
    }
  }
  // Group rows by size, largest first; roster order inside a group.
  var groups = [], bySize = {};
  for (var h = 0; h < rows.length; h++) {
    var key = rows[h].size;
    var grp = bySize[key];
    if (!grp) { grp = { size: key, rank: sizeRank(key), rows: [] }; bySize[key] = grp; groups.push(grp); }
    grp.rows.push(rows[h]);
  }
  groups.sort(function (a, b) { return b.rank - a.rank; });
  // A group strips when every row's strip fits the roll and no row is
  // too tall for the sheet; otherwise the group shelf-packs.
  // v3.10.32 (W3): the strip fit counts the left margin, like the scan.
  var failSizes = [], anyFail = false, anyStrip = false;
  for (var gf = 0; gf < groups.length; gf++) {
    var gfits = true;
    for (var gr = 0; gr < groups[gf].rows.length; gr++) {
      if (ml + groups[gf].rows[gr].stripW > rollW || groups[gf].rows[gr].tooTall) { gfits = false; break; }
    }
    groups[gf].fits = gfits;
    if (gfits) anyStrip = true;
    else { anyFail = true; failSizes.push(groups[gf].size); }
  }
  var failReason = "";
  if (firstFail) {
    var needIn = Math.round(firstFail.stripW / PT * 10) / 10;
    var rollIn = Math.round(rollW / PT * 10) / 10;
    var halfIn = Math.round(firstFail.stripW / 2 / PT * 10) / 10;
    failReason = "size " + (firstFail.size || "?") + " needs a " + needIn + "-in strip (2 x " + halfIn + " in) but the roll is " + rollIn + " in";
    // v3.10.32 (W3): when the left margin is what pushed the strip over
    // the roll, say so — otherwise the numbers above read as if the
    // strip alone did not fit.
    if (ml > 0 && firstFail.stripW <= rollW) failReason += " (plus a " + (ml / PT).toFixed(1).replace(/\.0$/, "") + "-in left margin)";
  }
  // v3.9.44 (R2 — decided from the T13 evidence): the groups that do
  // not fit share ONE shelf pack, exactly the old whole-run fallback's
  // packing for those bodies — so a run where NOTHING strips packs
  // byte-identically to v3.9.43 (T13: 10 sheets, 28.01 yd), and a run
  // where two groups fail packs no worse than the old fallback. (The
  // first attempt, one shelf pack PER failing group, cost a sheet on
  // T13 with the same yards and is NOT what shipped.) The shelf sheets
  // come FIRST: a group's strip width grows with its size in every
  // shipped table, so the failing groups are the largest ones and
  // shelf-first IS largest-first order; if a table ever broke that
  // monotonicity the order would still be deterministic and the stems
  // (which derive from each sheet's own sizes) still correct.
  // Canvas: the shelf pack is the first sheet when any group fails,
  // so it gets the canvas artboard and decides by its own rule; when
  // nothing fails, the first (largest) strip group gets it by the
  // v3.9.21 strip rule below.
  var sheets = [], placements = [];
  if (anyFail) {
    var failPlayers = {};
    for (var fp = 0; fp < groups.length; fp++) {
      if (groups[fp].fits) continue;
      for (var fr2 = 0; fr2 < groups[fp].rows.length; fr2++) failPlayers[groups[fp].rows[fr2].player] = true;
    }
    var failPieces = [], failMap = [];
    for (var fk = 0; fk < bodyPieces.length; fk++) {
      if (failPlayers[bodyPieces[fk].player]) { failPieces.push(bodyPieces[fk]); failMap.push(fk); }
    }
    var shelf = m1ShelfPack(failPieces, rollW, sheetH, gap, false, canvasW, canvasH, designMode, marginLeft, marginTop);
    if (shelf.error) return { sheets: [], placements: [], totalPanels: bodyPieces.length, fabricInPt: 0, error: shelf.error, stripFits: true };
    for (var ss = 0; ss < shelf.sheets.length; ss++) sheets.push(shelf.sheets[ss]);
    for (var sp = 0; sp < shelf.placements.length; sp++) { shelf.placements[sp].piece = failMap[shelf.placements[sp].piece]; placements.push(shelf.placements[sp]); }
  }
  var firstW = 0, firstH = 0;
  if (groups.length && !anyFail && groups[0].fits) {
    for (var fw = 0; fw < groups[0].rows.length; fw++) {
      // v3.10.32 (W3): the canvas must fit the margined strip and the
      // margined first row, not just the bare strip.
      if (ml + groups[0].rows[fw].stripW > firstW) firstW = ml + groups[0].rows[fw].stripW;
      if (mt + groups[0].rows[fw].rowH > firstH) firstH = mt + groups[0].rows[fw].rowH;
    }
  }
  var useCanvas = !!(groups.length && !anyFail && groups[0].fits && canvasW && canvasH && firstW > 0 && canvasW >= firstW && canvasH >= firstH);
  var cur = -1, y = mt;
  // v3.10.32 (W3): the strip rows, recorded for the sleeve phase below
  // (sheet, y, height, endX, size) — the row core's leftover shape, the
  // same shape Nesting records in sheetRows.
  var stripRows = [];
  function newSheet(w, h, canvas) {
    sheets.push({ index: sheets.length, canvas: !!canvas, w: w, h: h, panels: 0, area: 0, usedH: 0, artboardIndex: -1 });
    return sheets.length - 1;
  }
  for (var gi = 0; gi < groups.length; gi++) {
    var grp2 = groups[gi];
    if (!grp2.fits) continue; // shelved above, in the shared shelf pack
    var sheetW = 0;
    for (var sw = 0; sw < grp2.rows.length; sw++) if (grp2.rows[sw].stripW > sheetW) sheetW = grp2.rows[sw].stripW;
    // v3.10.32 (W3): the sheet is as wide as the margined strip — the
    // left margin is inside the sheet, not past its edge.
    sheetW += ml;
    for (var ri = 0; ri < grp2.rows.length; ri++) {
      var row = grp2.rows[ri];
      // v3.10.32 (W3): the strip row goes through the shared row core
      // (m1RowLayout) — one call per player row, on virtual rotated
      // pieces (w/h swapped), gap 0, y relative (0). The strip's
      // FRONT/BACK sit adjacent (x = Left / Left + frontW) exactly as
      // before — the packing gap lives in the y pitch and in the sleeve
      // phase, never between the pair. The row core returns the row's
      // endX + leftover in the same shape Nesting/Canvas use, which the
      // sleeve phase below fills. A row core that ever split the pair
      // would be a logic error (sheetW >= Left + stripW is guaranteed
      // by the scan), so it refuses instead of dropping a piece.
      var rotPieces = [], rotIdx = [];
      if (row.front >= 0) { rotPieces.push({ w: bodyPieces[row.front].h, h: bodyPieces[row.front].w }); rotIdx.push(row.front); }
      if (row.back >= 0) { rotPieces.push({ w: bodyPieces[row.back].h, h: bodyPieces[row.back].w }); rotIdx.push(row.back); }
      var layIdx = [];
      for (var qi = 0; qi < rotIdx.length; qi++) layIdx.push(qi);
      var lay = m1RowLayout(rotPieces, layIdx, sheetW, 0, ml, 0);
      if (lay.rows.length !== 1 || lay.rows[0].items.length !== rotIdx.length) {
        return { sheets: [], placements: [], totalPanels: bodyPieces.length, fabricInPt: 0,
          error: "Player " + (row.player + 1) + " (" + (row.size || "?") + ") strip row did not lay as one row.", stripFits: true };
      }
      var layRow = lay.rows[0];
      var H = (cur >= 0 && sheets[cur].canvas) ? canvasH : sheetH;
      if (cur < 0 || y + layRow.h > H) {
        if (cur < 0 && useCanvas && sheets.length === 0) cur = newSheet(canvasW, canvasH, true);
        else cur = newSheet(sheetW, sheetH, false);
        y = mt;
        // Fresh-sheet guard (W1 T597 pattern): a row taller than the
        // sheet even alone — margin included — refuses instead of
        // overflowing the fresh sheet.
        var Hfresh = sheets[cur].canvas ? canvasH : sheetH;
        if (y + layRow.h > Hfresh) {
          /* v3.10.135 (fifth re-pass P3-4): the fresh-sheet guard claimed
             "taller than a sheet (rotated)" whenever the row missed the
             fresh sheet — but y was just set to the Top margin, so a row
             that fits the sheet bare and misses only by the margin got
             the wrong cause. When the row fits the sheet alone, the Top
             margin is named instead (the v131 pattern); the genuinely
             too-tall case keeps the old message. */
          if (layRow.h <= Hfresh) return { sheets: [], placements: [], totalPanels: bodyPieces.length, fabricInPt: 0,
            error: "Player " + (row.player + 1) + " (" + (row.size || "?") + ") body does not fit a " + (Hfresh / PT) + " in sheet with a " + (mt / PT).toFixed(1).replace(/\.0$/, "") + "-in top margin even alone (rotated).", stripFits: true };
          return { sheets: [], placements: [], totalPanels: bodyPieces.length, fabricInPt: 0,
            error: "Player " + (row.player + 1) + " (" + (row.size || "?") + ") body is taller than a " + (Hfresh / PT) + " in sheet even alone (rotated).", stripFits: true };
        }
      }
      var s = sheets[cur];
      for (var li = 0; li < layRow.items.length; li++) {
        var item = layRow.items[li];
        var bpi = rotIdx[item.pi];
        placements.push({ piece: bpi, sheet: cur, x: item.x, y: y + item.y, w: item.w, h: item.h, rotated: true, strip: true });
        s.panels++; s.area += item.w * item.h;
      }
      stripRows.push({ sheet: cur, y: y, h: layRow.h, endX: layRow.endX, size: row.size });
      if (y + layRow.h > s.usedH) s.usedH = y + layRow.h;
      y += layRow.h + gapB;
    }
    // A size group never shares a sheet with the next group.
    cur = -1; y = mt;
  }
  // v3.10.32 (W3): sleeves on the body sheets. A sleeve goes on a body
  // sheet when a gap fits it Horizontally or Vertically (Md., 2026-11-28
  // 15:53); when the space is not enough, the black space filler covers
  // the gap instead (m1ComputeFillers, at draw time — no pack change).
  // Two gaps, in the original's order (method step (e)): first the
  // right-side gap of each strip row (row-end leftover, sleeves stacked
  // one under another), then the bottom leftover of each strip sheet
  // (sleeves in rows across the sheet width). Sleeves are smallest-first
  // and stay inside their own size group, so the per-size file stems
  // stay clean; a sleeve that fits nowhere in its group falls through
  // to the remainder COPY/MIX sheets as before. Shelved groups have no
  // strip rows, so their sleeves go to remainder too. Sleeve dims are
  // the piece dims — the same dims Nesting/Canvas pack with (the
  // remainder packer's native 300-dpi re-size applies only to sleeves
  // that fall through to remainder). Design mode never rotates.
  var placedSleeveIdx = [];
  if (sleevePieces && sleevePieces.length && stripRows.length) {
    var slBySize = {}, slSizes = [];
    for (var sj = 0; sj < sleevePieces.length; sj++) {
      var spl = roster ? roster[sleevePieces[sj].player] : null;
      var skey = spl ? m1NormSize(spl.size) : "";
      if (!slBySize[skey]) { slBySize[skey] = []; slSizes.push(skey); }
      slBySize[skey].push(sj);
    }
    for (var sk = 0; sk < slSizes.length; sk++) {
      slBySize[slSizes[sk]].sort(function (a, b) {
        var da = sleevePieces[a].w * sleevePieces[a].h - sleevePieces[b].w * sleevePieces[b].h;
        return da || (a - b);
      });
    }
    var placedSl = {};
    function placeSleeve(j, sheet, x, y, w, h, rotated) {
      // sleeve: true marks the placement as already indexed into the
      // FULL pieces array (sleeveMap) — m1PackPieces remaps only the
      // body (strip/shelf) placements through bodyMap, never these.
      placements.push({ piece: sleeveMap[j], sheet: sheet, x: x, y: y, w: w, h: h, rotated: rotated, sleeve: true });
      var sh = sheets[sheet];
      sh.panels++; sh.area += w * h;
      if (y + h > sh.usedH) sh.usedH = y + h;
      placedSl[j] = true;
      placedSleeveIdx.push(sleeveMap[j]);
    }
    for (var sg = 0; sg < groups.length; sg++) {
      var sgrp = groups[sg];
      if (!sgrp.fits) continue; // shelved — no strip rows, sleeves stay for remainder
      var gkey = m1NormSize(sgrp.size);
      var gSleeves = slBySize[gkey] || [];
      if (!gSleeves.length) continue;
      // Pass A — row-end leftovers: each strip row's right-side gap
      // (endX + one packing gap, to the sheet edge, row height tall).
      // Sleeves stack one under another in the gap, straight first,
      // rotated when rotation is allowed and straight does not fit.
      var rowSpots = [];
      for (var rs = 0; rs < stripRows.length; rs++) {
        var srow = stripRows[rs];
        if (m1NormSize(srow.size) !== gkey) continue;
        var rsh = sheets[srow.sheet];
        var rx = srow.endX + gapR, rw = rsh.w - srow.endX - gapR;
        if (rw > 0) rowSpots.push({ sheet: srow.sheet, x: rx, y: srow.y, w: rw, h: srow.h, cursorY: srow.y });
      }
      for (var sa = 0; sa < gSleeves.length; sa++) {
        var sja = gSleeves[sa];
        if (placedSl[sja]) continue;
        var spa = sleevePieces[sja];
        for (var st = 0; st < rowSpots.length; st++) {
          var spot = rowSpots[st];
          if (spa.w <= spot.w && spot.cursorY + spa.h <= spot.y + spot.h) {
            placeSleeve(sja, spot.sheet, spot.x, spot.cursorY, spa.w, spa.h, false);
            spot.cursorY += spa.h + gapB;
            break;
          }
          if (rot && spa.h <= spot.w && spot.cursorY + spa.w <= spot.y + spot.h) {
            placeSleeve(sja, spot.sheet, spot.x, spot.cursorY, spa.h, spa.w, true);
            spot.cursorY += spa.w + gapB;
            break;
          }
        }
      }
      // Pass B — bottom leftovers: the empty band below the last body
      // row of each strip sheet, sleeves in rows across the sheet width.
      // One bottom row at a time; a sleeve that fits neither straight
      // nor rotated in the current row starts a new row when one fits,
      // else it stays for the next sheet (a later sleeve may still fit
      // — area order is not height order — so the loop never breaks).
      for (var sb = 0; sb < sheets.length; sb++) {
        var bsh = sheets[sb];
        if (bsh.remainder || bsh.accessories) continue;
        var onSheet = false;
        for (var ck = 0; ck < stripRows.length; ck++) if (stripRows[ck].sheet === sb && m1NormSize(stripRows[ck].size) === gkey) { onSheet = true; break; }
        if (!onSheet) continue;
        var bH = bsh.canvas ? canvasH : sheetH;
        var bTop = bsh.usedH + gapB, bBot = bH;
        if (bBot - bTop <= 0) continue;
        var bx0 = ml, bx1 = bsh.w;
        var curX = bx0, curY = bTop, curRowH = 0;
        for (var sbb = 0; sbb < gSleeves.length; sbb++) {
          var sjb = gSleeves[sbb];
          if (placedSl[sjb]) continue;
          var spb = sleevePieces[sjb];
          var done = false;
          // Straight in the current bottom row.
          if (spb.w <= bx1 - curX && curY + Math.max(curRowH, spb.h) <= bBot) {
            placeSleeve(sjb, sb, curX, curY, spb.w, spb.h, false);
            curX += spb.w + gapR;
            if (spb.h > curRowH) curRowH = spb.h;
            done = true;
          } else if (rot && spb.h <= bx1 - curX && curY + Math.max(curRowH, spb.w) <= bBot) {
            placeSleeve(sjb, sb, curX, curY, spb.h, spb.w, true);
            curX += spb.h + gapR;
            if (spb.w > curRowH) curRowH = spb.w;
            done = true;
          }
          if (done) continue;
          // A new bottom row, when one fits.
          var newY = curY + curRowH + gapB;
          if (spb.w <= bx1 - bx0 && newY + spb.h <= bBot) {
            placeSleeve(sjb, sb, bx0, newY, spb.w, spb.h, false);
            curX = bx0 + spb.w + gapR; curY = newY; curRowH = spb.h;
          } else if (rot && spb.h <= bx1 - bx0 && newY + spb.w <= bBot) {
            placeSleeve(sjb, sb, bx0, newY, spb.h, spb.w, true);
            curX = bx0 + spb.h + gapR; curY = newY; curRowH = spb.w;
          }
        }
      }
    }
  }
  // v3.10.45 (H3-RIB, section audit): body pieces that are neither FRONT
  // nor BACK (RIB / unknown roles) are never placed by the strip rows
  // above — the rows loop only handles FRONT/BACK — and before this fix
  // they vanished silently (totalPanels counted them, placements did
  // not). They are returned in body-space indices so m1PackPieces can
  // send them to the remainder packer like unplaced sleeves; pieces of
  // shelved groups are already placed by the shelf pack above, so they
  // are NOT unplaced. (failPlayers is only assigned when anyFail, so
  // the guard below is needed.)
  var stripUnplacedIdx = [];
  for (var ui = 0; ui < bodyPieces.length; ui++) {
    var upc = bodyPieces[ui];
    if (upc.kind === "FRONT" || upc.kind === "BACK") continue;
    if (failPlayers && failPlayers[upc.player]) continue;
    stripUnplacedIdx.push(ui);
  }
  var fabric = 0;
  for (var fi = 0; fi < sheets.length; fi++) fabric += sheets[fi].usedH;
  return { sheets: sheets, placements: placements, totalPanels: bodyPieces.length, fabricInPt: fabric, error: null, stripFits: true, stripMaxWIn: Math.round(maxStripW / PT * 10) / 10, classicStripFallback: anyFail, stripFailReason: failReason, stripFailRows: failRows, stripFallbackSizes: failSizes, stripPartial: anyFail && anyStrip, placedSleeveIdx: placedSleeveIdx, stripUnplacedIdx: stripUnplacedIdx, stripRows: stripRows };
}

/* v3.10.34 (W6d): the draw order — sleeves last. The packers lay
   placements in packing order (bodies and sleeves interleaved as the
   rows fill), but the original draws sleeves and cuffs LAST, after
   every body is placed. This helper reorders each sheet's placements
   into that order without moving anything: within each sheet's
   existing index slots, bodies (FRONT/BACK) come first, then the other
   pieces (pants, trousers), then SLEEVE last, keeping the existing
   relative order inside each rank — so the packers' per-size body
   order (Nesting strict, Canvas lowest-first, Classic largest-first
   groups) is preserved exactly. Geometry is untouched: yards, sheets
   and stems are identical before and after — only the order the draw
   loop places pieces changes, i.e. the copy order. Max Fill is
   excluded (plan §7) and Lite never packs. */
function m1OrderPlacementsForDraw(packed, pieces) {
  if (!packed || !packed.placements || !packed.placements.length) return packed ? packed.placements : [];
  var bySheet = {}, order = [];
  for (var i = 0; i < packed.placements.length; i++) {
    var pl = packed.placements[i];
    if (!bySheet.hasOwnProperty(pl.sheet)) { bySheet[pl.sheet] = []; order.push(pl.sheet); }
    bySheet[pl.sheet].push(pl);
  }
  function rank(pl) {
    var k = pieces[pl.piece] ? pieces[pl.piece].kind : "";
    if (k === "SLEEVE") return 2;
    if (k === "FRONT" || k === "BACK") return 0;
    return 1;
  }
  var out = [];
  for (var s = 0; s < order.length; s++) {
    var list = bySheet[order[s]];
    var bodies = [], others = [], sleeves = [];
    for (var j = 0; j < list.length; j++) {
      var r = rank(list[j]);
      if (r === 0) bodies.push(list[j]);
      else if (r === 1) others.push(list[j]);
      else sleeves.push(list[j]);
    }
    out = out.concat(bodies, others, sleeves);
  }
  return out;
}

function m1PackPieces(pieces, data, rollW, sheetH, firstSheet) {
  var eng = m1NormalizeEngine(data);
  var designMode = !!(data.design && data.design.enabled);
  // v3.7 Media Control gap: the Media Control gap (0-2 in) is the packing
  // gap for every engine when it is set. v3.10.27 (W8): when Per-side
  // gaps is ticked the panel sends the four side gaps instead. v3.10.34
  // (W6d): each side now applies where it points — Right is the
  // horizontal pitch between pieces, Bottom the vertical pitch between
  // rows, Top/Left the sheet margins in Nesting, Canvas and Classic.
  // Max Fill still takes ONE gap (the larger of Right/Bottom) and
  // records Top/Left only — its packer is out of scope (plan §7). The
  // collar/neck/cuff/rib quantities and gaps in Media Control are NOT
  // packing inputs — the packers never see them. v3.8.85 (S4-M8): they
  // are rendered AFTER the pack, by m1PackInternal, as appended
  // accessories sheet(s) carrying the collar solid and the quantity
  // labels — never as pieces inside the nesting, so the packers' math
  // is untouched.
  var engGap = (eng === "maxfill" || eng === "canvas") ? 0.25 * 72 : 0.5 * 72;
  /* v3.8 (M11): mediaGapIn is null when the user never set a gap (the
     engine default above applies). A NaN gap is ignored, not sent as 0.
     v3.10.27 (W8): when Per-side gaps is ticked the panel sends
     mediaGapIn null and the four side gaps in inches instead.
     v3.10.34 (W6d): each side applies on its own side now — Right is
     the horizontal pitch, Bottom the vertical pitch, Top/Left the
     sheet margins in Nesting/Canvas/Classic (the row core / strip rows
     start at x = Left and y = Top). A side the panel leaves unset
     (NaN) falls back to the engine default for Right/Bottom and to 0
     for the Top/Left margins, so a half-filled per-side set still
     packs — the old all-or-nothing guard (one NaN kept the single
     gap at the default for BOTH sides) is gone. When Per-side is
     unticked the single gap still means right + bottom only (Md.,
     2026-11-28) — Top/Left stay 0 margins. */
  var gaps = { top: 0, right: engGap, bottom: engGap, left: 0 };
  var marginLeft = 0, marginTop = 0;
  if (data.mediaGapPerSide) {
    var gB = parseFloat(data.mediaGapBottom), gR = parseFloat(data.mediaGapRight);
    var gT = parseFloat(data.mediaGapTop), gL = parseFloat(data.mediaGapLeft);
    if (!isNaN(gR)) gaps.right = Math.max(0, Math.min(2, gR)) * 72;
    if (!isNaN(gB)) gaps.bottom = Math.max(0, Math.min(2, gB)) * 72;
    if (!isNaN(gT)) gaps.top = Math.max(0, Math.min(2, gT)) * 72;
    if (!isNaN(gL)) gaps.left = Math.max(0, Math.min(2, gL)) * 72;
    marginLeft = gaps.left; marginTop = gaps.top;
    m1Log("Pack", "Per-side gaps: top " + (gaps.top / 72).toFixed(2) + " in, right " + (gaps.right / 72).toFixed(2) + " in, bottom " + (gaps.bottom / 72).toFixed(2) + " in, left " + (gaps.left / 72).toFixed(2) + " in — Right is the horizontal pitch, Bottom the vertical pitch, Top/Left the sheet margins in " + (eng === "maxfill" ? "no engine (Max Fill: one gap, the larger of Right/Bottom; Top/Left recorded only)" : (eng === "nesting" ? "Nesting" : eng === "canvas" ? "Canvas" : "Classic")));
  } else if (data.mediaGapIn != null && !isNaN(parseFloat(data.mediaGapIn))) {
    gaps.right = gaps.bottom = Math.max(0, Math.min(2, parseFloat(data.mediaGapIn))) * 72;
  }
  /* v3.10.41 (H6-B1, section audit): the legacy single gap now serves
     Max Fill only (one gap, the larger of Right/Bottom — exactly the
     v3.10.27 value). Classic's remainder packer, pants shelf pack and
     strip fallback take the full per-side gaps object instead, so Right
     is the horizontal pitch and Bottom the vertical pitch on each of
     those paths — before, Classic passed Bottom for both, so a Right
     of 2 in packed like 0.25 in. */
  var gap = Math.max(gaps.right, gaps.bottom);
  var packed;
  if (eng === "canvas") packed = m1CanvasPack(pieces, rollW, sheetH, gaps, firstSheet, designMode ? false : undefined, data.roster, marginLeft, marginTop);
  else if (eng === "maxfill") packed = m1MaxFillPack(pieces, rollW, sheetH, gap, firstSheet, designMode ? false : undefined);
  /* v3.9.17 (Nesting yard fix): Nesting no longer shares the Shelf
     packer with Classic — it packs bottom-left/column fill
     (m1NestingPack). Classic alone keeps the Shelf packer below. */
  else if (eng === "nesting") packed = m1NestingPack(pieces, rollW, sheetH, gaps, firstSheet, designMode ? false : undefined, data.roster, marginLeft, marginTop);
  else {
    var canvasW = firstSheet ? firstSheet.w : 0, canvasH = firstSheet ? firstSheet.h : 0;
    /* v3.9.21 (Category D): Classic packs its bodies as the original's
       90-degree strip (m1ClassicStripPack: rotated bodies, 2-across,
       fronts left, backs right, one size group per sheet) and its
       sleeves into remainder files (m1ClassicRemainderPack, v3.9.19);
       pants/trousers are not sleeves — they stay with the bodies, on
       trailing shelf sheets AFTER the body sheets. v3.9.44: the strip
       needs 2 x table H <= rollW PER SIZE GROUP; a group whose strip
       fits strips, the groups whose strips do not fit share one shelf
       pack (flagged classicStripFallback, partial when some group
       still strips) — no refusal, no invented 1-across model.
       Pants ALWAYS trail on their own shelf sheets now (the old
       whole-run fallback packed them with the bodies; with per-group
       fallback there is no single shelf pack to join). A sleeves-only
       run (no bodies at all) has no body sheets — the remainder
       sheets are the whole run, and the canvas artboard is not reused
       for them (the remainder packer builds roll sheets; the run
       still succeeds, it just draws on fresh artboards). The body
       pack works on a FILTERED array, so its placement.piece indices
       are remapped back to the full pieces array; the remainder
       packer takes indices into the full array and needs no remap. */
    var bodyIdx = [], sleeveIdx = [], pantIdx = [];
    for (var ci = 0; ci < pieces.length; ci++) {
      if (pieces[ci].kind === "SLEEVE") sleeveIdx.push(ci);
      else if (pieces[ci].kind === "PANT" || pieces[ci].kind === "SHORT_PANT" || pieces[ci].kind === "TROUSER") pantIdx.push(ci);
      else bodyIdx.push(ci);
    }
    var copyOff = (data.m1Split && data.m1Split.copyOffset) || null;
    if (!bodyIdx.length && !pantIdx.length) {
      var remOnly = m1ClassicRemainderPack(sleeveIdx, pieces, data.roster, rollW, sheetH, gaps, designMode, copyOff, marginLeft, marginTop);
      /* v3.10.42 (H6-C2, section audit): the remainder error used to be
         dropped here (error: null) — a sleeves-only run whose sleeves
         are taller than the sheet reported success with overflowing
         placements. Propagate it, like the pants error below. */
      if (remOnly.error) packed = remOnly;
      else packed = { sheets: remOnly.sheets, placements: remOnly.placements, totalPanels: pieces.length, fabricInPt: remOnly.fabricInPt, error: null, classicStripFallback: false };
    } else {
      var bodyPacked = null, bodyMap = null, stripFailed = false, stripReason = "", stripRows = [], stripMaxWIn = null, stripFallbackSizes = [], stripPartial = false, placedSleeve = {}, unplacedOther = [];
      if (bodyIdx.length) {
        var bodyPieces = [];
        for (var bi = 0; bi < bodyIdx.length; bi++) bodyPieces.push(pieces[bodyIdx[bi]]);
        // v3.10.32 (W3): the strip packer takes the run's sleeves (with
        // their full-array indices) and the per-side margins, so sleeves
        // can fill the body sheets' gaps; sleeves it places never reach
        // the remainder packer below.
        var sleevePieces = [], sleeveMap = [];
        for (var sli = 0; sli < sleeveIdx.length; sli++) { sleevePieces.push(pieces[sleeveIdx[sli]]); sleeveMap.push(sleeveIdx[sli]); }
        var strip = m1ClassicStripPack(bodyPieces, data.roster, rollW, sheetH, gaps, canvasW, canvasH, designMode, sleevePieces, sleeveMap, designMode ? false : undefined, marginLeft, marginTop);
        if (strip.error) packed = strip;
        else {
          bodyPacked = strip; bodyMap = bodyIdx;
          stripFailed = !!strip.classicStripFallback;
          stripReason = strip.stripFailReason || "";
          stripRows = strip.stripFailRows || [];
          stripMaxWIn = strip.stripMaxWIn;
          stripFallbackSizes = strip.stripFallbackSizes || [];
          stripPartial = !!strip.stripPartial;
          for (var psi = 0; psi < (strip.placedSleeveIdx || []).length; psi++) placedSleeve[strip.placedSleeveIdx[psi]] = true;
          /* v3.10.45 (H3-RIB, section audit): the strip packer never
             places RIB / unknown-role body pieces — they come back as
             stripUnplacedIdx (body-space indices) and are remapped to
             full-array indices here, joining the remainder list below
             like sleeves the strip packer did not place; without this
             they vanished silently (totalPanels counted them,
             placements did not). */
          for (var uoi = 0; uoi < (strip.stripUnplacedIdx || []).length; uoi++) unplacedOther.push(bodyMap[strip.stripUnplacedIdx[uoi]]);
        }
      }
      if (!packed) {
        if (bodyPacked && bodyPacked.error) packed = bodyPacked;
        else {
          var sheets = [], placements = [], fabric = 0;
          if (bodyPacked) {
            sheets = bodyPacked.sheets; placements = bodyPacked.placements; fabric = bodyPacked.fabricInPt;
            // v3.10.32 (W3): sleeve placements (sleeve: true) already
            // carry full-array indices — only the body placements go
            // through the bodyMap remap.
            for (var rp = 0; rp < placements.length; rp++) if (!placements[rp].sleeve) placements[rp].piece = bodyMap[placements[rp].piece];
          }
          if (pantIdx.length) {
            var pantPieces = [];
            for (var ppi = 0; ppi < pantIdx.length; ppi++) pantPieces.push(pieces[pantIdx[ppi]]);
            var pantPacked = m1ShelfPack(pantPieces, rollW, sheetH, gaps, false, 0, 0, designMode, marginLeft, marginTop);
            if (pantPacked.error) packed = pantPacked;
            else {
              var poff = sheets.length;
              for (var ps = 0; ps < pantPacked.sheets.length; ps++) pantPacked.sheets[ps].index += poff;
              for (var pp = 0; pp < pantPacked.placements.length; pp++) { pantPacked.placements[pp].sheet += poff; pantPacked.placements[pp].piece = pantIdx[pantPacked.placements[pp].piece]; }
              sheets = sheets.concat(pantPacked.sheets);
              placements = placements.concat(pantPacked.placements);
              fabric += pantPacked.fabricInPt;
            }
          }
          if (!packed) {
            // v3.10.32 (W3): only the sleeves the strip packer did NOT
            // place on a body sheet reach the remainder packer.
            // v3.10.45 (H3-RIB, section audit): the RIB / unknown-role
            // pieces the strip packer never places (unplacedOther)
            // join them — the remainder packer places every piece at
            // its own size (see nativeSize), so nothing vanishes.
            var remSleeveIdx = [];
            for (var rsi = 0; rsi < sleeveIdx.length; rsi++) if (!placedSleeve[sleeveIdx[rsi]]) remSleeveIdx.push(sleeveIdx[rsi]);
            for (var roi = 0; roi < unplacedOther.length; roi++) remSleeveIdx.push(unplacedOther[roi]);
            var remPacked = m1ClassicRemainderPack(remSleeveIdx, pieces, data.roster, rollW, sheetH, gaps, designMode, copyOff, marginLeft, marginTop);
            /* v3.10.42 (H6-C2, section audit): the remainder error used
               to be dropped here (error: null) — the run reported
               success with 32 overflowing remainder placements.
               Propagate it, like the strip and pants errors above;
               every m1PackPieces caller checks packed.error first. */
            if (remPacked.error) packed = remPacked;
            else {
              var roff = sheets.length;
              for (var rs = 0; rs < remPacked.sheets.length; rs++) remPacked.sheets[rs].index += roff;
              for (var rpl = 0; rpl < remPacked.placements.length; rpl++) remPacked.placements[rpl].sheet += roff;
              packed = { sheets: sheets.concat(remPacked.sheets),
                placements: placements.concat(remPacked.placements),
                totalPanels: pieces.length,
                fabricInPt: fabric + remPacked.fabricInPt,
                error: null, classicStripFallback: stripFailed, stripFailReason: stripReason,
                stripFailRows: stripRows, classicStripMaxWIn: stripMaxWIn,
                stripFallbackSizes: stripFallbackSizes, stripPartial: stripPartial };
            }
          }
        }
      }
    }
  }
  /* v3.9.18 (Category D): size each sheet to its packed content — see
     m1SizeSheetsToContent. A pack that errored carries no sheets. */
  if (!packed.error) m1SizeSheetsToContent(packed.sheets);
  /* v3.10.34 (W6d): sleeves last — reorder the placements into the
     original's draw order (bodies first, sleeves last) before the
     draw loop sees them. Geometry untouched; Max Fill excluded. */
  if (!packed.error && eng !== "maxfill") packed.placements = m1OrderPlacementsForDraw(packed, pieces);
  return packed;
}

/* v3.9.33 (Classic estimate, test 2): the strip-fallback surfacing.
   No packer arithmetic lives here — these only DESCRIBE a fallback the
   packer already decided. m1StripRowFromBox says whether a failing
   size's numbers came from the Size Ratios box the user typed (true) or
   from the built-in M1_SIZES_IN fallback for a size with no box row
   (false) — the live decision turns on exactly that: a box row is Md.'s
   data to fix, a built-in row is not. m1StripFallbackNote builds the one
   RunLog line: the old reason string verbatim, then every failing row
   (size, front H, back H, strip needed, roll, source), then the plain
   statement about the yard figure: the SHELF pack's price when the
   whole run fell back, the MIXED strip + shelf price when only some
   size groups fell back (v3.9.44: stripPartial). m1StripFailRowsJson
   is the same rows for the Simulate result, so the panel's suggestion
   line can carry the reason too. */
function m1StripRowFromBox(size, ratiosLeft) {
  if (!ratiosLeft) return false;
  var want = m1NormSize(size);
  for (var k in ratiosLeft) {
    if (Object.prototype.hasOwnProperty.call(ratiosLeft, k) && m1NormSize(k) === want) return true;
  }
  return false;
}
function m1StripFailRowsJson(rows, ratiosLeft) {
  var parts = [];
  for (var i = 0; i < (rows || []).length; i++) {
    var fr = rows[i];
    parts.push('{"size":"' + m1JsonEscape(fr.size || "?") + '","frontHIn":' + fr.frontHIn + ',"backHIn":' + fr.backHIn + ',"stripIn":' + fr.stripIn + ',"fromBox":' + (m1StripRowFromBox(fr.size, ratiosLeft) ? "true" : "false") + '}');
  }
  return "[" + parts.join(",") + "]";
}
function m1StripFallbackNote(packed, data) {
  var reason = packed.stripFailReason || "strip wider than the roll";
  var rows = packed.stripFailRows || [];
  /* v3.9.44: per-size-group fallback — when only some groups shelved,
     the note names them and says the other groups strip as usual, and
     the yard figure is the MIXED price; when nothing stripped the old
     whole-run wording (and the SHELF-price sentence) stands, exactly
     as before, so T367b's all-fail pins are untouched. */
  var partial = !!packed.stripPartial;
  var base;
  if (partial) {
    var sizes = [];
    for (var si = 0; si < rows.length; si++) sizes.push(rows[si].size || "?");
    base = "Classic: the 90-degree strip does not fit this roll for " + sizes.join(", ") + " (" + reason + ") — those size groups fall back to the shelf packer for this run; the other size groups strip as usual.";
  } else {
    base = "Classic: the 90-degree strip does not fit this roll (" + reason + ") — the whole Classic body pack falls back to the shelf packer for this run.";
  }
  if (!rows.length) return base;
  var rollIn = m1FabricWidthIn(data);
  var bits = [];
  for (var i = 0; i < rows.length; i++) {
    var fr = rows[i];
    bits.push((fr.size || "?") + ": front " + fr.frontHIn.toFixed(1) + " in, back " + fr.backHIn.toFixed(1) + " in, strip " + fr.stripIn.toFixed(1) + " in" + (m1StripRowFromBox(fr.size, data && data.ratiosLeft) ? " (from your Size Ratios box)" : " (built-in default — no row for this size in your Size Ratios box)"));
  }
  var tail = partial ? "The Classic yard figure mixes the strip pack (the sizes that fit) and the shelf pack (the sizes above)."
    : "The Classic yard figure is the SHELF pack's price, not the strip price.";
  return base + " Size Ratios rows behind it, on a " + rollIn + "-in roll: " + bits.join("; ") + ". " + tail;
}

/* v3.9.61 (Layout preview, Feature 1): the sheet map for the panel's
   visual preview — every sheet's size and every placement on it, in
   inches, 1 decimal, built from the same pack Simulate already ran.
   No new packing math: this only DESCRIBES the pack. Returns null
   when there is nothing to draw (no placements), or when a placement
   points at no piece. A pack over 120 placements (v3.9.87, A8) no
   longer returns null — it returns a PARTIAL preview instead: every
   sheet's dims, only sheet 0's placements, plus "partial":1 and
   "total":<placements>. The evalScript string stays small (sheet 0
   alone is bounded by one sheet's pieces) while a 31-player order
   still gets a map of sheet 1, and the panel says plainly that only
   sheet 1 is shown. The piece size comes
   from the roster (roster[player].size); the label already carries
   the kind tag and the Full marker, so the panel can label each
   rectangle with kind + size. Coordinates are sheet-local, y down
   from the top of the sheet — the packers lay rows from y = 0 down,
   so the SVG maps them directly. Sheet w stays the roll width
   (m1SizeSheetsToContent only shrinks h to the used height), so the
   empty roll stays visible on the map. */
function m1PreviewJson(packed, pieces, roster) {
  if (!packed || !packed.placements || !packed.placements.length) return null;
  /* v3.9.87 (A8): over 120 placements the preview is partial, never
     null — sheet 0 only, so the evalScript payload stays bounded
     while a large order still gets a map and an arrange button. */
  var partial = packed.placements.length > 120;
  var sheets = [], si, pi;
  for (si = 0; si < packed.sheets.length; si++) {
    /* v3.9.62 (Block arrange): a canvas (reuse-artboard) sheet carries
       "c":1, so the panel knows sheet 1 is the artboard, not a fabric
       piece, and never offers to arrange it. */
    sheets.push('{"w":' + (packed.sheets[si].w / 72).toFixed(1) + ',"h":' + (packed.sheets[si].h / 72).toFixed(1) + (packed.sheets[si].canvas ? ',"c":1' : '') + '}');
  }
  var parts = [];
  for (pi = 0; pi < packed.placements.length; pi++) {
    var pl = packed.placements[pi];
    if (partial && pl.sheet !== 0) continue;
    var pc = pieces[pl.piece];
    if (!pc) return null;
    var sz = "?";
    if (roster && pc.player != null && roster[pc.player] && roster[pc.player].size) sz = roster[pc.player].size;
    /* v3.9.62 (Block arrange): "i" is the host piece index — the stable
       identity the panel sends back in the arrangement; "r" is the
       rotated flag and "t" the Classic strip flag (1/0), so the panel
       knows which pieces may turn and which are strip bodies. */
    parts.push('{"s":' + pl.sheet + ',"x":' + (pl.x / 72).toFixed(1) + ',"y":' + (pl.y / 72).toFixed(1) +
      ',"w":' + (pl.w / 72).toFixed(1) + ',"h":' + (pl.h / 72).toFixed(1) + ',"k":"' + pc.kind + '","z":"' + m1JsonEscape(sz) + '","l":"' + m1JsonEscape(pc.label || "") + '","i":' + pl.piece + ',"r":' + (pl.rotated ? 1 : 0) + ',"t":' + (pl.strip ? 1 : 0) + '}');
  }
  if (partial) return '{"partial":1,"total":' + packed.placements.length + ',"sheets":[' + sheets.join(",") + '],"pieces":[' + parts.join(",") + ']}';
  return '{"sheets":[' + sheets.join(",") + '],"pieces":[' + parts.join(",") + ']}';
}

// ===== END SECTION: Engines (Classic / Canvas / Max Fill) =====
// ===== SECTION: Per-sheet player assignment =====
// ---- v3.8.11 (H3, Feature 2): per-sheet player assignment ----------------
// Manual Review groups the commented players by the page their pieces
// landed on, so the host must report it: for each sheet, the expanded
// roster indices of the players with pieces on it, and the piece kinds
// on it (a sheet holding only PANT/TROUSER pieces is a pant page,
// "PANT_01"). Built by hand as a JSON string — the host never calls
// JSON.stringify itself (ES3 polyfill rule, v3.8.2). Kinds are constants
// from m1BuildPieces, so no escaping is needed for them.
function m1SheetPlayersJson(run) {
  var bySheet = {}, order = [];
  for (var i = 0; i < run.packed.placements.length; i++) {
    var pl = run.packed.placements[i], pc = run.pieces[pl.piece];
    var sh = pl.sheet;
    /* v3.10.69 (H6-H5, section audit): remainder sleeves are filed by
       remainder-file stem, not skipped — a sleeves-only run listed no
       players in Manual Review (sheetPlayersJson: []). The stem is
       already unique across split chunks (copyOffset shifts the
       copyIndex), so it cannot collide the way a body-page number
       would (v3.9.19). Body sheets keep their 1-based number; the
       stem is emitted as the "sheet" value below. */
    if (!bySheet[sh]) { bySheet[sh] = { players: [], kinds: [] }; order.push(sh); }
    if (bySheet[sh].players.indexOf(pc.player) < 0) bySheet[sh].players.push(pc.player);
    if (bySheet[sh].kinds.indexOf(pc.kind) < 0) bySheet[sh].kinds.push(pc.kind);
  }
  order.sort(function (a, b) { return a - b; });
  var parts = [];
  for (var k = 0; k < order.length; k++) {
    var e = bySheet[order[k]];
    var kindsJson = e.kinds.map(function (kd) { return '"' + kd + '"'; }).join(",");
    var stem69 = m1RemainderStem(run.packed.sheets, order[k]);
    var sheetVal69 = stem69 ? ('"' + stem69 + '"') : (order[k] + 1);
    parts.push('{"sheet":' + sheetVal69 + ',"players":[' + e.players.join(",") + '],"kinds":[' + kindsJson + ']}');
  }
  return "[" + parts.join(",") + "]";
}
// ===== END SECTION: Per-sheet player assignment =====
// ===== SECTION: Media Control rendering + accessories plan =====
// ---- v3.8.85 (S4-M8): Media Control rendering ---------------------------
// The bug: readOptions() sent `media: mediaSettings` to the host, but the
// host read only `data.mediaGapIn` — the collar/neck/cuff/rib values were
// recorded for the shop's reference and never rendered: no accessories
// sheet, no solid block, and no collar-length field existed at all.
// Video 1 proves what the rendering is (full-analysis-2026-11-20.md:162,
// 192-193): Collar = 50 in of solid-colour fabric becomes a solid block
// 63.3 in (the roll/media width) x 50 in (the collar length) on its own
// sheet, exported as a separate ACCESSORIES_1.eps, and the output nesting
// includes "solid blocks filling gaps". What M1 renders, faithfully:
//   - the collar length (new panel field, inches) becomes a solid block
//     the full roll width wide and the collar length tall, at the top-left
//     of an accessories sheet appended AFTER the player sheets. A collar
//     longer than one sheet (60 in) is sliced across consecutive
//     accessories sheets (60 + 60 + remainder) — the same rectangle,
//     cut by the sheet edge, never re-sized.
//   - collar/neck/cuff/rib quantities are recorded as labelled counts on
//     the first accessories sheet, in the run log, the run message and
//     the Production_Report. Their piece SIZES were never demonstrated
//     (the video never shows a neck/cuff/rib piece being cut), so the
//     quantities are counts, not drawn cut pieces — drawing them would
//     invent fabric behaviour (see WORKLOG).
//     v3.9.30 (accessories empty, test 2): quantities WITHOUT a collar
//     length create NO sheet at all — the only fabric an accessories
//     sheet ever draws is the collar solid, and with collarIn 0 there
//     is none. The plan stays non-null (sheets 0) so the quantities
//     are still reported everywhere as "quantities only — no fabric
//     sheet", but no ACCESSORIES_1 sheet is created, drawn or
//     exported, and no sheet count, file list or yard total includes
//     one. A run with no Media Control values at all still has a null
//     plan, exactly as before.
//   - the solid's colour: the video's solid is black, and the original
//     picks it from a colour source M1 has no picker for — so the solid
//     is black and the log says so; check the colour before printing.
// What is NOT built (see WORKLOG): solid gap-fill blocks ON the player
// sheets. The video shows one black rectangle at the right of 03_MAX and
// the narrator says empty space "has already been used", but no rule is
// demonstrated for which gaps get filled or how big the fill is —
// filling arbitrary gaps would change the nesting math and the sheet
// counts and invent fabric behaviour. The collar solid is the
// demonstrated rendering; the gap-fill rule is not.
// Safety rules, all kept: the solid is a placed rectangle, not a player
// piece — it adds no placement, no panel and no player (totalPanels,
// renderedPlayers and the fabric estimate are unchanged; the fabric
// estimate path — DryRun/Simulate — never sees the accessories sheets,
// because they are appended in m1PackInternal, not in m1PackPieces).
// Player-sheet counts stay player-sheet counts everywhere they are
// reported (Pack/Draw/Export/Run JSON "sheets", the run message, the
// production report): the accessories sheets ride along in
// packed.sheets (so the grid, the artboard loop and the export loops
// place, draw and export them with no special-casing) and are reported
// separately as "accessoriesSheets" + the "accessories" JSON + the
// " Accessories: …" sentence. A run with no Media Control values set
// gets no accessories sheet at all — the plan is null and every
// reporting path is byte-identical to v3.8.84.
function m1AccessoriesPlan(data, rollW, sheetH) {
  var m = (data && data.media && typeof data.media === "object") ? data.media : null;
  if (!m) return null;
  var collarIn = parseFloat(m.collarIn);
  if (isNaN(collarIn)) collarIn = 0;
  /* v3.10.95 (H3-P3-6, section audit): the clamp follows the validation
     range (0–220 in, the sheet-length HARD MAX) — a stored value outside
     it can never disagree with validation. 220 in of collar solid already
     holds far more collars than a run needs; the cap only catches a
     mistyped length. */
  collarIn = Math.max(0, Math.min(220, collarIn));
  function accQty(v) { var n = parseInt(v, 10); return (isNaN(n) || n < 0) ? 0 : Math.min(99, n); }
  var plan = { collarIn: collarIn, collarQty: accQty(m.collarQty), neckQty: accQty(m.neckQty), cuffQty: accQty(m.cuffQty), ribQty: accQty(m.ribQty) };
  if (plan.collarIn <= 0 && !plan.collarQty && !plan.neckQty && !plan.cuffQty && !plan.ribQty) return null;
  var solidH = plan.collarIn * 72;
  /* v3.9.30 (accessories empty, test 2): the collar solid is the ONLY
     fabric an accessories sheet ever draws — cuff/rib/neck quantities
     are counts, never drawn cut pieces. With collarIn 0 there is no
     solid to draw, so the plan carries ZERO sheets: the old code forced
     1 sheet here, which Pack then built 220 in tall, Draw labelled as
     a solid block, and Export saved as a label-only ACCESSORIES_1.eps
     (655 x 11 pt of text on a 4320 x 15840 pt artboard). The plan
     stays non-null so the quantities are still reported — as
     quantities only, with no fabric sheet (m1AccessoriesDetail). */
  plan.sheets = solidH > 0 ? Math.max(1, Math.ceil(solidH / sheetH)) : 0;
  plan.solidW = rollW;
  plan.solidH = solidH;
  var rollIn = m1FabricWidthIn(data);
  var labels = [];
  if (plan.collarIn > 0) labels.push("ACCESSORIES \u2014 collar solid " + rollIn + " x " + plan.collarIn + " in (black \u2014 check the colour before printing)");
  var counts = [];
  if (plan.collarQty) counts.push("Collar x" + plan.collarQty);
  if (plan.neckQty) counts.push("Neck x" + plan.neckQty);
  if (plan.cuffQty) counts.push("Cuff x" + plan.cuffQty);
  if (plan.ribQty) counts.push("Rib x" + plan.ribQty);
  if (counts.length) labels.push(counts.join(" | "));
  plan.labels = labels;
  return plan;
}
function m1PlayerSheetCount(sheets) { var n = 0; for (var i = 0; i < sheets.length; i++) if (!sheets[i].accessories && !sheets[i].remainder) n++; return n; }
/* v3.10.104 (DC-P2-8, deep check): player sheets that are NEW — the
   canvas (reused-artboard) sheet takes no grid cell, so the refusal
   breakdown must count only these, or it sums one more than the run
   needs. */
function m1NewPlayerSheetCount(sheets) { var n = 0; for (var i = 0; i < sheets.length; i++) if (!sheets[i].accessories && !sheets[i].remainder && !sheets[i].canvas) n++; return n; }
function m1PlayerSheetNumber(sheets, idx) { var n = 0; for (var i = 0; i <= idx; i++) if (!sheets[i].accessories && !sheets[i].remainder) n++; return n; }
function m1AccessoriesSheetCount(sheets) { var n = 0; for (var i = 0; i < sheets.length; i++) if (sheets[i].accessories) n++; return n; }
// v3.9.18 (Category D): a sheet is only as tall as its packed content.
// The packers fill sheets up to the sheet-length cap, but the artboard /
// fresh-document height is the calculated usedH, capped at the setting —
// the original's 03_L_M artboard is 212.64 in for 212.08 in of content,
// not the 220 cap. A canvas (reuse-artboard) sheet keeps its artboard
// height, and a sheet with no content keeps the cap height (it is never
// drawn at zero height).
function m1SizeSheetsToContent(sheets) {
  for (var i = 0; i < sheets.length; i++) {
    var s = sheets[i];
    if (!s.canvas && s.usedH > 0) s.h = s.usedH;
  }
}
// v3.9.18 (Category D): the original's sheet naming. Nesting and Classic
// name a sheet by the size group actually on it (01_2XL, 02_XL, 03_L_M,
// 04_L_M — the original's Nesting set; 01_2XL, 02_XL, 03_L, 04_M for
// Classic); v3.10.29 (W4): Canvas does too — a Canvas sheet is named by
// the sizes it includes (01_L_M, 02_M_XL), because Canvas works one size
// after another and shares sheets across sizes, so the size label is
// what tells the files apart (01_CANVAS was the mode name before W4,
// and survives only as the fallback for a Canvas sheet carrying no
// player sizes). Max Fill still names a sheet by the mode (01_MAX).
// The number is the player-sheet number, two digits, continuing
// across split chunks by sheetOffset. Accessories keep ACCESSORIES_1.
// The size label lists the sheet's distinct player sizes, largest first
// in canonical order; the original writes the digit forms for the big X
// sizes (2XL, not XXL), so the label does too. The legacy EPS/AI single
// file keeps the plain <base> name — it never used the -sheet-N pattern —
// and PDF keeps <base>-<artboard name> (its names follow the artboard
// names, which stay "M1 Sheet N").
var M1_SIZE_ORDER = ["1Y", "2Y", "3Y", "4Y", "5Y", "6Y", "7Y", "8Y", "9Y", "10Y", "11Y", "12Y", "13Y", "14Y",
  "XS", "S", "M", "L", "XL", "XXL", "XXXL", "XXXXL", "5XL", "6XL"];
var M1_SIZE_FILE_NAME = { "XXL": "2XL", "XXXL": "3XL", "XXXXL": "4XL" };
function m1SheetSizeLabel(run, sheets, idx) {
  var packed = run && run.packed, pieces = run && run.pieces, roster = run && run.data && run.data.roster;
  if (!packed || !packed.placements || !pieces || !roster) return "";
  var seen = {}, i, j, k;
  for (i = 0; i < packed.placements.length; i++) {
    var pl = packed.placements[i];
    if (pl.sheet !== idx) continue;
    var pc = pieces[pl.piece];
    if (!pc || pc.player == null) continue;
    var player = roster[pc.player];
    if (!player || !player.size) continue;
    seen[m1NormSize(player.size)] = true;
  }
  var sizes = [];
  for (j = M1_SIZE_ORDER.length - 1; j >= 0; j--) if (seen[M1_SIZE_ORDER[j]]) sizes.push(M1_SIZE_FILE_NAME[M1_SIZE_ORDER[j]] || M1_SIZE_ORDER[j]);
  /* A size the canonical list never heard of still names itself, so the
     stem is never empty for a sheet that has players on it. */
  for (k in seen) if (M1_SIZE_ORDER.indexOf(k) < 0) sizes.push(k);
  return sizes.join("_");
}
// ---- m1SheetStem (replace the whole function — live signature kept:
// run, sheets, idx, base, sheetOffset) ----
function m1SheetStem(run, sheets, idx, base, sheetOffset) {
  var sh = sheets[idx];
  /* v3.9.19 (Category D): remainder sheets are named by their stem —
     they are not player sheets and never consume a player-sheet number
     (the same rule as accessories, v3.8.82). */
  if (sh.remainder) return m1RemainderStem(sheets, idx);
  if (sh.accessories) return "ACCESSORIES_" + sh.accIndex;
  var n = m1PlayerSheetNumber(sheets, idx) + (sheetOffset || 0);
  var nn = (n < 10 ? "0" : "") + n;
  var eng = (run && run.data) ? m1NormalizeEngine(run.data) : "classic";
  /* v3.10.29 (W4): Canvas names a sheet by the sizes on it (01_L_M),
     like Nesting and Classic — the mode name 01_CANVAS survives only
     for a Canvas sheet carrying no player sizes (a sheet with no
     placements, which a real run never produces). */
  if (eng === "canvas") { var labelC = m1SheetSizeLabel(run, sheets, idx); return labelC ? (nn + "_" + labelC) : (nn + "_CANVAS"); }
  if (eng === "maxfill") return nn + "_MAX";
  var label = m1SheetSizeLabel(run, sheets, idx);
  return label ? (nn + "_" + label) : ("" + nn);
}
function m1AccessoriesDetail(run) {
  var p = run.accessories;
  if (!p) return "";
  var bits = [];
  if (p.collarIn > 0) bits.push("collar solid " + m1FabricWidthIn(run.data) + " x " + p.collarIn + " in");
  if (p.collarQty) bits.push("Collar x" + p.collarQty);
  if (p.neckQty) bits.push("Neck x" + p.neckQty);
  if (p.cuffQty) bits.push("Cuff x" + p.cuffQty);
  if (p.ribQty) bits.push("Rib x" + p.ribQty);
  if (!bits.length) return "";
  /* v3.9.30 (accessories empty): no collar length means no fabric
     sheet at all — the quantities are reported as counts only, with
     no ACCESSORIES_1 name attached, so no report, log line or run
     message can claim a sheet exists. */
  if (!p.sheets) return bits.join(", ") + " (quantities only \u2014 no fabric sheet)";
  var names = [];
  for (var i = 1; i <= p.sheets; i++) names.push("ACCESSORIES_" + i);
  return p.sheets + " accessories sheet" + (p.sheets > 1 ? "s" : "") + " (" + names.join(", ") + ") \u2014 " + bits.join(", ");
}
function m1AccessoriesSummary(run) {
  var d = m1AccessoriesDetail(run);
  return d ? " Accessories: " + d + "." : "";
}
function m1AccessoriesJson(run) {
  var p = run.accessories;
  if (!p) return "null";
  return '{"sheets":' + p.sheets + ',"collarIn":' + p.collarIn + ',"collarQty":' + p.collarQty + ',"neckQty":' + p.neckQty + ',"cuffQty":' + p.cuffQty + ',"ribQty":' + p.ribQty + '}';
}
/* v3.9.19 (Category D): remainder sheets. The original's Classic set
   segregates its sleeves into separate files — SLEEVE_HALF_*COPY sheets
   of 6 sleeves (3 across x 2 rows) plus one SLEEVE_MIX_REMAINDER_01 for
   the final pair (2 across x 1 row); 5 COPY sheets + 1 remainder = the
   10-sheet / 32-sleeve reconciliation (12.25 yd fits to 0.06 in). */
function m1RemainderSheetCount(sheets) { var n = 0; for (var i = 0; i < sheets.length; i++) if (sheets[i].remainder) n++; return n; }
function m1RemainderSheetsList(sheets) { var out = []; for (var i = 0; i < sheets.length; i++) if (sheets[i].remainder) out.push(sheets[i]); return out; }
function m1RemainderStem(sheets, idx) {
  var sh = sheets[idx];
  if (!sh || !sh.remainder) return null;
  /* v3.10.106 (DC-P2-16, deep check): a remainder sheet holding no sleeve is not a sleeve copy — it used to be stemmed SLEEVE_* anyway, so the run reported sleeves that do not exist. Only a sheet whose sleeve count is exactly 0 takes the plain REMAINDER stem; a sheet without a count keeps the old stem. */
  if (sh.sleeveCount === 0) {
    if (sh.remainder === "MIX") { var n0 = sh.copyIndex || 1; return "REMAINDER_MIX_" + (n0 < 10 ? "0" : "") + n0; }
    var kind0 = sh.remainder === "FULL" ? "FULL" : "HALF";
    return "REMAINDER_" + kind0 + "_" + (sh.copyIndex || 1) + "COPY";
  }
  if (sh.remainder === "MIX") { var n = sh.copyIndex || 1; return "SLEEVE_MIX_REMAINDER_" + (n < 10 ? "0" : "") + n; }
  var kind = sh.remainder === "FULL" ? "FULL" : "HALF";
  return "SLEEVE_" + kind + "_" + (sh.copyIndex || 1) + "COPY";
}
function m1RemainderObject(run) {
  var packed = (run && run.packed) || null;
  if (!packed || !packed.sheets) return null;
  var list = m1RemainderSheetsList(packed.sheets);
  if (!list.length) return null;
  var names = [], sleeves = 0;
  for (var i = 0; i < list.length; i++) { names.push(m1RemainderStem(packed.sheets, list[i].index)); sleeves += list[i].sleeveCount || 0; }
  return { sheets: list.length, sleeves: sleeves, names: names };
}
/* The detail string, mirroring m1AccessoriesDetail: "6 sheets, 32
   sleeves (SLEEVE_HALF_1COPY, …, SLEEVE_MIX_REMAINDER_01)", or "" when
   the run has no remainder sheets. */
function m1RemainderDetail(run) {
  var d = m1RemainderObject(run);
  if (!d) return "";
  return d.sheets + " sheet" + (d.sheets === 1 ? "" : "s") + ", " + d.sleeves + " sleeve" + (d.sleeves === 1 ? "" : "s") + " (" + d.names.join(", ") + ")";
}
function m1RemainderSummary(run) {
  var d = m1RemainderDetail(run);
  return d ? " Remainder: " + d + "." : "";
}
function m1RemainderJsonParts(sheets, sleeves, halfCopies, fullCopies, mixSheets, names) {
  var namesJson = [];
  for (var i = 0; i < names.length; i++) namesJson.push('"' + names[i] + '"');
  return '{"sheets":' + sheets + ',"sleeves":' + sleeves + ',"halfCopies":' + halfCopies + ',"fullCopies":' + fullCopies + ',"mixSheets":' + mixSheets + ',"names":[' + namesJson.join(",") + ']}';
}
function m1RemainderJson(run) {
  var d = m1RemainderObject(run);
  if (!d) return "null";
  var packed = run.packed, half = 0, full = 0, mix = 0;
  for (var i = 0; i < packed.sheets.length; i++) {
    var s = packed.sheets[i];
    if (!s.remainder) continue;
    if (s.remainder === "HALF") half++;
    else if (s.remainder === "FULL") full++;
    else mix++;
  }
  return m1RemainderJsonParts(d.sheets, d.sleeves, half, full, mix, d.names);
}
/* The per-kind copy maxima of a packed run (0 when the kind is absent)
   — the split planner reads the last fitting candidate's maxima and
   subtracts the offset it passed in, which gives the chunk's own
   counts. COPY and MIX numbers both count SHEETS (v3.9.71, deep audit
   A2 — a COPY group split across sheets takes one number per sheet, so
   the maxima are sheet counts, and the next chunk continues from them
   exactly as it did when one number meant one group). */
function m1RemainderCopyMax(packed) {
  var max = { half: 0, full: 0, mix: 0 };
  for (var i = 0; i < packed.sheets.length; i++) {
    var s = packed.sheets[i];
    if (!s.remainder) continue;
    var k = s.remainder === "HALF" ? "half" : (s.remainder === "FULL" ? "full" : "mix");
    if ((s.copyIndex || 0) > max[k]) max[k] = s.copyIndex;
  }
  return max;
}

/* v3.9.19 (Category D): Classic's leftover sleeves, packed the way the
   original packs them — separate remainder files, not sleeves on the body
   sheets. COPY sheets take 6 sleeves of ONE kind (the kind is in the
   name); the leftovers of both kinds share the one MIX remainder file
   (that is why it is MIX). The remainder sleeves sit at NATIVE 300 dpi,
   not table size — half 5311 x 2579 px = 17.7 x 8.6 in, full
   5311 x 7641 px = 17.7 x 25.5 in (Classic report §5, §12) — so in
   rectangle mode the placed size is the native size, overriding the table
   size; in design mode the piece's own size IS its native size (the
   design's scaled size, as packed) and is kept. Full sleeves are placed
   axis-aligned, NOT rotated ~±10.5° the way the original nests them in
   the MIX remainder (M1's draw is axis-aligned only) — a deliberate
   difference, recorded in WORKLOG. Numbering continues across split
   chunks by copyStart ({half, full, mix} counts from earlier chunks;
   absent means 0): COPY numbers count SHEETS, like MIX (v3.9.71, deep
   audit A2 — a COPY group split across sheets used to share one number
   and one stem; each sheet now takes the next number, so a split group
   numbers one after another). A sheet is never taller than the
   sheet-length setting — a group that would overflow it starts a new
   sheet (in practice a half COPY is 17.7 in and a full COPY 51.4 in, so
   at the 60–220 in settings a group never splits; the split only fires
   at a very short sheet length). */
function m1ClassicRemainderPack(sleeveIdx, pieces, roster, rollW, sheetH, gap, designMode, copyStart, marginLeft, marginTop) {
  /* v3.10.119 (re-pass P3-8 — remainder margins): remainder rows start
     at the Top/Left margins (ml/mt), not the sheet origin — every new
     sheet resets to them, the across counts use the usable width
     (roll minus the Left margin), and the row-fit checks count the
     Top margin, so a row that fits no sheet WITH the margin refuses
     instead of landing at the sheet edge. */
  var PT = 72;
  /* v3.10.41 (H6-B1, section audit): gap may be the per-side gaps object
     (Right = horizontal pitch between sleeves in a row and in the
     across count, Bottom = vertical pitch between rows) or the legacy
     single number (the same gap both ways). */
  var gapR = (gap && typeof gap === "object") ? (gap.right || 0) : (gap || 0);
  var gapB = (gap && typeof gap === "object") ? (gap.bottom || 0) : (gap || 0);
  var ml = marginLeft || 0, mt = marginTop || 0;
  function sleeveKind(pi) {
    var pc = pieces[pi];
    if (pc.slot === "full") return "FULL";
    var pl = roster ? roster[pc.player] : null;
    if (pl && pl.sleeve === "Full") return "FULL";
    return "HALF";
  }
  function nativeSize(pi) {
    var pc = pieces[pi];
    /* v3.10.45 (H3-RIB, section audit): only SLEEVE pieces are re-sized
       to the native sleeve dims — a RIB / unknown-role piece the strip
       packer sent here keeps its own size in both modes (before, a
       non-design RIB would have been packed at sleeve size). */
    if (designMode || pc.kind !== "SLEEVE") return { w: pc.w, h: pc.h };
    if (sleeveKind(pi) === "FULL") return { w: M1_NATIVE_SLEEVE_W_IN * PT, h: M1_NATIVE_SLEEVE_FULL_H_IN * PT };
    return { w: M1_NATIVE_SLEEVE_W_IN * PT, h: M1_NATIVE_SLEEVE_HALF_H_IN * PT };
  }
  /* v3.10.42 (H6-C2, section audit): a single row taller than the sheet
     cannot be split — a sleeve is one piece — so the run refuses with a
     plain message instead of placing it overflowing the sheet-length
     cap. Before, a 25.47 in Full sleeve on a 24 in sheet bottomed at
     25.47 in on every remainder sheet, and m1SizeSheetsToContent sized
     the artboard past the user's setting. The strip packer refuses
     oversize bodies the same way; this is the remainder packer's
     equivalent. A row exactly sheetH tall still fits (the split check
     below only fires past the cap). */
  var remError = null;
  /* v3.10.45 (H3-RIB, section audit): label names the kind of the
     tallest piece in the row when it is not a sleeve ("RIB", "PIECE")
     — a RIB taller than the sheet is refused as a RIB piece, not as a
     sleeve. Sleeve rows pass no label and keep the exact old wording. */
  function tooTallMsg(kind, rowH, label) {
    /* v3.10.131 (fourth re-pass P3-5): the row fits the sheet bare but
       the Top margin pushes it over (rowH + mt > sheetH with rowH <=
       sheetH) — the old message claimed the sleeve was taller than the
       sheet, which is false. Name the margin; the genuinely-too-tall
       case keeps the old message. */
    if (rowH <= sheetH) {
      var topIn131 = (mt / PT).toFixed(1).replace(/\.0$/, "");
      if (label) return "A " + label + " piece is " + (rowH / PT).toFixed(2) + " in tall, does not fit a " + (sheetH / PT) + " in sheet with a " + topIn131 + "-in top margin even alone — lengthen the sheet.";
      var msg131 = "A " + (kind === "FULL" ? "Full" : "Half") + " sleeve is " + (rowH / PT).toFixed(2) + " in tall, does not fit a " + (sheetH / PT) + " in sheet with a " + topIn131 + "-in top margin even alone — lengthen the sheet";
      if (kind === "FULL") msg131 += " or use Half sleeves";
      return msg131 + ".";
    }
    if (label) return "A " + label + " piece is " + (rowH / PT).toFixed(2) + " in tall, taller than a " + (sheetH / PT) + " in sheet even alone — lengthen the sheet.";
    var msg = "A " + (kind === "FULL" ? "Full" : "Half") + " sleeve is " + (rowH / PT).toFixed(2) + " in tall, taller than a " + (sheetH / PT) + " in sheet even alone — lengthen the sheet";
    if (kind === "FULL") msg += " or use Half sleeves";
    return msg + ".";
  }
  /* v3.10.103 (DC-P1-3, deep check): the width twin of H6-C2 — the
     height refusal above catches a row taller than the sheet, but
     nothing checked width, so a piece wider than the roll was placed
     straight at x=0, hanging off the sheet edge, and the run reported
     success. A piece wider than the roll can never fit — the remainder
     packer never rotates — so it refuses here, in the same plain words
     as the height refusal. A piece exactly the roll wide still fits
     (the check below fires only past it). */
  function tooWideMsg(kind, w, label) {
    /* v3.10.131 (fourth re-pass P3-6): the sleeve fits the roll bare
       but the Left margin pushes it over (w + ml > rollW with w <=
       rollW) — the old message claimed it was wider than the roll,
       which is false. Name the margin; the genuinely-too-wide case
       keeps the old message. */
    if (w <= rollW) {
      var leftIn131 = (ml / PT).toFixed(1).replace(/\.0$/, "");
      if (label) return "A " + label + " piece is " + (w / PT).toFixed(2) + " in wide, does not fit a " + (rollW / PT) + "-in roll with a " + leftIn131 + "-in left margin even alone — narrow the piece or widen the roll.";
      return "A " + (kind === "FULL" ? "Full" : "Half") + " sleeve is " + (w / PT).toFixed(2) + " in wide, does not fit a " + (rollW / PT) + "-in roll with a " + leftIn131 + "-in left margin even alone — narrow the sleeve or widen the roll.";
    }
    if (label) return "A " + label + " piece is " + (w / PT).toFixed(2) + " in wide, wider than a " + (rollW / PT) + " in roll even alone — narrow the piece or widen the roll.";
    return "A " + (kind === "FULL" ? "Full" : "Half") + " sleeve is " + (w / PT).toFixed(2) + " in wide, wider than a " + (rollW / PT) + " in roll even alone — narrow the sleeve or widen the roll.";
  }
  var half = [], full = [];
  for (var i = 0; i < sleeveIdx.length; i++) {
    if (sleeveKind(sleeveIdx[i]) === "FULL") full.push(sleeveIdx[i]);
    else half.push(sleeveIdx[i]);
  }
  var sheets = [], placements = [];
  var startHalf = (copyStart && copyStart.half) || 0, startFull = (copyStart && copyStart.full) || 0, startMix = (copyStart && copyStart.mix) || 0;
  var copyHalf = startHalf, copyFull = startFull, mixNo = startMix;
  function newSheet(kind) {
    sheets.push({ index: sheets.length, canvas: false, w: rollW, h: sheetH, panels: 0, area: 0, usedH: 0, artboardIndex: -1,
      remainder: kind, copyIndex: 0, sleeveCount: 0 });
    return sheets.length - 1;
  }
  function placeOn(si, pi, x, y, w, h) {
    placements.push({ piece: pi, sheet: si, x: x, y: y, w: w, h: h, rotated: false });
    var s = sheets[si];
    s.panels++; s.area += w * h;
    if (y + h > s.usedH) s.usedH = y + h;
  }
  // Place one row of sleeves at (x 0, y yy), as many as fit across.
  // Returns the y the next row starts at.
  function placeRow(si, list, from, across, yy) {
    var rowH = 0, xx = ml;
    for (var q = from; q < Math.min(from + across, list.length); q++) {
      var ns = nativeSize(list[q]);
      placeOn(si, list[q], xx, yy, ns.w, ns.h);
      xx += ns.w + gapR;
      if (ns.h > rowH) rowH = ns.h;
    }
    return yy + rowH + gapB;
  }
  function maxWIn(list) { var m = 0; for (var g = 0; g < list.length; g++) { var w = nativeSize(list[g]).w; if (w > m) m = w; } return m; }
  // COPY sheets: 6 of one kind. The sheet's rows are as many across as
  // the roll holds (3 at the usual rolls); a group that would overflow
  // the sheet-length setting continues on a fresh sheet of the same kind.
  // v3.9.71 (deep audit A2): every sheet takes the NEXT copy number —
  // the MIX pattern, a per-sheet number — so a split group's sheets
  // never share a stem (the old code gave every sheet of a group the
  // group's one number, SLEEVE_HALF_1COPY twice, and the counts loop
  // below gave each of them the group's 6 sleeves).
  function packCopies(list, kind) {
    var n = 0;
    while (list.length - n >= 6) {
      var group = list.slice(n, n + 6);
      var across = Math.max(1, Math.min(3, Math.floor((rollW - ml + gapR) / (maxWIn(group) + gapR))));
      var si = newSheet(kind);
      sheets[si].copyIndex = (kind === "FULL" ? ++copyFull : ++copyHalf);
      var yy = mt, done = 0;
      while (done < group.length) {
        var rowH = 0, rowLabel = null;
        for (var q = done; q < Math.min(done + across, group.length); q++) { var h = nativeSize(group[q]).h; if (h > rowH) { rowH = h; rowLabel = (pieces[group[q]].kind !== "SLEEVE") ? pieces[group[q]].kind : null; } }
        if (rowH + mt > sheetH) { remError = tooTallMsg(kind, rowH, rowLabel); return null; }
        if (yy > mt && yy + rowH > sheetH) { si = newSheet(kind); sheets[si].copyIndex = (kind === "FULL" ? ++copyFull : ++copyHalf); yy = mt; }
        yy = placeRow(si, group, done, across, yy);
        done += Math.min(across, group.length - done);
      }
      n += 6;
    }
    return list.slice(n);
  }
  /* v3.10.103 (DC-P1-3, deep check): width guard — every piece the
     remainder packer is about to place is checked against the roll
     first, COPY and MIX alike, so a too-wide piece refuses before
     any placement instead of landing off the edge. */
  for (var wi = 0; wi < sleeveIdx.length; wi++) {
    var nw = nativeSize(sleeveIdx[wi]);
    /* v3.10.145 (eighth re-pass CSV P3-3): nativeSize re-sizes a
       rectangle-mode SLEEVE piece to the fixed native dims before any
       guard sees it, so a finite-huge sleeve (999999 / 1e308 in the
       ratio table) read as 17.7 in wide and sailed through the width
       and height guards while Nesting, Canvas and Max Fill refused
       the identical payload. Check the TRUE size first: a sleeve
       that fits no sheet in either orientation refuses here with the
       fits-alone message, like the other engines. Design-mode pieces
       and non-sleeve pieces keep their own size already, so the
       check only runs where nativeSize would have hidden the true
       size. The remainder packer never rotates, but the test is
       rotation-tolerant — a sleeve that fits only rotated is still
       packed at native size, exactly as before. The w/h guard skips
       pieces carrying no dims at all (the direct-call tests build
       dim-less sleeves, which the old code packed at native size) —
       a piece with no size to check is not a too-big piece. */
    var pcWi145 = pieces[sleeveIdx[wi]];
    if (!designMode && pcWi145.kind === "SLEEVE" && pcWi145.w > 0 && pcWi145.h > 0 && !((pcWi145.w <= rollW && pcWi145.h <= sheetH) || (pcWi145.h <= rollW && pcWi145.w <= sheetH))) return { sheets: [], placements: [], fabricInPt: 0, error: m1FitsAloneMessage(pcWi145, rollW, sheetH, true) };
    if (nw.w + ml > rollW) {
      var wl = (pieces[sleeveIdx[wi]].kind !== "SLEEVE") ? pieces[sleeveIdx[wi]].kind : null;
      return { sheets: [], placements: [], fabricInPt: 0, error: tooWideMsg(sleeveKind(sleeveIdx[wi]), nw.w, wl) };
    }
  }
  var leftHalf = packCopies(half, "HALF");
  if (remError) return { sheets: [], placements: [], fabricInPt: 0, error: remError };
  var leftFull = packCopies(full, "FULL");
  if (remError) return { sheets: [], placements: [], fabricInPt: 0, error: remError };
  // MIX remainder: every leftover sleeve, both kinds, 2 across.
  var left = leftHalf.concat(leftFull);
  if (left.length) {
    var acrossM = Math.max(1, Math.min(2, Math.floor((rollW - ml + gapR) / (maxWIn(left) + gapR))));
    var mi = newSheet("MIX");
    sheets[mi].copyIndex = ++mixNo;
    var yy2 = mt, done2 = 0;
    while (done2 < left.length) {
      var rowH2 = 0, rowKind2 = "HALF", rowLabel2 = null;
      for (var q2 = done2; q2 < Math.min(done2 + acrossM, left.length); q2++) { var h2 = nativeSize(left[q2]).h; if (h2 > rowH2) { rowH2 = h2; rowKind2 = sleeveKind(left[q2]); rowLabel2 = (pieces[left[q2]].kind !== "SLEEVE") ? pieces[left[q2]].kind : null; } }
      if (rowH2 + mt > sheetH) { remError = tooTallMsg(rowKind2, rowH2, rowLabel2); break; }
      if (yy2 > mt && yy2 + rowH2 > sheetH) { mi = newSheet("MIX"); sheets[mi].copyIndex = ++mixNo; yy2 = mt; }
      yy2 = placeRow(mi, left, done2, acrossM, yy2);
      done2 += Math.min(acrossM, left.length - done2);
    }
    if (remError) return { sheets: [], placements: [], fabricInPt: 0, error: remError };
  }
  // The sleeve count belongs to the SHEET, not to the group: a group
  // split across sheets by the sheet-length cap used to give every sheet
  // of the group the group's total (v3.9.71, deep audit A2 — 2 sheets of
  // a 6-sleeve group each read sleeveCount 6, summed 12 for 6 sleeves,
  // and m1RemainderObject/m1RemainderJson reported the 12). Each sheet
  // now carries only its own sleeves — its panels, placed on that sheet.
  /* v3.10.106 (DC-P2-16, deep check): the sleeve count is SLEEVE pieces only — panels counts every piece on the sheet, so a remainder sheet holding only a RIB and an unknown piece reported 2 sleeves. Count the SLEEVE-kind placements per sheet instead. */
  for (var cj = 0; cj < sheets.length; cj++) {
    var sc = 0;
    for (var pk = 0; pk < placements.length; pk++) {
      if (placements[pk].sheet === cj && pieces[placements[pk].piece] && pieces[placements[pk].piece].kind === "SLEEVE") sc++;
    }
    sheets[cj].sleeveCount = sc;
  }
  var fabric = 0;
  for (var fi = 0; fi < sheets.length; fi++) fabric += sheets[fi].usedH;
  return { sheets: sheets, placements: placements, fabricInPt: fabric, error: null };
}

/* v3.9.19 (Category D): the row/column-end filler. The original fills a
   leftover packing gap of >= 5 in with a solid black rectangle, sized to
   the gap and inset ~0.1 in (Nesting report §6). A gap counts only when
   BOTH its dimensions are >= 5 in — the original's fillers are never
   slivers (smallest measured dimension 6.71 in), and a tall thin sliver
   between two barely-overlapping pieces is not a gap the original
   fills. A filler is a drawn rectangle, not a piece: it adds no
   and it never changes fabric (it fills a gap inside the used height).
   It is computed at Draw time, not Pack time — no pack-time number
   depends on it, and the O(n^2) pair scan would otherwise be paid by
   Simulate and the split planner's tentative packs. Pure function: takes
   a packed result, attaches s.fillers (packer coords: x right, y down
   from the sheet top, points) to each player sheet. Accessories and
   remainder sheets are skipped — the accessories sheet carries the
   collar solid, and the remainder sheets are tight grids whose row-end
   remainder is an artefact of M1's fixed roll-width sheets (the
   original's sleeve files carry no filler). */
function m1ComputeFillers(packed) {
  var PT = 72, MIN = M1_FILLER_MIN_IN * PT, INSET = M1_FILLER_INSET_IN * PT;
  function overlaps(x, y, w, h, rects) {
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y) return true;
    }
    return false;
  }
  function insetRect(x, y, w, h) {
    var nx = x + INSET, ny = y + INSET, nw = w - 2 * INSET, nh = h - 2 * INSET;
    if (nw <= 0 || nh <= 0) return null;
    return { x: nx, y: ny, w: nw, h: nh };
  }
  function accept(s, rects, f) {
    if (!f) return;
    if (overlaps(f.x, f.y, f.w, f.h, s.fillers)) return; // never draw two fillers over the same gap
    s.fillers.push(f);
  }
  for (var si = 0; si < packed.sheets.length; si++) {
    var s = packed.sheets[si];
    s.fillers = [];
    if (s.accessories || s.remainder) continue;
    var rects = [];
    for (var pi = 0; pi < packed.placements.length; pi++) {
      var pl = packed.placements[pi];
      if (pl.sheet === si) rects.push(pl);
    }
    if (!rects.length) continue;
    // Row-end: group the placements by their y (a shelf row shares one
    // y; a bottom-left row starts at one y). The remainder of the row —
    // from the rightmost piece to the sheet edge, at the row's height —
    // is a filler when it is >= 5 in. The no-overlap guard is the safety
    // net: a bottom-left piece from a neighbouring y-band that reaches
    // into the candidate kills it, so a filler can never cover artwork.
    var rows = {}, rowOrder = [];
    for (var ri = 0; ri < rects.length; ri++) {
      var key = String(rects[ri].y);
      if (!rows[key]) { rows[key] = []; rowOrder.push(rects[ri].y); }
      rows[key].push(rects[ri]);
    }
    for (var rj = 0; rj < rowOrder.length; rj++) {
      var row = rows[String(rowOrder[rj])];
      var rowY = rowOrder[rj], rowH = 0, right = 0;
      for (var rk = 0; rk < row.length; rk++) {
        if (row[rk].h > rowH) rowH = row[rk].h;
        if (row[rk].x + row[rk].w > right) right = row[rk].x + row[rk].w;
      }
      var rem = s.w - right;
      if (rem >= MIN && rowH >= MIN) {
        var cand = { x: right, y: rowY, w: rem, h: rowH };
        if (!overlaps(cand.x, cand.y, cand.w, cand.h, rects)) accept(s, rects, insetRect(cand.x, cand.y, cand.w, cand.h));
      }
    }
    // Column-gap: for each pair where A ends above B and their x-ranges
    // overlap, the gap between them — spanning the x-intersection — is a
    // filler when it is >= 5 in tall. The guard disqualifies any pair
    // with a piece inside the candidate (so only truly neighbouring
    // pieces in a column qualify); a piece beside the gap, outside the
    // intersection, does not block it.
    for (var ai = 0; ai < rects.length; ai++) {
      var A = rects[ai];
      for (var bi = 0; bi < rects.length; bi++) {
        if (ai === bi) continue;
        var B = rects[bi];
        if (A.y + A.h > B.y) continue; // A must end at or above B's top
        var gapH = B.y - (A.y + A.h);
        if (gapH < MIN) continue;
        var ix0 = Math.max(A.x, B.x), ix1 = Math.min(A.x + A.w, B.x + B.w);
        if (ix1 - ix0 < MIN) continue; // the intersection is the filler's width — a sliver is not a gap
        var cand2 = { x: ix0, y: A.y + A.h, w: ix1 - ix0, h: gapH };
        if (overlaps(cand2.x, cand2.y, cand2.w, cand2.h, rects)) continue;
        accept(s, rects, insetRect(cand2.x, cand2.y, cand2.w, cand2.h));
      }
    }
  }
}
// ===== END SECTION: Media Control rendering + accessories plan =====
// ===== SECTION: Staged pipeline: pack =====
// ---- staged pipeline ------------------------------------------------------
// v3.9.43: one line naming the distinct per-player design scalings of a
// run — "Design scaling — Half design, master XL (measured 22.0 x 31.0
// in): M 0.92 x 0.95, XL 1.01 x 1.00; Full design: no master size —
// pieces used as drawn (1:1)". Pure except for reading the design
// objects. Returns null when design mode is off or no player has a
// design. Logged by m1PackInternal (real Pack only — DryRun/Simulate
// never call it), deduped per run entry by M1_SCALE_LOGGED like the
// strip-fallback line.
function m1DesignScaleSummary(data) {
  if (!data.design || !data.design.enabled) return null;
  var seen = {}, parts = [], i;
  for (i = 0; i < (data.roster || []).length; i++) {
    var pl = data.roster[i];
    if (m1PlayerSkip(pl, i, data)) continue;
    var slot = (pl.sleeve === "Full") ? "full" : "half";
    var dsg = slot === "full" ? data.design.full : data.design.half;
    if (!dsg) continue;
    var sc = null;
    try { sc = m1DesignScaleFor(dsg, pl.size); } catch (eSc) { continue; } // an unknown size throws at Pack, not here
    var key = slot + "|" + (sc.master || sc.reason) + "|" + pl.size;
    if (seen[key]) continue;
    seen[key] = true;
    parts.push({ slot: slot, master: sc.master, reason: sc.reason, target: pl.size, fx: sc.fx, fy: sc.fy });
  }
  if (!parts.length) return null;
  var bySlot = {};
  for (i = 0; i < parts.length; i++) { var pp = parts[i]; if (!bySlot[pp.slot]) bySlot[pp.slot] = []; bySlot[pp.slot].push(pp); }
  var chunks = [];
  for (var sl in bySlot) {
    var ps = bySlot[sl], head;
    if (ps[0].reason === "no-master") head = m1SlotName(sl) + " design: no master size — pieces used as drawn (1:1)";
    else if (ps[0].reason === "no-body") head = m1SlotName(sl) + " design: no body piece to measure — pieces used as drawn (1:1)";
    else {
      var dsg0 = sl === "full" ? data.design.full : data.design.half;
      var mb = m1DesignBodyPiece((dsg0 && dsg0.pieces) || []);
      var meas = mb.body ? ("measured " + (Math.round(mb.body.w / 72 * 10) / 10).toFixed(1) + " x " + (Math.round(mb.body.h / 72 * 10) / 10).toFixed(1) + " in") : "";
      head = m1SlotName(sl) + " design, master " + ps[0].master + (meas ? " (" + meas + ")" : "") + ": " + ps.map(function (q) { return q.target + " " + q.fx.toFixed(2) + " x " + q.fy.toFixed(2); }).join(", ");
      // v3.9.88 (C-B11): the run's size decision names a front/back
      // disagreement too — front vs back directly, whichever piece
      // anchored the pick — so a run that scales from the FRONT's XXL
      // while the back measures XL says so in the log, naming both
      // sizes and the master the run scales from.
      var fbSum = m1FrontBackSizes((dsg0 && dsg0.pieces) || []);
      if (fbSum.frontSize && fbSum.backSize && fbSum.frontSize !== fbSum.backSize) head += ". Front measures as " + fbSum.frontSize + " and back measures as " + fbSum.backSize + " — front and back disagree; scaling follows " + ps[0].master + " (the " + (mb.body ? mb.body.role : "?") + " piece).";
    }
    chunks.push(head);
  }
  return "Design scaling — " + chunks.join("; ") + ".";
}
/* v3.9.62 (Block arrange — Feature 2): the hand arrangement for sheet 1.
   The panel builds the arrangement from the Simulate preview (sheet-0
   pieces, 1-decimal inches, host piece index "i", rotated flag) and
   sends it as data.customArrangement:
     {engine, size:"ALL" or a size, fabricWIn, sheetLenIn, rosterSig,
      pieces:[{piece, x, y, w, h, rotated}]}  (inches, sheet-local)
   m1ValidateCustomArrangement refuses a stale or impossible
   arrangement with a plain-words message — never silently ignored,
   never silently run as auto. Since v3.9.70 it also refuses an
   arrangement whose rosterSig does not match the run's roster (a
   renamed player, a changed number/size, or a missing sig), and it
   validates placed pieces against the SHORTER of the arrangement's
   sheet length and the run's sheet length (the frame is 72 in by
   default, the run's sheet length 220 in — neither alone is the cap). m1ApplyCustomArrangement rebuilds
   sheet 0 from the arrangement's placed pieces and re-packs every
   other piece (tray pieces + every piece not placed on sheet 0) with
   the same engine's packer, firstSheet null (never the canvas), sheet
   indices offset +1. The merged pack carries the RE-PACK's strip
   flags, so the existing strip-fallback log line describes the
   arranged run. Simulate and DryRun call m1PackPieces directly and
   never see an arrangement — the estimate and the preview stay auto.
   Rotation rule (enforced here, not just in the panel): a piece's rot
   may differ from the auto pack's rot ONLY when the engine is
   nesting, maxfill or canvas AND design mode is off. Classic: no rot
   changes ever (bodies are strip-rotated by the engine itself,
   strip:true; remainder sleeves never rotate). Design mode: no rot
   changes ever (v3.8.74: a design must never be turned sideways).
   The 0.06 in tolerance on dims/bounds/overlap covers the preview's
   1-decimal rounding: two pieces that touch in the auto pack may read
   as overlapping by up to 0.05 in, and a piece flush with the roll
   edge may read 0.05 in past it. */
/* v3.9.70 (P1 arrangement hardening, deep audit A4): the roster
   signature — the panel's arrangeRosterSig (client/main.js) builds the
   SAME string over the roster AS THE RUN SEES IT (bulk-expanded, disabled
   rows included): name|num|size; per player, in roster order, hashed
   h = (h*31 + charCode) % 1000000007, returned as "r" + count + "-" + h.
   The panel signs expandBulkRows(roster) and the host signs data.roster,
   which readOptions already bulk-expands — so the two agree by
   construction, including a BULKQTY row (its copies carry empty name/num).
   ES3: a plain for loop, no forEach — ExtendScript has no Array.forEach. */
function m1RosterSig(roster) {
  var s = "", i, h = 0;
  var list = roster || [];
  for (i = 0; i < list.length; i++) s += (list[i].name || "") + "|" + (list[i].num || "") + "|" + (list[i].size || "") + ";";
  for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000000007;
  return "r" + list.length + "-" + h;
}
function m1ValidateCustomArrangement(arr, data, packed, pieces) {
  var TOL = 0.06, i, j, e;
  if (!arr || typeof arr !== "object") throw new Error("The custom arrangement is missing — re-open the arrange box and arrange the pieces again, or press START without it.");
  var eng = m1NormalizeEngine(data);
  if (arr.engine !== eng) throw new Error("This arrangement was made for " + (arr.engine || "?") + " — it cannot run on a " + eng + " run. Re-open the arrange box for " + eng + " and arrange it again.");
  /* v3.9.70 (A4): the roster signature is the backstop against a stale
     arrangement — a renamed player, a changed number or size, or a
     different list must refuse, never apply. An arrangement with NO
     signature is refused outright: every arrangement the panel sends
     carries one (arrangeUse always sets rosterSig), so a missing one
     means it did not come from the arrange box, and silently accepting
     it would defeat the check. */
  if (arr.rosterSig == null || arr.rosterSig === "") throw new Error("This arrangement has no roster check on it, so it cannot be trusted against the player list — re-open the arrange box and arrange it again.");
  if (arr.rosterSig !== m1RosterSig(data.roster)) throw new Error("The roster changed since this arrangement was made (a name, number or size is different) — the arrangement is for the old player list. Re-open the arrange box and arrange it again.");
  var rollIn = m1FabricWidthIn(data);
  var fw = parseFloat(arr.fabricWIn);
  if (isNaN(fw) || Math.abs(fw - rollIn) > 0.05) throw new Error("The fabric width changed since this arrangement was made (it was made for " + (arr.fabricWIn != null ? arr.fabricWIn : "?") + " in, the roll is now " + rollIn + " in) — re-open the arrange box and arrange it again.");
  var fl = parseFloat((arr.sheetLenIn != null) ? arr.sheetLenIn : arr.fabricLIn);
  if (isNaN(fl) || fl < 12 || fl > 220) throw new Error("The fabric length in this arrangement must be 12–220 inches (it is " + ((arr.sheetLenIn != null) ? arr.sheetLenIn : arr.fabricLIn) + ").");
  /* v3.9.70 (A5): the arrangement's sheet length is NOT the cap — the
     RUN's sheet length is. The panel sends sheetLenIn = the arrange
     frame length (72 in by default), while a normal run's sheet length
     comes from Media Control (220 in by default) — so "must equal the
     run length" would break every arranged run. The rule: placed pieces
     are validated against the SHORTER of the two — the frame the user
     arranged on, or the sheet this run may actually draw. A 220-in
     arrangement on a 60-in run refuses as soon as a piece passes 60 in;
     a 72-in frame on a 220-in run applies unchanged; a claimed 220 on a
     60-in run still applies when every piece fits inside 60 in. */
  var runLen = m1SheetLengthIn(data);
  var effLen = Math.min(fl, runLen);
  if (packed && packed.sheets && packed.sheets.length && packed.sheets[0].canvas) throw new Error("Canvas reuse is on — the first sheet is your artboard, not a fabric piece, so it cannot be arranged. Turn off 'Reuse my artboard' to arrange it.");
  if (!arr.pieces || !arr.pieces.length) throw new Error("The arrangement has no pieces on sheet 1 — arrange at least one piece, then press START.");
  var sizeScope = (arr.size && arr.size !== "ALL") ? m1NormSize(arr.size) : null;
  var seen = {}, entries = [];
  for (i = 0; i < arr.pieces.length; i++) {
    e = arr.pieces[i];
    var key = e.piece;
    if (typeof key !== "number" || key !== Math.floor(key) || key < 0 || key >= pieces.length) throw new Error("The arrangement names piece " + key + ", but this run has only " + pieces.length + " pieces — the roster changed since it was made.");
    if (seen[key]) throw new Error("Piece " + (pieces[key].label || key) + " appears twice in the arrangement — each piece can only be placed once.");
    seen[key] = true;
    if (sizeScope) {
      var pc0 = pieces[key], sz0 = "?";
      if (pc0 && pc0.player != null && data.roster && data.roster[pc0.player] && data.roster[pc0.player].size) sz0 = m1NormSize(data.roster[pc0.player].size);
      if (sz0 !== sizeScope) throw new Error("Piece " + (pc0.label || key) + " is size " + sz0 + ", not " + sizeScope + " — a " + sizeScope + " arrangement can only hold " + sizeScope + " pieces.");
    }
    entries.push({ piece: key, x: parseFloat(e.x), y: parseFloat(e.y), w: parseFloat(e.w), h: parseFloat(e.h), rotated: !!e.rotated });
  }
  var orig = {};
  if (packed && packed.placements) {
    for (i = 0; i < packed.placements.length; i++) {
      var pl = packed.placements[i];
      orig[pl.piece] = { sheet: pl.sheet, rotated: !!pl.rotated, strip: !!pl.strip, w: pl.w / 72, h: pl.h / 72 };
    }
  }
  var designMode = !!(data.design && data.design.enabled);
  var rotAllowed = (eng === "nesting" || eng === "maxfill" || eng === "canvas") && !designMode;
  /* Rotation is checked BEFORE dims: a design-mode / Classic refusal
     names the rule, not the size — and a caller that hands in pieces
     without dims (the design-mode probe) still gets the rule's message.
     When rotation is forbidden, a piece's placed orientation must match
     its auto placement exactly — flag AND dims: a strip body whose w/h
     were swapped back to upright (flag still true) was still turned,
     so it refuses with the Classic message, not "wrong size". When
     rotation is allowed, a flag difference is a legal turn and the
     dims check below (flag-implied piece dims) is the real check. */
  if (!rotAllowed) {
    for (i = 0; i < entries.length; i++) {
      e = entries[i];
      var o = orig[e.piece] || { sheet: -1, rotated: false, strip: false, w: null, h: null };
      var lblR = (pieces[e.piece] && pieces[e.piece].label) || ("piece " + e.piece);
      var turned = (!!e.rotated !== !!o.rotated) || (o.w != null && (Math.abs(e.w - o.w) > TOL || Math.abs(e.h - o.h) > TOL));
      if (turned) {
        if (designMode) throw new Error("Piece " + lblR + " is turned sideways in the arrangement, but design mode never turns a design sideways — un-turn it and arrange it again.");
        if (eng === "classic") throw new Error("Classic places its bodies sideways in the 90-degree strip itself — a turned piece cannot be arranged in Classic. Un-turn it and arrange it again.");
        throw new Error("Piece " + lblR + " is turned sideways in the arrangement, but this run does not allow turning — un-turn it and arrange it again.");
      }
    }
  }
  for (i = 0; i < entries.length; i++) {
    e = entries[i];
    var pc = pieces[e.piece];
    if (pc && typeof pc.w === "number" && typeof pc.h === "number") {
      var expW = e.rotated ? pc.h / 72 : pc.w / 72, expH = e.rotated ? pc.w / 72 : pc.h / 72;
      if (isNaN(e.w) || isNaN(e.h) || Math.abs(e.w - expW) > TOL || Math.abs(e.h - expH) > TOL) throw new Error("Piece " + (pc.label || e.piece) + " has the wrong size in the arrangement (" + e.w + " x " + e.h + " in, the piece is " + expW.toFixed(1) + " x " + expH.toFixed(1) + " in) — the roster or sizes changed since it was made.");
    }
  }
  for (i = 0; i < entries.length; i++) {
    e = entries[i];
    var lblB = (pieces[e.piece] && pieces[e.piece].label) || ("piece " + e.piece);
    if (isNaN(e.x) || isNaN(e.y) || isNaN(e.w) || isNaN(e.h) || e.x < -TOL || e.y < -TOL || e.x + e.w > fw + TOL || e.y + e.h > effLen + TOL) {
      if (!isNaN(e.x) && !isNaN(e.w) && e.x + e.w > fw + TOL) throw new Error("Piece " + lblB + " is past the edge of the roll (it ends " + (e.x + e.w).toFixed(1) + " in across a " + fw + "-in roll) — move it left, or to the next sheet.");
      if (!isNaN(e.y) && !isNaN(e.h) && e.y + e.h > effLen + TOL) throw new Error("Piece " + lblB + " is past the end of the fabric (it ends " + (e.y + e.h).toFixed(1) + " in down a " + effLen + "-in sheet" + (runLen < fl ? " — this run's sheet length is " + runLen + " in, the arrangement was made for a " + fl + "-in piece" : "") + ") — move it up, or to the next sheet.");
      throw new Error("Piece " + lblB + " is outside the fabric piece — move it back onto the sheet.");
    }
  }
  for (i = 0; i < entries.length; i++) {
    for (j = i + 1; j < entries.length; j++) {
      var a = entries[i], b = entries[j];
      var ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      var oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > TOL && oy > TOL) throw new Error("Piece " + ((pieces[a.piece] && pieces[a.piece].label) || a.piece) + " overlaps piece " + ((pieces[b.piece] && pieces[b.piece].label) || b.piece) + " on sheet 1 — move one of them apart.");
    }
  }
  var pulled = 0, displaced = 0, usedIn = 0;
  for (i = 0; i < entries.length; i++) {
    if ((orig[entries[i].piece] || { sheet: -1 }).sheet !== 0) pulled++;
    usedIn = Math.max(usedIn, entries[i].y + entries[i].h);
  }
  if (packed && packed.placements) {
    var s0Seen = {};
    for (i = 0; i < packed.placements.length; i++) {
      var pl2 = packed.placements[i];
      if (pl2.sheet === 0 && !s0Seen[pl2.piece]) { s0Seen[pl2.piece] = true; if (!seen[pl2.piece]) displaced++; }
    }
  }
  return { entries: entries, pulled: pulled, displaced: displaced, sheet0UsedIn: Math.round(usedIn * 10) / 10, orig: orig };
}
function m1ApplyCustomArrangement(data, packed, pieces) {
  var v = m1ValidateCustomArrangement(data.customArrangement, data, packed, pieces);
  var PT = 72, rollW = m1FabricWidthIn(data) * PT, sheetH = m1SheetLengthIn(data) * PT;
  var placedSet = {}, i, s, p;
  for (i = 0; i < v.entries.length; i++) placedSet[v.entries[i].piece] = v.entries[i];
  var s0Placements = [], s0Area = 0, s0Used = 0;
  for (i = 0; i < v.entries.length; i++) {
    var e = v.entries[i], o = v.orig[e.piece] || { sheet: -1, rotated: false, strip: false };
    /* v3.9.70 (A6): the strip flag carries onto an arranged placement
       whenever the placed orientation matches the strip orientation —
       WHATEVER sheet the piece came from. Draw rotates per placement
       (m1RotateStripDup in m1DrawSheetInto), not per sheet, so a strip
       body pulled from sheet 1 onto sheet 0 must still be drawn rotated;
       the old sheet-0-only rule drew its artwork upright in a sideways
       slot in design mode. Rotation is still enforced by validation:
       in Classic and design mode a piece may not turn at all, so a
       carried strip flag always means the orientation matches. */
    var strip = (!!o.strip && !!o.rotated === !!e.rotated) ? true : false;
    s0Placements.push({ piece: e.piece, sheet: 0, x: e.x * PT, y: e.y * PT, w: e.w * PT, h: e.h * PT, rotated: !!e.rotated, strip: strip });
    s0Area += e.w * e.h * PT * PT;
    s0Used = Math.max(s0Used, (e.y + e.h) * PT);
  }
  var s0 = { index: 0, canvas: false, w: rollW, h: s0Used, panels: v.entries.length, area: s0Area, usedH: s0Used, artboardIndex: -1 };
  var remPieces = [], remMap = [];
  for (i = 0; i < pieces.length; i++) if (!placedSet[i]) { remMap.push(i); remPieces.push(pieces[i]); }
  var repacked = null, repackSheets = [], repackPlacements = [], repackFabric = 0;
  if (remPieces.length) {
    repacked = m1PackPieces(remPieces, data, rollW, sheetH, null);
    if (repacked.error) throw new Error(repacked.error);
    for (s = 0; s < repacked.sheets.length; s++) {
      var sh = repacked.sheets[s], sh2 = {};
      for (var k in sh) if (Object.prototype.hasOwnProperty.call(sh, k)) sh2[k] = sh[k];
      sh2.index = s + 1; sh2.artboardIndex = -1;
      repackSheets.push(sh2);
    }
    for (p = 0; p < repacked.placements.length; p++) {
      var rp = repacked.placements[p], rp2 = {};
      for (var k2 in rp) if (Object.prototype.hasOwnProperty.call(rp, k2)) rp2[k2] = rp[k2];
      rp2.piece = remMap[rp.piece]; rp2.sheet = rp.sheet + 1;
      repackPlacements.push(rp2);
    }
    repackFabric = repacked.fabricInPt;
  }
  var merged = { sheets: [s0].concat(repackSheets), placements: s0Placements.concat(repackPlacements),
    totalPanels: pieces.length, fabricInPt: s0Used + repackFabric, error: null,
    classicStripFallback: repacked ? !!repacked.classicStripFallback : false,
    stripFailReason: repacked ? (repacked.stripFailReason || "") : "",
    stripFailRows: repacked ? (repacked.stripFailRows || []) : [],
    classicStripMaxWIn: repacked ? (repacked.classicStripMaxWIn != null ? repacked.classicStripMaxWIn : null) : null,
    stripFallbackSizes: repacked ? (repacked.stripFallbackSizes || []) : [],
    stripPartial: repacked ? !!repacked.stripPartial : false };
  var echo = { applied: true, placed: v.entries.length, pulled: v.pulled, displaced: v.displaced,
    displacedSheets: repackSheets.length, sheet0UsedIn: Math.round(s0Used / 72 * 10) / 10 };
  return { packed: merged, echo: echo };
}
function m1PackInternal(data) {
  /* v3.10.103 (DC-P1-4/5, deep check): a null payload used to die
     assigning the engine below — the entries above guard it now, but
     this function is also called directly, so it refuses null itself,
     in the same plain words. */
  if (data == null) throw new Error("No run data — there is no roster to pack.");
  if (app.documents.length === 0) throw new Error("No active document open in Illustrator. Open or create a document first.");
  var doc = app.activeDocument;
  data.engine = m1NormalizeEngine(data);
  var pieces = m1BuildPieces(data);
  /* v3.9.43: one Pack line per run naming the per-player design scalings
     (real Pack only — DryRun/Simulate call m1PackPieces directly and
     never log; split-planning candidates share the entry's dedupe). */
  if (!M1_SCALE_LOGGED) {
    var scSum = m1DesignScaleSummary(data);
    if (scSum) { M1_SCALE_LOGGED = true; m1Log("Pack", scSum); }
  }
  var PT = 72, rollIn = m1FabricWidthIn(data), rollW = rollIn * PT, sheetH = m1SheetLengthIn(data) * PT;
  /* v3.8 (L15): a document with no artboards threw a cryptic TypeError
     on artboards[0]. Say so plainly. */
  if (!doc.artboards || doc.artboards.length === 0) throw new Error("This document has no artboard — create an artboard first, then press START again.");
  var ab0 = doc.artboards[0].artboardRect;
  var firstSheet = null;
  /* v3.10.69 (H6-E1, section audit): cap the first sheet height at 220 in, the sheet-length limit m1SheetLengthIn enforces (10–220) — the width is already capped at the roll, the height was not, so a 227-in artboard made a 227-in sheet. The cap is the hard 220-in maximum, NOT the run's sheet-length setting: a reuse artboard shorter than 220 in keeps its own height (T703/T597 pin that contract). */
  if (data.canvas) firstSheet = { w: Math.min(rollW, ab0[2] - ab0[0]), h: Math.min(220 * 72, ab0[1] - ab0[3]) };
  var packed = m1PackPieces(pieces, data, rollW, sheetH, firstSheet);
  if (packed.error) throw new Error(packed.error);
  /* v3.9.62 (Block arrange): a hand arrangement replaces the auto
     sheet 0 — applied here, BEFORE the strip-fallback log block and
     BEFORE totalArea / sheetArea / fabricPt are computed, so the log
     line and the yards describe the arranged run. A split run refuses
     the arrangement outright (the chunks run the auto pack). */
  var arrEcho = null;
  if (data.customArrangement) {
    if (data.m1Split) throw new Error("A custom arrangement cannot run on a split order — the arrangement was made for the full order, so a split run uses the auto pack for each chunk.");
    var arrApplied = m1ApplyCustomArrangement(data, packed, pieces);
    packed = arrApplied.packed; arrEcho = arrApplied.echo;
    m1Log("Pack", "Arrangement applied: " + arrEcho.placed + " pieces on sheet 1, " + (pieces.length - arrEcho.placed) + " pieces re-packed onto " + arrEcho.displacedSheets + " more sheet(s), used " + arrEcho.sheet0UsedIn.toFixed(1) + " in.");
  }
  /* v3.9.21 (Category D): the Classic strip fallback is a RunLog note,
     not a refusal — the roll is too narrow for the 2-across strip, so
     the size group(s) that do not fit ran on the shelf packer (v3.9.44:
     per size group — the groups that fit still strip). Simulate and
     DryRun call m1PackPieces directly and never log; only a real Pack
     run writes this line.
     v3.9.33 (Classic estimate, test 2): the line is deduped per run —
     it fires once, the first time the fallback is hit, and later
     firings only bump M1_STRIP_FALLBACK_COUNT (test 2's v3.9.24 run 10
     logged the same line 7x in one second, one per m1PackInternal call
     incl. the split-planning candidates). The line now also names the
     Size Ratios rows behind the fallback and states plainly that the
     Classic yard figure is the shelf pack's price, not the strip price. */
  if (packed.classicStripFallback) {
    M1_STRIP_FALLBACK_COUNT++;
    if (!M1_STRIP_FALLBACK_LOGGED) {
      M1_STRIP_FALLBACK_LOGGED = true;
      m1Log("Pack", m1StripFallbackNote(packed, data));
    }
  }
  // Sheet rectangles in document coordinates are placed by m1PlaceSheets,
  // called at the START of m1DrawInternal (before any document mutation).
  // v3.8.94 (S4-L1): every sheet is born with artboardIndex -1 (not drawn
  // yet) — set by the packers, not by m1PlaceSheets, so a run whose Draw
  // was refused before placement still refuses at Export as never-drawn.
  // v3.8.7 (AOoC): placement used to live here, in m1PackInternal — so
  // Pack, DryRun and Simulate refused orders whose sheets could not all
  // fit, including the panel's fabric estimate on the 15-player sample
  // (10 sheets need a 3x3 grid, but 4,320 pt sheets only ever fit 9
  // cells on the 16,383 pt canvas, fewer once the design artboard is
  // counted). Pack only counts sheets; only Draw hands rects to
  // Illustrator, so only Draw refuses — cleanly, before anything is
  // drawn, never by handing Illustrator an invalid rect.
  var useCanvas = packed.sheets.length > 0 && packed.sheets[0].canvas;
  var totalArea = 0;
  for (var a = 0; a < packed.sheets.length; a++) totalArea += packed.sheets[a].area;
  var sheetArea = 0;
  for (var b = 0; b < packed.sheets.length; b++) sheetArea += packed.sheets[b].w * packed.sheets[b].h;
  // Fabric = roll fabric only. The CANVAS sheet reuses your own artboard —
  // no roll is consumed there — so its used height is not counted.
  var fabricPt = packed.fabricInPt;
  if (useCanvas && packed.sheets.length) fabricPt -= packed.sheets[0].usedH;
  /* v3.8.85 (S4-M8): append the accessories sheets AFTER the player-only
     math above — usePct and fabricYd are player sheets only, and the
     packers never saw these sheets. Each accessories sheet is a normal
     roll sheet (rollW x sheetH) so the grid, the artboard loop and the
     export loops need no special-casing; the `accessories` flag is what
     sets it apart (name, info text, export stem, counts). The solid is
     sliced across sheets when the collar is longer than one sheet. */
  /* v3.9.15 (auto-split): the accessories sheet(s) are exported exactly
     ONCE per order, on the LAST chunk — a split order must not draw one
     per chunk. A non-last chunk packs with no accessories plan at all,
     so its sheet count, fabric and reports never see them; the last
     chunk packs them exactly as an unsplit run would. The planner
     reserves the accessories cells in every chunk's capacity (see
     m1SplitPlan), so the last chunk still fits with them appended. */
  var accPlan = (data.m1Split && !data.m1Split.lastChunk) ? null : m1AccessoriesPlan(data, rollW, sheetH);
  if (accPlan) {
    for (var ai = 0; ai < accPlan.sheets; ai++) {
      var sliceH = accPlan.solidH > 0 ? Math.min(sheetH, accPlan.solidH - ai * sheetH) : 0;
      /* v3.9.18: an accessories sheet is only as tall as its collar
         slice plus the room its labels and info frame need below the
         solid — the labels sit 18 pt below the solid, 14 pt apart, and
         the info frame sits 18 pt below the solid too, so the sheet
         needs sliceH + 32 pt plus 14 pt per extra label (a sliceH-tall
         sheet alone cut the labels off the artboard and the vector copy
         trimmed them out — T266a). A slice of zero keeps the cap height. */
      var accLabelsN = (ai === 0) ? accPlan.labels.length : 0;
      var accH = sliceH > 0 ? sliceH + 32 + Math.max(0, accLabelsN - 1) * 14 : sheetH;
      packed.sheets.push({ index: packed.sheets.length, canvas: false, w: rollW, h: accH, panels: 0,
        area: accPlan.solidW * sliceH, usedH: sliceH, accessories: true, accIndex: ai + 1, artboardIndex: -1,
        solidW: accPlan.solidW, solidH: sliceH, accLabels: ai === 0 ? accPlan.labels : [] });
    }
  }
  var run0 = {
    doc: doc, data: data, pieces: pieces, packed: packed,
    buildWarnings: (M1_LAST_WARNINGS || []).slice(0),
    fabricYd: fabricPt / PT / 36,
    usePct: sheetArea ? Math.round(totalArea / sheetArea * 100) : 0,
    rollW: rollW, sheetH: sheetH, useCanvas: useCanvas,
    accessories: accPlan,
    customArrangement: arrEcho, /* v3.9.62 (Block arrange): the apply echo, or null when no arrangement ran */
    skips: M1_LAST_SKIPS, renderedPlayers: m1RenderedPlayers(pieces),
    nestLayer: null, infoLayer: null, createdArtboards: [], createdItems: []
  };
  return run0;
}
// ===== END SECTION: Staged pipeline: pack =====
// ===== SECTION: Sheet placement + draw =====
/* v3.8.7 (AOoC): sheet placement — the grid. Called at the START of
   m1DrawInternal, before any document mutation (before the design
   templates are read, before the cleanup removes anything). The grid
   uses the MEASURED (or centred) canvas bounds (m1CanvasBounds) minus
   a 1 in margin. The v3.8.4–v3.8.6 grid laid sheets inside ±16,000 pt,
   but Illustrator's canvas is 16,383 pt TOTAL (roughly -8,191.5 to
   +8,191.5): on Md.'s 4536 pt document the first v3.8.6 sheet landed
   at [4608, 4536, 8928, 216] — right edge 8,928, past the real edge —
   and artboards.add threw 1095724867 ('AOoC'), after which Illustrator
   26 shut down. Every origin is evaluated (cells that would cover the
   design are dropped per cell, not per row), the first origin that fits
   the whole run wins, and a run that cannot fit is REFUSED here — at
   Draw time, before anything is drawn — never by handing Illustrator
   an invalid rect. On Md.'s document the 15-player sample needs 10
   sheets but only 5 fit at a 60 in roll, so it is refused with a clear
   message (split the order / narrower roll / move the artboard). */
/* v3.9.15 (Category D, option A — auto-split): the grid, as a value.
   m1PlaceSheets used to compute its origins/cells inline; the split
   planner needs the SAME capacity number (how many non-canvas sheets
   fit on this document at this roll) without placing anything, so the
   computation lives here now and m1PlaceSheets calls it. Same origins
   in the same order, same 1 in gutters, same per-cell design-overlap
   test, same best = most cells — the planner's capacity and Draw's
   refusal therefore always agree, even if the artboard or roll
   changes. Returns { usable, canvasSource, origins: [{origin, cells}],
   best: {origin, cells} | null } — best is null when no origin holds
   even one cell.
   v3.10.18 (H-B7): the grid used to reserve the FULL sheet height
   (sheetH, the 220 in cap) per cell, but m1PlaceSheets sizes each
   artboard to its sheet's content height (s.h) — so a run was refused
   for "not fitting the grid" when its sheets would fit (1 cell counted
   where 21 sheets of 2160 pt fit). The optional 4th argument
   maxContentH is the largest sized-to-content sheet height (pt) of
   the run's non-canvas sheets, from m1MaxSheetH; the grid steps rows
   by that height instead of the cap. When it is absent, zero, or not
   below sheetH, the cap is used exactly as before — a 3-argument call
   behaves identically to v3.10.17. */
// Largest sized-to-content height (pt) of a run's non-canvas sheets —
// the grid cell height for m1GridLayouts (v3.10.18, H-B7). Canvas
// sheets reuse the artboard and take no grid cell, so they are not
// counted. Returns null when there is no non-canvas sheet.
function m1MaxSheetH(sheets) {
  var max = null;
  for (var i = 0; i < (sheets || []).length; i++) {
    if (sheets[i].canvas) continue;
    if (typeof sheets[i].h === "number" && isFinite(sheets[i].h) && (max === null || sheets[i].h > max)) max = sheets[i].h;
  }
  return max;
}
function m1GridLayouts(doc, rollW, sheetH, maxContentH) {
  var PT = 72;
  var ab0 = doc.artboards[0].artboardRect;
  var cb = m1CanvasBounds(doc, ab0);
  var CL = cb.left + M1_CANVAS_MARGIN_PT, CT = cb.top - M1_CANVAS_MARGIN_PT,
      CR = cb.right - M1_CANVAS_MARGIN_PT, CB = cb.bottom + M1_CANVAS_MARGIN_PT;
  // v3.10.18 (H-B7): the row step is the sized-to-content height when
  // the caller knows it, else the full sheet height (unchanged).
  var cellH = (typeof maxContentH === "number" && isFinite(maxContentH) && maxContentH > 0 && maxContentH < sheetH) ? maxContentH : sheetH;
  /* v3.8.5 (H-H1/H-H2): grid origins are tried in order — right of the
     artboard, below it aligned with its left edge, then the canvas left
     edge below the artboard spanning the full width, then the canvas left
     edge from the top. */
  var origins = [
    { left: ab0[2] + PT, top: ab0[1], label: "to the right of the artboard" },
    { left: ab0[0], top: ab0[3] - PT, label: "below the artboard, aligned with its left edge" },
    { left: CL, top: ab0[3] - PT, label: "below the artboard, from the canvas left edge" },
    { left: CL, top: CT, label: "from the canvas left edge" }
  ];
  var layouts = [], best = null;
  for (var oi = 0; oi < origins.length; oi++) {
    var o = origins[oi];
    var cellsO = [];
    if (o.left + rollW <= CR) { // not even one sheet fits here
      var colsO = Math.max(1, Math.floor((CR - o.left + PT) / (rollW + PT)));
      var rowsO = [];
      var rtD = o.top;
      while (rtD - cellH >= CB) { rowsO.push(rtD); rtD -= (cellH + PT); }
      var rtU = o.top + cellH + PT;
      while (rtU <= CT) { rowsO.push(rtU); rtU += (cellH + PT); }
      for (var ri = 0; ri < rowsO.length; ri++) {
        for (var ci = 0; ci < colsO; ci++) {
          var cL = o.left + ci * (rollW + PT), cT = rowsO[ri], cB = cT - cellH;
          if (cL < ab0[2] && cL + rollW > ab0[0] && cT > ab0[3] && cB < ab0[1]) continue; // would cover the design
          cellsO.push({ left: cL, top: cT });
        }
      }
    }
    layouts.push({ origin: o, cells: cellsO });
    if (!best || cellsO.length > best.cells.length) best = { origin: o, cells: cellsO };
  }
  return { usable: { left: CL, top: CT, right: CR, bottom: CB }, canvasSource: cb.source, origins: layouts, best: best };
}
function m1PlaceSheets(run) {
  var doc = run.doc, data = run.data, packed = run.packed;
  var PT = 72, rollW = run.rollW, sheetH = run.sheetH, rollIn = m1FabricWidthIn(data);
  var ab0 = doc.artboards[0].artboardRect;
  var grid = m1GridLayouts(doc, rollW, sheetH, m1MaxSheetH(packed.sheets));
  var CL = grid.usable.left, CT = grid.usable.top, CR = grid.usable.right, CB = grid.usable.bottom;
  var nonCanvasCount = 0;
  for (var nc0 = 0; nc0 < packed.sheets.length; nc0++) if (!packed.sheets[nc0].canvas) nonCanvasCount++;
  m1Log("Draw", "Canvas: 16,383 pt total, usable " + Math.round(CL) + " to " + Math.round(CR) + " pt horizontally, " + Math.round(CB) + " to " + Math.round(CT) + " pt vertically (source: " + grid.canvasSource + "). This run needs " + nonCanvasCount + " new sheet(s).");
  /* v3.9.15: the first origin that fits the whole run wins — same rule
     as before, now read off the shared layouts instead of computed
     inline. `best` here is the max over ALL origins (the old loop
     broke early at the chosen origin, so its best only covered the
     origins up to it) — identical in the only case it is read, the
     refusal below, where no origin fits and the loop never broke. */
  var best = grid.best, chosen = null;
  for (var oi = 0; oi < grid.origins.length; oi++) {
    if (grid.origins[oi].cells.length >= nonCanvasCount) { chosen = grid.origins[oi]; break; }
  }
  if (!best || !best.cells.length) throw new Error("Even one sheet does not fit on Illustrator's canvas (16,383 pt total — about -8,192 to +8,192 pt) at a " + rollIn + " in roll with this artboard position. Move the artboard towards the canvas centre, or use a narrower roll width, then press START again.");
  /* v3.10.97 (H6-Dmsg2, section audit): the refusal named only player +
     accessories sheets — a run of 3 player + 4 remainder sheets that
     cannot fit said nothing about the remainder; the breakdown now names
     remainder too, in the same order as the Draw-enter line (player,
     remainder, accessories). */
  var remN = m1RemainderSheetCount(packed.sheets), accN = m1AccessoriesSheetCount(packed.sheets);
  var placeParts = [];
  if (remN) placeParts.push(remN + " remainder");
  if (accN) placeParts.push(accN + " accessories");
  if (!chosen) throw new Error("This run needs " + nonCanvasCount + " sheet(s)" + (placeParts.length ? " (" + m1NewPlayerSheetCount(packed.sheets) + " player + " + placeParts.join(" + ") + ")" : "") + " but only " + best.cells.length + " fit on Illustrator's canvas (16,383 pt total) at a " + rollIn + " in roll — the best layout (" + best.origin.label + ") holds " + best.cells.length + "." + (data.m1Split ? " This is chunk " + (data.m1Split.chunkIndex + 1) + " of " + data.m1Split.chunkCount + " and cannot be split further — use a narrower roll width, or move the artboard towards the canvas centre." : " Split the order into two runs (fewer players per run), or use a narrower roll width, or move the artboard towards the canvas centre.")); /* v3.10.104 (DC-P2-8, deep check): the breakdown used to count the canvas player sheet too, so it summed one more than the run needs. */
  var sheetCells = chosen.cells;
  var nonCanvasIdx = 0;
  for (var i = 0; i < packed.sheets.length; i++) {
    var s = packed.sheets[i];
    if (s.canvas) { s.left = ab0[0]; s.top = ab0[1]; s.bottom = ab0[3]; s.artboardIndex = 0; }
    else {
      var cell = sheetCells[nonCanvasIdx];
      s.left = cell.left;
      s.top = cell.top;
      /* v3.9.18: the artboard is the sheet's calculated height (s.h),
         not the cap — and since v3.10.18 (H-B7) the grid cell above
         reserves the largest sized-to-content height too, so placement
         is unchanged. */
      s.bottom = s.top - s.h; s.artboardIndex = -1;
      nonCanvasIdx++;
    }
  }
  m1Log("Draw", "Sheets placed: " + nonCanvasCount + " new sheet(s) (" + chosen.origin.label + ") inside the canvas.");
}
function m1RemoveCreatedItems(run) {
  // Delete only the items this run created. A layer the user mapped to is
  // never removed — only our items inside it are.
  if (run.createdItems) {
    for (var i = run.createdItems.length - 1; i >= 0; i--) {
      try { run.createdItems[i].remove(); } catch (eI) {}
    }
    run.createdItems = [];
  }
}
function m1RollbackRun(run) {
  if (run.targetIsMapped) {
    m1RemoveCreatedItems(run);
  } else {
    try { if (run.nestLayer) run.nestLayer.remove(); } catch (e1) {}
  }
  try { if (run.infoLayer) run.infoLayer.remove(); } catch (e2) {}
  if (run.createdArtboards) {
    for (var ci = run.createdArtboards.length - 1; ci >= 0; ci--) {
      try { run.doc.artboards.remove(run.createdArtboards[ci]); } catch (e3) {}
    }
  }
}
// Find a TextFrame whose contents equal `text`, inside `item` (the item
// itself or any of its descendants). Used to find the name/number frames
// inside a duplicated design piece.
function m1FindTextByContent(item, text) {
  var isText = false;
  try { isText = (item.typename === "TextFrame"); } catch (eT) {}
  if (isText) {
    try { if (String(item.contents) === text) return item; } catch (eC) {}
    return null;
  }
  var kids = null;
  try { kids = item.pageItems; } catch (eK) {}
  if (kids) for (var i = 0; i < kids.length; i++) {
    var f = m1FindTextByContent(kids[i], text);
    if (f) return f;
  }
  return null;
}

function m1DrawInternal(run) {
  var doc = run.doc, data = run.data, packed = run.packed;
  var designMode = !!(data.design && data.design.enabled);
  /* v3.8.27 (M3): reset the per-call mutation flag — a re-used run still
     carries m1DrawMutated = true from its previous successful draw, and
     the Draw catch must know whether THIS call changed anything. */
  run.m1DrawMutated = false;
  run.drawMode = "legacy"; // v3.9.16: this draw is the in-source-document path
  /* v3.8.27 (M3): snapshot the packed sheets' placed state — m1PlaceSheets
     below rewrites left/top/bottom and resets artboardIndex (-1 for new
     sheets), so a refusal before the loop would leave a previously drawn
     run claiming it was never drawn (Export refuses "not drawn yet").
     The Draw catch's validation-before-mutation branch restores this
     snapshot, so the kept run matches the document again. */
  run.m1PrevSheetState = [];
  for (var psi = 0; psi < packed.sheets.length; psi++) run.m1PrevSheetState.push({ left: packed.sheets[psi].left, top: packed.sheets[psi].top, bottom: packed.sheets[psi].bottom, artboardIndex: packed.sheets[psi].artboardIndex });
  /* v3.8.6 (CRASH LOG): Draw is where v3.8.5 died ("drawing sheet", then
     Illustrator closed) — every dangerous call below logs BEFORE it runs
     and AFTER it returns, so the Desktop log file ends at the exact call
     that killed Illustrator. */
  var accDrawN = m1AccessoriesSheetCount(packed.sheets);
  var remDrawN = m1RemainderSheetCount(packed.sheets);
  var drawParts = [];
  if (remDrawN) drawParts.push(remDrawN + " remainder");
  if (accDrawN) drawParts.push(accDrawN + " accessories");
  /* v3.9.15 (auto-split): the chunk label rides on the Draw lines, so
     the run card's last line and the status line show the split
     ("Chunk 2 of 3") while a chunk draws — an unsplit run logs exactly
     as before (empty tag). */
  var chunkTag = (data.m1Split) ? ("Chunk " + (data.m1Split.chunkIndex + 1) + " of " + data.m1Split.chunkCount + " — ") : "";
  m1Log("Draw", chunkTag + "Draw enter: " + packed.sheets.length + " sheet(s)" + (drawParts.length ? " (" + m1PlayerSheetCount(packed.sheets) + " player + " + drawParts.join(" + ") + ")" : "") + ", " + packed.totalPanels + " panel(s), " + (designMode ? "design mode" : "rectangle mode") + ", target layer '" + (data.targetLayer || "M1_NESTING") + "'." + m1AccessoriesSummary(run) + m1RemainderSummary(run));
  /* v3.8.7 (AOoC): place the sheets FIRST — m1PlaceSheets refuses the
     run (cleanly, with a clear message) when the sheets cannot fit on
     the real canvas, before the templates are read and before the
     cleanup removes anything. Nothing is mutated before this line. */
  m1PlaceSheets(run);
  /* v3.9.19 (Category D): compute the row/column-end fillers now — after
     placement, before any document mutation, so a filler error refuses
     cleanly with the previous draw intact. Pure: it only attaches
     s.fillers to the packed sheets. */
  m1ComputeFillers(packed);
  var fillerDrawN = 0;
  for (var fdi = 0; fdi < packed.sheets.length; fdi++) fillerDrawN += (packed.sheets[fdi].fillers || []).length;
  if (fillerDrawN) m1Log("Draw", chunkTag + "Filler: " + fillerDrawN + " gap filler(s) on the player sheets (a gap of >= 5 in in both dimensions, inset 0.1 in, solid black).");
  // Design mode needs the stored template layers — fetched here, before
  // anything is drawn, so a missing or changed design fails fast instead
  // of drawing the wrong artwork. A run can use both designs at once.
  var tplBySlot = {};
  if (designMode) {
    /* v3.8 (H10): the designs a run needs come from the players who will
       actually run — a disabled/filtered player used to demand a design
       Pack had already said was not needed, so Pack said OK and Draw
       then failed on a design nobody needed. */
    var needHalf = false, needFull = false;
    for (var np0 = 0; np0 < data.roster.length; np0++) {
      if (m1PlayerSkip(data.roster[np0], np0, data)) continue;
      if (data.roster[np0].sleeve === "Full") needFull = true; else needHalf = true;
    }
    if (needHalf) { m1Log("Draw", "Reading Half design template…"); tplBySlot.half = m1GetTemplateItems(doc, "half", data.design.half); m1Log("Draw", "Half design template OK."); }
    if (needFull) { m1Log("Draw", "Reading Full design template…"); tplBySlot.full = m1GetTemplateItems(doc, "full", data.design.full); m1Log("Draw", "Full design template OK."); }
  }
  var targetLayerName = data.targetLayer || "M1_NESTING";
  /* v3.8.5 (H-M6): the 100-artboard cap and the locked-target-layer check
     run BEFORE any deletion — v3.8.4 deleted the previous run's sheets
     first, then refused, so a failed Draw destroyed good work. */
  var newSheets = 0;
  for (var ns = 0; ns < packed.sheets.length; ns++) if (!packed.sheets[ns].canvas) newSheets++;
  if (doc.artboards.length + newSheets > 100) throw new Error("Too many artboards: this run needs " + newSheets + " new sheets on top of " + doc.artboards.length + " artboards (Illustrator allows about 100 per document). Split the order and run it in two parts.");
  var nestLayer = m1FindLayer(doc, targetLayerName);
  var isLocked = false;
  try { isLocked = !!(nestLayer && nestLayer.locked); } catch (eL0) {}
  if (isLocked) throw new Error("The layer '" + targetLayerName + "' is locked — unlock it in Illustrator first, then press START again.");
  m1Log("Draw", "Checks OK: " + doc.artboards.length + " artboard(s) + " + newSheets + " new sheet(s) <= 100; target layer '" + targetLayerName + "' " + (nestLayer ? "exists, locked: " + isLocked : "will be created") + ".");
  /* v3.8.27 (M3): validate EVERY sheet rect BEFORE the cleanup removes
     anything. The artboard loop below re-validates the same rects
     against the same cached bounds (same m1CanvasBounds key, same doc),
     so a rect that would fail there fails here instead — while the
     previous draw is still intact. A refusal here throws the same
     M1_VALIDATION error as the loop's, so the Draw catch leaves the
     previous run stored and rolls nothing back. m1PlaceSheets,
     the canvas probe and the rollback logic are untouched. */
  var drawBoundsPre = null;
  try { drawBoundsPre = m1CanvasBounds(doc, doc.artboards[0] ? doc.artboards[0].artboardRect : null); } catch (eCBPre) { drawBoundsPre = null; }
  for (var vi = 0; vi < packed.sheets.length; vi++) {
    if (packed.sheets[vi].canvas) continue;
    /* v3.9.21 (Category D): the artboard is the SHEET's width, not the
       roll — a Classic strip sheet is only as wide as its packed strip
       (2 x table H), narrower than the roll. Every other packer sizes
       its sheets at the roll width, so this is a no-op for them. */
    var vrect = [packed.sheets[vi].left, packed.sheets[vi].top, packed.sheets[vi].left + packed.sheets[vi].w, packed.sheets[vi].bottom];
    var vbad = m1ValidRect(vrect, drawBoundsPre);
    if (vbad) throw m1InvalidRectError(vi, vrect, vbad);
  }
  /* v3.9.68 (P0-3, deep audit): create ALL the new artboards BEFORE the
     cleanup deletes the previous draw — the structural fix for the
     legacy AOoC. Until now the cleanup ran first and artboards.add
     threw afterwards, so a rect the host believed was inside the canvas
     destroyed the previous good draw: the canvas probe returns centred
     bounds on an offset-artboard document while the true canvas is
     centred on the artboard (Auditor B proved no preflight can see
     through that — the offset also varies with a preference, Adobe SDK
     bug report, so the grid cannot be re-centred reliably either),
     and the Draw catch then took the canvas-error path (M1_RUN = null,
     rollback skipped) and Export refused. Now the artboards are the
     first thing that can fail: an AOoC here throws while
     m1DrawMutated is still false and the previous draw is still in the
     document, so the Draw catch restores the previous good run and
     Export still works on it — the same build-first-then-clean-up order
     m1DrawOneSheet already uses for its fresh documents. The artboards
     are created UNNAMED here on purpose: the cleanup below removes old
     artboards by name ("M1 Sheet …" / "ACCESSORIES_" / "SLEEVE_"), so
     a new artboard named already would be deleted by its own run's
     cleanup; naming happens after the cleanup, in the naming phase
     below. If an add throws part-way through, the artboards created so
     far in THIS attempt are removed again (descending index, so the
     indices stay valid) and the error is rethrown — the document is
     exactly as it was before this Draw, so the throw is a pre-mutation
     failure even though artboards.add itself mutates. */
  run.createdArtboards = [];
  var createdAbs68 = [];
  try {
    for (var ci68 = 0; ci68 < packed.sheets.length; ci68++) {
      var s68 = packed.sheets[ci68];
      if (s68.canvas) continue;
      /* v3.8.6 (CRASH): validate the rect BEFORE artboards.add — an invalid
         rect is refused with a clear error instead of being handed to
         Illustrator, where a native crash would leave no error at all.
         v3.8.7 (AOoC): validate against the LIVE canvas bounds measured
         at Pack time (m1CanvasBounds), not the centred fallback alone —
         the bounds are cached per document, so Draw re-uses Pack's
         measurement. */
      var rect68 = [s68.left, s68.top, s68.left + s68.w, s68.bottom];
      var drawBounds68 = null;
      try { drawBounds68 = m1CanvasBounds(doc, doc.artboards[0] ? doc.artboards[0].artboardRect : null); } catch (eCB68) { drawBounds68 = null; }
      var rectBad68 = m1ValidRect(rect68, drawBounds68);
      m1Log("Draw", chunkTag + "Sheet " + (ci68 + 1) + "/" + packed.sheets.length + ": artboards.add([" + rect68.join(", ") + "])" + (rectBad68 ? " — REFUSED: " + rectBad68 : ""), { sheet: ci68 + 1, totalSheets: packed.sheets.length });
      if (rectBad68) throw m1InvalidRectError(ci68, rect68, rectBad68);
      doc.artboards.add(rect68);
      createdAbs68.push({ i: ci68, rect: rect68, idx: doc.artboards.length - 1 });
    }
  } catch (eAdd68) {
    for (var ri68 = createdAbs68.length - 1; ri68 >= 0; ri68--) {
      try { doc.artboards.remove(createdAbs68[ri68].idx); } catch (eRm68) {}
    }
    throw eAdd68;
  }
  // Clean up the previous draw: our own layers go by name; a mapped layer
  // is never removed — only the items the last run created inside it.
  var removedItems = 0;
  /* v3.8.27 (M3): the first document mutation in this Draw — everything
     above this line (placement, template read, cap/lock checks, the
     rect pre-check) changes nothing, so a refusal above it leaves the
     previous draw intact. v3.9.68 (P0-3): the artboard creation above
     is the one exception — it mutates, but it self-rolls-back on any
     throw (the artboards it created are removed again before the
     rethrow), so a throw from it still leaves the document unchanged
     and m1DrawMutated stays false. */
  run.m1DrawMutated = true;
  if (M1_LAST_ITEMS.length) {
    for (var li = M1_LAST_ITEMS.length - 1; li >= 0; li--) {
      try { M1_LAST_ITEMS[li].remove(); removedItems++; } catch (eLI) {}
    }
    M1_LAST_ITEMS = [];
  }
  run.targetLayerName = targetLayerName;
  run.targetIsMapped = (targetLayerName !== "M1_NESTING");
  run.createdItems = [];
  run.bloodDrawn = 0;
  run.bloodCounted = {};
  var removedNest = 0, removedInfo = 0;
  if (targetLayerName === "M1_NESTING") removedNest = m1RemoveLayers(doc, ["M1_NESTING"]);
  removedInfo = m1RemoveLayers(doc, ["PRODUCTION_INFO"]);
  var removedAbs = m1RemoveM1Artboards(doc);
  m1Log("Draw", "Cleanup done: removed " + removedItems + " item(s) from the last run, " + removedNest + " M1_NESTING layer(s), " + removedInfo + " PRODUCTION_INFO layer(s), " + removedAbs + " old M1 sheet artboard(s).");
  /* v3.8.9 (C1): nestLayer was fetched BEFORE cleanup, and cleanup just
     removed exactly that layer when the target is the default M1_NESTING.
     A removed ExtendScript object stays truthy, so the old `if (!nestLayer)`
     check never fired and the next groupItems/textFrames.add() threw on the
     removed layer — first START worked, second START failed, third worked.
     Re-fetch after cleanup: null when it was removed, so a fresh layer is
     created below; the same live layer when the target is mapped (never
     removed), so mapped runs are unchanged. */
  nestLayer = m1FindLayer(doc, targetLayerName);
  if (!nestLayer) { nestLayer = doc.layers.add(); nestLayer.name = targetLayerName; }
  // A hidden target layer makes the whole nest invisible — unhide it.
  try { if (nestLayer.visible === false) nestLayer.visible = true; } catch (eV) {}
  var infoLayer = doc.layers.add(); infoLayer.name = "PRODUCTION_INFO";
  m1Log("Draw", "Layers ready: '" + targetLayerName + "' + 'PRODUCTION_INFO'.");
  /* v3.9.15 (auto-split): artboard names continue across chunks ("M1
     Sheet 5", …), so the Export sheets-changed guard and the PDF
     filenames keep working on the whole order — a chunk that restarted
     at "M1 Sheet 1" would collide with the previous chunk's names. */
  run.nestLayer = nestLayer; run.infoLayer = infoLayer;
  /* v3.9.68 (P0-3, deep audit): naming phase — the artboards created
     above are named only now, after the cleanup. The cleanup removed
     the old M1 artboards, so every new artboard sits lower in the list
     than it did at creation; it is found again by its rect (grid cells
     are distinct, so a rect identifies its sheet), with the
     created-index-minus-removed-old-artboards as fallback.
     s.artboardIndex and run.createdArtboards are the post-cleanup
     indices, so the Export sheets-changed guard and a later rollback
     both see the artboards where they actually are. */
  var createdCount = (data.m1Split && data.m1Split.sheetOffset) || 0;
  run.createdArtboards = [];
  for (var ni68 = 0; ni68 < createdAbs68.length; ni68++) {
    var rec68 = createdAbs68[ni68];
    var i = rec68.i;
    var s = packed.sheets[i];
    var abIdx68 = -1;
    for (var fi68 = 0; fi68 < doc.artboards.length; fi68++) {
      var fr68 = null;
      try { fr68 = doc.artboards[fi68].artboardRect; } catch (eFr68) { fr68 = null; }
      if (fr68 && fr68[0] === rec68.rect[0] && fr68[1] === rec68.rect[1] && fr68[2] === rec68.rect[2] && fr68[3] === rec68.rect[3]) { abIdx68 = fi68; break; }
    }
    if (abIdx68 < 0) abIdx68 = rec68.idx - removedAbs;
    if (abIdx68 < 0 || abIdx68 >= doc.artboards.length) throw new Error("Sheet " + (i + 1) + " artboard was lost during cleanup — press START again.");
    var ab = doc.artboards[abIdx68];
    /* v3.8.5 (H-L3): number only the sheets actually created — with
       canvas reuse the first M1 sheet used to be named "M1 Sheet 2".
       v3.8.85 (S4-M8): an accessories sheet is NOT a player sheet — it
       is named ACCESSORIES_1, ACCESSORIES_2, … (the original's file
       name), and it does not consume a "M1 Sheet N" number, so the
       player sheets keep their names and the S4-M5 export check still
       matches them. */
    if (s.accessories) {
      try { ab.name = "ACCESSORIES_" + s.accIndex; } catch (eNameA) {}
    } else if (s.remainder) {
      /* v3.9.19 (Category D): a remainder sheet is named by its stem —
         it never consumes a "M1 Sheet N" number, the same rule as
         accessories. */
      try { ab.name = m1RemainderStem(packed.sheets, i); } catch (eNameR) {}
    } else {
      createdCount++;
      try { ab.name = "M1 Sheet " + createdCount; } catch (eName) {}
    }
    s.artboardIndex = abIdx68;
    run.createdArtboards.push(s.artboardIndex);
    m1Log("Draw", chunkTag + "Sheet " + (i + 1) + "/" + packed.sheets.length + ": artboard " + s.artboardIndex + " created (" + (s.accessories ? "'ACCESSORIES_" + s.accIndex + "' \u2014 accessories sheet, not a player sheet" : (s.remainder ? "'" + m1RemainderStem(packed.sheets, i) + "' \u2014 remainder sheet, not a player sheet" : "'M1 Sheet " + createdCount + "'")) + ").", { sheet: i + 1, totalSheets: packed.sheets.length });
  }
  /* v3.10.26 (W6c, C5): design groups are NO LONGER built upfront
     here. Each sheet builds its own per-sheet groups inside
     m1DrawSheetInto (null designGroups — the same per-sheet builder the
     one-sheet path has used since v3.9.16), so a player whose pieces
     span two sheets gets one group per sheet instead of one group
     shared across sheets. The shared group carried movedByTpl /
     pendingTexts / movedTexts across sheets (a pending text registered
     on sheet A was drained when its container moved on sheet B); the
     per-sheet groups keep that bookkeeping inside one sheet, where it
     belongs. The v3.9.47 activation dance went with the loop — the
     helper activates the source per duplicate (m1DuplicateDesignItem)
     — and the once-per-player "Design duplication done." log is now
     per sheet ("Design duplication done for sheet N."). */
  run.warnings = [];
  var notes = "";
  for (var n = 0; n < data.roster.length; n++) {
    /* v3.8.98 (S4-L5): a comment belongs in NOTES only when its player
       was actually drawn — a disabled/filtered/excluded player used to
       have their comment listed on the sheet even though the misses
       correctly said they were excluded from the run. */
    if (m1PlayerSkip(data.roster[n], n, data)) continue;
    var cm = data.roster[n].comment;
    if (cm) notes += (data.roster[n].num ? data.roster[n].num + " " : "") + data.roster[n].name + ": " + cm + "; ";
  }
  if (notes.length > 200) notes = notes.substring(0, 200) + "…";
  for (var si = 0; si < packed.sheets.length; si++) {
    m1DrawSheetInto(run, si, nestLayer, infoLayer, { left: packed.sheets[si].left, top: packed.sheets[si].top }, doc, null, tplBySlot, notes);
  }
  /* v3.10.1 (text-width >125% warning): drain this Draw's width
     warnings into run.warnings before M1_LAST_WARNINGS is rebuilt
     below, so the panel shows them like any other run warning. */
  m1DrainTextWidthWarnings(run);
  m1Log("Draw", chunkTag + "Draw done: " + packed.totalPanels + " panels on " + m1PlayerSheetCount(packed.sheets) + " player sheet(s)" + (run.accessories && run.accessories.sheets > 0 ? " + " + run.accessories.sheets + " accessories sheet(s)" : "") + ", blood drawn for " + run.bloodDrawn + " player(s)." + m1AccessoriesSummary(run));
  M1_LAST_ITEMS = run.createdItems;
  /* v3.8.27 (M3): this run drew — the Draw catch uses this to tell a
     stored run that may be kept after a pre-mutation refusal (this flag
     set) from a fresh pack that never drew (unset). */
  run.m1Drawn = true;
  /* v3.8.5 (H-M9): REBUILD the warning list from the build warnings +
     this draw's warnings — v3.8.4 appended, so a second Draw on the same
     run listed every draw warning twice. */
  M1_LAST_WARNINGS = ((run.buildWarnings || []).slice(0)).concat(run.preflightWarnings || [], run.warnings || []);
  return { sheets: m1PlayerSheetCount(packed.sheets), accessoriesSheets: m1AccessoriesSheetCount(packed.sheets), remainderSheets: m1RemainderSheetCount(packed.sheets), panels: packed.totalPanels, bloodDrawn: run.bloodDrawn };
}
// ===== END SECTION: Sheet placement + draw =====
// ===== SECTION: Export copy + vector save =====
/* v3.8.4 (CRASH): the export copy used to keep every item whose bounds
   INTERSECTED a sheet rectangle. Md.'s design extends past x=4608,
   where sheet 1 starts, so the copy kept his whole 15.5 MB design
   (7 placed images + 4 texts + the hidden template layers) on top of
   the sheets — the EPS then re-embedded all of it, on a document that
   was already heavy. The copy now keeps items by LAYER, not by bounds:
   only the target layer (M1_NESTING) and PRODUCTION_INFO survive. With
   "reuse my artboard" the items on the canvas sheet are kept too, by
   bounds, because that sheet IS the user's artboard. Everything else —
   the original design, templates, any other layer — is removed. */
function m1ExportCopyDoc(doc, sheets, outDir, base, run) {
  // Duplicate the document, delete everything that is not a sheet item
  // in the copy, trim it to the M1 artboards. The user's document is
  // untouched. Returns the prepared copy (not saved, not closed) — the
  // caller saves it (once per vector format) and closes it.
  /* v3.8.6 (CRASH LOG): the duplicate is the heaviest single call in
     Export — log it before and after, with the document's weight, so a
     crash here is named, not guessed. */
  var docItems = 0;
  try { docItems = doc.pageItems.length; } catch (ePI) {}
  m1Log("Export", "Duplicating document '" + (doc.name || "?") + "' (" + doc.layers.length + " layer(s), " + docItems + " page item(s), " + doc.artboards.length + " artboard(s)) for the EPS/AI export copy…");
  /* v3.9.47 (activate-before-touch): doc.duplicate() duplicates THIS
     document — it is made active first (m1ActivateDoc), and the
     previously active document is restored right after the duplicate
     returns (finally, so a throwing duplicate still restores). The
     copy itself is then prepared by explicit reference only, so the
     restore cannot disturb it; the caller saves and closes it. The
     duplicate call itself is unchanged (see the task note: the
     research report's claim that Document.duplicate() does not exist
     is a CC2017-era mirror gap — live tests wrote real EPS files
     through it). */
  var __prevActive47 = null;
  try { __prevActive47 = app.activeDocument; } catch (ePA47) { __prevActive47 = null; }
  m1ActivateDoc(doc);
  var copy = null;
  try { copy = doc.duplicate(); } finally {
    try { if (__prevActive47) m1ActivateDoc(__prevActive47); } catch (eR47) {}
  }
  m1Log("Export", "Document duplicated — preparing the copy (keeping only the sheet layers)…");
  try {
    // The stored designs live in hidden template layers — they must not
    // end up in the exported file, even if one overlaps a sheet rectangle.
    m1RemoveLayers(copy, ["M1_TEMPLATE_HALF", "M1_TEMPLATE_FULL"]);
    var targetLayerName = "M1_NESTING";
    try { if (run && run.targetLayerName) targetLayerName = run.targetLayerName; else if (run && run.data && run.data.targetLayer) targetLayerName = run.data.targetLayer; } catch (eTL) {}
    var useCanvas = !!(run && run.useCanvas);
    var canvasRect = null;
    if (useCanvas && sheets.length) canvasRect = [sheets[0].left, sheets[0].top, sheets[0].left + sheets[0].w, sheets[0].bottom];
    for (var p = copy.pageItems.length - 1; p >= 0; p--) {
      var it = copy.pageItems[p], b = null, layerName = "";
      try { if (it.layer) layerName = it.layer.name || ""; } catch (eL) {}
      if (layerName === targetLayerName || layerName === "PRODUCTION_INFO") continue;
      if (canvasRect) {
        try { b = it.geometricBounds; } catch (eB) {}
        if (b && !(b[2] < canvasRect[0] || b[0] > canvasRect[2] || b[3] > canvasRect[1] || b[1] < canvasRect[3])) continue;
      }
      try { it.remove(); } catch (eR) {}
    }
    // Keep artboards by INDEX, not by name: the CANVAS sheet reuses the
    // user's artboard 0, which is never named "M1 Sheet" — keeping by name
    // deleted it from every EPS/AI export.
    var keepAb = {};
    for (var ki = 0; ki < sheets.length; ki++) keepAb[sheets[ki].artboardIndex] = true;
    for (var a = copy.artboards.length - 1; a >= 0; a--) {
      try { if (!keepAb[a]) copy.artboards.remove(a); } catch (eA) {}
    }
    return copy;
  } catch (err) {
    try { copy.close(SaveOptions.DONOTSAVECHANGES); } catch (eC2) {}
    throw err;
  }
}
function m1EpsSaveOptions() {
  /* v3.9.60: EPS exports embed linked files and all fonts so the saved
     file is self-contained — no missing links or missing fonts when the
     EPS is opened on another machine (or a RIP that has neither the
     linked art nor the fonts). Illustrator defaults BOTH flags to
     false, so a bare `new EPSSaveOptions()` writes an EPS that only
     REFERENCES its links and fonts. The other fields stay at their
     Illustrator defaults (compatibility, PostScript level, preview) —
     this version changes the embed flags only. */
  var o = new EPSSaveOptions();
  o.embedLinkedFiles = true;
  o.embedAllFonts = true;
  return o;
}
/* v3.10.0 (top-5 item 1, Automator guide Step 9 saveClone): AI saves
   carry the same self-contained treatment the EPS side got in
   v3.9.59/60 — a bare `new IllustratorSaveOptions()` only REFERENCES
   its links, has no PDF preview and is uncompressed, so a .ai sent to
   a printer arrived without its linked images. The four flags follow
   the guide: embedLinkedFiles + pdfCompatible from the panel's Format
   card checkboxes (both ON by default), compressed + embedICCProfile
   always ON (no toggle — there is no reason to send a printer an
   uncompressed .ai without its colour profile). Each field is set
   through its own try/catch (the guide's setp) so an Illustrator
   version without one field still saves instead of failing the run. */
var M1_AI_SAVE_OPTS = { embedLinks: true, pdfCompat: true };
function m1AiSaveOptsSet(data) {
  /* Normalise the panel's Format-card checkboxes for this run. Absent
     means ON (old stored runs, Simulate/DryRun payloads and tests that
     never carried the fields keep the guide's defaults); only an
     explicit false turns a flag off. Called at the entry of every
     export path (legacy, one-sheet, Lite) so a stale value from an
     earlier run in the same Illustrator session can never leak into
     this one. */
  data = data || {};
  M1_AI_SAVE_OPTS = { embedLinks: data.aiEmbedLinks !== false, pdfCompat: data.aiPdfCompatible !== false };
  return M1_AI_SAVE_OPTS;
}
function m1AiSaveOptions() {
  var o = new IllustratorSaveOptions();
  try { o.embedLinkedFiles = !!M1_AI_SAVE_OPTS.embedLinks; } catch (eA1) {}
  try { o.pdfCompatible = !!M1_AI_SAVE_OPTS.pdfCompat; } catch (eA2) {}
  try { o.compressed = true; } catch (eA3) {}
  try { o.embedICCProfile = true; } catch (eA4) {}
  return o;
}
function m1AiSaveLogLine() {
  /* One line per run naming the AI save options in use (mirrors the
     v3.9.60 EPS line). */
  return "AI saves embed linked files: " + (M1_AI_SAVE_OPTS.embedLinks ? "ON" : "OFF") + ", PDF compatible: " + (M1_AI_SAVE_OPTS.pdfCompat ? "ON" : "OFF") + " (compressed, ICC profile embedded).";
}
/* v3.10.4 (top-5 item 5, Automator guide Step 9 saveClone / §2.5):
   "Convert text to outlines" at save — the guide optionally runs
   createOutline() on every text frame just before saving, so the file
   prints correctly on a machine without the fonts. This is strictly
   stronger than font embedding (which v3.9.60 already does for EPS)
   and is what a print shop actually asks for when fonts are missing.
   Outlining is DESTRUCTIVE — the saved file loses editable text — so
   it is opt-in only (default OFF, panel checkbox in the Format card)
   and it runs ONLY on the export copies (the shared vector copy, the
   accessories copy, the one-sheet fresh documents, the Lite clones),
   never on the master document or the live drawn sheets. The loop
   runs backwards because outlining mutates the collection: a frame
   that has been outlined leaves textFrames and becomes path items,
   so a forward loop would skip the frame after it. Each frame gets
   its own try/catch (the guide's setp discipline) — one frame that
   cannot be outlined must not fail the save. */
var M1_OUTLINE_TEXT_ON_SAVE = false;
function m1OutlineOptsSet(data) {
  /* Normalise the panel's Format-card checkbox for this run. Absent
     means OFF (old stored runs, Simulate/DryRun payloads and tests
     that never carried the field keep editable text); only an explicit
     true turns outlining on. Called at the entry of every export path
     (legacy, one-sheet, Lite) so a stale value from an earlier run in
     the same Illustrator session can never leak into this one. */
  data = data || {};
  M1_OUTLINE_TEXT_ON_SAVE = data.outlineTextOnSave === true;
  return M1_OUTLINE_TEXT_ON_SAVE;
}
function m1OutlineLogLine() {
  /* One line per run naming whether outlining was applied (mirrors
     the v3.9.60 EPS line and the v3.10.0 AI line). */
  if (M1_OUTLINE_TEXT_ON_SAVE) return "Convert text to outlines when saving: ON — text in saved EPS/AI files is outlined (not editable), so the file prints on a machine without the fonts; the master document and the live drawn sheets are unchanged.";
  return "Convert text to outlines when saving: OFF — saved files keep editable text.";
}
function m1OutlineTextFrames(doc) {
  /* Outline every text frame of one export copy, backwards through
     the collection (see the header comment above). Returns the number
     of frames outlined. A document with no text frames outlines
     nothing and returns 0 — never an error. */
  var n = 0;
  if (!doc) return 0;
  var tfs = null;
  try { tfs = doc.textFrames; } catch (eT) { return 0; }
  if (!tfs) return 0;
  try {
    for (var i = tfs.length - 1; i >= 0; i--) {
      try { tfs[i].createOutline(); n++; } catch (eO) {}
    }
  } catch (eC) {}
  return n;
}
function m1SaveVectorCopy(copy, outDir, base, fmt) {
  /* v3.8.47 (idea (7)): a second run into the same folder must not
     overwrite the first run's file — m1UniqueFileName appends _2, _3, …
     before the extension instead. */
  var saveFile = m1UniqueFileName(outDir, base, fmt.toLowerCase());
  m1Log("Export", "Saving " + fmt + " → " + saveFile.fsName + "…");
  /* v3.10.4: outline the copy's text before saving, when the panel
     asked for it — the copy only, never the master or the live sheets. */
  if (M1_OUTLINE_TEXT_ON_SAVE) m1OutlineTextFrames(copy);
  if (fmt === "EPS") copy.saveAs(saveFile, m1EpsSaveOptions());
  else copy.saveAs(saveFile, m1AiSaveOptions());
  m1Log("Export", "Saved " + fmt + " → " + saveFile.fsName + ".");
  return saveFile.fsName;
}
/* v3.9.67 (P0-4, deep audit): the main vector file's stem per chunk — a
   split chunk's main EPS/AI must land on its own path. Until now the
   stem was the bare folder base (TEAM_01_) for EVERY chunk, so a
   3-chunk run wrote TEAM_01_.eps three times and each later chunk
   overwrote the earlier chunk's file on disk while the run reported
   success; the only thing standing between chunks was the _2 discovery
   in m1UniqueFileName, which sees the previous chunk's file only when
   it is already visible on disk when the next chunk names its file.
   The stem now carries the chunk — TEAM_01_CHUNK_1.eps, _CHUNK_2,
   _CHUNK_3 — from chunkIndex/chunkCount, which already ride on
   data.m1Split (single-call loop and the panel's chunkOptsFor alike)
   and just never reached the filename. A non-split run keeps the bare
   base, byte-identical to today, and a one-chunk "split" does too
   (chunkCount 1 is not a split). The _2 rule still applies on top, so
   a re-run of the same split order gets TEAM_01_CHUNK_1_2.eps, ….
   The AI file shares the stem through the same m1SaveVectorCopy call.
   PDF does NOT share this bug — its prefix bump reads the folder, so
   chunk 2 already writes TEAM_01_2-… — and accessories do not share
   it either: they ride on the last chunk only, so one ACCESSORIES_1
   file is written per order. Both are left alone and pinned by test. */
function m1ChunkVectorStem(base, data) {
  var sp = (data && data.m1Split) || null;
  if (sp && sp.chunkCount > 1 && typeof sp.chunkIndex === "number" && sp.chunkIndex >= 0) {
    return base.replace(/_+$/, "") + "_CHUNK_" + (sp.chunkIndex + 1);
  }
  return base;
}
// ===== END SECTION: Export copy + vector save =====
// ===== SECTION: Run reports + accessories export =====
/* v3.8.84 (S4-M7): the output folder finally gets its two report files —
   the original's `_MISS_REPORT.txt` (video 1, 17:10 Finder: output folder
   `test / TEAM_01_16 SET/` holds `_MISS_REPORT.txt` next to the sheets)
   and `Production_Report.txt` (same folder, 5:00 and 15:40). Both were
   anticipated by the build plan's Feature 8 ("use M1's existing completion
   miss list" for the miss report's contents) but never written — misses
   lived only in the run JSON, the panel completion modal and the Desktop
   log. Both files are written from data the run already has, nothing is
   invented: the miss report from `run.skips` (the same list the completion
   modal renders, same line shape — number + name + " — " + reason), the
   production report from the run summary (players, panels, sheets, fabric,
   engine, DPI, formats exported/failed, the exported file list, miss
   count). The accessories sheet is NOT built here — that is S4-M8's Media
   Control rendering, a later version.
   Names: the plain original names on the first run (`_MISS_REPORT.txt`,
   `Production_Report.txt`); a second run into the same folder gets the
   v3.8.47 suffix (`_MISS_REPORT_2.txt`, …) via m1UniqueFileName, so it
   never overwrites the first run's report — and the names can never
   collide with a sheet file (sheets are `<stem>.<ext>`, e.g. `01_2XL.png`,
   `<base>.<ext>` and `<base>-M1 Sheet N.pdf`). The file is ALWAYS written,
   even with no misses — with a clear "No misses" line — so the printer
   always finds it.
   Writes: one open-append-write-close per line through m1LogWriteFile —
   the same crash-safe flush rule as the run log, so T138's check (every
   writeln wrapped in its own open…close, never open "e") still holds.
   A report failure is a WARNING only, never a failed export: the sheets
   are already written and the run stands (degraded-mode discipline). */
function m1BaseName(p) {
  var s = String(p || "");
  var cut = Math.max(s.lastIndexOf("/"), s.lastIndexOf("\\"));
  return cut >= 0 ? s.slice(cut + 1) : s;
}
/* v3.9.77 (B3, Bengali miss report): every line is sanitised through
   m1LogSafeLine before the write — the same v3.9.49 CP1252-safe writer
   the run log uses. A File's default encoding is the system codepage
   and writeln throws on a character it cannot represent, so a missed
   player with a Bengali name used to throw on its line: the line never
   landed, the file was left partial, and written[] omitted it while the
   Production Report still pointed at it. Now the line lands with each
   unrepresentable letter as "?" — the player, the number and the reason
   survive, and the file stays readable in Notepad. There is no
   transliteration in the codebase and inventing one would risk writing
   a WRONG name on a printed report; replacement is the honest choice,
   and the player is never dropped. */
function m1WriteTextFile(path, lines) {
  var ok = true;
  for (var i = 0; i < lines.length; i++) {
    if (!m1LogWriteFile(path, m1LogSafeLine(lines[i]))) ok = false;
  }
  return ok;
}
function m1WriteRunReports(outDir, run, exp) {
  var written = [];
  try {
    var data = run.data || {};
    var misses = run.skips || [];
    var head = "Client: " + (data.client || "-") + " | Folder: " + (data.folder || "-") + " | Date: " + m1LocalDate();
    // ---- _MISS_REPORT.txt (from the completion miss list) ----
    var missLines = ["M1 JERSEY ENGINE \u2014 MISS REPORT", head,
      "Output folder: " + outDir.fsName,
      "Players rendered: " + run.renderedPlayers + " | Missed: " + misses.length, ""];
    if (misses.length) {
      missLines.push("Missed players (" + misses.length + "):");
      for (var mi = 0; mi < misses.length; mi++) {
        var m = misses[mi];
        missLines.push(((m.num ? m.num + " " : "") + (m.name || "") + " \u2014 " + (m.reason || "missed")));
      }
      /* v3.10.127 (third re-pass P3-4c): a deliberate single-set skip
         is not a miss to fix — the "fix the cause" trailer runs only
         when at least one miss is NOT a single-set skip. An
         all-single-set report says the skips were deliberate instead. */
      var anyReal127 = false;
      for (var ar127 = 0; ar127 < misses.length; ar127++) { if (!m1IsSingleSetSkipReason(misses[ar127].reason)) { anyReal127 = true; break; } }
      if (anyReal127) missLines.push("", "Missed players were not deleted \u2014 fix the cause (disabled row, filter, missing design, part switched off) and run again.");
      else missLines.push("", "Single-set skips were deliberate \u2014 pick the other set, or untick Single-set-only to print both sets.");
    } else {
      missLines.push("No misses \u2014 every player in this run was rendered.");
    }
    var missFile = null, missWritten = false;
    try {
      missFile = m1UniqueFileName(outDir, "_MISS_REPORT", "txt");
      if (m1WriteTextFile(missFile.fsName, missLines)) { written.push(missFile.fsName); missWritten = true; }
      else m1Log("Export", "WARNING: could not write the miss report " + missFile.fsName + " (the run itself is unaffected).");
    } catch (eMiss) { m1Log("Export", "WARNING: could not write the miss report: " + eMiss.message + " (the run itself is unaffected)."); }
    // ---- Production_Report.txt (from the run summary) ----
    var prodLines = ["M1 JERSEY ENGINE \u2014 PRODUCTION REPORT", head,
      "Output folder: " + outDir.fsName,
      "Engine: " + (data.engine || "?") + " | DPI: " + (data.dpi || 300) + " | Roll: " + m1FabricWidthIn(data) + " in | Sheet length: " + m1SheetLengthIn(data) + " in",
      "Players rendered: " + run.renderedPlayers + " | Panels: " + run.packed.totalPanels + " | Sheets: " + m1PlayerSheetCount(run.packed.sheets) + (m1RemainderSheetCount(run.packed.sheets) ? " (+ " + m1RemainderSheetCount(run.packed.sheets) + " remainder sheet(s))" : "") + (m1AccessoriesSheetCount(run.packed.sheets) ? " (+ " + m1AccessoriesSheetCount(run.packed.sheets) + " accessories sheet(s))" : "") +
        " | Fabric: " + run.fabricYd.toFixed(1) + " yd | Blood drawn: " + (run.bloodDrawn || 0) + " player(s)",
      "Exported: " + ((exp.exported && exp.exported.length) ? exp.exported.join(", ") : "none"),
      "Not exported: " + ((exp.failed && exp.failed.length) ? exp.failed.join("; ") : "none"),
      "Files:"];
    /* v3.8.85 (S4-M8): the accessories sheet is named in the production
       report, so the printer sees the collar solid and the quantities
       without opening Illustrator. */
    var accDetail = m1AccessoriesDetail(run);
    if (accDetail) prodLines.push("Accessories: " + accDetail + ".");
    var remDetail = m1RemainderDetail(run);
    if (remDetail) prodLines.push("Remainder: " + remDetail + ".");
    var expFiles = (exp.files || []);
    if (expFiles.length) {
      for (var fi = 0; fi < expFiles.length; fi++) prodLines.push("  " + m1BaseName(expFiles[fi]));
    } else {
      prodLines.push("  (none)");
    }
    /* v3.9.77 (B3): the Production Report names the miss report only
       when it was fully written. The old fallback ("_MISS_REPORT.txt"
       when written[] was empty) pointed at a file the run had not
       written — and on a second run into the same folder it named the
       FIRST run's file. A partial file on disk is not listed in
       written[] (written[] means fully written), so the report says
       the miss report could not be written instead. */
    if (missWritten) prodLines.push("Missed: " + misses.length + " \u2014 see " + m1BaseName(written[0]) + " for the list.");
    else prodLines.push("Missed: " + misses.length + " \u2014 the miss report could not be written; see the run log for the missed players.");
    try {
      var prodFile = m1UniqueFileName(outDir, "Production_Report", "txt");
      if (m1WriteTextFile(prodFile.fsName, prodLines)) written.push(prodFile.fsName);
      else m1Log("Export", "WARNING: could not write the production report " + prodFile.fsName + " (the run itself is unaffected).");
    } catch (eProd) { m1Log("Export", "WARNING: could not write the production report: " + eProd.message + " (the run itself is unaffected)."); }
    if (written.length) m1Log("Export", "Reports written: " + written.join(", ") + ".");
  } catch (eRep) { m1Log("Export", "WARNING: report writing failed: " + eRep.message + " (the run itself is unaffected)."); }
  return written;
}
/* v3.8.85 (S4-M8): the standalone ACCESSORIES_1.<fmt> file — the
   original's output folder holds ACCESSORIES_1.eps next to the sheet
   files (video 1, 17:10). M1's main EPS/AI file already contains the
   accessories artboard (the shared vector copy keeps every sheet
   artboard), so this is a second, trimmed copy: only the accessories
   artboard(s) are kept, and only the items on them — a fresh duplicate
   per format (no shared copy, so no stale-copy retry is needed). The
   trim is by bounds against the accessories rect(s): player pieces sit
   on other grid cells and never intersect them. A failure here never
   fails the run — the main file is already written — it is reported as
   a failed "EPS accessories" / "AI accessories" entry, and the run
   stands (degraded-mode discipline). */
function m1AccessoriesSheetsList(sheets) { var out = []; for (var i = 0; i < sheets.length; i++) if (sheets[i].accessories) out.push(sheets[i]); return out; }
function m1TrimCopyToRects(copy, rects) {
  for (var p = copy.pageItems.length - 1; p >= 0; p--) {
    var it = copy.pageItems[p], b = null;
    try { b = it.geometricBounds; } catch (eB) {}
    if (!b) continue;
    var keep = false;
    for (var r = 0; r < rects.length; r++) {
      var rc = rects[r];
      if (!(b[2] < rc[0] || b[0] > rc[2] || b[3] > rc[1] || b[1] < rc[3])) { keep = true; break; }
    }
    if (!keep) { try { it.remove(); } catch (eR) {} }
  }
}
function m1SaveAccessoriesVector(run, sheets, outDir, fmt) {
  var accSheets = m1AccessoriesSheetsList(sheets);
  if (!accSheets.length) return { ok: true, path: null };
  var rects = [];
  for (var i = 0; i < accSheets.length; i++) rects.push([accSheets[i].left, accSheets[i].top, accSheets[i].left + accSheets[i].w, accSheets[i].bottom]);
  var copy = null;
  try {
    copy = m1ExportCopyDoc(run.doc, accSheets, outDir, "ACCESSORIES_1", run);
    m1TrimCopyToRects(copy, rects);
    var file = m1UniqueFileName(outDir, "ACCESSORIES_1", fmt.toLowerCase());
    m1Log("Export", "Saving accessories " + fmt + " → " + file.fsName + "…");
    /* v3.10.4: outline the accessories copy's text before saving. */
    if (M1_OUTLINE_TEXT_ON_SAVE) m1OutlineTextFrames(copy);
    if (fmt === "EPS") copy.saveAs(file, m1EpsSaveOptions());
    else copy.saveAs(file, m1AiSaveOptions());
    m1Log("Export", "Saved accessories " + fmt + " → " + file.fsName + ".");
    try { copy.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {}
    return { ok: true, path: file.fsName };
  } catch (err) {
    try { if (copy) copy.close(SaveOptions.DONOTSAVECHANGES); } catch (eC2) {}
    return { ok: false, error: err.message };
  }
}
// ===== END SECTION: Run reports + accessories export =====
// ===== SECTION: Export internal + file naming =====
/* v3.10.114 (design-draw audit #5): list the PDF files of one export
   run — Export for Screens writes into a "PDF" subfolder of the output
   folder, so a flat outDir.getFiles misses them and the run reports a
   false "Not exported". Returns the flat listing plus the PDF-subfolder
   listing (a missing subfolder lists as empty — no existence check). */
function m1PdfListFiles(outDir, mask) {
  var found = [];
  try { found = outDir.getFiles(mask) || []; } catch (eF) {}
  try {
    var sub = new Folder(outDir.fsName + "/PDF");
    var subFiles = sub.getFiles(mask) || [];
    for (var i = 0; i < subFiles.length; i++) found.push(subFiles[i]);
  } catch (eS) {}
  return found;
}
function m1ExportInternal(run) {
  var doc = run.doc, data = run.data, sheets = run.packed.sheets;
  var PT = 72, dpi = data.dpi || 300;
  var exported = [], failed = [], exportedFiles = [];
  m1Log("Export", "Export enter: " + sheets.length + " sheet(s), formats " + m1FormatsText(data) + ", DPI " + dpi + ".");
  /* v3.9.60: EPS saves embed linked files and all fonts, so the exported
     EPS is self-contained. One line per run, not per sheet. */
  if ((data.formats || []).indexOf("EPS") !== -1) m1Log("Export", "EPS saves embed linked files and all fonts (self-contained EPS).");
  /* v3.10.0: the AI save options for this run (panel Format-card
     checkboxes, both ON unless the panel turned one off). The set call
     also resets the module value, so a previous run in the same
     Illustrator session cannot leak into this one. One log line per
     run, not per sheet. */
  m1AiSaveOptsSet(data);
  if ((data.formats || []).indexOf("AI") !== -1) m1Log("Export", m1AiSaveLogLine());
  /* v3.10.4: the outlines-at-save option for this run (panel
     Format-card checkbox, OFF unless the panel turned it on). One log
     line per run, naming whether outlining was applied — logged when
     a vector format (EPS or AI) is being saved, the formats outlining
     can touch. */
  m1OutlineOptsSet(data);
  if ((data.formats || []).indexOf("EPS") !== -1 || (data.formats || []).indexOf("AI") !== -1) m1Log("Export", m1OutlineLogLine());
  /* v3.8.94 (S4-L1): sheets packed but never drawn — refuse before any
     export touches the document. The old guard (`artboardIndex < 0`)
     never tripped on a never-drawn run: the pack never set artboardIndex
     at all, and the canvas-fit refusal throws in m1PlaceSheets before
     its assignment loop, so the index was `undefined` (`undefined < 0`
     is false) and Export sailed past the guard. On v3.8.71 that reported
     ok:true, "Exported PNG x10", with the 10 new files "exported" at
     artboardRange "NaN"; since v3.8.82 (S4-M5) the same run refuses
     instead, but with the wrong message — "The sheets changed since
     Draw" — and a never-drawn run is not a changed run. Two halves,
     both in this version: every sheet is born with `artboardIndex: -1`
     at pack time (all three packers + the accessories append), AND the
     guard now refuses anything that is not a drawn index (`!(... >= 0)`
     — rejects -1, undefined, NaN and non-numbers alike). This check runs
     first, before the v3.8.82 verification below, so a never-drawn run
     refuses with THIS "not drawn yet" message, not the sheets-changed
     one. */
  for (var gi = 0; gi < sheets.length; gi++) {
    if (!(sheets[gi].artboardIndex >= 0)) throw new Error("Sheets were packed but not drawn yet — press START again.");
  }
  /* v3.8.82 (S4-M5): verify the stored artboard indices before any
     export touches the document — an artboard deleted (or renamed)
     after Draw shifts every later index, so the old code exported the
     wrong sheet under the right filename (sheet 4's art as sheet 3)
     and, for the last sheet, activated an artboard that no longer
     exists. The Manual Review pause invites exactly that edit ("fix
     the artwork on the pages"). Each non-canvas sheet must still sit
     at its stored index under the name Draw gave it ("M1 Sheet N",
     numbered in creation order, so a canvas sheet 0 — the user's own
     artboard, never named "M1 Sheet" — is skipped: its index is still
     range-checked, and any shift that moves a later sheet is caught by
     that sheet's name check). A mismatch, a missing artboard, or an
     out-of-range index refuses the whole export with a clear "sheets
     changed since Draw" message — nothing is written, so no file can
     carry the wrong sheet's art. This runs once, before the format
     loop, so it covers raster (PNG/JPG/TIFF activation), PDF (abList)
     and the EPS/AI vector copy (keepAb by index) alike; the
     activation loop itself (v3.8.72–73) is untouched. */
  for (var vi = 0; vi < sheets.length; vi++) {
    var vIdx = sheets[vi].artboardIndex;
    if (!(vIdx >= 0) || vIdx >= doc.artboards.length) throw new Error("The sheets changed since Draw — press START again.");
    if (!sheets[vi].canvas) {
      var vName = "";
      try { vName = doc.artboards[vIdx].name; } catch (eAbName) { vName = ""; }
      /* v3.8.85 (S4-M8): an accessories sheet is named ACCESSORIES_1,
         ACCESSORIES_2, … — not "M1 Sheet N" — and it never consumed a
         "M1 Sheet N" number, so the player-sheet count below skips it. */
      if (sheets[vi].accessories) {
        if (vName !== "ACCESSORIES_" + sheets[vi].accIndex) throw new Error("The sheets changed since Draw — press START again.");
      } else if (sheets[vi].remainder) {
        /* v3.9.19 (Category D): a remainder sheet is named by its stem —
           it never consumed a "M1 Sheet N" number, so the count below
           skips it, the same as accessories. */
        if (vName !== m1RemainderStem(sheets, vi)) throw new Error("The sheets changed since Draw — press START again.");
      } else {
        var vCreated = 0;
        for (var vj = 0; vj <= vi; vj++) if (!sheets[vj].canvas && !sheets[vj].accessories && !sheets[vj].remainder) vCreated++;
        /* v3.9.15 (auto-split): a chunk's artboards are named from its
           sheet offset ("M1 Sheet 5", …), so the guard expects the
           offset too — without it every chunk after the first would
           refuse as "changed since Draw". */
        var vOff = (data.m1Split && data.m1Split.sheetOffset) || 0;
        if (vName !== "M1 Sheet " + (vCreated + vOff)) throw new Error("The sheets changed since Draw — press START again.");
      }
    }
  }
  var base = m1Clean(data.folder || "TEAM");
  // v3.6: the client folder name carries the TRUE total prints — e.g.
  // TEAM_01_15 for 15 players. v3.8 (M2): the total is the RENDERED
  // count (run.renderedPlayers), not roster.length — disabled/filtered
  // players were counted as printed. A name that already ends in the
  // total is left alone, so TEAM_01_15 never becomes TEAM_01_1515, and
  // trailing underscores are stripped first (TEAM_01_ + 15 = TEAM_01_15).
  /* v3.9.15 (auto-split): every chunk exports into the ONE order folder
     — the folder name carries the ORDER's rendered total (15), not the
     chunk's (7), or each chunk would land in its own folder.
     v3.10.142 (client > team save folders): the nested picked / client
     / team path from m1ResolveOutDir — the preflight already resolved
     this run's folder, so Export reuses it. */
  var totalPlayers = (data.m1Split && data.m1Split.orderPlayers) || run.renderedPlayers;
  var outDir = m1ResolveOutDir(data, totalPlayers, run);
  m1EnsureOutDir(outDir);
  var formats = (data.formats || []).map(function (f) { return String(f).toUpperCase(); });
  /* v3.8.99 (S4-L6): dedupe the format list (preserving order) before
     the export loop — a duplicated entry ("PNG","PNG") exported every
     sheet twice, reported "Exported PNG x2, PNG x2" and wrote the files
     twice. The dedupe runs after the upper-case map, so "png" and "PNG"
     count as the same format too. */
  var dedupedFormats = [];
  for (var df = 0; df < formats.length; df++) if (dedupedFormats.indexOf(formats[df]) < 0) dedupedFormats.push(formats[df]);
  formats = dedupedFormats;
  /* v3.8.5 (H-M7): an empty format list is a failure, not a silent
     success with no files; an unknown format is reported, not dropped. */
  if (!formats.length) return { exported: [], failed: ["No export formats selected — tick at least one format (EPS, AI, PDF, PNG, JPG or TIFF) and press START again."], files: [] };
  /* v3.8.4 (CRASH, preventive): a raster export grows with the DPI — at
     1200 DPI a 60 in sheet is 72,000x72,000 px, far more bitmap than
     Illustrator can build, and it can run out of memory and crash. Refuse
     any raster format whose sheet would exceed 32,000 px on a side or
     1,000 megapixels, and name the DPI that would work, instead of
     attempting the export.
     v3.10.36 (H7-Bug2, section audit): the size is now PER SHEET, not the
     run's MAX sheet — the old code took the biggest sheet, so one long
     sheet vetoed the format for every other sheet. A normal 7-player
     Classic at the 220-in default packs to one 59x175.9-in sheet =
     17,700x52,770 px at the default 300 DPI, and the whole TIFF format
     was refused even though it was the only sheet. The default 300 DPI
     is fine for sheets up to 106.7 in on a side — the old comment's
     "never blocks a normal run" was wrong for default-length sheets. */
  var sheetPxW = [], sheetPxH = [], sheetRasterTooBig = [], sheetRasterSafeDpi = [];
  for (var ci = 0; ci < sheets.length; ci++) {
    var sInW = sheets[ci].w / PT, sInH = (sheets[ci].top - sheets[ci].bottom) / PT;
    var pW = Math.ceil(sInW * dpi), pH = Math.ceil(sInH * dpi);
    sheetPxW.push(pW); sheetPxH.push(pH);
    sheetRasterTooBig.push(pW > 32000 || pH > 32000 || pW * pH > 1000000000);
    sheetRasterSafeDpi.push(Math.max(72, Math.min(Math.floor(32000 / Math.max(sInW, sInH)), Math.floor(Math.sqrt(1000000000 / (sInW * sInH))))));
  }
  function sheetLabel(si) {
    var sh = sheets[si];
    if (sh.remainder) return m1RemainderStem(sheets, si);
    return sh.accessories ? ("ACCESSORIES_" + sh.accIndex) : ("M1 Sheet " + m1PlayerSheetNumber(sheets, si));
  }
  // One shared duplicate serves EPS and AI (see below) — closed once,
  // after every format is done.
  var vectorCopy = null;
  for (var f = 0; f < formats.length; f++) {
    try {
      if (formats[f] === "PNG" || formats[f] === "JPG" || formats[f] === "TIFF") {
        /* v3.8 (L17): raster files are collected in a temp list and only
           recorded as exported when EVERY sheet succeeded — the v3.7
           code pushed each sheet immediately, so a failure on sheet 3
           left sheets 1-2 listed as exported while the format was
           reported as failed. */
        var rasterFiles = [], rasterOk = true, rasterErr = "", rasterIdx = [];
        m1Log("Export", "Exporting " + formats[f] + " (" + sheets.length + " sheet(s) at " + dpi + " DPI)…");
        /* v3.8.56 (M7): one suffix number for the whole format's run —
           the max first-free suffix across this format's sheet stems,
           computed BEFORE any sheet is written. The v3.8.47 code asked
           per sheet inside the loop, so a deleted _2 file made one
           sheet reuse _2 while its siblings went to _3. The cap throw
           (999) now surfaces here, via the per-format catch, as a
           failed format naming the cause — same message as before. */
        var rasterExt = formats[f].toLowerCase();
        var rasterStems = [];
        /* v3.8.85 (S4-M8): an accessories sheet exports under its own
           name — ACCESSORIES_1, ACCESSORIES_2, … (the original's file
           name) — not under a player-sheet stem. The shared-suffix rule
           (v3.8.56) still covers the whole format's stems, so a second
           run suffixes every file of the run together. */
        /* v3.9.15 (auto-split): raster stems continue across chunks — a
           chunk that restarted at sheet-1 would overwrite the previous
           chunk's files (the _2 suffix would save them, but the
           numbering would lie about the order). v3.9.18: the stems are
           the original's names (m1SheetStem), not base-sheet-N. */
        var rOff = (data.m1Split && data.m1Split.sheetOffset) || 0;
        for (var rs = 0; rs < sheets.length; rs++) rasterStems.push(m1SheetStem(run, sheets, rs, base, rOff));
        var rasterNames = m1SharedSuffixFileNames(outDir, rasterStems, rasterExt);
        /* v3.8.72 (S4-H1): PNG/JPG export has no artboardRange — the
           property does not exist on ExportOptionsPNG24 / ExportOptionsJPEG
           (Adobe Illustrator Scripting Guide: PNG24 lists only
           antiAliasing, artBoardClipping, horizontalScale, matte,
           matteColor, saveAsHTML, transparency, typename, verticalScale;
           JPEG lists only antiAliasing, artBoardClipping, blurAmount,
           horizontalScale, matte, matteColor, optimization, qualitySetting,
           saveAsHTML, typename, verticalScale), so setting it throws live
           — and the old `artboardClipping` spelling (lowercase b) is not
           a property either; the real one is `artBoardClipping`. Each
           sheet is now exported by making its artboard active first
           (doc.artboards.setActiveArtboardIndex) and the active artboard
           is restored afterwards, so every sheet file holds its own
           sheet instead of all of them holding sheet 1 (Draw leaves the
           active artboard on sheet 1). TIFF followed the same pattern
           in v3.8.73 (S4-H2) — see the TIFF branch below. */
        var prevActiveArtboard = -1;
        if (formats[f] === "PNG" || formats[f] === "JPG" || formats[f] === "TIFF") {
          try { prevActiveArtboard = doc.artboards.getActiveArtboardIndex(); } catch (ePrev) { prevActiveArtboard = -1; }
        }
        for (var s2 = 0; s2 < sheets.length; s2++) {
          /* v3.10.36 (H7-Bug2): a sheet too large for the DPI is refused
             for this format only — the rest still export. */
          if (sheetRasterTooBig[s2]) {
            failed.push(formats[f] + " (at " + dpi + " DPI this sheet would be " + sheetPxW[s2] + "x" + sheetPxH[s2] + " px — too large for Illustrator to export; lower the DPI to 72, or at most " + sheetRasterSafeDpi[s2] + " DPI, or use EPS/PDF instead) — " + sheetLabel(s2));
            continue;
          }
          try {
          var ext = rasterExt;
          var file = rasterNames[s2];
          if (formats[f] === "PNG") {
            var pngOpts = new ExportOptionsPNG24();
            pngOpts.antiAliasing = true; pngOpts.transparency = false; pngOpts.artBoardClipping = true;
            pngOpts.horizontalScale = dpi / PT * 100; pngOpts.verticalScale = dpi / PT * 100;
            doc.artboards.setActiveArtboardIndex(sheets[s2].artboardIndex);
            doc.exportFile(file, ExportType.PNG24, pngOpts);
          } else if (formats[f] === "JPG") {
            var jpgOpts = new ExportOptionsJPEG();
            jpgOpts.qualitySetting = 90;
            // JPG has no DPI property — scale it like PNG so the DPI setting
            // is honoured instead of always exporting at 72 dpi.
            jpgOpts.horizontalScale = dpi / PT * 100; jpgOpts.verticalScale = dpi / PT * 100;
            doc.artboards.setActiveArtboardIndex(sheets[s2].artboardIndex);
            doc.exportFile(file, ExportType.JPEG, jpgOpts);
          } else {
            var tifOpts = new ExportOptionsTIFF();
            /* v3.8.73 (S4-H2): TIFF `artboardRange` is silently ignored
               live unless `saveMultipleArtboards` is true (Adobe's guide:
               "If `saveMultipleArtboards` is `true`, this is considered
               for multi-asset extraction" — default false), so every
               sheet file held the active artboard (sheet 1) with no
               error. The fix uses the same per-sheet
               `setActiveArtboardIndex` loop as PNG/JPG (v3.8.72) instead
               of setting the flag: with the flag true, Illustrator's
               multi-asset extraction may write several files per
               `exportFile` call and name them itself, which would break
               the per-sheet filename scheme and the record-only-after-
               success accounting; the activation loop makes each
               `exportFile` write exactly the active artboard into
               exactly the named file, with no reliance on range
               semantics at all. `artboardRange` is dropped, not kept
               alongside the activation — it would be dead. `resolution`
               is a real TIFF property and stays; the try/catch-wrapped
               `artboardClipping` stays too (TIFF has no such property). */
            tifOpts.resolution = dpi;
            try { tifOpts.artboardClipping = true; } catch (eClip) {}
            doc.artboards.setActiveArtboardIndex(sheets[s2].artboardIndex);
            doc.exportFile(file, ExportType.TIFF, tifOpts);
          }
          // Record the file only AFTER the export succeeded — a failed
          // export must not appear in the file list as if it existed.
          rasterFiles.push(file.fsName);
          rasterIdx.push(s2);
          } catch (eSheet) { rasterOk = false; rasterErr = eSheet.message; break; }
        }
        /* v3.8.72 (S4-H1), extended to TIFF in v3.8.73 (S4-H2): restore
           the active artboard the export found —
           Draw leaves it on sheet 1, and the next format (or the next
           run) must not find it stranded on the last sheet. The break
           above still reaches here, so a failed sheet restores too. A
           restore failure is only a warning — the files are already
           written, and the export result stands. */
        if ((formats[f] === "PNG" || formats[f] === "JPG" || formats[f] === "TIFF") && prevActiveArtboard >= 0) {
          try { doc.artboards.setActiveArtboardIndex(prevActiveArtboard); } catch (eRestore) { m1Log("Export", "WARNING: could not restore the active artboard after " + formats[f] + " export: " + eRestore.message); }
        }
        /* v3.10.36 (H7-Bug2): the label counts only the sheets this format
           actually wrote — a sheet refused for size is named in `failed`,
           never counted as exported. With no refusal rasterIdx is every
           sheet, so the label is byte-identical to the old one. The
           `rasterFiles.length` guard also stops an all-refused format
           reporting "TIFF x0". */
        /* v3.10.120 (re-pass P3-5, deep check): same root as the
           one-sheet finish — a format that failed mid-run still has
           the sheets it wrote before failing on disk, so list them
           even when the format failed. */
        if (rasterFiles.length) exportedFiles = exportedFiles.concat(rasterFiles);
        if (rasterOk && rasterFiles.length) {
          /* v3.8.85 (S4-M8): the count is player sheets; the accessories
             file is named, not counted as a player sheet — "PNG x5 +
             ACCESSORIES_1", never "PNG x6". */
          var rAccNames = [];
          var rRemNames = [];
          var rPlayerCount = 0;
          for (var ri = 0; ri < rasterIdx.length; ri++) {
            var rsh = sheets[rasterIdx[ri]];
            if (rsh.accessories) rAccNames.push("ACCESSORIES_" + rsh.accIndex);
            else if (rsh.remainder) rRemNames.push(m1RemainderStem(sheets, rasterIdx[ri]));
            else rPlayerCount++;
          }
          /* v3.9.19 (Category D): the remainder files are named, not
             counted as player sheets — "PNG x2 + SLEEVE_HALF_1COPY, …",
             never "PNG x8". */
          var rLabel = formats[f] + " x" + rPlayerCount + (rRemNames.length ? " + " + rRemNames.join(", ") : "") + (rAccNames.length ? " + " + rAccNames.join(", ") : "");
          exported.push(rLabel); m1Log("Export", "Exported " + rLabel + ".");
        }
        else if (!rasterOk) failed.push(formats[f] + " (exported " + rasterFiles.length + " of " + sheets.length + " sheets before failing: " + rasterErr + " — those files are on disk, the rest are not)");
      } else if (formats[f] === "PDF") {
        m1Log("Export", "Exporting PDF (artboards " + sheets.map(function (s) { return s.artboardIndex + 1; }).join(",") + ")…");
        var pdfOpts = new ExportForScreensPDFOptions();
        try { pdfOpts.pdfPreset = "[Press Quality]"; } catch (ePreset) {}
        var itemToExport = new ExportForScreensItemToExport();
        // Exact artboard indices, comma-separated — never a first–last range:
        // with CANVAS the M1 sheets are not contiguous (your artboards sit
        // between them) and a range would export your own artboards too.
        var abList = [];
        for (var ai = 0; ai < sheets.length; ai++) abList.push(String(sheets[ai].artboardIndex + 1));
        itemToExport.artboards = abList.join(",");
        itemToExport.document = false;
        // 5th argument is a filename PREFIX: files are named
        // <base>-M1 Sheet 1.pdf, <base>-M1 Sheet 2.pdf, … (one per sheet).
        /* v3.8.18 (R-H3): capture the clock BEFORE the export — the
           freshness check below compares each listed file's modified
           time against it. The output folder is reused across runs
           (same folder name + same rendered-player count gives the
           same outDir), so a plain presence check reports the PREVIOUS
           run's PDFs as this run's success when this run writes
           nothing. File.modified is a documented ExtendScript File
           property (a Date — see the JavaScript Tools Guide, File
           object reference; myFile.modified.getTime() is the usual
           use). A file with no readable modified time is never counted
           as fresh, so a host that cannot read it fails closed instead
           of reporting a stale success. Nothing is deleted: the
           previous run's files stay on disk, they are simply not
           listed as this run's output. */
        /* v3.8.47 (idea (7)): Export for Screens builds each PDF name
           itself from the 5th-argument prefix + the artboard name, so a
           per-file _2 suffix is impossible — instead, when files with
           this prefix already exist in the folder, the PREFIX is bumped
           (TEAM_01- → TEAM_01_2- → TEAM_01_3- …) so this run writes new
           files and never overwrites the previous run's PDFs. The sheet
           part of the name is unchanged, and the freshness listing below
           uses the same prefix, so only this run's files count (the
           v3.8.18 check is unchanged). A same-name re-run is now a _2
           run — T186's old same-names expectation is superseded. */
        var pdfPrefix = base + "-", pdfTry = 1, pdfHadEarlier = false;
        while (pdfTry <= 100) {
          var pdfExisting = [];
          try { pdfExisting = m1PdfListFiles(outDir, pdfPrefix + "*.pdf"); } catch (ePdfPre) {}
          if (!pdfExisting || !pdfExisting.length) break;
          pdfHadEarlier = true;
          pdfTry++;
          /* Strip a trailing underscore from the base first (the Folder
             text "TEAM_01_" does that), the way m1UniqueFileName does
             for the other formats — so the second run reads TEAM_01_2-,
             not TEAM_01__2-. */
          pdfPrefix = base.replace(/_+$/, "") + "_" + pdfTry + "-";
        }
        /* v3.8.55 (M6): the bump is capped at 100 prior runs — plain,
           _2 … _100. The v3.8.47 loop stopped at 99, so it never checked
           the _100 prefix: a 101st run exported with it and silently
           OVERWROTE the _100 run's PDFs while reporting plain success
           (the raster/vector 999-cap throws instead). Now the loop
           checks _100 too, and when every prefix is taken the PDF
           export fails cleanly with the same "Too many files named …"
           message — the per-format catch reports it as a failed format
           and no file is written. A free _100 prefix is still used. */
        if (pdfTry > 100) throw new Error("Too many files named " + base + "-*.pdf in " + outDir.fsName + " — move or rename the old files and run again.");
        var pdfBefore = new Date();
        pdfBefore = new Date(Math.floor(pdfBefore.getTime() / 1000) * 1000);
        doc.exportForScreens(outDir, ExportForScreensType.SE_PDF, pdfOpts, itemToExport, pdfPrefix);
        // Record the files that were actually written. Export for Screens
        // appends the ARTBOARD name to the prefix, so the name is not
        // "<base>-M1 Sheet N.pdf" — the CANVAS sheet reuses the user's
        // artboard name, so a guessed name would not exist on disk (M2).
        /* v3.8 (L17): if the directory listing finds nothing, say so —
           the v3.7 fallback pushed GUESSED file names ("base-M1 Sheet
           N.pdf") that did not exist on disk. */
        /* v3.8.16 (H9): PDF is recorded as exported ONLY after the
           directory listing finds the files — the v3.8.15 code pushed
           "PDF" before the listing, so a no-files PDF was reported as
           BOTH exported and failed ("Exported PDF … Not exported: PDF").
           PNG/JPG/TIFF already push only inside if (rasterOk) and EPS/AI
           only after saveAs returns, so this pattern was PDF-only. */
        /* v3.8.18 (R-H3): presence alone is not proof — a file counts
           as this run's ONLY when its modified time is at or after
           pdfBefore, so files left over from an earlier run in the
           same folder are ignored; and the fresh count must match the
           sheet count, so a partial write (2 of 5 sheets landed) is
           reported as failed, with the count, not as a full export.
           A same-name re-export still succeeds: Export for Screens
           rewrites the file, which refreshes its modified time. */
        var pdfFresh = [], pdfFound = 0;
        try {
          var pdfFiles = m1PdfListFiles(outDir, pdfPrefix + "*.pdf");
          pdfFound = pdfFiles.length;
          for (var pf = 0; pf < pdfFiles.length; pf++) {
            var pdfF = pdfFiles[pf];
            if (pdfF.modified && typeof pdfF.modified.getTime === "function" && pdfF.modified.getTime() >= pdfBefore.getTime()) pdfFresh.push(pdfF.fsName);
          }
        } catch (eList) {}
        if (pdfFresh.length > 0 && pdfFresh.length >= sheets.length) {
          for (var pf2 = 0; pf2 < pdfFresh.length; pf2++) exportedFiles.push(pdfFresh[pf2]);
          exported.push("PDF"); m1Log("Export", "Exported PDF.");
        } else if (pdfFresh.length > 0) {
          /* v3.10.122 (re-pass2 P3-2): same as the raster/EPS/AI branches - a PDF that failed mid-run still has the sheets it wrote before failing on disk; list them, so files[] matches the message that says the files are on disk. */
          for (var pf3 = 0; pf3 < pdfFresh.length; pf3++) exportedFiles.push(pdfFresh[pf3]);
          failed.push("PDF (exported only " + pdfFresh.length + " of " + sheets.length + " sheets — those files are on disk, the rest are not; check the folder)");
        }
        else if (pdfFound > 0 || pdfHadEarlier) failed.push("PDF (export reported success but no new PDF files were written in this run — only files from an earlier run were found in the output folder; check the folder)");
        else failed.push("PDF (export reported success but no " + pdfPrefix + "*.pdf files were found in the output folder — check the folder)");
      } else if (formats[f] === "EPS" || formats[f] === "AI") {
        /* v3.8.4 (CRASH): EPS/AI used to duplicate the whole document
           once PER FORMAT, and on any copy failure it fell back to
           doc.saveAs on the LIVE document — re-saving the user's own
           file as EPS/AI and then trying to restore it to .ai. Both
           are gone: ONE shared duplicate serves EPS and AI, and a
           failed copy is a plain failure message (the live document
           is never saved by the extension). If the shared copy goes
           stale after the first saveAs, that format alone retries
           with a fresh duplicate. */
        try {
          if (!vectorCopy) vectorCopy = m1ExportCopyDoc(doc, sheets, outDir, base, run);
          /* v3.9.67 (P0-4, deep audit): the vector stem carries the
             chunk (m1ChunkVectorStem) — the bare base would name every
             chunk's main EPS/AI identically. */
          var vecBase = m1ChunkVectorStem(base, data);
          var savedPath, capFailed = false;
          try { savedPath = m1SaveVectorCopy(vectorCopy, outDir, vecBase, formats[f]); }
          catch (eSave2) {
            /* v3.8.59 (L3): a 999-cap failure is NOT a stale copy — the
               folder is full, so a fresh duplicate can never succeed.
               Report the cap error directly, without the retry and
               without the "export copy failed" wrapper; the shared copy
               is still closed once after all formats are done, as on
               the success path. */
            if (/^Too many files named/.test(eSave2.message || "")) {
              failed.push(formats[f] + " (" + eSave2.message + ")");
              capFailed = true;
            } else {
              try { vectorCopy.close(SaveOptions.DONOTSAVECHANGES); } catch (eC3) {}
              vectorCopy = m1ExportCopyDoc(doc, sheets, outDir, base, run);
              savedPath = m1SaveVectorCopy(vectorCopy, outDir, vecBase, formats[f]);
            }
          }
          if (!capFailed) {
            exported.push(formats[f]); exportedFiles.push(savedPath);
            /* v3.8.85 (S4-M8): the standalone ACCESSORIES_1.<fmt> file
               next to the main file — the original's folder layout. A
               failure here is a failed accessories entry only: the main
               file was already written, the accessories sheet is in the
               document and in the main file, and the run stands. */
            if (m1AccessoriesSheetCount(sheets)) {
              var accSaved = m1SaveAccessoriesVector(run, sheets, outDir, formats[f]);
              if (accSaved.ok && accSaved.path) exportedFiles.push(accSaved.path);
              else if (!accSaved.ok) failed.push(formats[f] + " accessories (" + accSaved.error + " — the main " + formats[f] + " file was still written)");
            }
          }
        } catch (eCopy) {
          /* v3.8.59 (L3): the same direct report when the cap is hit on
             the retry instead — the cap error is never wrapped as an
             export-copy failure anywhere in this branch. */
          if (/^Too many files named/.test(eCopy.message || "")) failed.push(formats[f] + " (" + eCopy.message + ")");
          else failed.push(formats[f] + " (export copy failed: " + eCopy.message + " — the document was not changed; try PDF instead, it does not need a copy)");
        }
      } else {
        /* v3.8.5 (H-M7): unknown formats are reported, not silently dropped. */
        failed.push(formats[f] + " (unknown export format — use EPS, AI, PDF, PNG, JPG or TIFF)");
      }
    } catch (eFmt) { failed.push(formats[f] + " (" + eFmt.message + ")"); }
  }
  // Close the shared vector copy once, after all formats are done.
  if (vectorCopy) { try { vectorCopy.close(SaveOptions.DONOTSAVECHANGES); m1Log("Export", "Vector export copy closed."); } catch (eClose) { m1Log("Export", "WARNING: could not close the vector export copy: " + eClose.message); } }
  /* v3.8.84 (S4-M7): the two report files land in the same output folder
     as the sheets — after the format loop, so a partial export still gets
     its reports, and after the vector copy is closed. A report failure
     never fails the export (m1WriteRunReports only warns); the written
     paths ride along in `reports`, NOT in `files` — T183/T187 pin `files`
     to exactly what the formats wrote. The no-formats early return above
     writes no reports: that export was refused and produced no output. */
  /* v3.9.15 (auto-split): a split chunk writes NO per-chunk reports —
     the folder gets ONE aggregate Production_Report + _MISS_REPORT for
     the whole order, written by the split wrapper after the last chunk
     (m1ExportSplitAware). A chunk's own report would name only its own
     players and mislead the printer. outDir rides along so the wrapper
     knows where the aggregate reports belong. */
  var reports = run.m1SplitNoReports ? [] : m1WriteRunReports(outDir, run, { exported: exported, failed: failed, files: exportedFiles });
  m1Log("Export", "Export done: exported [" + exported.join(", ") + "]" + (failed.length ? "; NOT exported: " + failed.join("; ") : "") + ".");
  return { exported: exported, failed: failed, files: exportedFiles, reports: reports, outDir: outDir.fsName };
}
function m1RunMessage(run, exp) {
  var data = run.data;
  /* v3.8.81 (S4-M4): the reuse claim must key off whether sheet 0
     ACTUALLY reuses the artboard (packed.sheets[0].canvas), not off the
     requested option (data.canvas). On a too-small artboard the packer
     drops the canvas and sheet 0 is a fresh roll sheet, while the old
     code still claimed reuse and labelled the engine "reuse artboard".
     A too-small artboard with fresh roll sheets is a valid run — it is
     just not a reuse — so the message says so instead of refusing. */
  var reused = !!(run.packed.sheets.length && run.packed.sheets[0].canvas);
  var msg = "Done: " + run.renderedPlayers + " players, " + run.packed.totalPanels + " panels on " + m1PlayerSheetCount(run.packed.sheets) +
    " sheet(s) (" + data.engine + (reused ? ", reuse artboard" : "") + "). Fabric: " + run.fabricYd.toFixed(1) + " yd." + m1AccessoriesSummary(run) + m1RemainderSummary(run);
  /* v3.9.16 (one-sheet-at-a-time): the pack still reuses the artboard
     SIZE for sheet 1 (so the layouts stay byte-identical), but the sheet
     is built in a fresh document — nothing was drawn over the user's
     artboard, so the old sentence would lie. The engine label
     "(classic, reuse artboard)" still stands: it names the packing. */
  if (reused && run.drawMode === "one-sheet") msg += " Reuse artboard was on, but this run exports one sheet at a time — the first sheet is a fresh roll sheet in its own document, so nothing was drawn over your artboard.";
  else if (reused) msg += " Reuse artboard is on: the first sheet reuses your artboard — pieces were drawn over anything already on it.";
  else if (data.canvas) msg += " Your artboard was too small for the largest piece, so the first sheet is a fresh roll sheet — nothing was drawn over your artboard.";
  /* v3.9.15 (auto-split): the folder name carries the order total, not
     the chunk's rendered count — same rule as m1ExportInternal.
     v3.10.142 (client > team save folders): the message names the
     folder Export actually wrote to (exp.outDir — the nested picked /
     client / team path, _2 numbering included), never a recomputed
     name, so the two can never disagree. */
  if (exp.exported.length) msg += " Exported " + exp.exported.join(", ") + " to " + ((exp && exp.outDir) || (run && run.m1OutDirFsName) || "") + ".";
  if (exp.failed.length) msg += " Not exported: " + exp.failed.join("; ") + ".";
  /* v3.8.84 (S4-M7): name the reports so the printer knows they are in
     the folder — basenames only (the folder is named in the sentence
     above); on a re-run into the same folder these are the _2 names. */
  if (exp.reports && exp.reports.length) {
    var repNames = [];
    for (var ri = 0; ri < exp.reports.length; ri++) repNames.push(m1BaseName(exp.reports[ri]));
    msg += " Reports written: " + repNames.join(", ") + ".";
  }
  return msg;
}
/* v3.8 (M2/L18): ONE folder-name rule, used by the export and by the
   run message, so the two can never disagree (the message used to double
   the suffix: TEAM_01_15 reported as TEAM_01_15_15). The total is the
   RENDERED player count. */
function m1FolderName(base, totalPlayers) {
  var folderBase = base.replace(/_+$/, "");
  if (folderBase.slice(-(String(totalPlayers).length + 1)) !== "_" + totalPlayers) folderBase = folderBase + "_" + totalPlayers;
  return folderBase;
}
/* v3.10.142 (client > team save folders, feature): the client folder
   name — the cleaned Client-box value; an empty or missing client
   saves under "M1 Jersey" (Md., 2026-12-04). m1Clean alone would
   return "TEAM" for an empty string, so the empty check comes first. */
function m1ClientFolderName(data) {
  var raw = (data && data.client != null) ? String(data.client) : "";
  if (!raw.replace(/^\s+|\s+$/g, "")) return "M1 Jersey";
  return m1Clean(raw);
}
/* v3.10.142 (client > team save folders, feature): ONE out-dir rule —
   picked folder / client folder / team folder. The client folder is
   REUSED when it already exists (a client printing for several teams
   keeps one folder); the team folder is the m1FolderName name (folder
   text + player total), numbered _2, _3, ... until free when a folder
   of that name already sits inside the client folder (underscore
   style, the same rule m1FirstFreeSuffix uses for files). The
   resolved folder is STABLE within one run: a preflight-resolved
   folder is remembered on the run (a fresh resolve would number it
   _2, because preflight just created it) and, for a split chunk, on
   the split accumulator (all chunks share the one order folder; the
   full-order Pack resets the accumulator, so a fresh re-run resolves
   fresh, while a resume never re-packs and reuses the same folder). */
function m1ResolveOutDir(data, totalPlayers, run) {
  if (run && run.m1OutDirFsName) return new Folder(run.m1OutDirFsName);
  if (data && data.m1Split && M1_SPLIT_ACC && M1_SPLIT_ACC.chunkCount === data.m1Split.chunkCount && M1_SPLIT_ACC.orderPlayers === data.m1Split.orderPlayers && M1_SPLIT_ACC.outDirFsName) return new Folder(M1_SPLIT_ACC.outDirFsName);
  var saveBase = m1ResolveFolder(data.saveFolder);
  var clientDir = new Folder(saveBase.fsName + "/" + m1ClientFolderName(data));
  var teamBase = m1FolderName(m1Clean(data.folder || "TEAM"), totalPlayers);
  var teamStem = teamBase.replace(/_+$/, "");
  var outDir = new Folder(clientDir.fsName + "/" + teamBase);
  var n = 1;
  while (outDir.exists) {
    n++;
    if (n > 999) throw new Error("Too many folders named " + teamBase + " in " + clientDir.fsName + " — move or rename the old folders and run again.");
    outDir = new Folder(clientDir.fsName + "/" + teamStem + "_" + n);
  }
  return outDir;
}
/* v3.10.142: create a folder AND its parents (the client folder may
   not exist yet) — ExtendScript create() does not promise parents.
   The node mock's Folder has no .parent, so the walk stops at the dir
   itself there; in real ExtendScript the chain climbs to the root,
   whose exists is true, so nothing above the save root is created. */
function m1EnsureOutDir(outDir) {
  var chain = [], d = outDir;
  while (d) {
    chain.unshift(d);
    var p = null;
    try { p = d.parent; } catch (eP) { p = null; }
    if (!p || !p.fsName || p.fsName === d.fsName) break;
    d = p;
  }
  for (var i = 0; i < chain.length; i++) {
    if (!chain[i].exists) { try { chain[i].create(); } catch (eC) {} }
  }
}
/* v3.8.47 (idea (7) — duplicate-filename suffix): the first free name
   for stem.ext in outDir — stem.ext when nothing collides, else
   stem_2.ext, stem_3.ext, … The existing naming scheme is kept exactly;
   only the _2/_3 suffix is added, before the extension. The caller
   decides what stem is (base for EPS/AI, the original-style stem for raster); PDF
   cannot use this — Export for Screens builds its own filenames from a
   prefix, so PDF bumps the prefix instead (see m1ExportInternal). */
function m1FirstFreeSuffix(outDir, stem, ext) {
  /* The suffix number m1UniqueFileName would pick for this one stem —
     1 means the plain name is free. Same walk, same 999-cap throw. */
  var f = new File(outDir.fsName + "/" + stem + "." + ext);
  var n = 1;
  /* A stem that ends in underscores (the Folder text "TEAM_01_" does)
     would suffix as TEAM_01__2.eps — strip them for the SUFFIXED name
     only, the way m1FolderName already strips them for the folder, so
     the second run reads TEAM_01_2.eps. The plain first try is the
     existing name, unchanged. */
  var stemBase = stem.replace(/_+$/, "");
  /* Safety cap: a host whose File.exists never clears must fail
     visibly, never spin — the caller reports the format as failed
     with this message. (Found live: the JSON-less test's File mock
     answered exists=true for every path once any log line was
     written, and the uncapped loop spun the CPU until killed.) */
  while (f.exists) {
    n++;
    if (n > 999) throw new Error("Too many files named " + stem + ".* in " + outDir.fsName + " — move or rename the old files and run again.");
    f = new File(outDir.fsName + "/" + stemBase + "_" + n + "." + ext);
  }
  return n;
}
function m1SharedSuffixFileNames(outDir, stems, ext) {
  /* v3.8.56 (M7): ONE suffix number for a whole format's files in one
     run — the max first-free suffix across that format's stems. The
     v3.8.47 code asked m1UniqueFileName per sheet, so after one _2
     file was deleted between runs a re-run wrote _3, _3, _2, _3, _3
     — sheet 3 reused the freed _2 while its siblings went to _3, and
     a run's files no longer looked like one run. Now every stem in
     the run shares the highest first-free suffix, exactly like PDF's
     one prefix per run. A run whose every stem is free still writes
     plain names (n == 1). */
  var n = 1, i;
  for (i = 0; i < stems.length; i++) {
    var s = m1FirstFreeSuffix(outDir, stems[i], ext);
    if (s > n) n = s;
  }
  /* v3.8.66 (S3-M1): the max first-free suffix can still name a file
     that already exists for another stem — after runs 1–4, deleting
     sheet-1_2 and sheet-2_4 leaves first-free 2 for sheet-1 and 4 for
     sheet-2, so the shared n = 4 would silently overwrite the existing
     sheet-1_4. Bump n until the shared name is free for EVERY stem,
     re-checking all stems each time (a later stem can hold _5 while an
     earlier one does not). Same 999-cap throw as m1FirstFreeSuffix —
     the caller reports the format as failed with this message. */
  var clash = true;
  while (clash) {
    clash = false;
    for (i = 0; i < stems.length; i++) {
      var chkBase = stems[i].replace(/_+$/, "");
      var chk = new File(outDir.fsName + "/" + (n === 1 ? stems[i] : chkBase + "_" + n) + "." + ext);
      if (chk.exists) { clash = true; break; }
    }
    if (clash) {
      n++;
      if (n > 999) throw new Error("Too many files named " + stems[0] + ".* in " + outDir.fsName + " — move or rename the old files and run again.");
    }
  }
  var out = [];
  for (i = 0; i < stems.length; i++) {
    var stemBase = stems[i].replace(/_+$/, "");
    out.push(new File(outDir.fsName + "/" + (n === 1 ? stems[i] : stemBase + "_" + n) + "." + ext));
  }
  return out;
}
function m1UniqueFileName(outDir, stem, ext) {
  var n = m1FirstFreeSuffix(outDir, stem, ext);
  var stemBase = stem.replace(/_+$/, "");
  return new File(outDir.fsName + "/" + (n === 1 ? stem : stemBase + "_" + n) + "." + ext);
}
function m1WarningsJson() {
  var out = [];
  for (var i = 0; i < (M1_LAST_WARNINGS || []).length; i++) out.push('"' + m1JsonEscape(M1_LAST_WARNINGS[i]) + '"');
  return "[" + out.join(",") + "]";
}
function m1IgnoredFiltersJson() {
  var out = [];
  for (var i = 0; i < (M1_LAST_IGNORED_FILTERS || []).length; i++) out.push('"' + m1JsonEscape(M1_LAST_IGNORED_FILTERS[i]) + '"');
  return "[" + out.join(",") + "]";
}
function m1FilesJson(files) {
  var out = [];
  for (var i = 0; i < files.length; i++) out.push('"' + m1JsonEscape(files[i]) + '"');
  return "[" + out.join(",") + "]";
}

// ===== END SECTION: Export internal + file naming =====
// ===== SECTION: Auto-split into multiple runs =====
// ---- v3.9.15 (Category D, option A): auto-split ---------------------------
// An order whose sheets cannot all fit on Illustrator's canvas (16,383 pt
// total) is split into chunks, each chunk fitting the grid, and the chunks
// run one after another into the ONE order folder. Pack/draw loop only —
// the yard estimate and all four packers are untouched: a chunk packs
// exactly as the same roster would pack on its own in v3.9.14.
//   Chunk size comes from the grid itself (m1GridLayouts), never from a
// hardcoded player count — so it stays correct if the artboard or roll
// changes. A chunk is a run of roster rows in order (bulk rows stay
// whole); the planner extends each chunk while a tentative pack of it
// still fits, and closes it before the row that would overflow. The
// accessories sheets ride on the LAST chunk only, and every chunk is
// sized as if it carried them (capacity minus accessories sheets), so
// the last chunk still fits with them appended. A single row that alone
// overflows stays its own chunk and refuses at Draw with the
// split-variant message — auto-split never turns a refusal into a
// silent partial run.
//   The folder name carries the ORDER total in every chunk; raster
// stems and artboard names continue across chunks by sheetOffset, so
// no chunk overwrites another (vector single-files and PDF prefixes
// keep their existing _2 / prefix-bump rules, which is what names the
// second chunk's files). Reports are aggregate: per-chunk reports are
// suppressed and the last chunk writes ONE Production_Report +
// _MISS_REPORT for the whole order. If a later chunk fails, the
// earlier chunks' exports stay on disk and the error names the chunk
// that stopped and how many already exported.
var M1_SPLIT_ACC = null;
function m1SplitPlan(data, fullRun) {
  var doc = fullRun.doc;
  var PT = 72, rollIn = m1FabricWidthIn(data), rollW = rollIn * PT, sheetH = m1SheetLengthIn(data) * PT;
  var grid = m1GridLayouts(doc, rollW, sheetH, m1MaxSheetH(fullRun.packed.sheets));
  var capacity = (grid.best && grid.best.cells.length) || 0;
  var totalNonCanvas = 0;
  for (var t = 0; t < fullRun.packed.sheets.length; t++) if (!fullRun.packed.sheets[t].canvas) totalNonCanvas++;
  var plan = { needed: false, capacity: capacity, totalSheets: totalNonCanvas,
    totalPlayerSheets: m1PlayerSheetCount(fullRun.packed.sheets),
    totalAccSheets: m1AccessoriesSheetCount(fullRun.packed.sheets),
    totalRemSheets: m1RemainderSheetCount(fullRun.packed.sheets),
    totalRendered: fullRun.renderedPlayers, totalPanels: fullRun.packed.totalPanels,
    chunks: [{ start: 0, count: (data.roster || []).length, rendered: fullRun.renderedPlayers,
      playerSheets: m1PlayerSheetCount(fullRun.packed.sheets), sheetOffset: 0,
      copyOffset: { half: 0, full: 0, mix: 0 } }] };
  if (totalNonCanvas <= capacity) return plan;
  /* Accessories reserve (see the section header): every chunk is sized
     as if it carried the accessories sheets, so the last chunk cannot
     overflow once they are appended. */
  var accPlan = m1AccessoriesPlan(data, rollW, sheetH);
  var accSheets = accPlan ? accPlan.sheets : 0;
  var playerCap = capacity - accSheets;
  if (playerCap < 1) playerCap = 1;
  var roster = data.roster || [];
  /* Tentative packs are pure packing, but m1BuildPieces still writes
     the run's skips/warnings globals — save and restore them exactly
     as M1JerseySimulate does, so planning never leaks into the run. */
  var savedSkips = M1_LAST_SKIPS, savedWarnings = M1_LAST_WARNINGS, savedIgnored = M1_LAST_IGNORED_FILTERS;
  /* v3.9.19 (Category D): the COPY/MIX numbers continue across chunks —
     the cumulative counts from the chunks closed so far. Every tentative
     pack for the chunk being built carries this offset, so its remainder
     sheets are numbered globally and the maxima read back from the last
     fitting candidate are the chunk's own. */
  var cumCopy = { half: 0, full: 0, mix: 0 };
  var chunks = [];
  try {
    var start = 0;
    while (start < roster.length) {
      /* v3.9.71 (deep audit A3): fitSheets counts ALL non-canvas sheets
         (player + remainder + accessories) — that is the CAPACITY measure
         (a chunk fits the grid only if its total sheets fit). fitPlayerSheets
         counts PLAYER sheets only (m1PlayerSheetCount, the same function
         the aggregate totals use) — that is what the plan reports as the
         chunk's playerSheets and what sheetOffset accumulates, so artboard
         names, file stems and info-frame SHEET n/N never skip numbers
         across chunks. The old code stored fitSheets as playerSheets, so
         a chunk with remainder sheets inflated every later chunk's offset
         (the A3 shape: chunk 0 reported 7 where its Pack has 5 player
         sheets, chunk 1's offset was 7 instead of 5). */
      var end = start, fitEnd = start, fitRendered = 0, fitSheets = 0, fitPlayerSheets = 0, fitRemMax = { half: 0, full: 0, mix: 0 };
      while (end < roster.length) {
        var d2 = {};
        for (var k in data) d2[k] = data[k];
        d2.roster = roster.slice(start, end + 1);
        /* v3.9.62 (Block arrange): a split-planning candidate is an AUTO
           pack of a roster slice — it never carries the full order's
           hand arrangement (the chunks run the auto pack). */
        delete d2.customArrangement;
        d2.m1Split = { lastChunk: false, copyOffset: { half: cumCopy.half, full: cumCopy.full, mix: cumCopy.mix } };
        /* v3.9.19 (T265d): a candidate slice of only disabled/filtered
           rows packs to nothing — m1PackInternal throws "Nothing to
           draw" — but that is a valid zero-sheet fit, not a planning
           error: the chunk is absorbed by the merge step below (its
           misses are recorded by the chunk that now holds it). Any
           other pack error is real and still propagates. */
        var cand = null;
        try { cand = m1PackInternal(d2); } catch (eCand) {
          if (eCand && eCand.message && eCand.message.indexOf("Nothing to draw") === 0) {
            fitEnd = end + 1; fitRendered = 0; fitSheets = 0; fitPlayerSheets = 0; end++;
            continue;
          }
          throw eCand;
        }
        var nc = 0;
        for (var ci = 0; ci < cand.packed.sheets.length; ci++) if (!cand.packed.sheets[ci].canvas) nc++;
        if (nc <= playerCap) { fitEnd = end + 1; fitRendered = cand.renderedPlayers; fitSheets = nc; fitPlayerSheets = m1PlayerSheetCount(cand.packed.sheets); fitRemMax = m1RemainderCopyMax(cand.packed); end++; }
        else break;
      }
      if (fitEnd === start) {
        /* The first row alone overflows — its own chunk, which refuses
           at Draw with the split-variant message (never silently
           dropped, never folded into a neighbour). */
        var dSolo = {};
        for (var k2 in data) dSolo[k2] = data[k2];
        dSolo.roster = roster.slice(start, start + 1);
        delete dSolo.customArrangement; /* v3.9.62 (Block arrange): see the candidate above — a solo-chunk pack is auto too. */
        dSolo.m1Split = { lastChunk: false, copyOffset: { half: cumCopy.half, full: cumCopy.full, mix: cumCopy.mix } };
        var solo = m1PackInternal(dSolo);
        chunks.push({ start: start, count: 1, rendered: solo.renderedPlayers, playerSheets: m1PlayerSheetCount(solo.packed.sheets), sheetOffset: 0,
          copyOffset: { half: cumCopy.half, full: cumCopy.full, mix: cumCopy.mix } });
        cumCopy = m1RemainderCopyMax(solo.packed);
        start++;
      } else {
        chunks.push({ start: start, count: fitEnd - start, rendered: fitRendered, playerSheets: fitPlayerSheets, sheetOffset: 0,
          copyOffset: { half: cumCopy.half, full: cumCopy.full, mix: cumCopy.mix } });
        cumCopy = { half: fitRemMax.half, full: fitRemMax.full, mix: fitRemMax.mix };
        start = fitEnd;
      }
    }
  } finally {
    M1_LAST_SKIPS = savedSkips; M1_LAST_WARNINGS = savedWarnings; M1_LAST_IGNORED_FILTERS = savedIgnored;
  }
  /* A chunk of only skipped rows (disabled/filtered) packs to zero
     sheets — a wasted Pack/Draw/Export round-trip that would report
     "PNG x0". Roll it into the next chunk (or the previous one, if it
     is last): skipped rows add no pieces, so the merged chunk packs
     exactly as before, and their misses are still recorded — by the
     chunk that now holds them. */
  var merged = [];
  for (var mi = 0; mi < chunks.length; mi++) {
    if (chunks[mi].rendered === 0 && chunks.length > 1) {
      if (mi < chunks.length - 1) { chunks[mi + 1].start = chunks[mi].start; chunks[mi + 1].count += chunks[mi].count; }
      else { merged[merged.length - 1].count += chunks[mi].count; }
      continue;
    }
    merged.push(chunks[mi]);
  }
  chunks = merged;
  /* Sheet offsets are cumulative player-sheet counts, so file stems,
     artboard names and sheet labels continue across chunks. */
  var off = 0, chunkSum = 0;
  for (var oi2 = 0; oi2 < chunks.length; oi2++) { chunks[oi2].sheetOffset = off; off += chunks[oi2].playerSheets; chunkSum += chunks[oi2].playerSheets; }
  /* v3.9.89 (deep audit P2-new): the plan total is the CHUNK-SUM, not
     the full-run pack's player-sheet count. The chunks re-pack their
     slices, so the sheets actually drawn are the chunk-sum (A3 shape:
     5+5+4 = 14 against the full-run pack's 13 — the last info frame
     read SHEET 14/13; the canvas/nesting shapes go the other way,
     5+4 = 9 against 10, last frame SHEET 9/10). The sum is exact, not
     guessed: each chunk's playerSheets comes from the tentative pack
     of the exact slice that chunk will run (T560 proves plan chunk ==
     chunk Pack), and the info frame's N is this total — so n and N now
     agree on every split run. Unsplit runs keep the early return above
     and the full-run count. */
  plan.totalPlayerSheets = chunkSum;
  plan.needed = true;
  plan.chunks = chunks;
  return plan;
}
function m1SplitPlanJson(plan) {
  var parts = [];
  for (var i = 0; i < plan.chunks.length; i++) {
    var c = plan.chunks[i];
    var co = c.copyOffset || { half: 0, full: 0, mix: 0 };
    parts.push('{"start":' + c.start + ',"count":' + c.count + ',"rendered":' + c.rendered + ',"playerSheets":' + c.playerSheets + ',"sheetOffset":' + c.sheetOffset +
      ',"copyOffset":{"half":' + (co.half || 0) + ',"full":' + (co.full || 0) + ',"mix":' + (co.mix || 0) + '}}');
  }
  return '{"needed":' + (plan.needed ? 'true' : 'false') + ',"capacity":' + plan.capacity + ',"totalSheets":' + plan.totalSheets +
    ',"totalPlayerSheets":' + plan.totalPlayerSheets + ',"totalAccSheets":' + plan.totalAccSheets +
    ',"totalRemSheets":' + (plan.totalRemSheets || 0) +
    ',"totalRendered":' + plan.totalRendered + ',"totalPanels":' + plan.totalPanels + ',"chunks":[' + parts.join(",") + ']}';
}
/* Per-sheet player assignment with offsets — the aggregate sheetPlayers
   for a split run: sheet numbers continue across chunks and player
   indices are order-expanded (chunk index + chunk start). A separate
   function, so m1SheetPlayersJson (and every test pinning it) is
   untouched. Returns the inner "[{...},{...}]" string. */
function m1SheetPlayersJsonOff(run, sheetOff, playerOff) {
  var bySheet = {}, order = [];
  for (var i = 0; i < run.packed.placements.length; i++) {
    var pl = run.packed.placements[i], pc = run.pieces[pl.piece];
    var sh = pl.sheet;
    /* v3.10.69 (H6-H5, section audit): remainder sleeves are filed by
       remainder-file stem, not skipped — a sleeves-only run listed no
       players in Manual Review (sheetPlayersJson: []). The stem is
       already unique across split chunks (copyOffset shifts the
       copyIndex), so it cannot collide the way a body-page number
       would (v3.9.19). Body sheets keep their 1-based number; the
       stem is emitted as the "sheet" value below. */
    if (!bySheet[sh]) { bySheet[sh] = { players: [], kinds: [] }; order.push(sh); }
    if (bySheet[sh].players.indexOf(pc.player + playerOff) < 0) bySheet[sh].players.push(pc.player + playerOff);
    if (bySheet[sh].kinds.indexOf(pc.kind) < 0) bySheet[sh].kinds.push(pc.kind);
  }
  order.sort(function (a, b) { return a - b; });
  var parts = [];
  for (var k = 0; k < order.length; k++) {
    var e = bySheet[order[k]];
    var kindsJson = e.kinds.map(function (kd) { return '"' + kd + '"'; }).join(",");
    var stem69 = m1RemainderStem(run.packed.sheets, order[k]);
    var sheetVal69 = stem69 ? ('"' + stem69 + '"') : (order[k] + 1 + sheetOff);
    parts.push('{"sheet":' + sheetVal69 + ',"players":[' + e.players.join(",") + '],"kinds":[' + kindsJson + ']}');
  }
  return "[" + parts.join(",") + "]";
}
function m1SplitAccReset(plan) {
  M1_SPLIT_ACC = { chunkCount: plan.chunks.length, orderPlayers: plan.totalRendered,
    totalPanels: plan.totalPanels, totalPlayerSheets: plan.totalPlayerSheets, totalAccSheets: plan.totalAccSheets,
    totalRemSheets: plan.totalRemSheets || 0,
    seen: 0, rendered: 0, panels: 0, playerSheets: 0, accSheets: 0, fabricYd: 0, bloodDrawn: 0,
    remSheets: 0, remSleeves: 0, remHalfCopies: 0, remFullCopies: 0, remMixSheets: 0, remNames: [],
    misses: [], files: [], exported: [], failed: [], sheetPlayersInner: [], chunks: [], accDetail: "", restarted: false,
    outDirFsName: null };
}
function m1SplitAccAppend(run, exp) {
  var sp = run.data.m1Split;
  if (!M1_SPLIT_ACC || M1_SPLIT_ACC.chunkCount !== sp.chunkCount || M1_SPLIT_ACC.orderPlayers !== sp.orderPlayers || sp.chunkIndex !== M1_SPLIT_ACC.seen) {
    /* Out of sequence (a stale accumulator, or a chunk retried without a
       fresh plan): restart from this chunk's own metadata and say so in
       the log — the aggregate then covers only the chunks from here on,
       never silently inventing the earlier ones. The panel always runs
       the plan pack first, so this is a safety net, not the normal path. */
    /* v3.10.142 (client > team save folders): an out-of-sequence
       restart carries the resolved folder over ONLY when the split
       identity still matches — a stale accumulator from another order
       must never leak its folder into this one. */
    var keepFolder142 = (M1_SPLIT_ACC && M1_SPLIT_ACC.chunkCount === sp.chunkCount && M1_SPLIT_ACC.orderPlayers === sp.orderPlayers) ? M1_SPLIT_ACC.outDirFsName : null;
    m1SplitAccReset({ chunks: { length: sp.chunkCount }, totalRendered: sp.orderPlayers, totalPanels: sp.totalPanels || 0, totalPlayerSheets: sp.totalPlayerSheets || 0, totalAccSheets: sp.totalAccSheets || 0 });
    M1_SPLIT_ACC.seen = sp.chunkIndex;
    M1_SPLIT_ACC.restarted = true;
    if (keepFolder142) M1_SPLIT_ACC.outDirFsName = keepFolder142;
    m1Log("Export", "WARNING: split accumulator restarted at chunk " + (sp.chunkIndex + 1) + " of " + sp.chunkCount + " — the aggregate reports cover only the chunks from here on.");
  }
  var agg = M1_SPLIT_ACC;
  agg.rendered += run.renderedPlayers;
  agg.panels += run.packed.totalPanels;
  agg.playerSheets += m1PlayerSheetCount(run.packed.sheets);
  agg.accSheets += m1AccessoriesSheetCount(run.packed.sheets);
  /* v3.9.19 (Category D): remainder sheets accumulate like accessories —
     the counts and the file stems, so the aggregate report and the
     aggregate Run JSON name every remainder file in the order. */
  var remObj = m1RemainderObject(run);
  if (remObj) {
    agg.remSheets += remObj.sheets;
    agg.remSleeves += remObj.sleeves;
    agg.remNames = agg.remNames.concat(remObj.names);
  }
  var remHalf = 0, remFull = 0, remMix = 0;
  for (var rci = 0; rci < run.packed.sheets.length; rci++) {
    var rs = run.packed.sheets[rci];
    if (!rs.remainder) continue;
    if (rs.remainder === "HALF") remHalf++;
    else if (rs.remainder === "FULL") remFull++;
    else remMix++;
  }
  agg.remHalfCopies += remHalf; agg.remFullCopies += remFull; agg.remMixSheets += remMix;
  agg.fabricYd += run.fabricYd;
  agg.bloodDrawn += (run.bloodDrawn || 0);
  agg.misses = agg.misses.concat(run.skips || []);
  agg.files = agg.files.concat(exp.files || []);
  /* A chunk that exported zero sheets of a format ("PNG x0") contributed
     nothing — drop the label, or the aggregate would list a format that
     wrote no files. */
  for (var ei = 0; ei < (exp.exported || []).length; ei++) if (!/ x0$/.test(exp.exported[ei])) agg.exported.push(exp.exported[ei]);
  agg.failed = agg.failed.concat(exp.failed || []);
  /* Sheet numbers continue across chunks (sheetOffset) and player
     indices are order-expanded (chunk start, carried in the split
     metadata by the panel; 0 when an old caller omits it). */
  var spJson = m1SheetPlayersJsonOff(run, sp.sheetOffset || 0, sp.start || 0);
  var inner = spJson.slice(1, -1);
  if (inner) agg.sheetPlayersInner.push(inner);
  var accDetail = m1AccessoriesDetail(run);
  if (accDetail) agg.accDetail = accDetail;
  agg.chunks.push({ chunkIndex: sp.chunkIndex, rendered: run.renderedPlayers, panels: run.packed.totalPanels,
    playerSheets: m1PlayerSheetCount(run.packed.sheets), accSheets: m1AccessoriesSheetCount(run.packed.sheets),
    remSheets: m1RemainderSheetCount(run.packed.sheets),
    fabricYd: run.fabricYd, files: (exp.files || []).length });
  agg.seen++;
}
function m1WriteSplitReports(outDirFsName, agg, data) {
  var written = [];
  try {
    var outDir = new Folder(outDirFsName);
    var misses = agg.misses || [];
    var head = "Client: " + (data.client || "-") + " | Folder: " + (data.folder || "-") + " | Date: " + m1LocalDate();
    var chunkBits = [];
    for (var ci = 0; ci < agg.chunks.length; ci++) {
      var ch = agg.chunks[ci];
      chunkBits.push("Chunk " + (ch.chunkIndex + 1) + " of " + agg.chunkCount + ": " + ch.rendered + " player(s), " + ch.panels + " panels, " + ch.playerSheets + " sheet(s)" + (ch.remSheets ? " + " + ch.remSheets + " remainder" : "") + (ch.accSheets ? " + " + ch.accSheets + " accessories" : "") + ", " + ch.fabricYd.toFixed(1) + " yd, " + ch.files + " file(s)");
    }
    var splitLine = "Split into " + agg.chunkCount + " chunk(s)" + (agg.restarted ? " (aggregate restarted mid-run — covers only the chunks from the restart on)" : "") + ": " + chunkBits.join("; ") + ".";
    // ---- _MISS_REPORT.txt (whole order) ----
    var missLines = ["M1 JERSEY ENGINE \u2014 MISS REPORT", head,
      "Output folder: " + outDirFsName,
      "Players rendered: " + agg.rendered + " | Missed: " + misses.length,
      splitLine, ""];
    if (misses.length) {
      missLines.push("Missed players (" + misses.length + "):");
      for (var mi = 0; mi < misses.length; mi++) {
        var m = misses[mi];
        missLines.push(((m.num ? m.num + " " : "") + (m.name || "") + " \u2014 " + (m.reason || "missed")));
      }
      /* v3.10.127 (third re-pass P3-4c): a deliberate single-set skip
         is not a miss to fix — the "fix the cause" trailer runs only
         when at least one miss is NOT a single-set skip. An
         all-single-set report says the skips were deliberate instead. */
      var anyReal127 = false;
      for (var ar127 = 0; ar127 < misses.length; ar127++) { if (!m1IsSingleSetSkipReason(misses[ar127].reason)) { anyReal127 = true; break; } }
      if (anyReal127) missLines.push("", "Missed players were not deleted \u2014 fix the cause (disabled row, filter, missing design, part switched off) and run again.");
      else missLines.push("", "Single-set skips were deliberate \u2014 pick the other set, or untick Single-set-only to print both sets.");
    } else {
      missLines.push("No misses \u2014 every player in this run was rendered.");
    }
    var missFile = null, missWritten = false;
    try {
      missFile = m1UniqueFileName(outDir, "_MISS_REPORT", "txt");
      if (m1WriteTextFile(missFile.fsName, missLines)) { written.push(missFile.fsName); missWritten = true; }
      else m1Log("Export", "WARNING: could not write the aggregate miss report " + missFile.fsName + " (the run itself is unaffected).");
    } catch (eMiss) { m1Log("Export", "WARNING: could not write the aggregate miss report: " + eMiss.message + " (the run itself is unaffected)."); }
    // ---- Production_Report.txt (whole order) ----
    var prodLines = ["M1 JERSEY ENGINE \u2014 PRODUCTION REPORT", head,
      "Output folder: " + outDirFsName,
      "Engine: " + (data.engine || "?") + " | DPI: " + (data.dpi || 300) + " | Roll: " + m1FabricWidthIn(data) + " in | Sheet length: " + m1SheetLengthIn(data) + " in",
      "Players rendered: " + agg.rendered + " | Panels: " + agg.panels + " | Sheets: " + agg.playerSheets + (agg.remSheets ? " (+ " + agg.remSheets + " remainder sheet(s))" : "") + (agg.accSheets ? " (+ " + agg.accSheets + " accessories sheet(s))" : "") +
        " | Fabric: " + agg.fabricYd.toFixed(1) + " yd | Blood drawn: " + agg.bloodDrawn + " player(s)",
      splitLine,
      "Exported: " + ((agg.exported && agg.exported.length) ? agg.exported.join(", ") : "none"),
      "Not exported: " + ((agg.failed && agg.failed.length) ? agg.failed.join("; ") : "none"),
      "Files:"];
    if (agg.accDetail) prodLines.push("Accessories: " + agg.accDetail + ".");
    if (agg.remSheets) prodLines.push("Remainder: " + agg.remSheets + " sheet" + (agg.remSheets === 1 ? "" : "s") + ", " + agg.remSleeves + " sleeve" + (agg.remSleeves === 1 ? "" : "s") + " (" + agg.remNames.join(", ") + ").");
    var expFiles = (agg.files || []);
    if (expFiles.length) {
      for (var fi = 0; fi < expFiles.length; fi++) prodLines.push("  " + m1BaseName(expFiles[fi]));
    } else {
      prodLines.push("  (none)");
    }
    /* v3.9.77 (B3, same as m1WriteRunReports): the aggregate Production
       Report names the miss report only when it was fully written. */
    if (missWritten) prodLines.push("Missed: " + misses.length + " \u2014 see " + m1BaseName(written[0]) + " for the list.");
    else prodLines.push("Missed: " + misses.length + " \u2014 the miss report could not be written; see the run log for the missed players.");
    try {
      var prodFile = m1UniqueFileName(outDir, "Production_Report", "txt");
      if (m1WriteTextFile(prodFile.fsName, prodLines)) written.push(prodFile.fsName);
      else m1Log("Export", "WARNING: could not write the aggregate production report " + prodFile.fsName + " (the run itself is unaffected).");
    } catch (eProd) { m1Log("Export", "WARNING: could not write the aggregate production report: " + eProd.message + " (the run itself is unaffected)."); }
    if (written.length) m1Log("Export", "Aggregate reports written: " + written.join(", ") + ".");
  } catch (eRep) { m1Log("Export", "WARNING: aggregate report writing failed: " + eRep.message + " (the run itself is unaffected)."); }
  return written;
}
/* Split-aware export: the chunk's own export, with per-chunk reports
   suppressed, accumulated into M1_SPLIT_ACC; the last chunk additionally
   writes the ONE aggregate report pair for the whole order. Returns the
   chunk's export result, with `reports` holding the aggregate paths on
   the last chunk only. */
function m1ExportSplitAware(run) {
  var data = run.data, sp = data.m1Split;
  run.m1SplitNoReports = true;
  /* v3.10.25 (W6b, C3): a chunk drawn one-sheet-at-a-time exports from
     its fresh documents, not from the source document — the legacy
     export below would refuse ("not drawn yet": a one-sheet draw never
     places artboards on the source document). The split accumulation
     and the last-chunk reports are the same either way. */
  var exp = (run.drawMode === "one-sheet") ? m1ExportOneSheet(run) : m1ExportInternal(run);
  m1Log("Export", "Chunk " + (sp.chunkIndex + 1) + " of " + sp.chunkCount + " exported: " + run.renderedPlayers + " player(s), " + run.packed.totalPanels + " panels on " + m1PlayerSheetCount(run.packed.sheets) + " sheet(s)" + (m1AccessoriesSheetCount(run.packed.sheets) ? " + " + m1AccessoriesSheetCount(run.packed.sheets) + " accessories" : "") + ". Files: " + exp.files.length + ".");
  m1SplitAccAppend(run, exp);
  if (sp.lastChunk) {
    var reports = [];
    try { reports = m1WriteSplitReports(exp.outDir, M1_SPLIT_ACC, data); } catch (eRep) { m1Log("Export", "WARNING: aggregate report writing failed: " + eRep.message + " (the run itself is unaffected)."); }
    exp.reports = reports;
    exp.aggregate = true;
  }
  return exp;
}
function m1SplitRunMessage(agg, data, exp) {
  var msg = "Done: " + agg.rendered + " players, " + agg.panels + " panels on " + agg.playerSheets +
    " sheet(s)" + (agg.remSheets ? " (+ " + agg.remSheets + " remainder sheet(s))" : "") + (agg.accSheets ? " (+ " + agg.accSheets + " accessories sheet(s))" : "") + " (" + (data.engine || "?") + "). Fabric: " + agg.fabricYd.toFixed(1) + " yd." +
    " Split into " + agg.chunkCount + " chunk(s) — each chunk fit the canvas on its own." +
    (agg.accDetail ? " Accessories: " + agg.accDetail + "." : "") +
    (agg.remSheets ? " Remainder: " + agg.remSheets + " sheet" + (agg.remSheets === 1 ? "" : "s") + ", " + agg.remSleeves + " sleeve" + (agg.remSleeves === 1 ? "" : "s") + " (" + agg.remNames.join(", ") + ")." : "");
  /* v3.10.142 (client > team save folders): the message names the
     folder Export actually wrote to (exp.outDir — the nested picked /
     client / team path, _2 numbering included), never a recomputed
     name; the accumulator stash covers the no-formats chunk export,
     whose exp carries no outDir. */
  var folderPath = (exp && exp.outDir) || (M1_SPLIT_ACC && M1_SPLIT_ACC.outDirFsName) || "";
  msg += " Exported " + agg.files.length + " file(s) to " + folderPath + ".";
  if (agg.failed.length) msg += " Not exported: " + agg.failed.join("; ") + ".";
  if (exp.reports && exp.reports.length) {
    var repNames = [];
    for (var ri = 0; ri < exp.reports.length; ri++) repNames.push(m1BaseName(exp.reports[ri]));
    msg += " Reports written: " + repNames.join(", ") + ".";
  }
  return msg;
}
/* The stored run after a failed split run: exactly what a failed
   single-call Run leaves — the last run actually drawn on this
   document, or null when nothing on this document was drawn (T262c).
   M1JerseyDraw's own catch restores prevRun (the undrawn chunk pack)
   when the drawn-run stash belongs to another document; the split
   loop corrects that here, so a failed split run never strands an
   undrawn chunk as the stored run. */
function m1SplitFailStoredRun() {
  M1_RUN = (M1_DRAWN_RUN && m1RunIsCurrent(M1_DRAWN_RUN)) ? M1_DRAWN_RUN : null;
}
// ===== END SECTION: Auto-split into multiple runs =====
// ===== SECTION: One-sheet-at-a-time export =====
// ---- v3.9.16 (Category D, option C): one-sheet-at-a-time export --------
// An order whose sheets cannot fit on Illustrator's canvas is built one
// sheet at a time in fresh documents and exported one at a time — the
// original's output model — instead of refusing (or splitting, which
// stays as the fallback). The source document is never drawn on: the
// wall is gone for any order size, and a run that already fits is
// unchanged (it still draws in the source document, legacy path).
//   The rule, decided explicitly (WORKLOG v3.9.16): one-sheet is the
//   primary path ONLY for a run that does not fit the canvas grid
//   (the same grid-capacity count the split planner uses). A fitting run keeps the legacy draw — the all-sheets-as-
//   artboards view, Manual Review on the source document, mapped-target
//   support and the reuse message all stay exactly as they are, and the
//   small-run outputs are byte-identical by construction, not just by
//   test. Auto-split stays in place as the fallback: when the one-sheet
//   attempt fails (fresh-document creation/export), the panel restarts
//   the run as a split, and the single-call Run falls back to its split
//   loop. Pack is untouched — the yard estimate and all four packers'
//   layouts are byte-identical to v3.9.15.
//   Fresh-document lifecycle: Draw builds ALL sheets first (one fresh
//   document per sheet, in order, left open), then runs the previous-
//   draw cleanup on the source document — so a build failure before
//   the cleanup leaves the previous draw intact (the v3.8.27/v3.8.67
//   promise). Export then exports one sheet at a time and closes it
//   (SaveOptions.DONOTSAVECHANGES), so no fresh document is left open
//   after a successful run. A build failure closes every fresh document
//   created so far and the Draw fails with oneSheetFailed, so the
//   orchestrator can fall back to a split.
//   Stored run: "the last run actually drawn on this document" is the
//   last run whose sheets were built for this document — in one-sheet
//   mode its sheets live in the fresh documents (open until Export,
//   then closed); after Export, Export on the same stored run refuses
//   "not drawn yet" (the files are on disk). After a failed one-sheet
//   Draw the stored run is restored to the previous drawn run (or null),
//   exactly as a failed legacy Draw restores it.
//   Guards: G1 "not drawn yet" — run.oneSheetDocs missing/empty, or any
//   fresh document no longer open. G2 (the old "sheets changed" check —
//   per fresh document, its single artboard's name and rect still match
//   what Draw recorded) was REMOVED in v3.9.25: on the 2026-11-23 live
//   test it threw on untouched, seconds-old fresh docs (6/6 Classic
//   runs, Draw done and the error in the same second), and its own
//   remedy looped forever — the snapshot comparison itself was the
//   failure, and in one-sheet mode the mix-up it guards against is
//   impossible (one document = one artboard = one sheet, so saveAs
//   saves that sheet whatever its artboard is named). A live name/rect
//   that differs from Draw's record is now a WARNING in the log, never
//   a refusal. G3 (payload changed) and G4 (run belongs to this
//   document) are unchanged; G5 (canvas-fit refusal) does not apply to
//   sheet count in one-sheet mode — the fit check is what routes INTO
//   it; G6 (100-artboard cap) does not apply (the source gains no
//   artboards); G7 (Manual Review) verifies the artboard name+rect
//   only, not the item contents — the same granularity as v3.8.82.
//   Accessories: their own fresh document(s) at the end of the sheet
//   sequence, exported exactly once per order in the same per-sheet
//   loop. "Reuse my artboard as first sheet" is IGNORED for building in
//   one-sheet mode — Pack still packs sheet 1 against the artboard size
//   (so the layouts stay byte-identical), but the sheet is built in a
//   fresh document sized to the packed sheet, never drawn over the
//   user's artboard; the Run message says so plainly. A mapped target
//   layer is not used in one-sheet mode (pieces go to the fresh
//   document's own M1_NESTING layer); the fallback preserves it.
//   EPS/AI is the ONE deliberate file-set difference: one file per
//   sheet (the original's model — each sheet file is a standalone
//   document), named with the original-style stem (01_2XL, 01_CANVAS, ...) under the
//   shared-suffix rule, instead of one file per run. Raster (PNG/JPG/
//   TIFF), PDF and the reports are exact parity with v3.9.15.
//   No JSON.* in this section (JSON-less compatibility).
function m1OneSheetAvailable() {
  try { return !!(app.documents && typeof app.documents.add === "function"); } catch (e) { return false; }
}
function m1OneSheetFit(run) {
  /* The fit check, exactly the split planner's first half: the grid
     capacity on this document (best-cells count) against the sheets
     that need a new cell (every non-canvas sheet — player and
     accessories alike). No tentative packs, no side effects. */
  var capacity = 0, total = 0;
  try {
    var grid = m1GridLayouts(run.doc, run.rollW, run.sheetH, m1MaxSheetH(run.packed.sheets));
    capacity = (grid.best && grid.best.cells.length) || 0;
  } catch (eG) { capacity = 0; }
  for (var i = 0; i < run.packed.sheets.length; i++) if (!run.packed.sheets[i].canvas) total++;
  return { capacity: capacity, total: total, needed: total > capacity };
}
function m1OneSheetSheetName(run, sheetIdx) {
  var s = run.packed.sheets[sheetIdx];
  if (s.remainder) return m1RemainderStem(run.packed.sheets, sheetIdx);
  return s.accessories ? ("ACCESSORIES_" + s.accIndex) : ("M1 Sheet " + m1PlayerSheetNumber(run.packed.sheets, sheetIdx));
}
function m1CloseOneSheetDocs(run) {
  /* Close every still-open fresh document of a one-sheet run, and forget
     them. Returns how many were closed. The source document is never
     touched. */
  var closed = 0;
  var docs = (run && run.oneSheetDocs) || [];
  for (var i = docs.length - 1; i >= 0; i--) {
    var d = docs[i] && docs[i].doc;
    if (!d) continue;
    try {
      var stillOpen = false;
      try { for (var j = 0; j < app.documents.length; j++) if (app.documents[j] === d) { stillOpen = true; break; } } catch (eM) {}
      if (stillOpen) { d.close(SaveOptions.DONOTSAVECHANGES); closed++; }
    } catch (eC) {}
  }
  if (run) run.oneSheetDocs = [];
  return closed;
}
function m1OneSheetDocsCurrent(run) {
  /* v3.9.25: G1 ONLY for the fresh-document model. The old G2 — the
     recorded artboard name+rect must still match on re-read — is gone:
     on the 2026-11-23 live test it threw "sheets changed" on untouched
     fresh docs in the same second as Draw done (6/6 Classic runs), and
     re-START looped forever, because the live host does not reproduce
     Draw's snapshot on re-read although nothing touched the docs. The
     check is also unnecessary here: one fresh document holds exactly
     one artboard = one sheet, so saveAs cannot save the wrong sheet
     under the right filename — the S4-M5 mix-up needs a multi-artboard
     document, and this is not one. The JerseyAutomator pattern applies:
     save the drawn sheet document with saveAs, no separate export pass
     that can trip on a changed-sheets check. G1 stays: a fresh document
     that is no longer open is "not drawn yet" — the sheets were drawn
     but Export already closed them (or the user closed one), so the
     files are on disk and there is nothing to export. A live name/rect
     that differs from Draw's record is a WARNING only (expected vs
     actual, so the next live run can name which half diverged), never
     a refusal. Throws the same "not drawn yet" message the legacy
     guard throws, so the panel and the stored-run logic need no new
     case. */
  var docs = (run && run.oneSheetDocs) || [];
  if (!docs.length) throw new Error("Sheets were packed but not drawn yet — press START again.");
  /* v3.9.31 (export verification, test 2): the document that is ACTIVE
     when this check runs. Test 2 proved the re-read returns the SOURCE
     document's artboard ([0, 0, 4536, -4536]) for BOTH sheets, although
     the recorded rects are the sheets' own distinct rects — and the
     only live difference between Draw's read (correct) and Export's
     read (source rect) is which document was active: Draw read each
     fresh doc while it was active, Export read them while the source
     was active (m1DrawOneSheet restores the source active at the end;
     diagnosis §3.1, rect half SUSPECTED, mechanism (a)). So each
     sheet's artboard is now read with THAT sheet's document active,
     and the previous active document is restored afterwards (in a
     finally, so a read failure cannot leave a sheet document active
     for a later stage). The read itself is unchanged — artboards[0]
     .name + artboardRect on rec.doc — only the active document around
     it. The comparison (name + rect vs Draw's record) and the
     warning-only behaviour are unchanged (v3.9.25). The per-sheet log
     line names the document actually read, so the next live run can
     prove which document each rect came from. */
  var prevActive = null;
  try { prevActive = app.activeDocument; } catch (ePA) { prevActive = null; }
  for (var i = 0; i < docs.length; i++) {
    var rec = docs[i], d = rec.doc;
    var member = false;
    try { for (var j = 0; j < app.documents.length; j++) if (app.documents[j] === d) { member = true; break; } } catch (eM) {}
    if (!member) throw new Error("Sheets were packed but not drawn yet — press START again.");
    var docName = m1DocNameForLog(d);
    var docPath = "";
    try { if (d.path && d.path.fsName) docPath = String(d.path.fsName); } catch (eDP) { docPath = ""; }
    /* v3.9.25 (diagnostic only): a live name/rect that differs from
       Draw's record is logged with both sides, never refused. On the
       live host Draw's rename may not take (the name is recorded as
       asked, never read back — see m1DrawOneSheet) or the rect may be
       normalised on re-read; either way the document IS the sheet and
       saveAs saves it as it stands. v3.9.31: the read below runs with
       this sheet's document active (see above). */
    var ab = null, nm = "", rc = null;
    try { app.activeDocument = d; } catch (eAct) {}
    try {
      try { ab = d.artboards && d.artboards[0]; } catch (eA) { ab = null; }
      if (ab) {
        try { nm = ab.name; } catch (eN) { nm = ""; }
        try { rc = ab.artboardRect; } catch (eR) { rc = null; }
      }
    } finally {
      try { if (prevActive) app.activeDocument = prevActive; } catch (eRest) {}
    }
    if (!ab) { m1Log("Export", "WARNING: sheet " + (i + 1) + "/" + docs.length + " ('" + rec.name + "') in document '" + docName + "' has no artboard to read — exporting the document as it stands (v3.9.25: name/rect are cosmetic in one-sheet mode)."); continue; }
    m1Log("Export", "Sheet " + (i + 1) + "/" + docs.length + ": read document '" + docName + "'" + (docPath ? " (" + docPath + ")" : "") + " — artboard '" + nm + "' rect [" + (rc ? rc.join(", ") : "?") + "] (recorded '" + rec.name + "' [" + rec.rect.join(", ") + "]).");
    var rectDiff = !rc || rc.length !== 4 || rc[0] !== rec.rect[0] || rc[1] !== rec.rect[1] || rc[2] !== rec.rect[2] || rc[3] !== rec.rect[3];
    if (nm !== rec.name || rectDiff) {
      m1Log("Export", "WARNING: sheet " + (i + 1) + "/" + docs.length + " differs from Draw's record — name: recorded '" + rec.name + "' vs live '" + nm + "'; rect: recorded [" + rec.rect.join(", ") + "] vs live [" + (rc ? rc.join(", ") : "?") + "] — exporting the document as it stands (v3.9.25: name/rect are cosmetic in one-sheet mode).");
    }
  }
  return true;
}
/* v3.9.47 (activate-before-touch): the ONE way this host activates a
   document — the documented Document.activate() ("brings the first
   window associated with the document to the front", Adobe reference),
   with the old `app.activeDocument = doc` assignment as the fallback
   for a host that has no activate(). The assignment is what v3.9.29
   used, and the research report (2026-11-24, §1.2/§5.1) notes it is
   not the documented API — every working cross-document script
   activates the source document before duplicating from it, and a
   duplicate throws when the source is not active. The host had ZERO
   .activate() calls before this version (grep), and three places read
   or duplicated from a document without ever activating it — the
   content check (queued since v3.9.41), the legacy Draw duplicate,
   and the export copy — live they worked only because the design
   happened to be the active document. m1ActivateDoc never throws: a
   missing or failing activate falls back to the assignment, and a
   failing assignment returns false. Callers that must not disturb the
   user's active document restore the previous one themselves
   (finally); the run guard (v3.9.35) restores it at run end anyway. */
/* v3.9.57 (coordinate system): app.coordinateSystem is a global that
   persists across scripts — a previous script can leave it in artboard
   mode (Y-down from the active artboard's top-left), and the host's
   placement math (geometricBounds deltas, artboardRect, the M1-corner
   snap) assumes document coordinates (Y-up from the bottom-left). So
   every entry point sets DOCUMENTCOORDINATESYSTEM on entry and restores
   the previous value in a finally — a run never leaves a changed global
   behind for the next script, and nested entries (M1JerseyRun calls
   M1JerseyPack / M1JerseyDraw / M1JerseyExport internally) nest
   correctly because each level saves and restores its own previous
   value. Both the read and the set are guarded, so a host without the
   CoordinateSystem enum (very old Illustrator) still runs — the guard
   then silently does nothing instead of throwing. */
function m1CoordsEnter() {
  var prev = null;
  try { prev = app.coordinateSystem; } catch (eC1) {}
  try { app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM; } catch (eC2) {}
  return prev;
}
function m1CoordsRestore(prev) {
  if (prev === null || prev === undefined) return;
  try { app.coordinateSystem = prev; } catch (eC3) {}
}
function m1ActivateDoc(doc) {
  if (!doc) return false;
  try { if (doc.activate) { doc.activate(); return true; } } catch (eA) {}
  try { app.activeDocument = doc; return true; } catch (eA2) {}
  return false;
}
/* v3.9.56 (duplicate visibility): the template layer is hidden by
   design (m1StoreTemplate hides it so the stored design never draws or
   exports), but the research report (§2) says duplicate() needs the
   source item visible and non-locked — and whether a HIDDEN LAYER (as
   opposed to a hidden item) blocks duplicate() is explicitly unverified
   by Adobe. The community evidence is that a hidden source makes the
   copy keep hidden == true (it exists in the destination DOM but does
   not draw) and a locked source makes duplicate() throw — exactly the
   live symptom (designs not showing, no error). So this is defensive:
   before each duplication batch, the template layer and its items are
   unhidden and unlocked, the duplicates run, and the recorded state is
   restored in a finally — a crash mid-run must never leave the template
   layer visible in the source document. The as-found state is logged at
   duplicate time, so a live RunLog proves what the state was. */
function m1TemplateRevealState(layer) {
  var st = { layer: layer, visible: true, locked: false, items: [] };
  if (!layer) return st;
  try { st.visible = !!layer.visible; } catch (eV) {}
  try { st.locked = !!layer.locked; } catch (eL) {}
  var items = null;
  try { items = layer.pageItems; } catch (eP) {}
  if (items) for (var i = 0; i < items.length; i++) {
    var h = false, l = false;
    try { h = !!items[i].hidden; } catch (eH) {}
    try { l = !!items[i].locked; } catch (eL2) {}
    st.items.push({ item: items[i], hidden: h, locked: l });
  }
  return st;
}
function m1TemplateReveal(st) {
  if (!st || !st.layer) return "no template layer";
  var changed = 0;
  try { if (!st.visible) { st.layer.visible = true; changed++; } } catch (eV) {}
  try { if (st.locked) { st.layer.locked = false; changed++; } } catch (eL) {}
  for (var i = 0; i < st.items.length; i++) {
    try { if (st.items[i].hidden) { st.items[i].item.hidden = false; changed++; } } catch (eH) {}
    try { if (st.items[i].locked) { st.items[i].item.locked = false; changed++; } } catch (eL2) {}
  }
  return "layer visible " + (st.visible ? "true" : "false") + ", locked " + (st.locked ? "true" : "false") + ", " + st.items.length + " item(s)" + (changed ? " — revealed " + changed + " hidden/locked flag(s) for the duplicate" : " — already visible/unlocked") + ", restored after the batch";
}
function m1TemplateRestore(st) {
  if (!st || !st.layer) return;
  try { st.layer.visible = st.visible; } catch (eV) {}
  try { st.layer.locked = st.locked; } catch (eL) {}
  for (var i = 0; i < st.items.length; i++) {
    try { st.items[i].item.hidden = st.items[i].hidden; } catch (eH) {}
    try { st.items[i].item.locked = st.items[i].locked; } catch (eL2) {}
  }
}
/* v3.9.29 (design copy/edit): cross-document duplicate, source-active.
   The one-sheet path duplicates template artwork out of the SOURCE
   document's hidden template layer into a group in a FRESH sheet
   document — and that call had never run in Illustrator (both live
   tests ran Design mode OFF), while the mock's duplicate() clones with
   no document check, so a mock pass cannot prove it. Adobe community
   reports say a duplicate throws when the source document is not
   active. So before each duplicate the SOURCE document is made active,
   the duplicate runs into the fresh document's group, and the fresh
   document is restored active afterwards. If the duplicate throws, it
   is retried ONCE with the source document explicitly active; if it
   still throws, the player fails with a precise diagnostic (the call,
   the item name, the source and destination document names, and which
   document was active at the call) instead of the old generic
   "Could not duplicate the design for player N". The file-copy
   approach (JerseyAutomator's prepareRun/openClone: copy the saved
   master file, open the copy, never touch the master) is the fallback
   ONLY if this live-proved call still throws — it is NOT switched to
   in this version. Packing, rotation, the text loop, blood creation
   and the JerseyAutomator pattern are unchanged. */
var M1_DUP_ACTIVE_AT_CALL = "";
var M1_DUP_RETRIED = false;
function m1DocNameForLog(d) {
  try { if (d && d.name) return String(d.name); } catch (eN) {}
  return "(unnamed document)";
}
/* v3.9.47 (activate-before-touch): the activations below now go
   through m1ActivateDoc — the documented doc.activate(), with the
   assignment as fallback — instead of assigning app.activeDocument
   directly. The order is unchanged (source active for the duplicate,
   destination restored after it, retry once), as is the diagnostic. */
/* v3.10.115 (FIX 2 — "Use design" checkbox block): the cross-document
   copy had exactly one mechanism — duplicate() into the destination
   document — and when that throws (the PARM Md. hits on the default
   engine's one-sheet path) the run died and no design reached the sheet.
   duplicate() stays the first attempt (fast, no clipboard); when it
   throws, the copy/paste fallback runs instead — select the source item,
   app.copy(), activate the destination, app.paste(), take the pasted
   item. The old form srcIt.duplicate(groupInOtherDocument, PLACEATEND)
   is not a legal cross-document call — Illustrator throws 1346458189
   (PARM) and no piece ever reaches the sheet. That is the documented
   cross-document mechanism, and the one
   Md.'s own working v3.9.24 build carries as its fallback. The clipboard
   is used only inside this call and both documents' selections are
   restored afterwards. A move-stage failure still throws "move:..." (a
   copy already landed on the destination, so the caller must NOT
   re-duplicate); a failure of BOTH copy stages throws "paste:..." naming
   both, so the caller CAN retry it. */
function m1CopyItemToDest(srcIt, srcDoc, destDoc, destGroup, itemName) {
  var dup = null, dupErr = "";
  try {
    dup = srcIt.duplicate(destDoc, ElementPlacement.PLACEATEND);
  } catch (eD) {
    dupErr = (eD && eD.message) ? eD.message : String(eD);
  }
  if (!dup) {
    var prevSrcSel = null, prevDestSel = null;
    try { prevSrcSel = srcDoc.selection; } catch (eS0) {}
    try { prevDestSel = destDoc.selection; } catch (eS1) {}
    try {
      try { srcDoc.selection = [srcIt]; } catch (eSS) { throw new Error("paste:could not select the source item '" + itemName + "' (" + (eSS && eSS.message ? eSS.message : eSS) + ") (duplicate() also failed: " + dupErr + ")"); }
      try { app.copy(); } catch (eC) { throw new Error("paste:copy failed for '" + itemName + "' (" + (eC && eC.message ? eC.message : eC) + ") (duplicate() also failed: " + dupErr + ")"); }
      m1ActivateDoc(destDoc);
      try { app.paste(); } catch (eP) { throw new Error("paste:paste failed for '" + itemName + "' (" + (eP && eP.message ? eP.message : eP) + ") (duplicate() also failed: " + dupErr + ")"); }
      var ds = null;
      try { ds = destDoc.selection; } catch (eDS) {}
      if (!ds || !ds.length) throw new Error("paste:nothing pasted for '" + itemName + "' (duplicate() also failed: " + dupErr + ")");
      dup = ds[0];
    } finally {
      try { srcDoc.selection = prevSrcSel || []; } catch (eR0) {}
      try { destDoc.selection = prevDestSel || []; } catch (eR1) {}
    }
  }
  try {
    dup.move(destGroup, ElementPlacement.PLACEATEND);
  } catch (eM) {
    throw new Error("move:" + (eM && eM.message ? eM.message : eM));
  }
  return dup;
}
function m1DuplicateDesignItem(srcIt, destGroup, srcDoc, destDoc, playerLabel, itemName) {
  var srcName = m1DocNameForLog(srcDoc), destName = m1DocNameForLog(destDoc);
  var attempt = 0, lastErr = null, lastActive = "(unknown)";
  while (attempt < 2) {
    attempt++;
    m1ActivateDoc(srcDoc);
    try { lastActive = m1DocNameForLog(app.activeDocument); } catch (eAC) { lastActive = "(unknown)"; }
    M1_DUP_ACTIVE_AT_CALL = lastActive;
    M1_DUP_RETRIED = (attempt > 1);
    try {
      var dup = m1CopyItemToDest(srcIt, srcDoc, destDoc, destGroup, itemName);
      m1ActivateDoc(destDoc);
      return dup;
    } catch (eDup) {
      lastErr = eDup;
      m1ActivateDoc(destDoc);
      // v3.10.114 (design-draw audit #2): retry ONLY a duplicate-stage
      // failure — a move-stage failure already has a copy on the
      // destination document, and re-duplicating would orphan it.
      if (eDup && eDup.message && eDup.message.indexOf("move:") === 0) break;
      if (attempt === 1) m1Log("Draw", "Design duplicate for " + playerLabel + " failed on the first attempt (item '" + itemName + "', source '" + srcName + "', active '" + lastActive + "'): " + (eDup && eDup.message ? eDup.message : eDup) + " — retrying once with the source document active.");
    }
  }
  throw new Error("Could not copy the design for " + playerLabel + " — copy failed for item '" + itemName + "' from source document '" + srcName + "' into destination document '" + destName + "' (active document at the call: '" + lastActive + "'): " + (lastErr && lastErr.message ? lastErr.message : lastErr));
}
/* v3.10.23 (W6a, C1+C2): ONE shared per-player duplication — the legacy
   upfront loop in m1DrawInternal and the per-sheet builder in
   m1DrawSheetInto used to carry near-identical copies of this block, and
   they had already diverged (only the one-sheet copy used
   m1DuplicateDesignItem with its retry, v3.9.29). v3.10.26 (W6c, C5):
   the only call site left is the per-sheet builder in m1DrawSheetInto
   — the legacy upfront loop was deleted — and it passes only this
   sheet's pieces as needTpl, with its own sheet label for the log
   line. The helper creates the "M1 Player N" group,
   reveals/restores the template layer (v3.9.56), duplicates each needed
   template item through m1DuplicateDesignItem (retry once with the
   source active, v3.9.29), and returns { group, dups, retried }. A
   missing template item still refuses naming the player; a duplicate
   that still fails after the retry throws m1DuplicateDesignItem's error
   (item, both documents, active document). In the legacy path the
   source and destination documents are the same document, so the
   helper's activation is a no-op there. */
function m1DuplicatePlayerPieces(doc, targetDoc, nestLayer, slotPg, dsgPg, tplItemsPg, needTpl, pg, playerName, sheetLabel) {
  var g = nestLayer.groupItems.add();
  try { g.name = "M1 Player " + (pg + 1); } catch (eGN) {}
  var dups = {};
  var retried = false;
  /* v3.9.56 (duplicate visibility): the template layer is hidden —
     reveal it and its items for this player's batch, restore in
     finally, and log the as-found state at duplicate time. */
  var tplStatePg = m1TemplateRevealState(m1FindLayer(doc, m1TemplateLayerName(slotPg)));
  m1Log("Draw", "Template layer '" + m1TemplateLayerName(slotPg) + "' at duplicate for player " + (pg + 1) + sheetLabel + ": " + m1TemplateReveal(tplStatePg) + ".");
  try {
    for (var ti = 0; ti < dsgPg.selectionCount; ti++) {
      if (!needTpl[ti]) continue;
      var srcIt = tplItemsPg[ti];
      if (!srcIt) throw new Error("Design piece for player " + (pg + 1) + " (" + playerName + ") is missing from the stored " + m1SlotName(slotPg) + " design — read the design again.");
      var dupName = "";
      try { dupName = srcIt.name ? String(srcIt.name) : ("M1TPL_" + ti); } catch (eDN) { dupName = "M1TPL_" + ti; }
      dups[ti] = m1DuplicateDesignItem(srcIt, g, doc, targetDoc, "player " + (pg + 1) + " (" + playerName + ")", dupName);
      if (M1_DUP_RETRIED) retried = true;
    }
  } finally { m1TemplateRestore(tplStatePg); }
  return { group: g, dups: dups, retried: retried };
}
/* v3.10.26 (W6c, C5): strip a fresh per-sheet duplicate down to what
   THIS sheet owns. A text frame nested inside another piece's group is
   ONE logical item — it is placed with its OWNER, on the owner's sheet
   — but the builder duplicates its container on every sheet that needs
   the container, so the frame is copied once per sheet. Without a
   strip, the owner's sheet keeps the container's artwork as a stray
   (never placed, at template coordinates) and the container's own sheet
   gets a second, stale copy of the text (the template's placeholder,
   never edited — it would print the wrong name on the sleeve sheet).
   The strip runs right after the duplication, on the fresh dups only
   (never the template): a group duplicate loses every nested text
   frame whose owner has no placement on this sheet, and a carrier —
   a container with no placement on this sheet at all — additionally
   loses every non-text child that carries no kept text, so it ends up
   holding only the texts it carries for their owner. A text with no
   matching design record is kept: only a positively identified
   not-placed owner strips it. */
function m1StripSheetDupNestedTexts(dups, placedTpls, dsgPg) {
  var ownerByTplContents = {};
  if (dsgPg && dsgPg.texts) for (var t = 0; t < dsgPg.texts.length; t++) {
    var rec = dsgPg.texts[t];
    ownerByTplContents[rec.tpl + "|" + rec.contents] = rec.owner;
  }
  for (var dk in dups) {
    var dup = dups[dk];
    if (!dup) continue;
    var kids = null;
    try { kids = dup.pageItems; } catch (eK) { kids = null; }
    if (!kids) continue; // a top-level text frame: nothing nested to strip
    var found = [];
    try { m1CollectTexts(dup, dup, found); } catch (eC) { found = []; }
    var kept = [];
    var toRemove = [];
    for (var fi = 0; fi < found.length; fi++) {
      var fr = found[fi];
      if (fr.item === dup) continue; // the dup itself is a text: never strip it
      var owner = ownerByTplContents[dk + "|" + fr.contents];
      if (owner === undefined) { kept.push(fr.item); continue; } // unidentified: keep
      if (placedTpls[owner]) kept.push(fr.item);
      else toRemove.push(fr.item);
    }
    for (var ri = 0; ri < toRemove.length; ri++) { try { toRemove[ri].remove(); } catch (eR) {} }
    if (placedTpls[dk]) continue; // a placed container keeps its artwork
    // Carrier: drop every non-text child that carries no kept text.
    var kidsNow = null;
    try { kidsNow = dup.pageItems; } catch (eK2) { kidsNow = null; }
    if (!kidsNow) continue;
    var drop = [];
    for (var ci = 0; ci < kidsNow.length; ci++) {
      var child = kidsNow[ci];
      var isText = false;
      try { isText = (child.typename === "TextFrame"); } catch (eT) { isText = false; }
      if (isText) continue;
      var sub = [];
      try { m1CollectTexts(child, child, sub); } catch (eC2) { sub = []; }
      var carriesKept = false;
      for (var si = 0; si < sub.length; si++) {
        for (var ki = 0; ki < kept.length; ki++) if (sub[si].item === kept[ki]) { carriesKept = true; break; }
        if (carriesKept) break;
      }
      if (!carriesKept) drop.push(child);
    }
    for (var di = 0; di < drop.length; di++) { try { drop[di].remove(); } catch (eR2) {} }
  }
}
/* Draw ONE sheet of a run into a target document's layers — the shared
   per-sheet body of m1DrawInternal (legacy) and m1DrawOneSheet (v3.9.16).
   run: the packed run. sheetIdx: the sheet to draw. nestLayer/infoLayer:
   the layers in the target document (the source document's layers for
   legacy; the fresh document's own layers for one-sheet). origin: the
   sheet's top-left in the target document's coordinates — the placed
   sheet position for legacy, {left: 0, top: sheet height} for a fresh
   document. targetDoc: the document the layers live in (swatches come
   from it). designGroupsOrNull: v3.10.26 (W6c, C5) — both callers pass
   null now, so the groups are always built per sheet here; the
   parameter stays so a caller could pass shared groups, but none does
   (the legacy upfront build was deleted). tplBySlot: the template items
   (design mode only). notes: the run-level NOTES string for the info
   frame. Returns the sheet's panel count. The placement math is
   identical in both modes: left = origin.left + pl.x, top =
   origin.top - pl.y. No JSON.* here (JSON-less compatibility). */
/* v3.10.113 (DC-P3-30, deep check): Top-Clip Masking (S28) - after Draw
   re-adds logos/text, re-clip one placed design piece by its own outline
   (the piece's clipping path), so nothing spills past its edge. Returns
   "already" (the template was a clipped group already), "clipped" (the
   mask was found and applied), "no-mask" (no clipping path - the piece
   is left as drawn) or "failed" (the clip could not be applied - the
   piece is left unclipped). A piece with no clipping path is logged once
   per run, never a crash; a clip failure names the piece in the run log,
   never silently, never stopping the run for one piece. The mask must be
   the topmost item for Illustrator to use it, so it is moved to the end
   first - if that move fails the piece stays unclipped, because setting
   clipped with another path on top would clip by the wrong outline. */
function m1ReclipPiece(dup, label, run) {
  var st = "failed";
  try {
    if (!dup || dup.typename !== "GroupItem") { st = "no-mask"; }
    else {
      var already = false;
      try { already = (dup.clipped === true); } catch (eC) {}
      if (already) { st = "already"; }
      else {
        var kids = null;
        try { kids = dup.pageItems; } catch (eK) {}
        var mask = null;
        if (kids) for (var i = 0; i < kids.length; i++) {
          var k = kids[i], tn = "";
          try { tn = k.typename; } catch (eT) {}
          var cl = false;
          try {
            if (tn === "PathItem") cl = (k.clipping === true);
            else if (tn === "CompoundPathItem" && k.pathItems && k.pathItems.length) cl = (k.pathItems[0].clipping === true);
          } catch (eCl) {}
          if (cl) { mask = k; break; }
        }
        if (!mask) { st = "no-mask"; }
        else {
          var moved = false;
          try { mask.move(dup, ElementPlacement.PLACEATEND); moved = true; } catch (eM) { moved = false; }
          if (moved) { dup.clipped = true; st = "clipped"; }
          else { st = "failed"; }
        }
      }
    }
  } catch (e) { st = "failed"; }
  if (st === "no-mask" && run && !run.reclipNoMaskLogged) {
    run.reclipNoMaskLogged = true;
    m1Log("Draw", "Top-Clip Masking: piece '" + label + "' has no clipping path - left as drawn (this note is shown once per run).");
  } else if (st === "failed") {
    m1Log("Draw", "Top-Clip Masking: piece '" + label + "' could not be re-clipped - left unclipped. Check the piece before printing.");
  }
  return st;
}
function m1DrawSheetInto(run, sheetIdx, nestLayer, infoLayer, origin, targetDoc, designGroupsOrNull, tplBySlot, notes) {
  var doc = run.doc, data = run.data, packed = run.packed;
  var s = packed.sheets[sheetIdx];
  var designMode = !!(data.design && data.design.enabled);
  var chunkTag = (data.m1Split) ? ("Chunk " + (data.m1Split.chunkIndex + 1) + " of " + data.m1Split.chunkCount + " — ") : "";
  /* v3.9.16 (one-sheet-at-a-time): when no shared per-player groups are
     given, build them per sheet — duplicate only the pieces on THIS
     sheet, for the players who have a piece on it. Each fresh document
     is standalone, so a player whose pieces span two sheets is
     duplicated once per sheet. v3.10.26 (W6c, C5): the legacy path
     passes null now too, so BOTH paths build per-sheet groups here —
     the shared upfront build in m1DrawInternal is deleted, and with it
     the cross-sheet movedByTpl / pendingTexts / movedTexts leak. A
     text nested inside another piece's group is duplicated once per
     sheet with its container, so each fresh duplicate is stripped
     down to what this sheet owns (m1StripSheetDupNestedTexts) — the
     owner's sheet keeps only the texts, the container's sheet only
     the artwork — and a nested text whose container is not placed on
     this sheet is resized directly in the placement loop below. */
  var dgGroups = designGroupsOrNull;
  if (designMode && !dgGroups) {
    dgGroups = [];
    for (var pg = 0; pg < data.roster.length; pg++) {
      if (m1PlayerSkip(data.roster[pg], pg, data)) { dgGroups.push(null); continue; }
      var hasPiece = false;
      for (var hp = 0; hp < packed.placements.length; hp++) if (packed.placements[hp].sheet === sheetIdx && run.pieces[packed.placements[hp].piece].player === pg) { hasPiece = true; break; }
      if (!hasPiece) { dgGroups.push(null); continue; }
      var slotPg = (data.roster[pg].sleeve === "Full") ? "full" : "half";
      var dsgPg = slotPg === "full" ? data.design.full : data.design.half;
      var tplItemsPg = tplBySlot[slotPg];
      var dupRetriedPg = false;
      var needTpl = {};
      var placedTplsPg = {};
      for (var np = 0; np < packed.placements.length; np++) {
        var plNp = packed.placements[np];
        if (plNp.sheet !== sheetIdx) continue;
        var pcNp = run.pieces[plNp.piece];
        if (pcNp.player !== pg) continue;
        needTpl[pcNp.tpl] = true;
        placedTplsPg[pcNp.tpl] = true;
        var chs = pcNp.children || [];
        for (var nc = 0; nc < chs.length; nc++) { needTpl[chs[nc]] = true; placedTplsPg[chs[nc]] = true; }
      }
      if (dsgPg.texts) for (var nt = 0; nt < dsgPg.texts.length; nt++) { var tt = dsgPg.texts[nt]; if (needTpl[tt.owner]) needTpl[tt.tpl] = true; }
      /* v3.10.23 (W6a, C1): the duplication itself lives in
         m1DuplicatePlayerPieces now — one shared helper (v3.10.26: the
         only caller left is this builder, since the legacy upfront loop
         was deleted). The needTpl set above is still computed here:
         this builder needs only this sheet's pieces. */
      var dupPg = m1DuplicatePlayerPieces(doc, targetDoc, nestLayer, slotPg, dsgPg, tplItemsPg, needTpl, pg, data.roster[pg].name, " on sheet " + (sheetIdx + 1));
      var g = dupPg.group, dups = dupPg.dups;
      /* v3.10.26 (W6c, C5): a text nested inside another piece's group
         is duplicated once per sheet with its container — strip each
         fresh duplicate down to what this sheet owns (m1StripSheetDup-
         NestedTexts), so the owner's sheet keeps only the texts and the
         container's own sheet keeps only the artwork. */
      m1StripSheetDupNestedTexts(dups, placedTplsPg, dsgPg);
      if (dupPg.retried) dupRetriedPg = true;
      dgGroups.push({ group: g, dups: dups, slot: slotPg, movedByTpl: {}, pendingTexts: [], movedTexts: [], scaledNested: [] });
      run.createdItems.push(g);
      var dupList = [];
      for (var dk in dups) dupList.push(dk);
      /* v3.10.26 (W6c, C5): legacy draws through this builder now too,
         and its target document IS the source document there — call it
         that, not "the fresh document". One-sheet keeps the old words. */
      var destWord = (targetDoc === doc) ? "the source document" : "the fresh document";
      m1Log("Draw", "Design player " + (pg + 1) + "/" + data.roster.length + " " + (data.roster[pg].name || "?") + " (" + slotPg + "): duplicated template pieces [" + dupList.join(", ") + "] into 'M1 Player " + (pg + 1) + "' on sheet " + (sheetIdx + 1) + " — duplicate ran with source document '" + m1DocNameForLog(doc) + "' active (active at the call: '" + M1_DUP_ACTIVE_AT_CALL + "'" + (dupRetriedPg ? ", after 1 retry" : "") + ") and landed in " + destWord + " '" + m1DocNameForLog(targetDoc) + "' group 'M1 Player " + (pg + 1) + "'.", { sheet: sheetIdx + 1, totalSheets: packed.sheets.length, player: (data.roster[pg].name || "?") + " (" + (pg + 1) + "/" + data.roster.length + ")" });
    }
    m1Log("Draw", "Design duplication done for sheet " + (sheetIdx + 1) + ".");
  }
  /* v3.10.26 (W6c, C5): the pieces placed on THIS sheet (plus their
     children) — the scaling block below uses it to tell a nested text's
     container that rides its own resize here from one that is only a
     carrier on another sheet. */
  var placedTplsSheet = {};
  for (var ps = 0; ps < packed.placements.length; ps++) {
    if (packed.placements[ps].sheet !== sheetIdx) continue;
    var pcPs = run.pieces[packed.placements[ps].piece];
    placedTplsSheet[pcPs.tpl] = true;
    var chPs = pcPs.children || [];
    for (var cp = 0; cp < chPs.length; cp++) placedTplsSheet[chPs[cp]] = true;
  }
  /* v3.8.6 (CRASH LOG): one line when the player being placed changes
     (small rosters only — a 200-player run logs per sheet instead, so
     the log file stays readable), plus a per-sheet summary at the end. */
  var placeVerbose = data.roster.length <= 50, lastPlacedPlayer = -1, sheetPanelCount = 0;
  /* v3.10.113 (DC-P3-30, deep check): Top-Clip Masking tallies for this sheet (see the re-clip step at the end of the design-mode placement). */
  var sheetReclipped = 0, sheetNoMask = 0, sheetReclipFailed = 0;
  for (var p = 0; p < packed.placements.length; p++) {
    var pl = packed.placements[p], sh = packed.sheets[pl.sheet], pc = run.pieces[pl.piece];
    if (pl.sheet !== sheetIdx) continue;
    if (placeVerbose && pc.player !== lastPlacedPlayer) {
      lastPlacedPlayer = pc.player;
      m1Log("Draw", "Placing player " + (pc.player + 1) + "/" + data.roster.length + " " + (data.roster[pc.player].name || "?") + " — piece '" + pc.label + "' on sheet " + (pl.sheet + 1) + "/" + packed.sheets.length + ".", { sheet: pl.sheet + 1, totalSheets: packed.sheets.length, player: (data.roster[pc.player].name || "?") + " (" + (pc.player + 1) + "/" + data.roster.length + ")" });
    }
    sheetPanelCount++;
    var left = origin.left + pl.x, top = origin.top - pl.y;
    if (designMode) {
      var dg = dgGroups[pc.player];
      if (!dg) throw new Error("Design piece " + pc.label + " belongs to a player who was skipped — the stored design changed. Read the design again.");
      var dup = dg.dups[pc.tpl];
      if (!dup) throw new Error("Design piece " + pc.label + " was not duplicated — the stored design changed. Read the design again.");
      /* v3.9.43 (per-player design scaling): scale this player's duplicate
         to their size BEFORE the strip rotation and the placement move —
         the piece itself (a DOM-nested child, e.g. the chest logo, rides
         the group resize), each separate child duplicate (resized and
         re-centred on its scaled spot), and each top-level text frame
         this piece owns (a text nested inside its owner rides the
         resize; a text nested inside another piece keeps the old
         compensation — see m1ScaleDesignChild). A piece without factors
         (a stale run object) draws 1:1 rather than refusing. The
         placement move below measures bounds AFTER the resize, so the
         sheet spot is right whatever anchor the resize used. */
      var fxS = (typeof pc.fx === "number") ? pc.fx : 1, fyS = (typeof pc.fy === "number") ? pc.fy : 1;
      var pb0 = m1ItemBounds(dup);
      var psCentre = pb0 ? [(pb0[0] + pb0[2]) / 2, (pb0[1] + pb0[3]) / 2] : null;
      m1ScaleDesignPiece(dg, pc.tpl, fxS, fyS);
      var pb1 = m1ItemBounds(dup);
      var pnCentre = pb1 ? [(pb1[0] + pb1[2]) / 2, (pb1[1] + pb1[3]) / 2] : psCentre;
      if (psCentre && pnCentre) {
        var pchS = pc.children || [];
        for (var ciS = 0; ciS < pchS.length; ciS++) m1ScaleDesignChild(dg, pchS[ciS], fxS, fyS, psCentre, pnCentre);
        var dsgS = (pc.slot === "full") ? data.design.full : data.design.half;
        if (dsgS && dsgS.texts) for (var txS = 0; txS < dsgS.texts.length; txS++) {
          var tS = dsgS.texts[txS];
          if (tS.owner !== pc.tpl) continue;
          var topDupS = dg.dups[tS.tpl];
          if (!topDupS) continue;
          var tfS = m1FindTextByContent(topDupS, tS.contents);
          if (!tfS) continue;
          if (tfS !== topDupS) {
            /* v3.10.26 (W6c, C5): nested — it rides its container's
               resize ONLY when the container is placed on this sheet.
               When the container has no placement here (a carrier on
               another sheet), the container is never resized on this
               sheet, so the frame would keep its template size — resize
               the frame itself; the snap in the text loop below fixes
               its centre. Once per sheet (dg.scaledNested). */
            if (placedTplsSheet[tS.tpl]) continue; // container placed here: rides its resize
            if (!dg.scaledNested) dg.scaledNested = [];
            var alreadyScaled = false;
            for (var sn = 0; sn < dg.scaledNested.length; sn++) if (dg.scaledNested[sn] === tfS) { alreadyScaled = true; break; }
            if (alreadyScaled) continue;
            m1ScaleDesignResizeGuarded(dg, tfS, fxS, fyS);
            dg.scaledNested.push(tfS);
            continue;
          }
          m1ScaleDesignChild(dg, tS.tpl, fxS, fyS, psCentre, pnCentre);
        }
      }
      /* v3.9.21 (Category D): the strip applies in design mode too — a
         strip body piece is drawn rotated 90 deg (FRONT) / 270 deg
         (BACK) about its centre, BEFORE measuring bounds and moving:
         the bounds after rotation are the swapped footprint the
         packer placed. Sleeves and pants are never strip placements,
         so they never rotate here. */
      if (pl.strip) m1RotateStripDup(dup, pc.kind, pc.label);
      var b0 = m1ItemBounds(dup);
      if (!b0) throw new Error("Design piece " + pc.label + " has no bounds.");
      var dx = left - b0[0], dy = top - b0[1];
      /* v3.9.22: the strip rotation is a GROUP-level transform — a child
         of this piece (a logo inside the body) rotates WITH the group
         about the parent piece's centre, so it keeps its relative
         position inside the group and lands on the same spot of the
         piece it sits on in the source design. DOM-nested children ride
         along with the parent's own rotation (real Illustrator, and the
         mock's rotation setter); a separate child duplicate gets the
         same parent-centre rotation here, BEFORE the placement move, so
         the move below is the group's rigid move to its sheet spot.
         The parent's centre is the centre of b0: rotation about the
         centre preserves it. */
      if (pl.strip) {
        var stripAngle = (pc.kind === "BACK") ? 270 : 90;
        var pcx = (b0[0] + b0[2]) / 2, pcy = (b0[1] + b0[3]) / 2;
        var pch0 = pc.children || [];
        for (var ci0 = 0; ci0 < pch0.length; ci0++) m1RotateStripChildAboutParent(dg, pch0[ci0], [pcx, pcy], stripAngle, pc.label);
      }
      m1MoveDup(dg, pc.tpl, dx, dy);
      // Children (a logo inside this body) move with the parent piece:
      // this is the group's rigid placement move to its sheet spot —
      // the SAME delta as the parent, never a separate translation.
      var pch = pc.children || [];
      for (var ci = 0; ci < pch.length; ci++) { m1MoveDup(dg, pch[ci], dx, dy); }
      // Texts attached to this piece move with it (unless they live inside
      // the piece already — then they moved with it and must not move twice).
      var player = data.roster[pc.player];
      var dsgPl = (pc.slot === "full") ? data.design.full : data.design.half;
      var nameFrame = null;
      /* v3.9.65 (P0-1): true once this piece's template blood frame has
         been rewritten in place (below) — the fresh-frame branch then
         skips this piece, so the group prints once, not twice. */
      var bloodTplHandled = false;
      if (dsgPl.texts) {
        for (var tx = 0; tx < dsgPl.texts.length; tx++) {
          var t = dsgPl.texts[tx];
          if (t.owner !== pc.tpl) continue;
          var topDup = dg.dups[t.tpl];
          if (!topDup) continue;
          var tf = m1FindTextByContent(topDup, t.contents);
          if (!tf) continue;
          /* v3.8.24 (M1): the text lives inside a piece other than its
             owner (grouped inside the sleeve/front group while the owner
             is BACK). Moving the whole containing piece by the owner's
             delta — the old line — dragged that piece off its own packed
             spot (twice over when both NAME and NUMBER live there, once
             per text), and the text rode along with it. Move ONLY the
             text frame, by the delta that puts it where its owner is:
             the container's move so far is remembered on the player group
             (m1MoveDup), so if the container was already placed the text
             has ridden along by that much and only the difference is left
             to move; if the container is not placed yet the text moves
             with its owner now, and m1MoveDup moves it back by the
             container's delta when the container is placed later (or
             never moves it at all, if the container is never placed).
             A frame already moved for this player (two records finding
             the same frame by contents) is never moved twice. The normal
             case — the text inside its owner piece — takes no branch here
             at all: the text moved with its owner piece above, exactly
             as before. Text replacement, blood placement and pack order
             are unchanged. */
          /* v3.10.114 (design-draw audit #4): on a STRIP placement the
             frame rode the owner's rotation — a text nested inside the
             rotated piece itself (or inside a child duplicate of it)
             was carried to its rotated spot by the rotation, so neither
             the cross-piece compensation below nor the unrotated snap
             may move it again: the compensation would undo the rotation
             displacement, and the snap would drag the frame to the
             unrotated offset (an M BACK put its name ~200 pt above the
             artboard). A text in a DIFFERENT top-level piece still
             takes the compensation and the snap (T430 holds). */
          var rodeStrip = pl.strip && (t.tpl === pc.tpl || (pc.children || []).indexOf(t.tpl) >= 0);
          if (t.tpl !== pc.tpl && !rodeStrip) {
            var alreadyMoved = false;
            if (dg.movedTexts) for (var mi = 0; mi < dg.movedTexts.length; mi++) if (dg.movedTexts[mi] === tf) { alreadyMoved = true; break; }
            if (!alreadyMoved) {
              var mv = (dg.movedByTpl && dg.movedByTpl[t.tpl]) || [0, 0];
              if (mv[0] !== 0 || mv[1] !== 0) m1MoveItem(tf, dx - mv[0], dy - mv[1]);
              else {
                m1MoveItem(tf, dx, dy);
                if (!dg.pendingTexts) dg.pendingTexts = [];
                dg.pendingTexts.push({ tf: tf, tpl: t.tpl });
              }
              if (!dg.movedTexts) dg.movedTexts = [];
              dg.movedTexts.push(tf);
            }
          }
          /* v3.9.44: the snap below also runs on STRIP placements — the
             check-first proof (T430) is an 83 pt vertical miss on a
             strip-placed BACK in both placement orders, closed by this
             same formula with no rotation: the strip never rotates
             texts, so a strip text is placed by translation only, and
             the owner's sheet centre (from the swapped placed w/h) +
             the unrotated scaled offset is exactly where the reference
             run puts it. A missing template entry skips the snap
             silently (the compensation above still applies). */
          var snapTpls = tplBySlot ? tplBySlot[(pc.slot === "full") ? "full" : "half"] : null;
          var snapSrc = snapTpls ? snapTpls[t.tpl] : null;
          var snapOwn = snapTpls ? snapTpls[pc.tpl] : null;
          var snapTf = snapSrc ? m1FindTextByContent(snapSrc, t.contents) : null;
          var snapOb = snapOwn ? m1ItemBounds(snapOwn) : null;
          var snapTb = snapTf ? m1ItemBounds(snapTf) : null;
          if (snapOb && snapTb && !rodeStrip) {
            var socx = (snapOb[0] + snapOb[2]) / 2, socy = (snapOb[1] + snapOb[3]) / 2;
            var stcx = (snapTb[0] + snapTb[2]) / 2, stcy = (snapTb[1] + snapTb[3]) / 2;
            var ocx = left + pl.w / 2, ocy = top - pl.h / 2;
            var ncx2 = ocx + (stcx - socx) * fxS, ncy2 = ocy + (stcy - socy) * fyS;
            var curB = m1ItemBounds(tf);
            if (curB) { var ccx2 = (curB[0] + curB[2]) / 2, ccy2 = (curB[1] + curB[3]) / 2; m1MoveItem(tf, ncx2 - ccx2, ncy2 - ccy2); }
          }
          /* v3.9.48 (re-centre after write): point text grows from its
             anchor, so writing a name/number longer than the placeholder
             drifts the frame off the centre the snap just put it on (a
             shorter one drifts it the other way). Capture the centre the
             frame must keep — its own pre-write bounds centre, which is
             the snap target when the snap ran — write the text, then move
             the frame back so its centre returns to it. When the write
             does not change the frame's size the move is exactly zero and
             is skipped; a failed write leaves the contents unchanged, so
             the move is zero too. Null bounds skip silently; nothing here
             throws. Blood reads the name frame's bounds after this (below),
             so it follows the corrected frame with no blood change. */
          var rcCx = null, rcCy = null;
          if (t.role === "NAME" || t.role === "NUMBER") {
            var rcPre = m1ItemBounds(tf);
            if (rcPre) { rcCx = (rcPre[0] + rcPre[2]) / 2; rcCy = (rcPre[1] + rcPre[3]) / 2; }
          }
          if (t.role === "NAME") { if (!m1SetText(tf, String(player.name || "").toUpperCase(), "Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the name on the " + pc.kind + " piece")) run.warnings.push("Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the name text could not be written on the " + pc.kind + " piece, so the frame keeps its previous text. Check the sheet before printing."); nameFrame = tf; } // v3.8.11 (H3): back name UPPERCASE on the sheet; the panel preview keeps the pasted capitalisation
          else if (t.role === "NUMBER") { if (!m1SetText(tf, player.num, "Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the number on the " + pc.kind + " piece")) run.warnings.push("Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the number text could not be written on the " + pc.kind + " piece, so the frame keeps its previous text. Check the sheet before printing."); }
          /* v3.9.65 (P0-1, deep audit): a text frame in the stored design
             whose whole contents normalise to a blood group (m1NormBlood)
             IS the blood placeholder for its piece. The Read path never
             gave it a BLOOD role (it reads as OTHER), so until now the
             frame was duplicated unchanged AND the branch below added a
             fresh roster-blood frame on FRONT+BACK: the template group
             printed next to the roster group, and twice on BACK when
             they agreed. Rewrite it in place with the roster player's
             blood (same centre — the v3.9.48 re-centre, as for
             name/number) and skip the fresh frame for this piece; when
             the player has no blood group (or blood is off) REMOVE the
             duplicated frame, so the template group never prints. A
             second blood frame on the same piece is a duplicate of the
             placeholder — removed, never rewritten twice. A frame the
             Read path already claimed as NAME/NUMBER is never a blood
             frame here — that misread is C-B9, fixed in its own version
             — and a write that fails leaves the stale frame removed (a
             fresh frame is still added below), never the wrong group. */
          if (t.role !== "NAME" && t.role !== "NUMBER" && m1NormBlood(t.contents)) {
            if (bloodTplHandled) {
              try { tf.remove(); } catch (eBDup) { m1SetText(tf, ""); }
            } else if (pc.blood) {
              var bbPre = m1ItemBounds(tf);
              var bbCx = bbPre ? (bbPre[0] + bbPre[2]) / 2 : null, bbCy = bbPre ? (bbPre[1] + bbPre[3]) / 2 : null;
              if (m1SetText(tf, pc.blood, "Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the blood group on the " + pc.kind + " piece")) {
                if (bbCx !== null) { var bbPost = m1ItemBounds(tf); if (bbPost) { var bbPCx = (bbPost[0] + bbPost[2]) / 2, bbPCy = (bbPost[1] + bbPost[3]) / 2; if (bbPCx !== bbCx || bbPCy !== bbCy) m1MoveItem(tf, bbCx - bbPCx, bbCy - bbPCy); } }
                bloodTplHandled = true;
                /* bloodDrawn stays per-player (log: "blood drawn for N
                   player(s)"): counted only when a frame is actually
                   drawn with the roster blood — the rewrite, or the
                   fresh frame below. */
                if (!run.bloodCounted[pc.player]) { run.bloodCounted[pc.player] = true; run.bloodDrawn++; }
              } else {
                run.warnings.push("Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the design's blood group text (" + t.contents + ") could not be replaced with " + pc.blood + " on the " + pc.kind + " piece, so the frame was removed and the blood group is printed fresh. Check the sheet before printing.");
                try { tf.remove(); } catch (eBRem) { m1SetText(tf, ""); }
              }
            } else {
              var bbRemoved = false;
              try { tf.remove(); bbRemoved = true; } catch (eBRem2) { bbRemoved = false; }
              if (!bbRemoved && !m1SetText(tf, "")) run.warnings.push("Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the design's blood group frame (" + t.contents + ") on the " + pc.kind + " piece could not be removed, so it still shows the design's blood group. Check the sheet before printing.");
              bloodTplHandled = true;
            }
          }
          if (rcCx !== null && rcCy !== null) {
            var rcPost = m1ItemBounds(tf);
            if (rcPost) {
              var rcPCx = (rcPost[0] + rcPost[2]) / 2, rcPCy = (rcPost[1] + rcPost[3]) / 2;
              if (rcPCx !== rcCx || rcPCy !== rcCy) m1MoveItem(tf, rcCx - rcPCx, rcCy - rcPCy);
            }
          }
        }
      }
      /* v3.8 (M1): blood prints on the FRONT and BACK pieces, as the
         header promises. In design mode the name/number live on the
         BACK piece, so BACK blood goes above the name frame; FRONT
         blood goes above the front piece. If the design has no name
         frame, the blood is placed above the back piece instead of
         silently not being drawn at all, and the run reports it as a
         warning (the v3.7 code drew nothing and said nothing).
         v3.9.65 (P0-1): skipped for a piece whose template already
         carried a blood frame — the text loop above rewrote that frame
         in place with the roster blood, so a fresh frame here would
         print the group twice. */
      if ((pc.kind === "BACK" || pc.kind === "FRONT") && pc.blood && !bloodTplHandled) {
        var nb = nameFrame ? m1ItemBounds(nameFrame) : null;
        var tfB2 = nestLayer.textFrames.add();
        var bloodOk2 = m1SetText(tfB2, pc.blood);
        if (!bloodOk2) run.warnings.push("Player " + (pc.player + 1) + " (" + (player.name || "?") + ") — the blood group text (" + pc.blood + ") could not be written on the " + pc.kind + " piece, so the blood frame is blank. Check the sheet before printing.");
        var nFont = null, nSize = 11;
        if (nameFrame) {
          try { nFont = nameFrame.textRange.characterAttributes.textFont; } catch (eNF) {}
          try { nSize = nameFrame.textRange.characterAttributes.size; } catch (eNS) {}
        }
        try { tfB2.textRange.characterAttributes.size = Math.max(6, nSize * 0.55); } catch (eBS) {}
        if (nFont) { try { tfB2.textRange.characterAttributes.textFont = nFont; } catch (eBF) {} }
        var bb = m1ItemBounds(tfB2);
        var bw = bb ? (bb[2] - bb[0]) : 40, bh = bb ? (bb[1] - bb[3]) : 12;
        if (pc.kind === "BACK" && nb) {
          var ncx = (nb[0] + nb[2]) / 2;
          tfB2.position = [ncx - bw / 2, nb[1] + 6 + bh];
        } else if (pc.kind === "BACK") {
          /* No name frame: above the back piece, centred. */
          tfB2.position = [left + (pl.w - bw) / 2, top + 6 + bh];
          run.warnings.push("Blood group for " + player.name + " was placed above the back piece — no name frame was found in the design, so it could not be placed above the name.");
        } else {
          tfB2.position = [left + 4, top - 4];
        }
        run.createdItems.push(tfB2);
        /* v3.8.5 (H-M10): count a player once when blood is printed on
           EITHER piece — v3.8 counted BACK only, so front-only blood
           printed but reported 0. v3.8.77 (S4-H7): only when the write
           actually succeeded — a blank blood frame is not blood drawn. */
        if (bloodOk2 && !run.bloodCounted[pc.player]) { run.bloodCounted[pc.player] = true; run.bloodDrawn++; }
      }
      continue;
    }
    var r = nestLayer.pathItems.rectangle(top, left, pl.w, pl.h);
    r.stroked = true; r.strokeWidth = 2; r.filled = false;
    try { r.strokeColor = targetDoc.swatches.getByName("Black").color; } catch (eSw) {}
    run.createdItems.push(r);
    // Blood group goes ABOVE the name and number, on the FRONT and BACK
    // pieces only — that is where the name and number are printed.
    // Illustrator document coordinates: y grows UPWARD, so a piece spans
    // y = top down to top - h. Text frames sit inside the piece just below
    // its top edge: blood at top-4 (higher y = above), name at top-24
    // with blood and top-11 without — the 16pt label keeps the same
    // visible top as the old 9pt label and clears the blood baseline.
    if ((pc.kind === "FRONT" || pc.kind === "BACK") && pc.blood) {
      var tfB = nestLayer.textFrames.add();
      var bloodOk = m1SetText(tfB, pc.blood);
      if (!bloodOk) run.warnings.push("Player " + (pc.player + 1) + " (" + (data.roster[pc.player].name || "?") + ") — the blood group text (" + pc.blood + ") could not be written on the " + pc.kind + " piece, so the blood frame is blank. Check the sheet before printing.");
      tfB.position = [left + 4, top - 4];
      try { tfB.textRange.characterAttributes.size = 14; } catch (eB) {}
      run.createdItems.push(tfB);
      // v3.8.5 (H-M10): count a player once when blood is printed on
      // EITHER piece (FRONT is placed first, BACK second). v3.8.77 (S4-H7):
      // only when the write actually succeeded — a blank blood frame is not
      // blood drawn.
      if (bloodOk && !run.bloodCounted[pc.player]) { run.bloodCounted[pc.player] = true; run.bloodDrawn++; }
      var tf = nestLayer.textFrames.add();
      if (!m1SetText(tf, pc.label + (pl.rotated && !pl.strip ? " (rotated)" : ""))) run.warnings.push("Piece '" + pc.label + "' (player " + (pc.player + 1) + ") — its label text could not be written, so the label is blank. Check the sheet before printing.");
      tf.position = [left + 4, top - 24];
      try { tf.textRange.characterAttributes.size = 16; } catch (eSz) {}
      run.createdItems.push(tf);
    } else {
      var tf2 = nestLayer.textFrames.add();
      if (!m1SetText(tf2, pc.label + (pl.rotated && !pl.strip ? " (rotated)" : ""))) run.warnings.push("Piece '" + pc.label + "' (player " + (pc.player + 1) + ") — its label text could not be written, so the label is blank. Check the sheet before printing.");
      tf2.position = [left + 4, top - 11];
      try { tf2.textRange.characterAttributes.size = 16; } catch (eSz2) {}
      run.createdItems.push(tf2);
    }
      /* v3.10.113 (DC-P3-30, deep check): Top-Clip Masking (S28) - after the logos/text are re-added, re-clip this piece by its own outline, so nothing spills past its edge. A piece with no clipping path is left as drawn (logged once per run); a clip failure leaves that piece unclipped and names it in the run log - never a stopped run for one piece. */
      var rcSt = m1ReclipPiece(dup, pc.label, run);
      if (rcSt === "clipped") sheetReclipped++;
      else if (rcSt === "no-mask") sheetNoMask++;
      else if (rcSt === "failed") sheetReclipFailed++;
      var pchR = pc.children || [];
      for (var ciR = 0; ciR < pchR.length; ciR++) {
        var chDup = dg.dups[pchR[ciR]];
        if (!chDup) continue;
        var rcCh = m1ReclipPiece(chDup, pc.label + " / " + pchR[ciR], run);
        if (rcCh === "clipped") sheetReclipped++;
        else if (rcCh === "no-mask") sheetNoMask++;
        else if (rcCh === "failed") sheetReclipFailed++;
      }
  }
  /* v3.9.19 (Category D): draw the row/column-end fillers — solid black
     rectangles, sized to the leftover gap and inset 0.1 in, on the nest
     layer. A filler is a drawn rectangle, not a piece: it adds no
     placement, no panel and no player, and it is logged once per sheet.
     Remainder and accessories sheets carry no fillers (m1ComputeFillers
     leaves their lists empty). Packer coords (x right, y down from the
     sheet top) become document coords the same way a piece does. */
  var fillers = s.fillers || [];
  for (var fi = 0; fi < fillers.length; fi++) {
    var fr = fillers[fi];
    var fLeft = origin.left + fr.x, fTop = origin.top - fr.y;
    var frect = nestLayer.pathItems.rectangle(fTop, fLeft, fr.w, fr.h);
    frect.stroked = false;
    frect.filled = true;
    try { frect.fillColor = targetDoc.swatches.getByName("Black").color; } catch (eFillSw) {}
    run.createdItems.push(frect);
  }
  if (fillers.length) m1Log("Draw", "Sheet " + (sheetIdx + 1) + "/" + packed.sheets.length + ": " + fillers.length + " gap filler(s) drawn (solid black, not a player piece).", { sheet: sheetIdx + 1, totalSheets: packed.sheets.length });
  /* v3.10.113 (DC-P3-30, deep check): Top-Clip Masking sheet summary - only when something was re-clipped, left unclipped, or failed. */
  if (sheetReclipped || sheetNoMask || sheetReclipFailed) m1Log("Draw", "Sheet " + (sheetIdx + 1) + "/" + packed.sheets.length + ": Top-Clip Masking — " + sheetReclipped + " piece(s) re-clipped to their own outlines" + (sheetNoMask ? ", " + sheetNoMask + " piece(s) have no clipping path, left as drawn" : "") + (sheetReclipFailed ? ", " + sheetReclipFailed + " piece(s) could not be re-clipped, left unclipped (named above)" : "") + ".", { sheet: sheetIdx + 1, totalSheets: packed.sheets.length });
  /* v3.8.85 (S4-M8): draw the accessories sheets — the collar solid and
     the quantity labels. A solid is a filled rectangle on the nest
     layer, full roll width, at the sheet's top-left, exactly the size
     the video shows (63.3 in wide, the collar length tall). It is a
     placed rectangle, not a player piece: it adds no placement, no
     panel and no player, and it is logged as a solid. Colour: the
     video's solid is black, and the original picks the colour from a
     colour source M1 has no picker for — so the solid is black and the
     log says so; check the colour before printing. The quantity labels
     sit below the solid (or at the top when there is no solid) on the
     first accessories sheet only — neck/cuff/rib piece sizes were never
     demonstrated, so the quantities are recorded as counts, not drawn
     as cut pieces (see WORKLOG). A label that cannot be written is a
     warning, like any other label — never a failed run. */
  if (s.accessories) {
    var aLeft = origin.left, aTop = origin.top;
    if (s.solidH > 0) {
      var solid = nestLayer.pathItems.rectangle(aTop, aLeft, s.solidW, s.solidH);
      solid.stroked = false;
      solid.filled = true;
      try { solid.fillColor = targetDoc.swatches.getByName("Black").color; } catch (eSolidSw) {}
      run.createdItems.push(solid);
      m1Log("Draw", "Accessories sheet ACCESSORIES_" + s.accIndex + ": solid block drawn \u2014 " + (Math.round(s.solidW / 72 * 10) / 10) + " x " + (Math.round(s.solidH / 72 * 10) / 10) + " in, black (no colour-source picker in M1 \u2014 check the colour before printing).", { sheet: sheetIdx + 1, totalSheets: packed.sheets.length });
    }
    var accLabels = s.accLabels || [];
    for (var li = 0; li < accLabels.length; li++) {
      var ltf = nestLayer.textFrames.add();
      if (!m1SetText(ltf, accLabels[li])) run.warnings.push("Accessories sheet ACCESSORIES_" + s.accIndex + " \u2014 its label text could not be written, so the label is blank. Check the sheet before printing.");
      ltf.position = [aLeft + 10, aTop - (s.solidH || 0) - 18 - li * 14];
      try { ltf.textRange.characterAttributes.size = 10; } catch (eAccSz) {}
      run.createdItems.push(ltf);
    }
  }
  /* v3.9.30 (accessories empty): the "solid block" claim is conditional
     — a sheet with no collar solid must never be logged as one. Pack
     no longer creates a solidH-0 accessories sheet, but the wording
     must stay honest if one ever reaches Draw. */
  if (s.accessories) m1Log("Draw", "Sheet " + (sheetIdx + 1) + "/" + packed.sheets.length + ": accessories sheet ACCESSORIES_" + s.accIndex + " drawn (" + (s.solidH > 0 ? "solid block" : "quantities only, no fabric sheet") + ", not a player piece).", { sheet: sheetIdx + 1, totalSheets: packed.sheets.length });
  else if (s.remainder) m1Log("Draw", "Sheet " + (sheetIdx + 1) + "/" + packed.sheets.length + ": remainder sheet " + m1RemainderStem(packed.sheets, sheetIdx) + " drawn (" + (s.sleeveCount || 0) + " sleeves, not a player sheet).", { sheet: sheetIdx + 1, totalSheets: packed.sheets.length });
  else m1Log("Draw", "Sheet " + (sheetIdx + 1) + "/" + packed.sheets.length + ": " + sheetPanelCount + " panel(s) drawn.", { sheet: sheetIdx + 1, totalSheets: packed.sheets.length });
  /* v3.8.6 (CRASH): the info frame is a label, not the run — if it
     fails on one sheet, log it and carry on instead of killing a run
     whose sheets are already drawn. */
  try {
    var s2 = s;
    var sheetArea = s2.w * s2.h;
    var info = infoLayer.textFrames.add();
    /* v3.8 (M2): PLAYERS is the RENDERED count, not roster.length —
       disabled/filtered players were counted as printed. (L16) USE% is
       0 on a degenerate zero-area sheet, not NaN%/Infinity%. (L23) the
       date is ISO (yyyy-mm-dd), not locale-dependent toDateString().
       v3.8.85 (S4-M8): an accessories sheet is labelled as one — it
       carries the solid size and the quantity labels, never a player
       count or a panel count. */
    if (s2.accessories) {
      /* v3.9.30 (accessories empty): the info frame claims a solid
         collar block ONLY when a solid was actually drawn — otherwise
         it says what the sheet is (quantities only, no fabric). */
      m1SetText(info, "M1 JERSEY ENGINE — FREE | CLIENT: " + (data.client || "-") + " | FOLDER: " + (data.folder || "-") +
        " | DATE: " + m1LocalDate() + " | ACCESSORIES SHEET " + s2.accIndex + "/" + m1AccessoriesSheetCount(packed.sheets) +
        (s2.solidH > 0 ? " \u2014 solid collar block, not a player sheet" : " \u2014 quantities only, no fabric sheet, not a player sheet") + (s2.solidH > 0 ? " | SOLID: " + (Math.round(s2.solidW / 72 * 10) / 10) + " x " + (Math.round(s2.solidH / 72 * 10) / 10) + " in" : "") +
        ((s2.accLabels && s2.accLabels.length) ? " | " + s2.accLabels.join(" | ") : ""));
    } else if (s2.remainder) {
      /* v3.9.19 (Category D): a remainder sheet is labelled by its stem
         and its sleeve count — it is not a player sheet, so it carries
         no SHEET n/N, no player count and no panel count. */
      m1SetText(info, "M1 JERSEY ENGINE — FREE | CLIENT: " + (data.client || "-") + " | FOLDER: " + (data.folder || "-") +
        " | DATE: " + m1LocalDate() + " | REMAINDER SHEET " + m1RemainderStem(packed.sheets, sheetIdx) +
        " \u2014 " + (s2.sleeveCount || 0) + " sleeve(s), not a player sheet");
    } else {
      /* v3.9.15 (auto-split): the sheet label is order-global on a
         split run ("SHEET 5/8", "PLAYERS: 15") — a chunk-local "SHEET
         1/4" on the fifth sheet would mislead the printer. */
      var gSheetNo = (sheetIdx + 1) + ((data.m1Split && data.m1Split.sheetOffset) || 0);
      var gSheetTot = (data.m1Split && data.m1Split.totalPlayerSheets) || m1PlayerSheetCount(packed.sheets);
      var gPlayers = (data.m1Split && data.m1Split.orderPlayers) || run.renderedPlayers;
      m1SetText(info, "M1 JERSEY ENGINE — FREE | CLIENT: " + (data.client || "-") + " | FOLDER: " + (data.folder || "-") +
        " | DATE: " + m1LocalDate() + " | SHEET " + gSheetNo + "/" + gSheetTot +
        " | PLAYERS: " + gPlayers + " | PANELS THIS SHEET: " + s2.panels +
        " | USE: " + (sheetArea ? Math.round(s2.area / sheetArea * 100) : 0) + "%" + (notes ? " | NOTES: " + notes : ""));
    }
    // Sit just below the last row of pieces when there is room (y-up: below
    // = smaller y); otherwise fall back to just above the sheet's bottom.
    var infoY = origin.top - s2.usedH - 18;
    if (infoY < (origin.top - run.sheetH) + 18) infoY = (origin.top - run.sheetH) + 18;
    info.position = [origin.left + 10, infoY];
    try { info.textRange.characterAttributes.size = 10; } catch (eInfo) {}
  } catch (eInfoFrame) { m1Log("Draw", "WARNING: info frame for sheet " + (sheetIdx + 1) + " failed (non-fatal, run continues): " + eInfoFrame.message); }
  return sheetPanelCount;
}

function m1DrawOneSheet(run) {
  var doc = run.doc, data = run.data, packed = run.packed;
  var designMode = !!(data.design && data.design.enabled);
  run.m1DrawMutated = false;
  run.drawMode = "one-sheet";
  run.oneSheetFailed = false; run.oneSheetFailReason = "";
  run.oneSheetDocs = [];
  /* The packed sheets' placed state is a source-document concept
     (m1PlaceSheets) — one-sheet never places, so there is nothing to
     snapshot; the Draw catch's restore reads m1PrevSheetState only when
     it exists, and the pre-mutation branches never reach the rollback. */
  var accN = m1AccessoriesSheetCount(packed.sheets);
  var remN = m1RemainderSheetCount(packed.sheets);
  var drawParts1 = [];
  if (remN) drawParts1.push(remN + " remainder");
  if (accN) drawParts1.push(accN + " accessories");
  var chunkTag = (data.m1Split) ? ("Chunk " + (data.m1Split.chunkIndex + 1) + " of " + data.m1Split.chunkCount + " — ") : "";
  m1Log("Draw", chunkTag + "Draw enter (one-sheet-at-a-time): " + packed.sheets.length + " sheet(s)" + (drawParts1.length ? " (" + m1PlayerSheetCount(packed.sheets) + " player + " + drawParts1.join(" + ") + ")" : "") + ", " + packed.totalPanels + " panel(s), " + (designMode ? "design mode" : "rectangle mode") + " — each sheet is built in a fresh document and exported one at a time; the source document is not drawn on." + m1AccessoriesSummary(run) + m1RemainderSummary(run));
  /* Design mode needs the stored template layers — fetched here, before
     anything is built, so a missing or changed design fails fast instead
     of building the wrong artwork. A run can use both designs at once. */
  var tplBySlot = {};
  if (designMode) {
    var needHalf = false, needFull = false;
    for (var np0 = 0; np0 < data.roster.length; np0++) {
      if (m1PlayerSkip(data.roster[np0], np0, data)) continue;
      if (data.roster[np0].sleeve === "Full") needFull = true; else needHalf = true;
    }
    if (needHalf) { m1Log("Draw", "Reading Half design template…"); tplBySlot.half = m1GetTemplateItems(doc, "half", data.design.half); m1Log("Draw", "Half design template OK."); }
    if (needFull) { m1Log("Draw", "Reading Full design template…"); tplBySlot.full = m1GetTemplateItems(doc, "full", data.design.full); m1Log("Draw", "Full design template OK."); }
  }
  /* The NOTES string is run-level (roster comments) — computed once,
     the same text on every sheet's info frame. */
  var notes = "";
  for (var n = 0; n < data.roster.length; n++) {
    if (m1PlayerSkip(data.roster[n], n, data)) continue;
    var cm = data.roster[n].comment;
    if (cm) notes += (data.roster[n].num ? data.roster[n].num + " " : "") + data.roster[n].name + ": " + cm + "; ";
  }
  if (notes.length > 200) notes = notes.substring(0, 200) + "…";
  run.warnings = [];
  run.bloodDrawn = 0;
  run.bloodCounted = {};
  run.createdItems = [];
  /* v3.9.19 (Category D): the fillers for this draw — computed once,
     before any fresh document is built, so a filler error throws before
     the source document is touched. */
  m1ComputeFillers(packed);
  var colorSpace = null;
  try { colorSpace = doc.documentColorSpace; } catch (eCS) { colorSpace = null; }
  if (!colorSpace) { try { colorSpace = DocumentColorSpace.RGB; } catch (eCS2) { colorSpace = null; } }
  /* v3.10.116 (sequential Draw+Save, Md. 2026-12-02 — DECISION: Option A,
     pack first, sequential Draw+Save): the pack still computes every
     placement first (the audit-fixed packers are untouched), and only
     the Draw phase changes: when no roster player carries a real
     comment, each sheet is built in a fresh document, exported in every
     selected format, and closed before the next sheet is built — so
     Illustrator holds at most one fresh document at a time instead of
     the whole order, which is what crashed it on a multi-sheet run.
     When a player does carry a comment, Manual Review needs the sheets
     open and unsaved after Draw, so the run keeps the old hold-open
     behaviour (m1RunNeedsOpenSheets). The finished sheets are identical
     either way — same pack, same names, same content — proved by the
     v3.10.116 checks. A sheet that fails to export stays open for
     hand-export and the run continues with the next sheet; a sheet
     that fails to BUILD stops the run, and the sheets already saved
     stand (no split restart — re-drawing them would suffix _2 files
     over the saved ones). */
  /* v3.10.116: a split chunk is never sequential — the split planner
     already bounds each chunk's size (that is its purpose), and the
     staged Export's split wrapper (m1ExportSplitAware) owns the
     chunk's reports and the order aggregate: a sequential Draw would
     write the per-chunk report at Draw time (polluting the aggregate
     namespace) and a retried chunk would re-export its sheets with
     _2 suffixes. The peak open documents for a split run is one
     chunk's sheets, exported by its staged Export as before. */
  var seqDraw = !m1RunNeedsOpenSheets(data) && !(data && data.m1Split);
  var expCtx = null;
  run.oneSheetSequential = seqDraw;
  run.oneSheetSavedCount = 0;
  run.oneSheetExported = false; run.oneSheetExportResult = null;
  if (seqDraw) expCtx = m1ExportOneSheetSetup(run, false);
  /* A build failure here throws before the source-document cleanup
     below, so the previous draw stays intact (the v3.8.27/v3.8.67
     promise). In sequential mode the sheets built before the failure
     are already saved and closed — their files stand. */
  try {
    for (var i = 0; i < packed.sheets.length; i++) {
      var s = packed.sheets[i];
      var fw = s.w, fh = s.h;
      /* The packed sheet carries its own size — a roll sheet is the
         roll width by the sheet height; a canvas sheet is the artboard
         size Pack packed against. A degenerate size is refused, not
         handed to documents.add. */
      if (!(fw > 0) || !(fh > 0)) throw new Error("Sheet " + (i + 1) + " has no size (" + fw + " x " + fh + " pt) — the pack is broken, press START again.");
      m1Log("Draw", chunkTag + "Sheet " + (i + 1) + "/" + packed.sheets.length + ": documents.add(" + fw + " x " + fh + " pt)", { sheet: i + 1, totalSheets: packed.sheets.length });
      var fresh = app.documents.add(colorSpace, fw, fh);
      /* v3.10.116: the record goes in as soon as the document exists,
         so a build failure below still finds it to close — before, the
         record was only pushed after m1DrawSheetInto, and a failure
         inside it stranded the half-built document for the run guard. */
      var rec = { doc: fresh, sheetIdx: i, name: "", rect: null };
      run.oneSheetDocs.push(rec);
      var sheetName = m1OneSheetSheetName(run, i);
      var ab0 = null;
      try { ab0 = fresh.artboards[0]; } catch (eAb0) { ab0 = null; }
      if (!ab0) { try { fresh.close(SaveOptions.DONOTSAVECHANGES); } catch (eC0) {} throw new Error("The fresh document for sheet " + (i + 1) + " has no artboard — the one-sheet export cannot continue."); }
      try { ab0.name = sheetName; } catch (eName) {}
      /* v3.9.25 (Export loop): read the name BACK, not assumed — Draw
         used to record the name it ASKED for and never check whether
         the rename took (the try/catch above swallows a failed rename),
         so a host that keeps the default "Artboard 1" made Export's
         old G2 check throw "sheets changed" on an untouched doc. A
         rename that did not take is a WARNING only: Export saves the
         document as it stands, and the PDF file name follows the live
         artboard name, as before. v3.9.31 (export verification, test 2):
         the read-back was there but the STORE was never changed to use
         it — the record below kept sheetName, so a rename that did not
         take GUARANTEED a name mismatch at Export (diagnosis §3.1,
         PROVED: both test-2 WARNINGs show recorded 'M1 Sheet 1' /
         'ACCESSORIES_1' vs live 'Artboard 1'). The record now stores
         liveName, so the Export comparison is live-vs-live. */
      var liveName = "";
      try { liveName = ab0.name; } catch (eNameR) { liveName = ""; }
      if (liveName !== sheetName) m1Log("Draw", "WARNING: sheet " + (i + 1) + "/" + packed.sheets.length + " artboard name is '" + liveName + "' after naming it '" + sheetName + "' — the host did not apply the rename; Export saves the document as it stands (v3.9.25).", { sheet: i + 1, totalSheets: packed.sheets.length });
      /* The rect is read BACK, not assumed: the recorded rect is what
         the Export diagnostic compares against (v3.9.25: a warning, not
         a refusal), so a host whose new document lands elsewhere is
         still visible in the log. */
      var rect = null;
      try { rect = ab0.artboardRect; } catch (eRect) { rect = null; }
      if (!rect || rect.length !== 4) { try { fresh.close(SaveOptions.DONOTSAVECHANGES); } catch (eC1) {} throw new Error("The fresh document for sheet " + (i + 1) + " has no readable artboard — the one-sheet export cannot continue."); }
      try { app.activeDocument = fresh; } catch (eAct) {}
      var nestLayer = fresh.layers.add(); nestLayer.name = "M1_NESTING";
      try { if (nestLayer.visible === false) nestLayer.visible = true; } catch (eV) {}
      var infoLayer = fresh.layers.add(); infoLayer.name = "PRODUCTION_INFO";
      m1DrawSheetInto(run, i, nestLayer, infoLayer, { left: rect[0], top: rect[1] }, fresh, null, tplBySlot, notes);
      rec.name = liveName; rec.rect = [rect[0], rect[1], rect[2], rect[3]];
      if (seqDraw) {
        var sheetSaved = false;
        try { sheetSaved = m1ExportOneSheetSheet(run, expCtx, i); } catch (eExpSheet) {
          /* A per-sheet export throw is NOT a Draw failure — the sheet
             stays open for hand-export and the run continues with the
             next sheet. */
          expCtx.sheetOk[i] = false;
          expCtx.failed.push("Sheet " + expCtx.sheetLabel(i) + " export failed: " + eExpSheet.message + " — the sheet document is left open; export it from Illustrator");
          sheetSaved = false;
        }
        if (sheetSaved && expCtx.sheetClosed[i]) run.oneSheetSavedCount++;
        m1Log("Draw", chunkTag + "Sheet " + (i + 1) + "/" + packed.sheets.length + ": built and " + (sheetSaved ? "saved" : "left open (see Export)") + " in a fresh document ('" + sheetName + "').", { sheet: i + 1, totalSheets: packed.sheets.length });
      } else {
        m1Log("Draw", chunkTag + "Sheet " + (i + 1) + "/" + packed.sheets.length + ": built in a fresh document ('" + sheetName + "').", { sheet: i + 1, totalSheets: packed.sheets.length });
      }
    }
  } catch (eBuild) {
    /* Close every fresh document created so far — nothing is left open,
       nothing is half-drawn — then rethrow. The source document was
       never touched, so the Draw catch restores the previous stored run. */
    try { m1CloseOneSheetDocs(run); } catch (eClose) {}
    if (seqDraw && run.oneSheetSavedCount > 0) {
      /* Sheets already saved stand — this is not a split-restart
         failure, and re-drawing them would suffix _2 files over the
         saved ones. Finish the partial export result (labels + reports
         for what was saved) and name the sheet that stopped the run. */
      try { run.oneSheetExportResult = m1ExportOneSheetFinish(run, expCtx); } catch (eFin) { run.oneSheetExportResult = { exported: [], failed: expCtx.failed.slice(0), files: expCtx.exportedFiles.slice(0), reports: [], outDir: expCtx.outDir.fsName, partial: true }; }
      run.oneSheetExported = true;
      run.oneSheetFailed = false; run.oneSheetFailReason = "";
      throw new Error("Sheet " + (i + 1) + " of " + packed.sheets.length + " could not be built: " + eBuild.message + " — the " + run.oneSheetSavedCount + " sheet(s) already saved stand in the output folder; the rest of the run was not drawn");
    }
    run.oneSheetFailed = true; run.oneSheetFailReason = eBuild.message;
    throw eBuild;
  }
  /* The build succeeded — NOW the previous-draw cleanup runs on the
     source document, exactly as the legacy Draw does (our own layers go
     by name; a mapped layer is never removed, only the items the last
     run created inside it). This is the first source-document mutation. */
  run.m1DrawMutated = true;
  var removedItems = 0;
  if (M1_LAST_ITEMS.length) {
    for (var li = M1_LAST_ITEMS.length - 1; li >= 0; li--) {
      try { M1_LAST_ITEMS[li].remove(); removedItems++; } catch (eLI) {}
    }
    M1_LAST_ITEMS = [];
  }
  var targetLayerName = data.targetLayer || "M1_NESTING";
  var removedNest = 0, removedInfo = 0;
  if (targetLayerName === "M1_NESTING") removedNest = m1RemoveLayers(doc, ["M1_NESTING"]);
  removedInfo = m1RemoveLayers(doc, ["PRODUCTION_INFO"]);
  var removedAbs = m1RemoveM1Artboards(doc);
  m1Log("Draw", "Cleanup done: removed " + removedItems + " item(s) from the last run, " + removedNest + " M1_NESTING layer(s), " + removedInfo + " PRODUCTION_INFO layer(s), " + removedAbs + " old M1 sheet artboard(s) from the source document (the new sheets live in their own documents).");
  /* Nothing in the source document belongs to this run — the next Draw's
     cleanup must not try to remove fresh-document items from here. */
  M1_LAST_ITEMS = [];
  /* v3.10.116: the sequential export's finish — labels, the PDF
     freshness check, the run reports — for the sheets the loop already
     saved one at a time. It never throws out of Draw: the sheets are
     already on disk, so a summary failure stashes a best-effort result
     instead of failing the run. */
  if (seqDraw && !expCtx.noFormats) {
    try { run.oneSheetExportResult = m1ExportOneSheetFinish(run, expCtx); } catch (eFin2) { run.oneSheetExportResult = { exported: [], failed: expCtx.failed.slice(0), files: expCtx.exportedFiles.slice(0), reports: [], outDir: expCtx.outDir.fsName, partial: true }; }
    run.oneSheetExported = true;
  }
  run.m1Drawn = true;
  /* v3.10.124 (re-pass2 P3-10): drain this Draw's width warnings into run.warnings before M1_LAST_WARNINGS is rebuilt below, like the legacy Draw does — the one-sheet path never drained them, so a too-wide name warned in the log files but never reached the run's warnings list. */
  m1DrainTextWidthWarnings(run);
  M1_LAST_WARNINGS = ((run.buildWarnings || []).slice(0)).concat(run.preflightWarnings || [], run.warnings || []);
  try { app.activeDocument = doc; } catch (eAct2) {}
  var remDoneN = m1RemainderSheetCount(packed.sheets);
  m1Log("Draw", chunkTag + "Draw done (one-sheet-at-a-time): " + packed.totalPanels + " panels on " + m1PlayerSheetCount(packed.sheets) + " player sheet(s)" + (run.accessories && run.accessories.sheets > 0 ? " + " + run.accessories.sheets + " accessories sheet(s)" : "") + (remDoneN ? " + " + remDoneN + " remainder sheet(s)" : "") + ", blood drawn for " + run.bloodDrawn + " player(s)." + (seqDraw ? " The sheets were saved one at a time as they were drawn and their documents closed (" + run.oneSheetSavedCount + " of " + packed.sheets.length + " sheet(s) saved)." : " The sheets are open in their own documents, unsaved.") + m1AccessoriesSummary(run) + m1RemainderSummary(run));
  return { sheets: m1PlayerSheetCount(packed.sheets), accessoriesSheets: m1AccessoriesSheetCount(packed.sheets), remainderSheets: remDoneN, panels: packed.totalPanels, bloodDrawn: run.bloodDrawn, sequential: seqDraw && !expCtx.noFormats, files: (seqDraw && !expCtx.noFormats && run.oneSheetExportResult) ? run.oneSheetExportResult.files : [] };
}
/* v3.9.30 (accessories empty, test 2): per-sheet content check for the
   one-sheet export path. Test 2's ACCESSORIES_1.eps carried only two
   lines of text — content bounds 655 x 11 pt on a 4320 x 15840 pt
   artboard — because the sheet had no fabric to draw, and nothing on
   the export path noticed: saveAs saves the document as it stands.
   The check reads the fresh document's OWN artboard and the document's
   drawn content. The DECISION is the ink area — the sum of the
   top-level items' areas (a group counts once, by its own bounds, so
   a design sheet's pieces count without double-counting its children)
   against the artboard's area. The union bounds alone cannot prove
   emptiness: a sheet stripped to edge labels still spans the whole
   artboard (its labels sit where the pieces were), while its ink is
   nearly nothing. A sheet whose ink covers less than 1% of its
   artboard is effectively empty (a real sheet is sized to its packed
   content, so even a single sleeve covers far more than 1%); such a
   sheet is refused instead of silently exported as a label-only file.
   The check logs the content bounds vs artboard for EVERY sheet so
   the next live run can prove the check from the RunLog, and refuses
   only that sheet — the rest of the run still exports. The threshold
   is a constant so a future live measurement can move it with one edit. */
var M1_SHEET_CONTENT_MIN_RATIO = 0.01;
function m1SheetContentBounds(doc) {
  var b = null;
  function addBounds(gb) {
    if (!gb || gb.length < 4) return;
    /* A zero-area item (an empty group reports [0,0,0,0]) carries no
       content — it must not anchor the union at the origin. */
    if (gb[2] <= gb[0] || gb[1] <= gb[3]) return;
    if (!b) { b = [gb[0], gb[1], gb[2], gb[3]]; return; }
    if (gb[0] < b[0]) b[0] = gb[0];
    if (gb[1] > b[1]) b[1] = gb[1];
    if (gb[2] > b[2]) b[2] = gb[2];
    if (gb[3] < b[3]) b[3] = gb[3];
  }
  function walk(items) {
    if (!items) return;
    var n = 0;
    try { n = items.length; } catch (eL) { return; }
    for (var i = 0; i < n; i++) {
      var it = null;
      try { it = items[i]; } catch (eI) { continue; }
      if (!it) continue;
      try { addBounds(it.geometricBounds); } catch (eGB) {}
      try { if (it.pageItems && it.pageItems.length) walk(it.pageItems); } catch (eP) {}
    }
  }
  try { walk(doc.pageItems); } catch (eD) { return null; }
  return b;
}
function m1SheetContentCheck(doc) {
  /* v3.9.47 (activate-before-touch): THE queued content-check fix
     (v3.9.41) — this function read doc.artboards[0] and doc.pageItems
     without ever activating doc, so on the live host it read the
     SOURCE document's 4536x4536 artboard for fresh sheets (RunLog-1/2)
     and measured the ink against the wrong artboard. The sheet
     document is now made active first (m1ActivateDoc) and the
     previously active document is restored in the finally, so the
     Export loop that calls this once per sheet never sees its active
     document move. The read itself is unchanged — artboards[0] +
     pageItems + bounds — only the active document around it. */
  var __prevActive47 = null;
  try { __prevActive47 = app.activeDocument; } catch (ePA47) { __prevActive47 = null; }
  m1ActivateDoc(doc);
  try {
  var art = null;
  try { art = doc.artboards && doc.artboards[0] ? doc.artboards[0].artboardRect : null; } catch (eA) { art = null; }
  if (!art || art.length < 4) return { ok: true, unreadable: true, contentW: 0, contentH: 0, ink: 0, artW: 0, artH: 0, ratio: 0 };
  var artW = art[2] - art[0], artH = art[1] - art[3];
  var cb = m1SheetContentBounds(doc);
  /* Ink: the sum of the top-level items' areas. A container counts
     once, by its own bounds — its children are inside those bounds,
     so recursing into them would count the same fabric twice. (In the
     real host doc.pageItems also lists nested items; counting a child
     again only inflates the sum, which can never refuse a good sheet —
     it can only pass one, and a label-only sheet has no containers.) */
  var ink = 0;
  try {
    var items = doc.pageItems, n = items ? items.length : 0;
    for (var i = 0; i < n; i++) {
      var it = null;
      try { it = items[i]; } catch (eI) { continue; }
      if (!it) continue;
      try {
        var gb = it.geometricBounds;
        if (gb && gb.length >= 4) {
          var w = gb[2] - gb[0], h = gb[1] - gb[3];
          if (w > 0 && h > 0) ink += w * h;
        }
      } catch (eGB) {}
    }
  } catch (eD2) {}
  if (!cb) return { ok: false, unreadable: false, contentW: 0, contentH: 0, ink: 0, artW: artW, artH: artH, ratio: 0 };
  var contentW = cb[2] - cb[0], contentH = cb[1] - cb[3];
  var ratio = (artW > 0 && artH > 0) ? ink / (artW * artH) : 0;
  return { ok: ratio >= M1_SHEET_CONTENT_MIN_RATIO, unreadable: false, contentW: contentW, contentH: contentH, ink: ink, artW: artW, artH: artH, ratio: ratio };
  } finally {
    try { if (__prevActive47) m1ActivateDoc(__prevActive47); } catch (eR47) {}
  }
}
/* v3.10.116 (sequential Draw+Save, Md. 2026-12-02): whether this run's
   sheets must stay open after Draw, so Manual Review can hand-fix them.
   The panel shows Manual Review after Draw when any player who ran
   carries a real comment — a comment that is not empty and not a
   BULKQTY marker (commentedPlayers, panel). The host cannot see the
   panel's disabled or filtered-out rows, so it holds open whenever ANY
   roster player carries such a comment: holding open when in doubt only
   loses the sequential benefit, while going sequential when review will
   show strands the operator with closed sheets. A run with no real
   comment draws one sheet at a time: each fresh document is exported
   and closed before the next is built, so Illustrator never holds the
   whole order open at once. */
function m1RunNeedsOpenSheets(data) {
  var roster = (data && data.roster) || [];
  for (var i = 0; i < roster.length; i++) {
    var cm = roster[i] && roster[i].comment;
    if (typeof cm === "string") {
      var t = cm.replace(/^\s+|\s+$/g, "");
      if (t.length && !/^BULKQTY:\d+$/.test(t)) return true;
    }
  }
  return false;
}
/* v3.10.116 (sequential Draw+Save): the run-level export preparation,
   shared by the staged Export entry (m1ExportOneSheet) and the
   sequential Draw loop (m1DrawOneSheet). It logs the run, sets the AI /
   outline save options, creates the order folder, dedups the formats,
   computes the per-sheet raster caps and — up front, for ALL sheets,
   per format — the shared-suffix file names, bumps the PDF prefix once
   and floors pdfBefore to the second. Computing the names up front is
   what makes the sequential Draw write exactly the names the staged
   Export would have written (m1SharedSuffixFileNames depends only on
   the files already on disk, and nothing writes to the folder between
   setup and the per-sheet exports). A name-computation or prefix-bump
   failure is recorded per format (fmtSetupFailed) instead of throwing:
   the per-sheet export skips that format, every sheet stays open for
   it, and Finish reports it with the same message the old per-format
   catches produced. withDocsCheck runs the G1 open-documents check —
   the staged entry needs it, the sequential Draw must not run it (no
   fresh document exists yet when setup runs). */
function m1ExportOneSheetSetup(run, withDocsCheck) {
  var doc = run.doc, data = run.data, sheets = run.packed.sheets;
  var PT = 72, dpi = data.dpi || 300;
  var ctx = { doc: doc, data: data, sheets: sheets, dpi: dpi, PT: PT,
    exported: [], failed: [], exportedFiles: [],
    noFormats: false, noFormatsMsg: "",
    formats: [], outDir: null, base: "", totalPlayers: 0, folderBase: "",
    sheetPxW: [], sheetPxH: [], sheetRasterTooBig: [], sheetRasterSafeDpi: [],
    sheetOk: [], sheetRefused: [], refusedCount: 0, sheetClosed: [],
    fmtIdx: {}, fmtOk: {}, fmtErr: {}, fmtBroken: {}, fmtFiles: {}, fmtEntered: {},
    fmtSetupFailed: {}, fmtSetupMarksFailed: {},
    pdfPrefix: null, pdfHadEarlier: false, pdfBefore: null, pdfOpts: null };
  m1Log("Export", "Export enter (one-sheet-at-a-time): " + sheets.length + " sheet(s), formats " + m1FormatsText(data) + ", DPI " + dpi + ".");
  /* v3.9.60: EPS saves embed linked files and all fonts, so the exported
     EPS is self-contained. One line per run, not per sheet. (The legacy
     path logs the same line in m1ExportInternal.) */
  if ((data.formats || []).indexOf("EPS") !== -1) m1Log("Export", "EPS saves embed linked files and all fonts (self-contained EPS).");
  /* v3.10.0: the AI save options for this run (panel Format-card
     checkboxes, both ON unless the panel turned one off) — same set +
     log line as the legacy path above. */
  m1AiSaveOptsSet(data);
  if ((data.formats || []).indexOf("AI") !== -1) m1Log("Export", m1AiSaveLogLine());
  /* v3.10.4: the outlines-at-save option for this run — same set +
     log line as the legacy path above. */
  m1OutlineOptsSet(data);
  if ((data.formats || []).indexOf("EPS") !== -1 || (data.formats || []).indexOf("AI") !== -1) m1Log("Export", m1OutlineLogLine());
  /* v3.9.25: G1 only — the fresh documents must all still be open
     (a closed one is "not drawn yet", the same message the legacy guard
     throws, so the panel needs no new case). The old G2 name+rect
     re-verification is gone: it threw "sheets changed" on untouched
     fresh docs live, and saveAs saves each document as it stands. */
  if (withDocsCheck) m1OneSheetDocsCurrent(run);
  var base = m1Clean(data.folder || "TEAM");
  var totalPlayers = (data.m1Split && data.m1Split.orderPlayers) || run.renderedPlayers;
  /* v3.10.142 (client > team save folders): the nested picked / client
     / team path from m1ResolveOutDir — same rule as the legacy export. */
  var outDir = m1ResolveOutDir(data, totalPlayers, run);
  m1EnsureOutDir(outDir);
  ctx.base = base; ctx.totalPlayers = totalPlayers; ctx.folderBase = outDir.fsName.slice(outDir.fsName.lastIndexOf("/") + 1); ctx.outDir = outDir;
  var formats = (data.formats || []).map(function (f) { return String(f).toUpperCase(); });
  var dedupedFormats = [];
  for (var df = 0; df < formats.length; df++) if (dedupedFormats.indexOf(formats[df]) < 0) dedupedFormats.push(formats[df]);
  formats = dedupedFormats;
  ctx.formats = formats;
  if (!formats.length) {
    ctx.noFormats = true;
    ctx.noFormatsMsg = "No export formats selected — tick at least one format (EPS, AI, PDF, PNG, JPG or TIFF) and press START again.";
    return ctx;
  }
  /* v3.10.36 (H7-Bug2, section audit): the raster size is PER SHEET, not
     the run's MAX sheet — the old code took the biggest sheet, so one
     long sheet vetoed the format for every other sheet. A normal
     7-player Classic at the 220-in default packs to one 59x175.9-in
     sheet = 17,700x52,770 px at the default 300 DPI, and the whole TIFF
     format was refused. A sheet is refused only for itself; the rest
     still export. The 32,000 px/side and 1,000 MP caps are Illustrator's
     real limits and stay. */
  for (var ci = 0; ci < sheets.length; ci++) {
    var sInW = sheets[ci].w / PT;
    /* One-sheet sheets were never placed on the canvas, so top/bottom are
       unset — the sheet height is the packed height, not a placed span. */
    var sInH = sheets[ci].h / PT;
    var pW = Math.ceil(sInW * dpi), pH = Math.ceil(sInH * dpi);
    ctx.sheetPxW.push(pW); ctx.sheetPxH.push(pH);
    ctx.sheetRasterTooBig.push(pW > 32000 || pH > 32000 || pW * pH > 1000000000);
    ctx.sheetRasterSafeDpi.push(Math.max(72, Math.min(Math.floor(32000 / Math.max(sInW, sInH)), Math.floor(Math.sqrt(1000000000 / (sInW * sInH))))));
    ctx.sheetOk.push(true);
    ctx.sheetRefused.push(false);
    ctx.sheetClosed.push(false);
  }
  /* File names are computed up front for ALL sheets, per format — the
     same shared-suffix rule as the legacy export, so a re-run suffixes
     every file of the run together. */
  function sheetStem(si) {
    /* v3.9.18: the original's sheet names; the chunk offset continues
       the numbering across split chunks (the v3.9.16 code restarted at
       01 per chunk — a chunk 2 sheet would have overwritten chunk 1's
       file of the same number, saved only by the _2 suffix). */
    return m1SheetStem(run, sheets, si, base, (data.m1Split && data.m1Split.sheetOffset) || 0);
  }
  function sheetLabel(si) {
    var sh = sheets[si];
    if (sh.remainder) return m1RemainderStem(sheets, si);
    return sh.accessories ? ("ACCESSORIES_" + sh.accIndex) : ("M1 Sheet " + m1PlayerSheetNumber(sheets, si));
  }
  /* v3.9.30: the per-format "exported" label counts only the sheets
     that format actually wrote — a refused sheet is neither counted
     nor named. With no refusal this is byte-identical to the old
     raster label (player count + remainder names + accessories names);
     the vector label keeps its old shape (player count + accessories
     names, no remainder names) but lists the accessories sheets
     actually exported instead of hardcoding ACCESSORIES_1. */
  function exportedLabel(fmt, exportedIdx, withRemainder) {
    var pc = 0, remNames = [], accNames = [];
    for (var el = 0; el < exportedIdx.length; el++) {
      var sh = sheets[exportedIdx[el]];
      if (sh.remainder) remNames.push(m1RemainderStem(sheets, exportedIdx[el]));
      else if (sh.accessories) accNames.push("ACCESSORIES_" + sh.accIndex);
      else pc++;
    }
    return fmt + " x" + pc + (withRemainder && remNames.length ? " + " + remNames.join(", ") : "") + (accNames.length ? " + " + accNames.join(", ") : "");
  }
  ctx.sheetStem = sheetStem; ctx.sheetLabel = sheetLabel; ctx.exportedLabel = exportedLabel;
  /* The PDF prefix is bumped once for the run, before any sheet writes
     (the same rule as the legacy export — one prefix per run). The PDF
     options are built once here too, so a failure to build them is a
     run-level PDF failure, not a per-sheet one. */
  for (var nf = 0; nf < formats.length; nf++) {
    var f = formats[nf];
    ctx.fmtIdx[f] = []; ctx.fmtOk[f] = true; ctx.fmtErr[f] = ""; ctx.fmtBroken[f] = false; ctx.fmtFiles[f] = []; ctx.fmtEntered[f] = false;
    if (f === "PNG" || f === "JPG" || f === "TIFF" || f === "EPS" || f === "AI") {
      try {
        var stems = [];
        for (var ns = 0; ns < sheets.length; ns++) stems.push(sheetStem(ns));
        ctx["names_" + f] = m1SharedSuffixFileNames(outDir, stems, f.toLowerCase());
      } catch (eNm) {
        /* v3.10.104 (DC-P2-7, deep check): the old per-format catches
           reported a name failure as "FORMAT (message)" and marked every
           sheet failed — the raster branch through its outer catch, the
           vector branch through its own catch (which adds the "still
           open" tail for a non-"Too many files" error). The same entry
           is built here and reported by Finish; the per-sheet export
           skips the format. */
        if (f === "EPS" || f === "AI") {
          if (/^Too many files named/.test(eNm.message || "")) ctx.fmtSetupFailed[f] = f + " (" + eNm.message + ")";
          else ctx.fmtSetupFailed[f] = f + " (" + eNm.message + " — the sheet documents are still open; export them from Illustrator)";
        } else ctx.fmtSetupFailed[f] = f + " (" + eNm.message + ")";
        ctx.fmtSetupMarksFailed[f] = true;
        for (var nsk = 0; nsk < sheets.length; nsk++) ctx.sheetOk[nsk] = false;
      }
    } else if (f === "PDF") {
      try {
        var pdfOpts = new ExportForScreensPDFOptions();
        try { pdfOpts.pdfPreset = "[Press Quality]"; } catch (ePreset) {}
        ctx.pdfOpts = pdfOpts;
        var pdfPrefix = base + "-";
        var pdfTry = 1;
        while (pdfTry <= 100) {
          var pdfExisting = [];
          try { pdfExisting = m1PdfListFiles(outDir, pdfPrefix + "*.pdf"); } catch (ePdfPre) {}
          if (!pdfExisting || !pdfExisting.length) break;
          ctx.pdfHadEarlier = true;
          pdfTry++;
          pdfPrefix = base.replace(/_+$/, "") + "_" + pdfTry + "-";
        }
        if (pdfTry > 100) throw new Error("Too many files named " + base + "-*.pdf in " + outDir.fsName + " — move or rename the old files and run again.");
        ctx.pdfPrefix = pdfPrefix;
      } catch (ePdfSetup) {
        ctx.fmtSetupFailed[f] = f + " (" + ePdfSetup.message + ")";
        ctx.fmtSetupMarksFailed[f] = true;
        for (var psk = 0; psk < sheets.length; psk++) ctx.sheetOk[psk] = false;
      }
      /* pdfBefore is floored to the second, so a fast export finishing
         inside the same second as the run started still counts its
         files as fresh. */
      var pdfBefore = new Date();
      ctx.pdfBefore = new Date(Math.floor(pdfBefore.getTime() / 1000) * 1000);
    } else {
      /* Unknown format: the old per-format else-branch reported it in
         `failed` and never touched sheetOk. */
      ctx.fmtSetupFailed[f] = f + " (unknown export format — use EPS, AI, PDF, PNG, JPG or TIFF)";
      ctx.fmtSetupMarksFailed[f] = false;
    }
  }
  return ctx;
}
/* v3.10.116 (sequential Draw+Save): export ONE sheet — its content
   check, then every selected format for that sheet only — and close its
   document when every format that should have written it did. A refused
   sheet is named once in `failed` and left open; a format that throws
   for this sheet is recorded once (fmtErr) and marked broken (fmtBroken)
   so later sheets are skipped for it and left open too — the same
   break-and-mark rule the old per-format loops applied (v3.10.37), only
   the later sheets are reached in their own turn instead of being marked
   in advance. A raster size refusal never marks the sheet failed
   (v3.10.9). PDF never breaks: a failed sheet is left open and the next
   sheet is still attempted, as before. Returns true when the sheet's
   document was closed, false when it stays open (refused, failed, or no
   formats at all). */
function m1ExportOneSheetSheet(run, ctx, i) {
  var sheets = ctx.sheets, dpi = ctx.dpi;
  if (ctx.noFormats) { ctx.sheetClosed[i] = false; return false; }
  /* v3.9.30: per-sheet content check (m1SheetContentCheck) — once per
     sheet, before any format touches it. The content-vs-artboard
     bounds are logged for EVERY sheet (exported or refused), so the
     RunLog proves the check on the next live run. A refused sheet is
     skipped by every format below, stays open, and is named once in
     `failed` with its bounds — it never reaches a file. */
  var doc = null;
  try { doc = run.oneSheetDocs[i].doc; } catch (eD) { doc = null; }
  if (!doc) { m1Log("Export", "WARNING: sheet " + (i + 1) + "/" + sheets.length + " (" + ctx.sheetLabel(i) + ") has no sheet document to check — exporting it unchecked."); }
  else {
    var ckCheck = null;
    try { ckCheck = m1SheetContentCheck(doc); } catch (eCk) { ckCheck = null; }
    if (!ckCheck) { m1Log("Export", "WARNING: sheet " + (i + 1) + "/" + sheets.length + " (" + ctx.sheetLabel(i) + ") content check failed to run — exporting it unchecked."); }
    else if (ckCheck.unreadable) { m1Log("Export", "WARNING: sheet " + (i + 1) + "/" + sheets.length + " (" + ctx.sheetLabel(i) + ") artboard could not be read — exporting it unchecked."); }
    else {
      var ckPct = Math.round(ckCheck.ratio * 1000) / 10;
      m1Log("Export", "Sheet " + (i + 1) + "/" + sheets.length + " (" + ctx.sheetLabel(i) + "): content bounds " + Math.round(ckCheck.contentW) + " x " + Math.round(ckCheck.contentH) + " pt vs artboard " + Math.round(ckCheck.artW) + " x " + Math.round(ckCheck.artH) + " pt (" + ckPct + "% ink).");
      if (!ckCheck.ok) {
        ctx.sheetRefused[i] = true;
        ctx.refusedCount++;
        ctx.sheetOk[i] = false;
        var ckRefusal = "Sheet " + ctx.sheetLabel(i) + " refused — content covers only " + ckPct + "% of the " + Math.round(ckCheck.artW) + " x " + Math.round(ckCheck.artH) + " pt artboard (ink " + Math.round(ckCheck.ink) + " sq pt in a " + Math.round(ckCheck.contentW) + " x " + Math.round(ckCheck.contentH) + " pt bounds box), so the sheet would export effectively empty (labels only, no fabric); check the sheet before printing";
        m1Log("Export", ckRefusal + ".");
        ctx.failed.push(ckRefusal);
      }
    }
  }
  if (!ctx.sheetRefused[i]) {
    for (var f = 0; f < ctx.formats.length; f++) {
      var fmt = ctx.formats[f];
      /* A format whose names or PDF prefix failed at setup is skipped
         for every sheet (its sheetOk was already marked at setup, except
         an unknown format, which never touches sheetOk). */
      if (ctx.fmtSetupFailed[fmt]) {
        if (ctx.fmtSetupMarksFailed[fmt]) ctx.sheetOk[i] = false;
        continue;
      }
      /* A format that threw for an earlier sheet is skipped for this
         one — the v3.10.37 (H7-Bug1) break, applied per sheet instead
         of in advance. */
      if (ctx.fmtBroken[fmt]) { ctx.sheetOk[i] = false; continue; }
      if (fmt === "PNG" || fmt === "JPG" || fmt === "TIFF") {
        /* v3.10.36 (H7-Bug2): a sheet too large for the DPI is refused
           for this format only — the rest still export. v3.10.9 (H-B2):
           the refusal is recorded per sheet and never marks any sheet
           failed (no sheetOk loop) — the sheet still exports in its
           other formats and closes with them. */
        if (ctx.sheetRasterTooBig[i]) {
          ctx.failed.push(fmt + " (at " + dpi + " DPI this sheet would be " + ctx.sheetPxW[i] + "x" + ctx.sheetPxH[i] + " px — too large for Illustrator to export; lower the DPI to 72, or at most " + ctx.sheetRasterSafeDpi[i] + " DPI, or use EPS/PDF instead) — " + ctx.sheetLabel(i));
          continue;
        }
        if (!ctx.fmtEntered[fmt]) { ctx.fmtEntered[fmt] = true; m1Log("Export", "Exporting " + fmt + " (" + sheets.length + " sheet(s) at " + dpi + " DPI)…"); }
        try {
          var freshR = run.oneSheetDocs[i].doc;
          var file = ctx["names_" + fmt][i];
          if (fmt === "PNG") {
            var pngOpts = new ExportOptionsPNG24();
            pngOpts.antiAliasing = true; pngOpts.transparency = false; pngOpts.artBoardClipping = true;
            pngOpts.horizontalScale = dpi / ctx.PT * 100; pngOpts.verticalScale = dpi / ctx.PT * 100;
            freshR.artboards.setActiveArtboardIndex(0);
            freshR.exportFile(file, ExportType.PNG24, pngOpts);
          } else if (fmt === "JPG") {
            var jpgOpts = new ExportOptionsJPEG();
            jpgOpts.qualitySetting = 90;
            jpgOpts.horizontalScale = dpi / ctx.PT * 100; jpgOpts.verticalScale = dpi / ctx.PT * 100;
            freshR.artboards.setActiveArtboardIndex(0);
            freshR.exportFile(file, ExportType.JPEG, jpgOpts);
          } else {
            var tifOpts = new ExportOptionsTIFF();
            tifOpts.resolution = dpi;
            try { tifOpts.artboardClipping = true; } catch (eClip) {}
            freshR.artboards.setActiveArtboardIndex(0);
            freshR.exportFile(file, ExportType.TIFF, tifOpts);
          }
          ctx.fmtFiles[fmt].push(file.fsName);
          ctx.fmtIdx[fmt].push(i);
          m1Log("Export", "Sheet " + (i + 1) + "/" + sheets.length + ": " + fmt + " exported (" + ctx.sheetLabel(i) + ").", { sheet: i + 1, totalSheets: sheets.length });
        } catch (eSheet) {
          ctx.fmtOk[fmt] = false; ctx.fmtErr[fmt] = eSheet.message; ctx.fmtBroken[fmt] = true; ctx.sheetOk[i] = false;
        }
      } else if (fmt === "PDF") {
        if (!ctx.fmtEntered[fmt]) { ctx.fmtEntered[fmt] = true; m1Log("Export", "Exporting PDF (one file per sheet)…"); }
        try {
          var freshP = run.oneSheetDocs[i].doc;
          var itemToExport = new ExportForScreensItemToExport();
          itemToExport.artboards = "1";
          itemToExport.document = false;
          freshP.exportForScreens(ctx.outDir, ExportForScreensType.SE_PDF, ctx.pdfOpts, itemToExport, ctx.pdfPrefix);
          m1Log("Export", "Sheet " + (i + 1) + "/" + sheets.length + ": PDF exported (" + ctx.sheetLabel(i) + ").", { sheet: i + 1, totalSheets: sheets.length });
        } catch (ePdfSheet) { ctx.sheetOk[i] = false; }
      } else if (fmt === "EPS" || fmt === "AI") {
        /* The deliberate difference: one file per sheet, saved straight
           from the fresh document (no trim copy — the document IS the
           sheet). The shared-suffix rule still covers the whole run, so
           a re-run suffixes every sheet file together. */
        try {
          var freshV = run.oneSheetDocs[i].doc;
          var vecFile = ctx["names_" + fmt][i];
          m1Log("Export", "Saving " + fmt + " → " + vecFile.fsName + "…");
          /* v3.10.4: outline this sheet's text before saving — the
             fresh document IS the export copy, never the master. */
          if (M1_OUTLINE_TEXT_ON_SAVE) m1OutlineTextFrames(freshV);
          if (fmt === "EPS") freshV.saveAs(vecFile, m1EpsSaveOptions());
          else freshV.saveAs(vecFile, m1AiSaveOptions());
          m1Log("Export", "Saved " + fmt + " → " + vecFile.fsName + ".");
          ctx.fmtFiles[fmt].push(vecFile.fsName);
          ctx.fmtIdx[fmt].push(i);
          m1Log("Export", "Sheet " + (i + 1) + "/" + sheets.length + ": " + fmt + " exported (" + ctx.sheetLabel(i) + ").", { sheet: i + 1, totalSheets: sheets.length });
        } catch (eVecSheet) {
          ctx.fmtOk[fmt] = false; ctx.fmtErr[fmt] = eVecSheet.message; ctx.fmtBroken[fmt] = true; ctx.sheetOk[i] = false;
        }
      }
    }
  }
  /* Close this sheet's document when its formats all succeeded — one
     sheet at a time, as it was exported. A sheet that failed any format
     stays open, so the operator can still save it from Illustrator. */
  if (!ctx.sheetOk[i]) {
    /* v3.9.30: a refused sheet stays open with its own reason — it
       was not a format failure, it was refused for having almost no
       content, so the operator must check the sheet, not re-export
       it blindly. */
    if (ctx.sheetRefused[i]) m1Log("Export", "Sheet " + (i + 1) + "/" + sheets.length + " left open — refused at Export (content ink tiny vs the artboard, see the refusal above); check the sheet in Illustrator before exporting it by hand.");
    else m1Log("Export", "Sheet " + (i + 1) + "/" + sheets.length + " left open — a format failed for it, export it from Illustrator.");
    ctx.sheetClosed[i] = false;
    return false;
  }
  try {
    var freshC = run.oneSheetDocs[i].doc;
    freshC.close(SaveOptions.DONOTSAVECHANGES);
    m1Log("Export", "Sheet " + (i + 1) + "/" + sheets.length + " exported and closed (" + ctx.sheetLabel(i) + ").", { sheet: i + 1, totalSheets: sheets.length });
    ctx.sheetClosed[i] = true;
    return true;
  } catch (eClose) {
    m1Log("Export", "WARNING: could not close the sheet " + (i + 1) + " document: " + eClose.message);
    ctx.sheetClosed[i] = false;
    return false;
  }
}
/* v3.10.116 (sequential Draw+Save): the run-level export finish — the
   per-format exported/failed labels from the accumulated per-sheet
   results, the PDF freshness/count check over the files actually on
   disk, the run reports, and the result. The per-sheet exports already
   closed the sheets that succeeded; nothing here closes anything. */
function m1ExportOneSheetFinish(run, ctx) {
  var sheets = ctx.sheets;
  var exported = ctx.exported, failed = ctx.failed, exportedFiles = ctx.exportedFiles;
  for (var f = 0; f < ctx.formats.length; f++) {
    var fmt = ctx.formats[f];
    if (ctx.fmtSetupFailed[fmt]) { failed.push(ctx.fmtSetupFailed[fmt]); continue; }
    if (fmt === "PNG" || fmt === "JPG" || fmt === "TIFF") {
      /* v3.10.36 (H7-Bug2): no "TIFF x0" label when every sheet was
         refused for size — the refusals are already named in `failed`.
         (The same guard covers the all-content-refused case.) */
      /* v3.10.120 (re-pass P3-5, deep check): a format that failed
         mid-run still has the sheets it wrote before failing on disk —
         list them. The old gate pushed fmtFiles only while the format
         was still OK, so the files list came back empty while the
         message said the files were on disk. */
      for (var rc = 0; rc < ctx.fmtFiles[fmt].length; rc++) exportedFiles.push(ctx.fmtFiles[fmt][rc]);
      if (ctx.fmtOk[fmt] && ctx.fmtIdx[fmt].length) {
        /* v3.9.19 (Category D): the remainder files are named, not
           counted as player sheets — "PNG x2 + SLEEVE_HALF_1COPY, …",
           never "PNG x8". v3.9.30: the label counts only the sheets
           this format actually wrote. */
        var rLabel = ctx.exportedLabel(fmt, ctx.fmtIdx[fmt], true);
        exported.push(rLabel); m1Log("Export", "Exported " + rLabel + ".");
      } else if (!ctx.fmtOk[fmt]) failed.push(fmt + " (exported " + ctx.fmtFiles[fmt].length + " of " + sheets.length + " sheets before failing: " + ctx.fmtErr[fmt] + " — those files are on disk, the rest are not)");
    } else if (fmt === "PDF") {
      /* The freshness/count check reads the files actually on disk —
         the same listing the old code ran after its PDF loop, so a
         sequential Draw's earlier sheets count exactly like a staged
         Export's. */
      var pdfFresh = [], pdfFound = 0;
      try {
        var pdfFiles = m1PdfListFiles(ctx.outDir, ctx.pdfPrefix + "*.pdf");
        pdfFound = pdfFiles.length;
        for (var pf = 0; pf < pdfFiles.length; pf++) {
          var pdfF = pdfFiles[pf];
          if (pdfF.modified && typeof pdfF.modified.getTime === "function" && pdfF.modified.getTime() >= ctx.pdfBefore.getTime()) pdfFresh.push(pdfF.fsName);
        }
      } catch (eList) {}
      /* v3.9.30: the expected PDF count excludes refused sheets — a
         refused sheet writes no PDF, so it must not fail the count. */
      var pdfExpected = sheets.length - ctx.refusedCount;
      if (pdfFresh.length > 0 && pdfFresh.length >= pdfExpected) {
        for (var pf2 = 0; pf2 < pdfFresh.length; pf2++) exportedFiles.push(pdfFresh[pf2]);
        exported.push("PDF"); m1Log("Export", "Exported PDF.");
      } else if (pdfFresh.length > 0) {
        /* v3.10.122 (re-pass2 P3-2): same as the raster/EPS/AI branches - a PDF that failed mid-run still has the sheets it wrote before failing on disk; list them, so files[] matches the message that says the files are on disk. */
        for (var pf3 = 0; pf3 < pdfFresh.length; pf3++) exportedFiles.push(pdfFresh[pf3]);
        failed.push("PDF (exported only " + pdfFresh.length + " of " + pdfExpected + " sheets — those files are on disk, the rest are not; check the folder)");
      }
      else if (pdfFound > 0 || ctx.pdfHadEarlier) failed.push("PDF (export reported success but no new PDF files were written in this run — only files from an earlier run were found in the output folder; check the folder)");
      else failed.push("PDF (export reported success but no " + ctx.pdfPrefix + "*.pdf files were found in the output folder — check the folder)");
    } else if (fmt === "EPS" || fmt === "AI") {
      /* v3.10.120 (re-pass P3-5, deep check): same as the raster branch
         above — list the sheets this format wrote before failing. */
      for (var vc = 0; vc < ctx.fmtFiles[fmt].length; vc++) exportedFiles.push(ctx.fmtFiles[fmt][vc]);
      if (ctx.fmtOk[fmt]) {
        /* v3.9.30: the label counts only the sheets this format
           actually wrote (and names the accessories sheets actually
           exported, instead of hardcoding ACCESSORIES_1). */
        var vLabel = ctx.exportedLabel(fmt, ctx.fmtIdx[fmt], false);
        exported.push(vLabel);
        m1Log("Export", "Exported " + vLabel + ".");
      } else failed.push(fmt + " (exported " + ctx.fmtFiles[fmt].length + " of " + sheets.length + " sheets before failing: " + ctx.fmtErr[fmt] + " — those files are on disk, the rest are not)");
    }
  }
  try { app.activeDocument = ctx.doc; } catch (eAct3) {}
  var reports = run.m1SplitNoReports ? [] : m1WriteRunReports(ctx.outDir, run, { exported: exported, failed: failed, files: exportedFiles });
  m1Log("Export", "Export done (one-sheet-at-a-time): exported [" + exported.join(", ") + "]" + (failed.length ? "; NOT exported: " + failed.join("; ") : "") + ".");
  return { exported: exported, failed: failed, files: exportedFiles, reports: reports, outDir: ctx.outDir.fsName };
}
function m1ExportOneSheet(run) {
  /* v3.10.116 (sequential Draw+Save): the staged Export entry. When
     Draw already exported the sheets one at a time, the result is
     stashed on the run and this call returns it — the documents are
     closed, so the G1 open-documents check below would wrongly refuse.
     Otherwise this is the old path: setup, one sheet at a time,
     finish. */
  if (run.oneSheetExported && run.oneSheetExportResult) return run.oneSheetExportResult;
  var ctx = m1ExportOneSheetSetup(run, true);
  if (ctx.noFormats) return { exported: [], failed: [ctx.noFormatsMsg], files: [] };
  for (var i = 0; i < ctx.sheets.length; i++) m1ExportOneSheetSheet(run, ctx, i);
  return m1ExportOneSheetFinish(run, ctx);
}
// ===== END SECTION: One-sheet-at-a-time export =====
// ===== SECTION: Public entry points =====
// ---- public entry points (called from the panel) --------------------------
function M1JerseyDryRun(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var data = m1ParseRunJson(jsonStr);
    /* v3.10.103 (DC-P1-5, deep check): assigning the engine onto a null
       payload threw a TypeError, before any validation ran. Refuse it
       here, with the same plain words the input validation uses. */
    if (data == null) throw new Error("No run data — there is no roster to pack.");
    data.engine = m1NormalizeEngine(data);
    var pieces = m1BuildPieces(data);
    var PT = 72, rollIn = m1FabricWidthIn(data), rollW = rollIn * PT, sheetH = m1SheetLengthIn(data) * PT;
    // Reuse-my-artboard (the old CANVAS checkbox): pack the first sheet
    // against the real artboard size and do not count that sheet as roll
    // fabric — otherwise the estimate is higher than the real run (M1).
    var firstSheet = null;
    if (data.canvas && app.documents.length) {
      try {
        var ab0 = app.activeDocument.artboards[0].artboardRect;
        /* v3.10.69 (H6-E1, section audit): cap the first sheet height at 220 in, the sheet-length limit m1SheetLengthIn enforces (10–220) — the width is already capped at the roll, the height was not, so a 227-in artboard made a 227-in sheet. The cap is the hard 220-in maximum, NOT the run's sheet-length setting: a reuse artboard shorter than 220 in keeps its own height (T703/T597 pin that contract). */
        firstSheet = { w: Math.min(rollW, ab0[2] - ab0[0]), h: Math.min(220 * 72, ab0[1] - ab0[3]) };
      } catch (eAb) {}
    }
    var packed = m1PackPieces(pieces, data, rollW, sheetH, firstSheet);
    if (packed.error) return m1Result(false, packed.error);
    var fabricPt = packed.fabricInPt;
    if (packed.sheets.length && packed.sheets[0].canvas) fabricPt -= packed.sheets[0].usedH;
    var waste = m1WastePct(packed);
    return '{"ok":true,"sheets":' + packed.sheets.length + ',"panels":' + packed.totalPanels +
      ',"fabricYd":' + (fabricPt / PT / 36).toFixed(2) +
      ',"rows":' + m1CountRows(packed.placements) +
      ',"wastePct":' + waste +
      ',"renderedPlayers":' + m1RenderedPlayers(pieces) +
      ',"misses":' + m1MissesJson(M1_LAST_SKIPS) +
      ',"warnings":' + m1WarningsJson() +
      ',"ignoredFilters":' + m1IgnoredFiltersJson() +
      ',"usePct":' + (100 - waste) + '}';
  } catch (err) { return m1Result(false, "Dry run error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// Mode suggestion (v3.6): a TRUE simulation — dry-run every engine on the
// current roster and compare them. Pure packing: no document is touched,
// no artboard or layer is created, and the numbers come from the roster
// itself, never from a hardcoded table. Suggested = the least fabric;
// ties break towards the most aggressive engine (Max Fill, then Canvas,
// then Nesting, then Classic). v3.9.20 (Category D): the recommendation
// is list-dependent — with Kids Nesting on, the suggested engine is
// Nesting, labelled "DEFAULT NESTING" (the original's kids list), and
// the yard shown is the Nesting engine's real simulated yard.
function M1JerseySimulate(jsonStr) {
  /* v3.8 (H9/L19/L5): per-engine ratio errors, and continue past one
     engine's failure — the v3.7 code aborted the whole suggestion on
     the first engine's error, including errors from the OTHER engine's
     ratio table, exactly when the user most needed guidance. M1_LAST_SKIPS
     is saved and restored (the loop used to leave it as Max Fill's
     skips). "players" is the effective (rendered) count, not
     roster.length. */
  var savedSkips = M1_LAST_SKIPS, savedWarnings = M1_LAST_WARNINGS, savedIgnored = M1_LAST_IGNORED_FILTERS;
  try {
    var __csPrev = m1CoordsEnter();
    var data = m1ParseRunJson(jsonStr);
    m1ValidateRunInput(data); // v3.9.80: refuse an unknown engine outright (before the per-engine loop overwrites it with known engines) and garbage numerics before the first pack
    var PT = 72, rollIn = m1FabricWidthIn(data), rollW = rollIn * PT, sheetH = m1SheetLengthIn(data) * PT;
    var engines = ["classic", "nesting", "canvas", "maxfill"];
    var tieBreak = ["maxfill", "canvas", "nesting", "classic"];
    var results = [], failed = [], r, canvasReuseSimulated = false;
    var effPlayers = 0;
    for (var pi = 0; pi < (data.roster || []).length; pi++) if (!m1PlayerSkip(data.roster[pi], pi, data)) effPlayers++;
    for (var e = 0; e < engines.length; e++) {
      var d2 = {};
      for (var k in data) d2[k] = data[k];
      d2.engine = engines[e]; d2.formats = []; d2.max = false;
      /* v3.8.5 (H-L10): Simulate honours "Reuse my artboard" — v3.8.4
         forced canvas:false for every engine, so the suggestion's
         fabric numbers differed from a real run with reuse ticked.
         v3.10.35 (H8-B1, section audit): the v3.8.5 fix only applied
         it to the Canvas engine, so Classic/Nesting/Max Fill still
         simulated WITHOUT reuse while DryRun and the real Pack reuse
         the artboard for every engine — wrong yards and the wrong
         suggestion (15-player sample, reuse ticked, 63x100 artboard:
         Simulate Classic 11.10 vs DryRun 8.57; the suggestion said
         Canvas when the true cheapest was Classic). Reuse is now
         applied to every engine, mirroring DryRun. The artboard size
         comes from the live document when one is open; otherwise the
         run is labelled as simulated without reuse
         (canvasReuseSimulated:false). */
      d2.canvas = !!data.canvas;
      var simFirstSheet = null;
      if (d2.canvas && app.documents.length) {
        try {
          var abSim = app.activeDocument.artboards[0].artboardRect;
          /* v3.10.69 (H6-E1, section audit): cap the first sheet height at 220 in, the sheet-length limit m1SheetLengthIn enforces (10–220) — the width is already capped at the roll, the height was not, so a 227-in artboard made a 227-in sheet. The cap is the hard 220-in maximum, NOT the run's sheet-length setting: a reuse artboard shorter than 220 in keeps its own height (T703/T597 pin that contract). */
          simFirstSheet = { w: Math.min(rollW, abSim[2] - abSim[0]), h: Math.min(220 * 72, abSim[1] - abSim[3]) };
          canvasReuseSimulated = true;
        } catch (eAbS) {}
      }
      /* Per-engine ratio errors: Classic uses the Size table, the other
         three use the AO table. Fall back to the payload's ratioErrors
         only when the per-table arrays were not sent (old panel). */
      if (data.ratioErrorsLeft || data.ratioErrorsRight) d2.ratioErrors = (engines[e] === "classic") ? (data.ratioErrorsLeft || []) : (data.ratioErrorsRight || []);
      try {
        var pieces = m1BuildPieces(d2);
        var packed = m1PackPieces(pieces, d2, rollW, sheetH, simFirstSheet);
        if (packed.error) throw new Error(packed.error);
        var waste = m1WastePct(packed);
        /* v3.9.52 (Simulate Canvas reuse, v3.8.5 gap): the Canvas row
           forgot what DryRun and the real Pack do — the reused artboard
           sheet consumes no roll, so its used height is not counted
           (3-player mixed design roster, reuse ticked: DryRun 1.94 yd,
           real Pack 1.94 yd, Simulate Canvas row 2.81 yd). v3.10.35
           (H8-B1): every engine now packs a canvas first sheet when
           reuse is ticked (see the d2.canvas line above), so this
           subtraction applies to every row, not just Canvas. */
        var fabricPt = packed.fabricInPt;
        if (packed.sheets.length && packed.sheets[0].canvas) fabricPt -= packed.sheets[0].usedH;
        /* v3.10.136 (fifth re-pass P3-8): Simulate rounded yards with
           Math.round while DryRun, Run and Pack all use .toFixed(2) —
           at an exact .xx5 boundary the two disagreed by 0.01 yd
           (3.525 yd read 3.53 by Simulate, 3.52 everywhere else).
           Simulate now uses the same .toFixed(2) rule, so the same
           fabric gives the same yards in both paths. */
        results.push({ engine: engines[e], yards: Number((fabricPt / PT / 36).toFixed(2)),
          sheets: packed.sheets.length, panels: packed.totalPanels,
          rows: m1CountRows(packed.placements), wastePct: waste,
          /* v3.9.61 (Layout preview, Feature 1): the sheet map for the
             panel — built from this same pack, no new packing math, so
             the yards above are untouched. Null when there is nothing
             to draw; over 120 placements the map is partial (sheet 1
             only — see m1PreviewJson, v3.9.87). */
          preview: m1PreviewJson(packed, pieces, d2.roster),
          /* v3.9.33 (Classic estimate, test 2): the Classic row carries
             the strip-fallback facts, so the panel's suggestion line can
             name the cause instead of showing a bare 15.3 yd. The other
             engines never fall back (their packed objects carry no such
             fields), so they report false / [] / null. Pricing is
             untouched — these fields only describe the pack. */
          stripFallback: !!packed.classicStripFallback,
          stripPartial: !!packed.stripPartial,
          stripFailReason: packed.stripFailReason || "",
          stripFailRows: packed.stripFailRows || [],
          stripMaxWIn: (packed.classicStripMaxWIn != null ? packed.classicStripMaxWIn : null) });
      } catch (eEng) {
        failed.push({ engine: engines[e], error: eEng.message });
      }
    }
    M1_LAST_SKIPS = savedSkips; M1_LAST_WARNINGS = savedWarnings; M1_LAST_IGNORED_FILTERS = savedIgnored;
    if (!results.length) {
      var why = failed.map(function (f) { return f.engine + ": " + f.error; }).join("; ");
      return m1Result(false, "Simulation error: every engine failed — " + why);
    }
    var minYd = results[0].yards;
    for (r = 1; r < results.length; r++) if (results[r].yards < minYd) minYd = results[r].yards;
    var suggested = "";
    for (var t = 0; t < tieBreak.length; t++) {
      for (r = 0; r < results.length; r++) {
        if (results[r].engine === tieBreak[t] && results[r].yards <= minYd + 0.005) { suggested = tieBreak[t]; break; }
      }
      if (suggested) break;
    }
    /* v3.9.20 (Category D): the recommendation is list-dependent. With
       Kids Nesting on, the original suggests its default engine,
       Nesting, labelled "DEFAULT NESTING" — Part 4 late: the 3-player
       kids list (Kids Nesting ticked, verified on the f_0047/f_0051
       frames — green filled box — while every adult list has it
       unticked) suggests "DEFAULT NESTING best (≈2.7 yd)"; every adult
       list suggests MAX FILL. The yard shown is the Nesting engine's
       real simulated yard for this list, not a hardcode; the other
       engines' yards are unchanged. Only applied when a Nesting row
       exists — if Nesting failed, the tie-break suggestion stands. */
    var suggestedLabel = "";
    if (data.kids) {
      for (r = 0; r < results.length; r++) if (results[r].engine === "nesting") { suggested = "nesting"; suggestedLabel = "DEFAULT NESTING"; break; }
    }
    /* v3.10.107 (DC-P2-22 S27, deep check): threshold K — the OG rule
       (K = max(0.4, U x 0.03) yd, U = the suggested engine's yards).
       When the second-best engine is within K of the suggestion, the
       modes are close and the suggestion carries the
       "(mode difference small)" note instead of presenting the lead as
       a fact. With only one engine, or no second engine, there is
       nothing to compare — no note. */
    var bestYd = null, secondYd = null, simK = 0.4, suggestedNote = "";
    for (r = 0; r < results.length; r++) if (results[r].engine === suggested) bestYd = results[r].yards;
    for (r = 0; r < results.length; r++) if (results[r].engine !== suggested && (secondYd === null || results[r].yards < secondYd)) secondYd = results[r].yards;
    if (bestYd !== null) simK = Math.max(0.4, bestYd * 0.03);
    /* v3.10.130 (fourth re-pass P3-3): the K test compared the SIGNED
       gap, so a forced suggestion that costs MORE than the cheapest
       engine went negative and the "(mode difference small)" note
       always fired (mixed kids: 1.26 yd over K 0.4). The absolute gap
       is what "the modes are close" means. Panel twin fixed too. */
    /* v3.10.138 (sixth re-pass P3-3): the yards are 2-decimal figures
       held as binary floats, so a decimal-exact-K gap (0.40) could
       subtract to 0.3999999999999999 and the note fired where the rule
       says it must not. Round the gap to integer hundredths before the
       strict-< test, so the comparison is the decimal rule; K keeps its
       exact value. */
    if (bestYd !== null && secondYd !== null && Math.round(Math.abs(secondYd - bestYd) * 100) / 100 < simK) suggestedNote = "(mode difference small)";
    var out = [];
    for (r = 0; r < results.length; r++) {
      var x = results[r];
      /* v3.9.33: the Classic engine object carries its strip-fallback
         facts (the other engines carry none — see the results.push
         above). stripFailRows is built by m1StripFailRowsJson, with the
         per-row box/built-in source, so the panel can say which Size
         Ratios rows priced the fallback in. */
      var xExtra = "";
      if (x.engine === "classic") {
        /* v3.10.123 (re-pass2 P3-6): the strip function builds the margin sentence in stripFailReason and returns it, but this JSON builder dropped it — the Simulate answer named no cause. It is emitted now, so the panel can name the margin. */
        xExtra = ',"stripFallback":' + (x.stripFallback ? "true" : "false") +
          ',"stripPartial":' + (x.stripPartial ? "true" : "false") +
          ',"stripFailReason":"' + m1JsonEscape(x.stripFailReason || "") + '"' +
          ',"stripFailRows":' + m1StripFailRowsJson(x.stripFailRows || [], data.ratiosLeft) +
          ',"stripMaxWIn":' + (x.stripMaxWIn != null ? x.stripMaxWIn : "null");
      }
      out.push('{"engine":"' + x.engine + '","yards":' + x.yards + ',"sheets":' + x.sheets + ',"panels":' + x.panels + ',"rows":' + x.rows + ',"wastePct":' + x.wastePct + ',"preview":' + (x.preview || "null") + xExtra + '}');
    }
    var failedJson = [];
    for (var fi = 0; fi < failed.length; fi++) failedJson.push('{"engine":"' + failed[fi].engine + '","error":"' + m1JsonEscape(failed[fi].error) + '"}');
    /* v3.8.5 (H-M12): Simulate reports ignored filters, like DryRun/
       Pack do — computed from the payload itself, so the per-engine
       loop's save/restore cannot hide them. */
    var ignoredList = m1UnknownFilters(data.runFilters), ignoredParts = [];
    for (var ig = 0; ig < ignoredList.length; ig++) ignoredParts.push('"' + m1JsonEscape(ignoredList[ig]) + '"');
    var ignoredJson = "[" + ignoredParts.join(",") + "]";
    return '{"ok":true,"suggested":"' + suggested + '","suggestedLabel":"' + suggestedLabel + '","suggestedNote":"' + suggestedNote + '","players":' + effPlayers + ',"rollWidthIn":' + rollIn + ',"canvasReuseSimulated":' + (canvasReuseSimulated ? 'true' : 'false') + ',"engines":[' + out.join(",") + '],"failed":[' + failedJson.join(",") + '],"ignoredFilters":' + ignoredJson + '}';
  } catch (err) {
    M1_LAST_SKIPS = savedSkips; M1_LAST_WARNINGS = savedWarnings; M1_LAST_IGNORED_FILTERS = savedIgnored;
    return m1Result(false, "Simulation error: " + err.message);
  } finally { m1CoordsRestore(__csPrev); }
}
/* v3.10.33 (W5b): full auto-length — the sheet length from the packer's
   actual placement. Dry-runs the pack for the SELECTED engine (like
   M1JerseyDryRun: no document is touched, no artboard or layer is
   created) and measures every player sheet's used height after
   m1PackPieces (m1SizeSheetsToContent has already shrunk each sheet
   to its content): that height IS the length that sheet needs —
   bodies + sleeves + gaps, exactly as packed, no formula. The W5a
   line was bodies only ((Front size + Gap) x players per size) and
   could not see sleeves at all; it also misjudged Classic, whose
   strip packs Front+Back two-across per row while the formula counted
   one vertical body height per player (4-player Classic: 123.5 in
   bodies-only, 116.8 in from placement). One file per sheet — a sheet
   IS a file, named by m1SheetStem — plus the total across files and a
   per-size breakdown. A mixed sheet's whole length is attributed to
   its largest size (the first in its label), so the total never
   double-counts. Remainder sheets ARE included — they carry real
   jersey pieces; accessories sheets are not jersey length and are
   excluded. Over 220 in a size splits into numbered parts (02_M
   style) — the packer caps every sheet at the sheet length, so a long
   size comes back as several files, each at most 220 in. The 220-in
   cap stays the hard maximum; the panel's Use still caps at 220. */
function m1AutoLengthFiles(packed, pieces, data) {
  /* One entry per player sheet: {stem, lengthIn, sizes, players}.
     lengthIn is the sheet's used height in inches, 1 decimal — the
     length that sheet needs. sizes lists the player sizes on the
     sheet, largest first (the same rule as the stem label). */
  var run = { packed: packed, pieces: pieces, data: data };
  var files = [], i, j, k;
  /* v3.10.49 (H8-B2, section audit): the reused artboard is fabric
     you already have, not fabric to buy — when sheet 0 is the canvas
     sheet it is dropped from the file list, so its length never
     reaches the total or the per-size attribution (the same rule as
     DryRun's fabricPt -= packed.sheets[0].usedH), and the remaining
     files renumber from 01 (Md. 2026-11-29: "Renumber from 01"). The
     -1 sheetOffset IS the renumbering: m1PlayerSheetNumber counts the
     dropped canvas sheet as player sheet 1, so every later player
     sheet drops one number. Remainder/accessories stems never use the
     number, so they are untouched — and m1SheetStem itself is
     unchanged: only this AutoLength path passes -1. */
  var dropCanvas = !!(packed.sheets.length && packed.sheets[0].canvas);
  for (i = 0; i < packed.sheets.length; i++) {
    var sh = packed.sheets[i];
    if (sh.accessories) continue;
    if (dropCanvas && i === 0) continue;
    var seen = {};
    for (j = 0; j < packed.placements.length; j++) {
      var pl = packed.placements[j];
      if (pl.sheet !== i) continue;
      var pc = pieces[pl.piece];
      if (!pc || pc.player == null) continue;
      var player = (data.roster || [])[pc.player];
      if (!player || !player.size) continue;
      seen[m1NormSize(player.size)] = true;
    }
    var sizes = [];
    for (j = M1_SIZE_ORDER.length - 1; j >= 0; j--) if (seen[M1_SIZE_ORDER[j]]) sizes.push(M1_SIZE_FILE_NAME[M1_SIZE_ORDER[j]] || M1_SIZE_ORDER[j]);
    for (k in seen) if (M1_SIZE_ORDER.indexOf(k) < 0) sizes.push(k);
    var players = 0, pSeen = {};
    for (j = 0; j < packed.placements.length; j++) {
      var pl2 = packed.placements[j];
      if (pl2.sheet !== i) continue;
      var pc2 = pieces[pl2.piece];
      if (!pc2 || pc2.player == null || pSeen[pc2.player]) continue;
      pSeen[pc2.player] = true; players++;
    }
    files.push({ stem: m1SheetStem(run, packed.sheets, i, "", dropCanvas ? -1 : 0),
      lengthIn: Math.round(sh.usedH / 72 * 10) / 10, sizes: sizes, players: players });
  }
  return files;
}
function M1JerseyAutoLength(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var data = m1ParseRunJson(jsonStr);
    /* v3.10.103 (DC-P1-5, deep check): assigning the engine onto a null
       payload threw a TypeError, before any validation ran. Refuse it
       here, with the same plain words the input validation uses. */
    if (data == null) throw new Error("No run data — there is no roster to pack.");
    data.engine = m1NormalizeEngine(data);
    var pieces = m1BuildPieces(data);
    var PT = 72, rollIn = m1FabricWidthIn(data), rollW = rollIn * PT, sheetH = m1SheetLengthIn(data) * PT;
    // Reuse-my-artboard (the old CANVAS checkbox): pack the first sheet
    // against the real artboard size, like DryRun does — otherwise the
    // estimate is higher than the real run (M1).
    var firstSheet = null;
    if (data.canvas && app.documents.length) {
      try {
        var ab0 = app.activeDocument.artboards[0].artboardRect;
        /* v3.10.69 (H6-E1, section audit): cap the first sheet height at 220 in, the sheet-length limit m1SheetLengthIn enforces (10–220) — the width is already capped at the roll, the height was not, so a 227-in artboard made a 227-in sheet. The cap is the hard 220-in maximum, NOT the run's sheet-length setting: a reuse artboard shorter than 220 in keeps its own height (T703/T597 pin that contract). */
        firstSheet = { w: Math.min(rollW, ab0[2] - ab0[0]), h: Math.min(220 * 72, ab0[1] - ab0[3]) };
      } catch (eAb) {}
    }
    var packed = m1PackPieces(pieces, data, rollW, sheetH, firstSheet);
    if (packed.error) return m1Result(false, packed.error);
    var files = m1AutoLengthFiles(packed, pieces, data);
    var totalIn = 0, perSize = {}, f, s;
    for (f = 0; f < files.length; f++) {
      totalIn += files[f].lengthIn;
      /* A mixed sheet's whole length goes to its largest size (the
         first in its label) — the total is the sum of the sheets,
         never double-counted. */
      var primary = files[f].sizes.length ? files[f].sizes[0] : "?";
      if (!perSize[primary]) perSize[primary] = { size: primary, lengthIn: 0, sheets: 0 };
      perSize[primary].lengthIn = Math.round((perSize[primary].lengthIn + files[f].lengthIn) * 10) / 10;
      perSize[primary].sheets++;
    }
    totalIn = Math.round(totalIn * 10) / 10;
    var fileJson = [], sizeJson = [];
    for (f = 0; f < files.length; f++) {
      var szParts = [];
      for (s = 0; s < files[f].sizes.length; s++) szParts.push('"' + m1JsonEscape(files[f].sizes[s]) + '"');
      fileJson.push('{"stem":"' + m1JsonEscape(files[f].stem) + '","lengthIn":' + files[f].lengthIn + ',"sizes":[' + szParts.join(",") + '],"players":' + files[f].players + '}');
    }
    for (var ps in perSize) sizeJson.push('{"size":"' + m1JsonEscape(perSize[ps].size) + '","lengthIn":' + perSize[ps].lengthIn + ',"sheets":' + perSize[ps].sheets + '}');
    return '{"ok":true,"engine":"' + data.engine + '","totalIn":' + totalIn +
      ',"sheets":' + files.length + ',"files":[' + fileJson.join(",") + '],"perSize":[' + sizeJson.join(",") + ']' +
      ',"rollWidthIn":' + rollIn + ',"sheetCapIn":' + m1SheetLengthIn(data) + '}';
  } catch (err) { return m1Result(false, "Auto-length error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
/* v3.8.87 (S4-M10 / Deep #2): host-liveness ping. The original
   re-loads its bridge via $.evalFile before every engine start
   (thin-client.js:85,94) instead of assuming the host is alive. M1
   loads its host once via ScriptPath at panel load and never
   re-checked — so a dead bridge and a Draw crash looked identical,
   the exact ambiguity blocking the live test. The panel cannot
   re-load the bridge via $.evalFile (that is the original's pattern,
   not M1's — the panel has no $.evalFile), so M1's equivalent is
   this ping: the panel calls M1JerseyPing through callJsx (15 s
   timeout, stage label "Ping") right before Pack and right before
   Draw. The ping is deliberately trivial — it ignores its payload
   entirely (it does not even parse it, so a malformed payload can
   never fail a liveness check), touches no document, no artboard,
   no layer and no file, writes no log line, and changes no stored
   run — it only proves the host is loaded and answering, and names
   the host version so the panel can log it. */
function M1JerseyPing(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    return '{"ok":true,"alive":true,"hostVersion":"' + M1_HOST_VERSION + '","message":"Host alive: M1 Jersey Engine host v' + M1_HOST_VERSION + '."}';
  } catch (err) { return m1Result(false, "Ping error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
/* v3.9.62 (Block arrange): per-size saved arrangements, kept in the
   Illustrator session (host-stored, NOT localStorage) — a restart
   clears them; the panel re-saves from the block area. A stored record
   is {size, engine, fabricWIn, fabricLIn, designMode,
   pieces:[{i, x, y, w, h, rot, placed}]} (inches, frame-local; tray
   pieces ride along with placed:false). The host NEVER auto-applies a
   saved arrangement to a run — the panel decides what to send
   (customArrangement on the run payload) and restores a saved record
   only when it still matches the current preview. Save validates with
   the same discipline as a run arrangement, minus run context: the
   engine/size/fabric must be sane, the pieces well-formed, placed
   pieces in bounds with no overlaps, at least one placed. */
var M1_SAVED_ARRANGEMENTS = {};
function m1SavedArrangementJson(rec) {
  var parts = [];
  for (var i = 0; i < rec.pieces.length; i++) {
    var p = rec.pieces[i];
    parts.push('{"i":' + p.i + ',"x":' + p.x + ',"y":' + p.y + ',"w":' + p.w + ',"h":' + p.h + ',"rot":' + (p.rot ? "true" : "false") + ',"placed":' + (p.placed ? "true" : "false") + '}');
  }
  return '{"size":"' + m1JsonEscape(rec.size) + '","engine":"' + m1JsonEscape(rec.engine) + '","fabricWIn":' + rec.fabricWIn + ',"fabricLIn":' + rec.fabricLIn + ',"designMode":' + (rec.designMode ? "true" : "false") + ',"pieces":[' + parts.join(",") + ']}';
}
function m1ValidateSavedArrangement(rec) {
  if (!rec || typeof rec !== "object") throw new Error("No arrangement was sent to save.");
  if (!rec.size || typeof rec.size !== "string") throw new Error("A saved arrangement needs a size (a size tab, or ALL).");
  var eng = String(rec.engine || "").toLowerCase();
  if (eng !== "classic" && eng !== "nesting" && eng !== "canvas" && eng !== "maxfill") throw new Error("A saved arrangement needs a real engine (classic, nesting, canvas or maxfill).");
  var fw = parseFloat(rec.fabricWIn), fl = parseFloat(rec.fabricLIn);
  if (isNaN(fw) || fw < 24 || fw > 120) throw new Error("A saved arrangement needs a fabric width of 24–120 inches.");
  if (isNaN(fl) || fl < 12 || fl > 220) throw new Error("A saved arrangement needs a fabric length of 12–220 inches.");
  if (!rec.pieces || !rec.pieces.length) throw new Error("A saved arrangement needs at least one piece.");
  var TOL = 0.06, placed = 0, i, j;
  for (i = 0; i < rec.pieces.length; i++) {
    var p = rec.pieces[i];
    if (typeof p.i !== "number" || p.i !== Math.floor(p.i) || p.i < 0) throw new Error("A saved piece needs a whole piece index (got " + p.i + ").");
    if (isNaN(parseFloat(p.x)) || isNaN(parseFloat(p.y)) || isNaN(parseFloat(p.w)) || isNaN(parseFloat(p.h)) || parseFloat(p.w) <= 0 || parseFloat(p.h) <= 0) throw new Error("Piece " + p.i + " has no usable size in the saved arrangement.");
    if (p.placed) {
      placed++;
      if (p.x < -TOL || p.y < -TOL || p.x + p.w > fw + TOL || p.y + p.h > fl + TOL) throw new Error("Piece " + p.i + " sits outside the saved fabric piece — move it back onto the sheet before saving.");
    }
  }
  if (!placed) throw new Error("A saved arrangement needs at least one piece placed on the sheet — tray-only is not an arrangement.");
  for (i = 0; i < rec.pieces.length; i++) {
    if (!rec.pieces[i].placed) continue;
    for (j = i + 1; j < rec.pieces.length; j++) {
      if (!rec.pieces[j].placed) continue;
      var a = rec.pieces[i], b = rec.pieces[j];
      var ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      var oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > TOL && oy > TOL) throw new Error("Piece " + a.i + " overlaps piece " + b.i + " in the saved arrangement — move one of them apart before saving.");
    }
  }
}
function M1JerseySaveArrangement(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    /* v3.10.122 (re-pass2 P3-1): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer - it goes through m1ParseRunJson now, like the other entries. */
    var rec = m1ParseRunJson(jsonStr);
    m1ValidateSavedArrangement(rec);
    var copy = { size: rec.size, engine: String(rec.engine).toLowerCase(), fabricWIn: parseFloat(rec.fabricWIn), fabricLIn: parseFloat(rec.fabricLIn), designMode: !!rec.designMode, pieces: [] };
    for (var i = 0; i < rec.pieces.length; i++) {
      var p = rec.pieces[i];
      copy.pieces.push({ i: p.i, x: parseFloat(p.x), y: parseFloat(p.y), w: parseFloat(p.w), h: parseFloat(p.h), rot: !!p.rot, placed: !!p.placed });
    }
    M1_SAVED_ARRANGEMENTS[rec.size] = copy;
    return '{"ok":true,"size":"' + m1JsonEscape(rec.size) + '","message":"Arrangement saved for ' + m1JsonEscape(rec.size) + '."}';
  } catch (err) { return m1Result(false, "Save arrangement error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyGetArrangement(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    /* v3.10.122 (re-pass2 P3-1): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer - it goes through m1ParseRunJson now, like the other entries. */
    var req = m1ParseRunJson(jsonStr);
    var rec = (req && req.size) ? M1_SAVED_ARRANGEMENTS[req.size] : null;
    return '{"ok":true,"arrangement":' + (rec ? m1SavedArrangementJson(rec) : "null") + '}';
  } catch (err) { return m1Result(false, "Get arrangement error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyClearArrangement(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    /* v3.10.122 (re-pass2 P3-1): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer - it goes through m1ParseRunJson now, like the other entries. */
    var req = m1ParseRunJson(jsonStr);
    if (req && req.size) delete M1_SAVED_ARRANGEMENTS[req.size];
    return '{"ok":true,"size":"' + m1JsonEscape((req && req.size) || "") + '","message":"Saved arrangement cleared."}';
  } catch (err) { return m1Result(false, "Clear arrangement error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyListArrangements(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var sizes = [];
    for (var k in M1_SAVED_ARRANGEMENTS) if (Object.prototype.hasOwnProperty.call(M1_SAVED_ARRANGEMENTS, k)) sizes.push('"' + m1JsonEscape(k) + '"');
    return '{"ok":true,"sizes":[' + sizes.join(",") + ']}';
  } catch (err) { return m1Result(false, "List arrangements error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyPack(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var data = m1ParseRunJson(jsonStr);
    /* v3.10.103 (DC-P1-4, deep check): a null payload used to die
       inside the logger below, so the plain-words refusal never ran.
       Refuse it here, before any logging, with the same words the
       input validation uses. */
    if (data == null) throw new Error("No run data — there is no roster to pack.");
    m1LogInit(jsonStr, data);
    /* v3.9.18: the sheet length is logged here (RunLog) and in the
       Production Report, so a run's sheet shape is on the record. An
       out-of-range value refuses here, before any pack — the same
       refusal Pack would return from m1PackInternal. */
    m1Log("Pack", "Pack enter: engine " + (data.engine || "?") + ", " + ((data.roster || []).length) + " player(s), sheet length " + m1SheetLengthIn(data) + " in.");
    var run = m1PackInternal(data);
    run.key = jsonStr;
    M1_RUN = run;
    var msg = "Packed: " + run.packed.totalPanels + " panels on " + m1PlayerSheetCount(run.packed.sheets) + " sheet(s)." + m1AccessoriesSummary(run) + m1RemainderSummary(run);
    /* v3.8.81 (S4-M4): same rule as m1RunMessage — claim reuse only when
       sheet 0 actually reuses the artboard (packed.sheets[0].canvas);
       when the option was on but the artboard was too small, say so
       instead of claiming a reuse that did not happen. Pack does NOT
       refuse: a too-small artboard with fresh roll sheets is a valid
       run, just not a reuse. */
    var reusedPack = !!(run.packed.sheets.length && run.packed.sheets[0].canvas);
    if (reusedPack) msg += " Reuse artboard is on: the first sheet reuses your artboard — pieces will be drawn over anything already on it.";
    else if (data.canvas) msg += " Your artboard was too small for the largest piece, so the first sheet will be a fresh roll sheet — nothing will be drawn over your artboard.";
    /* v3.9.15 (auto-split): the split plan, computed from the grid
       capacity on this document. A chunk pack (data.m1Split set) never
       resets the accumulator — only the full-order plan does, so the
       per-chunk exports keep accumulating into the same aggregate. If
       planning itself throws, Pack still succeeds (the plan is advisory
       — Draw refuses an un fitting run exactly as before) and the
       warning names the cause instead of failing the run. */
    var splitPlan = null, splitJson = "";
    try {
      splitPlan = m1SplitPlan(data, run);
      splitJson = ',"split":' + m1SplitPlanJson(splitPlan);
      if (splitPlan.needed) {
        if (!data.m1Split) m1SplitAccReset(splitPlan);
        var chunkSizes = [];
        for (var sc = 0; sc < splitPlan.chunks.length; sc++) chunkSizes.push(splitPlan.chunks[sc].rendered + " player(s), " + splitPlan.chunks[sc].playerSheets + " sheet(s)");
        msg += " Split into " + splitPlan.chunks.length + " chunk(s) (" + chunkSizes.join("; ") + ").";
        m1Log("Pack", "Order split into " + splitPlan.chunks.length + " chunks — this run needs " + splitPlan.totalSheets + " sheet(s) but only " + splitPlan.capacity + " fit on Illustrator's canvas at a " + m1FabricWidthIn(data) + " in roll. Chunks run one after another into the one order folder (" + chunkSizes.join("; ") + ").");
      }
    } catch (ePlan) { m1Log("Pack", "WARNING: split planning failed (" + ePlan.message + ") — continuing as an unsplit run; Draw will refuse if the sheets do not fit."); }
    /* v3.9.16 (one-sheet-at-a-time): the capability flag — the panel
       splits only when this is false (or absent, on an old host). Pack
       itself is untouched: the plan above is still computed, so the
       fallback always has its input. */
    var oneSheetFlag = false;
    try { oneSheetFlag = m1OneSheetAvailable(); } catch (eOS) { oneSheetFlag = false; }
    if (oneSheetFlag) m1Log("Pack", "One-sheet-at-a-time export is available (fresh documents) — every run is built one sheet at a time in fresh documents (v3.9.26: the in-document artboards.add path is retired — it threw AOoC 1095724867 on the 2026-11-23 live test). Auto-split stays as the fallback if the fresh-document export fails.");
    else m1Log("Pack", "One-sheet-at-a-time export is NOT available on this host (no documents.add) — an order that does not fit will split, as before.");
    m1Log("Pack", msg);
    /* v3.9.62 (Block arrange): the apply echo rides on the Pack answer
       so the panel can confirm the arrangement ran — absent entirely
       when no arrangement was sent. */
    var caJson = "";
    if (run.customArrangement) {
      var ca = run.customArrangement;
      caJson = ',"customArrangement":{"applied":true,"placed":' + ca.placed + ',"pulled":' + ca.pulled + ',"displaced":' + ca.displaced + ',"displacedSheets":' + ca.displacedSheets + ',"sheet0UsedIn":' + ca.sheet0UsedIn + '}';
    }
    return '{"ok":true,"sheets":' + m1PlayerSheetCount(run.packed.sheets) + ',"accessoriesSheets":' + m1AccessoriesSheetCount(run.packed.sheets) + ',"accessories":' + m1AccessoriesJson(run) + ',"remainderSheets":' + m1RemainderSheetCount(run.packed.sheets) + ',"remainder":' + m1RemainderJson(run) + ',"panels":' + run.packed.totalPanels +
      ',"fabricYd":' + run.fabricYd.toFixed(2) +
      ',"renderedPlayers":' + run.renderedPlayers +
      ',"sheetPlayers":' + m1SheetPlayersJson(run) +
      ',"misses":' + m1MissesJson(run.skips) +
      ',"warnings":' + m1WarningsJson() +
      ',"ignoredFilters":' + m1IgnoredFiltersJson() + splitJson + caJson +
      ',"oneSheet":' + (oneSheetFlag ? "true" : "false") +
      ',"message":"' + m1JsonEscape(msg) + '"}';
  } catch (err) { m1Log("Pack", "ERROR: Pack error: " + err.message); try { m1SaveRunLogToOrderFolder(data, null, run && run.m1OutDirFsName); } catch (eSL) {} return m1Result(false, "Pack error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// v3.9.34 (preflight, from Md.'s JerseyAutomator preflight read
// 2026-11-24): before a generate run touches the document, check the four
// things the Automator checks before every run — the output folder, the
// source document, the fonts, and the raster images — adapted to M1's
// sheet model. The Automator clones the master FILE (prepareRun copies
// doc.fullName), so it must refuse an unsaved master; M1 never reads the
// source path (zero fullName reads in this file) — the design is copied
// in memory from the hidden template layers — so an unsaved source cannot
// break the run and is a WARNING, never a refusal. The output folder is
// the one place M1 already created without verifying: m1ExportInternal,
// m1ExportOneSheet and M1JerseyOpenOutput all call create() and never
// check it worked, so a bad Save Folder sailed past Draw and failed
// mid-Export; the preflight creates the exact nested folder (client +
// team folder, the same path Export uses) and refuses with a clear error
// when it still does not exist. Missing fonts warn only (a missing font
// must never block a run); the raster count is an info line only. Runs
// after Pack (which is pure — no document touch) and before any
// Draw/Export mutation, in both M1JerseyRun and M1JerseyDraw, so the
// staged and single-call paths both get it; a folder refusal lands in
// the caller's pre-mutation branch, which restores the previous good run
// exactly like any other pre-mutation failure. Design checks walk the
// stored template layers (the items Draw duplicates), never the live
// selection — and only the slots the roster actually needs; a missing
// template layer is skipped silently (Draw's own "design has not been
// read" refusal still fires). In rectangle mode there is no design, so
// the font/raster checks do not apply at all. PlacedItems (linked images)
// are NOT counted — the Automator counts embedded rasters only
// (doc.rasterItems), and M1 counts the same thing inside the design.
// Warnings ride on run.preflightWarnings (reassigned every preflight, so
// a re-draw never duplicates them) and are folded into M1_LAST_WARNINGS
// by the two Draw rebuilds; the result is stashed on run.preflight.
function m1PreflightRasterCount(item) {
  var n = 0;
  try { if (item.typename === "RasterItem") n++; } catch (eT) {}
  var kids = null;
  try { kids = item.pageItems; } catch (eK) {}
  if (kids) for (var i = 0; i < kids.length; i++) n += m1PreflightRasterCount(kids[i]);
  return n;
}
function m1Preflight(data, run) {
  var warnings = [];
  var missingFonts = [];
  var rasterCount = 0;
  var sourceSaved = null;
  /* (1) Output folder — the exact nested folder Export will write to
     (picked folder / client folder / team folder). Created (root,
     then client, then team) and verified; a folder that still does
     not exist refuses the run before anything is drawn. */
  var totalPlayers = (data.m1Split && data.m1Split.orderPlayers) || run.renderedPlayers;
  if (typeof totalPlayers !== "number" || isNaN(totalPlayers)) totalPlayers = (data.roster || []).length;
  var saveBase = m1ResolveFolder(data.saveFolder);
  if (!saveBase.exists) { try { saveBase.create(); } catch (eB) {} }
  if (!saveBase.exists) throw new Error("Cannot create the output folder: " + saveBase.fsName + " — check the Save Folder path and that the drive is writable, then press START again.");
  var outDir = m1ResolveOutDir(data, totalPlayers, run);
  m1EnsureOutDir(outDir);
  if (!outDir.exists) throw new Error("Cannot create the output folder: " + outDir.fsName + " — check the Save Folder path and that the drive is writable, then press START again.");
  /* v3.10.142 (client > team save folders): remember this run's folder
     on the run (Export reuses it — a fresh resolve would number it _2,
     because this preflight just created it) and, for a split chunk, on
     the accumulator (all chunks share the one order folder). */
  if (run) run.m1OutDirFsName = outDir.fsName;
  if (data.m1Split && M1_SPLIT_ACC) M1_SPLIT_ACC.outDirFsName = outDir.fsName;
  m1Log("Preflight", "Output folder ready: " + outDir.fsName + ".");
  /* (2) Source document saved — WARNING only (see the section note: M1
     never needs the source path, so an unsaved source cannot break the
     run; refusing would block runs that work today). */
  var doc = null;
  try { if (app.documents.length) doc = app.activeDocument; } catch (eD) { doc = null; }
  if (doc) {
    try { sourceSaved = doc.saved; } catch (eS) { sourceSaved = null; }
    if (sourceSaved === false) {
      var unsavedWarn = "The source document has not been saved yet — save it so your design is safe if Illustrator closes or crashes. The run continues.";
      warnings.push(unsavedWarn);
      m1Log("Preflight", "WARNING: " + unsavedWarn);
    }
  }
  /* (2b) v3.9.59 (Large Canvas preflight, Illustrator internals
     research §3): the source document's scaleFactor. A large-canvas
     document has scaleFactor 10, and on it doc.width/doc.height return
     1/10 of the true size while the canvas probe measures a 163,830 pt
     canvas and falls back to the centred range — the host's whole canvas
     model is wrong for such a document, and the research says to refuse
     large-canvas source documents rather than multiply the placement
     math. The read is guarded (m1ScaleFactor), so a document without
     the property reads as a regular canvas. The refusal is
     M1_VALIDATION, so it takes the validation branch in the Draw/Run
     catches (previous good run intact, no rollback), never the
     canvas-crash branch. */
  var srcDoc59 = (run && run.doc) || doc;
  var srcScale59 = m1ScaleFactor(srcDoc59);
  if (srcScale59 !== 1) {
    throw new Error("M1_VALIDATION: This jersey file is a large-canvas document (Illustrator Large Canvas, scale " + srcScale59 + "x) — M1 cannot read sizes correctly in a large-canvas file, so the run was refused before anything was drawn. Copy your design into a new regular document (File > New, any size up to 227 in), read the design again, then press START.");
  }
  /* (2c) v3.9.59 (Large Canvas preflight): every planned sheet against
     Illustrator's 16,383 pt canvas, BEFORE any fresh document is
     created. Roll width (24–120 in) and sheet length (10–220 in) are
     already clamped at Pack, so a roll sheet can never trip this — the
     live route is the canvas sheet, whose size comes from the source
     artboard, and any future caller that hands the host an out-of-range
     size. A sheet that cannot fit is refused with the dimension and
     the fix, not handed to documents.add mid-draw (which would create
     a large-canvas fresh document or throw halfway through the run). */
  var packedSheets59 = (run && run.packed && run.packed.sheets) || [];
  var largestW59 = 0, largestH59 = 0;
  for (var si59 = 0; si59 < packedSheets59.length; si59++) {
    var sh59 = packedSheets59[si59];
    var sw59 = sh59.w, shh59 = sh59.h;
    if (typeof sw59 === "number" && sw59 > largestW59) largestW59 = sw59;
    if (typeof shh59 === "number" && shh59 > largestH59) largestH59 = shh59;
    if ((typeof sw59 === "number" && sw59 > M1_CANVAS_PT) || (typeof shh59 === "number" && shh59 > M1_CANVAS_PT)) {
      var too59 = [];
      if (typeof sw59 === "number" && sw59 > M1_CANVAS_PT) too59.push((sw59 / 72).toFixed(1) + " in wide (" + Math.round(sw59) + " pt)");
      if (typeof shh59 === "number" && shh59 > M1_CANVAS_PT) too59.push((shh59 / 72).toFixed(1) + " in tall (" + Math.round(shh59) + " pt)");
      throw new Error("M1_VALIDATION: Sheet " + (si59 + 1) + " would be " + too59.join(" and ") + " — bigger than Illustrator's canvas of 16,383 pt (227.5 in), so the run was refused before anything was drawn. Use a narrower roll width (Fabric width) or a shorter sheet length, then press START again.");
    }
  }
  m1Log("Preflight", "Canvas check OK: source document is a regular canvas (scaleFactor " + srcScale59 + "), " + packedSheets59.length + " sheet(s), largest " + (largestW59 / 72).toFixed(1) + " x " + (largestH59 / 72).toFixed(1) + " in — inside Illustrator's 16,383 pt canvas.");
  /* (3) + (4) Fonts + rasters — design mode only, template layers only,
     slots the roster needs. A missing template layer is skipped: Draw's
     own refusal still fires. */
  if (doc && data.design && data.design.enabled) {
    var needHalf = false, needFull = false;
    for (var np = 0; np < (data.roster || []).length; np++) {
      if (m1PlayerSkip(data.roster[np], np, data)) continue;
      if (data.roster[np].sleeve === "Full") needFull = true; else needHalf = true;
    }
    var fontsCheckable = false;
    try { fontsCheckable = !!(app.textFonts && app.textFonts.getByName); } catch (eFC) { fontsCheckable = false; }
    var slots = [];
    if (needHalf && data.design.half) slots.push("half");
    if (needFull && data.design.full) slots.push("full");
    var seenFonts = {};
    for (var si = 0; si < slots.length; si++) {
      var layer = null;
      try { layer = m1FindLayer(doc, m1TemplateLayerName(slots[si])); } catch (eL) { layer = null; }
      if (!layer) continue;
      var items = null;
      try { items = layer.pageItems; } catch (eP) { items = null; }
      if (!items) continue;
      for (var ii = 0; ii < items.length; ii++) {
        /* Fonts: every text frame the run will use, exactly the
           Automator's check (getByName throws when the font is not
           installed); an unreadable frame is skipped, never fatal. */
        if (fontsCheckable) {
          var texts = [];
          try { m1CollectTexts(items[ii], items[ii], texts); } catch (eCT) { texts = []; }
          for (var ti = 0; ti < texts.length; ti++) {
            var nm = "";
            try { var tf = texts[ti].item.textRange.characterAttributes.textFont; if (tf) nm = tf.name || ""; } catch (eF) { nm = ""; }
            if (!nm || seenFonts[nm]) continue;
            seenFonts[nm] = true;
            var installed = false;
            try { app.textFonts.getByName(nm); installed = true; } catch (eG) { installed = false; }
            if (!installed) missingFonts.push(nm);
          }
        }
        rasterCount += m1PreflightRasterCount(items[ii]);
      }
    }
    if (missingFonts.length) {
      var fontWarn = "Font not installed: " + missingFonts.join(", ") + ". Text may look different.";
      warnings.push(fontWarn);
      m1Log("Preflight", "WARNING: " + fontWarn);
    }
    if (rasterCount > 0) {
      m1Log("Preflight", rasterCount + " embedded raster image(s) in the selected design. The design is copied once per player, so the exported files will be heavy.");
    }
  }
  run.preflightWarnings = warnings;
  run.preflight = { folder: outDir.fsName, missingFonts: missingFonts, rasterCount: rasterCount, sourceSaved: sourceSaved };
}
// v3.9.35 (finishRun cleanup, from Md.'s JerseyAutomator finishRun read
// 2026-11-24): the Automator's finishRun runs at the end of EVERY run —
// success, failure, or cancel — and restores app.userInteractionLevel
// (prepareRun sets DONTDISPLAYALERTS), restores the master document as
// active, closes any open clone, and deletes the temp file. M1's audit
// for this version found three of the four missing, in different places:
// (1) the host NEVER set userInteractionLevel at all (zero occurrences
// in this file) — an Illustrator alert mid-run (missing font, save
// prompt) could stall the run with nobody to answer it; (2) no public
// entry restored the active document on its failure paths — one-sheet
// Draw and Export restored it on success only, so a failed Draw left
// the active document wherever the last fresh document left it;
// (3) a staged Export failure left the run's fresh documents open —
// the single-call Run already closed them on Export failure, the
// staged Export catch did not. (4) Temp files: M1 creates NONE — there
// is no file-copy step to fall back from (the design is duplicated in
// memory, v3.9.29; zero fullName reads), so the temp-copy fallback
// does NOT fit M1 and is skipped, not forced. The guard below is the
// single finish step for all three public entries (Draw, Export, Run):
// begin captures the source document, the open documents, and the
// interaction level, and suppresses alerts; finish — called on EVERY
// exit path — restores the level and the source document.
//   Stray documents: finish closes ONLY fresh documents the failed run
// itself created during this guard (open at begin are never touched).
// That rule is load-bearing in two places. First, T294 pins that a
// refused Export closes nothing — the drawn sheets stay open for
// hand-export (v3.9.30 leaves failed sheets open for the same reason),
// and the stored run still references them — so the Export catch
// passes null, never a run. Second, a re-used run refused before any
// mutation (preflight) must leave the PREVIOUS good draw's sheets open
// (v3.8.67/v3.8.79: Export still works on it) — those sheets predate
// the guard, so the rule never closes them (T380). The rule is a
// backstop only: every creation path already closes its own strays
// (the one-sheet build catch, the Draw post-mutation branch, the
// single-call Run's Export-failure branch) — the guard proves the end
// state, it does not invent a new close. A cleanup failure is logged,
// never a silent pass, and never swallows the run's own error: finish
// runs before the error is returned, and the returned message is
// unchanged. The final guard line does not clobber the run card: the
// progress pointer is restored to the run's last meaningful line, so
// M1JerseyProgress still reports "Run finished OK" / the error line.
// Yards, sheet counts, file naming and preset values are untouched.
// The panel's Cancel/Stop happens only BETWEEN stages (confirm
// dialogs), never mid-host-call, so there is no in-flight cancel for
// the host to clean up — the guard covers every host exit path.
// JSON-less safe: no JSON, no Object.keys, no Array indexOf/map.
var M1_RUN_GUARD = null;
function m1RunGuardBegin() {
  if (M1_RUN_GUARD && M1_RUN_GUARD.depth > 0) { M1_RUN_GUARD.depth++; return; }
  var g = { depth: 1, activeDoc: null, levelWas: null, levelSet: false, openBefore: [] };
  try { if (app.documents && app.documents.length) g.activeDoc = app.activeDocument; } catch (eDoc) { g.activeDoc = null; }
  try {
    var ds = app.documents;
    if (ds) for (var di = 0; di < ds.length; di++) g.openBefore.push(ds[di]);
  } catch (eOB) {}
  try {
    var dda = null;
    try { if (typeof UserInteractionLevel !== "undefined") dda = UserInteractionLevel.DONTDISPLAYALERTS; } catch (eEnum) { dda = null; }
    if (dda !== null && dda !== undefined) {
      try { g.levelWas = app.userInteractionLevel; } catch (eGet) { g.levelWas = null; }
      try { app.userInteractionLevel = dda; g.levelSet = true; } catch (eSet) { g.levelSet = false; }
    }
  } catch (eLvl) {}
  M1_RUN_GUARD = g;
  try { m1Log("Run", "Run guard on: alerts suppressed during the run" + (g.levelSet ? " (interaction level DONTDISPLAYALERTS)" : " (host has no UserInteractionLevel — alerts left as they are)") + ", source document remembered as active."); } catch (eLog) {}
}
function m1RunGuardCloseStrays(run, g) {
  /* Close only the fresh documents this guard's run created: a document
     already open at begin belongs to an earlier run (or the user) and is
     never touched — see the section note (T294, T380). The run's
     oneSheetDocs list is left as it is (a pre-existing entry must stay
     listed for Export). Returns how many were closed. Never throws; a
     failure to close one is logged. */
  var docs = (run && run.oneSheetDocs) || [];
  var closed = 0;
  for (var i = docs.length - 1; i >= 0; i--) {
    var d = docs[i] && docs[i].doc;
    if (!d) continue;
    var preExisting = false;
    try { for (var j = 0; j < (g.openBefore || []).length; j++) if (g.openBefore[j] === d) { preExisting = true; break; } } catch (eP) {}
    if (preExisting) continue;
    try {
      var stillOpen = false;
      try { for (var k = 0; k < app.documents.length; k++) if (app.documents[k] === d) { stillOpen = true; break; } } catch (eM) {}
      if (stillOpen) { d.close(SaveOptions.DONOTSAVECHANGES); closed++; }
    } catch (eC) { try { m1Log("Run", "WARNING: could not close a stray fresh document created by the failed run: " + eC.message); } catch (eL0) {} }
  }
  return closed;
}
function m1RunGuardFinish(ok, run) {
  var g = M1_RUN_GUARD;
  if (!g) return;
  if (g.depth > 1) {
    g.depth--;
    if (!ok && run) { try { m1RunGuardCloseStrays(run, g); } catch (eCN) {} }
    return;
  }
  M1_RUN_GUARD = null;
  /* The run card polls M1_LAST_PROGRESS: the guard's own final line
     must not clobber the run's last meaningful line ("Run finished
     OK" / the error line), so the pointer is restored after the final
     log — the file still carries the guard line (T144). */
  var prevProgress = null;
  try { prevProgress = M1_LAST_PROGRESS; } catch (ePP) { prevProgress = null; }
  var straysClosed = 0;
  if (!ok && run) {
    try { straysClosed = m1RunGuardCloseStrays(run, g); } catch (eCO) { straysClosed = 0; }
  }
  if (g.levelSet && g.levelWas !== null && g.levelWas !== undefined) {
    try { app.userInteractionLevel = g.levelWas; }
    catch (eRest) { try { m1Log("Run", "WARNING: could not restore the interaction level after the run: " + eRest.message); } catch (eL2) {} }
  }
  if (g.activeDoc) {
    try {
      var stillOpen = false;
      try { for (var i = 0; i < app.documents.length; i++) if (app.documents[i] === g.activeDoc) { stillOpen = true; break; } } catch (eM) {}
      if (stillOpen) {
        var alreadyActive = false;
        try { alreadyActive = (app.activeDocument === g.activeDoc); } catch (eCmp) { alreadyActive = false; }
        if (!alreadyActive) { try { app.activeDocument = g.activeDoc; } catch (eA) {} }
      }
      else { try { m1Log("Run", "WARNING: the source document is no longer open — the active document is left as it is."); } catch (eL3) {} }
    } catch (eDoc2) {}
  }
  try { m1Log("Run", "Run guard off: interaction level restored, source document active again" + (ok ? "" : (straysClosed ? " (run failed — closed " + straysClosed + " stray fresh document(s) created by this run)" : " (run failed)")) + "."); } catch (eL4) {}
  try { if (prevProgress) M1_LAST_PROGRESS = prevProgress; } catch (eRP) {}
}
function M1JerseyDraw(jsonStr) {
  m1RunGuardBegin();
  var run = null;
  /* v3.8.67 (S3-M2): stash the stored run BEFORE the re-pack below
     overwrites it — a failed re-draw must leave the previous good run
     intact and exportable, so the catch restores this when the failure
     happened before the first document mutation. */
  var prevRun = M1_RUN;
  try {
    var __csPrev = m1CoordsEnter();
    /* v3.10.120 (re-pass P3-3, deep check): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer — it goes through m1ParseRunJson now, like the five run entries since v3.10.108. */
    var data = m1ParseRunJson(jsonStr);
    /* v3.10.103 (DC-P1-4, deep check): same null guard as Pack — a null
       payload refuses here, before the logger below. */
    if (data == null) throw new Error("No run data — there is no roster to pack.");
    // Re-pack unless the stored run is this exact payload AND its document
    // is still open and active — never draw into another/closed document.
    var reused = !!(M1_RUN && M1_RUN.key === jsonStr && m1RunIsCurrent(M1_RUN));
    if (!reused) { m1LogInit(jsonStr, data); run = m1PackInternal(data); run.key = jsonStr; M1_RUN = run; m1Log("Draw", "Draw enter: re-packed (no stored run for this payload/document)."); }
    else { run = M1_RUN; m1Log("Draw", "Draw enter: re-using the packed run (" + run.packed.sheets.length + " sheet(s))."); }
    /* v3.9.35 (finishRun cleanup, T380): reset the per-call mutation
       flag HERE, not only inside the draw functions — the v3.9.34
       preflight runs before either draw function, so a preflight
       refusal on a RE-USED run still saw m1DrawMutated = true from its
       previous successful draw and took the post-mutation rollback
       branch: it closed the previous good draw's fresh documents and
       nulled the stored run, breaking the v3.8.67/v3.8.79 promise that
       a pre-mutation failure leaves the previous draw intact and
       exportable. The draw functions keep their own resets (v3.8.27
       M3, v3.9.16); this one covers the preflight window. */
    run.m1DrawMutated = false;
    /* v3.9.34 (preflight): the generate-loop preflight — output folder,
       source saved state, design fonts, raster count — runs here, after
       Pack (pure) and before any document mutation. A folder that cannot
       be created refuses the run; the rest only warn or inform. */
    m1Preflight(data, run);
    /* v3.9.26 (AOoC Draw failure, live test 2026-11-23): EVERY
       run is now built one sheet at a time in fresh documents, whether
       it fits the canvas grid or not. v3.9.16 only routed a run to
       one-sheet when it did NOT fit (m1OneSheetNeeded), so a fitting
       run still drew in the source document with artboards.add — and
       on Md.'s document that threw 1095724867 ('AOoC') on a rect the
       host believed was inside the canvas. Root cause: Illustrator's
       16,383 pt canvas is centred on the artboard, not on pasteboard
       (0,0) — the live artboard [0, 0, 4536, -4536] has centre
       (2268, -2268), so the true canvas spans -5923.5 to 10459.5
       horizontally and -10459.5 to 5923.5 vertically, while the host's
       centred fallback assumed -8191.5 to 8191.5 (the canvas probe
       returned null on the live host, so the fallback applied). The
       grid placed the sheet at the assumed canvas left edge, rect
       [-8119.5, 8119.5, -3799.5, -2392.5] — left and top each 2,268 pt
       past the true canvas edge, exactly the artboard-centre offset,
       in both axes. The fresh-document path never calls artboards.add
       (documents.add sizes artboard 0 near the origin), so it avoids
       the failure entirely — Classic drew 6/6 that way live. v3.10.25 (W6b, C3): a chunk
       payload now draws one-sheet too — the dispatch used to force legacy
       for chunks (the split fallback draws in the source document),
       which is the exact artboards.add path that threw AOoC live in
       test 1. A chunk whose fresh-document attempt fails falls back to
       the legacy draw for that chunk (the same fallback the full order
       already has via auto-split), so a host where one-sheet is broken
       still completes the order; a non-chunk one-sheet failure still
       rethrows and the panel restarts the run as a split. Packing, yards, sheet
       layout, file naming, rotation, L16/L19 and the v3.9.25 export
       path are unchanged. */
    var useOneSheet = false;
    try { useOneSheet = m1OneSheetAvailable(); } catch (eOSN) { useOneSheet = false; }
    var drawn;
    if (useOneSheet) {
      var fitOS = m1OneSheetFit(run);
      if (fitOS.needed) m1Log("Draw", "One-sheet-at-a-time: this run needs " + fitOS.total + " sheet(s) but only " + fitOS.capacity + " fit on Illustrator's canvas — building each sheet in a fresh document.");
      else m1Log("Draw", "One-sheet-at-a-time: building each sheet in a fresh document (v3.9.26 — the in-document artboards.add path is retired: it threw AOoC 1095724867 on the 2026-11-23 live test on a rect the host believed was inside the canvas). This run fits the grid (" + fitOS.total + " sheet(s), capacity " + fitOS.capacity + "), but every run now builds fresh documents.");
      try { drawn = m1DrawOneSheet(run); }
      catch (eOne) {
        if (data.m1Split) {
          if (run.oneSheetSavedCount > 0) {
            /* v3.10.116: this chunk already saved sheets — a legacy
               re-draw would write the same file names again (the shared
               suffix would rename the whole set _2) over work that is
               already on disk. The chunk fails with the partial error
               instead; the operator's retry re-runs the chunk. */
            run.oneSheetFailed = false; run.oneSheetFailReason = "";
            m1Log("Draw", "One-sheet-at-a-time export failed for this chunk (" + eOne.message + ") — " + run.oneSheetSavedCount + " sheet(s) already saved stand in the output folder; the chunk is not re-drawn.");
            throw eOne;
          }
          /* v3.10.25 (W6b, C3): a chunk whose fresh-document attempt
             failed falls back to the legacy draw for that chunk — the
             one-sheet failure is already in the RunLog, and the legacy
             attempt runs exactly as a chunk drew before this version.
             The stale one-sheet flags are cleared first, so a legacy
             failure is not misreported as a one-sheet failure, and any
             fresh documents the attempt left open are closed. */
          run.oneSheetFailed = false; run.oneSheetFailReason = "";
          try { m1CloseOneSheetDocs(run); } catch (eCOS2) {}
          m1Log("Draw", "One-sheet-at-a-time export failed for this chunk (" + eOne.message + ") — falling back to the legacy draw for chunk " + (data.m1Split.chunkIndex + 1) + " of " + data.m1Split.chunkCount + ".");
          drawn = m1DrawInternal(run);
        } else {
          if (run.oneSheetSavedCount > 0) {
            /* v3.10.116: sheets already saved stand — no split restart
               (re-drawing them would suffix _2 files over the saved
               ones), and the previous draw is intact (the source was
               never touched). */
            run.oneSheetFailed = false; run.oneSheetFailReason = "";
            m1Log("Draw", "One-sheet-at-a-time export failed (" + eOne.message + ") — " + run.oneSheetSavedCount + " sheet(s) already saved stand in the output folder; the rest of the run was not drawn, so there is no split to restart.");
            throw eOne;
          }
          run.oneSheetFailed = true; run.oneSheetFailReason = eOne.message;
          m1Log("Draw", "One-sheet-at-a-time export failed (" + eOne.message + ") — no fresh documents are left open and the previous draw is intact; the run falls back to auto-split.");
          throw eOne;
        }
      }
    } else drawn = m1DrawInternal(run);
    /* v3.8.79 (S4-M2): the draw is in the document now — this run is the
       last drawn run. Pack never touches this stash, so a later Pack of a
       bigger payload cannot strand it. */
    M1_DRAWN_RUN = run;
    m1Log("Draw", "app.redraw()…");
    try { app.redraw(); } catch (eR) { m1Log("Draw", "WARNING: app.redraw() failed (non-fatal): " + eR.message); }
    try {
      if (run.packed.sheets.length && run.packed.sheets[0].artboardIndex >= 0) {
        /* v3.8.6 (CRASH): check the index is in range BEFORE calling —
           an out-of-range index is refused, not handed to Illustrator. */
        var ai = run.packed.sheets[0].artboardIndex;
        if (ai >= 0 && ai < run.doc.artboards.length) { run.doc.artboards.setActiveArtboardIndex(ai); m1Log("Draw", "Active artboard set to sheet 1 (index " + ai + ")."); }
        else m1Log("Draw", "WARNING: sheet 1 artboard index " + ai + " is out of range (0–" + (run.doc.artboards.length - 1) + ") — active artboard left as it is.");
      }
    } catch (eA) { m1Log("Draw", "WARNING: setActiveArtboardIndex failed (non-fatal): " + eA.message); }
    m1RunGuardFinish(true, null);
    return '{"ok":true,"sheets":' + m1PlayerSheetCount(run.packed.sheets) + ',"accessoriesSheets":' + m1AccessoriesSheetCount(run.packed.sheets) + ',"accessories":' + m1AccessoriesJson(run) + ',"remainderSheets":' + m1RemainderSheetCount(run.packed.sheets) + ',"remainder":' + m1RemainderJson(run) + ',"panels":' + run.packed.totalPanels +
      ',"bloodDrawn":' + (drawn.bloodDrawn || 0) +
      ',"sequential":' + ((drawn.sequential) ? "true" : "false") +
      ',"files":' + m1FilesJson(drawn.files || []) +
      ',"renderedPlayers":' + run.renderedPlayers +
      ',"sheetPlayers":' + m1SheetPlayersJson(run) +
      ',"misses":' + m1MissesJson(run.skips) +
      ',"warnings":' + m1WarningsJson() +
      ',"mode":"' + (run.drawMode || "legacy") + '"' +
      ',"message":"Drawn: ' + run.packed.totalPanels + ' panels on ' + m1PlayerSheetCount(run.packed.sheets) + ' sheet(s).' + m1JsonEscape(m1AccessoriesSummary(run) + m1RemainderSummary(run)) + '"}';
  } catch (err) {
    m1Log("Draw", "ERROR: Draw error: " + err.message);
    /* v3.8.5 (H-L8): only clear the stored run when the draw actually
       started (run exists and was rolled back). If the re-pack threw
       before any mutation, the previous good run stays for Export.
       v3.8.7 (AOoC): after a canvas/artboard failure, do NOT roll back
       — the rollback would remove the two fresh empty layers, and any
       further DOM call on an already-destabilised Illustrator is a risk.
       The run's packed data is discarded (M1_RUN = null) but the
       document is left untouched; the two empty layers are harmless and
       the next Draw's cleanup removes them. Other Draw errors still
       roll back partial work as before.
       v3.8.27 (M3): a validation refusal (M1_VALIDATION) is NOT a canvas
       error — m1IsCanvasError already excludes it, so it never reaches
       the skip-rollback branch above. Refused BEFORE any mutation
       (run.m1DrawMutated is false — the rect pre-check), there is
       nothing to roll back, and rolling back would delete the PREVIOUS
       draw's layers (a re-used run still points at them): the previous
       draw is left intact and the stored run is kept, so Export still
       works; a fresh pack that never drew is cleared instead. Refused
       AFTER mutation, it falls through to the rollback branch below,
       which removes the partial new layers/sheet; the previous draw is
       already gone by then (cleanup deleted it). v3.9.68 (P0-3): there
       is no longer any validation after mutation — the artboard loop's
       re-validation moved into the creation phase before the cleanup,
       so a validation refusal from it lands in the before-mutation
       branch and the previous draw survives. The pre-check is still
       there to refuse the same rects even earlier.
       v3.8.67 (S3-M2): the v3.8.7 sentence above ("the run's packed
       data is discarded") is now only the AFTER-mutation case. A
       canvas-fit refusal — and any other Draw failure — that lands
       BEFORE the first mutation (run.m1DrawMutated is false) no longer
       discards the run: the stashed previous run (prevRun, captured
       before the re-pack assignment overwrote M1_RUN) is restored, so
       Export still works on the previous good draw. The v3.8.27 M3
       promise ("the previous draw is left intact and the stored run is
       kept") now holds for a changed payload too, not only for a
       re-used run. A failure after mutation still clears the run —
       the previous draw is already gone by then, and restoring it
       would point Export at layers that no longer exist. Pack-time
       failures are unchanged: a re-pack that throws never reaches the
       assignment, so M1_RUN was never overwritten.
       v3.8.79 (S4-M2): the v3.8.67 stash is bypassed by the panel's
       real Pack→Draw order — Pack overwrites M1_RUN with the new pack
       BEFORE Draw runs, so prevRun (captured at Draw entry) is the new
       undrawn pack, not the previous good draw. The restore now comes
       from M1_DRAWN_RUN, a separate stash only a successful Draw/Run
       updates; prevRun is only the fallback when nothing was ever
       drawn. A failure after mutation still clears the run, and now
       clears the drawn-run stash too — the previous draw is already
       gone by then (this Draw's cleanup deleted it). */
    if (run && m1IsCanvasError(err.message)) {
      if (!run.m1DrawMutated) {
        /* v3.8.67 (S3-M2): a canvas-fit refusal (m1PlaceSheets) happens
           BEFORE the first mutation — the previous draw is still intact
           in the document, so restore the stashed previous good run
           instead of discarding it, and Export still works on it. The
           sheet-state restore is the v3.8.27 one: m1PlaceSheets may
           already have rewritten this run's placed state, and a re-used
           run must match the document again (Export refuses a run whose
           artboardIndex is -1). A canvas error AFTER mutation still
           clears the run — the previous draw is already gone by then.
           v3.9.68 (P0-3): a genuine AOoC from artboards.add is no
           longer an after-mutation error — the artboards are created
           before the cleanup, and a throw there self-rolls-back, so it
           lands in this branch (before any document change) and the
           previous draw survives. */
        if (run.m1PrevSheetState) {
          for (var rsiC = 0; rsiC < run.packed.sheets.length && rsiC < run.m1PrevSheetState.length; rsiC++) {
            run.packed.sheets[rsiC].left = run.m1PrevSheetState[rsiC].left;
            run.packed.sheets[rsiC].top = run.m1PrevSheetState[rsiC].top;
            run.packed.sheets[rsiC].bottom = run.m1PrevSheetState[rsiC].bottom;
            run.packed.sheets[rsiC].artboardIndex = run.m1PrevSheetState[rsiC].artboardIndex;
          }
        }
        /* v3.8.79 (S4-M2): restore from the drawn-run stash, not from
           prevRun — in the panel's Pack→Draw order prevRun is the new
           (undrawn) pack Pack just stored, so restoring it would strand
           the previous good draw. M1_DRAWN_RUN still holds that draw;
           prevRun is only the fallback when nothing was ever drawn.
           The stash is restored only when it belongs to THIS document —
           a run drawn on another document must never become the stored
           run here (T252n: with no previous run on this document, the
           stored run stays null). */
        M1_RUN = (M1_DRAWN_RUN && m1RunIsCurrent(M1_DRAWN_RUN)) ? M1_DRAWN_RUN : prevRun;
        m1Log("Draw", "Canvas/artboard error before any document change — previous good run restored, Export still works on it. Draw error path finished — no further Illustrator calls.");
      } else {
        M1_RUN = null;
        m1Log("Draw", "Canvas/artboard error — rollback skipped (nothing was drawn; the document is left untouched). Draw error path finished — no further Illustrator calls.");
      }
    } else if (run && m1IsValidationRefusal(err.message) && !run.m1DrawMutated) {
      /* v3.8.27 (M3): restore the packed sheets' placed state —
         m1PlaceSheets already rewrote left/top/bottom and reset
         artboardIndex, so without this the kept run would claim it was
         never drawn (Export refuses "not drawn yet") while the document
         still holds the drawn sheets. With the restore, the kept run
         matches the document again. */
      if (run.m1PrevSheetState) {
        for (var rsi = 0; rsi < run.packed.sheets.length && rsi < run.m1PrevSheetState.length; rsi++) {
          run.packed.sheets[rsi].left = run.m1PrevSheetState[rsi].left;
          run.packed.sheets[rsi].top = run.m1PrevSheetState[rsi].top;
          run.packed.sheets[rsi].bottom = run.m1PrevSheetState[rsi].bottom;
          run.packed.sheets[rsi].artboardIndex = run.m1PrevSheetState[rsi].artboardIndex;
        }
      }
      /* v3.8.67 (S3-M2): restore the stashed previous run. For a re-used
         run prevRun IS run, so the stored run is kept exactly as
         v3.8.27 promised; for a fresh pack the previous good run is
         restored instead of discarded (the old `if (!run.m1Drawn)
         M1_RUN = null` threw it away).
         v3.8.79 (S4-M2): the stash is now M1_DRAWN_RUN, not prevRun —
         in the panel's Pack→Draw order prevRun is the new (undrawn)
         pack, so restoring it would strand the previous good draw.
         The stash is restored only when it belongs to this document
         (m1RunIsCurrent) — a run drawn on another document is never
         restored here. */
      M1_RUN = (M1_DRAWN_RUN && m1RunIsCurrent(M1_DRAWN_RUN)) ? M1_DRAWN_RUN : prevRun;
      m1Log("Draw", "Validation refusal before any document change — previous draw left intact, no rollback needed. Draw error path finished.");
    } else if (run && !run.m1DrawMutated) {
      /* v3.8.67 (S3-M2): any other failure before the first mutation —
         a missing design, a locked target layer — also leaves the
         previous draw intact, so there is nothing to roll back: restore
         the stashed previous run instead of discarding it. The
         sheet-state restore is the v3.8.27 one (m1PlaceSheets already
         ran, and a re-used run must match the document again). */
      if (run.m1PrevSheetState) {
        for (var rsiE = 0; rsiE < run.packed.sheets.length && rsiE < run.m1PrevSheetState.length; rsiE++) {
          run.packed.sheets[rsiE].left = run.m1PrevSheetState[rsiE].left;
          run.packed.sheets[rsiE].top = run.m1PrevSheetState[rsiE].top;
          run.packed.sheets[rsiE].bottom = run.m1PrevSheetState[rsiE].bottom;
          run.packed.sheets[rsiE].artboardIndex = run.m1PrevSheetState[rsiE].artboardIndex;
        }
      }
      /* v3.8.79 (S4-M2): restore from the drawn-run stash, not from
         prevRun — same Pack→Draw reason as the canvas branch above,
         and only when the stash belongs to this document. */
      M1_RUN = (M1_DRAWN_RUN && m1RunIsCurrent(M1_DRAWN_RUN)) ? M1_DRAWN_RUN : prevRun;
      m1Log("Draw", "Draw error before any document change — no rollback needed, previous good run restored. Draw error path finished.");
    } else {
      if (run) {
        /* v3.9.16 (one-sheet-at-a-time): m1RollbackRun only knows the
           source document — a one-sheet run's sheets live in fresh
           documents, so close those too, or a failed Draw would strand
           them open. */
        if (run.drawMode === "one-sheet") { try { m1CloseOneSheetDocs(run); } catch (eCloseOS2) {} }
        m1RollbackRun(run); M1_RUN = null; M1_DRAWN_RUN = null; /* v3.8.79 (S4-M2): the previous draw is already gone (this Draw's cleanup deleted it before the failure), so the drawn-run stash must not point at it */
      }
      m1Log("Draw", "Rollback done — partial work removed. Draw error path finished.");
    }
    /* v3.9.36 (saved run log): the per-run log is copied next to the
       outputs when the order folder exists (the preflight created it
       before Draw, so it usually does) — silently, so no line here can
       move the pinned last-log-line checks (T154: the guard-off line
       stays last). The copy's existence is the proof, not a line. */
    try { m1SaveRunLogToOrderFolder(run ? run.data : null, run ? run.renderedPlayers : null, run ? run.m1OutDirFsName : null); } catch (eSL) {}
    m1RunGuardFinish(false, run);
    return m1Result(false, "Draw error: " + err.message, (run && run.oneSheetFailed) ? ',"oneSheetFailed":true,"oneSheetFailReason":"' + m1JsonEscape(run.oneSheetFailReason || "") + '"' : "");
  } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyExport(jsonStr) {
  m1RunGuardBegin();
  try {
    var __csPrev = m1CoordsEnter();
    if (!M1_RUN) { m1RunGuardFinish(false, null); return m1Result(false, "No packed run — press START again."); }
    if (!m1RunIsCurrent(M1_RUN)) { m1RunGuardFinish(false, null); return m1Result(false, "The packed run belongs to a different or closed document — press START again."); }
    if (jsonStr && M1_RUN.key && jsonStr !== M1_RUN.key) { m1RunGuardFinish(false, null); return m1Result(false, "The roster or options changed since the sheets were drawn — press START again."); }
    var run = M1_RUN;
    /* v3.9.15 (auto-split): a chunk exports through the split wrapper
       (per-chunk reports suppressed, aggregate accumulated); the last
       chunk's answer carries the AGGREGATE numbers for the whole order,
       so the panel's completion shows the order, not the last chunk. */
    var isSplitExp = !!(run.data && run.data.m1Split);
    /* v3.9.16 (one-sheet-at-a-time): a one-sheet run exports from its
       fresh documents, one sheet at a time, and closes each. */
    var isOneSheetExp = !isSplitExp && run.drawMode === "one-sheet";
    var exp = isSplitExp ? m1ExportSplitAware(run) : (isOneSheetExp ? m1ExportOneSheet(run) : m1ExportInternal(run));
    var oSheets, oAccSheets, oPanels, oBlood, oFabric, oRendered, oSheetPlayers, oMisses, oFiles, oMessage;
    var oRemSheets, oRemainder;
    if (isSplitExp && run.data.m1Split.lastChunk && M1_SPLIT_ACC) {
      var aggExp = M1_SPLIT_ACC;
      m1Log("Run", "Run finished OK (split into " + aggExp.chunkCount + " chunks): " + aggExp.rendered + " player(s), " + aggExp.panels + " panels on " + aggExp.playerSheets + " sheet(s)" + (aggExp.remSheets ? " + " + aggExp.remSheets + " remainder sheet(s)" : "") + (aggExp.accSheets ? " + " + aggExp.accSheets + " accessories sheet(s)" : "") + ", " + aggExp.fabricYd.toFixed(1) + " yd. Exported: " + (aggExp.exported.join(", ") || "none") + ". Files: " + aggExp.files.length + ".");
      oSheets = aggExp.playerSheets; oAccSheets = aggExp.accSheets; oPanels = aggExp.panels; oBlood = aggExp.bloodDrawn;
      oRemSheets = aggExp.remSheets || 0;
      oRemainder = (aggExp.remSheets ? m1RemainderJsonParts(aggExp.remSheets, aggExp.remSleeves || 0, aggExp.remHalfCopies || 0, aggExp.remFullCopies || 0, aggExp.remMixSheets || 0, aggExp.remNames || []) : "null");
      oFabric = aggExp.fabricYd; oRendered = aggExp.rendered;
      oSheetPlayers = "[" + aggExp.sheetPlayersInner.join(",") + "]";
      oMisses = m1MissesJson(aggExp.misses); oFiles = m1FilesJson(aggExp.files);
      oMessage = m1SplitRunMessage(aggExp, run.data, exp);
    } else {
      if (isSplitExp) m1Log("Run", "Chunk " + (run.data.m1Split.chunkIndex + 1) + " of " + run.data.m1Split.chunkCount + " finished: " + run.renderedPlayers + " player(s), " + run.packed.totalPanels + " panels on " + m1PlayerSheetCount(run.packed.sheets) + " sheet(s)" + (m1RemainderSheetCount(run.packed.sheets) ? " + " + m1RemainderSheetCount(run.packed.sheets) + " remainder sheet(s)" : "") + (run.accessories && run.accessories.sheets > 0 ? " + " + run.accessories.sheets + " accessories sheet(s)" : "") + ", " + run.fabricYd.toFixed(1) + " yd. Exported: " + (exp.exported.join(", ") || "none") + ". Files: " + exp.files.length + ".");
      else m1Log("Run", "Run finished OK" + (isOneSheetExp ? " (one-sheet-at-a-time)" : "") + ": " + run.renderedPlayers + " player(s), " + run.packed.totalPanels + " panels on " + m1PlayerSheetCount(run.packed.sheets) + " sheet(s)" + (m1RemainderSheetCount(run.packed.sheets) ? " + " + m1RemainderSheetCount(run.packed.sheets) + " remainder sheet(s)" : "") + (run.accessories && run.accessories.sheets > 0 ? " + " + run.accessories.sheets + " accessories sheet(s)" : "") + ", " + run.fabricYd.toFixed(1) + " yd. Exported: " + (exp.exported.join(", ") || "none") + ". Files: " + exp.files.length + "." + m1AccessoriesSummary(run) + m1RemainderSummary(run));
      oSheets = m1PlayerSheetCount(run.packed.sheets); oAccSheets = m1AccessoriesSheetCount(run.packed.sheets);
      oRemSheets = m1RemainderSheetCount(run.packed.sheets); oRemainder = m1RemainderJson(run);
      oPanels = run.packed.totalPanels; oBlood = (run.bloodDrawn || 0); oFabric = run.fabricYd; oRendered = run.renderedPlayers;
      oSheetPlayers = m1SheetPlayersJson(run); oMisses = m1MissesJson(run.skips); oFiles = m1FilesJson(exp.files);
      oMessage = m1RunMessage(run, exp);
    }
    /* v3.8.23 (R-L1): staged Export returns sheetPlayers too, the same
       data Pack/Draw/Run already return (m1SheetPlayersJson of the same
       stored run) — the API was asymmetric: only Export omitted it. The
       panel already holds Draw's copy, so no panel change is needed. */
    var outExp = '{"ok":true,"message":"' + m1JsonEscape(oMessage) + '","sheets":' + oSheets + ',"accessoriesSheets":' + oAccSheets + ',"accessories":' + m1AccessoriesJson(run) + ',"remainderSheets":' + oRemSheets + ',"remainder":' + oRemainder +
      ',"panels":' + oPanels + ',"bloodDrawn":' + oBlood +
      ',"fabricYd":' + oFabric.toFixed(2) +
      ',"renderedPlayers":' + oRendered +
      ',"sheetPlayers":' + oSheetPlayers +
      ',"misses":' + oMisses +
      ',"warnings":' + m1WarningsJson() +
      ',"files":' + oFiles +
      ',"reports":' + m1FilesJson(exp.reports || []) +
      ',"mode":"' + (run.drawMode === "one-sheet" ? "one-sheet" : "legacy") + '"}';
    /* v3.9.36 (saved run log): the per-run log is copied next to the
       outputs at the end of this Export — after the "Run finished OK" /
       "Chunk N finished" line above, so the copy holds the whole run,
       and silently, so the run card still shows that finish line (T144).
       exp.outDir is the order folder Export already created; a chunk
       Export copies its own chunk's per-run file (each chunk Pack
       starts a fresh one), so a split order leaves one log file per
       exported chunk beside its files. The panel reports the saved path
       from logFile/logPath. */
    var savedLogExp = null;
    try { savedLogExp = m1SaveRunLogToOutput(exp.outDir); } catch (eSL) { savedLogExp = null; }
    if (savedLogExp) outExp = outExp.slice(0, -1) + ',"logFile":"' + m1JsonEscape(m1BaseName(savedLogExp)) + '","logPath":"' + m1JsonEscape(savedLogExp) + '"}';
    if (isSplitExp) outExp = outExp.slice(0, -1) + ',"split":{"chunkIndex":' + run.data.m1Split.chunkIndex + ',"chunkCount":' + run.data.m1Split.chunkCount + ',"aggregate":' + ((run.data.m1Split.lastChunk && M1_SPLIT_ACC) ? 'true' : 'false') + '}}';
    m1RunGuardFinish(true, null);
    return outExp;
  } catch (err) { m1Log("Export", "ERROR: Export error: " + err.message); /* v3.9.35: null, not M1_RUN — T294 pins that a refused Export closes nothing (the drawn sheets stay open for hand-export, and the stored run still references them); the guard must not close them. */ try { m1SaveRunLogToOrderFolder(run ? run.data : null, run ? run.renderedPlayers : null, run ? run.m1OutDirFsName : null); } catch (eSL2) {} m1RunGuardFinish(false, null); return m1Result(false, "Export error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyRun(jsonStr) {
  m1RunGuardBegin();
  var run = null;
  try {
    var __csPrev = m1CoordsEnter();
    var data = m1ParseRunJson(jsonStr);
    /* v3.10.103 (DC-P1-4, deep check): same null guard as Pack — a null
       payload refuses here, before the logger below. */
    if (data == null) throw new Error("No run data — there is no roster to pack.");
    m1LogInit(jsonStr, data);
    m1Log("Pack", "Pack enter (single-call run): engine " + (data.engine || "?") + ", " + ((data.roster || []).length) + " player(s).");
    run = m1PackInternal(data);
    run.key = jsonStr;
    M1_RUN = run;
    m1Log("Pack", "Packed: " + run.packed.totalPanels + " panels on " + m1PlayerSheetCount(run.packed.sheets) + " sheet(s)." + m1AccessoriesSummary(run));
    /* v3.9.34 (preflight): same preflight as M1JerseyDraw — the
       single-call run draws here directly (not via M1JerseyDraw), so it
       needs its own call, after Pack and before the split plan / draw. */
    m1Preflight(data, run);
    /* v3.9.15 (auto-split): the single-call path splits the same way the
       staged panel path does — by driving the staged entries per chunk
       (Pack → Draw → Export), so a chunk failure takes exactly the same
       rollback/restore path as a staged run, and the last chunk's
       Export already returns the aggregate answer. A stage failure
       stops the loop and names the chunk that stopped and how many
       already exported; the earlier chunks' files stand. */
    var runPlan = null;
    try { runPlan = m1SplitPlan(data, run); } catch (ePlanRun) { runPlan = null; }
    if (runPlan && runPlan.needed) {
      /* v3.9.16 (one-sheet-at-a-time): the single-call path tries the
         fresh-document run first — it removes the wall entirely, so the
         order completes unsplit. Only when the one-sheet attempt itself
         fails (fresh-document creation/export) does the run fall back to
         the split loop below; a non-one-sheet failure (a validation
         refusal, a missing design) is returned as-is, not retried as a
         split — splitting cannot fix it. */
      if (m1OneSheetAvailable()) {
        m1Log("Run", "One-sheet-at-a-time: this run needs " + runPlan.totalSheets + " sheet(s) but only " + runPlan.capacity + " fit on Illustrator's canvas at a " + m1FabricWidthIn(data) + " in roll — building each sheet in a fresh document, no split.");
        var osDrawOut = JSON.parse(M1JerseyDraw(jsonStr));
        if (!osDrawOut.ok) {
          if (osDrawOut.oneSheetFailed) {
            m1Log("Run", "One-sheet-at-a-time export failed (" + (osDrawOut.oneSheetFailReason || osDrawOut.message || "?") + ") — falling back to auto-split.");
          } else {
            m1SplitFailStoredRun();
            m1RunGuardFinish(false, run);
            return m1Result(false, "M1 Jersey Engine error: " + (osDrawOut.message || "?"));
          }
        } else {
          var osExpJson = M1JerseyExport(jsonStr);
          var osExpOut = JSON.parse(osExpJson);
          if (!osExpOut.ok) {
            /* The one-sheet Draw succeeded but Export failed: close any
               fresh documents still open (M1_RUN holds the one-sheet
               run — the local `run` here is only the pack), then fall
               back to the split loop, which re-draws the chunks from
               scratch in the source document. The one-sheet files
               already written stand. The drawn-run stash is cleared
               too: the one-sheet Draw's cleanup already removed the
               previous in-source draw, so there is no good run left to
               restore. */
            try { m1CloseOneSheetDocs(M1_RUN); } catch (eCloseOS) {}
            M1_RUN = null; M1_DRAWN_RUN = null;
            m1Log("Run", "One-sheet-at-a-time Export failed (" + (osExpOut.message || "?") + ") — falling back to auto-split.");
          } else {
            m1RunGuardFinish(true, null);
            return osExpJson;
          }
        }
      }
      m1SplitAccReset(runPlan);
      /* v3.10.142 (client > team save folders): seed the accumulator
         with this run's resolved folder, so the split message and the
         chunk run-log copies name the folder the chunks actually wrote
         to. The full-order Pack reset the accumulator before this
         point, so a fresh re-run resolves fresh; the one-sheet Draw
         above reuses this same run object, so a one-sheet fallback
         carries the same folder into the split loop. */
      if (run && run.m1OutDirFsName) M1_SPLIT_ACC.outDirFsName = run.m1OutDirFsName;
      m1Log("Run", "Order split into " + runPlan.chunks.length + " chunks — this run needs " + runPlan.totalSheets + " sheet(s) but only " + runPlan.capacity + " fit on Illustrator's canvas at a " + m1FabricWidthIn(data) + " in roll. Chunks run one after another into the one order folder.");
      var lastExpJson = null;
      for (var rci = 0; rci < runPlan.chunks.length; rci++) {
        var rch = runPlan.chunks[rci];
        var rData = {};
        for (var rk in data) rData[rk] = data[rk];
        rData.roster = data.roster.slice(rch.start, rch.start + rch.count);
        /* v3.9.66 (P0-2, deep audit): the plan's per-chunk copyOffset —
           without it every chunk restarts COPY/MIX numbering at 1, so
           later chunks' remainder files overwrite earlier chunks' files
           on disk while the run reports success. The staged panel path
           (chunkOptsFor) already passes it; only this single-call loop
           dropped it. MIX shares the same field (copyStart.mix), so it
           continues globally too. */
        rData.m1Split = { chunkIndex: rci, chunkCount: runPlan.chunks.length, start: rch.start,
          orderPlayers: runPlan.totalRendered, totalPlayerSheets: runPlan.totalPlayerSheets,
          totalPanels: runPlan.totalPanels, totalAccSheets: runPlan.totalAccSheets,
          copyOffset: rch.copyOffset || { half: 0, full: 0, mix: 0 },
          sheetOffset: rch.sheetOffset, lastChunk: rci === runPlan.chunks.length - 1 };
        m1Log("Run", "Chunk " + (rci + 1) + " of " + runPlan.chunks.length + ": " + rch.rendered + " player(s), " + rch.playerSheets + " sheet(s).");
        var rJson = JSON.stringify(rData);
        var rPackOut = JSON.parse(M1JerseyPack(rJson));
        if (!rPackOut.ok) {
          var rFailPack = "Split run stopped at chunk " + (rci + 1) + " of " + runPlan.chunks.length + " (Pack failed: " + (rPackOut.message || "?") + "). " + (rci > 0 ? rci + " chunk(s) already exported (" + ((M1_SPLIT_ACC && M1_SPLIT_ACC.files) ? M1_SPLIT_ACC.files.length : 0) + " file(s) in the order folder) — those files stand, the rest of the order was not drawn." : "No chunk exported yet.");
          m1Log("Run", "ERROR: " + rFailPack);
          /* v3.9.36 (saved run log + retry-failed): the order folder
             already holds the exported chunks' logs and files — save
             this chunk's per-run log there too, and carry the retry
             block (failed chunk + the same plan) so the panel can resume
             from this chunk instead of re-running the order. */
          try { m1SaveRunLogToOrderFolder(data, runPlan.totalRendered, run && run.m1OutDirFsName); } catch (eSL) {}
          m1SplitFailStoredRun();
          m1RunGuardFinish(false, run);
          return m1Result(false, rFailPack, m1RetryExtra(rci, runPlan));
        }
        var rDrawOut = JSON.parse(M1JerseyDraw(rJson));
        if (!rDrawOut.ok) {
          var rFailDraw = "Split run stopped at chunk " + (rci + 1) + " of " + runPlan.chunks.length + " (Draw failed: " + (rDrawOut.message || "?") + "). " + (rci > 0 ? rci + " chunk(s) already exported (" + ((M1_SPLIT_ACC && M1_SPLIT_ACC.files) ? M1_SPLIT_ACC.files.length : 0) + " file(s) in the order folder) — those files stand, the rest of the order was not drawn." : "No chunk exported yet.");
          m1Log("Run", "ERROR: " + rFailDraw);
          /* v3.9.36 (saved run log + retry-failed): see the Pack branch
             above — same save, same retry block. */
          try { m1SaveRunLogToOrderFolder(data, runPlan.totalRendered, run && run.m1OutDirFsName); } catch (eSL) {}
          m1SplitFailStoredRun();
          m1RunGuardFinish(false, run);
          return m1Result(false, rFailDraw, m1RetryExtra(rci, runPlan));
        }
        var rExpJson = M1JerseyExport(rJson);
        var rExpOut = JSON.parse(rExpJson);
        if (!rExpOut.ok) {
          var rFailExp = "Split run stopped at chunk " + (rci + 1) + " of " + runPlan.chunks.length + " (Export failed: " + (rExpOut.message || "?") + "). " + (rci > 0 ? rci + " chunk(s) already exported (" + ((M1_SPLIT_ACC && M1_SPLIT_ACC.files) ? M1_SPLIT_ACC.files.length : 0) + " file(s) in the order folder) — those files stand, the rest of the order was not drawn." : "No chunk exported yet.");
          m1Log("Run", "ERROR: " + rFailExp);
          /* v3.9.36 (saved run log + retry-failed): see the Pack branch
             above — same save, same retry block. */
          try { m1SaveRunLogToOrderFolder(data, runPlan.totalRendered, run && run.m1OutDirFsName); } catch (eSL) {}
          m1SplitFailStoredRun();
          m1RunGuardFinish(false, run);
          return m1Result(false, rFailExp, m1RetryExtra(rci, runPlan));
        }
        lastExpJson = rExpJson;
      }
      m1RunGuardFinish(true, null);
      return lastExpJson;
    }
    /* v3.9.26 (AOoC): the single-call path takes the same fresh-document
       route as the staged Draw — a fitting order used to draw here with
       m1DrawInternal (artboards.add on the source document), which is
       the exact call that threw AOoC 1095724867 live. When fresh
       documents are available the run draws with m1DrawOneSheet and
       exports with m1ExportOneSheet (the v3.9.25 saveAs export,
       untouched); only a host without documents.add keeps the legacy
       draw + export. The split-needed branch above already tries
       one-sheet first. */
    /* v3.8.79 (S4-M2): the single-call Run draws too, so the drawn-run
       stash must hold its run — otherwise a later failed staged re-run
       would restore an older staged draw whose layers this Run's
       cleanup already deleted. Stash maintenance only; the Run failure
       path below (S4-M3) is untouched. */
    var drawn, exp;
    if (m1OneSheetAvailable()) {
      drawn = m1DrawOneSheet(run);
      M1_DRAWN_RUN = run;
      m1Log("Draw", "app.redraw()…");
      try { app.redraw(); } catch (eR2) { m1Log("Draw", "WARNING: app.redraw() failed (non-fatal): " + eR2.message); }
      try { exp = m1ExportOneSheet(run); } catch (eExpOS) { try { m1CloseOneSheetDocs(run); } catch (eCOS) {} throw eExpOS; }
    } else {
      drawn = m1DrawInternal(run);
      M1_DRAWN_RUN = run;
      m1Log("Draw", "app.redraw()…");
      try { app.redraw(); } catch (eR2b) { m1Log("Draw", "WARNING: app.redraw() failed (non-fatal): " + eR2b.message); }
      exp = m1ExportInternal(run);
    }
    m1Log("Run", "Run finished OK: " + run.renderedPlayers + " player(s), " + run.packed.totalPanels + " panels on " + m1PlayerSheetCount(run.packed.sheets) + " sheet(s)" + (m1RemainderSheetCount(run.packed.sheets) ? " + " + m1RemainderSheetCount(run.packed.sheets) + " remainder sheet(s)" : "") + (run.accessories && run.accessories.sheets > 0 ? " + " + run.accessories.sheets + " accessories sheet(s)" : "") + ", " + run.fabricYd.toFixed(1) + " yd. Exported: " + (exp.exported.join(", ") || "none") + ". Files: " + exp.files.length + "." + m1AccessoriesSummary(run) + m1RemainderSummary(run));
    /* v3.9.36 (saved run log): same copy as M1JerseyExport, here for the
       single-call path (which exports directly, not through
       M1JerseyExport) — after the finish line, silently (T144). */
    var savedLogRun = null;
    try { savedLogRun = m1SaveRunLogToOutput(exp.outDir); } catch (eSL) { savedLogRun = null; }
    m1RunGuardFinish(true, null);
    return '{"ok":true,"message":"' + m1JsonEscape(m1RunMessage(run, exp)) + '","mode":"' + (run.drawMode || "legacy") + '","sheets":' + m1PlayerSheetCount(run.packed.sheets) + ',"accessoriesSheets":' + m1AccessoriesSheetCount(run.packed.sheets) + ',"accessories":' + m1AccessoriesJson(run) + ',"remainderSheets":' + m1RemainderSheetCount(run.packed.sheets) + ',"remainder":' + m1RemainderJson(run) +
      ',"panels":' + run.packed.totalPanels + ',"bloodDrawn":' + (drawn.bloodDrawn || 0) +
      ',"fabricYd":' + run.fabricYd.toFixed(2) +
      ',"renderedPlayers":' + run.renderedPlayers +
      ',"sheetPlayers":' + m1SheetPlayersJson(run) +
      ',"misses":' + m1MissesJson(run.skips) +
      ',"warnings":' + m1WarningsJson() +
      ',"files":' + m1FilesJson(exp.files) +
      ',"reports":' + m1FilesJson(exp.reports || []) +
      (savedLogRun ? ',"logFile":"' + m1JsonEscape(m1BaseName(savedLogRun)) + '","logPath":"' + m1JsonEscape(savedLogRun) + '"' : "") + '}';
  } catch (err) {
    m1Log("Run", "ERROR: " + err.message);
    /* v3.9.36 (saved run log): copy the per-run log next to the outputs
       when the order folder exists (earlier chunks, or the preflight's
       folder) — a file copy only, never a document touch, so the AOoC
       rule above still holds. */
    try { m1SaveRunLogToOrderFolder(data, run ? run.renderedPlayers : null, run ? run.m1OutDirFsName : null); } catch (eSL) {}
    /* v3.8.7 (AOoC): same rule as M1JerseyDraw — no document touches
       after a canvas/artboard failure. v3.8.27 (M3): a validation
       refusal is not a canvas error (m1IsCanvasError excludes it), so
       it takes the rollback branch — a no-op when refused before any
       mutation (a single-call run's pack never drew), and the partial
       new layers/sheet are removed when refused in the loop.
       v3.8.80 (S4-M3): a Run failure BEFORE the first mutation — the
       canvas-fit refusal (m1PlaceSheets runs before the cleanup), a
       validation refusal from the rect pre-check, a locked target
       layer — leaves the previous good draw intact in the document,
       exactly as M1JerseyDraw's pre-mutation branches do, so the
       stored run is restored from M1_DRAWN_RUN instead of discarded:
       Export still works on the previous good run. The stash is
       restored only when it belongs to this document (m1RunIsCurrent)
       — a run drawn on another document is never restored here — and
       when nothing was ever drawn the stored run stays null. A failure
       AFTER the first mutation still takes the old path below: this
       Run's cleanup already deleted the previous draw, so the run and
       the stash are both cleared. A pack-time failure (run is null)
       never reached the M1_RUN assignment, so the stored run is left
       exactly as it was, as in Draw. */
    if (run && !run.m1DrawMutated) {
      M1_RUN = (M1_DRAWN_RUN && m1RunIsCurrent(M1_DRAWN_RUN)) ? M1_DRAWN_RUN : null;
      m1Log("Run", "Run error before any document change — previous good run restored, Export still works on it. Run error path finished — no further Illustrator calls.");
    } else {
      if (run && m1IsCanvasError(err.message)) { M1_RUN = null; m1Log("Run", "Canvas/artboard error — rollback skipped (the document is left untouched)."); }
      else if (run) m1RollbackRun(run);
      /* v3.8.79 (S4-M2): a Run failure after the first mutation means
         this Run's cleanup already deleted the previous draw, so the
         drawn-run stash must not point at it. */
      if (run && run.m1DrawMutated) M1_DRAWN_RUN = null;
      if (run) M1_RUN = null;
    }
    m1RunGuardFinish(false, run);
    return m1Result(false, "M1 Jersey Engine error: " + err.message);
  } finally { m1CoordsRestore(__csPrev); }
}
// ===== SECTION: Lite E. engine (v3.9.95) =====
// ---- v3.9.95 (Lite E., from Md.'s JerseyAutomator guide, steps 6-8) ----
// The Automator's file-copy engine as an EXTRA engine, next to Classic /
// Nesting / Canvas / Max Fill — Md. 2026-11-26 07:15: "Build as an extra
// option in engine side like (Lite E. - button) so that ours keep in side
// and this on in another so that i can compare the outputs." The point:
// the Automator makes one file per player, and it successfully copies the
// design to a new canvas — which M1's cross-document duplicate still
// fails at — so Lite E. runs the same per-player file-copy flow and Md.
// compares its outputs against the nesting run's sheets, side by side,
// in the same run folder.
//   Flow (guide steps 6-8, M1 rules where they differ):
//   prepare: one temp copy of the SAVED master, next to the master
//     (~M1_LITE_TMP_<stamp>.ai, Folder.temp fallback with a warning);
//     the master document is never modified — opening the master path
//     while it is open would return the already-open master itself, so
//     the temp copy is REQUIRED, not optional.
//   per player: open the temp copy (a fresh clone doc), collect the
//     design from the clone (every layer except the template layers and
//     the nesting target layer), set name/number/blood text by contents
//     only (m1SetText — font kept), delete the wrong sleeve pair,
//     scale the whole layout per-axis to the player's size
//     (m1DesignScaleFor + m1ScaleDesignChild, v3.9.43 — NOT the guide's
//     uniform-by-width scale), fit one artboard to the design + 2 cm,
//     save as LITE_<NAME>_<NUMBER>.ai, close the clone.
//   finish: the clone is closed per player (finally), the temp file is
//     removed on EVERY exit path (finally in M1JerseyLiteRun), and the
//     alert setting + the master as active document are restored by the
//     run guard (v3.9.35) — the guide's finishRun, in M1's shape.
//   Differences from the guide, deliberate and stated in the delivery:
//   - the coordinate system is set AND restored in a finally (v3.9.57),
//     never left set the way the guide leaves it;
//   - the sponsor text is NOT changed: M1's roster has no sponsor field,
//     so the sponsor stays the design's own text, the same as
//     Classic/Nesting;
//   - a player with a blood group but no blood frame in the design gets
//     no blood printed (INFO log) — M1 does not invent a blood frame
//     in v1; a player with NO blood has the design's blood frame
//     removed, so the master's group never prints on the wrong player;
//   - the AI save uses a bare IllustratorSaveOptions (the guide's AI
//     embed/pdfCompatible/compressed options are top-5 item #1, queued
//     after the mockup-v6 upgrade — NOT built here);
//   - the text-width >125% warning (top-5 item #2) IS built, v3.10.1:
//     m1SetText measures visibleBounds before/after the write and
//     warns when the new text is over 125% of the original — Lite
//     passes its name/number/blood frames a label, so a long name in
//     a Lite file warns in the Lite log too. v3.10.12 (H-B4): the log
//     was the ONLY place the warning reached — the Lite completion
//     JSON carried no warnings field, so the panel showed a clean
//     success. M1JerseyLiteRun now drains the warnings into a
//     `warnings` field on its return, and the panel shows them;
//   - no per-player retry button in v1: a failed player is listed in the
//     run summary and the run carries on (the guide's Retry-failed is a
//     follow-up).
//   Lite never packs: m1BuildPieces refuses a Lite payload outright, and
//   the panel never sends Lite to Pack/DryRun/Simulate (Simulate
//   overwrites the engine per loop). Lite needs no Read Half/Full done —
//   it re-finds the roles in the clone by name, like the guide — and it
//   does not use the template layer, design mode, ratio tables, or the
//   packing engines. JSON-less safe: no JSON, no Object.keys, no Array
//   indexOf/map.
function m1LiteLayers(doc) {
  var out = [];
  function add(col) {
    if (!col) return;
    for (var i = 0; i < col.length; i++) {
      out.push(col[i]);
      try { if (col[i].layers && col[i].layers.length) add(col[i].layers); } catch (eL) {}
    }
  }
  try { add(doc.layers); } catch (eD) {}
  return out;
}
function m1LiteCollectDesign(doc, excludeNames) {
  /* Top-level items of every layer except the template layers (the
     stored Read copies — analysing them alone already looks like a
     design, so they must never be collected) and the nesting target
     layer (a previous draw sits there). Sublayers are walked too, like
     the guide's layerList. Guides are excluded, like the guide's
     collectTop. Read-only. */
  var out = [];
  var layers = m1LiteLayers(doc);
  for (var i = 0; i < layers.length; i++) {
    var layer = layers[i], nm = "";
    try { nm = layer.name || ""; } catch (eN) {}
    if (nm === m1TemplateLayerName("half") || nm === m1TemplateLayerName("full")) continue;
    var excluded = false;
    for (var e = 0; e < (excludeNames || []).length; e++) if (nm === excludeNames[e]) { excluded = true; break; }
    if (excluded) continue;
    var items = null;
    try { items = layer.pageItems; } catch (eP) {}
    if (!items) continue;
    for (var j = 0; j < items.length; j++) {
      var it = items[j], isGuide = false;
      try { isGuide = (it.typename === "PathItem" && it.guides); } catch (eG) {}
      if (!isGuide) out.push(it);
    }
  }
  return out;
}
function m1LiteFindTextFrames(items) {
  /* The same pick as m1DetectPlaceholders, but returning the FRAME ITEMS
     so the caller can edit them. Name-first with content-wins (v3.9.29 /
     v3.9.72), then the content rules: digits-only number (tallest wins),
     blood group, name nearest above the number (same column) else
     largest. A sponsor line is never the name. */
  var texts = [];
  for (var i = 0; i < items.length; i++) {
    try { m1CollectTexts(items[i], items[i], texts); } catch (eC) {}
  }
  var namedNum = -1, namedName = -1, namedBlood = -1;
  var bloodIdxs134 = [];
  function addBlood134(idx) {
    if (idx < 0) return;
    for (var s134 = 0; s134 < bloodIdxs134.length; s134++) if (bloodIdxs134[s134] === idx) return;
    bloodIdxs134.push(idx);
  }
  function isBlood134(idx) {
    for (var s134b = 0; s134b < bloodIdxs134.length; s134b++) if (bloodIdxs134[s134b] === idx) return true;
    return false;
  }
  /* v3.10.143 (eighth re-pass DRAW P2-1): the name search kept a single frame — a second name frame (front + back, or two frames named the same placeholder) stayed stale while the first was rewritten. Names are collected the same way numbers and bloods already are: every frame carrying the name, de-duplicated, returned as an array the caller rewrites in full. */
  var nameIdxs143 = [];
  function addName143(idx) {
    if (idx < 0) return;
    for (var s143 = 0; s143 < nameIdxs143.length; s143++) if (nameIdxs143[s143] === idx) return;
    nameIdxs143.push(idx);
  }
  function isName143(idx) {
    for (var s143b = 0; s143b < nameIdxs143.length; s143b++) if (nameIdxs143[s143b] === idx) return true;
    return false;
  }
  for (var j = 0; j < texts.length; j++) {
    var nm = null;
    try { nm = texts[j].item ? texts[j].item.name : null; } catch (eN) { nm = null; }
    var cc0 = String(texts[j].contents == null ? "" : texts[j].contents).replace(/^\s+|\s+$/g, "");
    if (!cc0) continue;
    var pr = m1PlaceholderNameRole(nm, texts[j].contents);
    if (pr === "number" && namedNum < 0) namedNum = j;
    else if (pr === "name") { if (namedName < 0) namedName = j; addName143(j); }
    else if (pr === "blood") { if (namedBlood < 0) namedBlood = j; addBlood134(j); }
  }
  var numIdx = namedNum, numH = 0;
  if (numIdx < 0) {
    for (var k = 0; k < texts.length; k++) {
      if (k === namedName || isBlood134(k)) continue;
      var c = String(texts[k].contents == null ? "" : texts[k].contents).replace(/^\s+|\s+$/g, "");
      if (!c) continue;
      if (m1TextRole(c) === "NUMBER" && texts[k].bounds) {
        var h = texts[k].bounds[1] - texts[k].bounds[3];
        if (h > numH) { numH = h; numIdx = k; }
      }
    }
  }
  /* v3.10.139 (seventh re-pass P2-3): the number search took only the
     TALLEST digits-only frame, so a second "33" (a chest/front number,
     or the back number) stayed a name candidate and was rewritten to
     the player name while the real name kept the master's "farhad" —
     and the second number stayed stale. Every digits-only frame is now
     collected (named and content, de-duplicated), all are excluded from
     the name pick, and the caller rewrites all of them — the mirror of
     the v134 blood fix (bloods). The single "number" return stays the
     tallest (or named) frame, so existing callers are unaffected. */
  var numIdxs139 = [];
  function addNum139(idx) {
    if (idx < 0) return;
    for (var s139 = 0; s139 < numIdxs139.length; s139++) if (numIdxs139[s139] === idx) return;
    numIdxs139.push(idx);
  }
  function isNum139(idx) {
    for (var s139b = 0; s139b < numIdxs139.length; s139b++) if (numIdxs139[s139b] === idx) return true;
    return false;
  }
  if (numIdx >= 0) addNum139(numIdx);
  for (var kn139 = 0; kn139 < texts.length; kn139++) {
    if (kn139 === namedName || isBlood134(kn139)) continue;
    var cn139 = String(texts[kn139].contents == null ? "" : texts[kn139].contents).replace(/^\s+|\s+$/g, "");
    if (!cn139) continue;
    if (m1TextRole(cn139) === "NUMBER") addNum139(kn139);
  }
  /* v3.10.134 (fifth re-pass P2-2): the blood search took only the FIRST
     m1NormBlood match, so a second blood frame (a duplicate "A+ve", or
     the back blood when the front blood sits in a body group) stayed a
     name candidate and was rewritten to the player name while the real
     name kept the master's "farhad" — and a bloodless player kept the
     duplicate. Every blood-like frame is now collected (named and
     pattern, de-duplicated), all are excluded from the name pick, and
     the caller rewrites or removes all of them. The search still tests
     the existing normaliser m1NormBlood (it accepts "A+ve"
     and "A POSITIVE", which the raw pattern missed) — no new heuristic. */
  for (var m = 0; m < texts.length; m++) {
    if (m === numIdx || m === namedName) continue;
    var cb = String(texts[m].contents == null ? "" : texts[m].contents);
    if (m1NormBlood(cb)) addBlood134(m);
  }
  var bloodIdx = (bloodIdxs134.length ? bloodIdxs134[0] : -1);
  function isNameCandidate(idx) {
    if (isNum139(idx) || isBlood134(idx)) return false;
    var cc = String(texts[idx].contents == null ? "" : texts[idx].contents).replace(/^\s+|\s+$/g, "");
    if (!cc) return false;
    if (m1TextRole(cc) === "SPONSOR") return false;
    return true;
  }
  var nameIdx = namedName;
  if (nameIdx < 0) {
    if (numIdx >= 0 && texts[numIdx].bounds) {
      var numCx = (texts[numIdx].bounds[0] + texts[numIdx].bounds[2]) / 2;
      var numCy = (texts[numIdx].bounds[1] + texts[numIdx].bounds[3]) / 2, bestGap = 1e9;
      for (var n = 0; n < texts.length; n++) {
        if (!isNameCandidate(n) || !texts[n].bounds) continue;
        var tcx = (texts[n].bounds[0] + texts[n].bounds[2]) / 2;
        var tcy = (texts[n].bounds[1] + texts[n].bounds[3]) / 2;
        if (tcy > numCy && Math.abs(tcx - numCx) < 400) {
          var gap = tcy - numCy;
          if (gap < bestGap) { bestGap = gap; nameIdx = n; }
        }
      }
    }
    if (nameIdx < 0) {
      var maxN = 0;
      for (var q = 0; q < texts.length; q++) {
        if (!isNameCandidate(q) || !texts[q].bounds) continue;
        var ar = (texts[q].bounds[2] - texts[q].bounds[0]) * (texts[q].bounds[1] - texts[q].bounds[3]);
        if (ar > maxN) { maxN = ar; nameIdx = q; }
      }
    }
  }
  /* v3.10.143 (eighth re-pass DRAW P2-1): a content-picked name can also sit twice — the same master name printed on the front and the back. The picked frame is collected first, then every other name candidate carrying the same text, so both copies are rewritten; a different text is never swept in. */
  if (nameIdx >= 0) addName143(nameIdx);
  if (nameIdx >= 0 && texts[nameIdx]) {
    var pickedName143 = String(texts[nameIdx].contents == null ? "" : texts[nameIdx].contents).replace(/^\s+|\s+$/g, "");
    for (var dn143 = 0; dn143 < texts.length; dn143++) {
      if (!isNameCandidate(dn143)) continue;
      var dc143 = String(texts[dn143].contents == null ? "" : texts[dn143].contents).replace(/^\s+|\s+$/g, "");
      if (dc143 === pickedName143) addName143(dn143);
    }
  }
  function frameAt(idx) { return (idx < 0) ? null : texts[idx].item; }
  var bloods134 = [];
  for (var b134 = 0; b134 < bloodIdxs134.length; b134++) bloods134.push(frameAt(bloodIdxs134[b134]));
  var numbers139 = [];
  for (var n139 = 0; n139 < numIdxs139.length; n139++) numbers139.push(frameAt(numIdxs139[n139]));
  var names143 = [];
  for (var nm143 = 0; nm143 < nameIdxs143.length; nm143++) names143.push(frameAt(nameIdxs143[nm143]));
  return { number: frameAt(numIdx), name: frameAt(nameIdx), blood: frameAt(bloodIdx), bloods: bloods134, numbers: numbers139, names: names143 };
}
function m1LiteSleeveLen(role) {
  var r = String(role || "");
  if (r.length >= 5 && r.slice(-5) === "_HALF") return "half";
  if (r.length >= 5 && r.slice(-5) === "_FULL") return "full";
  return null;
}
function m1LiteUnion(items) {
  var u = null;
  for (var i = 0; i < items.length; i++) {
    var b = m1ItemBounds(items[i]);
    if (!b) continue;
    if (!u) u = [b[0], b[1], b[2], b[3]];
    else {
      if (b[0] < u[0]) u[0] = b[0];
      if (b[1] > u[1]) u[1] = b[1];
      if (b[2] > u[2]) u[2] = b[2];
      if (b[3] < u[3]) u[3] = b[3];
    }
  }
  return u;
}
function m1LiteFileStem(player) {
  var nm = m1Clean(player.name || "");
  var num = (player.num == null) ? "" : String(player.num).replace(/^\s+|\s+$/g, "");
  var stem = "LITE_" + nm;
  if (num !== "") stem += "_" + m1Clean(num);
  return stem;
}
function m1LiteFitArtboard(doc, stem, excludeNames) {
  var mg = 2 * 28.346456693; // 2 cm margin, the guide's default (1 cm = 28.346456693 pt)
  var items = m1LiteCollectDesign(doc, excludeNames);
  var U = m1LiteUnion(items);
  if (!U) throw new Error("The copy has no artwork — the artboard cannot be fitted.");
  var wPt = (U[2] - U[0]) + 2 * mg, hPt = (U[1] - U[3]) + 2 * mg;
  if (wPt > M1_CANVAS_PT || hPt > M1_CANVAS_PT) {
    var too = [];
    if (wPt > M1_CANVAS_PT) too.push((wPt / 72).toFixed(1) + " in wide (" + Math.round(wPt) + " pt)");
    if (hPt > M1_CANVAS_PT) too.push((hPt / 72).toFixed(1) + " in tall (" + Math.round(hPt) + " pt)");
    throw new Error("The fitted artboard for this player would be " + too.join(" and ") + " — bigger than Illustrator's canvas of 16,383 pt (227.5 in). The design is too large for this player at this size.");
  }
  for (var i = doc.artboards.length - 1; i > 0; i--) { try { doc.artboards.remove(i); } catch (eR) {} }
  if (!doc.artboards.length) throw new Error("The copy has no artboard to fit.");
  doc.artboards[0].artboardRect = [U[0] - mg, U[1] + mg, U[2] + mg, U[3] - mg];
  try { doc.artboards[0].name = stem; } catch (eN) {}
  var wCm = Math.round(wPt / 28.346456693 * 10) / 10, hCm = Math.round(hPt / 28.346456693 * 10) / 10;
  m1Log("Lite", "Artboard fitted: " + wCm + " x " + hCm + " cm.");
}
function m1LitePreflight(data) {
  /* Guide step 6 preflight, in M1's shape: the master MUST be saved
     (refused, not warned — the temp copy comes from the saved file, so
     an unsaved master would silently ship stale artwork); the output
     folder is the same one a nesting run on this roster would use
     (same client + team folder and same rendered-player total, so the
     Lite files sit next to the nesting sheets for comparison);
     large-canvas source refused
     (v3.9.59); missing fonts warn only; rasters are info only. */
  var doc = null;
  try { if (app.documents.length) doc = app.activeDocument; } catch (eD) { doc = null; }
  if (!doc) throw new Error("No active document open in Illustrator. Open the master design file first, then press START again.");
  var masterFile = null;
  try { masterFile = doc.fullName; } catch (eF) { masterFile = null; }
  var saved = null;
  try { saved = doc.saved; } catch (eS) { saved = null; }
  if (!masterFile || saved === false) throw new Error("Save the master in Illustrator first (Ctrl+S) — Lite E. copies the saved master file, so an unsaved master (or unsaved changes) would not be in the player files.");
  var sf = m1ScaleFactor(doc);
  if (sf !== 1) throw new Error("M1_VALIDATION: This jersey file is a large-canvas document (Illustrator Large Canvas, scale " + sf + "x) — M1 cannot read sizes correctly in a large-canvas file, so the run was refused before anything was drawn. Copy your design into a new regular document (File > New, any size up to 227 in), read the design again, then press START.");
  var totalPlayers = 0;
  var roster = data.roster || [];
  for (var i = 0; i < roster.length; i++) if (!m1PlayerSkip(roster[i], i, data)) totalPlayers++;
  var saveBase = m1ResolveFolder(data.saveFolder);
  if (!saveBase.exists) { try { saveBase.create(); } catch (eB) {} }
  if (!saveBase.exists) throw new Error("Cannot create the output folder: " + saveBase.fsName + " — check the Save Folder path and that the drive is writable, then press START again.");
  /* v3.10.142 (client > team save folders): the nested picked / client
     / team path from m1ResolveOutDir — Lite has no run object, so the
     resolved folder rides on the preflight result (pf.outDir) and the
     run-log copy below takes it as the resolved path. */
  var outDir = m1ResolveOutDir(data, totalPlayers, null);
  m1EnsureOutDir(outDir);
  if (!outDir.exists) throw new Error("Cannot create the output folder: " + outDir.fsName + " — check the Save Folder path and that the drive is writable, then press START again.");
  m1Log("Lite", "Output folder ready: " + outDir.fsName + ".");
  var exclude = ["M1_NESTING"];
  if (data.targetLayer && data.targetLayer !== "M1_NESTING") exclude.push(data.targetLayer);
  var items = m1LiteCollectDesign(doc, exclude);
  var missingFonts = [], seenFonts = {};
  var fontsCheckable = false;
  try { fontsCheckable = !!(app.textFonts && app.textFonts.getByName); } catch (eFC) { fontsCheckable = false; }
  if (fontsCheckable) {
    for (var j = 0; j < items.length; j++) {
      var texts = [];
      try { m1CollectTexts(items[j], items[j], texts); } catch (eCT) { texts = []; }
      for (var t = 0; t < texts.length; t++) {
        var nm = "";
        try { var tf = texts[t].item.textRange.characterAttributes.textFont; if (tf) nm = tf.name || ""; } catch (eF2) { nm = ""; }
        if (!nm || seenFonts[nm]) continue;
        seenFonts[nm] = true;
        var installed = false;
        try { app.textFonts.getByName(nm); installed = true; } catch (eG) { installed = false; }
        if (!installed) missingFonts.push(nm);
      }
    }
  }
  if (missingFonts.length) m1Log("Lite", "WARNING: Font not installed: " + missingFonts.join(", ") + ". Text may look different.");
  var rasterCount = 0;
  try { rasterCount = doc.rasterItems.length; } catch (eR2) {}
  if (rasterCount > 0) m1Log("Lite", rasterCount + " embedded raster image(s) in the master. Each player file will be as heavy, so opening and saving takes a while.");
  return { outDir: outDir, doc: doc, masterFile: masterFile, exclude: exclude };
}
function m1LitePrepareRun(masterFile) {
  /* Guide step 6 prepareRun: the temp copy sits next to the master, so
     linked images with relative paths keep working. Folder.temp is the
     fallback with a warning, exactly like the guide. */
  var ext = ".ai";
  var m = /\.[A-Za-z0-9]+$/.exec(masterFile.name);
  if (m) ext = m[0];
  var stamp = new Date().getTime();
  var tmp = new File(masterFile.parent.fsName + "/~M1_LITE_TMP_" + stamp + ext);
  var ok = false;
  try { ok = masterFile.copy(tmp.fsName); } catch (eC) { ok = false; }
  if (!ok || !tmp.exists) {
    tmp = new File(Folder.temp.fsName + "/M1_LITE_TMP_" + stamp + ext);
    try { ok = masterFile.copy(tmp.fsName); } catch (eC2) { ok = false; }
    if (!ok || !tmp.exists) throw new Error("Could not make a temporary copy of the master — check the drive is writable, then press START again.");
    m1Log("Lite", "WARNING: The temporary copy is in the system temp folder. Linked images with relative paths may show as missing.");
  }
  m1Log("Lite", "Temporary copy ready: " + tmp.fsName + ".");
  return { tmpPath: tmp.fsName };
}
function m1LiteOpenClone(tmpPath) {
  var f = new File(tmpPath);
  if (!f.exists) throw new Error("The temporary copy is missing: " + tmpPath + " — the run stopped before any player file was written.");
  var d = null;
  try { d = app.open(f); } catch (eO) { throw new Error("Could not open the temporary copy of the master: " + eO.message); }
  if (!d) throw new Error("Could not open the temporary copy of the master.");
  return d;
}
function m1LiteApplyPlayer(clone, player, outDir, exclude) {
  /* Guide step 8 applyPlayer, in M1's shape: text, sleeves, scale,
     artboard — in that order, because the resize centre comes from what
     remains after the wrong sleeves are gone, and the artboard fits the
     final size. Only the CLONE is ever touched; the master document is
     never the active document here (the safety check below refuses
     otherwise). */
  var d = null;
  try { d = app.activeDocument; } catch (eA) {}
  if (!d || d !== clone) throw new Error("The working copy is not the active document — the run stopped before touching the master.");
  var layers = m1LiteLayers(clone);
  for (var li = 0; li < layers.length; li++) { try { layers[li].locked = false; } catch (eL) {} }
  var items = m1LiteCollectDesign(clone, exclude);
  if (!items.length) throw new Error("The master has no design artwork outside the template and nesting layers — nothing to copy for this player.");
  try { clone.selection = items; } catch (eSel) { throw new Error("Could not select the design in the copy: " + eSel.message); }
  var a = m1AnalyseSelection(clone);
  if (!a.ok) throw new Error(a.message);
  var tf = m1LiteFindTextFrames(items);
  var nameVal = String(player.name || "");
  var numVal = (player.num == null) ? "" : String(player.num);
  var bloodVal = m1NormBlood(player.blood) || "";
  function unlockFrame(fr) { try { if (fr.locked) fr.locked = false; } catch (eU) {} }
  /* v3.10.143 (eighth re-pass DRAW P2-1): the caller rewrote only the first name frame, so a duplicate kept the master's name beside the player's. Every name frame the finder collected is now rewritten to the roster name — front AND back both show it — the same all-copies treatment the number and blood rewrites already use. */
  var nameFrames143 = (tf.names && tf.names.length) ? tf.names : (tf.name ? [tf.name] : []);
  if (nameFrames143.length) {
    for (var nf143 = 0; nf143 < nameFrames143.length; nf143++) { unlockFrame(nameFrames143[nf143]); m1SetText(nameFrames143[nf143], nameVal, "Player " + (player.name || "?") + " — the name", "Lite"); }
  }
  else m1Log("Lite", "WARNING: No name text found in the design — this file keeps the master's name.");
  /* v3.10.139 (seventh re-pass P2-3): the caller rewrote only the
     tallest number frame, so a duplicate "33" stayed stale (or, when
     the duplicate was tallest, the name was written onto the real
     number frame). Every number frame the finder collected is now
     rewritten to the roster number — front AND back both show it. */
  var numFrames139 = (tf.numbers && tf.numbers.length) ? tf.numbers : (tf.number ? [tf.number] : []);
  if (numFrames139.length) {
    for (var nf139 = 0; nf139 < numFrames139.length; nf139++) { unlockFrame(numFrames139[nf139]); m1SetText(numFrames139[nf139], numVal, "Player " + (player.name || "?") + " — the number", "Lite"); }
  }
  else m1Log("Lite", "WARNING: No number text found in the design — this file keeps the master's number.");
  /* v3.10.134 (fifth re-pass P2-2): the caller rewrote or removed only
     the first blood frame, so a duplicate kept a stale "A+ve" (or, with
     a roster blood, the duplicate was never set). Every blood frame the
     finder collected is now rewritten to the roster blood — front AND
     back both show it — or removed when the player is bloodless. */
  var bloodFrames134 = (tf.bloods && tf.bloods.length) ? tf.bloods : (tf.blood ? [tf.blood] : []);
  if (bloodVal) {
    if (bloodFrames134.length) {
      for (var bf134 = 0; bf134 < bloodFrames134.length; bf134++) { unlockFrame(bloodFrames134[bf134]); m1SetText(bloodFrames134[bf134], bloodVal, "Player " + (player.name || "?") + " — the blood group", "Lite"); }
    }
    else m1Log("Lite", "No blood text found in the design — the blood group was not printed for this player.");
  } else if (bloodFrames134.length) {
    for (var bf134b = 0; bf134b < bloodFrames134.length; bf134b++) {
      try { bloodFrames134[bf134b].remove(); } catch (eR) { m1Log("Lite", "WARNING: Could not remove the blood text: " + eR.message); }
    }
  }
  var needFull = (player.sleeve === "Full");
  var halfN = 0, fullN = 0, unknownN = 0;
  var dropItems = [];
  /* v3.10.122 (re-pass2 P2-3): the body height the grey-zone rule below
     measures an unknown-length sleeve against - the BACK piece, else
     the FRONT. */
  var bodyH = 0;
  for (var bi = 0; bi < a.piecesOut.length; bi++) {
    if ((a.piecesOut[bi].role === "BACK" || a.piecesOut[bi].role === "FRONT") && a.piecesOut[bi].h > bodyH) bodyH = a.piecesOut[bi].h;
  }
  var greyByRatio = false, greyByPlayer = false;
  for (var si = 0; si < a.piecesOut.length; si++) {
    var pc = a.piecesOut[si];
    /* The analysis role carries the kind + side (SLEEVE / L), not the
       length — and piecesOut carries no item, only tpl, the selection
       index (v3.8.15). The length lives in the item's NAME
       (M1_SLEEVE_L_HALF), reached back through the selection Lite set
       just before analysing. Classify from the name first (tolerant),
       falling back to the role, so an un-named sleeve still counts as
       unknown-length. */
    /* v3.10.119 (re-pass P2-2 — wrapped design): piecesOut already carries
       the sleeve length (pc.len, half/full/null) — prefer it, falling back
       to the name reach-back for an unnamed sleeve. The item itself is
       reached through a.effSel (the flattened selection the analysis
       indexed by tpl), falling back to the top-level items, so a sleeve
       nested in one wrapper group is removed from the group, not the
       group itself. For a top-level design effSel holds the same items,
       so behaviour is identical. */
    var pcItem = (pc.tpl != null && a.effSel && a.effSel[pc.tpl]) ? a.effSel[pc.tpl] : ((pc.tpl != null && items[pc.tpl]) ? items[pc.tpl] : null);
    var nm = "";
    try { nm = pcItem ? (pcItem.name || "") : ""; } catch (eNm) {}
    var canon = null;
    try { canon = m1TolerantRole(nm); } catch (eTr) { canon = null; }
    var len = (pc.len === "half" || pc.len === "full") ? pc.len : m1LiteSleeveLen(canon || pc.role);
    /* v3.10.122 (re-pass2 P2-3): a sleeve whose length cannot be told
       apart - no length in its name, and its height sits in the grey
       zone between half and full - must still resolve, or a Full player
       is refused for a design that HAS full sleeves and a Half player
       silently keeps them. Resolve it by its own height against the
       body: at least half the body height counts as full, below that as
       half. With no body piece to measure against, it takes the
       player's own sleeve length instead. Either way it is logged,
       never silent. */
    if (!len && (pc.role === "SLEEVE" || (pc.role && pc.role.indexOf("SLEEVE") === 0))) {
      if (bodyH > 0 && pc.h) { len = (pc.h / bodyH >= 0.5) ? "full" : "half"; greyByRatio = true; }
      else { len = needFull ? "full" : "half"; greyByPlayer = true; }
    }
    if (len === "half") halfN++;
    else if (len === "full") fullN++;
    else if (pc.role === "SLEEVE" || (pc.role && pc.role.indexOf("SLEEVE") === 0)) unknownN++;
    if (len && pcItem && ((needFull && len === "half") || (!needFull && len === "full"))) dropItems.push(pcItem);
  }
  if (greyByRatio) m1Log("Lite", "WARNING: A sleeve in the design has no name and its length could not be told apart - it was counted by its height against the body (at least half the body height counts as a full sleeve).");
  if (greyByPlayer) m1Log("Lite", "WARNING: A sleeve in the design has no name and there is no body piece to measure it against - it was counted as a " + (needFull ? "full" : "half") + " sleeve for this player.");
  var anySleeves = halfN + fullN + unknownN;
  if (anySleeves > 0) {
    var kept = needFull ? fullN : halfN;
    if (kept < 1) throw new Error("This player needs " + (needFull ? "full" : "half") + " sleeves, but the design has none.");
    for (var di = 0; di < dropItems.length; di++) {
      try { try { if (dropItems[di].locked) dropItems[di].locked = false; } catch (eDL) {} dropItems[di].remove(); }
      catch (eDR) { m1Log("Lite", "WARNING: Could not remove a " + (needFull ? "half" : "full") + " sleeve: " + eDR.message); }
    }
    m1Log("Lite", "Sleeves: kept " + (needFull ? "full" : "half") + ", removed the other pair.");
  }
  var det = m1DetectFromPieces(a.piecesOut);
  var sc = m1DesignScaleFor({ detectedSize: det.size, pieces: a.piecesOut }, player.size);
  if (sc.scaled) {
    var live = m1LiteCollectDesign(clone, exclude);
    var U = m1LiteUnion(live);
    if (!U) throw new Error("The copy has no artwork to scale.");
    var pcC = [(U[0] + U[2]) / 2, (U[1] + U[3]) / 2];
    var dg = { dups: {}, scaledByTpl: {} };
    for (var gi = 0; gi < live.length; gi++) dg.dups[gi] = live[gi];
    var fails = 0;
    for (var gj = 0; gj < live.length; gj++) {
      try { m1ScaleDesignChild(dg, gj, sc.fx, sc.fy, pcC, pcC); }
      catch (eS) { fails++; m1Log("Lite", "WARNING: Could not scale an item: " + eS.message); }
    }
    m1Log("Lite", "Scaled to " + player.size + " (" + (Math.round(sc.fx * 1000) / 10) + "% x " + (Math.round(sc.fy * 1000) / 10) + "%)" + (fails ? " — " + fails + " item(s) could not be scaled." : "") + ".");
  } else {
    m1Log("Lite", "Size matches the master" + (sc.master ? " (" + sc.master + ")" : "") + " — no scaling needed (" + sc.reason + ").");
  }
  var stem = m1LiteFileStem(player);
  m1LiteFitArtboard(clone, stem, exclude);
  var saved = m1SaveVectorCopy(clone, outDir, stem, "AI");
  return saved;
}
function M1JerseyLiteRun(jsonStr) {
  m1RunGuardBegin();
  var tmpPath = null;
  try {
    var __csPrev = m1CoordsEnter();
    try {
    /* v3.10.120 (re-pass P3-3, deep check): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer — it goes through m1ParseRunJson now, like the five run entries since v3.10.108. */
    var data = m1ParseRunJson(jsonStr);
    if (m1NormalizeEngine(data) !== "lite") throw new Error("M1JerseyLiteRun is the Lite E. engine — pick Lite E. in the panel to run it. For Classic, Nesting, Canvas or Max Fill, use the normal run instead.");
    m1LogInit(jsonStr, data);
    m1Log("Lite", "Lite E. run started — one file per player, copied from the saved master.");
    /* v3.10.0: Lite saves AI too (one file per player, through
       m1SaveVectorCopy), so it takes the same AI save options as the
       normal run — and logs the same one line per run. */
    m1AiSaveOptsSet(data);
    m1Log("Lite", m1AiSaveLogLine());
    /* v3.10.4: Lite saves AI too (one file per player, through
       m1SaveVectorCopy), so it takes the same outlines option as the
       normal run — and logs the same one line per run. */
    m1OutlineOptsSet(data);
    m1Log("Lite", m1OutlineLogLine());
    m1ValidateRunInput(data);
    var pf = m1LitePreflight(data);
    var prep = m1LitePrepareRun(pf.masterFile);
    tmpPath = prep.tmpPath;
    var files = [], missed = [], done = 0, roster = data.roster || [];
    for (var i = 0; i < roster.length; i++) {
      var p = roster[i];
      var skip = m1PlayerSkip(p, i, data);
      if (skip) { missed.push({ name: p.name || "", num: (p.num == null ? "" : String(p.num)), reason: skip }); continue; }
      if (p.bulk === true) { missed.push({ name: "", num: "", reason: "Bulk copy — Lite E. needs a name and number per player, so bulk copies are not run" }); continue; }
      var tag = (p.name || "?") + " (" + (i + 1) + "/" + roster.length + ")";
      m1Log("Lite", "Player " + (i + 1) + "/" + roster.length + ": " + (p.name || "?") + ", no. " + (p.num == null ? "?" : p.num) + ", " + (p.size || "?") + ", " + (p.sleeve || "Half") + " sleeves.", { player: tag });
      var clone = null;
      try {
        clone = m1LiteOpenClone(tmpPath);
        var saved = m1LiteApplyPlayer(clone, p, pf.outDir, pf.exclude);
        files.push(saved);
        done++;
        m1Log("Lite", "Saved " + saved + ".", { player: tag });
      } catch (ePlayer) {
        missed.push({ name: p.name || "", num: (p.num == null ? "" : String(p.num)), reason: ePlayer.message });
        m1Log("Lite", "ERROR: Player " + (i + 1) + " (" + (p.name || "?") + ") failed: " + ePlayer.message, { player: tag });
      } finally {
        if (clone) { try { clone.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {} clone = null; }
      }
    }
    m1Log("Lite", "Lite E. run finished: " + done + " file(s) saved" + (missed.length ? ", " + missed.length + " missed" : "") + ".");
    /* v3.10.12 (H-B4, Phase 3 fix 5, deep audit 2026-11-27): drain this
       Lite run's width warnings into the completion JSON, the way
       m1DrawSheetInto does for a normal Draw — a long name in a Lite
       file warned only in the log file, so the panel showed a clean
       success and the user shipped a jersey whose name overflows its
       frame. Warn only, as ever: ok stays true, the file still saves,
       nothing is shrunk or refused. The drain clears the list, so a
       second Lite run never re-lists an earlier run's warnings. */
    var liteRunWarnings = { warnings: [] };
    m1DrainTextWidthWarnings(liteRunWarnings);
    var liteWarnJson = [];
    for (var wi = 0; wi < liteRunWarnings.warnings.length; wi++) liteWarnJson.push('"' + m1JsonEscape(liteRunWarnings.warnings[wi]) + '"');
    var out = '{"ok":true,"message":"Lite E. run finished: ' + done + ' file(s) saved' + (missed.length ? ', ' + missed.length + ' missed' : '') + '.","files":' + m1FilesJson(files) + ',"missed":' + m1MissesJson(missed) + ',"renderedPlayers":' + done + ',"warnings":[' + liteWarnJson.join(",") + '],"folder":"' + m1JsonEscape(pf.outDir.fsName) + '"}';
    m1RunGuardFinish(true, null);
    return out;
    } finally {
      /* The temp copy is removed on EVERY exit path — success, failure,
         or a throw mid-player — before the coordinate system is
         restored. A removal failure is a WARNING, never a run failure:
         the player files are already saved by then. */
      if (tmpPath) {
        try {
          var tf = new File(tmpPath);
          if (tf.exists) {
            var removed = false;
            try { removed = tf.remove(); } catch (eRm) { removed = false; }
            if (!removed) m1Log("Lite", "WARNING: Could not remove the temporary copy: " + tmpPath + " — delete it by hand.");
          }
        } catch (eT) {}
      }
    }
  } catch (err) {
    m1Log("Lite", "ERROR: " + err.message);
    try { m1SaveRunLogToOrderFolder(data || null, null, pf && pf.outDir ? pf.outDir.fsName : null); } catch (eSL) {}
    m1RunGuardFinish(false, null);
    return m1Result(false, "Lite E. run error: " + err.message);
  } finally { m1CoordsRestore(__csPrev); }
}
// ===== END SECTION: Lite E. engine (v3.9.95) =====
// ===== END SECTION: Public entry points =====
// ===== SECTION: Crash-log host calls =====
// ---- v3.8.6: crash-log host calls --------------------------------------
// The panel calls M1JerseyLog BEFORE each staged host call, so a crash
// between stages is still recorded on disk. M1JerseyProgress is what the
// live run card polls (in-memory, no file I/O). M1JerseyOpenLog opens the
// log file for the user (the panel cannot open files itself).
function M1JerseyLog(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    /* v3.10.120 (re-pass P3-3, deep check): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer — it goes through m1ParseRunJson now, like the five run entries since v3.10.108. */
    var data = m1ParseRunJson(jsonStr || "{}");
    /* v3.10.127 (third re-pass P3-1): a "null" payload parses to null
       and the data.logging read below leaked the raw V8 TypeError text
       — the same class the five run entries guard since v3.10.103. A
       null payload refuses in plain words here. */
    if (data == null) throw new Error("No log data — the payload was empty.");
    if (data.logging === false) { M1_LOG_ENABLED = false; return '{"ok":true,"enabled":false,"path":null}'; }
    M1_LOG_ENABLED = true;
    m1Log(data.stage || "Panel", data.text || "");
    return '{"ok":true,"enabled":true,"path":"' + m1JsonEscape(M1_LOG_PATH || "") + '","fallback":' + (M1_LOG_FALLBACK ? "true" : "false") + '}';
  } catch (err) { return m1Result(false, "Log error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// v3.9.36 (saved run log): the panel calls this when a run is stopped
// between stages (Cancel at a Step-by-step / Manual Review confirm —
// stopRun), so the current per-run log is saved next to the outputs even
// though no Export ran for this chunk. It is deliberately NOT called
// from finish() after an error: the v3.8.7 AOoC rule is that finish()
// makes no further host calls after a Draw error, and the host already
// saves the log on its own failure paths (Pack/Draw/Export/Run catches
// + the split-loop stops). A payload without a run log, or an order
// folder that does not exist yet, answers ok:false with a plain message
// — never a throw — so the panel can ignore it safely.
function M1JerseySaveRunLog(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    /* v3.10.122 (re-pass2 P3-1): this entry parsed its payload with a raw JSON.parse, so garbage leaked the V8 SyntaxError text into the answer - it goes through m1ParseRunJson now, like the other entries. */
    var data = m1ParseRunJson(jsonStr || "{}");
    if (!M1_LOG_RUN_PATH) return m1Result(false, "No run log to save yet — no run has started.");
    /* v3.10.142 (client > team save folders): the stored run's folder,
     when the run was preflighted (Export wrote there) — but ONLY when
     this payload IS that run (same root, client, folder and player
     total). A save-log call for a different order must fresh-resolve
     inside the function, so a never-created folder still answers
     ok:false (T384); else the accumulator / fresh-resolve fallbacks
     inside the function. */
  var runData = (M1_RUN && M1_RUN.data) || null;
  var sameRun = !!runData &&
    String(data.saveFolder || "") === String(runData.saveFolder || "") &&
    String(data.client || "") === String(runData.client || "") &&
    String(data.folder || "") === String(runData.folder || "") &&
    ((data.m1Split && data.m1Split.orderPlayers) || (data.roster || []).length) ===
    ((runData.m1Split && runData.m1Split.orderPlayers) || (runData.roster || []).length);
  var saved = m1SaveRunLogToOrderFolder(data, null, sameRun ? M1_RUN.m1OutDirFsName : null);
    if (!saved) return m1Result(false, "Run log not saved — the output folder does not exist yet (no chunk exported). The log is still on the Desktop.");
    return '{"ok":true,"path":"' + m1JsonEscape(saved) + '","message":"Run log saved: ' + m1JsonEscape(saved) + '"}';
  } catch (err) { return m1Result(false, "Save log error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyProgress(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    var last = M1_LAST_PROGRESS;
    var lastJson = last ? ('{"stage":"' + m1JsonEscape(last.stage) + '","text":"' + m1JsonEscape(last.text) + '","stamp":"' + m1JsonEscape(last.stamp) + '","sheet":' + (last.sheet || 0) + ',"totalSheets":' + (last.totalSheets || 0) + ',"player":"' + m1JsonEscape(last.player || "") + '"}') : "null";
    /* v3.8.7 (LOGGER): runPath is this run's own file; logOk is false
       when a write's self-check failed (the run is still saved in the
       per-run file — the panel shows that on the run card).
       v3.9.32 (logging, test 2): report main-file and per-run-file health
       separately, not one logOk bit — mainOk is the last main write's
       result (null before any write), runOk the last per-run write's
       result (null with no per-run file), runLive is true only once a
       per-run write has succeeded AFTER a main write failed. Main-failed
       (mainOk false, runOk true) and both-failed (both false) are
       different states, and the panel must tell them apart. */
    return '{"ok":true,"enabled":' + (M1_LOG_ENABLED ? "true" : "false") + ',"path":"' + m1JsonEscape(M1_LOG_PATH || "") + '","runPath":"' + m1JsonEscape(M1_LOG_RUN_PATH || "") + '","logOk":' + (!M1_LOG_SELFCHECK_FAILED ? "true" : "false") + ',"mainOk":' + (M1_LOG_MAIN_OK === null ? "null" : (M1_LOG_MAIN_OK ? "true" : "false")) + ',"runOk":' + (M1_LOG_RUN_OK === null ? "null" : (M1_LOG_RUN_OK ? "true" : "false")) + ',"runLive":' + (M1_LOG_RUN_LIVE ? "true" : "false") + ',"last":' + lastJson + '}';
  } catch (err) { return m1Result(false, "Progress error: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
function M1JerseyOpenLog(jsonStr) {
  try {
    var __csPrev = m1CoordsEnter();
    if (!M1_LOG_PATH) m1LogResolvePath();
    /* v3.8.7 (LOGGER): open the single appended file Md. knows; if it
       is dead (self-check failed), open this run's own file instead.
       v3.9.32 (logging, test 2): fall back to the per-run file ONLY when
       it is provably receiving lines (runLive — a per-run write succeeded
       after a main failure). When both files failed, the per-run file
       holds nothing, so opening it would show an empty or missing file;
       the main file is opened instead. */
    var openPath = M1_LOG_PATH;
    if (M1_LOG_SELFCHECK_FAILED && M1_LOG_RUN_LIVE && M1_LOG_RUN_PATH) openPath = M1_LOG_RUN_PATH;
    if (!openPath) return m1Result(false, "No log file location could be found (Desktop and Documents are both unreachable).");
    var f = new File(openPath);
    if (!f.exists) {
      // No run has logged yet — create the file with a header so there is
      // something to open, instead of failing.
      m1Log("Run", "M1 Jersey Engine v3.10.147 — crash log opened (no run logged yet).");
    }
    try { f.execute(); } catch (eX) {
      // Some systems will not execute a .txt — open its folder instead.
      var folder = new Folder(openPath.substring(0, openPath.lastIndexOf("/")));
      folder.execute();
      return '{"ok":true,"path":"' + m1JsonEscape(openPath) + '","message":"Log folder opened: ' + m1JsonEscape(openPath) + '"}';
    }
    return '{"ok":true,"path":"' + m1JsonEscape(openPath) + '","message":"Crash log opened: ' + m1JsonEscape(openPath) + '"}';
  } catch (err) { return m1Result(false, "Could not open the crash log: " + err.message); } finally { m1CoordsRestore(__csPrev); }
}
// ===== END SECTION: Crash-log host calls =====
