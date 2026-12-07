import { SecHead } from '../../ui/bits';
import { asset } from '../../../lib/images';

/** name, years on the show, and the name of the portrait file (also the part of the hosts page the card jumps to). */
const HOSTS = [['Peter Gros', '1985 to now', 'peter-gros'], ['Dr. Rae Wynn-Grant', '2023 to now', 'dr-rae-wynn-grant'], ['Jim Fowler', '1963 to 2019', 'jim-fowler'], ['Marlin Perkins', '1963 to 1985', 'marlin-perkins']];

/** "Meet the hosts": four round portraits that link to the hosts page. They fade up one after another ([data-reveal], --d is the delay). */
export function HostsStrip() {
  return (
    <section className="sec sec-paper hosts-strip">
      <SecHead k="Your guides" title={<>Meet the <em>hosts</em></>} link={['/meet-our-hosts', 'Read their stories']} />
      <div className="wrap hosts-row">
        {HOSTS.map(([n, y, f], i) => (
          <a key={f} className="host" href={`/meet-our-hosts#${f}`} data-reveal="" style={{ '--d': `${i * 80}ms` } as any}><div className="host-pic"><img src={asset(`/cdn/v3/images/meet-our-hosts/${f}.png`)} width="370" height="370" alt={n} loading="lazy" /></div><b>{n}</b><small>{y}</small></a>
        ))}
      </div>
    </section>
  );
}
