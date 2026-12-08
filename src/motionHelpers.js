import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Splits text nodes into masked word spans while preserving .gradient-text and <em>.
 */
export function splitWords(el, wordClass = 'm-word') {
  if (!el || el.dataset.wordsSplit === 'true') return el?.querySelectorAll(`.${wordClass}`) || [];
  el.dataset.wordsSplit = 'true';

  const walk = (node, insideGradient = false) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const outer = document.createElement('span');
          outer.style.display = 'inline-block';
          outer.style.overflow = 'hidden';
          outer.style.verticalAlign = 'bottom';

          const inner = document.createElement('span');
          inner.className = insideGradient ? `${wordClass} gradient-text` : wordClass;
          inner.style.display = 'inline-block';
          inner.textContent = part;

          outer.appendChild(inner);
          frag.appendChild(outer);
        }
      });
      node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const hasGrad = insideGradient || node.classList?.contains('gradient-text');
      [...node.childNodes].forEach((child) => walk(child, hasGrad));
    }
  };

  [...el.childNodes].forEach((child) => walk(child, el.classList?.contains('gradient-text')));
  return el.querySelectorAll(`.${wordClass}`);
}

/**
 * Splits text into character spans for dramatic character-stagger reveals.
 */
export function splitChars(el, charClass = 'm-char') {
  if (!el || el.dataset.charsSplit === 'true') return el?.querySelectorAll(`.${charClass}`) || [];
  el.dataset.charsSplit = 'true';

  const walk = (node, insideGradient = false) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      for (const ch of node.textContent) {
        if (ch === ' ') {
          frag.appendChild(document.createTextNode(' '));
        } else {
          const span = document.createElement('span');
          span.className = insideGradient ? `${charClass} gradient-text` : charClass;
          span.style.display = 'inline-block';
          span.textContent = ch;
          frag.appendChild(span);
        }
      }
      node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const hasGrad = insideGradient || node.classList?.contains('gradient-text');
      [...node.childNodes].forEach((child) => walk(child, hasGrad));
    }
  };

  [...el.childNodes].forEach((child) => walk(child, el.classList?.contains('gradient-text')));
  return el.querySelectorAll(`.${charClass}`);
}

/**
 * Coordinated section header reveal: eyebrow clip-wipe + word-split H2 + blur-to-sharp subtitle.
 */
export function revealSectionHead(containerSel, isDesktop = true) {
  const root = document.querySelector(containerSel);
  if (!root) return;
  const head = root.querySelector('.section-head');
  if (!head) return;

  const eyebrow = head.querySelector('.eyebrow');
  const h2 = head.querySelector('h2');
  const sub = head.querySelector('p');
  const words = h2 ? splitWords(h2, 'sec-word') : [];

  const tl = gsap.timeline({
    scrollTrigger: { trigger: head, start: 'top 88%', once: true },
  });

  if (eyebrow) {
    tl.fromTo(
      eyebrow,
      { clipPath: 'inset(0 100% 0 0)', opacity: 0, x: -16 },
      { clipPath: 'inset(0 0% 0 0)', opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' }
    );
  }
  if (words.length) {
    tl.from(
      words,
      {
        yPercent: 115,
        rotateX: isDesktop ? -22 : 0,
        opacity: 0,
        duration: 0.75,
        stagger: 0.036,
        ease: 'expo.out',
      },
      '-=0.38'
    );
  }
  if (sub) {
    tl.fromTo(
      sub,
      { y: 20, opacity: 0, filter: isDesktop ? 'blur(6px)' : 'none' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.65, ease: 'power2.out' },
      '-=0.45'
    );
  }
}

/**
 * Staggered card entrance with clip-path, 3D perspective, and scale.
 */
export function revealCards(
  cardsSel,
  triggerSel,
  { isDesktop = true, y = 44, rotateX = 10, rotateY = 0, clip = false, stagger = 0.09 } = {}
) {
  const cards = document.querySelectorAll(cardsSel);
  if (!cards.length) return;

  const fromVars = {
    y: isDesktop ? y : Math.min(26, y),
    opacity: 0,
    scale: isDesktop ? 0.94 : 0.98,
    rotateX: isDesktop ? rotateX : 0,
    rotateY: isDesktop ? rotateY : 0,
  };
  const toVars = {
    y: 0,
    opacity: 1,
    scale: 1,
    rotateX: 0,
    rotateY: 0,
    duration: 0.78,
    stagger,
    ease: 'expo.out',
    scrollTrigger: { trigger: triggerSel, start: 'top 86%', once: true },
  };

  if (clip && isDesktop) {
    fromVars.clipPath = 'inset(16% 0% 0% 0%)';
    toVars.clipPath = 'inset(0% 0% 0% 0%)';
  }

  return gsap.fromTo(cards, fromVars, toVars);
}

/**
 * SVG stroke-dasharray drawing animation.
 */
export function drawSVGPaths(svgSel, triggerSel) {
  const paths = document.querySelectorAll(`${svgSel} path, ${svgSel} circle, ${svgSel} line`);
  if (!paths.length) return;

  paths.forEach((p) => {
    const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 160;
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
  });

  return gsap.to(paths, {
    strokeDashoffset: 0,
    duration: 1.15,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: { trigger: triggerSel, start: 'top 86%', once: true },
  });
}

/**
 * Subtle desktop-only magnetic pull on primary buttons.
 */
export function attachMagnetic(selector, strength = 0.16) {
  const els = document.querySelectorAll(selector);
  const cleanups = [];

  els.forEach((el) => {
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * strength;
      const dy = (e.clientY - rect.top - rect.height / 2) * strength;
      gsap.to(el, { x: dx, y: dy, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
    };
    const onLeave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    cleanups.push(() => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    });
  });

  return () => cleanups.forEach((fn) => fn());
}

/**
 * Desktop-only 3D perspective card tilt on pointer hover.
 */
export function attach3DTilt(selector, maxDeg = 5) {
  const cards = document.querySelectorAll(selector);
  const cleanups = [];

  cards.forEach((card) => {
    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, {
        rotateY: px * maxDeg * 2,
        rotateX: -py * maxDeg * 2,
        transformPerspective: 900,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };
    const onLeave = () => {
      gsap.to(card, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
    cleanups.push(() => {
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
    });
  });

  return () => cleanups.forEach((fn) => fn());
}
