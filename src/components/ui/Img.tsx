import type { ImgHTMLAttributes } from 'react';
import { imgAttrs } from '../../lib/images';

type Props = { src?: string; alt?: string; widths?: number[]; sizes?: string; cls?: string; eager?: boolean } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'sizes'>;

/** A responsive picture. Local pictures (/media, /cdn) come in several ready-made widths; the browser picks one from `sizes`. */
export function Img({ src, alt = '', widths = [480, 800, 1200], sizes = '100vw', cls = '', eager = false, ...rest }: Props) {
  if (!src) return null;
  const a = imgAttrs(src, widths, sizes);
  const load = eager ? { fetchPriority: 'high' as const, decoding: 'async' as const } : { loading: 'lazy' as const, decoding: 'async' as const };
  return <img src={a.src} srcSet={a.srcSet} sizes={a.srcSet ? a.sizes : undefined} alt={alt} className={cls || undefined} {...load} {...rest} />;
}
