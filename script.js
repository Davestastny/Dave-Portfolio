/* ============================================================
   DAVE ŠŤASTNÝ — Portfolio JavaScript
   ============================================================ */

'use strict';

/* ─── 1. CUSTOM CURSOR ──────────────────────────────────────── */
const cursor      = document.getElementById('cursor');
const curFollower = document.getElementById('cursorFollower');

let mouseX = 0, mouseY = 0, follX = 0, follY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

(function animateCursor() {
  follX += (mouseX - follX) * 0.12;
  follY += (mouseY - follY) * 0.12;
  curFollower.style.left = follX + 'px';
  curFollower.style.top  = follY + 'px';
  requestAnimationFrame(animateCursor);
})();

document.querySelectorAll('a, button, .skill-card, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.classList.add('hovered');
    curFollower.classList.add('hovered');
  });
  el.addEventListener('mouseleave', () => {
    cursor.classList.remove('hovered');
    curFollower.classList.remove('hovered');
  });
});


/* ─── 2. SMOOTH SCROLL ──────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    e.preventDefault();

    // Zavři mobilní menu
    document.getElementById('navLinks').classList.remove('open');
    document.querySelectorAll('.nav-toggle span').forEach(s => s.style.cssText = '');

    // Animovaný scroll dolů na sekci (offsetuje fixní navbar)
    const navH  = document.getElementById('nav').offsetHeight;
    const destY = target.getBoundingClientRect().top + window.scrollY - navH;

    window.scrollTo({ top: destY, behavior: 'smooth' });
  });
});


/* ─── 3. PARTICLE CANVAS ────────────────────────────────────── */
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981'];

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - .5) * .35;
      this.vy = (Math.random() - .5) * .35;
      this.r  = Math.random() * 1.8 + .5;
      this.alpha = Math.random() * .5 + .1;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
    }
  }

  const COUNT = Math.min(120, Math.floor(W * H / 12000));
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  function drawLines() {
    const MAX_DIST = 140;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#3b82f6';
          ctx.globalAlpha = (1 - dist / MAX_DIST) * 0.12;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ─── 4. TYPED TEXT ─────────────────────────────────────────── */
(function initTyped() {
  const el    = document.getElementById('typedText');
  const texts = [
    'Student & Developer',
    'React Enthusiast',
    'TypeScript Lover',
    'Problem Solver',
    'C# / .NET Builder',
  ];
  let tIdx = 0, cIdx = 0, deleting = false;

  function type() {
    const current = texts[tIdx];
    if (!deleting) {
      el.textContent = current.slice(0, ++cIdx);
      if (cIdx === current.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
      setTimeout(type, 65);
    } else {
      el.textContent = current.slice(0, --cIdx);
      if (cIdx === 0) {
        deleting = false;
        tIdx = (tIdx + 1) % texts.length;
        setTimeout(type, 350);
        return;
      }
      setTimeout(type, 35);
    }
  }
  setTimeout(type, 800);
})();


/* ─── 5. NAV SCROLL CLASS ───────────────────────────────────── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});


/* ─── 6. MOBILE NAV ─────────────────────────────────────────── */
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = navToggle.querySelectorAll('span');
  navLinks.classList.contains('open')
    ? (spans[0].style.cssText = 'transform:rotate(45deg) translate(5px,5px)',
       spans[1].style.opacity = '0',
       spans[2].style.cssText = 'transform:rotate(-45deg) translate(5px,-5px)')
    : spans.forEach(s => s.style.cssText = '');
});


/* ─── 7. INTERSECTION OBSERVER (reveal + skill bars + counters) */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;

    setTimeout(() => el.classList.add('visible'),
      parseInt(el.style.getPropertyValue('--delay')) || 0);

    el.querySelectorAll('.skill-fill').forEach(bar => {
      setTimeout(() => bar.style.width = bar.dataset.width + '%', 300);
    });

    const ring = el.querySelector('.ring-progress');
    if (ring) ring.classList.add('animated');

    el.querySelectorAll('.stat-num').forEach(num => {
      const target = +num.dataset.target;
      let cur = 0;
      const step = Math.ceil(target / 40);
      const timer = setInterval(() => {
        cur = Math.min(cur + step, target);
        num.textContent = cur;
        if (cur >= target) clearInterval(timer);
      }, 30);
    });

    revealObserver.unobserve(el);
  });
}, { threshold: 0.12 });

document.querySelectorAll(
  '.reveal-up, .reveal-left, .reveal-right, .about-avatar-wrap, .hero-stats, .skill-card'
).forEach(el => revealObserver.observe(el));


/* ─── 8. 3D CARD TILT ───────────────────────────────────────── */
const heroCard = document.getElementById('heroCard');
if (heroCard) {
  const win = heroCard.querySelector('.code-window');
  heroCard.addEventListener('mousemove', e => {
    const rect = heroCard.getBoundingClientRect();
    const rx = ((e.clientY - rect.top  - rect.height / 2) / rect.height) * -18;
    const ry = ((e.clientX - rect.left - rect.width  / 2) / rect.width)  *  18;
    win.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`;
  });
  heroCard.addEventListener('mouseleave', () => {
    win.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
  });
}


/* ─── 9. ACTIVE NAV LINK HIGHLIGHT ─────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      document.querySelectorAll('.nav-link').forEach(link => {
        const active = link.getAttribute('href') === `#${id}`;
        link.style.color = active ? '#3b82f6' : '';
      });
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => sectionObserver.observe(s));


/* ─── 10. CONTACT FORM ──────────────────────────────────────── */
function handleFormSubmit(e) {
  e.preventDefault();
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  const btn     = form.querySelector('button[type=submit]');

  btn.innerHTML = '<span>Sending...</span>';
  btn.disabled  = true;

  setTimeout(() => {
    form.style.display = 'none';
    success.classList.add('show');
  }, 1400);
}


/* ─── 11. SVG GRADIENT FOR AVATAR RING ──────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const svgNS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('.ring-svg').forEach(svg => {
    const defs = document.createElementNS(svgNS, 'defs');
    const grad = document.createElementNS(svgNS, 'linearGradient');
    grad.setAttribute('id', 'ringGrad');
    grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%'); grad.setAttribute('y2', '100%');
    [['#3b82f6','0%'], ['#8b5cf6','50%'], ['#10b981','100%']].forEach(([c, o]) => {
      const stop = document.createElementNS(svgNS, 'stop');
      stop.setAttribute('offset', o);
      stop.setAttribute('stop-color', c);
      grad.appendChild(stop);
    });
    defs.appendChild(grad);
    svg.insertBefore(defs, svg.firstChild);
  });
});


/* ─── 12. FADE-IN-UP keyframe injection ─────────────────────── */
const style = document.createElement('style');
style.textContent = `
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}`;
document.head.appendChild(style);


/* ─── 13. PROJECT CARD rainbow border on hover ──────────────── */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width  * 100).toFixed(1) + '%');
    card.style.setProperty('--my', ((e.clientY - rect.top ) / rect.height * 100).toFixed(1) + '%');
  });
});
