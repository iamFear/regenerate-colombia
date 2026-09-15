import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector<HTMLButtonElement>('#motion-toggle');
let motionPaused = reducedMotion.matches;
let motionContext: gsap.Context | undefined;
let motionMedia: gsap.MatchMedia | undefined;

function configureMotion() {
  motionMedia?.revert();
  motionContext?.revert();
  document.documentElement.classList.toggle('motion-paused', motionPaused);
  motionButton?.setAttribute('aria-pressed', String(motionPaused));
  if (motionButton) motionButton.textContent = motionPaused ? 'Activar animaciones' : 'Pausar animaciones';
  if (motionPaused) return;
  motionContext = gsap.context(() => {
    // Visible content is the default. Motion never gates reading or hydration.
    gsap.from('.hero-visual', { y: 22, duration: 1.4, ease: 'power3.out', clearProps: 'transform' });
    gsap.utils.toArray<HTMLElement>('.section-heading').forEach(heading => {
      gsap.from(heading, { y: 32, duration: .95, ease: 'power3.out', scrollTrigger: { trigger: heading, start: 'top 94%', once: true }, clearProps: 'transform' });
    });
  });
  motionMedia = gsap.matchMedia();
  motionMedia.add('(min-width: 1000px)', () => {
    ScrollTrigger.create({ trigger: '.process-intro', start: 'top 90px', endTrigger: '.process-steps', end: 'bottom bottom-=40px', pin: true, pinSpacing: false, invalidateOnRefresh: true });
    const photo = document.querySelector('.scale-image');
    if (photo) {
      gsap.fromTo(photo, { scale: .8 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.habit-visual', start: 'top bottom', end: 'top 22%', scrub: 1 } });
      gsap.fromTo(photo, { opacity: 1, filter: 'brightness(1)' }, { opacity: .2, filter: 'brightness(0.7)', ease: 'none', scrollTrigger: { trigger: '.habit-visual', start: 'bottom 30%', end: 'bottom top', scrub: 1 } });
    }
  });
  ScrollTrigger.refresh();
}
configureMotion();
motionButton?.addEventListener('click', () => { motionPaused = !motionPaused; configureMotion(); });
reducedMotion.addEventListener('change', event => { motionPaused = event.matches; configureMotion(); });
window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
const mobileNav = document.querySelector<HTMLElement>('#mobile-nav');
function closeMenu(returnFocus = false) {
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menú');
  if (mobileNav) mobileNav.hidden = true;
  if (returnFocus) menuButton?.focus();
}
menuButton?.addEventListener('click', () => {
  const opened = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!opened));
  menuButton.setAttribute('aria-label', opened ? 'Abrir menú' : 'Cerrar menú');
  if (mobileNav) mobileNav.hidden = opened;
});
mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') closeMenu(true); });
document.addEventListener('click', event => { if (event.target instanceof Node && !mobileNav?.contains(event.target) && !menuButton?.contains(event.target)) closeMenu(); });
window.matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

const panels = [...document.querySelectorAll<HTMLElement>('[data-service-panel]')];
function activatePanel(panel: HTMLElement) {
  if (panel.classList.contains('active')) return;
  panels.forEach(item => {
    const active = item === panel;
    item.classList.toggle('active', active);
    item.querySelector('button')?.setAttribute('aria-expanded', String(active));
    const content = item.querySelector<HTMLElement>('.service-content');
    if (content) content.hidden = !active;
  });
  window.setTimeout(() => ScrollTrigger.refresh(), motionPaused ? 0 : 700);
}
panels.forEach((panel, i) => {
  const trigger = panel.querySelector<HTMLButtonElement>('button');
  trigger?.addEventListener('click', () => activatePanel(panel));
  trigger?.addEventListener('pointerenter', event => {
    // Do not move a keyboard user's focused control out of view on hover.
    if (event.pointerType === 'mouse' && window.innerWidth > 800 && !panels.some(p => p.querySelector('.service-content')?.contains(document.activeElement))) activatePanel(panel);
  });
  trigger?.addEventListener('keydown', event => {
    let next = i;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % panels.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i + panels.length - 1) % panels.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = panels.length - 1;
    else return;
    event.preventDefault();
    panels[next].querySelector('button')?.focus();
    activatePanel(panels[next]);
  });
});

