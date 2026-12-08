import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  attach3DTilt,
  attachMagnetic,
  drawSVGPaths,
  prefersReduced,
  revealCards,
  revealSectionHead,
  splitChars,
  splitWords,
} from './motionHelpers.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Dramatic & Editorial Hero + Navbar Master Timeline.
 */
export function playHeroEntrance() {
  if (prefersReduced()) {
    document.querySelectorAll('.hero-anim').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  const hero = document.querySelector('.hero');
  if (!hero || hero.dataset.heroPlayed === 'true') return;
  hero.dataset.heroPlayed = 'true';

  const titleEl = hero.querySelector('.hero-title');
  const words = splitWords(titleEl, 'hero-word');
  const brandChars = splitChars(document.querySelector('.navbar .brand-text strong'), 'nav-char');

  const ctx = gsap.context(() => {
    gsap.set('.hero-anim', { opacity: 1, clearProps: 'transform,transition' });

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // Navbar choreography
    tl.fromTo(
      '.navbar .brand-logo-badge',
      { clipPath: 'circle(0% at 50% 50%)', scale: 0.65, rotate: -18, opacity: 0 },
      { clipPath: 'circle(100% at 50% 50%)', scale: 1, rotate: 0, opacity: 1, duration: 0.65 },
      0
    )
      .from(brandChars, { y: 12, opacity: 0, duration: 0.4, stagger: 0.025 }, 0.06)
      .from('.navbar .nav-links a', { y: -16, opacity: 0, duration: 0.48, stagger: 0.05 }, 0.1)
      .from(
        '.navbar .nav-actions > *',
        { y: -14, opacity: 0, duration: 0.48, stagger: 0.08 },
        0.16
      );

    // Hero 8+ Stage Master Sequence
    tl.fromTo(
      '.hero .pill-badge',
      { clipPath: 'inset(0 100% 0 0)', x: -16, opacity: 0 },
      { clipPath: 'inset(0 0% 0 0)', x: 0, opacity: 1, duration: 0.72 },
      0.1
    )
      .from(
        words,
        {
          yPercent: 120,
          rotateX: -28,
          opacity: 0,
          duration: 0.88,
          stagger: 0.038,
        },
        0.22
      )
      .fromTo(
        '.hero-subtitle',
        { y: 26, opacity: 0, filter: 'blur(8px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.75 },
        0.56
      )
      .from('.hero-cta-group .btn-primary', { y: 26, scale: 0.9, opacity: 0, duration: 0.65 }, 0.68)
      .from('.hero-cta-group .btn-glass', { x: 24, y: 16, opacity: 0, duration: 0.65 }, 0.78)
      .from('.hero-stats .stat-item', { y: 24, opacity: 0, duration: 0.6, stagger: 0.12 }, 0.84)
      .from('.hero-visual', { x: 52, scale: 0.9, rotateY: -10, opacity: 0, duration: 1.05 }, 0.34)
      .from('.hero-visual .deck-footer', { y: 18, opacity: 0, duration: 0.55 }, 0.92);
  });

  return ctx;
}

/**
 * High-Intensity Section-by-Section ScrollTrigger & Interactive Motion Engine.
 */
export function initScrollMotion() {
  if (prefersReduced()) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('gsap-motion-active');
  document.querySelectorAll('.reveal').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
    el.style.transition = 'none';
  });

  const mm = gsap.matchMedia();
  let detachMagnetic = null;
  let detachTilt = null;
  let detachOrbPointer = null;

  mm.add(
    {
      isDesktop: '(min-width: 769px)',
      isMobile: '(max-width: 768px)',
    },
    (context) => {
      const { isDesktop } = context.conditions;

      // Desktop-only magnetic CTAs, 3D tilt & ambient orb parallax
      if (isDesktop) {
        detachMagnetic = attachMagnetic(
          '.hero-cta-group .btn-primary, .nav-cta, #immersion .btn-primary'
        );
        detachTilt = attach3DTilt(
          '#pillars .pillar-card, #initiativesGrid .init-card, #journey .benefit-card, #portal .portal-card',
          4.5
        );

        gsap.to('.orb-1', {
          yPercent: -24,
          ease: 'none',
          scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1 },
        });
        gsap.to('.orb-2', {
          yPercent: 26,
          ease: 'none',
          scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1 },
        });
        gsap.to('.orb-3', {
          xPercent: -14,
          yPercent: -16,
          ease: 'none',
          scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1 },
        });

        // Subtle 60fps quickTo pointer parallax on ambient orbs (desktop only)
        const orb1X = gsap.quickTo('.orb-1', 'x', { duration: 0.9, ease: 'power2.out' });
        const orb2X = gsap.quickTo('.orb-2', 'x', { duration: 1.1, ease: 'power2.out' });
        const onOrbPointer = (e) => {
          const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
          orb1X(nx * 28);
          orb2X(-nx * 24);
        };
        window.addEventListener('pointermove', onOrbPointer, { passive: true });
        detachOrbPointer = () => window.removeEventListener('pointermove', onOrbPointer);

        // Scroll-linked Hero exit transformation
        gsap.to('.hero-content', {
          yPercent: -10,
          opacity: 0.72,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.7 },
        });
        gsap.to('.hero-visual', {
          yPercent: 10,
          rotateY: -5,
          scale: 0.96,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 },
        });
      }

      // 1. PILLARS — Structured & Elegant
      revealSectionHead('#pillars', isDesktop);
      revealCards('#pillars .pillar-card', '#pillars .pillars-grid', {
        isDesktop,
        y: 52,
        rotateX: 14,
        stagger: 0.14,
      });
      gsap.from('#pillars .pillar-icon', {
        scale: 0.45,
        rotate: -16,
        duration: 0.75,
        stagger: 0.14,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '#pillars .pillars-grid', start: 'top 85%', once: true },
      });
      gsap.from('#pillars .pillar-meta li', {
        x: -20,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#pillars .pillars-grid', start: 'top 80%', once: true },
      });

      // 2. INTERACTIVE STUDIO — Responsive & Playful
      revealSectionHead('#experience-hub', isDesktop);
      gsap.fromTo(
        '#experience-hub .hub-shell',
        {
          clipPath: isDesktop ? 'inset(10% 4% 10% 4%)' : 'none',
          y: 40,
          scale: isDesktop ? 0.95 : 1,
          opacity: 0,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: { trigger: '#experience-hub', start: 'top 84%', once: true },
        }
      );
      gsap.from('#experience-hub .hub-tab', {
        y: 20,
        scale: 0.92,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: '#experience-hub .hub-shell', start: 'top 82%', once: true },
      });
      gsap.from('#experience-hub .booth-feat', {
        x: -22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#experience-hub .hub-shell', start: 'top 80%', once: true },
      });
      drawSVGPaths('#experience-hub .timer-ring', '#experience-hub .hub-shell');

      // 3. CONVERSATION LOUNGE — Organic & Human
      revealSectionHead('#conversations', isDesktop);
      gsap.from('#conversations .lounge-shell', {
        y: 42,
        scale: isDesktop ? 0.96 : 1,
        opacity: 0,
        duration: 0.85,
        ease: 'expo.out',
        scrollTrigger: { trigger: '#conversations', start: 'top 84%', once: true },
      });
      gsap.from('#conversations .channel-btn', {
        x: -28,
        opacity: 0,
        duration: 0.52,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#conversations .lounge-shell', start: 'top 82%', once: true },
      });
      gsap.from('#chatFeed .chat-msg', {
        x: (i) => (i % 2 === 0 ? -32 : 28),
        y: 14,
        opacity: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#chatFeed', start: 'top 84%', once: true },
      });
      gsap.from('#quickReplies button', {
        scale: 0.85,
        y: 12,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: '#quickReplies', start: 'top 90%', once: true },
      });

      // 4. PROGRAMS & INITIATIVES — Dynamic & Engaging
      revealSectionHead('#initiatives', isDesktop);
      gsap.from('#initiatives .filter-pill', {
        y: 18,
        scale: 0.92,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: '#initiatives .filter-bar', start: 'top 86%', once: true },
      });
      revealCards('#initiativesGrid .init-card', '#initiativesGrid', {
        isDesktop,
        y: 48,
        rotateX: 8,
        clip: true,
        stagger: 0.08,
      });

      // 5. 30-DAY JOURNEY — Progressive & Immersive
      revealSectionHead('#journey', isDesktop);
      gsap.from('#journey .journey-step', {
        x: isDesktop ? -38 : -16,
        opacity: 0,
        duration: 0.58,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#journey .journey-shell', start: 'top 84%', once: true },
      });
      gsap.from('#journey .week-num', {
        scale: 0.55,
        rotate: -12,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: 'back.out(1.8)',
        scrollTrigger: { trigger: '#journey .journey-shell', start: 'top 84%', once: true },
      });
      gsap.fromTo(
        '#journeyProgressFill',
        { scaleX: 0.25, transformOrigin: 'left center' },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#journey .journey-shell',
            start: 'top 75%',
            end: 'bottom 45%',
            scrub: 0.8,
          },
        }
      );
      gsap.from('#journeyDetail', {
        x: isDesktop ? 44 : 0,
        y: isDesktop ? 0 : 28,
        opacity: 0,
        duration: 0.85,
        ease: 'expo.out',
        scrollTrigger: { trigger: '#journey .journey-shell', start: 'top 84%', once: true },
      });

      // 6. PRIVILEGES — Refined & Confident
      gsap.from('#journey .benefits-header', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#journey .benefits-header', start: 'top 86%', once: true },
      });
      revealCards('#journey .benefit-card', '#journey .benefits-grid', {
        isDesktop,
        y: 42,
        rotateY: -8,
        stagger: 0.09,
      });
      gsap.from('#journey .benefit-num', {
        scale: 0.55,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: '#journey .benefits-grid', start: 'top 84%', once: true },
      });

      // 7. ACADEMIC IMMERSION — Informative & Fluid
      gsap.from('#immersion .immersion-copy', {
        x: isDesktop ? -48 : 0,
        y: isDesktop ? 0 : 28,
        opacity: 0,
        duration: 0.85,
        ease: 'expo.out',
        scrollTrigger: { trigger: '#immersion', start: 'top 84%', once: true },
      });
      gsap.from('#immersion .imm-chip', {
        y: 22,
        scale: 0.9,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'back.out(1.5)',
        scrollTrigger: {
          trigger: '#immersion .immersion-highlights',
          start: 'top 86%',
          once: true,
        },
      });
      gsap.from('#immersion .immersion-list li', {
        x: -20,
        opacity: 0,
        duration: 0.45,
        stagger: 0.09,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#immersion .immersion-list', start: 'top 86%', once: true },
      });
      gsap.from('#immersion .immersion-calc', {
        x: isDesktop ? 48 : 0,
        y: isDesktop ? 0 : 28,
        opacity: 0,
        duration: 0.85,
        ease: 'expo.out',
        scrollTrigger: { trigger: '#immersion', start: 'top 84%', once: true },
      });

      // 8. APPLICATION PORTAL — Organized & Energetic
      revealSectionHead('#portal', isDesktop);
      gsap.from('#portal .portal-card', {
        y: 40,
        scale: 0.92,
        opacity: 0,
        duration: 0.68,
        stagger: { amount: 0.5, from: 'start', grid: isDesktop ? [3, 3] : 'auto' },
        ease: 'expo.out',
        scrollTrigger: { trigger: '#portal .portal-grid', start: 'top 86%', once: true },
      });

      // 9. TESTIMONIALS & FAQ — Editorial & Calm
      gsap.from('#faq .voice-card', {
        clipPath: isDesktop ? 'inset(0 0 18% 0)' : 'none',
        x: isDesktop ? -32 : 0,
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.14,
        ease: 'expo.out',
        scrollTrigger: { trigger: '#faq .voices-stack', start: 'top 85%', once: true },
      });
      gsap.from('#faq .voice-avatar', {
        scale: 0.45,
        rotate: -22,
        duration: 0.65,
        stagger: 0.14,
        ease: 'back.out(1.9)',
        scrollTrigger: { trigger: '#faq .voices-stack', start: 'top 85%', once: true },
      });
      gsap.from('#faq .faq-item', {
        x: isDesktop ? 28 : 0,
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#faqList', start: 'top 86%', once: true },
      });

      // 10. FOOTER — Strong Finish
      gsap.from('footer.footer .footer-grid > div', {
        y: 30,
        opacity: 0,
        duration: 0.68,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: 'footer.footer', start: 'top 92%', once: true },
      });

      return () => {
        detachMagnetic?.();
        detachTilt?.();
        detachOrbPointer?.();
      };
    }
  );

  // Interactive Motion Hooks
  document.querySelectorAll('.hub-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (prefersReduced()) return;
      const panel = document.getElementById(`tab-${btn.dataset.tab}`);
      if (panel) {
        gsap.fromTo(
          panel,
          { clipPath: 'inset(0 0 14% 0)', y: 20, opacity: 0.25 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: 'expo.out',
            overwrite: 'auto',
          }
        );
      }
    });
  });

  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      if (prefersReduced()) return;
      requestAnimationFrame(() => {
        const visibleCards = [...document.querySelectorAll('#initiativesGrid .init-card')].filter(
          (c) => c.style.display !== 'none' && !c.classList.contains('is-hidden')
        );
        gsap.fromTo(
          visibleCards,
          { scale: 0.9, y: 22, opacity: 0.2 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.05,
            ease: 'expo.out',
            overwrite: 'auto',
          }
        );
      });
    });
  });

  document.querySelectorAll('.channel-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (prefersReduced()) return;
      requestAnimationFrame(() => {
        gsap.from('#chatFeed .chat-msg', {
          x: -24,
          opacity: 0,
          duration: 0.45,
          stagger: 0.09,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    });
  });

  document.querySelectorAll('#quickReplies button').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (prefersReduced()) return;
      gsap.fromTo(chip, { scale: 0.92 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
    });
  });

  document.querySelectorAll('.journey-step').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (prefersReduced()) return;
      const bodyEl = document.getElementById('journeyDetailBody');
      if (bodyEl) {
        gsap.fromTo(
          bodyEl,
          { x: 22, opacity: 0.15 },
          { x: 0, opacity: 1, duration: 0.48, ease: 'power3.out', overwrite: 'auto' }
        );
      }
    });
  });

  ['immersionDays', 'immersionStudents'].forEach((id) => {
    const input = document.getElementById(id);
    input?.addEventListener('input', () => {
      if (prefersReduced()) return;
      const totalEl = document.getElementById('immersionTotal');
      if (totalEl) {
        gsap.fromTo(
          totalEl,
          { scale: 1.07 },
          { scale: 1, duration: 0.3, ease: 'back.out(1.7)', overwrite: 'auto' }
        );
      }
    });
  });

  // Studio interactive button feedback (Booth, Matchmaker, Streak)
  document.getElementById('boothStartBtn')?.addEventListener('click', () => {
    if (prefersReduced()) return;
    gsap.fromTo(
      '#experience-hub .timer-ring',
      { scale: 0.92 },
      { scale: 1, duration: 0.45, ease: 'back.out(1.8)', overwrite: 'auto' }
    );
  });

  document.getElementById('streakWinBtn')?.addEventListener('click', () => {
    if (prefersReduced()) return;
    gsap.fromTo(
      '#streakLadder',
      { scale: 0.98 },
      { scale: 1, duration: 0.4, ease: 'back.out(1.7)', overwrite: 'auto' }
    );
  });

  document.getElementById('streakLoseBtn')?.addEventListener('click', () => {
    if (prefersReduced()) return;
    gsap.fromTo(
      '#streakLadder',
      { x: -5 },
      { x: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }
    );
  });

  document.getElementById('hamburger')?.addEventListener('click', () => {
    if (prefersReduced()) return;
    requestAnimationFrame(() => {
      const links = document.querySelectorAll('#mobileDrawer a');
      if (links.length) {
        gsap.fromTo(
          links,
          { x: -20, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.36, stagger: 0.05, ease: 'power2.out', overwrite: 'auto' }
        );
      }
    });
  });

  window.setTimeout(() => ScrollTrigger.refresh(), 350);
}
