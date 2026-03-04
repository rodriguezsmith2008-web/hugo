/* ============================================================
   AI TIMELINE — JAVASCRIPT INTERACTIVO
   Características:
   - Canvas de partículas/estrellas con conexiones neuronales
   - Cursor personalizado con efecto magnético
   - Scroll animations (Intersection Observer)
   - Barra de progreso de scroll
   - Filtro por eras con animaciones
   - Navegación lateral con dots
   - Expand/collapse de cards
   - Contador de eventos animado
   - Efecto parallax en el hero
   - Ripple effect en botones
   - Typing effect en el hero
   - Keyboard shortcut navigation
============================================================ */

'use strict';

/* ==========================================
   1. CANVAS DE PARTÍCULAS NEURONALES
========================================== */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let width, height, particles = [], animId;

  const CONFIG = {
    count: 110,
    maxSpeed: 0.25,
    connectionDistance: 120,
    starColor: 'rgba(148,225,255,',
    lineColor: 'rgba(0,212,255,',
    nodeColor: 'rgba(232,184,75,',
    nodeCount: 12,
    repelRadius: 90,
  };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor(isNode = false) {
      this.isNode = isNode;
      this.reset();
    }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * CONFIG.maxSpeed;
      this.vy = (Math.random() - 0.5) * CONFIG.maxSpeed;
      this.radius = this.isNode ? (Math.random() * 1.5 + 1.2) : (Math.random() * 0.8 + 0.3);
      this.alpha = Math.random() * 0.6 + 0.2;
      this.blinkSpeed = Math.random() * 0.008 + 0.003;
      this.blinkDir = Math.random() > 0.5 ? 1 : -1;
    }
    update(mouseX, mouseY) {
      this.x += this.vx;
      this.y += this.vy;

      // Blink effect
      this.alpha += this.blinkSpeed * this.blinkDir;
      if (this.alpha > 0.9 || this.alpha < 0.1) this.blinkDir *= -1;

      // Wrap around
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;

      // Mouse repulsion (gentle)
      if (mouseX !== null) {
        const dx = this.x - mouseX;
        const dy = this.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.repelRadius && dist > 0) {
          const force = (CONFIG.repelRadius - dist) / CONFIG.repelRadius * 0.3;
          this.vx += (dx / dist) * force;
          this.vy += (dy / dist) * force;
        }
      }

      // Damping
      this.vx *= 0.995;
      this.vy *= 0.995;

      // Keep some minimum speed
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      if (speed < 0.05) {
        this.vx += (Math.random() - 0.5) * 0.05;
        this.vy += (Math.random() - 0.5) * 0.05;
      }
    }
    draw() {
      const color = this.isNode ? CONFIG.nodeColor : CONFIG.starColor;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = color + this.alpha + ')';
      ctx.fill();

      if (this.isNode) {
        // Halo glow for nodes
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 3);
        grad.addColorStop(0, 'rgba(232,184,75,' + (this.alpha * 0.3) + ')');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }
  }

  function drawConnections() {
    const nodeParticles = particles.filter(p => p.isNode);

    // Node-to-node connections (thicker, gold)
    for (let i = 0; i < nodeParticles.length; i++) {
      for (let j = i + 1; j < nodeParticles.length; j++) {
        const a = nodeParticles[i], b = nodeParticles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.connectionDistance * 1.5) {
          const alpha = (1 - dist / (CONFIG.connectionDistance * 1.5)) * 0.15;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = 'rgba(232,184,75,' + alpha + ')';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Star-to-nearest-node connections (thin, cyan)
    for (let p of particles) {
      if (p.isNode) continue;
      for (let n of nodeParticles) {
        const dx = p.x - n.x, dy = p.y - n.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.connectionDistance * 0.9) {
          const alpha = (1 - dist / (CONFIG.connectionDistance * 0.9)) * 0.08;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(n.x, n.y);
          ctx.strokeStyle = CONFIG.lineColor + alpha + ')';
          ctx.lineWidth = 0.4;
          ctx.stroke();
        }
      }
    }
  }

  let mouseX = null, mouseY = null;
  window.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function init() {
    particles = [];
    for (let i = 0; i < CONFIG.count; i++) {
      particles.push(new Particle(i < CONFIG.nodeCount));
    }
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    ctx.clearRect(0, 0, width, height);
    drawConnections();
    particles.forEach(p => { p.update(mouseX, mouseY); p.draw(); });
  }

  window.addEventListener('resize', () => { resize(); init(); });
  resize();
  init();
  animate();
})();