const slides = [...document.querySelectorAll<HTMLElement>('.carousel-slide')];
let slideIndex = 0;
document.querySelectorAll<HTMLButtonElement>('[data-carousel]').forEach(button => button.addEventListener('click', () => {
  slideIndex = (slideIndex + (button.dataset.carousel === 'next' ? 1 : -1) + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.hidden = i !== slideIndex; });
  const status = document.querySelector('#carousel-status');
  if (status) status.textContent = `${slideIndex + 1} / ${slides.length}`;
  if (!motionPaused) gsap.fromTo(slides[slideIndex], { y: 10, opacity: .6 }, { y: 0, opacity: 1, duration: .4, ease: 'power2.out', clearProps: 'transform,opacity' });
}));

document.querySelectorAll<HTMLAnchorElement>('[data-plan]').forEach(link => link.addEventListener('click', () => {
  const select = document.querySelector<HTMLSelectElement>('#service');
  if (select && link.dataset.plan) select.value = link.dataset.plan;
}));

document.querySelectorAll<HTMLDetailsElement>('.faq-list details').forEach(details => details.addEventListener('toggle', () => ScrollTrigger.refresh()));
const privacy = document.querySelector<HTMLDetailsElement>('#privacidad');
document.querySelectorAll('a[href="#privacidad"]').forEach(link => link.addEventListener('click', () => { if (privacy) privacy.open = true; }));
if (location.hash === '#privacidad' && privacy) privacy.open = true;

const form = document.querySelector<HTMLFormElement>('#booking-form');
const formStatus = document.querySelector<HTMLElement>('#form-status');
const dateInput = document.querySelector<HTMLInputElement>('#date');
function colombiaToday() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
if (dateInput) dateInput.min = colombiaToday();
dateInput?.addEventListener('input', () => dateInput.setCustomValidity(''));
form?.addEventListener('submit', async event => {
  event.preventDefault();
  if (!formStatus) return;
  const name = form.querySelector<HTMLInputElement>('#name');
  if (name) { name.value = name.value.trim(); name.setCustomValidity(name.value.length < 2 ? 'Escribe tu nombre para continuar.' : ''); }
  if (dateInput) { dateInput.min = colombiaToday(); dateInput.setCustomValidity(dateInput.value && dateInput.value < dateInput.min ? 'Elige hoy o una fecha futura.' : ''); }
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  if (data.get('website')) return;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const label = submit?.querySelector('span');
  const showStatus = (message: string, error = false) => {
    formStatus.textContent = message;
    formStatus.dataset.error = String(error);
    formStatus.hidden = false;
    formStatus.focus({ preventScroll: true });
    formStatus.scrollIntoView({ behavior: motionPaused ? 'instant' : 'smooth', block: 'nearest' });
  };
  const endpoint = form.dataset.endpoint?.trim();
  if (!endpoint) {
    showStatus('Formulario completado. Esta es una demostración: no se han enviado tus datos ni reservado una cita. El canal de contacto estará disponible cuando se habilite la agenda.');
    return;
  }
  let destination: URL;
  try {
    destination = new URL(endpoint, window.location.origin);
    if (destination.protocol !== 'https:' && destination.origin !== window.location.origin) throw new Error('Invalid endpoint');
  } catch { showStatus('No es posible enviar la solicitud en este momento. Tus datos no se han enviado. Inténtalo más tarde.', true); return; }
  if (submit) submit.disabled = true;
  if (label) label.textContent = 'Enviando solicitud…';
  formStatus.hidden = true;
  try {
    const response = await fetch(destination.href, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: data.get('name'), email: data.get('email'), phone: data.get('phone'), service: data.get('service'), preferredDate: data.get('preferredDate') || null, preferredTime: data.get('preferredTime'), consent: data.get('consent') === 'on', timezone: 'America/Bogota' }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Request failed');
    showStatus('Recibimos tu solicitud. Te contactaremos para acordar los detalles. La cita quedará reservada cuando confirmemos la disponibilidad contigo.');
    form.reset();
  } catch {
    showStatus('No pudimos confirmar la recepción de tu solicitud. Conservamos lo que escribiste para que puedas intentarlo de nuevo. Todavía no hay una cita reservada.', true);
  } finally {
    if (submit) submit.disabled = false;
    if (label) label.textContent = 'Solicitar mi consulta';
  }
});
form?.querySelector<HTMLInputElement>('#name')?.addEventListener('input', event => (event.currentTarget as HTMLInputElement).setCustomValidity(''));
