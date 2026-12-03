/* =========================================================
   WEDDING INVITATION — Debasmita & Dillip
   Opening, music, countdown, scroll reveal, gallery and sharing.
   ========================================================= */
(() => {
  'use strict';


  /* ---------- ELEMENTS ---------- */
  const cover = document.getElementById('invitationCover');
  const page = document.getElementById('invitation');
  const audio = document.getElementById('weddingAudio');
  const musicToggle = document.getElementById('musicToggle');
  const musicStatus = document.getElementById('musicStatus');
  let invitationOpened = false;

  /* ---------- MUSIC: TAP TO OPEN + FALLBACK BUTTON ---------- */
  function setMusicUI(isPlaying, message = '') {
    if (!musicToggle) return;
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-label', isPlaying ? 'Pause wedding music' : 'Play wedding music');
    if (musicStatus) musicStatus.textContent = message || (isPlaying ? 'Music on' : 'Tap for music');
  }

  function startMusic() {
    if (!audio) return;
    audio.volume = 0.82;
    // Invoke play() immediately in the tap handler to keep the browser user-gesture permission.
    const playAttempt = audio.play();
    if (playAttempt && typeof playAttempt.then === 'function') {
      playAttempt.then(() => setMusicUI(true, 'Music on'))
        .catch(() => setMusicUI(false, 'Tap for music'));
    } else {
      setMusicUI(true, 'Music on');
    }
  }

  function pauseMusic() {
    if (!audio) return;
    audio.pause();
    setMusicUI(false, 'Tap for music');
  }

  if (audio) {
    audio.addEventListener('playing', () => setMusicUI(true, 'Music on'));
    audio.addEventListener('pause', () => setMusicUI(false, 'Tap for music'));
    audio.addEventListener('error', () => setMusicUI(false, 'Music unavailable'));
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (audio && !audio.paused) pauseMusic();
      else startMusic();
    });
  }


  /* ---------- OPEN INVITATION ---------- */
  function openInvitation() {
    if (invitationOpened || !cover || !page) return;
    invitationOpened = true;
    cover.classList.add('cover-dismissed');
    page.classList.add('page-visible');
    page.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cover-open');

    // Music starts from the visitor's tap on the invitation cover.
    startMusic();

    // Keep the music icon available as a discreet pause/retry control.
    if (musicToggle) musicToggle.classList.add('music-control-visible');
    window.setTimeout(() => cover.setAttribute('aria-hidden', 'true'), 1200);
    initializeReveal();
  }


  if (cover) {
    cover.addEventListener('click', openInvitation);
    cover.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openInvitation();
      }
    });
  }


  /* ---------- COUNTDOWN (10:00 AM IST, 6 DEC 2026) ---------- */
  const weddingDate = new Date('2026-12-06T13:00:00+05:30').getTime();
  const fields = {
    days: document.getElementById('days'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds')
  };

  function updateCountdown() {
    const remaining = weddingDate - Date.now();
    if (remaining <= 0) {
      Object.values(fields).forEach((el) => { if (el) el.textContent = '00'; });
      return;
    }
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    if (fields.days) fields.days.textContent = String(days).padStart(2, '0');
    if (fields.hours) fields.hours.textContent = String(hours).padStart(2, '0');
    if (fields.minutes) fields.minutes.textContent = String(minutes).padStart(2, '0');
    if (fields.seconds) fields.seconds.textContent = String(seconds).padStart(2, '0');
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);


  /* ---------- SCROLL REVEAL ---------- */
  const revealElements = document.querySelectorAll('.reveal');
  function initializeReveal() {
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach((el) => observer.observe(el));
  }


  /* ---------- PHOTO LIGHTBOX ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxClose = document.getElementById('lightboxClose');

  function closeLightbox() {
    if (!lightbox || !lightboxImage) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImage.src = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!lightbox || !lightboxImage) return;
      lightboxImage.src = button.dataset.lightbox;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (lightboxClose) lightboxClose.focus();
    });
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox && lightbox.classList.contains('is-open')) closeLightbox();
  });


  /* ---------- SHARE INVITATION ---------- */
  const shareButton = document.getElementById('shareButton');
  if (shareButton) {
    shareButton.addEventListener('click', async () => {
      const shareData = {
        title: 'Debasmita & Dillip — Wedding Invitation',
        text: 'You are warmly invited to celebrate the wedding of Debasmita Behera & Dillip Kumar Nayak on 6 December 2026.',
        url: window.location.href
      };
      try {
        if (navigator.share) await navigator.share(shareData);
        else if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(window.location.href);
          shareButton.innerHTML = 'Invitation link copied <span>✓</span>';
          window.setTimeout(() => { shareButton.innerHTML = 'Share this invitation <span>↗</span>'; }, 2500);
        } else {
          window.prompt('Copy and share this invitation link:', window.location.href);
        }
      } catch (_) {
        // Closing the native share sheet is normal.
      }
    });
  }
})();