/* ==========================================
   2. CURSOR PERSONALIZADO
========================================== */
(function initCursor() {
  const cursor = document.createElement('div');
  cursor.id = 'cursor';
  const ring = document.createElement('div');
  ring.id = 'cursor-ring';
  document.body.appendChild(cursor);
  document.body.appendChild(ring);

  let cx = 0, cy = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    cx = e.clientX; cy = e.clientY;
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
  });

  // Smooth ring follow
  function animateRing() {
    rx += (cx - rx) * 0.12;
    ry += (cy - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover effects on interactive elements
  const interactives = 'button, a, .tl-card, .filter-btn, .card-expand, #nav-dots li';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactives)) {
      cursor.style.width = '6px';
      cursor.style.height = '6px';
      cursor.style.background = 'var(--accent-cyan)';
      ring.style.width = '50px';
      ring.style.height = '50px';
      ring.style.borderColor = 'rgba(0,212,255,0.6)';
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactives)) {
      cursor.style.width = '12px';
      cursor.style.height = '12px';
      cursor.style.background = 'var(--accent-gold)';
      ring.style.width = '36px';
      ring.style.height = '36px';
      ring.style.borderColor = 'rgba(232,184,75,0.5)';
    }
  });
  document.addEventListener('mousedown', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(0.6)';
  });
  document.addEventListener('mouseup', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
  });
})();


/* ==========================================
   3. BARRA DE PROGRESO DE SCROLL
========================================== */
(function initScrollProgress() {
  const bar = document.getElementById('progress-bar');
  window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (scrollTop / docH * 100) + '%';
  }, { passive: true });
})();


/* ==========================================
   4. BOTÓN SCROLL TOP
========================================== */
(function initScrollTop() {
  const btn = document.getElementById('scroll-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) btn.classList.add('visible');
    else btn.classList.remove('visible');
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Ripple effect
  btn.addEventListener('click', function(e) {
    createRipple(e, this);
  });
})();


/* ==========================================
   5. CONTADOR ANIMADO EN HERO
========================================== */
(function initCounter() {
  const items = document.querySelectorAll('.timeline-item');
  const counter = document.getElementById('event-count');
  const target = items.length;
  let current = 0;
  const duration = 1800;
  const step = target / (duration / 16);

  function count() {
    current = Math.min(current + step, target);
    counter.textContent = Math.floor(current);
    if (current < target) requestAnimationFrame(count);
  }

  // Start after page load
  setTimeout(count, 1200);
})();


/* ==========================================
   6. SCROLL ANIMATIONS (INTERSECTION OBSERVER)
========================================== */
(function initScrollAnimations() {
  const items = document.querySelectorAll('.timeline-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger left/right
        const isLeft = entry.target.classList.contains('left');
        entry.target.style.transitionDelay = isLeft ? '0.05s' : '0.15s';
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
  });

  items.forEach(item => observer.observe(item));
})();


