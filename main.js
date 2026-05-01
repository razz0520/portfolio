/**
 * RAHUL SATPATHY — PORTFOLIO
 * Animation Engine: Vanilla JS (GSAP-pattern logic without dependency)
 * Patterns: Magnetic cursor, scroll-linked reveals, staggered entry,
 *           live clock, smooth scroll, IntersectionObserver triggers
 *
 * SYSTEM SPEC (for Next.js + Tailwind + GSAP migration):
 * -------------------------------------------------------
 * 1. CURSOR: Replace with GSAP quickTo() for smoother lerp on follower
 * 2. SCROLL REVEALS: Replace IntersectionObserver with GSAP ScrollTrigger
 *    gsap.from('.reveal-text', { y: 30, opacity: 0, scrollTrigger: {...} })
 * 3. HERO TEXT: Replace CSS @keyframes with gsap.fromTo + stagger
 * 4. MARQUEE: Keep CSS animation (performant), or use GSAP .to({x: -50%})
 * 5. PROJECT CARDS: Add GSAP hover tween for title letter-spacing morphing
 * 6. MAGNETIC NAV DOT: GSAP quickTo on mousemove for springy feel
 */

/* ============================================================
   1. PAGE LOADER
   ============================================================ */
(function () {
  // Inject loader
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.innerHTML = '<span class="loader-text">Loading</span>';
  document.body.prepend(loader);

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('done');
      setTimeout(() => loader.remove(), 700);
    }, 400);
  });
})();

/* ============================================================
   2. LIVE CLOCK — Nav right
   ============================================================ */
const navTimeEl = document.getElementById('navTime');

function updateClock() {
  if (!navTimeEl) return;
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  navTimeEl.textContent = `${h}:${m}`;
}
updateClock();
setInterval(updateClock, 10000);

/* ============================================================
   3. CUSTOM MAGNETIC CURSOR
   ============================================================ */
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursorFollower');

let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;
let isFollowerAnimating = false;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;

  if (cursor) {
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  }

  if (!isFollowerAnimating) {
    isFollowerAnimating = true;
    requestAnimationFrame(animateFollower);
  }
});

function animateFollower() {
  // Lerp (linear interpolation) — same principle as GSAP quickTo
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;

  if (follower) {
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
  }

  const dx = Math.abs(mouseX - followerX);
  const dy = Math.abs(mouseY - followerY);
  if (dx > 0.3 || dy > 0.3) {
    requestAnimationFrame(animateFollower);
  } else {
    isFollowerAnimating = false;
  }
}

// Hover states
const hoverTargets = document.querySelectorAll('a, button, .nav-link, .project-link, .social-link');
hoverTargets.forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor?.classList.add('hovered');
    follower?.classList.add('hovered');
  });
  el.addEventListener('mouseleave', () => {
    cursor?.classList.remove('hovered');
    follower?.classList.remove('hovered');
  });
});

// Text-cursor state over headlines
const textEls = document.querySelectorAll('h1, h2, p');
textEls.forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor?.classList.add('text-hovered');
    follower?.classList.add('text-hovered');
  });
  el.addEventListener('mouseleave', () => {
    cursor?.classList.remove('text-hovered');
    follower?.classList.remove('text-hovered');
  });
});

/* ============================================================
   4. NAV — Scroll shrink + active link highlight
   ============================================================ */
const nav = document.getElementById('nav');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Subtle border darkening on scroll
  if (scrollY > 40) {
    nav?.style.setProperty('border-bottom-color', 'rgba(26,26,26,0.22)');
  } else {
    nav?.style.setProperty('border-bottom-color', 'rgba(26,26,26,0.12)');
  }

  lastScroll = scrollY;
}, { passive: true });

