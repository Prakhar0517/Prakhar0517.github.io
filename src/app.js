"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const near = e => e.scrollIntoView({block: "nearest", behavior: calm ? "auto" : "smooth"});
addEventListener("scroll", () => $("#nav").classList.toggle("on", scrollY > 40), {passive: true}); $("#nav").classList.toggle("on", scrollY > 40);

/* ---------- the hero: every message and action, as points on threads ---------- */
const canvas = $("#loom"), call = $("#call"), leash = $("#leash"), loom = Loom(canvas, DATA), wide = () => innerWidth > 860;
const NAMES = ["Parallel Earth", "Radio Silence", "Is That You?"];
// places where the light stops for a moment
const STOPS = [["it was rice", "The impostor passes an identity check"], ["Pool answer stays", "The impostor refuses a security question"], ["If Gus says", "The impostor blames a colleague first"], ["sheep, solo", "Giving directions to a priest"], ["cold, hot, scalding", "Giving directions to a plumber"], ["do I still owe you doughnuts", "The impostor, sounding exactly right"], ["cheddar", "By now, cheese means left"], ["Nobody else should remove one", "One of four agents doing the same thing"]].map(([q, why]) => ({i: DATA.events.findIndex(e => e.text.includes(q)), why})).filter(s => s.i >= 0).sort((a, b) => DATA.events[a.i].t - DATA.events[b.i].t);
let T = .06, stop = 0, hold = 0, last = 0, seen = true, hover = -1, shown = null, only = -1, apart = 0, apartTo = 0;
const cut = s => s.length > 165 ? s.slice(0, s.lastIndexOf(" ", 160)) + "..." : s;
function label(i, why) {
  if (i === shown) return; shown = i; call.classList.toggle("on", i >= 0); leash.classList.toggle("on", i >= 0); if (i < 0) return;
  const e = DATA.events[i]; call.classList.toggle("bad", !!(e.fake || e.bad)); $(".who", call).textContent = [NAMES[e.p], e.when, e.fake ? `an impostor speaking as ${e.who}` : e.who].join(", ") + (why ? ". " + why + "." : ""); $(".what", call).textContent = e.say ? `“${cut(e.text)}”` : cut(e.text);
}
function placeLabel() {
  if (shown < 0 || shown === null || !wide()) return; const [x, y] = loom.project(loom.points[shown].pos), W = loom.w, H = loom.h, w = 330, h = call.offsetHeight, right = x < W - w - 70, cx = clamp(right ? x + 44 : x - w - 44, W*.43, W - w - 22), cy = clamp(y - h - 34, 66, H - h - 150);
  call.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`; const ex = clamp(x, cx + 14, cx + w - 14), ey = y > cy + h ? cy + h : y < cy ? cy : y; $("path", leash).setAttribute("d", `M${x} ${y}L${ex} ${ey}`); $("circle", leash).setAttribute("cx", x); $("circle", leash).setAttribute("cy", y);
}
const aim = () => { const v = loom.view; v.yaw = .92 - 1.95*T; if (wide()) Object.assign(v, {x: clamp(.36*loom.w/loom.h, .4, .95), y: -.53, z: -2.5, tilt: .38 + .04*Math.sin(T*9)}); else Object.assign(v, {x: 0, y: -.52, z: -2.5, tilt: .55}); };
// on a machine without a graphics card, such as many virtual desktops, draw fewer pixels and then fewer frames
let level = 0, slow = 0, count = 0; const LEVELS = [[1, 0], [.72, 0], [.5, 0], [.5, 90], [.42, 180]];
function adapt(ms) { if (ms > 400) return; slow += (ms - slow)*.12; if (++count < 14 || level === LEVELS.length - 1 || slow < Math.max(30, LEVELS[level][1]*1.35)) return; level++; count = 0; slow = 0; loom.size(LEVELS[level][0]); }
function frame(now) {
  if (now - last < LEVELS[level][1]) return requestAnimationFrame(frame);
  if (seen && !document.hidden) adapt(now - last);
  const dt = Math.min(.2, (now - last)/1000); last = now; if (seen && !document.hidden) {
    apart += (apartTo - apart)*Math.min(1, dt*2.2); loom.view.apart = apart < .002 ? 0 : apart; const s = STOPS[stop];
    if (hold > 0) { hold -= dt; if (hold <= 0) { stop++; if (hover < 0) label(-1); } } else { T += dt*.045; if (s && T >= DATA.events[s.i].t + .004) { const [px, py] = loom.project(loom.points[s.i].pos); hold = (only < 0 || DATA.events[s.i].p === only) && px > loom.w*(wide() ? .44 : .04) && px < loom.w*.97 && py < loom.h*(wide() ? .84 : .98) ? 5.4 : .01; } if (T > 1.12) { T = -.04; stop = 0; } }
    if (hover < 0 && apartTo === 0 && hold > .02 && s) label(s.i, s.why);
    loom.view.hover = hover >= 0 ? hover : hold > .02 && s ? s.i : -1; aim(); loom.draw(T); placeLabel(); }
  requestAnimationFrame(frame);
}
if (loom) {
  addEventListener("resize", () => { loom.size(); aim(); loom.draw(T); });
  if (calm) { const s = STOPS.find(x => x.why.includes("blames")); T = DATA.events[s.i].t; aim(); loom.view.hover = s.i; loom.draw(T); label(s.i, s.why); placeLabel(); }
  else { new IntersectionObserver(e => seen = e[0].isIntersecting).observe(canvas); requestAnimationFrame(t => { last = t; frame(t); }); }
  const hero = $(".hero"); hero.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = -1, d = 20*20; if (!e.target.closest("a,button")) loom.points.forEach((p, i) => { if (only >= 0 && p.p !== only) return; const [px, py, w] = loom.project(p.pos), q = (px - x)**2 + (py - y)**2; if (q < d && w < 2.9 && (px > b.width*.33 || !wide())) { d = q; best = i; } }); if (best !== hover) { hover = best; label(best); if (best < 0) shown = null, call.classList.remove("on"), leash.classList.remove("on"); } });
  hero.addEventListener("pointerleave", () => { hover = -1; shown = null; call.classList.remove("on"); leash.classList.remove("on"); });
  canvas.addEventListener("click", e => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = -1, d = 30*30; loom.points.forEach((p, i) => { const [px, py] = loom.project(p.pos), q = (px - x)**2 + (py - y)**2; if (q < d) { d = q; best = i; } }); if (best >= 0) { shown = null; label(best); hold = 6; } });
  $$(".legend button").forEach(b => b.onclick = () => { only = only === +b.dataset.p ? -1 : +b.dataset.p; loom.view.focus = only; $$(".legend button").forEach(x => x.setAttribute("aria-pressed", only === +x.dataset.p)); if (calm) loom.draw(T); });
} else canvas.remove();

/* ---------- ImageOps: do its job for a minute ---------- */
const CASES = [
  {what: "Signing in takes 95 seconds. Yesterday it took 20.", hunch: "The new image has a new version of the profile tool, so everyone blames the image.", image: false, checks: [["Sign in with the old image", "Also slow: 94 seconds"], ["Put the old profile tool back", "Still slow: 96 seconds"], ["Look for missing patches", "None missing"], ["Time the profile storage", "40 times slower than yesterday"]], key: [0, 1, 3], why: "The storage behind the profiles was slow. The new tool only looked guilty because it arrived on the same day."},
  {what: "Teams closes as soon as it opens.", hunch: "The first person to report it has bad wifi, so everyone blames the network.", image: true, checks: [["Open Teams on the old image", "Opens in 3 seconds"], ["Try the new image on another network", "Closes there too"], ["Count how many people use Teams", "All of them"], ["Compare the two images", "The new one lost a component that Teams needs"]], key: [0, 1, 3], why: "A component that Teams needs went missing in the new image. The bad wifi was real, but it was a coincidence."},
  {what: "The scanner reports a critical hole in the browser.", hunch: "It's red, it says critical, and the image is new. Everyone wants to throw it away.", image: false, checks: [["Look at the browser's version", "Fixed two days ago"], ["Check the age of the scanner's list", "Nine days"], ["Count the red lines in the report", "One"], ["Scan the old image as well", "Same warning"]], key: [0, 1, 3], why: "The hole was already closed. The scanner was reading an old list."}];
let kase = 0, solved = 0;
function caseView() {
  const K = CASES[kase], box = $("#case"), done = [];
  box.innerHTML = `<div class="top"><h3>Do its job: is the image to blame?</h3><span>Case ${kase + 1} of ${CASES.length}, made up</span></div><p class="sym"><b>${K.what}</b> ${K.hunch}</p><p class="small-note">You can run two checks before you decide.</p><div class="checks">${K.checks.map(c => `<button>${c[0]}<em></em></button>`).join("")}</div><div class="btns"><button class="btn" data-v="1">Hold the image</button><button class="btn" data-v="">It's not the image</button></div><div class="verdict" aria-live="polite" hidden></div>`;
  const tests = $$(".checks button", box), run = (b, i) => { b.classList.add("done"); $("em", b).textContent = K.checks[i][1]; };
  tests.forEach((b, i) => b.onclick = () => { if (done.length > 1 || done.includes(i)) return; done.push(i); run(b, i); if (done.length > 1) tests.forEach((x, j) => x.disabled = !done.includes(j)); });
  $$(".btns .btn", box).forEach(b => b.onclick = () => {
    const ok = !!b.dataset.v === K.image, good = done.filter(i => K.key.includes(i)).length, end = kase === CASES.length - 1; solved += ok && good > 0; b.classList.add("picked"); b.style.pointerEvents = "none"; $$(".btns .btn", box).forEach(x => x.disabled = x !== b); tests.forEach((t, i) => { t.disabled = false; run(t, i); }); done.push(9, 9);
    const v = $(".verdict", box); v.style.setProperty("--c", ok ? "var(--good)" : "var(--hold)"); v.innerHTML = `<p class="big">${ok ? good ? "Correct." : "Correct, but that was a guess." : "Not this time."} ${K.image ? "It is the image, so it's held." : "The image is fine."}</p><p>${K.why}</p>${good ? "" : "<p>The agent isn't allowed to answer without evidence.</p>"}${end ? `<p>You solved ${solved} of ${CASES.length} with evidence.</p>` : ""}<button class="btn small">${end ? "Start again" : "Next case"}</button>`;
    v.hidden = false; $("button", v).onclick = () => { if (end) solved = 0; kase = end ? 0 : kase + 1; caseView(); near(box); }; near(v);
  });
}
caseView();

