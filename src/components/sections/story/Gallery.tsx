import { Icon } from '../../ui/Icon';
import { Img } from '../../ui/Img';
import { Rail } from '../../ui/bits';
import { rs } from '../../../lib/images';

type Shot = { src: string; alt?: string; caption?: string };

/** A photo gallery inside a story: a rail of photos, and a full-screen viewer that opens when one is selected
    (arrow keys step through it). The viewer is driven by src/motion/features/gallery.ts; each photo's data-full
    is the large picture the viewer shows. */
export function Gallery({ shots }: { shots: Shot[] }) {
  return (
    <div className="gallery" data-gallery="">
      <div className="wrap sub-head gallery-head"><h2 className="h-md">{shots.length} photos</h2><span className="meta">Select a photo to enlarge it</span></div>
      <Rail label="Photo gallery">
        {shots.map((g, i) => (
          <figure key={i} className="shot">
            <button type="button" data-shot={i} data-full={rs(g.src, 2000)} data-cursor="View" aria-label={`Enlarge photo ${i + 1}: ${g.caption || g.alt}`}><Img src={g.src} alt={g.alt} widths={[480, 800, 1200]} sizes="(min-width: 800px) 44vw, 80vw" /></button>
            {g.caption ? <figcaption>{g.caption}</figcaption> : null}
          </figure>
        ))}
      </Rail>
      <dialog className="lightbox" data-lightbox="" aria-label="Photo viewer">
        <button className="hdr-btn lightbox-close" type="button" data-lightbox-close="" aria-label="Close photo viewer"><Icon name="close" /></button>
        <button className="lightbox-nav" type="button" data-lightbox-prev="" aria-label="Previous photo"><Icon name="arrow" /></button>
        <figure><img src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" alt="" data-lightbox-img="" /><figcaption data-lightbox-cap=""></figcaption></figure>
        <button className="lightbox-nav" type="button" data-lightbox-next="" aria-label="Next photo"><Icon name="arrow" /></button>
      </dialog>
    </div>
  );
}
