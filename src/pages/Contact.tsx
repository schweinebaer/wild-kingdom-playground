import { PageMeta } from '../app/PageMeta';
import { PageHero } from '../components/sections/PageHero';
import { Icon } from '../components/ui/Icon';
import { SITE } from '../data/site';

export default function Contact() {
  return (
    <>
      <PageMeta title="Contact Us" />
      <PageHero k="Contact us" title={<>How can we<br />help you?</>} cls="phero-flat" lede="Questions about the series, the classic episodes or a press request? Send the Wild Kingdom team a note." />
      <section className="sec sec-paper">
        <div className="wrap contact">
          {/* A demo form: it checks the fields and says thanks. Nothing is sent or stored. */}
          <form className="form" data-demo-form="" noValidate>
            <label>Name<input type="text" name="name" autoComplete="name" required /></label>
            <label>Email address<input type="email" name="email" autoComplete="email" required /></label>
            <label>Topic<select name="topic"><option>General question</option><option>Classic episodes</option><option>Protecting the Wild</option><option>Press inquiry</option></select></label>
            <label>Message<textarea name="message" rows={5} required></textarea></label>
            <button className="btn btn-dark" type="submit"><span>Send message</span><Icon name="arrow" /></button>
            <p className="form-msg" data-form-msg="" role="status"></p>
          </form>
          <aside className="contact-side"><h2 className="h-md">Join the herd</h2><p>Follow Wild Kingdom for new clips, behind-the-scenes moments and classic throwbacks.</p><div className="ftr-social">{SITE.social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener">{n}</a>)}</div></aside>
        </div>
      </section>
    </>
  );
}