/* ==========================================
   7. NAVEGACIÓN LATERAL (NAV DOTS)
========================================== */
(function initSideNav() {
  const nav = document.getElementById('side-nav');
  const dotsList = document.getElementById('nav-dots');
  const items = document.querySelectorAll('.timeline-item:not(.hidden)');

  function buildDots() {
    dotsList.innerHTML = '';
    const visibleItems = document.querySelectorAll('.timeline-item:not(.hidden)');
    visibleItems.forEach((item, i) => {
      const li = document.createElement('li');
      const year = item.dataset.year;
      const tooltip = document.createElement('span');
      tooltip.className = 'nav-tooltip';
      tooltip.textContent = year;
      li.appendChild(tooltip);
      li.addEventListener('click', () => {
        item.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      dotsList.appendChild(li);
    });
  }

  buildDots();

  // Show nav after scrolling past hero
  window.addEventListener('scroll', () => {
    if (window.scrollY > window.innerHeight * 0.8) {
      nav.classList.add('visible');
    } else {
      nav.classList.remove('visible');
    }

    // Update active dot
    const visibleItems = document.querySelectorAll('.timeline-item:not(.hidden)');
    const dots = dotsList.querySelectorAll('li');
    let closestIdx = 0;
    let closestDist = Infinity;
    const center = window.innerHeight / 2;

    visibleItems.forEach((item, i) => {
      const rect = item.getBoundingClientRect();
      const dist = Math.abs(rect.top + rect.height / 2 - center);
      if (dist < closestDist) { closestDist = dist; closestIdx = i; }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === closestIdx);
    });
  }, { passive: true });

  // Re-build after filter
  window.rebuildNavDots = buildDots;
})();


/* ==========================================
   8. FILTRO POR ERAS
========================================== */
(function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.timeline-item');
  const markers = document.querySelectorAll('.era-marker');

  buttons.forEach(btn => {
    btn.addEventListener('click', function() {
      buttons.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const era = this.dataset.era;

      items.forEach(item => {
        const match = era === 'all' || item.dataset.era === era;
        if (match) {
          item.classList.remove('hidden');
          item.style.opacity = '0';
          item.style.transform = 'translateY(20px)';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
              item.style.opacity = '';
              item.style.transform = '';
            });
          });
        } else {
          item.classList.add('hidden');
        }
      });

      // Show/hide era markers
      markers.forEach(marker => {
        if (era === 'all' || marker.dataset.era === era) {
          marker.style.display = '';
        } else {
          marker.style.display = 'none';
        }
      });

      if (window.rebuildNavDots) window.rebuildNavDots();
    });
  });
})();


