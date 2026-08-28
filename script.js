/* ═══════════════════════════════════════════════════════════════
   PORTFOLIO — Main JavaScript
   GSAP-powered animations, custom cursor, preloader, parallax
   ═══════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  // ── Register GSAP plugins ───────────────────────────────────
  gsap.registerPlugin(ScrollTrigger);

  // ── DOM References ──────────────────────────────────────────
  const DOM = {
    cursor: {
      dot: document.getElementById('cursorDot'),
      ring: document.getElementById('cursorRing'),
    },
    preloader: {
      root: document.getElementById('preloader'),
      top: document.getElementById('preloaderTop'),
      bottom: document.getElementById('preloaderBottom'),
      content: document.getElementById('preloaderContent'),
      logoWrapper: document.getElementById('preloaderLogoWrapper'),
      svg: document.getElementById('preloaderSvg'),
      name: document.getElementById('preloaderName'),
      counter: document.getElementById('preloaderCounter'),
    },
    header: {
      root: document.getElementById('header'),
      logoIcon: document.getElementById('headerLogoIcon'),
      nav: document.getElementById('headerNav'),
      indicator: document.getElementById('navIndicator'),
      cta: document.getElementById('headerCta'),
    },
    hero: {
      gridBg: document.getElementById('heroGridBg'),
      particles: document.getElementById('heroParticles'),
      headline: document.getElementById('heroHeadline'),
      words: [document.getElementById('hw1'), document.getElementById('hw2'), document.getElementById('hw3')],
      underline: document.getElementById('accentUnderline'),
      subheadline: document.getElementById('heroSubheadline'),
      ctaBlock: document.getElementById('heroCtaBlock'),
      profiles: document.getElementById('heroProfiles'),
      right: document.getElementById('heroRight'),
      parallaxScene: document.getElementById('parallaxScene'),
      coreNode: document.getElementById('coreNode'),
      connectionSvg: document.getElementById('connectionSvg'),
    },
  };

  // ── State ────────────────────────────────────────────────────
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, targetX: 0, targetY: 0 };
  const cursorPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // ════════════════════════════════════════════════════════════
  // 1. CUSTOM CURSOR
  // ════════════════════════════════════════════════════════════
  function initCursor() {
    if (isTouchDevice) return;

    document.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    // Dot follows immediately, ring with lerp
    function updateCursor() {
      // Dot — instant tracking
      gsap.set(DOM.cursor.dot, { x: mouse.x, y: mouse.y });

      // Ring — smooth follow
      cursorPos.x += (mouse.x - cursorPos.x) * 0.12;
      cursorPos.y += (mouse.y - cursorPos.y) * 0.12;
      gsap.set(DOM.cursor.ring, { x: cursorPos.x, y: cursorPos.y });

      requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Hover states for interactive elements
    document.querySelectorAll('a, button, .badge, .satellite-inner').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        DOM.cursor.dot.classList.add('hovering');
        DOM.cursor.ring.classList.add('hovering');
      });
      el.addEventListener('mouseleave', () => {
        DOM.cursor.dot.classList.remove('hovering');
        DOM.cursor.ring.classList.remove('hovering');
      });
    });
  }

  // ── Magnetic Effect ─────────────────────────────────────────
  function initMagnetic() {
    if (isTouchDevice) return;

    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (e.clientX - centerX) * 0.25;
        const deltaY = (e.clientY - centerY) * 0.25;

        gsap.to(el, { x: deltaX, y: deltaY, duration: 0.3, ease: 'power2.out' });
        DOM.cursor.ring.classList.add('magnetic-hover');
      });

      el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
        DOM.cursor.ring.classList.remove('magnetic-hover');
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // 2. PRELOADER SEQUENCE
  // ════════════════════════════════════════════════════════════
  function initPreloader() {
    // Calculate and set stroke dash arrays for each path
    const drawPaths = DOM.preloader.svg.querySelectorAll('.tm-draw');
    drawPaths.forEach((path) => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
    });

    const counterObj = { value: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        // Clean up preloader from DOM after animation
        setTimeout(() => {
          DOM.preloader.root.style.display = 'none';
        }, 100);
      },
    });

    // Phase 1: Draw TM monogram (staggered by groups)
    tl.to(DOM.preloader.svg.querySelectorAll('.tm-white'), {
      strokeDashoffset: 0,
      duration: 1.5,
      stagger: 0.15,
      ease: 'power2.inOut',
    })
    .to(DOM.preloader.svg.querySelectorAll('.tm-white-inner'), {
      strokeDashoffset: 0,
      duration: 1,
      stagger: 0.1,
      ease: 'power2.inOut',
    }, '-=0.8')
    .to(DOM.preloader.svg.querySelectorAll('.tm-green, .tm-green-inner'), {
      strokeDashoffset: 0,
      duration: 1.2,
      stagger: 0.2,
      ease: 'power2.inOut',
    }, '-=0.6')

    // Phase 2: Reveal name text
    .to(DOM.preloader.name, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
    }, '-=0.4')

    // Phase 3: Counter 00 → 100 (runs from early on)
    .to(DOM.preloader.root.querySelector('.preloader-counter-wrap'), {
      opacity: 1,
      duration: 0.3,
    }, 0.5)
    .to(counterObj, {
      value: 100,
      duration: 3,
      ease: 'power1.inOut',
      onUpdate: () => {
        DOM.preloader.counter.textContent = Math.floor(counterObj.value)
          .toString()
          .padStart(2, '0');
      },
    }, 0.5)

    // Brief hold at 100%
    .to({}, { duration: 0.4 })

    // Phase 4: Fade preloader content (except logo)
    .to([DOM.preloader.name, DOM.preloader.root.querySelector('.preloader-counter-wrap')], {
      opacity: 0,
      y: -20,
      duration: 0.5,
      ease: 'power2.in',
    })

    // Phase 5: Split-screen exit
    .to(DOM.preloader.top, {
      yPercent: -100,
      duration: 1,
      ease: 'power4.inOut',
      onStart: () => {
        DOM.preloader.root.style.pointerEvents = 'none';
      },
    })
    .to(DOM.preloader.bottom, {
      yPercent: 100,
      duration: 1,
      ease: 'power4.inOut',
    }, '<')

    // Phase 6: Glide TM logo to header position
    .call(() => {
      // Calculate target position at this moment (splits are moving)
      const headerIconRect = DOM.header.logoIcon.getBoundingClientRect();
      const logoRect = DOM.preloader.logoWrapper.getBoundingClientRect();

      const dx = headerIconRect.left + headerIconRect.width / 2 - (logoRect.left + logoRect.width / 2);
      const dy = headerIconRect.top + headerIconRect.height / 2 - (logoRect.top + logoRect.height / 2);
      const scale = Math.max(headerIconRect.width / logoRect.width, 0.2);

      gsap.to(DOM.preloader.logoWrapper, {
        x: dx,
        y: dy,
        scale: scale,
        duration: 1.1,
        ease: 'power4.inOut',
        onComplete: () => {
          DOM.preloader.logoWrapper.style.opacity = '0';
          DOM.preloader.root.style.display = 'none';
          DOM.header.root.classList.add('visible');
          DOM.header.logoIcon.classList.add('floating');
          startHeroAnimations();
        },
      });
    }, null, '-=0.6');

    return tl;
  }

  // ════════════════════════════════════════════════════════════
  // 3. HERO ANIMATIONS (POST-PRELOADER ENTRANCE)
  // ════════════════════════════════════════════════════════════
  function startHeroAnimations() {
    const tl = gsap.timeline({ delay: 0.1 });

    // Init parallax visual & connection lines first
    initParallaxVisual();
    initConnectionLines();

    // ── 1. Left Content: Staggered 3D Unmasking ──
    tl.fromTo(DOM.hero.words, 
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: 'power4.out',
        onComplete: () => {
          document.querySelectorAll('.headline-mask').forEach((m) => {
            m.style.overflow = 'visible';
          });
        },
      }
    )

    // Accent underline draws itself after "Optimize." appears
    .to(DOM.hero.underline, {
      width: '100%',
      duration: 0.8,
      ease: 'power2.out',
    }, '-=0.2')

    // Subheadline letter-spacing expand reveal
    .fromTo(DOM.hero.subheadline, 
      { opacity: 0, letterSpacing: '0px' },
      {
        opacity: 1,
        letterSpacing: '5px',
        duration: 0.8,
        ease: 'power2.out',
      },
      '-=0.5'
    )

    // ── 2. CTA Buttons & Badges: Elastic Spring Entrance ──
    .fromTo(DOM.hero.ctaBlock,
      { opacity: 0, y: 30, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: 'back.out(1.7)',
      },
      '-=0.3'
    )

    .fromTo(DOM.hero.profiles,
      { opacity: 0, y: 20, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: 'back.out(1.7)',
      },
      '-=0.4'
    )

    // ── 3. Right Column 3D Technical Visual Deployment ──
    const satellites = DOM.hero.parallaxScene.querySelectorAll('.satellite-inner');
    const hudRings = DOM.hero.parallaxScene.querySelectorAll('.hud-ring');

    // Core TM Node burst entry
    gsap.fromTo(DOM.hero.coreNode, 
      { scale: 0, opacity: 0, rotate: -180 },
      { scale: 1, opacity: 1, rotate: 0, duration: 1.1, ease: 'back.out(2)', onComplete: () => DOM.hero.coreNode.classList.add('floating') }
    );

    // HUD Target Rings expansion
    gsap.fromTo(hudRings,
      { scale: 0.3, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out' }
    );

    // Satellites radial pop-out deployment
    gsap.fromTo(satellites,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.8, stagger: 0.07, delay: 0.2, ease: 'back.out(1.8)' }
    );

    // Ambient background text reveal
    const bgText = document.getElementById('sceneBgText');
    if (bgText) {
      gsap.fromTo(bgText,
        { scale: 0.7, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.2, delay: 0.1, ease: 'power3.out' }
      );
    }

    // Connection SVG lines draw
    const lines = DOM.hero.connectionSvg.querySelectorAll('.connection-line');
    if (lines.length > 0) {
      gsap.fromTo(lines,
        { opacity: 0, strokeDasharray: 300, strokeDashoffset: 300 },
        { opacity: 1, strokeDashoffset: 0, duration: 1, stagger: 0.08, delay: 0.3, ease: 'power2.out' }
      );
    }
  }

  // ════════════════════════════════════════════════════════════
  // 4. HEADER — Nav Indicator & Scroll Behavior
  // ════════════════════════════════════════════════════════════
  function initNavIndicator() {
    const links = DOM.header.nav.querySelectorAll('.nav-link');
    const indicator = DOM.header.indicator;

    function setIndicator(link) {
      const linkRect = link.getBoundingClientRect();
      const navRect = DOM.header.nav.getBoundingClientRect();

      gsap.to(indicator, {
        left: linkRect.left - navRect.left,
        width: linkRect.width,
        duration: 0.4,
        ease: 'power2.out',
      });
    }

    // Initial position
    const activeLink = DOM.header.nav.querySelector('.nav-link.active');
    if (activeLink) {
      // Wait a tick for layout
      requestAnimationFrame(() => setIndicator(activeLink));
    }

    // Click handler
    links.forEach((link) => {
      link.addEventListener('click', (e) => {
        links.forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
        setIndicator(link);
      });
    });

    // Scroll-synced active state
    const sections = ['home', 'services', 'about', 'portfolio', 'contact'];
    sections.forEach((sectionId) => {
      const section = document.getElementById(sectionId);
      if (!section) return;

      ScrollTrigger.create({
        trigger: section,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => activateSection(sectionId),
        onEnterBack: () => activateSection(sectionId),
      });
    });

    function activateSection(sectionId) {
      const link = DOM.header.nav.querySelector(`.nav-link[data-section="${sectionId}"]`);
      if (link) {
        DOM.header.nav.querySelectorAll('.nav-link').forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
        setIndicator(link);
      }
    }

    // Recalculate on resize
    window.addEventListener('resize', () => {
      const active = DOM.header.nav.querySelector('.nav-link.active');
      if (active) setIndicator(active);
    });
  }

  // ════════════════════════════════════════════════════════════
  // 5. PARALLAX VISUAL (Hero Right Column)
  // ════════════════════════════════════════════════════════════
  function initParallaxVisual() {
    if (!DOM.hero.parallaxScene || isTouchDevice) return;

    const scene = DOM.hero.parallaxScene;
    const satellites = scene.querySelectorAll('.satellite');

    document.addEventListener('mousemove', (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx; // -1 to 1
      const dy = (e.clientY - cy) / cy;

      // Background grid parallax
      gsap.to(DOM.hero.gridBg, {
        x: dx * 15,
        y: dy * 15,
        duration: 1,
        ease: 'power1.out',
      });

      // Core node subtle movement (opposite direction for depth)
      gsap.to(DOM.hero.coreNode, {
        '--parallax-x': `${dx * -8}px`,
        '--parallax-y': `${dy * -8}px`,
        duration: 0.8,
        ease: 'power1.out',
      });

      // Ambient background text parallax
      const bgText = document.getElementById('sceneBgText');
      if (bgText) {
        gsap.to(bgText, {
          x: dx * -6,
          y: dy * -6,
          duration: 1,
          ease: 'power1.out',
        });
      }

      // Satellites — slower parallax layer on inner card
      satellites.forEach((sat, i) => {
        const inner = sat.querySelector('.satellite-inner');
        const speed = 0.3 + i * 0.05;
        gsap.to(inner, {
          x: dx * 12 * speed,
          y: dy * 12 * speed,
          duration: 1.2,
          ease: 'power1.out',
        });
      });
    });
  }

  // ── Connection Lines ────────────────────────────────────────
  function initConnectionLines() {
    const svg = DOM.hero.connectionSvg;
    if (!svg) return;

    const satellites = DOM.hero.parallaxScene.querySelectorAll('.satellite');
    const centerX = 250;
    const centerY = 250;

    // Create lines for each satellite
    satellites.forEach((sat, index) => {
      const endX = sat.offsetLeft;
      const endY = sat.offsetTop;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', centerX);
      line.setAttribute('y1', centerY);
      line.setAttribute('x2', endX);
      line.setAttribute('y2', endY);
      line.classList.add('connection-line');
      line.setAttribute('data-index', index);
      svg.appendChild(line);

      // Hover interaction on satellite → pulse its line
      const inner = sat.querySelector('.satellite-inner');
      inner.addEventListener('mouseenter', () => {
        line.classList.add('active', 'pulsing');
      });
      inner.addEventListener('mouseleave', () => {
        line.classList.remove('active', 'pulsing');
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // 6. PARTICLE SYSTEM (Canvas)
  // ════════════════════════════════════════════════════════════
  function initParticles() {
    const canvas = DOM.hero.particles;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    const PARTICLE_COUNT = 60;

    function resize() {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Create particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 1.8 + 0.5,
        alpha: Math.random() * 0.3 + 0.05,
      });
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      const mx = mouse.x / width;
      const my = mouse.y / height;

      particles.forEach((p) => {
        // Subtle mouse influence
        const influenceX = (mx - 0.5) * 0.2;
        const influenceY = (my - 0.5) * 0.2;

        p.x += p.vx + influenceX;
        p.y += p.vy + influenceY;

        // Wrap around
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(205, 248, 3, ${p.alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(animate);
    }
    animate();
  }

  // ════════════════════════════════════════════════════════════
  // 7. MODERN SCROLL-DRIVEN MOTION ANIMATIONS (ZERO OPACITY LOSS)
  // ════════════════════════════════════════════════════════════
  function initScrollParallax() {
    if (!DOM.hero.parallaxScene) return;

    const satellites = DOM.hero.parallaxScene.querySelectorAll('.satellite');
    const scrollHint = document.getElementById('heroScrollHint');

    // ── 1. 3D Ecosystem Visual Rotation & Perspective Motion (100% Visible) ──
    gsap.to(DOM.hero.parallaxScene, {
      rotate: 15,
      scale: 0.95,
      opacity: 1, // Never hide/dim: 100% opacity constantly
      scrollTrigger: {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.2,
      },
    });

    // ── 2. Core Node Depth Parallax & Zoom (100% Visible) ──
    gsap.to(DOM.hero.coreNode, {
      y: -40,
      scale: 0.9,
      opacity: 1,
      scrollTrigger: {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });

    // ── 3. Satellite Staggered Orbital Dispersion Motion (100% Visible) ──
    satellites.forEach((sat, i) => {
      const inner = sat.querySelector('.satellite-inner');
      const angle = (i * 60) * (Math.PI / 180);
      const spreadX = Math.cos(angle) * 40;
      const spreadY = Math.sin(angle) * 40;

      gsap.to(inner, {
        x: spreadX,
        y: spreadY + (i % 2 === 0 ? -25 : 25),
        scale: 1.02,
        opacity: 1, // Never hide/dim: 100% opacity constantly
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        },
      });
    });

    // ── 4. HUD Radar Rings & Connection Lines Motion (100% Visible) ──
    const hudRings = DOM.hero.parallaxScene.querySelectorAll('.hud-ring');
    hudRings.forEach((ring, i) => {
      gsap.to(ring, {
        scale: 1.2 + i * 0.1,
        rotate: (i % 2 === 0 ? 45 : -45),
        opacity: 1, // Never hide/dim: 100% opacity constantly
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        },
      });
    });

    gsap.to(DOM.hero.connectionSvg, {
      y: -20,
      opacity: 1, // Never hide/dim: 100% opacity constantly
      scrollTrigger: {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });

    // ── 5. Hero Left Column Unified Parallax Shift (100% Visible & Synchronized) ──
    const heroLeft = document.querySelector('.hero-left');
    if (heroLeft) {
      gsap.to(heroLeft, {
        y: -30,
        opacity: 1, // Never hide/dim: 100% opacity constantly
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2,
        },
      });
    }

    // ── 7. Background Grid Motion (100% Visible) ──
    gsap.to(DOM.hero.gridBg, {
      y: -100,
      opacity: 1, // Never hide/dim: 100% opacity constantly
      scrollTrigger: {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });

    // ── 8. Scroll Hint Motion (100% Visible) ──
    if (scrollHint) {
      gsap.to(scrollHint, {
        y: 25,
        scale: 0.95,
        opacity: 1, // Never hide/dim: 100% opacity constantly
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }

    // ── 8. Header Glass Edge Highlight on Scroll ──
    ScrollTrigger.create({
      trigger: '#home',
      start: '100px top',
      onEnter: () => DOM.header.root.classList.add('scrolled'),
      onLeaveBack: () => DOM.header.root.classList.remove('scrolled'),
    });
  }

  // ════════════════════════════════════════════════════════════
  // 8. PERSISTENT FLOATING CTA DOCK (ALWAYS VISIBLE SCROLL CONTROLLER)
  // ════════════════════════════════════════════════════════════
  function initFloatingDock() {
    const dock = document.getElementById('floatingCtaDock');
    if (!dock) return;

    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      const scrollingUp = currentScrollY < lastScrollY && currentScrollY > 300;

      // Show floating glass dock when scrolled past 300px down the page
      if (currentScrollY > 300) {
        dock.classList.add('active');

        // Dynamic Levitation animation when scrolling UP
        if (scrollingUp) {
          dock.classList.add('scroll-up');
        } else {
          dock.classList.remove('scroll-up');
        }
      } else {
        dock.classList.remove('active', 'scroll-up');
      }

      lastScrollY = currentScrollY;
    }, { passive: true });
  }

  // ════════════════════════════════════════════════════════════
  // 9. COUNTDOWN STATS BAR (Scroll-Triggered Numerical Animation)
  // ════════════════════════════════════════════════════════════
  function initStatsCounter() {
    const statsSection = document.getElementById('statsBar');
    if (!statsSection) return;

    const numbers = statsSection.querySelectorAll('.stats-number');
    const activeTweens = new Map();

    function playCounterAnimation() {
      numbers.forEach((el) => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        const counterObj = { val: 0 };

        // Kill existing running tween if any
        if (activeTweens.has(el)) {
          activeTweens.get(el).kill();
        }

        // Reset text to initial zero representation
        el.textContent = (prefix === '0' ? '00' : '0') + suffix;

        const tween = gsap.to(counterObj, {
          val: target,
          duration: 1.4,
          ease: 'power4.out', // Smooth cubic-bezier(0.16, 1, 0.3, 1)
          onUpdate: () => {
            const currentVal = Math.floor(counterObj.val);
            let formattedVal = currentVal.toString();
            if (prefix === '0' && currentVal < 10) {
              formattedVal = '0' + currentVal;
            }
            el.textContent = `${formattedVal}${suffix}`;
          },
        });

        activeTweens.set(el, tween);
      });
    }

    function resetCounterAnimation() {
      numbers.forEach((el) => {
        if (activeTweens.has(el)) {
          activeTweens.get(el).kill();
        }
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        el.textContent = (prefix === '0' ? '00' : '0') + suffix;
      });
    }

    // ScrollTrigger triggers on scroll down (onEnter) & scroll up (onEnterBack)
    ScrollTrigger.create({
      trigger: statsSection,
      start: 'top 85%',
      end: 'bottom 15%',
      onEnter: playCounterAnimation,
      onEnterBack: playCounterAnimation,
      onLeave: resetCounterAnimation,
      onLeaveBack: resetCounterAnimation,
    });
  }

  // ════════════════════════════════════════════════════════════
  // 10. SPECIALIZED SERVICES TECH ECOSYSTEM (3D Tilt & ScrollReveal)
  // ════════════════════════════════════════════════════════════
  function initServicesSection() {
    const servicesGrid = document.getElementById('servicesGrid');
    if (!servicesGrid) return;

    const cards = servicesGrid.querySelectorAll('.service-card');
    const header = document.getElementById('servicesHeader');

    // Staggered Entrance Reveal
    if (header) {
      gsap.fromTo(header.children, 
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 85%',
          },
        }
      );
    }

    gsap.fromTo(cards,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: servicesGrid,
          start: 'top 80%',
        },
      }
    );

    // 3D Tilt Cursor Physics
    if (!isTouchDevice) {
      cards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;

          const dx = (e.clientX - cx) / (rect.width / 2);  // -1 to 1
          const dy = (e.clientY - cy) / (rect.height / 2); // -1 to 1

          const rx = dy * -6; // max 6deg tilt
          const ry = dx * 6;

          gsap.to(card, {
            transform: `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`,
            duration: 0.25,
            ease: 'power2.out',
          });
        });

        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)',
            duration: 0.6,
            ease: 'power3.out',
          });
        });
      });
    }

    // Synchronous 5-Cycle Icon Drawing Trigger (starts at same time, ends at same time, 5 cycles)
    const servicesSection = document.getElementById('services');
    let iconTweens = [];

    if (servicesSection) {
      function playIconDraw5() {
        // Kill previous tweens
        iconTweens.forEach((t) => t.kill());
        iconTweens = [];

        const elements = servicesSection.querySelectorAll('.service-icon path, .service-icon polyline, .service-icon line, .service-icon polygon, .service-icon circle');
        
        elements.forEach((el) => {
          let length = 200;
          try {
            if (typeof el.getTotalLength === 'function') {
              length = Math.ceil(el.getTotalLength()) || 200;
            }
          } catch(e) {
            length = 200;
          }

          el.style.strokeDasharray = length;
          el.style.strokeDashoffset = length;

          // 5 Synchronized draw cycles (all start & end at same time)
          const tl = gsap.timeline({
            repeat: 4, // 1 initial + 4 repeats = 5 draw cycles total
            onComplete: () => {
              el.style.strokeDashoffset = '0';
              el.style.opacity = '1';
            }
          });

          tl.fromTo(el,
            { strokeDashoffset: length, opacity: 0.3 },
            { strokeDashoffset: 0, opacity: 1, duration: 1.2, ease: 'power2.out' }
          );

          iconTweens.push(tl);
        });
      }

      function stopIconDraw() {
        iconTweens.forEach((t) => t.kill());
        iconTweens = [];
        const elements = servicesSection.querySelectorAll('.service-icon path, .service-icon polyline, .service-icon line, .service-icon polygon, .service-icon circle');
        elements.forEach((el) => {
          el.style.strokeDashoffset = '0';
          el.style.opacity = '1';
        });
      }

      ScrollTrigger.create({
        trigger: servicesSection,
        start: 'top 80%',
        end: 'bottom 20%',
        onEnter: playIconDraw5,
        onEnterBack: playIconDraw5,
        onLeave: stopIconDraw,
        onLeaveBack: stopIconDraw,
      });

      // Hover card -> freeze icon solid
      cards.forEach((card) => {
        card.addEventListener('mouseenter', () => {
          const cardIcons = card.querySelectorAll('.service-icon path, .service-icon polyline, .service-icon line, .service-icon polygon, .service-icon circle');
          cardIcons.forEach((el) => {
            gsap.killTweensOf(el);
            gsap.to(el, { strokeDashoffset: 0, opacity: 1, duration: 0.3 });
          });
        });
      });
    }
  }

  // ════════════════════════════════════════════════════════════
  // 11. ABOUT SECTION (ScrollReveal & Tech Stack Animations)
  // ════════════════════════════════════════════════════════════
  function initAboutSection() {
    const aboutLeft = document.getElementById('aboutLeft');
    const aboutRight = document.getElementById('aboutRight');

    if (aboutLeft && aboutRight) {
      // Left Profile Card slides in from left (-30px -> 0px)
      gsap.fromTo(aboutLeft,
        { x: -30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 80%',
          },
        }
      );

      // Right Column slides in from right (+30px -> 0px)
      gsap.fromTo(aboutRight,
        { x: 30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#about',
            start: 'top 80%',
          },
        }
      );
    }
  }

  // ════════════════════════════════════════════════════════════
  // 12. INITIALIZE EVERYTHING
  // ════════════════════════════════════════════════════════════
  function init() {
    // Lock scroll during preloader
    document.body.style.overflow = 'hidden';

    initCursor();
    initMagnetic();
    initParticles();
    initNavIndicator();
    initScrollParallax();
    initFloatingDock();
    initStatsCounter();
    initServicesSection();
    initAboutSection();

    // Start preloader sequence
    const preloaderTL = initPreloader();

    // Unlock scroll after preloader completes
    preloaderTL.eventCallback('onComplete', () => {
      document.body.style.overflow = '';
      ScrollTrigger.refresh();
    });
  }

  // ── Boot ─────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
