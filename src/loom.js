/* The loom: 55 agents as threads of light, and every message or action as a point on them. Plain WebGL. */
function Loom(canvas, data, opt = {}) {
  const gl = canvas.getContext("webgl", {antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opt.keep}); if (!gl) return null;
  const {threads, events} = data, TAU = Math.PI*2, mix = (a, b, t) => a + (b - a)*t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rad = d => d*Math.PI/180;
  const COL = [[.16, .80, .92], [.48, .43, 1], [.93, .40, .82]], RED = [1, .30, .16];
  const smooth = (seed => { const r = n => { const s = Math.sin(n*127.1 + seed*311.7)*43758.5453; return s - Math.floor(s); }; return (x, k) => { const i = Math.floor(x), f = x - i, s = f*f*(3 - 2*f); return mix(r(i + k*57), r(i + 1 + k*57), s)*2 - 1; }; })(7);
  // where a thread runs: an angle around the globe for every moment
  const lane = (th, u) => {
    const t = threads[th];
    if (t.p === 0) return -58 + t.lane*12.5 + 5*smooth(u*9, th) + 2.4*smooth(u*31, th + 9);
    if (t.p === 1) { if (!t.lane) return 1.5 + 2.6*smooth(u*8, 3) + 1.2*smooth(u*30, 5); const side = t.lane % 2 ? 1 : -1, m = clamp((u - t.a)/(t.b - t.a), 0, 1), reach = (10 + 6*Math.abs(smooth(t.lane*1.7, 8)))*(1 - .72*Math.sin(Math.PI*clamp(m*1.05, 0, 1))**.7); return lane(4, u) + side*(t.lost && m > .82 ? reach + (m - .82)*26 : reach); }
    return 23 + t.lane*10.5 + 3.4*smooth(u*14, th) + 1.6*smooth(u*47, th + 3);
  };
  const SPAN = opt.span || .86, at = (u, deg, lift = 1) => { const a = Math.PI*(.5 + (u - .5)*SPAN), f = rad(deg); return [-Math.cos(a)*lift, Math.sin(a)*Math.cos(f)*lift, Math.sin(a)*Math.sin(f)*lift]; };
  const points = events.map(e => ({...e, deg: lane(e.th, e.t), pos: at(e.t, lane(e.th, e.t))}));

  // lines as thin ribbons: position, other end, side, colour, brightness, time
  const L = []; const ribbon = (pts, col, bright, width, proj) => { for (let i = 0; i < pts.length - 1; i++) { const [a, ua, ka] = pts[i], [b, ub, kb] = pts[i + 1]; const v = (p, q, s, d, u, k) => L.push(...p, ...q, s, d, ...(typeof col === "function" ? col(u) : col), bright*k, u, width, proj); v(a, b, -1, 0, ua, ka); v(a, b, 1, 0, ua, ka); v(b, a, 1, 1, ub, kb); v(b, a, 1, 1, ub, kb); v(a, b, 1, 0, ua, ka); v(b, a, -1, 1, ub, kb); } };
  threads.forEach((t, th) => {
    const a = t.a ?? 0, b = t.b ?? 1, n = Math.max(14, Math.round((b - a)*420)), pts = []; const ends = t.p === 0 || (t.p === 1 && !t.lane);
    for (let i = 0; i <= n; i++) { const u = mix(a, b, i/n), edge = ends ? clamp(Math.min(u, 1 - u)*14, 0, 1) : clamp(Math.min(i, n - i)/(n*.12), 0, 1); pts.push([at(u, lane(th, u)), u, edge]); }
    pts.forEach(q => { if (t.fake !== undefined && q[1] >= t.fake - .002) q[2] *= 2; });
    ribbon(pts, u => t.fake !== undefined && u >= t.fake - .002 ? RED : t.lost && u > mix(a, b, .8) ? RED : COL[t.p], t.p === 1 && !t.lane ? 1.0 : t.p === 1 ? .6 : .74, t.p === 1 && !t.lane ? 1.7 : 1.05, t.p);
  });
  // links: what was said, to what was said next in the same conversation
  for (let i = 0; i < points.length - 1; i++) { const a = points[i], b = points[i + 1]; if (a.p !== b.p || a.when.split(",")[0] !== b.when.split(",")[0] || a.th === b.th || !(a.say && b.say)) continue; const pts = [], n = 8; for (let k = 0; k <= n; k++) { const s = k/n, u = mix(a.t, b.t, s); pts.push([at(u, mix(a.deg, b.deg, s), 1 + .012*Math.sin(Math.PI*s)), u, .55 + .45*Math.abs(s*2 - 1)]); } ribbon(pts, a.fake || b.fake ? RED : COL[a.p], a.fake || b.fake ? .62 : .42, .66, a.p); }
  const P = []; points.forEach((e, i) => P.push(...e.pos, ...(e.fake || e.bad ? RED : COL[e.p]), e.say ? 1 : .42, e.t, i, e.p));

  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); return p; };
  const HEAD = "precision highp float;uniform mat4 M;uniform vec2 R;uniform float T,D,F,E;", APART = "vec3 apart(vec3 v){vec3 h=fract(sin(vec3(dot(v,vec3(12.98,78.23,37.71)),dot(v,vec3(39.34,11.13,83.15)),dot(v,vec3(73.15,52.23,9.15))))*43758.54)-.5;return v+E*E*(h*2.6+vec3(0.,-.9,0.));}";
  const GLOW = "float wave(float u){float d=T-u;return d>0.?exp(-d*7.):exp(d*60.);}float seen(float p){return F<0.?1.:abs(p-F)<.5?1.25:.16;}";
  const pl = prog(HEAD + "attribute vec3 a,b;attribute vec2 s;attribute vec3 c;attribute vec4 k;varying vec4 C;varying float S;" + GLOW + APART + "void main(){vec4 p=M*vec4(apart(a),1.),q=M*vec4(apart(b),1.);vec2 d=q.xy/q.w-p.xy/p.w;if(s.y>.5)d=-d;d=normalize(d*R+1e-6);float near=clamp(2.7/p.w,.45,2.3);float w=D*(k.z*near*1.1+2.6*near);p.xy+=vec2(-d.y,d.x)*s.x*w/R*2.*p.w*(s.y>.5?1.:1.);gl_Position=p;S=s.x*w;float depth=smoothstep(3.75,1.9,p.w);C=vec4(c,k.x*mix(.10,1.,depth)*(.44+1.2*wave(k.y)));C.rgb=mix(c,vec3(1.),.22*wave(k.y));C.a*=(1.-E)*seen(k.w);vW(k.z*near*D);}".replace("vW(k.z*near*D);", "gl_PointSize=1.;"),
    HEAD + "varying vec4 C;varying float S;void main(){float d=abs(S)/D;float core=smoothstep(1.15,.25,d);float halo=exp(-d*d*.55)*.20;float a=(core*.85+halo)*C.a;gl_FragColor=vec4(C.rgb*a,a*.35);}");
  const pp = prog(HEAD + "attribute vec3 a;attribute vec3 c;attribute vec4 k;uniform float H;varying vec4 C;varying float Z;" + GLOW + APART + "void main(){vec4 p=M*vec4(apart(a),1.);gl_Position=p;float near=clamp(2.7/p.w,.4,2.6),w=wave(k.y),h=abs(k.z-H)<.5?1.:0.;Z=D*near*(k.x*13.+8.)*(1.+.42*w+h*.8);gl_PointSize=Z;float depth=smoothstep(3.75,1.9,p.w);C=vec4(mix(c,vec3(1.),clamp(.16+.34*w+h,0.,1.)),mix(.12,1.,depth)*(.46+.40*k.x+.55*w+h)*(1.-E*E)*seen(k.w));}",
    "precision highp float;varying vec4 C;void main(){float d=length(gl_PointCoord-.5)*2.;float core=smoothstep(.27,.15,d),halo=pow(max(0.,1.-d),2.4);vec3 q=mix(C.rgb,vec3(1.),core*.55);gl_FragColor=vec4(q*(core*.95)*min(1.,C.a)+C.rgb*halo*.5*C.a,halo*.4);}");
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; }, bl = buf(L), bp = buf(P);
  const bind = (p, b, stride, list) => { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (const [n, s] of list) { const l = gl.getAttribLocation(p, n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, stride*4, o*4); } o += s; } };
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4 + j]*b[i*4 + k]; o[i*4 + j] = s; } return o; };
  const rx = t => { const c = Math.cos(t), s = Math.sin(t); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }, ry = t => { const c = Math.cos(t), s = Math.sin(t); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }, tr = (x, y, z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
  let W = 0, H = 0, D = 1, M = null; const view = {yaw: -.1, tilt: .62, x: .4, y: -.7, z: -2.45, fov: 38, focus: -1, hover: -1, apart: 0, ...opt.view};
  let share = 1; const size = q => { share = q || share; D = Math.min(opt.dpr || 2, opt.scale || devicePixelRatio || 1)*share; const r = canvas.getBoundingClientRect(); W = opt.w || r.width; H = opt.h || r.height; canvas.width = Math.round(W*D); canvas.height = Math.round(H*D); };
  const matrix = () => { const f = 1/Math.tan(rad(view.fov)/2), asp = W/H, n = .1, z = 10; const proj = [f/asp,0,0,0, 0,f,0,0, 0,0,(z + n)/(n - z),-1, 0,0,2*z*n/(n - z),0]; M = mul(proj, mul(tr(view.x, view.y, view.z), mul(rx(view.tilt), ry(view.yaw)))); };
  const draw = T => {
    matrix(); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const uni = p => { const u = n => gl.getUniformLocation(p, n); gl.uniformMatrix4fv(u("M"), false, M); gl.uniform2f(u("R"), canvas.width, canvas.height); gl.uniform1f(u("T"), T); gl.uniform1f(u("D"), D*clamp(W/1150, .52, 1.25)); gl.uniform1f(u("F"), view.focus); gl.uniform1f(u("H"), view.hover); gl.uniform1f(u("E"), view.apart || 0); };
    bind(pl, bl, 15, [["a", 3], ["b", 3], ["s", 2], ["c", 3], ["k", 4]]); uni(pl); gl.drawArrays(gl.TRIANGLES, 0, L.length/15);
    bind(pp, bp, 10, [["a", 3], ["c", 3], ["k", 4]]); uni(pp); gl.drawArrays(gl.POINTS, 0, points.length);
  };
  const project = p => { const m = M, x = m[0]*p[0] + m[4]*p[1] + m[8]*p[2] + m[12], y = m[1]*p[0] + m[5]*p[1] + m[9]*p[2] + m[13], w = m[3]*p[0] + m[7]*p[1] + m[11]*p[2] + m[15]; return [(x/w + 1)/2*W, (1 - y/w)/2*H, w]; };
  size(); matrix(); return {draw, size, view, points, project, get w() { return W; }, get h() { return H; }};
}
