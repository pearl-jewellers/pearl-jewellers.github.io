// Fallback updater run by GitHub Actions: writes rates.json from pearl.webbyz.com
// (set HTML_FILE=path to parse a saved copy of the page instead of fetching)
import { writeFileSync, readFileSync } from "node:fs";
const html = process.env.HTML_FILE
  ? readFileSync(process.env.HTML_FILE, "utf8")
  : await (await fetch("https://pearl.webbyz.com/")).text();
const num = re => { const m = html.match(re); return m ? Number(m[1].replace(/,/g, "")) : null; };
const g1 = num(/1 Gram[^<]*<\/div>\s*<div class="gold-tile-price">\s*₹\s*([\d,]+)/);
const g8 = num(/8 Grams[^<]*<\/div>\s*<div class="gold-tile-price">\s*₹\s*([\d,]+)/);
if (!g1 || !g8) { console.error("parse failed"); process.exit(1); }
const ch = html.match(/<span class="rate-diff-badge">\s*([↑↓][^<]*)<\/span>/);
// page shows e.g. "01 Jan 2027"; normalise to DD-MM-YYYY
const dt = html.match(/fa-clock[^>]*><\/i>\s*(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/);
const mi = dt ? ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"].indexOf(dt[2].toLowerCase()) : -1;
const date = dt && mi >= 0 ? `${dt[1].padStart(2, "0")}-${String(mi + 1).padStart(2, "0")}-${dt[3]}` : "";
const next = { g1, g8, change: ch ? ch[1].trim() : "", date };
next.updated = new Date().toISOString(); // time of this refresh, bumped on every run
writeFileSync("rates.json", JSON.stringify(next) + "\n");
console.log({ g1, g8 });
