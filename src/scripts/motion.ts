import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export function refresh() { ScrollTrigger.refresh(); }
export function start() {
  const motionContext = gsap.context(() => {
    // Visible content is the default. Motion never gates reading or hydration.
    gsap.from('.hero-strands', { xPercent: -8, duration: 1.5, ease: 'power3.out', clearProps: 'transform' });
  });
  const motionMedia = gsap.matchMedia();
  motionMedia.add('(min-width: 1000px)', () => {
    ScrollTrigger.create({ trigger: '.process-intro', start: 'top 90px', endTrigger: '.process-steps', end: 'bottom bottom-=40px', pin: true, pinSpacing: false, invalidateOnRefresh: true });
    const photo = document.querySelector('.scale-image');
    if (photo) {
      gsap.fromTo(photo, { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.habit-visual', start: 'top bottom', end: 'top 22%', scrub: 1 } });
    }
  });
  ScrollTrigger.refresh();
  return () => { motionMedia.revert(); motionContext.revert(); };
}