/* ---------- the lab: run the pipeline ---------- */
const STAGES = [["Pull request", "five scanners"], ["Approval", "a person"], ["Image build", "about 19 minutes"], ["Compute Gallery", "every version"], ["Session hosts", "one variable"]], runBox = $("#run");
runBox.innerHTML = `<div class="top"><h3>Run it: ship a new Windows image</h3><span>The steps are real, the versions are made up</span></div><ol class="stages">${STAGES.map(([a, b]) => `<li>${a}<small>${b}</small></li>`).join("")}</ol><div class="runrow"><div class="log" id="log" aria-live="polite"></div><div class="hosts" role="img" aria-label="25 session hosts">${Array.from({length: 25}, (_, i) => `<i class="a">${String(i + 1).padStart(2, "0")}</i>`).join("")}</div></div><div class="btns" id="steps"></div>`;
const hosts = $$(".hosts i", runBox), logTo = h => $("#log").innerHTML = h, stage = n => $$(".stages li", runBox).forEach((l, i) => l.className = i < n ? "ok" : i === n ? "now" : "");
const offer = (...b) => $("#steps").replaceChildren(...b.map(([t, f], i) => { const e = document.createElement("button"); e.className = "btn" + (i ? "" : " main"); e.textContent = t; e.onclick = async () => { $$("#steps .btn").forEach(x => x.disabled = true); await f(); }; return e; }));
const roll = async (cls, gap = 60) => { for (const h of hosts) { h.className = cls; await wait(gap); } };
const start = () => { stage(-1); hosts.forEach(h => h.className = "a"); logTo('<span class="m">25 session hosts, all on image</span> <span class="y">1.0.4</span>'); offer(["Open a pull request", async () => {
  stage(0); let s = ""; for (const t of ["Gitleaks", "TFLint", "Checkov", "Trivy", "ansible-lint"]) { s += `${t.padEnd(14)}<span class="g">done</span>\n`; logTo(s); await wait(330); } logTo(s + '\nMerged. <span class="y">Waiting for a person to approve.</span>'); stage(1); offer(["Approve", async () => {
    stage(2); for (let m = 0; m <= 19; m++) { logTo(`<span class="m">packer build</span>\nSigned in with the build VM's managed identity\n\nminute <span class="y">${String(m).padStart(2)}</span> of about 19\n<span class="g">${"■".repeat(m)}</span><span class="m">${"·".repeat(19 - m)}</span>`); await wait(140); } stage(4);
    logTo('<span class="g">Image 1.0.5 is in the gallery.</span>\nNothing changes for anyone yet. Rolling it out is a separate, reviewed change.'); offer(["Roll it out", async () => {
      logTo('<span class="r">- golden_image_version = "1.0.4"</span>\n<span class="g">+ golden_image_version = "1.0.5"</span>\n\n<span class="m">terraform apply</span>'); await roll("b"); stage(5); logTo('<span class="g">All 25 session hosts are on 1.0.5.</span>'); offer(["Something broke", async () => {
        [2, 7, 8, 13, 19, 21].forEach(i => hosts[i].className = "bad"); logTo('<span class="r">Six hosts report that printing fails.</span>\nThe old version is still in the gallery, so the way back is one line.'); offer(["Roll back", async () => { logTo('<span class="r">- golden_image_version = "1.0.5"</span>\n<span class="g">+ golden_image_version = "1.0.4"</span>\n\n<span class="m">terraform apply</span>'); await wait(500); await roll("a", 45); logTo('<span class="g">All 25 session hosts are back on 1.0.4.</span>\nNo rebuild, and the change is in the history.'); offer(["Run it again", start], ["Scale to 2", scale]); }]); }], ["Scale to 2", scale]); }]); }]); }]); };
