// @ts-nocheck
import { nextFrame } from './core';

/* ---------- TV snow, shared by the landing set and the living room */
export const makeSnow = (cv) => {
  const ctx = cv.getContext('2d'); let raf = 0;
  const draw = () => { const im = ctx.createImageData(cv.width, cv.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } ctx.putImageData(im, 0, 0); raf = nextFrame(draw); };
  return { start() { cancelAnimationFrame(raf); draw(); }, stop() { cancelAnimationFrame(raf); } };
};
