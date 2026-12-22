import { videoScenes } from '../data/video-scenes.js';

const clamp = value => Math.min(1, Math.max(0, value));

export function initVideoScrub() {
  const section = document.querySelector('[data-scroll-video]');
  if (!section) return;

  const sticky = section.querySelector('.scroll-video-sticky');
  const video = section.querySelector('#al-baraka-intro-video');
  const header = document.querySelector('.site-header');
  const progressBar = section.querySelector('#video-progress');
  const progressFill = section.querySelector('#video-progress-fill');
  const quickOrder = document.querySelector('#mobile-order-shortcut');
  const stages = [...section.querySelectorAll('[data-video-stage]')];
  const desktopQuery = window.matchMedia('(min-width: 781px)');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  if (!sticky || !video) return;

  const frameDuration = 1 / 24;
  let scrollFrame = 0;
  let duration = 0;
  let metadataReady = false;
  let frameReady = false;
  let seekInFlight = false;
  let pendingTime = 0;
  let lastSeekTime = -1;
  let sectionTop = 0;
  let scrollableDistance = 1;

  video.pause();
  video.muted = true;
  video.playsInline = true;
  video.preload = 'none';
  video.disableRemotePlayback = true;

  function revealHeader(amount) {
    if (!header) return;
    const reveal = clamp(amount);
    header.style.setProperty('--header-reveal', String(reveal));
    header.style.opacity = String(reveal);
    header.style.transform = `translateY(${(1 - reveal) * -105}%)`;
    header.classList.toggle('is-visible', reveal > 0.015);
    const hidden = reveal <= 0.015;
    header.setAttribute('aria-hidden', String(hidden));
    header.inert = hidden;
  }

  function measureSection() {
    sectionTop = section.getBoundingClientRect().top + window.scrollY;
    scrollableDistance = Math.max(1, section.offsetHeight - sticky.getBoundingClientRect().height);
  }

  function updateStages(progress) {
    if (!stages.length) return;
    const activeIndex = Math.min(stages.length - 1, Math.floor(progress * stages.length));
    stages.forEach((stage, index) => {
      const active = index === activeIndex;
      stage.classList.toggle('is-active', active);
      stage.setAttribute('aria-hidden', String(!active));
    });
  }

  function requestSeek() {
    if (!desktopQuery.matches || !metadataReady || !frameReady || !duration || seekInFlight || document.hidden) return;

    const maxTime = Math.max(0, duration - frameDuration);
    const target = Math.min(maxTime, Math.max(0, pendingTime));
    const alignedTime = Math.min(maxTime, Math.round(target / frameDuration) * frameDuration);
    if (Math.abs(video.currentTime - alignedTime) < 0.012) return;
    if (Math.abs(lastSeekTime - alignedTime) < 0.012) return;

    try {
      seekInFlight = true;
      lastSeekTime = alignedTime;
      video.currentTime = alignedTime;
    } catch {
      seekInFlight = false;
      lastSeekTime = -1;
    }
  }

  function updateFromScroll() {
    scrollFrame = 0;
    if (!desktopQuery.matches) {
      revealHeader(1);
      document.body.classList.add('after-intro');
      if (quickOrder) quickOrder.hidden = false;
      return;
    }

    measureSection();
    const progress = clamp((window.scrollY - sectionTop) / scrollableDistance);

    if (progressFill) progressFill.style.transform = `scaleX(${progress})`;
    if (progressBar) progressBar.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    section.style.setProperty('--scroll-progress', String(progress));
    updateStages(progress);

    // Navigation emerges in the final stretch and remains visible after the intro.
    revealHeader(clamp((progress - 0.84) / 0.14));
    const introFinished = window.scrollY >= sectionTop + scrollableDistance - 12;
    document.body.classList.toggle('after-intro', introFinished);
    if (quickOrder) quickOrder.hidden = !introFinished;

    if (metadataReady && duration) {
      pendingTime = progress * duration;
      requestSeek();
    }
  }

  function scheduleUpdate() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateFromScroll);
  }

  function onMetadata() {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    duration = video.duration;
    metadataReady = true;
    scheduleUpdate();
  }

  function onFrameReady() {
    if (!metadataReady) onMetadata();
    if (!metadataReady) return;
    frameReady = true;
    section.classList.add('is-video-ready');
    scheduleUpdate();
  }

  video.addEventListener('loadedmetadata', onMetadata);
  video.addEventListener('loadeddata', onFrameReady, { once: true });
  video.addEventListener('canplay', onFrameReady, { once: true });
  video.addEventListener('seeked', () => {
    seekInFlight = false;
    lastSeekTime = -1;
    if (desktopQuery.matches && Math.abs(pendingTime - video.currentTime) > frameDuration * 0.65) {
      window.requestAnimationFrame(requestSeek);
    }
  });
  video.addEventListener('error', () => {
    frameReady = false;
    section.classList.remove('is-video-ready');
    section.classList.add('is-video-failed');
  });

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('pageshow', scheduleUpdate);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scheduleUpdate();
  });

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(section);
    resizeObserver.observe(sticky);
  }

  function syncViewportMode() {
    if (desktopQuery.matches && !reducedMotion) {
      section.classList.remove('is-reduced-motion');
      video.preload = 'auto';
      if (video.readyState === HTMLMediaElement.HAVE_NOTHING) video.load();
      revealHeader(0);
      measureSection();
      scheduleUpdate();
      return;
    }

    video.pause();
    video.preload = 'none';
    revealHeader(1);
    document.body.classList.add('after-intro');
    if (quickOrder) quickOrder.hidden = false;

    if (desktopQuery.matches && reducedMotion) {
      section.classList.add('is-reduced-motion');
      section.style.setProperty('--scroll-progress', '1');
    }
  }

  if (typeof desktopQuery.addEventListener === 'function') desktopQuery.addEventListener('change', syncViewportMode);
  else desktopQuery.addListener(syncViewportMode);
  syncViewportMode();
}

