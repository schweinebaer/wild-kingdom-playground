/** The orange band of running text under the hero. The movement is CSS; src/motion/features/marquee.ts makes it
    speed up and turn around with the scroll. */
export function Band() {
  return (
    <section className="band" aria-hidden="true" data-marquee="">
      <div className="band-track">
        {[0, 1, 2, 3].map((i) => [
          <span key={`a${i}`}>Protection is in our nature</span>, <b key={`b${i}`}>✦</b>,
          <span key={`c${i}`}>Since 1963</span>, <b key={`d${i}`}>✦</b>,
          <span key={`e${i}`}>Stories of hope</span>, <b key={`f${i}`}>✦</b>,
        ])}
      </div>
    </section>
  );
}
