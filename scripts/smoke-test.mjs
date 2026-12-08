import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("app.js", "utf8");
const sw = readFileSync("sw.js", "utf8");
const css = readFileSync("styles.css", "utf8");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, "Duplicate HTML id attributes found");

const dynamicIds = new Set(["applyCommand"]);
const refs = [...js.matchAll(/\$\(["']([^"']+)["']\)/g)].map((m) => m[1]);
const missing = [...new Set(refs.filter((id) => !ids.includes(id) && !dynamicIds.has(id)))];
assert.deepEqual(missing, [], "JavaScript references missing DOM ids");

for (const path of [
  "manifest.webmanifest", "icon.svg", "docs/USER_GUIDE_DRAFT.md",
  "docs/TERMS_OF_SERVICE_DRAFT.md", "docs/PRIVACY_POLICY_DRAFT.md",
  "docs/REFUND_POLICY_DRAFT.md"
]) assert.ok(existsSync(path), "Missing referenced asset: " + path);

assert.match(html, /app\.js\?v=1\.0\.0/);
assert.match(html, /styles\.css\?v=1\.0\.0/);
assert.match(js, /MRX_APP_VERSION="1\.0\.0"/);
assert.match(js, /function saveLocalBackup/);
assert.match(js, /function restoreLocalBackup/);
assert.ok(!html.includes("Скачать резервную копию") && !js.includes("downloadMrxSnapshot"), "File download backup UI must stay removed");
assert.match(js, /backupPersonalData\(\)/);
assert.match(sw, /mrx-shift-v18/);
assert.ok(css.includes(".profile-panel") && css.includes(".finance-panel"), "Profile/finance styles missing");

console.log("MRX Shift smoke checks passed:", ids.length, "unique HTML ids,", refs.length, "DOM references.");