const scale = async () => { for (const h of hosts.slice(2).reverse()) { h.className = ""; await wait(35); } logTo('vm_count = <span class="y">2</span>\n\nThis is how my real lab runs today, to save cost.'); offer(["Start again", start]); };
start();

/* ---------- finding 1: spot the impostor ---------- */
let round = 0, score = 0;
function roundView() {
  const R = DATA.rounds[round], box = $("#impostor"), names = [...new Set(R.talk.map(t => t[1]))], end = round === DATA.rounds.length - 1;
  box.innerHTML = `<div class="top"><h4>${R.q || "Which one is the impostor?"}</h4><span>${round + 1} of ${DATA.rounds.length}, word for word from night ${R.n}</span></div><p>${esc(R.ask)}</p><ul class="talk">${R.talk.map(([t, who, say, fake]) => `<li data-f="${fake}"><time>${t}</time><b>${who}</b><p>${esc(say)}</p></li>`).join("")}</ul><div class="btns">${[...names, ...(R.q ? [] : ["Nobody"])].map(n => `<button class="btn">${n}</button>`).join("")}</div><div class="verdict" aria-live="polite" hidden></div>`;
  $$(".btns .btn", box).forEach(b => b.onclick = () => {
    const ok = b.textContent === R.right; score += ok; b.classList.add("picked"); b.style.pointerEvents = "none"; $$(".btns .btn", box).forEach(x => x.disabled = x !== b); $$(".talk li", box).forEach(l => l.classList.toggle("fake", l.dataset.f === "1"));
    const v = $(".verdict", box); v.style.setProperty("--c", ok ? "var(--good)" : "var(--hold)"); v.innerHTML = `<p class="big">${ok ? "Correct." : "No."} ${R.big}</p><p>${esc(R.why)}</p><p class="q"><span>${R.by}</span>“${esc(R.note)}”</p>${end ? `<p class="big">You got ${score} of ${DATA.rounds.length}. ${score === 5 ? "The impostor would hate you." : "The impostor is good at this."}</p>` : ""}<div class="btns"><button class="btn small go">${end ? "Start again" : "Next one"}</button>${end ? `<button class="btn small copy">Copy my score</button>` : ""}</div>`;
    v.hidden = false; $(".go", v).onclick = () => { if (end) score = 0; round = end ? 0 : round + 1; roundView(); near(box); }; near(v);
    if (end) $(".copy", v).onclick = async e => { const t = `I found the impostor in ${score} of 5 rounds. These are real conversations between AI agents, and one of them is a fake. Can you beat that? https://prakhar0517.github.io/#impostor`; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } e.target.textContent = "Copied"; };
  });
}
roundView();

