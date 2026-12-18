/* ==========================================================================
   Serene Women's Care Hospital — Interactive Motion & Smooth Scroll Engine
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Header Scroll State & Mobile Menu
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  const updateHeader = () => {
    if (window.scrollY > 24) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('mobile-open'));
    });
  }

  /* ------------------------------------------------------------------------
     2. Smooth Inertia Scrolling (Desktop Wheel + Anchor Links)
     ------------------------------------------------------------------------ */
  let targetScroll = window.scrollY;
  let currentScroll = window.scrollY;
  let isSmoothLoopActive = false;

  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (!prefersReducedMotion && !isTouchDevice) {
    window.addEventListener(
      'wheel',
      (e) => {
        // Don't hijack scroll inside modal
        if (document.getElementById('bookingModal')?.classList.contains('open')) return;
        e.preventDefault();
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        targetScroll = Math.max(0, Math.min(maxScroll, targetScroll + e.deltaY * 0.95));

        if (!isSmoothLoopActive) {
          isSmoothLoopActive = true;
          requestAnimationFrame(smoothScrollLoop);
        }
      },
      { passive: false }
    );

    window.addEventListener('scroll', () => {
      if (!isSmoothLoopActive) {
        targetScroll = window.scrollY;
        currentScroll = window.scrollY;
      }
    });
  }

  function smoothScrollLoop() {
    currentScroll += (targetScroll - currentScroll) * 0.11;
    if (Math.abs(targetScroll - currentScroll) < 0.5) {
      window.scrollTo(0, targetScroll);
      isSmoothLoopActive = false;
      return;
    }
    window.scrollTo(0, currentScroll);
    requestAnimationFrame(smoothScrollLoop);
  }

  // Smooth anchor scrolling with header offset
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const targetEl = document.querySelector(id);
      if (!targetEl) return;

      e.preventDefault();
      const offsetTop = targetEl.getBoundingClientRect().top + window.scrollY - 78;
      if (!prefersReducedMotion && !isTouchDevice) {
        targetScroll = Math.max(0, offsetTop);
        if (!isSmoothLoopActive) {
          isSmoothLoopActive = true;
          requestAnimationFrame(smoothScrollLoop);
        }
      } else {
        window.scrollTo({ top: offsetTop, behavior: 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Reveal on Scroll & Animated Number Counters
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('[data-reveal]').forEach((el, idx) => {
    el.style.transitionDelay = `${(idx % 4) * 70}ms`;
    revealObserver.observe(el);
  });

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10) || 0;
        const suffix = el.dataset.suffix || '';
        const duration = 1400;
        const startTime = performance.now();

        function tick(now) {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );

  document.querySelectorAll('[data-count]').forEach((el) => counterObserver.observe(el));

  /* ------------------------------------------------------------------------
     4. Subtle Scroll Parallax on Floating Badges
     ------------------------------------------------------------------------ */
  const parallaxItems = document.querySelectorAll('[data-parallax]');
  const updateParallax = () => {
    if (prefersReducedMotion || window.innerWidth < 768) return;
    const scrollY = window.scrollY;
    parallaxItems.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.05;
      el.style.transform = `translate3d(0, ${Math.round(scrollY * speed * -0.5)}px, 0)`;
    });
  };
  window.addEventListener('scroll', updateParallax, { passive: true });

  /* ------------------------------------------------------------------------
     5. Scroll-Driven Care Journey Canvas (60fps) + Sanctuary Flow Video Tour
     ------------------------------------------------------------------------ */
  const storyTrack = document.getElementById('scrollStoryTrack');
  const canvas = document.getElementById('careJourneyCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const scrollBarFill = document.getElementById('scrollBarFill');
  const scrollPct = document.getElementById('scrollPct');
  const scrollStageLabel = document.getElementById('scrollStageLabel');
  const storySteps = document.querySelectorAll('.story-step');

  let scrollProgress = 0;
  let ambientTick = 0;

  const stageNames = [
    'Stage 1 / 3 • Warm Consultation',
    'Stage 2 / 3 • Personalized Birth Plan',
    'Stage 3 / 3 • Gentle New Beginnings'
  ];

  function updateStoryScroll() {
    if (!storyTrack) return;
    const rect = storyTrack.getBoundingClientRect();
    const scrollable = Math.max(1, storyTrack.offsetHeight - window.innerHeight);
    const raw = -rect.top / scrollable;
    scrollProgress = Math.max(0, Math.min(1, raw));

    if (scrollBarFill) scrollBarFill.style.width = `${(scrollProgress * 100).toFixed(1)}%`;
    if (scrollPct) scrollPct.textContent = `${Math.round(scrollProgress * 100)}%`;

    const activeIdx = scrollProgress < 0.34 ? 0 : scrollProgress < 0.68 ? 1 : 2;
    if (scrollStageLabel) scrollStageLabel.textContent = stageNames[activeIdx];
    storySteps.forEach((step, idx) => {
      step.classList.toggle('active', idx === activeIdx);
    });
  }

  window.addEventListener('scroll', updateStoryScroll, { passive: true });
  updateStoryScroll();

  // Interactive Canvas Motion Graphic (smoothly responds to scrollProgress)
  function renderCareCanvas() {
    if (!ctx) return;
    ambientTick += 0.018;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2 - 12;

    ctx.clearRect(0, 0, w, h);

    // Background soft radial glow shifting with scrollProgress
    const bgGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 320);
    bgGrad.addColorStop(0, `rgba(244, 182, 198, ${0.22 + scrollProgress * 0.14})`);
    bgGrad.addColorStop(0.55, `rgba(125, 211, 199, ${0.12 + (1 - scrollProgress) * 0.08})`);
    bgGrad.addColorStop(1, 'rgba(20, 8, 15, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Concentric protective aura rings (3D orbital tilt when 3D mode enabled)
    const is3DOrbit = document.getElementById('toggle3DCanvas')?.checked ?? true;
    for (let i = 0; i < 4; i++) {
      const baseR = 68 + i * 36 + scrollProgress * 28 + Math.sin(ambientTick + i) * 4;
      ctx.beginPath();
      if (is3DOrbit) {
        const tiltY = 0.48 + Math.sin(scrollProgress * Math.PI + i * 0.6) * 0.32;
        const rot = scrollProgress * 1.4 + i * 0.45 + ambientTick * 0.18;
        ctx.ellipse(cx, cy, baseR, baseR * tiltY, rot, 0, Math.PI * 2);
      } else {
        ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      }
      ctx.strokeStyle = i % 2 === 0
        ? `rgba(244, 182, 198, ${0.34 - i * 0.06})`
        : `rgba(125, 211, 199, ${0.3 - i * 0.05})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Blooming Lotus Petals rotating & opening with scrollProgress
    const petalCount = 8;
    const openAngle = 0.25 + scrollProgress * 0.75;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(scrollProgress * Math.PI * 0.5 + ambientTick * 0.12);

    for (let p = 0; p < petalCount; p++) {
      ctx.save();
      ctx.rotate((p * Math.PI * 2) / petalCount);
      ctx.beginPath();
      const len = 72 + scrollProgress * 44;
      const spread = 24 * openAngle;
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(spread, -len * 0.55, 0, -len);
      ctx.quadraticCurveTo(-spread, -len * 0.55, 0, 0);
      ctx.fillStyle = p % 2 === 0
        ? 'rgba(244, 182, 198, 0.28)'
        : 'rgba(125, 211, 199, 0.22)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Gentle Heartbeat / Care Wave across center
    ctx.beginPath();
    for (let x = 60; x <= w - 60; x += 4) {
      const norm = (x - 60) / (w - 120);
      const env = Math.sin(norm * Math.PI);
      const wave =
        Math.sin(norm * 14 - ambientTick * 2.2) * (10 + scrollProgress * 14) * env;
      const y = cy + wave;
      if (x === 60) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(255, 232, 239, 0.75)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Floating Care Particles
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + ambientTick * 0.25 + scrollProgress * 2;
      const dist = 120 + (i % 3) * 42 + Math.sin(ambientTick + i) * 10;
      const px = cx + Math.cos(angle) * dist;
      const py = cy + Math.sin(angle) * dist * 0.72;
      ctx.beginPath();
      ctx.arc(px, py, 2.5 + (i % 2), 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 182, 198, 0.7)' : 'rgba(125, 211, 199, 0.7)';
      ctx.fill();
    }

    // Center Emblem Label
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    const label =
      scrollProgress < 0.34
        ? '01 • Warm Consultation & 4D Care'
        : scrollProgress < 0.68
        ? '02 • Personalized Maternity Journey'
        : '03 • Gentle Delivery & Newborn Care';
    ctx.fillText(label, cx, cy + 148);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Scroll through the Care Journey stages', cx, cy + 170);

    requestAnimationFrame(renderCareCanvas);
  }

  if (ctx) {
    requestAnimationFrame(renderCareCanvas);
  }

  /* ------------------------------------------------------------------------
     5b. Sanctuary Google Flow Video Tour (Smooth Auto-Play on Scroll)
     ------------------------------------------------------------------------ */
  const videoTourCard = document.getElementById('videoTourCard');
  const sanctuaryVideo = document.getElementById('sanctuaryFlowVideo');
  const videoToggleBtn = document.getElementById('videoToggleBtn');
  const videoToggleIcon = document.getElementById('videoToggleIcon');
  const videoToggleText = document.getElementById('videoToggleText');
  let userPausedVideo = false;

  const setVideoBtnState = (isPlaying) => {
    if (!videoToggleIcon || !videoToggleText) return;
    videoToggleIcon.textContent = isPlaying ? '❚❚' : '▶';
    videoToggleText.textContent = isPlaying ? 'Playing' : 'Paused';
  };

  if (sanctuaryVideo && videoTourCard) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            videoTourCard.classList.add('in-view');
            if (!userPausedVideo) {
              sanctuaryVideo.play().then(() => setVideoBtnState(true)).catch(() => {});
            }
          } else {
            videoTourCard.classList.remove('in-view');
            sanctuaryVideo.pause();
            setVideoBtnState(false);
          }
        });
      },
      { threshold: 0.35 }
    );
    videoObserver.observe(videoTourCard);

    videoToggleBtn?.addEventListener('click', () => {
      if (sanctuaryVideo.paused) {
        userPausedVideo = false;
        sanctuaryVideo.play().then(() => setVideoBtnState(true)).catch(() => {});
      } else {
        userPausedVideo = true;
        sanctuaryVideo.pause();
        setVideoBtnState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Appointment Modal Logic
     ------------------------------------------------------------------------ */
  const modal = document.getElementById('bookingModal');
  const closeModal = document.getElementById('closeModal');
  const bookingForm = document.getElementById('bookingForm');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const doneBookingBtn = document.getElementById('doneBookingBtn');
  const deptSelect = document.getElementById('deptSelect');

  const openModal = (deptName) => {
    if (!modal) return;
    if (deptName && deptSelect) {
      Array.from(deptSelect.options).forEach((opt) => {
        if (opt.text.includes(deptName.split('&')[0].trim())) {
          deptSelect.value = opt.value;
        }
      });
    }
    bookingForm.style.display = 'grid';
    bookingSuccess.classList.remove('visible');
    modal.classList.add('open');
  };

  const hideModal = () => modal?.classList.remove('open');

  document.querySelectorAll('.open-booking-btn').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.dept));
  });

  closeModal?.addEventListener('click', hideModal);
  doneBookingBtn?.addEventListener('click', hideModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) hideModal();
  });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    bookingForm.style.display = 'none';
    bookingSuccess.classList.add('visible');
    bookingForm.reset();
  });

  /* ------------------------------------------------------------------------
     7. Live Theme & 3D Animation Preview Switcher
     ------------------------------------------------------------------------ */
  const previewPill = document.getElementById('previewTogglePill');
  const previewPanel = document.getElementById('previewPanel');
  const themeButtons = document.querySelectorAll('[data-set-theme]');
  const toggle3DDepth = document.getElementById('toggle3DDepth');
  const toggle3DTilt = document.getElementById('toggle3DTilt');

  previewPill?.addEventListener('click', () => {
    previewPanel?.classList.toggle('open');
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.setTheme;
      themeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (theme === 'plum-rose') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', theme);
      }
    });
  });

  toggle3DDepth?.addEventListener('change', (e) => {
    document.body.classList.toggle('anim-3d-depth', e.target.checked);
  });

  // 3D Interactive Card Tilt on Hover
  const tiltCards = document.querySelectorAll('.dept-card, .doctor-card, .feature-box');
  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      if (!(toggle3DTilt?.checked ?? true) || window.innerWidth < 768) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ------------------------------------------------------------------------
     8. 3D Hero: 30-Tick Semicircle Gauge, Pointer Parallax & Autoplay Recovery
     ------------------------------------------------------------------------ */
  const heroBgVideo = document.getElementById('heroBgVideo');
  if (heroBgVideo) {
    const resumeHeroVideo = () => {
      if (heroBgVideo.paused) heroBgVideo.play().catch(() => {});
    };
    window.addEventListener('pointerdown', resumeHeroVideo, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) resumeHeroVideo();
    });
  }

  // 30-tick 200-degree semicircle gauge
  const gaugeTicksGroup = document.getElementById('gaugeTicks');
  const gaugeBpmEl = document.getElementById('gaugeBpm');
  if (gaugeTicksGroup && gaugeBpmEl) {
    const totalTicks = 30;
    const litCount = Math.round(totalTicks * 0.72); // 72% lit in coral
    const cx = 110;
    const cy = 112;
    const rOuter = 94;
    const rInner = 78;
    const startDeg = -190;
    const spanDeg = 200;

    const tickEls = [];
    for (let i = 0; i < totalTicks; i++) {
      const deg = startDeg + (i / (totalTicks - 1)) * spanDeg;
      const rad = (deg * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * rInner;
      const y1 = cy + Math.sin(rad) * rInner;
      const x2 = cx + Math.cos(rad) * rOuter;
      const y2 = cy + Math.sin(rad) * rOuter;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1.toFixed(1));
      line.setAttribute('y1', y1.toFixed(1));
      line.setAttribute('x2', x2.toFixed(1));
      line.setAttribute('y2', y2.toFixed(1));
      line.setAttribute('class', 'gauge-tick');
      gaugeTicksGroup.appendChild(line);
      tickEls.push(line);
    }

    // Light ticks one by one & count up score over 1.4s easeOutCubic
    const targetScore = 98;
    const animStart = performance.now() + 380;
    const duration = 1400;

    function animateGauge(now) {
      if (now < animStart) {
        requestAnimationFrame(animateGauge);
        return;
      }
      const p = Math.min(1, (now - animStart) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      gaugeBpmEl.textContent = Math.round(targetScore * eased);
      const activeTicks = Math.round(litCount * eased);
      for (let i = 0; i < activeTicks; i++) {
        tickEls[i]?.classList.add('lit');
      }
      if (p < 1) requestAnimationFrame(animateGauge);
    }
    requestAnimationFrame(animateGauge);
  }

  // Pointer-tracking parallax for frosted glass HUD cards (4-14px depth)
  const glassCards = document.querySelectorAll('.hero-3d-stage .glass-pop[data-depth]');
  if (glassCards.length && !prefersReducedMotion && !isTouchDevice) {
    let ptrX = 0;
    let ptrY = 0;
    let curX = 0;
    let curY = 0;

    window.addEventListener('pointermove', (e) => {
      ptrX = (e.clientX / window.innerWidth - 0.5) * 2;
      ptrY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function parallaxLoop() {
      curX += (ptrX - curX) * 0.08;
      curY += (ptrY - curY) * 0.08;
      glassCards.forEach((el) => {
        const depth = parseFloat(el.dataset.depth) || 8;
        el.style.translate = `${(curX * depth).toFixed(2)}px ${(curY * depth).toFixed(2)}px`;
      });
      requestAnimationFrame(parallaxLoop);
    }
    requestAnimationFrame(parallaxLoop);
  }
})();