export function initMobileIntroVideo() {
  const video = document.querySelector('#al-baraka-mobile-video');
  const shell = document.querySelector('#mobile-video-shell');
  const playButton = document.querySelector('#mobile-video-play');
  const status = document.querySelector('#mobile-video-status');
  const sceneTitle = document.querySelector('#mobile-video-scene-title');
  const sceneDescription = document.querySelector('#mobile-video-scene-description');
  if (!video || !shell || !playButton || !sceneTitle || !sceneDescription) return;

  const mobileQuery = window.matchMedia('(max-width: 780px)');
  let language = document.documentElement.lang === 'en' ? 'en' : 'ar';
  let currentSceneIndex = -1;
  video.preload = 'none';
  video.controls = false;
  video.removeAttribute('controls');
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.disableRemotePlayback = true;
  video.setAttribute('controlslist', 'nodownload noremoteplayback noplaybackrate');

  function updateScene(time = video.currentTime, force = false) {
    const index = Math.max(0, videoScenes.findIndex((scene, sceneIndex) => time >= scene.start && (time < scene.end || sceneIndex === videoScenes.length - 1)));
    if (!force && index === currentSceneIndex && sceneTitle.textContent) return;
    const scene = videoScenes[index] || videoScenes[0];
    currentSceneIndex = index;
    sceneTitle.textContent = scene.title[language];
    sceneDescription.textContent = scene.description[language];
  }

  function updatePlayOverlay() {
    const playing = !video.paused && !video.ended;
    playButton.hidden = playing;
    shell.classList.toggle('is-playing', playing);
    playButton.setAttribute('aria-label', playing
      ? (language === 'ar' ? 'إيقاف الفيديو مؤقتاً' : 'Pause the introduction video')
      : (language === 'ar' ? 'تشغيل فيديو المقدمة' : 'Play the introduction video'));
  }

  function setStatus(message = '') {
    if (status) status.textContent = message;
  }

  function onLanguageChange(event) {
    const nextLanguage = event.detail?.language;
    if (nextLanguage === 'ar' || nextLanguage === 'en') language = nextLanguage;
    updateScene(video.currentTime, true);
    video.setAttribute('aria-label', language === 'ar'
      ? 'مقطع فيديو تعريفي بمراحل إعداد الخبز في البركة'
      : 'An introductory video showing stages of bread preparation at Al Baraka');
    playButton.querySelector('span').textContent = language === 'ar' ? 'شاهدوا المقدمة' : 'Watch the introduction';
    playButton.setAttribute('aria-label', language === 'ar' ? 'تشغيل فيديو المقدمة' : 'Play the introduction video');
  }

  async function startPlayback() {
    if (!mobileQuery.matches) return;
    setStatus('');
    video.preload = 'metadata';
    if (video.readyState === HTMLMediaElement.HAVE_NOTHING) video.load();
    try {
      await video.play();
    } catch {
      updatePlayOverlay();
      setStatus(language === 'ar'
        ? 'تعذّر تشغيل الفيديو الآن. تحقّقوا من الاتصال وحاولوا مجدداً.'
        : 'The video could not play. Check your connection and try again.');
    }
  }

  playButton.addEventListener('click', event => {
    event.stopPropagation();
    if (video.paused || video.ended) {
      if (video.ended) video.currentTime = 0;
      startPlayback();
    } else {
      video.pause();
    }
  });

  video.addEventListener('click', () => {
    if (video.paused || video.ended) {
      if (video.ended) video.currentTime = 0;
      startPlayback();
    } else {
      video.pause();
    }
  });

  video.addEventListener('play', updatePlayOverlay);
  video.addEventListener('pause', updatePlayOverlay);
  video.addEventListener('ended', () => {
    updateScene(video.duration || video.currentTime);
    updatePlayOverlay();
  });
  video.addEventListener('timeupdate', () => updateScene());
  video.addEventListener('seeked', () => updateScene());
  video.addEventListener('error', () => {
    updatePlayOverlay();
    setStatus(language === 'ar'
      ? 'تعذّر تحميل الفيديو. حاولوا مجدداً عند توفر اتصال مستقر.'
      : 'The video could not be loaded. Please try again with a stable connection.');
  });

  window.addEventListener('al-baraka:language-change', onLanguageChange);
  if (typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', event => {
      if (!event.matches) {
        video.pause();
        video.preload = 'none';
      }
    });
  }
  updateScene(0);
  updatePlayOverlay();
}

export function initReveal() {
  const targets = [...document.querySelectorAll('.reveal')];
  if (!('IntersectionObserver' in window)) { targets.forEach(el => el.classList.add('is-in')); return; }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -45px 0px' });
  targets.forEach(el => observer.observe(el));
}
