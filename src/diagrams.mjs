// The two architecture drawings. The page uses real text, the GitHub pictures use outlined text.
export const INK = {bg: "#061524", panel: "#0b2136", box: "#0f2b46", line: "#2b5273", text: "#f3f7f6", soft: "#c4d3de", muted: "#93abbe", cyan: "#1aa3bd", violet: "#7f70f5", magenta: "#d95bb5", hold: "#ff6a45", good: "#3fbf83", wait: "#f4b93a"};
export const plain = {text: (s, x, y, size, {weight = 400, fill = INK.text, anchor = "start"} = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${s}</text>`};
const box = (T, x, y, w, h, title, lines, {edge = INK.line, fill = INK.box, size = 19} = {}) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${edge}" stroke-width="1.500"/>${T.text(title, x + 20, y + 34, size, {weight: 600})}${lines.map((l, i) => T.text(l, x + 20, y + 60 + i*21, 15.5, {fill: INK.soft})).join("")}</g>`;
const arrow = (d, {color = INK.muted, id, dash = ""} = {}) => `<path ${id ? `id="${id}"` : ""} d="${d}" fill="none" stroke="${color}" stroke-width="1.750" ${dash ? `stroke-dasharray="${dash}"` : ""} marker-end="url(#tip)"/>`;
const pulse = (id, dur, begin, color) => `<circle r="4.500" fill="${color}" opacity="0"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.35;1" calcMode="linear"><mpath href="#${id}"/></animateMotion><animate attributeName="opacity" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.04;.31;.35;1"/></circle>`;
const defs = `<defs><marker id="tip" viewBox="0 0 10 10" refX="8.500" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1.500L8.500 5 1 8.500" fill="none" stroke="${INK.muted}" stroke-width="1.750" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;

export const imageops = (T = plain, p = "io") => `${defs}
  <rect x="884" y="22" width="254" height="386" rx="14" fill="${INK.wait}" opacity=".055"/><path d="M868 22v386" stroke="${INK.wait}" stroke-width="1.750" stroke-dasharray="6 6"/>
  ${T.text("The agent may do this alone", 852, 46, 15.5, {anchor: "end", fill: INK.soft, weight: 500})}${T.text("Only with a person", 1112, 46, 15.5, {anchor: "end", fill: INK.wait, weight: 500})}
  ${arrow("M222 200C262 200 258 128 296 128", {id: p + 1})}${arrow("M222 230C262 230 258 306 296 306", {id: p + 2})}${arrow("M434 174v66", {id: p + 3})}${arrow("M574 128C616 128 604 198 640 198", {id: p + 4})}${arrow("M574 306C616 306 604 232 640 232", {id: p + 5})}${arrow("M846 215h70", {id: p + 6})}
  ${box(T, 24, 164, 198, 102, "New image", ["Built by the", "lab pipeline"])}
  ${box(T, 300, 72, 274, 102, "Fixed rules", ["What changed, which patches", "are missing, known flaws"])}
  ${box(T, 300, 246, 274, 122, "Investigating agent", ["Forms theories, then has to", "test the rival ones before", "it may name a cause"], {edge: INK.violet})}
  ${box(T, 644, 164, 202, 102, "Hold the release", ["The only action it", "takes. Can be undone"], {edge: INK.hold})}
  ${box(T, 920, 152, 192, 126, "Approval request", ["In Azure DevOps.", "A person approves", "or refuses"], {edge: INK.wait})}
  ${T.text("“Why was this image held?”", 644, 338, 15.5, {fill: INK.soft})}${T.text("It answers over MCP.", 644, 360, 15.5, {fill: INK.muted})}${arrow("M634 344h-50", {})}
  ${pulse(p + 1, 7, 0, INK.cyan)}${pulse(p + 2, 7, 0, INK.cyan)}${pulse(p + 3, 7, 1.6, INK.cyan)}${pulse(p + 5, 7, 3, INK.hold)}${pulse(p + 6, 7, 4.8, INK.wait)}`;

export const lab = (T = plain, p = "lb") => { const xs = [24, 250, 476, 702, 928], w = 190, y = 74, h = 128; const S = [["Pull request", ["Gitleaks, TFLint,", "Checkov, Trivy and", "ansible-lint"]], ["Approval", ["A person says yes", "before anything", "is built or applied"]], ["Image build", ["Packer and Ansible.", "About 19 minutes,", "no manual steps"]], ["Compute Gallery", ["Every version kept,", "always counting up", ""]], ["Session hosts", ["Terraform reads one", "version variable for", "every host"]]];
  const band = (x1, x2, yy, color, str) => `<path d="M${x1} ${yy}h${x2 - x1}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${x1} ${yy - 7}v14M${x2} ${yy - 7}v14" stroke="${color}" stroke-width="3" stroke-linecap="round"/>${T.text(str, x1, yy + 30, 15.5, {fill: INK.soft})}`;
  return `${defs}${xs.slice(0, 4).map((x, i) => arrow(`M${x + w} ${y + h/2}h${226 - w - 5}`, {id: p + i})).join("")}
  ${S.map(([t, l], i) => box(T, xs[i], y, w, h, t, l, {size: 18.5, edge: i === 1 ? INK.wait : INK.line})).join("")}
  ${T.text("From pull request to desktops, with no stored cloud password", 24, 40, 16.5, {fill: INK.muted})}
  ${band(476, 666, 246, INK.violet, "The build VM's own managed identity")}${band(928, 1118, 246, INK.cyan, "Short-lived federated token")}
  ${[0, 1, 2, 3].map(i => pulse(p + i, 8, i*1.5, INK.cyan)).join("")}`; };
