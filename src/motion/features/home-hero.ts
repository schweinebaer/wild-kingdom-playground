// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* Home hero: slides with tabs that advance on their own, and on large screens a WebGL transition that tears from one picture to the next. */
import { $$, $, G, reduce, fine, wide, nextFrame, viewObserver, pageAlive } from '../core';

export function initHomeHero() {
  /* ---------- home hero: slides, auto-advance, WebGL transition */
  const hero = $('[data-hero]');
  if (hero) {
    const slides = $$('[data-hero-slide]', hero), tabs = $$('[data-hero-tab]', hero), pics = $$('[data-hero-pic]', hero);
    let cur = 0, gl = null;
    const go = (i) => {
      if (i === cur) return; const prev = cur; cur = i;
      slides.forEach((s, n) => { s.classList.toggle('is-on', n === i); s.inert = n !== i; });
      tabs.forEach((t, n) => t.setAttribute('aria-selected', String(n === i)));
      pics.forEach((p, n) => p.classList.toggle('is-on', n === i));
      if (gl) gl.to(prev, i);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => go(i));
      t.addEventListener('animationend', () => go((i + 1) % slides.length));
    });
    viewObserver(([e]) => { hero.classList.toggle('is-paused', !e.isIntersecting); if (gl) gl.visible(e.isIntersecting); }, { threshold: 0.25 }).observe(hero);
    if (G && !reduce) {
      G.to('.hero-media', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      G.to('.hero-copy', { yPercent: -22, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: '8% top', end: '72% top', scrub: true } });
    }
    if (!reduce && fine && wide()) { try { gl = heroGL($('[data-hero-gl]', hero), pics.map((p) => $('img', p)), hero); } catch (err) { gl = null; } }
  }

  function heroGL(canvas, imgs, host) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 rA,rB,res,m;uniform float p,t,fA,fB;
      float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(q);q*=2.03;a*=.5;}return s;}
      vec2 cover(vec2 uv,vec2 im,float f){float ra=res.x/res.y,ia=im.x/im.y;vec2 s=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.);vec2 c=vec2(.5,1.-(s.y*.5+(1.-s.y)*f));return (uv-.5)*s+c;}
      void main(){
        vec2 uv=v; float zoom=1.-.035*(.5+.5*sin(t*.11)); uv=(uv-.5)*zoom*.97+.5+(m-.5)*.014;
        float k=fbm(uv*3.2+vec2(0.,t*.04));
        float e=p*p*(3.-2.*p); float pp=mix(-.35,1.35,e);
        float mask=1.-smoothstep(pp-.14,pp+.14,uv.y+(k-.5)*.55);
        vec2 d=vec2(0.,(k-.5)*.16);
        vec3 a=texture2D(A,cover(uv+d*e,rA,fA)).rgb;
        vec3 b=texture2D(B,cover(uv-d*(1.-e),rB,fB)).rgb;
        vec3 c=mix(a,b,mask);
        float rim=(1.-abs(mask-.5)*2.)*step(.001,p)*step(p,.999);
        c+=vec3(.96,.54,.27)*rim*.42;
        gl_FragColor=vec4(c,1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const tex = imgs.map(() => null);
    const load = (i) => new Promise((ok) => {
      const im = imgs[i];
      const done = () => {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); tex[i] = { t, w: im.naturalWidth, h: im.naturalHeight, f: parseFloat((im.closest('picture') || {}).dataset?.fy) || 0.3 }; } catch (e) { /* keep the CSS fallback */ }
        ok();
      };
      im.loading = 'eager';
      if (im.complete && im.naturalWidth) (im.decode ? im.decode().then(done, done) : done()); else im.addEventListener('load', done, { once: true });
    });
    let from = 0, to = 0, prog01 = { v: 0 }, mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, running = false, on = true, raf = 0;
    const size = () => { const dpr = Math.min(devicePixelRatio || 1, 1.5); const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
    const frame = (now) => {
      raf = 0; if (!on || !tex[from] || !tex[to]) return;
      size(); mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[from].t); gl.uniform1i(U('A'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[to].t); gl.uniform1i(U('B'), 1);
      gl.uniform2f(U('rA'), tex[from].w, tex[from].h); gl.uniform2f(U('rB'), tex[to].w, tex[to].h); gl.uniform1f(U('fA'), tex[from].f); gl.uniform1f(U('fB'), tex[to].f);
      gl.uniform2f(U('res'), canvas.width, canvas.height); gl.uniform2f(U('m'), mx, 1 - my);
      gl.uniform1f(U('p'), prog01.v); gl.uniform1f(U('t'), now / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = nextFrame(frame);
    };
    const alive = pageAlive();
    const start = () => { if (!raf && on && alive()) raf = nextFrame(frame); };
    host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
    load(0).then(() => { if (!tex[0]) return; host.classList.add('gl-on'); running = true; start(); imgs.forEach((_, i) => i && load(i)); });
    return {
      to(a, b) {
        if (!running || !tex[b]) return;
        from = prog01.v > 0.5 ? to : a; to = b; G.killTweensOf(prog01); prog01.v = 0;
        G.to(prog01, { v: 1, duration: 1.5, ease: 'power2.inOut', onComplete: () => { from = b; prog01.v = 0; } });
      },
      visible(v) { on = v; if (v) start(); },
    };
  }
}
