// Puts the page together: one HTML file, with nothing loaded from anywhere else.
import fs from "node:fs";
import {imageops, lab} from "./diagrams.mjs";
import {TOLD} from "./told.mjs";
const here = new URL("./", import.meta.url), read = f => fs.readFileSync(new URL(f, here), "utf8"), b64 = f => fs.readFileSync(new URL("../node_modules/" + f, here)).toString("base64");
const FONTS = `@font-face{font-family:Bricolage;font-weight:200 800;font-display:block;src:url(data:font/woff2;base64,${b64("@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2")}) format("woff2")}@font-face{font-family:Casc;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${b64("@fontsource/cascadia-mono/files/cascadia-mono-latin-400-normal.woff2")}) format("woff2")}`;
const base = JSON.parse(read("data/games.json")), used = JSON.parse(read("data/used.json")), means = {}; for (const [, c, w] of base.clues) if (!c.includes(" ")) means[c] ??= w[0];
const DATA = {...JSON.parse(read("data/threads.json")), days: base.days.map(({d, t, o, w, p, m}) => ({d, t, o, w, p, m})), words: Object.entries(used).sort().map(([w, n]) => `${w},${n}${means[w] || ""}`).join(";"), perNight: JSON.parse(read("data/per_night.json")), told: TOLD, rounds: JSON.parse(read("data/rounds.json"))};
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#071a2b"/><g fill="none" stroke-width="3.500" stroke-linecap="round"><path d="M8 46C18 20 46 20 56 46" stroke="#35c3dc"/><path d="M12 52C22 33 42 33 52 52" stroke="#8b7bff"/></g><g fill="#fff"><circle cx="22" cy="31" r="4"/><circle cx="42" cy="31" r="4"/><circle cx="32" cy="38" r="4.500" fill="#e97ccb"/></g></svg>`;
const put = {FONTS, CSS: read("style.css"), IMAGEOPS: imageops(), LAB: lab(), ICON: "data:image/svg+xml," + encodeURIComponent(icon)};
const out = read("page.html").replace(/\{\{([A-Z]+)\}\}/g, (_, k) => put[k] ?? (() => { throw Error("no " + k); })()).replace("/*DATA*/null", () => JSON.stringify(DATA).replace(/</g, "\\u003c")).replace("/*LOOM*/", () => read("loom.js")).replace("/*APP*/", () => read("app.js"));
fs.writeFileSync(new URL("../index.html", here), out); console.log("index.html", (out.length/1024).toFixed(0), "KB");