/* ==========================================
   9. EXPANDIR/COLAPSAR CARDS
========================================== */
(function initExpandCards() {
  document.querySelectorAll('.card-expand').forEach(btn => {
    btn.addEventListener('click', function() {
      const extra = this.nextElementSibling;
      const isOpen = extra.classList.contains('open');

      if (isOpen) {
        extra.classList.remove('open');
        this.classList.remove('open');
        this.textContent = 'Leer más';
        this.classList.remove('open');
        // Re-add arrow via CSS
      } else {
        extra.classList.add('open');
        this.classList.add('open');
        this.textContent = 'Mostrar menos';
      }

      // Scroll card into view smoothly
      if (!isOpen) {
        setTimeout(() => {
          this.closest('.tl-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
      }
    });
  });
})();


/* ==========================================
   10. RIPPLE EFFECT EN BOTONES
========================================== */
function createRipple(event, element) {
  const ripple = document.createElement('span');
  const rect = element.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const size = Math.max(rect.width, rect.height) * 2;

  ripple.style.cssText = `
    position: absolute;
    width: ${size}px;
    height: ${size}px;
    left: ${x - size/2}px;
    top: ${y - size/2}px;
    background: rgba(255,255,255,0.08);
    border-radius: 50%;
    transform: scale(0);
    animation: rippleAnim 0.6s ease-out forwards;
    pointer-events: none;
    z-index: 0;
  `;

  // Inject keyframes once
  if (!document.getElementById('ripple-style')) {
    const style = document.createElement('style');
    style.id = 'ripple-style';
    style.textContent = `
      @keyframes rippleAnim {
        to { transform: scale(1); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  element.style.position = 'relative';
  element.style.overflow = 'hidden';
  element.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

document.querySelectorAll('.filter-btn, #start-journey, .card-expand').forEach(btn => {
  btn.addEventListener('click', function(e) {
    createRipple(e, this);
  });
});


/* ==========================================
   11. PARALLAX EN HERO
========================================== */
(function initParallax() {
  const heroVisual = document.querySelector('.hero-visual');
  const heroContent = document.querySelector('.hero-content');
  const heroGlow = document.querySelector('.hero-glow');

  if (!heroVisual) return;

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      heroVisual.style.transform = `translateY(${scrolled * 0.2}px)`;
      heroContent.style.transform = `translateY(${scrolled * 0.1}px)`;
      heroGlow.style.transform = `translate(-50%, calc(-50% + ${scrolled * 0.15}px))`;
    }
  }, { passive: true });
})();


/* ==========================================
   12. TYPING EFFECT EN SUBTITLE DEL HERO
========================================== */
(function initTyping() {
  const subtitle = document.querySelector('.hero-subtitle');
  if (!subtitle) return;

  const texts = [
    'El origen y evolución de',
    'La historia fascinante de',
    'El asombroso viaje hacia',
    'La revolución silenciosa de'
  ];
  let textIdx = 0;

  function typeText(text, element, callback) {
    element.textContent = '';
    let i = 0;
    const interval = setInterval(() => {
      element.textContent += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        setTimeout(() => eraseText(element, callback), 2500);
      }
    }, 55);
  }

  function eraseText(element, callback) {
    let text = element.textContent;
    const interval = setInterval(() => {
      text = text.slice(0, -1);
      element.textContent = text;
      if (text.length === 0) {
        clearInterval(interval);
        callback();
      }
    }, 30);
  }

  function cycle() {
    textIdx = (textIdx + 1) % texts.length;
    typeText(texts[textIdx], subtitle, cycle);
  }

  // Start cycling after initial delay
  setTimeout(() => {
    subtitle.style.opacity = '1';
    setTimeout(cycle, 3000);
  }, 1500);
})();


/* ==========================================
   13. START JOURNEY BUTTON
========================================== */
document.getElementById('start-journey').addEventListener('click', function() {
  const firstItem = document.querySelector('.timeline-item');
  if (firstItem) {
    firstItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});


/* ==========================================
   14. KEYBOARD NAVIGATION
========================================== */
(function initKeyNav() {
  let currentIdx = -1;
  const getVisible = () => Array.from(document.querySelectorAll('.timeline-item:not(.hidden)'));

  document.addEventListener('keydown', e => {
    const items = getVisible();
    if (!items.length) return;

    if (e.key === 'ArrowDown' || e.key === 'j') {
      e.preventDefault();
      currentIdx = Math.min(currentIdx + 1, items.length - 1);
      items[currentIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
      highlightItem(items[currentIdx]);
    }
    if (e.key === 'ArrowUp' || e.key === 'k') {
      e.preventDefault();
      currentIdx = Math.max(currentIdx - 1, 0);
      items[currentIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
      highlightItem(items[currentIdx]);
    }
    if (e.key === 'Escape') {
      document.getElementById('modal-overlay').classList.remove('open');
    }
    if (e.key === 'Home') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  function highlightItem(item) {
    document.querySelectorAll('.timeline-item').forEach(i => i.style.outline = '');
    item.style.outline = '1px solid rgba(0,212,255,0.4)';
    setTimeout(() => item.style.outline = '', 1500);
  }
})();


/* ==========================================
   15. HOVER GLOW EN CARDS — MOUSE TRACKING
========================================== */
document.querySelectorAll('.tl-card').forEach(card => {
  card.addEventListener('mousemove', function(e) {
    const rect = this.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    this.style.background = `
      radial-gradient(circle at ${x}% ${y}%, rgba(0,212,255,0.04) 0%, transparent 60%),
      var(--bg-card-hover)
    `;
  });
  card.addEventListener('mouseleave', function() {
    this.style.background = '';
  });
});


/* ==========================================
   16. TOOLTIP EN NODOS AL HOVER
========================================== */
(function initNodeTooltips() {
  const items = document.querySelectorAll('.timeline-item');
  items.forEach(item => {
    const node = item.querySelector('.node-dot');
    const title = item.querySelector('.card-title');
    if (!node || !title) return;

    let tooltip = null;

    node.addEventListener('mouseenter', function(e) {
      tooltip = document.createElement('div');
      tooltip.textContent = title.textContent;
      tooltip.style.cssText = `
        position: fixed;
        background: #0d1f33;
        border: 1px solid rgba(0,212,255,0.3);
        color: #e8f4f8;
        font-family: 'Space Mono', monospace;
        font-size: 0.7rem;
        padding: 6px 12px;
        border-radius: 4px;
        pointer-events: none;
        z-index: 1000;
        white-space: nowrap;
        box-shadow: 0 4px 16px rgba(0,0,0,0.5);
        opacity: 0;
        transition: opacity 0.2s;
      `;
      document.body.appendChild(tooltip);
      requestAnimationFrame(() => tooltip.style.opacity = '1');
    });

    node.addEventListener('mousemove', function(e) {
      if (tooltip) {
        tooltip.style.left = (e.clientX + 16) + 'px';
        tooltip.style.top = (e.clientY - 20) + 'px';
      }
    });

    node.addEventListener('mouseleave', function() {
      if (tooltip) {
        tooltip.style.opacity = '0';
        setTimeout(() => tooltip && tooltip.remove(), 200);
        tooltip = null;
      }
    });
  });
})();


/* ==========================================
   17. MODAL — ERA MARKERS (CLICK)
========================================== */
(function initEraMarkerModal() {
  const eraInfo = {
    pioneros: {
      title: '⚙️ La Era de los Pioneros (1843–1955)',
      content: 'Antes de que existieran las computadoras modernas, mentes visionarias imaginaban máquinas que pensarían. Ada Lovelace veía algoritmos donde otros veían engranajes. Alan Turing construyó los cimientos matemáticos de toda la computación. Esta era es un testamento a que las ideas más poderosas preceden a la tecnología que las implementa por décadas.'
    },
    genesis: {
      title: '🌟 El Nacimiento de la IA (1956–1974)',
      content: 'La Conferencia de Dartmouth de 1956 fue el big bang del campo. Un grupo de brillantes optimistas creyeron que la inteligencia artificial general estaba a un verano de distancia. Construyeron los primeros programas que jugaban ajedrez, resolvían problemas algebraicos y conversaban en inglés. El entusiasmo era desbordante —y la desilusión, inevitable.'
    },
    invierno: {
      title: '❄️ Los Inviernos de la IA (1969–1993)',
      content: 'Dos períodos de recorte masivo de fondos, escepticismo generalizado y abandono de proyectos. Los inviernos no fueron fracasos —fueron la depuración necesaria de expectativas irreales. Los investigadores que sobrevivieron trabajaron en silencio, construyendo las bases del renacimiento. Sin los inviernos, el deep learning moderno no habría sido posible.'
    },
    renacimiento: {
      title: '🔥 El Renacimiento del ML (1980–2011)',
      content: 'Las redes neuronales resurgieron. El hardware se hizo más potente. Los datos digitales comenzaron a abundar. Gradualmente, los algoritmos aprendían a reconocer caras, voces y patrones en datos masivos. IBM Watson en Jeopardy! mostró al mundo que las máquinas podían razonar sobre el lenguaje natural con la complejidad cultural humana.'
    },
    moderna: {
      title: '🚀 La Era de los Modelos Fundacionales (2012–Presente)',
      content: 'AlexNet en 2012 fue el pistoletazo de salida. Los Transformers en 2017 cambiaron las reglas del juego. GPT-3 demostró que la escala producía capacidades emergentes inexplicables. ChatGPT puso la IA generativa en manos de cientos de millones. Hoy vivimos la mayor compresión de progreso tecnológico en la historia de la humanidad —y probablemente estamos apenas comenzando.'
    }
  };

  const overlay = document.getElementById('modal-overlay');
  const body = document.getElementById('modal-body');
  const closeBtn = document.getElementById('modal-close');

  document.querySelectorAll('.era-marker').forEach(marker => {
    marker.style.cursor = 'pointer';
    marker.addEventListener('click', function() {
      const era = this.dataset.era;
      const info = eraInfo[era];
      if (!info) return;

      body.innerHTML = `
        <h2 style="font-family:'Cinzel',serif;font-size:1.3rem;color:#e8b84b;margin-bottom:20px;line-height:1.4;">${info.title}</h2>
        <p style="color:#7a9bb5;line-height:1.9;font-size:1.05rem;">${info.content}</p>
      `;
      overlay.classList.add('open');
    });
  });

  closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
})();


/* ==========================================
   18. CARD TILT 3D EFFECT
========================================== */
document.querySelectorAll('.tl-card').forEach(card => {
  card.addEventListener('mousemove', function(e) {
    const rect = this.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    const tiltX = dy * -4;
    const tiltY = dx * 4;
    this.style.transform = `translateY(-4px) perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  });
  card.addEventListener('mouseleave', function() {
    this.style.transform = '';
  });
});


/* ==========================================
   19. NÚMERO DE AÑO — GLITCH EFFECT ON HOVER
========================================== */
document.querySelectorAll('.node-year').forEach(el => {
  const original = el.textContent;
  el.addEventListener('mouseenter', function() {
    let iterations = 0;
    const chars = '0123456789';
    const interval = setInterval(() => {
      this.textContent = original.split('').map((c, i) => {
        if (i < iterations) return original[i];
        return chars[Math.floor(Math.random() * chars.length)];
      }).join('');
      if (++iterations >= original.length) {
        clearInterval(interval);
        this.textContent = original;
      }
    }, 40);
  });
});


/* ==========================================
   20. EASTER EGG — KONAMI CODE
========================================== */
(function initKonami() {
  const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let idx = 0;

  document.addEventListener('keydown', e => {
    if (e.key === code[idx]) {
      idx++;
      if (idx === code.length) {
        idx = 0;
        activateEasterEgg();
      }
    } else {
      idx = 0;
    }
  });

  function activateEasterEgg() {
    const overlay = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    body.innerHTML = `
      <div style="text-align:center;">
        <div style="font-size:4rem;margin-bottom:20px;">🤖</div>
        <h2 style="font-family:'Cinzel',serif;font-size:1.5rem;color:#e8b84b;margin-bottom:16px;">¡Código Konami Activado!</h2>
        <p style="color:#7a9bb5;line-height:1.9;margin-bottom:20px;">
          Has desbloqueado el modo <strong style="color:#00d4ff">IA Consciente</strong>.<br>
          Aunque... ¿realmente importa si la IA es consciente,<br>
          si actúa como si lo fuera?
        </p>
        <p style="color:#2cb67d;font-family:'Space Mono',monospace;font-size:0.8rem;">
          — Pregunta filosófica pendiente desde 1950 —
        </p>
        <div style="margin-top:24px;font-size:0.75rem;color:#3d5a73;font-family:'Space Mono',monospace;">
          💡 Tip: Las flechas ↑↓ navegan entre eventos
        </div>
      </div>
    `;
    overlay.classList.add('open');
  }
})();


/* ==========================================
   21. ESTELA LUMINOSA DEL CURSOR
========================================== */
(function initCursorTrail() {
  const trail = [];
  const TRAIL_LENGTH = 8;

  for (let i = 0; i < TRAIL_LENGTH; i++) {
    const dot = document.createElement('div');
    dot.style.cssText = `
      position: fixed;
      width: ${4 - i * 0.4}px;
      height: ${4 - i * 0.4}px;
      border-radius: 50%;
      background: rgba(0,212,255,${0.4 - i * 0.05});
      pointer-events: none;
      z-index: 9997;
      transform: translate(-50%,-50%);
      transition: left ${0.04 + i * 0.02}s, top ${0.04 + i * 0.02}s;
    `;
    document.body.appendChild(dot);
    trail.push(dot);
  }

  document.addEventListener('mousemove', e => {
    trail.forEach(dot => {
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
    });
  });
})();


/* ==========================================
   22. KEYBOARD SHORTCUTS HINT
========================================== */
(function initShortcutsHint() {
  const hint = document.createElement('div');
  hint.style.cssText = `
    position: fixed;
    bottom: 90px;
    right: 28px;
    background: rgba(7,17,29,0.9);
    border: 1px solid rgba(0,212,255,0.15);
    border-radius: 8px;
    padding: 12px 16px;
    font-family: 'Space Mono', monospace;
    font-size: 0.6rem;
    color: #3d5a73;
    z-index: 100;
    line-height: 2;
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none;
  `;
  hint.innerHTML = `
    <div style="color:#7a9bb5;margin-bottom:4px;letter-spacing:0.1em;">ATAJOS</div>
    <div>↑↓ / J K &nbsp; Navegar</div>
    <div>Home &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Inicio</div>
    <div>Esc &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Cerrar</div>
  `;
  document.body.appendChild(hint);

  // Show on first keypress
  let shown = false;
  document.addEventListener('keydown', () => {
    if (!shown) {
      shown = true;
      hint.style.opacity = '1';
      setTimeout(() => hint.style.opacity = '0', 3000);
    }
  });
})();


/* ==========================================
   INIT COMPLETE LOG
========================================== */
console.log('%c🧠 AI Timeline — Loaded Successfully', 'color:#e8b84b;font-size:1.1rem;font-weight:bold;');
console.log('%cEaster egg: Try the Konami code ↑↑↓↓←→←→BA', 'color:#00d4ff;font-size:0.85rem;');