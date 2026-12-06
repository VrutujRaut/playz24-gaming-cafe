const bookingForm = document.querySelector('#booking-form');
const bookingDate = document.querySelector('#date');
const bookingStatus = document.querySelector('#form-status');
const navToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
const setupSelect = document.querySelector('#setup');
const durationField = document.querySelector('#duration-field');
const durationSelect = document.querySelector('#duration');
const playersSelect = document.querySelector('#players');
const playersHint = document.querySelector('#players-hint');
const mobileBook = document.querySelector('.mobile-book');

function syncSessionDuration() {
  const isPool = setupSelect?.value === 'Pool table';
  if (durationField) durationField.hidden = isPool;
  if (durationSelect) {
    durationSelect.required = !isPool;
    if (isPool) durationSelect.value = '';
  }
}

function syncPlayerOptions() {
  if (!setupSelect || !playersSelect) return;

  const setup = setupSelect.value;
  const singlePlayer = setup === 'PS5 – Solo (1 Player)' || setup === 'Racing Cockpit (Racing Wheel)';
  const multiplayer = setup === 'PS5 – Multiplayer';
  const options = singlePlayer ? ['1 player'] : multiplayer
    ? ['2 players', '3 players', '4 players']
    : ['1 player', '2 players', '3 players', '4 players'];
  const previousValue = playersSelect.value;

  playersSelect.replaceChildren(new Option('Select players', ''));
  options.forEach((playerCount) => playersSelect.add(new Option(playerCount, playerCount)));
  playersSelect.value = singlePlayer ? '1 player' : options.includes(previousValue) ? previousValue : '';

  if (playersHint) {
    playersHint.hidden = !singlePlayer && !multiplayer;
    playersHint.textContent = singlePlayer
      ? 'This setup is for one player.'
      : 'Choose 2–4 players for this multiplayer setup.';
  }
}

function syncBookingOptions() {
  syncSessionDuration();
  syncPlayerOptions();
}

setupSelect?.addEventListener('change', syncBookingOptions);
syncBookingOptions();

if (bookingDate) {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  bookingDate.min = localToday;
}

const timeSelect = document.querySelector('#time');
if (timeSelect) {
  for (let minutes = 10 * 60; minutes <= 21 * 60 + 30; minutes += 30) {
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    const value = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    const label = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, hour, minute));
    timeSelect.add(new Option(label, value));
  }
}

bookingForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;

  const data = new FormData(bookingForm);
  const date = new Date(`${data.get('date')}T00:00:00`);
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(date);
  const message = [
    'Hi Playz24! I would like to enquire about a gaming session.',
    `Setup: ${data.get('setup')}`,
    `Preferred day: ${formattedDate}`,
    `Preferred time: ${data.get('time')}`,
    `Session length: ${data.get('setup') === 'Pool table' ? 'Per set' : data.get('duration')}`,
    `Players: ${data.get('players')}`,
    'Could you please confirm availability and the current rate?'
  ].join('\n');
  const whatsappUrl = `https://wa.me/919699556578?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  bookingStatus.textContent = 'Your enquiry is ready in WhatsApp. Send the message there to reach the cafe team.';
});

navToggle?.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!isOpen));
  siteNav?.classList.toggle('open', !isOpen);
});

const playTrack = document.querySelector('#play-track');
if (playTrack) {
  const playSlides = [...playTrack.querySelectorAll('.experience-item')];
  const playDots = [...document.querySelectorAll('[data-play-slide]')];
  const playCount = document.querySelector('.play-carousel-count');
  const previousPlay = document.querySelector('[data-play-previous]');
  const nextPlay = document.querySelector('[data-play-next]');
  let activePlayIndex = 0;
  let playScrollFrame = 0;

  const syncPlayCarousel = () => {
    playScrollFrame = 0;
    const center = playTrack.scrollLeft + playTrack.clientWidth / 2;
    activePlayIndex = playSlides.reduce((nearest, slide, index) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const nearestCenter = playSlides[nearest].offsetLeft + playSlides[nearest].offsetWidth / 2;
      return Math.abs(slideCenter - center) < Math.abs(nearestCenter - center) ? index : nearest;
    }, 0);

    playSlides.forEach((slide, index) => slide.classList.toggle('is-active', index === activePlayIndex));
    playDots.forEach((dot, index) => {
      if (index === activePlayIndex) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
      dot.classList.toggle('is-active', index === activePlayIndex);
    });
    if (playCount) playCount.textContent = `${String(activePlayIndex + 1).padStart(2, '0')} / ${String(playSlides.length).padStart(2, '0')}`;
    if (previousPlay) previousPlay.disabled = activePlayIndex === 0;
    if (nextPlay) nextPlay.disabled = activePlayIndex === playSlides.length - 1;
  };

  const schedulePlaySync = () => {
    if (!playScrollFrame) playScrollFrame = window.requestAnimationFrame(syncPlayCarousel);
  };

  const goToPlaySlide = (index) => {
    const slide = playSlides[index];
    if (!slide) return;
    const target = slide.offsetLeft - (playTrack.clientWidth - slide.offsetWidth) / 2;
    const maxScroll = playTrack.scrollWidth - playTrack.clientWidth;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    playTrack.scrollTo({ left: Math.max(0, Math.min(maxScroll, target)), behavior });
  };

  previousPlay?.addEventListener('click', () => goToPlaySlide(activePlayIndex - 1));
  nextPlay?.addEventListener('click', () => goToPlaySlide(activePlayIndex + 1));
  playDots.forEach((dot) => dot.addEventListener('click', () => goToPlaySlide(Number(dot.dataset.playSlide))));
  playTrack.addEventListener('scroll', schedulePlaySync, { passive: true });
  window.addEventListener('resize', schedulePlaySync);
  syncPlayCarousel();
}

const bookingSubmit = bookingForm?.querySelector('button[type="submit"]');
const rateTable = document.querySelector('.rate-table-wrap');
if (mobileBook && bookingSubmit) {
  const syncMobileBook = () => {
    const submitBounds = bookingSubmit.getBoundingClientRect();
    const mobileBounds = mobileBook.getBoundingClientRect();
    const bookingBounds = document.querySelector('.booking-panel')?.getBoundingClientRect();
    const rateBounds = rateTable?.getBoundingClientRect();
    const submitVisible = submitBounds.bottom > 0 && submitBounds.top < window.innerHeight;
    const bookingVisible = bookingBounds && bookingBounds.bottom > 72 && bookingBounds.top < window.innerHeight - 16;
    const ratesObscured = rateBounds && rateBounds.bottom > mobileBounds.top && rateBounds.top < mobileBounds.bottom;
    const hideForBooking = window.innerWidth <= 760 && bookingVisible;
    mobileBook.classList.toggle('is-hidden', hideForBooking || submitVisible || ratesObscured);
  };
  window.addEventListener('scroll', syncMobileBook, { passive: true });
  window.addEventListener('resize', syncMobileBook);
  window.addEventListener('pageshow', () => window.requestAnimationFrame(syncMobileBook));
  syncMobileBook();
  window.requestAnimationFrame(syncMobileBook);
}

siteNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navToggle?.setAttribute('aria-expanded', 'false');
    siteNav.classList.remove('open');
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteNav?.classList.contains('open')) {
    siteNav.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.focus();
  }
});