/* ============================================================
   5. SCROLL REVEAL — IntersectionObserver (GSAP ScrollTrigger
      equivalent for vanilla JS)
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Once revealed, stop observing (performance)
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -60px 0px'
});

// Target reveal elements
document.querySelectorAll('.reveal-text, .ch-line').forEach(el => {
  revealObserver.observe(el);
});

// Stagger delay for sibling groups
document.querySelectorAll('.skills-row, .exp-row').forEach((el, i) => {
  el.style.transitionDelay = `${i * 0.06}s`;
  revealObserver.observe(el);
});

/* ============================================================
   6. PROJECT CARDS — Scroll-triggered entry
   ============================================================ */
const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = `${i * 0.05}s`;
      entry.target.classList.add('in-view');
      cardObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.08,
  rootMargin: '0px 0px -40px 0px'
});

document.querySelectorAll('.project-card').forEach(card => {
  cardObserver.observe(card);
});

/* ============================================================
   7. ASTERISK — Mouse parallax effect on hero
   ============================================================ */
const asterisk = document.getElementById('asterisk');
document.addEventListener('mousemove', (e) => {
  if (!asterisk) return;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;
  // Subtle parallax offset
  asterisk.style.transform = `rotate(${Date.now() / 50 % 360}deg) translate(${dx * 6}px, ${dy * 6}px)`;
});

/* ============================================================
   8. SMOOTH HASH SCROLL — Offset for fixed nav
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 56;
    const top = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   9. PROJECT IMAGE — Tilt effect on mouse hover
   ============================================================ */
document.querySelectorAll('.project-image-wrap').forEach(wrap => {
  const img = wrap.querySelector('.project-image');

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;   // 0 → 1
    const y = (e.clientY - rect.top)  / rect.height;  // 0 → 1
    const rotX = (y - 0.5) * -8;  // -4 → +4 deg
    const rotY = (x - 0.5) * 12;  // -6 → +6 deg

    if (img) {
      img.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
    }
  });

  wrap.addEventListener('mouseleave', () => {
    if (img) {
      img.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
    }
  });
});

/* ============================================================
   10. CONTACT HEADLINE — Triggered reveal
   ============================================================ */
const contactObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.ch-line').forEach(line => {
        // Already handled by revealObserver above — this is a fallback
        line.classList.add('visible');
      });
      contactObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

const contactSection = document.getElementById('contact');
if (contactSection) contactObserver.observe(contactSection);

/* ============================================================
   11. MARQUEE — Pause on hover
   ============================================================ */
const marqueeTrack = document.querySelector('.marquee-track');
if (marqueeTrack) {
  marqueeTrack.parentElement.addEventListener('mouseenter', () => {
    marqueeTrack.style.animationPlayState = 'paused';
  });
  marqueeTrack.parentElement.addEventListener('mouseleave', () => {
    marqueeTrack.style.animationPlayState = 'running';
  });
}

/* ============================================================
   12. CODE PREVIEW — Typing animation on project hover
   ============================================================ */
document.querySelectorAll('.project-card').forEach(card => {
  const codeLines = card.querySelectorAll('.code-line, .pipeline-step, .aws-node, .java-method, .mlops-stage');
  let animated = false;

  card.addEventListener('mouseenter', () => {
    if (animated) return;
    animated = true;
    codeLines.forEach((line, i) => {
      line.style.opacity = '0';
      line.style.transform = 'translateX(-8px)';
      line.style.transition = 'none';
      setTimeout(() => {
        line.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        line.style.opacity = '1';
        line.style.transform = 'translateX(0)';
      }, i * 80 + 100);
    });
  });
});

/* ============================================================
   13. REDUCED MOTION — Respect user preference
   ============================================================ */
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.style.setProperty('--ease-out', 'linear');
  document.documentElement.style.setProperty('--spring', 'linear');
  document.querySelectorAll('.asterisk').forEach(el => {
    el.style.animation = 'none';
  });
  document.querySelectorAll('.marquee-track').forEach(el => {
    el.style.animation = 'none';
  });
}

console.log(
  '%c Rahul Satpathy Portfolio ',
  'background:#1a1a1a;color:#f0efeb;padding:8px 16px;font-size:14px;font-weight:700;font-family:Inter,sans-serif;',
  '\n github.com/razz0520 | rahulsatpathy003@gmail.com'
);
