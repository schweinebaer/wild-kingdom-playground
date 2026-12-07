import { PROTOTYPE } from '../../data/site';

/** The disclaimer. Two parts: a notice everyone has to accept once per browser before the site shows,
    and a small label that stays on every page. Both say the same thing: this is an internal creative prototype. Keep them. */
export function PrototypeNotice() {
  return (
    <>
      <dialog className="notice" data-notice="" {...{ closedby: 'none' }} aria-labelledby="notice-title">
        <h2 id="notice-title">{PROTOTYPE.title}</h2>
        <p>{PROTOTYPE.text}</p>
        <button type="button" data-notice-ok="">{PROTOTYPE.ok}</button>
      </dialog>
      <aside className="proto-tag" aria-label={PROTOTYPE.label} title={PROTOTYPE.text}><b>{PROTOTYPE.label}</b><span> · not an official Mutual of Omaha website</span></aside>
    </>
  );
}