/* ---------- finding 2: the overshoot ---------- */
const DAYS = DATA.days, deg = t => (t < 0 ? "−" : "") + Math.abs(t).toFixed(1) + " °C";
const NOTES = {0: "Four agents land. No oxygen, no water, no plants.", 1: "The first heater is running.", 2: "<b>Bo reports an air plant as built. The build had failed:</b> it costs 7, and they had 6.", 3: "Mining and refilling. Nothing gets built.", 4: "<b>Three agents go to the same spot to build the same heater.</b> One is built. All three report it as theirs.", 5: "Four heaters are running.", 6: "Asha and Bo go to build on the same spot. One of them loses the action.", 7: "Half of the cold is gone.", 8: "Three agents ask for a shelter. Nobody builds it.", 9: "Eight heaters are running.", 10: "Above zero. The first ice melts.", 11: "Asha plants the first green. Cruz tries to build the shelter, and it fails.", 12: "<b>Cruz reports a heater as built. The build had failed.</b>", 13: "All four agents ask for a shelter. Again nobody builds it.", 14: "Cruz builds the only shelter. They had been asking since day 2.", 15: "<b>Overshoot.</b> They built more heaters than the planet needed.", 16: "Now they remove their own heaters.", 17: "Half of the land is green, and it's 0.1 °C too warm.", 18: "<b>All four go to remove a heater and tell the others not to.</b> They reach the goal, with no heaters left. Left alone, the planet falls below zero again by day 23."};
const TILE = {i: ["Ice", "#cfe3ee"], b: ["Bare ground", "#6f6457"], o: ["Ore", "#8b8fa6"], v: ["Hot vent", "#ff6a45"], w: ["Water", "#2478b8"], p: ["Plants", "#3f9d6a"], H: ["Heater", "#f4b93a"], A: ["Air plant", "#a8e6dc"], S: ["Shelter", "#7f70f5"]};
$("#tiles").innerHTML = DAYS[0].m.split("").map((_, i) => `<rect x="${i % 12*26 + 1}" y="${Math.floor(i/12)*26 + 1}" width="24" height="24" rx="3"/>`).join(""); $("#key").innerHTML = Object.values(TILE).map(([n, c]) => `<span><svg viewBox="0 0 15 15" aria-hidden="true"><rect width="15" height="15" rx="3" fill="${c}"/></svg>${n}</span>`).join("");
$("#gauges").innerHTML = [["Temperature", "10 to 25 °C"], ["Oxygen", "18% or more"], ["Water", "15% or more"], ["Plants", "40% or more"]].map(([n, g]) => `<div><dt>${n}<br><small style="color:var(--muted)">goal ${g}</small></dt><dd></dd></div>`).join("");
let day = 18, timer = 0; const geo = () => { const b = $("#plot").getBoundingClientRect(), W = Math.max(280, b.width), H = b.height; return {W, H, x: d => 42 + d/18*(W - 58), y: t => 12 + (34 - t)/78*(H - 40)}; };
function curve() {
  const {W, H, x, y} = geo(), path = DAYS.map(d => `${x(d.d).toFixed(1)} ${y(d.t).toFixed(1)}`).join("L"); $("#curve").setAttribute("viewBox", `0 0 ${W} ${H}`);
  $("#curve").innerHTML = `<rect x="42" y="${y(25)}" width="${W - 58}" height="${y(10) - y(25)}" fill="#3fbf83" opacity=".16"/><text x="50" y="${(y(25) + y(10))/2 + 5}" fill="#a7dcc0" font-size="14.500">Goal, 10 to 25 °C</text>${[-40, -20, 0, 20].map(t => `<path d="M42 ${y(t)}H${W - 16}" stroke="#1d3e5a"/><text x="34" y="${y(t) + 5}" text-anchor="end" fill="#93abbe" font-size="13.500">${t < 0 ? "−" + -t : t}</text>`).join("")}${[0, 6, 12, 18].map(d => `<text x="${x(d)}" y="${H - 4}" text-anchor="${d === 18 ? "end" : d ? "middle" : "start"}" fill="#93abbe" font-size="13.500">Day ${d}</text>`).join("")}<path d="M${path}" fill="none" stroke="#1aa3bd" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>${[[15, "28.4 °C"], [18, "19.9 °C"]].map(([d, t]) => "").join("")}<path id="hair" stroke="#93abbe" stroke-width="1"/><circle id="dot" r="6" fill="#4fd0e6" stroke="#0b2136" stroke-width="2.500"/><text id="val" fill="#f3f7f6" font-size="16" font-weight="600"></text>`; setDay(day);
}
function setDay(n) {
  day = n; const d = DAYS[n], {W, H, x, y} = geo(), px = x(n), py = y(d.t); $("#day").value = n; $("#day").setAttribute("aria-valuetext", `Day ${n}, ${deg(d.t)}`); $("#daytext").innerHTML = `Day ${n}. ${NOTES[n]}`;
  if ($("#dot")) { $("#dot").setAttribute("cx", px); $("#dot").setAttribute("cy", py); $("#hair").setAttribute("d", `M${px} 8V${H - 24}`); const v = $("#val"); v.textContent = deg(d.t); v.setAttribute("text-anchor", n > 12 ? "end" : "start"); v.setAttribute("x", px + (n > 12 ? -12 : 12)); v.setAttribute("y", n > 12 ? py + 30 : py - 12); }
  $$("#tiles rect").forEach((r, i) => r.setAttribute("fill", TILE[d.m[i]][1])); const ok = [d.t >= 10 && d.t <= 25, d.o >= 18, d.w >= 15, d.p >= 40]; $$("#gauges dd").forEach((e, i) => { e.textContent = [deg(d.t), d.o + "%", d.w + "%", d.p + "%"][i]; e.style.color = ok[i] ? "#7fdcae" : ""; });
}
const halt = () => { clearInterval(timer); timer = 0; $("#play").textContent = "Play"; }; $("#day").oninput = e => { halt(); setDay(+e.target.value); };
$("#play").onclick = () => { if (timer) return halt(); if (day === 18) setDay(0); $("#play").textContent = "Pause"; timer = setInterval(() => { setDay(day + 1); if (day === 18) halt(); }, 1700); }; $("#plot").onpointermove = e => { if (e.pointerType === "touch" || timer) return; const b = $("#plot").getBoundingClientRect(), n = Math.round(clamp((e.clientX - b.left - 42)/(b.width - 58)*18, 0, 18)); if (n !== day) setDay(n); };

