import { animate, magnetic, ripple, scrollProgress, set } from 'kine';
import { toast } from 'kine/components';

export function mountScrollStory(container: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];

  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="between">
        <p class="muted" style="margin:0">Scroll inside the story viewport below to drive reading progress, depth parallax orbs, and viewport reveals.</p>
        <span class="pill pill-cyan" id="ss-percent">0% scrolled</span>
      </div>

      <div class="story-scroller" id="ss-scroller">
        <div class="story-progress"><div class="story-progress-fill" id="ss-fill"></div></div>

        <section class="story-chapter">
          <div class="floating-orb" data-speed="0.8"></div>
          <span class="pill" style="align-self:flex-start;margin-bottom:10px">Chapter 01</span>
          <h2 style="margin:0 0 8px">Scroll-Linked Progress &amp; Parallax</h2>
          <p class="muted" style="max-width:560px">
            <code>scrollProgress()</code> attaches a passive RAF-throttled listener to either <code>window</code> or any nested scroll container, returning a normalized <code>[0..1]</code> value every frame.
          </p>
        </section>

        <section class="story-chapter ss-reveal">
          <div class="floating-orb" data-speed="-0.9" style="background:radial-gradient(circle,#34d399,#06b6d4)"></div>
          <span class="pill pill-cyan" style="align-self:flex-start;margin-bottom:10px">Chapter 02</span>
          <h2 style="margin:0 0 8px">Viewport Intersection Reveals</h2>
          <p class="muted" style="max-width:560px">
            Chapters animate smoothly into view as you scroll down, powered by IntersectionObserver and Kine's spring &amp; easing primitives.
          </p>
        </section>

        <section class="story-chapter ss-reveal">
          <span class="pill pill-amber" style="align-self:flex-start;margin-bottom:10px">Chapter 03</span>
          <h2 style="margin:0 0 14px">Height-Auto Collapsible FAQ</h2>
          <kine-accordion mode="single">
            <kine-accordion-item open>
              <span slot="title">Does scrollProgress work with nested containers?</span>
              Yes! Pass <code>{ container: scrollerEl }</code> just like this live demo viewport does.
            </kine-accordion-item>
            <kine-accordion-item>
              <span slot="title">Are scroll listeners passive?</span>
              Always. Kine registers passive scroll/resize handlers and coalesces updates inside <code>requestAnimationFrame</code>.
            </kine-accordion-item>
          </kine-accordion>
        </section>

        <section class="story-chapter ss-reveal" style="text-align:center;align-items:center">
          <span class="pill pill-green" style="margin-bottom:10px">Chapter 04</span>
          <h2 style="margin:0 0 8px">Magnetic Call to Action</h2>
          <p class="muted" style="max-width:480px;margin-bottom:18px">
            Move your cursor near the button below to feel Kine's magnetic spring attraction + touch ripple.
          </p>
          <button id="ss-cta" class="btn btn-primary" type="button" style="padding:12px 26px;font-size:15px">
            Launch With Kine &#10024;
          </button>
        </section>
      </div>
    </div>
  `;

  const scroller = container.querySelector('#ss-scroller') as HTMLElement;
  const fill = container.querySelector('#ss-fill') as HTMLElement;
  const pct = container.querySelector('#ss-percent') as HTMLElement;
  const orbs = Array.from(container.querySelectorAll<HTMLElement>('.floating-orb'));

  cleanups.push(
    scrollProgress(
      (p) => {
        fill.style.transform = `scaleX(${p})`;
        pct.textContent = `${Math.round(p * 100)}% scrolled`;
        orbs.forEach((orb) => {
          const speed = Number(orb.dataset.speed ?? 0.6);
          set(orb, { y: (p - 0.5) * 140 * speed, rotate: p * 90 * speed });
        });
      },
      { container: scroller }
    )
  );

  // Scoped reveal observer inside the nested scroller
  const revealEls = Array.from(container.querySelectorAll<HTMLElement>('.ss-reveal'));
  revealEls.forEach((el) => set(el, { opacity: 0, y: 28 }));

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target as HTMLElement, { opacity: [0, 1], y: [28, 0] }, { duration: 480, easing: 'easeOutCubic' });
            io.unobserve(entry.target);
          }
        });
      },
      { root: scroller, threshold: 0.18 }
    );
    revealEls.forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());
  }

  const cta = container.querySelector('#ss-cta') as HTMLElement;
  cleanups.push(magnetic(cta, { strength: 0.35, maxOffset: 20, spring: 'bouncy' }));
  cleanups.push(ripple(cta));
  cta.addEventListener('click', () => {
    toast.success('Ready to ship!', 'Install Kine with `npm install kine` or explore the other demos.');
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
