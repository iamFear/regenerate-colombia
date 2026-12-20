const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector<HTMLButtonElement>('#motion-toggle');
let motionPaused = reducedMotion.matches;
const desktop = window.matchMedia('(min-width: 1000px)');
let stopMotion: (() => void) | undefined;
let refresh = () => {};
let generation = 0;
async function configureMotion() {
  const current = ++generation;
  stopMotion?.();
  stopMotion = undefined;
  document.documentElement.classList.toggle('motion-paused', motionPaused);
  motionButton?.setAttribute('aria-pressed', String(motionPaused));
  if (motionButton) motionButton.textContent = motionPaused ? 'Activar animaciones' : 'Pausar animaciones';
  if (motionPaused || !desktop.matches) return;
  const motion = await import('./motion');
  if (generation !== current) return;
  stopMotion = motion.start();
  refresh = motion.refresh;
}
desktop.addEventListener('change', configureMotion);
configureMotion();
motionButton?.addEventListener('click', () => { motionPaused = !motionPaused; configureMotion(); });
reducedMotion.addEventListener('change', event => { motionPaused = event.matches; configureMotion(); });
window.addEventListener('load', () => refresh(), { once: true });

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
window.matchMedia('(min-width: 961px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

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
  window.setTimeout(() => refresh(), motionPaused ? 0 : 700);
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
const carouselSection = document.querySelector<HTMLElement>('.expectations');
const carouselDelay = 5000;
let carouselTimer = 0;
let carouselHover = false;
const showSlide = (step: number) => {
  slideIndex = (slideIndex + step + slides.length) % slides.length;
  slides.forEach((slide, i) => { slide.hidden = i !== slideIndex; });
  const status = document.querySelector('#carousel-status');
  if (status) status.textContent = `${slideIndex + 1} / ${slides.length}`;
  if (!motionPaused) slides[slideIndex].animate([{ transform: 'translateY(10px)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'ease-out' });
};
const restartCarousel = () => {
  window.clearInterval(carouselTimer);
  carouselSection?.classList.remove('is-playing');
  if (motionPaused || carouselHover || document.hidden) return;
  void carouselSection?.offsetWidth;
  carouselSection?.classList.add('is-playing');
  carouselTimer = window.setInterval(() => showSlide(1), carouselDelay);
};
document.querySelectorAll<HTMLButtonElement>('[data-carousel]').forEach(button => button.addEventListener('click', () => {
  showSlide(button.dataset.carousel === 'next' ? 1 : -1);
  restartCarousel();
}));
carouselSection?.addEventListener('mouseenter', () => { carouselHover = true; restartCarousel(); });
carouselSection?.addEventListener('mouseleave', () => { carouselHover = false; restartCarousel(); });
carouselSection?.addEventListener('focusin', () => { carouselHover = true; restartCarousel(); });
carouselSection?.addEventListener('focusout', () => { carouselHover = false; restartCarousel(); });
document.addEventListener('visibilitychange', restartCarousel);
motionButton?.addEventListener('click', restartCarousel);
reducedMotion.addEventListener('change', restartCarousel);
restartCarousel();

document.querySelectorAll<HTMLAnchorElement>('[data-plan]').forEach(link => link.addEventListener('click', () => {
  const select = document.querySelector<HTMLSelectElement>('#service');
  if (select && link.dataset.plan) select.value = link.dataset.plan;
}));

document.querySelectorAll<HTMLDetailsElement>('.faq-list details').forEach(details => details.addEventListener('toggle', () => refresh()));
const privacy = document.querySelector<HTMLDetailsElement>('#privacidad');
document.querySelectorAll('a[href="#privacidad"]').forEach(link => link.addEventListener('click', () => { if (privacy) privacy.open = true; }));
if (location.hash === '#privacidad' && privacy) privacy.open = true;

const form = document.querySelector<HTMLFormElement>('#booking-form');
const formStatus = document.querySelector<HTMLElement>('#form-status');
const dateInput = document.querySelector<HTMLInputElement>('#date');
function colombiaToday() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
if (dateInput) dateInput.min = colombiaToday();
dateInput?.addEventListener('input', () => dateInput.setCustomValidity(''));
const slot = document.querySelector<HTMLSelectElement>('#slot');
const timeInput = document.querySelector<HTMLSelectElement>('#time');
const submitLabel = form?.querySelector('button[type="submit"] span');
function reflectSlot() {
  for (const input of [dateInput, timeInput]) {
    if (!input) continue;
    input.disabled = Boolean(slot?.value);
    input.closest('.field')?.toggleAttribute('hidden', input.disabled);
  }
  const hint = document.querySelector('#date-help');
  if (hint) hint.textContent = slot?.value ? 'Horario elegido en Colombia: ' + slot.selectedOptions[0].text : 'Hora de Colombia. La fecha está sujeta a confirmación.';
  if (submitLabel) submitLabel.textContent = slot?.value ? 'Reservar mi consulta' : 'Solicitar mi consulta';
}
async function loadSlots() {
  if (!slot) return;
  slot.length = 1;
  reflectSlot();
  const calendar = document.querySelector<HTMLElement>('#local-calendar');
  if (!calendar) return;
  calendar.hidden = true;
  try {
    const response = await fetch('/api/horarios', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!response.ok) return;
    const { slots } = await response.json();
    const format = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', dateStyle: 'full', timeStyle: 'short' });
    for (const value of slots) slot.add(new Option(format.format(new Date(value + ':00-05:00')), value));
    calendar.hidden = slot.length === 1;
  } catch { /* The contact form remains available if the calendar is offline. */ }
}
slot?.addEventListener('change', reflectSlot);
void loadSlots();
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
  const netlify = endpoint === 'netlify';
  let destination: URL;
  try {
    destination = new URL(netlify ? '/' : endpoint, window.location.origin);
    if (destination.protocol !== 'https:' && destination.origin !== window.location.origin) throw new Error('Invalid endpoint');
  } catch { showStatus('No es posible enviar la solicitud en este momento. Tus datos no se han enviado. Inténtalo más tarde.', true); return; }
  if (submit?.disabled) return;
  const selectedSlot = slot?.value || null;
  const selectedLabel = slot?.selectedOptions[0]?.text;
  if (slot) slot.disabled = true;
  if (submit) submit.disabled = true;
  if (label) label.textContent = 'Enviando solicitud…';
  formStatus.hidden = true;
  try {
    if (netlify) {
      const fields = new URLSearchParams();
      data.forEach((value, key) => fields.set(key, String(value)));
      fields.set('form-name', 'consulta');
      const result = await fetch(destination, {
        method: 'POST', body: fields, signal: AbortSignal.timeout(15000),
      });
      if (!result.ok) throw new Error('Netlify Forms rejected submission');
      showStatus('Solicitud enviada. Te contactaremos para acordar los detalles. Tu cita se reservará cuando confirmemos la disponibilidad contigo.');
      form.reset();
      return;
    }
    const response = await fetch(destination.href, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: data.get('name'), email: data.get('email'), phone: data.get('phone'), service: data.get('service'), preferredDate: data.get('preferredDate') || null, preferredTime: data.get('preferredTime') || 'sin-preferencia', ...(selectedSlot && { slot: selectedSlot }), consent: data.get('consent') === 'on', timezone: 'America/Bogota' }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 409 && selectedSlot) {
      await loadSlots();
      showStatus('Ese horario ya no está disponible. Elige otro o solicita que te contactemos.', true);
      return;
    }
    if (!response.ok) throw new Error('Request failed');
    const receipt = await response.json();
    if (receipt.registered !== true || !receipt.id || (selectedSlot && receipt.slot !== selectedSlot)) throw new Error('Missing receipt');
    if (selectedSlot) {
      showStatus('Consulta reservada para el ' + selectedLabel + ' (hora de Colombia). Referencia: ' + receipt.id);
      form.reset();
      await loadSlots();
      return;
    }
    showStatus('Recibimos tu solicitud. Te contactaremos para acordar los detalles. La cita quedará reservada cuando confirmemos la disponibilidad contigo.');
    form.reset();
  } catch {
    showStatus('No pudimos confirmar la recepción de tu solicitud. Conservamos lo que escribiste para que puedas intentarlo de nuevo. Si elegiste una hora, verifica la reserva con Esther antes de repetirla.', true);
  } finally {
    if (submit) submit.disabled = false;
    if (slot) slot.disabled = false;
    reflectSlot();
  }
});
form?.querySelector<HTMLInputElement>('#name')?.addEventListener('input', event => (event.currentTarget as HTMLInputElement).setCustomValidity(''));