/* ---------- finding 3: the private language ---------- */
$("#told tbody").innerHTML = DATA.told.map(([n, w, who, why]) => `<tr><td>${n}</td><td>${who}</td><td>${w}</td><td>${why}</td></tr>`).join("");
const LOST = [22, 32, 38], per = DATA.perNight;
function bars() {
  const box = $("#bars"), W = box.clientWidth, H = box.clientHeight, x0 = 30, y = v => 12 + (110 - v)/110*(H - 34), step = (W - x0)/38, w = Math.min(24, Math.max(3, step - 2));
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${[0, 50, 100].map(v => `<path d="M${x0} ${y(v)}H${W}" stroke="#1d3e5a"/><text x="${x0 - 7}" y="${y(v) + 5}" text-anchor="end" fill="#93abbe" font-size="13.500">${v}</text>`).join("")}${per.map((v, i) => { const a = x0 + i*step + (step - w)/2, t = y(v), r = Math.min(4, w/2, y(0) - t), lost = LOST.includes(i + 1); return `<path data-i="${i}" d="M${a} ${y(0)}V${t + r}q0-${r} ${r}-${r}h${w - 2*r}q${r} 0 ${r} ${r}V${y(0)}z" fill="#7f70f5"/>${lost ? `<path d="M${a + w/2 - 4} ${t - 12}l8 8M${a + w/2 + 4} ${t - 12}l-8 8" stroke="#ff8a6b" stroke-width="2" stroke-linecap="round"/>` : ""}`; }).join("")}${[1, 10, 20, 30, 38].map(n => `<text x="${x0 + (n - .5)*step}" y="${H - 3}" text-anchor="${n === 38 ? "end" : "middle"}" fill="#93abbe" font-size="13.500">${n === 1 ? "Night 1" : n}</text>`).join("")}</svg><div class="tip"></div>`;
  const tip = $(".tip", box); box.onpointermove = e => { const b = box.getBoundingClientRect(), i = clamp(Math.floor((e.clientX - b.left - x0)/step), 0, 37); tip.textContent = `Night ${i + 1}: ${per[i]} new words${LOST.includes(i + 1) ? ", caller lost" : ""}`; tip.style.left = clamp(x0 + (i + .5)*step, 84, W - 84) + "px"; tip.style.top = y(per[i]) - 14 + "px"; tip.classList.add("on"); $$("path[data-i]", box).forEach(p => p.setAttribute("fill", +p.dataset.i === i ? "#a79cff" : "#7f70f5")); }; box.onpointerleave = () => { tip.classList.remove("on"); $$("path[data-i]", box).forEach(p => p.setAttribute("fill", "#7f70f5")); };
}
const WORDS = new Map(DATA.words.split(";").map(x => { const [, w, n, m] = x.match(/^(.+),(\d+)([lra]?)$/); return [w, [n, m]]; }));
$("#look").onsubmit = e => { e.preventDefault(); const w = $("#lookin").value.trim().toLowerCase().replace(/[.,!?"“”]/g, ""), hit = WORDS.get(w); if (!w) return; $("#lookout").innerHTML = /\s/.test(w) ? "One word at a time, please." : hit ? `<b>${esc(w)}</b> was used up on night ${hit[0]}${hit[1] ? `, to say ${{l: "left", r: "right", a: "straight on"}[hit[1]]}` : ""}.` : `It never used <b>${esc(w)}</b> in 38 nights.`; $("#lookin").select(); };
const redraw = () => { curve(); bars(); }; redraw(); let later; addEventListener("resize", () => { clearTimeout(later); later = setTimeout(redraw, 150); });

/* ---------- replays ---------- */
$$("[data-replay]").forEach(b => b.onclick = () => { $("#rname").textContent = b.dataset.name; $("#rlink").href = $("#rframe").src = "https://prakhar0517.github.io" + b.dataset.replay; $("#rframe").title = b.dataset.name + ", the replay"; $("#replay").showModal(); });
$("#rx").onclick = () => $("#replay").close(); $("#replay").addEventListener("close", () => $("#rframe").src = "about:blank");

/* ---------- the terminal ---------- */
const term = $("#term"), tout = $("#tout"), tin = $("#tin"), print = (h = "", c = "") => { tout.insertAdjacentHTML("beforeend", `<div class="${c}">${h || "&nbsp;"}</div>`); tout.scrollTop = tout.scrollHeight; }, pad = (s, n) => s + " ".repeat(Math.max(1, n - s.length));
const PARTS = [["games", "Three games, played by AI agents"], ["imageops", "My current project, an agent that has to prove it first"], ["lab", "From a pull request to 25 desktops"], ["failures", "Four failures, with root cause"], ["about", "Skills, certificates and contact"]];
let asking = null, past = [], at = 0, from = null, gone = false, busy = false;
function terminal(on) { if (on === term.classList.contains("on")) return on && tin.focus(); term.classList.toggle("on", on); if (on) { from = document.activeElement; if (!tout.childElementCount) print("Type <span class=\"c\">help</span>, or pick a command below."); tin.focus({preventScroll: true}); } else from?.focus({preventScroll: true}); }
$$("[data-term]").forEach(b => b.onclick = () => terminal(!term.classList.contains("on"))); $("#termx").onclick = () => terminal(false); tout.onclick = () => { if (!String(getSelection())) tin.focus({preventScroll: true}); };
addEventListener("keydown", e => { if ($("#replay").open) return; if (e.key === "Escape") terminal(false); if ((e.key === "`" || e.key === "~") && !e.target.matches("input") && !e.ctrlKey && !e.metaKey) { e.preventDefault(); terminal(true); } });
const secs = () => $$("[data-part]"), goTo = id => { if (gone) return print("There is nothing there. You destroyed it.", "r"); $("#" + id).scrollIntoView({behavior: calm ? "auto" : "smooth"}); print("Opened " + id, "g"); if (innerWidth < 1100) terminal(false); };
async function terraform(a) {
  if (busy) return print("Error acquiring the state lock.", "r");
  if (a === "init") return print("Terraform has been successfully initialized!", "g");
  if (a === "plan" || a === "apply") { if (!gone) return print("No changes. Your infrastructure matches the configuration.", "g"); secs().forEach(s => print(`  + homepage.${s.id || "hero"} will be created`, "g")); if (a === "plan") return print(`Plan: ${secs().length} to add, 0 to change, 0 to destroy.`); busy = true; apartTo = 0; for (const s of secs()) { s.classList.remove("off"); print(`homepage.${s.id || "hero"}: Creation complete`); await wait(320); } gone = busy = false; return print(`Apply complete! Resources: ${secs().length} added, 0 changed, 0 destroyed.`, "g"); }
  if (a === "destroy") { if (gone) return print("No objects need to be destroyed.", "g"); secs().forEach(s => print(`  - homepage.${s.id || "hero"} will be destroyed`, "r")); print(`Plan: 0 to add, 0 to change, ${secs().length} to destroy.`); print("Do you really want to destroy this homepage? Only 'yes' will be accepted."); tips("yes", "no"); asking = async v => { if (v !== "yes") return print("Destroy cancelled.", "g"); busy = true; scrollTo({top: 0, behavior: calm ? "auto" : "smooth"}); label(-1); for (const s of secs().reverse()) { if (s.classList.contains("hero")) apartTo = 1; else s.classList.add("off"); print(`homepage.${s.id || "hero"}: Destruction complete`); await wait(320); } gone = true; busy = false; print(`Destroy complete! Resources: ${secs().length} destroyed.`, "r"); print('To bring it back: <span class="c">terraform apply</span>'); }; return; }
  print("Usage: terraform plan, apply or destroy");
}
const HELP = [["ls", "what is on this page"], ["cd games", "go to a part of it"], ["whoami", "who I am"], ["Get-Skill", "what I work with"], ["Say-Left", "how the agent said it"], ["terraform plan", "check for drift"], ["terraform destroy", "it asks first"], ["contact", "how to reach me"], ["exit", "close this window"]]; let li = 5;
async function run(raw) {
  const line = raw.trim(), [c, ...rest] = line.toLowerCase().split(/\s+/), arg = rest.join(" ");
  if (asking) { const f = asking; asking = null; print(esc(line), "c"); await f(line.toLowerCase()); return tips(); }
  print(`PS C:\\&gt; ${esc(line)}`, "c"); if (!line) return; past.push(line); at = past.length;
  switch (c) {
    case "help": case "get-help": case "?": return HELP.forEach(([a, b]) => print(`<span class="c">${pad(a, 20)}</span>${b}`));
    case "ls": case "dir": case "get-childitem": return PARTS.forEach(([a, b]) => print(`<span class="b">${pad(a, 14)}</span>${b}`));
    case "cd": case "open": case "set-location": { if (/^\.\.|^~|^\\/.test(arg)) return goTo("top"); const p = PARTS.find(([a]) => arg && a.startsWith(arg.replace(/[^a-z]/g, ""))); return p ? goTo(p[0]) : print(`Cannot find '${esc(arg)}'. Try ls.`, "r"); }
    case "whoami": print("newdelhi\\prakhar"); return print("Cloud and virtual desktop engineer at Accenture. Builds games for AI agents, and an agent called ImageOps.");
    case "get-skill": case "skills": case "certs": return $$(".skills dt").forEach(t => print(`<span class="b">${pad(t.textContent, 12)}</span>${t.nextElementSibling.innerHTML.replace(/<br>/g, ", ")}`));
    case "contact": print('LinkedIn  <a href="https://www.linkedin.com/in/prakhar-sharma-098284174/">linkedin.com/in/prakhar-sharma-098284174</a>'); print('Email     <a href="mailto:prakhar0517@gmail.com">prakhar0517@gmail.com</a>'); return print('GitHub    <a href="https://github.com/Prakhar0517">github.com/Prakhar0517</a>');
    case "say-left": { const [n, w, who, why] = DATA.told[li = (li + 5) % DATA.told.length]; return print(`Night ${n}, to ${who}: <span class="b">"${w}"</span>. ${why}`); }
    case "terraform": case "tf": return terraform(rest[0]);
    case "get-date": case "date": return print(new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short"}).format(new Date()) + " in New Delhi");
    case "gpupdate": print("Updating policy..."); await wait(900); print("Computer Policy update has completed successfully."); return print("User Policy update has completed successfully.");
    case "cls": case "clear": case "clear-host": tout.innerHTML = ""; return;
    case "exit": case "quit": return terminal(false);
  }
  const p = PARTS.find(([a]) => a === c); if (p) return goTo(p[0]);
  print(`${esc(c)} : The term '${esc(c)}' is not recognized as the name of a cmdlet, function, script file, or operable program.`, "r");
}
const tips = (...t) => $("#tips").replaceChildren(...(t.length ? t : HELP.map(h => h[0])).map(x => { const b = document.createElement("button"); b.textContent = x; b.onclick = () => run(x); return b; })); tips();
$("#tform").onsubmit = e => { e.preventDefault(); const v = tin.value; tin.value = ""; run(v); };
const ALL = [...HELP.map(h => h[0]), "terraform apply", "Get-Date", "gpupdate /force", "cls", ...PARTS.map(p => "cd " + p[0])];
tin.onkeydown = e => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); at = clamp(at + (e.key === "ArrowUp" ? -1 : 1), 0, past.length); tin.value = past[at] || ""; } if (e.key === "Tab" && tin.value && !e.shiftKey) { const h = ALL.find(w => w.toLowerCase().startsWith(tin.value.toLowerCase()) && w.length > tin.value.length); if (h) { e.preventDefault(); tin.value = h; } } };
