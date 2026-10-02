/* ═══════════════════════════════════════════════════════════════
   PORTFOLIO — Main JavaScript
   GSAP-powered animations, custom cursor, preloader, parallax
   ═══════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  // ── Register GSAP plugins ───────────────────────────────────
  if (typeof Draggable !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, Draggable);
  } else {
    gsap.registerPlugin(ScrollTrigger);
  }

  // ── DOM References ──────────────────────────────────────────
  const DOM = {
    telemetry: {
      rail: document.getElementById('telemetry-rail'),
      track: document.querySelector('.telemetry-rail-track'),
      bead: document.getElementById('velocity-bead'),
      wake: document.querySelector('.bead-plasma-wake'),
      hud: document.getElementById('telemetry-hud'),
      percentage: document.getElementById('telemetry-percentage'),
      nanoHorizon: document.getElementById('nano-horizon'),
    },
    ambient: {
      root: document.getElementById('ambient-environment'),
      noise: document.getElementById('ambient-noise'),
      topography: document.getElementById('ambient-topography'),
      flashlight: document.getElementById('cursor-flashlight'),
      orb1: document.getElementById('aurora-orb-1'),
      orb2: document.getElementById('aurora-orb-2'),
    },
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
      pill:        document.getElementById('thudPill'),
      logoNode:    document.getElementById('thudLogoNode'),
      collapsedOrb: document.getElementById('thudCollapsedOrb'),
      linksWrap:   document.getElementById('thudLinksWrap'),
      flipHL:      document.getElementById('thudFlipHighlight'),
      cta:         document.getElementById('thudCta'),
      thumbBtn:    document.getElementById('thudThumbBtn'),
      thumbIcon:   document.getElementById('thudThumbIcon'),
      radialOverlay: document.getElementById('thudRadialOverlay'),
      overlayBg:   document.getElementById('thudOverlayBg'),
      overlayNav:  document.getElementById('thudOverlayNav'),
      overlayCta:  document.getElementById('thudOverlayCta'),
      overlayLogo: document.querySelector('.thud-overlay-logo'),
    },
    hero: {
      locationTag: document.getElementById('heroLocationTag'),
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
    document.querySelectorAll('a, button, .badge, .satellite-inner, .hero-location-pill, .stack-filter-btn, .tech-tile').forEach((el) => {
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
    if (!DOM.preloader.root || !DOM.preloader.svg) {
      if (DOM.header.pill) gsap.to(DOM.header.pill, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' });
      startHeroAnimations();
      return gsap.timeline();
    }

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
          if (DOM.preloader.root) {
            DOM.preloader.root.style.pointerEvents = 'none';
            DOM.preloader.root.style.display = 'none';
          }
        }, 100);
      },
    });

    // Phase 1: Draw TM monogram (staggered outline paths)
    tl.to(DOM.preloader.svg.querySelectorAll('.tm-white'), {
      strokeDashoffset: 0,
      duration: 1.4,
      stagger: 0.2,
      ease: 'power2.inOut',
    })
    .to(DOM.preloader.svg.querySelectorAll('.tm-green'), {
      strokeDashoffset: 0,
      duration: 1.0,
      ease: 'power3.out',
    }, '-=0.5')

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
        if (DOM.preloader.counter) {
          DOM.preloader.counter.textContent = Math.floor(counterObj.value)
            .toString()
            .padStart(2, '0');
        }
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

    // Phase 6: Fade out preloader logo, reveal the Tactical HUD pill nav & trigger logo draw
    .call(() => {
      gsap.to(DOM.preloader.logoWrapper, {
        scale: 0.6,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.in',
        onComplete: () => {
          DOM.preloader.root.style.display = 'none';
          // Animate the pill in from above
          if (DOM.header.pill) {
            gsap.fromTo(DOM.header.pill,
              { y: -20, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.5)' }
            );
          }
          if (typeof window.__triggerHUDLogoDraw === 'function') {
            window.__triggerHUDLogoDraw();
          }
          startHeroAnimations();
        },
      });
    }, null, '-=0.6');

    return tl;
  }

  // ════════════════════════════════════════════════════════════
  // 2.1 LOGO DRAWING & INTERACTIVE CYBER ANIMATION
  // ════════════════════════════════════════════════════════════
  function initLogoAnimations() {
    const logoSvg = document.getElementById('thudLogoSvg');
    const logoNode = document.getElementById('thudLogoNode');
    if (!logoSvg || !logoNode) return;

    const paths = logoSvg.querySelectorAll('.tm-hud-path');
    const tPath = logoSvg.querySelector('.tm-hud-t');
    const mPath = logoSvg.querySelector('.tm-hud-m');
    const vPath = logoSvg.querySelector('.tm-hud-v');

    // Calculate length and setup stroke-dash for crisp vector drawing
    paths.forEach(p => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });

    function playLogoDraw(delay = 0) {
      const tl = gsap.timeline({ delay });

      tl.to([tPath, mPath], {
        strokeDashoffset: 0,
        duration: 0.85,
        stagger: 0.15,
        ease: 'power2.inOut',
      })
      .to(vPath, {
        strokeDashoffset: 0,
        duration: 0.6,
        ease: 'power3.out',
      }, '-=0.3')
      .fromTo(vPath, 
        { filter: 'drop-shadow(0 0 16px #CDF803) drop-shadow(0 0 30px rgba(205, 248, 3, 1))' },
        { filter: 'drop-shadow(0 0 3px #CDF803) drop-shadow(0 0 8px rgba(205, 248, 3, 0.7))', duration: 0.6, ease: 'power2.out' },
        '-=0.1'
      );

      return tl;
    }

    // Expose global trigger for preloader synchronization
    window.__triggerHUDLogoDraw = () => playLogoDraw(0.1);

    // If preloader was absent or already finished, play immediately
    if (!DOM.preloader.root || DOM.preloader.root.style.display === 'none') {
      playLogoDraw(0.3);
    }

    // Interactive Hover Pulse
    let isDrawing = false;
    logoNode.addEventListener('mouseenter', () => {
      if (isDrawing) return;
      gsap.fromTo(vPath, 
        { filter: 'drop-shadow(0 0 4px #CDF803) drop-shadow(0 0 10px rgba(205, 248, 3, 0.8))' },
        { filter: 'drop-shadow(0 0 12px #CDF803) drop-shadow(0 0 28px rgba(205, 248, 3, 1)) drop-shadow(0 0 45px rgba(205, 248, 3, 0.6))', duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.inOut' }
      );
    });

    // Interactive Click: Cyber Re-draw Glitch Wave & Smooth Top Scroll
    logoNode.addEventListener('click', (e) => {
      isDrawing = true;
      gsap.timeline({
        onComplete: () => { isDrawing = false; }
      })
      .to(paths, {
        strokeDashoffset: (i, target) => target.getTotalLength(),
        duration: 0.2,
        ease: 'power2.in',
      })
      .to([tPath, mPath], {
        strokeDashoffset: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power2.out',
      })
      .to(vPath, {
        strokeDashoffset: 0,
        duration: 0.35,
        ease: 'back.out(2)',
      }, '-=0.15');
    });
  }

  // ════════════════════════════════════════════════════════════
  // 3. HERO ANIMATIONS (POST-PRELOADER ENTRANCE)
  // ════════════════════════════════════════════════════════════
  function startHeroAnimations() {
    const tl = gsap.timeline({ delay: 0.1 });

    // Init parallax visual & connection lines first
    initParallaxVisual();
    initConnectionLines();

    // ── 0. Location Pill Entrance: Slide Down & Fade In ──
    if (DOM.hero.locationTag) {
      tl.fromTo(DOM.hero.locationTag,
        { opacity: 0, y: -15 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
        },
        0
      );
    }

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
      },
      0.15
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
  function initTacticalHUD() {
    const pill        = DOM.header.pill;
    const linksWrap   = DOM.header.linksWrap;
    const flipHL      = DOM.header.flipHL;
    const thumbBtn    = DOM.header.thumbBtn;
    const overlay     = DOM.header.radialOverlay;
    const overlayBg   = DOM.header.overlayBg;
    const overlayNav  = DOM.header.overlayNav;
    const overlayCta  = DOM.header.overlayCta;
    const overlayLogo = DOM.header.overlayLogo;

    const isPC = () => window.innerWidth >= 1024;

    // ════════════════════════════════════════════════════════════
    // PC: FLOATING MAGNETIC PILL INTERACTIONS
    // ════════════════════════════════════════════════════════════
    if (pill && linksWrap && flipHL) {

      const pillLinks = Array.from(linksWrap.querySelectorAll('.thud-link'));

      // ── FLIP Highlight: slides behind hovered link ────────────
      function moveHighlightTo(link) {
        const wrapRect = linksWrap.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();

        const targetLeft  = linkRect.left - wrapRect.left;
        const targetWidth = linkRect.width;

        gsap.to(flipHL, {
          left:    targetLeft,
          width:   targetWidth,
          opacity: 1,
          duration: 0.38,
          ease:    'power3.out',
          overwrite: 'auto',
        });
      }

      pillLinks.forEach(link => {
        link.addEventListener('mouseenter', () => { if (isPC()) moveHighlightTo(link); });
      });

      linksWrap.addEventListener('mouseleave', () => {
        if (!isPC()) return;
        // Fade highlight out if no active link to anchor to
        const activeLink = linksWrap.querySelector('.thud-active');
        if (activeLink) {
          moveHighlightTo(activeLink);
        } else {
          gsap.to(flipHL, { opacity: 0, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
        }
      });

      // ── Click: active state + smooth scroll ──────────────────
      pillLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          pillLinks.forEach(l => l.classList.remove('thud-active'));
          link.classList.add('thud-active');
          if (isPC()) moveHighlightTo(link);
        });
      });

      // ── Scroll: ScrollTrigger active link sync ────────────────
      const sectionMap = [
        { id: 'home',              section: 'home' },
        { id: 'services-portfolio', section: 'services' },
        { id: 'about-workflow',    section: 'about' },
        { id: 'portfolio',         section: 'portfolio' },
        { id: 'testimonials',      section: 'testimonials' },
        { id: 'contact-terminal',  section: 'contact' },
      ];

      sectionMap.forEach(({ id, section }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter:     () => activatePillLink(section),
          onEnterBack: () => activatePillLink(section),
        });
      });

      function activatePillLink(section) {
        const match = linksWrap.querySelector(`.thud-link[data-section="${section}"]`);
        if (!match) return;
        pillLinks.forEach(l => l.classList.remove('thud-active'));
        match.classList.add('thud-active');
        if (isPC()) {
          requestAnimationFrame(() => moveHighlightTo(match));
        }
      }

      // Set first link active on init
      requestAnimationFrame(() => {
        if (isPC() && pillLinks.length) {
          pillLinks[0].classList.add('thud-active');
          moveHighlightTo(pillLinks[0]);
        }
      });

      // ── Kinetic Compression: pill morphs into TM orb ─────────
      const SCROLL_THRESHOLD = 100;
      let pillCompressed   = false;
      let pillHoverExpanded = false;

      function compressPill() {
        if (pillCompressed) return;
        pillCompressed = true;
        pill.classList.add('thud-compressed');

        gsap.to(pill, {
          width:        60,
          height:       60,
          borderRadius: '50%',
          padding:      '0px',
          duration:     0.5,
          ease:         'power3.inOut',
          overwrite:    'auto',
        });
      }

      function expandPill() {
        if (!pillCompressed) return;
        pillCompressed = false;
        pill.classList.remove('thud-compressed');

        gsap.to(pill, {
          width:        'auto',
          height:       'auto',
          borderRadius: '50px',
          padding:      '8px 12px',
          duration:     0.55,
          ease:         'elastic.out(1, 0.6)',
          overwrite:    'auto',
        });
      }

      ScrollTrigger.create({
        trigger:     'body',
        start:       `${SCROLL_THRESHOLD}px top`,
        onEnter:     () => { if (!pillHoverExpanded) compressPill(); },
        onLeaveBack: () => expandPill(),
      });

      // Hover over compressed orb → elastic snap open
      pill.addEventListener('mouseenter', () => {
        if (!isPC()) return;
        if (pillCompressed) {
          pillHoverExpanded = true;
          expandPill();
        }
      });

      pill.addEventListener('mouseleave', () => {
        if (!isPC()) return;
        if (pillHoverExpanded && window.scrollY > SCROLL_THRESHOLD) {
          pillHoverExpanded = false;
          // Small delay so user can click a link before it snaps shut
          setTimeout(() => {
            if (window.scrollY > SCROLL_THRESHOLD) compressPill();
          }, 280);
        }
      });
    }

    // ════════════════════════════════════════════════════════════
    // MOBILE: RADIAL THUMB-DOCK OVERLAY
    // ════════════════════════════════════════════════════════════
    if (!thumbBtn || !overlay) return;

    let mobileOpen = false;
    const overlayLinks = Array.from(overlayNav ? overlayNav.querySelectorAll('.thud-overlay-link') : []);

    function openRadialMenu() {
      mobileOpen = true;
      thumbBtn.classList.add('thud-open');
      thumbBtn.setAttribute('aria-expanded', 'true');
      overlay.removeAttribute('aria-hidden');
      overlay.classList.add('thud-overlay-open');
      document.body.style.overflow = 'hidden';

      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate(40);

      // Stagger links up from bottom after bg expands
      if (overlayLinks.length) {
        gsap.fromTo(
          [...overlayLinks, overlayCta, overlayLogo].filter(Boolean),
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
            stagger: 0.07,
            delay: 0.25,
          }
        );
      }
    }

    function closeRadialMenu(flashColor) {
      mobileOpen = false;
      thumbBtn.classList.remove('thud-open');
      thumbBtn.setAttribute('aria-expanded', 'false');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';

      // Flash accent on the clicked link then close
      const closeFn = () => {
        overlay.classList.remove('thud-overlay-open');
        gsap.set([...overlayLinks, overlayCta, overlayLogo].filter(Boolean), { opacity: 0, y: 40 });
      };

      if (flashColor) {
        gsap.to(flashColor, { color: '#CDF803', duration: 0.12, yoyo: true, repeat: 1, onComplete: closeFn });
      } else {
        closeFn();
      }
    }

    // Toggle on thumb-dock tap
    thumbBtn.addEventListener('click', () => {
      if (mobileOpen) closeRadialMenu(); else openRadialMenu();
    });

    // Tap overlay link → flash, close, scroll to section
    overlayLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const href = link.getAttribute('href');
        closeRadialMenu(link);
        setTimeout(() => {
          const target = document.querySelector(href);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }, 350);
      });
    });

    // CTA in overlay also closes
    if (overlayCta) {
      overlayCta.addEventListener('click', () => closeRadialMenu());
    }

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileOpen) closeRadialMenu();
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

    // ── 8. Pill compression handled by initTacticalHUD ScrollTrigger ──
  }

  // ════════════════════════════════════════════════════════════
  // 8. PERSISTENT FLOATING CTA DOCK (ALWAYS VISIBLE SCROLL CONTROLLER)
  // ════════════════════════════════════════════════════════════
  function initFloatingDock() {
    const dock = document.getElementById('floatingCtaDock');
    if (!dock) return;

    const heroSection = document.getElementById('home') || document.querySelector('.hero');
    const ctaBtn = document.getElementById('dockCtaBtn');

    // Scroll Trigger Reveal: Smoothly fades in only after scrolling 200px past hero
    function checkDockVisibility() {
      const heroBottom = heroSection ? (heroSection.offsetTop + heroSection.offsetHeight) : 600;
      const triggerPoint = heroBottom + 200;

      if (window.scrollY >= triggerPoint) {
        dock.classList.add('visible');
      } else {
        dock.classList.remove('visible');
      }
    }

    window.addEventListener('scroll', checkDockVisibility, { passive: true });
    window.addEventListener('resize', checkDockVisibility, { passive: true });
    checkDockVisibility();

    // Subtle 2px magnetic pull toward cursor on CTA button hover
    if (ctaBtn) {
      ctaBtn.addEventListener('mousemove', (e) => {
        const rect = ctaBtn.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);

        // Max 2px pull
        const pullX = Math.max(-2, Math.min(2, x * 0.12));
        const pullY = Math.max(-2, Math.min(2, y * 0.12));

        gsap.to(ctaBtn, {
          x: pullX,
          y: pullY,
          duration: 0.25,
          ease: 'power2.out'
        });
      });

      ctaBtn.addEventListener('mouseleave', () => {
        gsap.to(ctaBtn, {
          x: 0,
          y: 0,
          duration: 0.45,
          ease: 'elastic.out(1, 0.4)'
        });
      });
    }
  }

  // ════════════════════════════════════════════════════════════
  // 9. QUANTUM PARTICLE PHYSICS CONSTRUCT (#stats SECTION)
  // ════════════════════════════════════════════════════════════
  function initStatsCounter() {
    const statsSection = document.getElementById('stats');
    const canvas = document.getElementById('qpCanvas');
    if (!statsSection || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const labelCells = statsSection.querySelectorAll('.qp-label-cell');

    // Configuration
    const PARTICLE_COUNT = 10000;
    const PARTICLE_COLOR = '#CDF803';
    const REPEL_RADIUS = 95;
    const REPEL_STRENGTH = 18;
    const RETURN_SPRING = 0.085;
    const DAMPING = 0.88;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isAssembled = false;
    let assemblyWeight = 0; // 0 = fully chaotic resting drift, 1 = locked into typography
    let animationFrameId = null;
    let hasTriggeredLabels = false;

    // Mouse Tracking
    const mouse = {
      x: -9999,
      y: -9999,
      active: false,
      lastMoveTime: 0
    };

    // Particle Array
    const particles = [];

    // Particle Constructor
    class QuantumParticle {
      constructor(index) {
        this.index = index;
        this.resetChaoticPosition(true);

        this.targetX = this.x;
        this.targetY = this.y;
        this.clusterIdx = 0;

        this.radius = 0.7 + Math.random() * 1.3;
        this.baseAlpha = 0.35 + Math.random() * 0.6;
        this.alpha = this.baseAlpha;
        this.color = PARTICLE_COLOR;

        // Drift physics
        this.driftAngle = Math.random() * Math.PI * 2;
        this.driftSpeed = 0.4 + Math.random() * 0.8;
        this.driftVariance = 0.5 + Math.random() * 1.5;

        // Physics constants per particle for organic variance
        this.springK = RETURN_SPRING * (0.8 + Math.random() * 0.4);
        this.damping = DAMPING * (0.97 + Math.random() * 0.03);
      }

      resetChaoticPosition(initial = false) {
        const w = width || window.innerWidth;
        const h = height || 400;
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * 1.5;
        this.vy = (Math.random() - 0.5) * 1.5 - 0.3; // slight anti-gravity upward bias
        this.idleX = this.x;
        this.idleY = this.y;
      }

      update(time) {
        // 1. Anti-Gravity Resting Drift
        this.driftAngle += 0.015 * this.driftSpeed;
        const driftForceX = Math.cos(this.driftAngle + this.index * 0.001) * 0.25;
        const driftForceY = Math.sin(this.driftAngle * 1.2) * 0.25 - 0.04; // subtle buoyancy

        // 2. Gravitational Assembly vs Chaotic Drift
        if (assemblyWeight > 0.001) {
          // Gravitational pull towards typography target
          const dx = this.targetX - this.x;
          const dy = this.targetY - this.y;
          const pull = (this.springK * 1.6) * assemblyWeight;
          this.vx += dx * pull;
          this.vy += dy * pull;

          // Micro jitter / quantum oscillation at target
          if (assemblyWeight > 0.9) {
            this.vx += (Math.random() - 0.5) * 0.15;
            this.vy += (Math.random() - 0.5) * 0.15;
          }
        } else {
          // Pure chaotic drift
          this.vx += driftForceX;
          this.vy += driftForceY;

          // Screen wrap in resting state
          if (this.x < -20) this.x = width + 20;
          if (this.x > width + 20) this.x = -20;
          if (this.y < -20) this.y = height + 20;
          if (this.y > height + 20) this.y = -20;
        }

        // 3. Cursor Repulsion Physics (The Wow Factor)
        if (mouse.active) {
          const mdx = this.x - mouse.x;
          const mdy = this.y - mouse.y;
          const distSq = mdx * mdx + mdy * mdy;
          const repelRadiusSq = REPEL_RADIUS * REPEL_RADIUS;

          if (distSq < repelRadiusSq && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const normX = mdx / dist;
            const normY = mdy / dist;
            const force = (1 - dist / REPEL_RADIUS) * REPEL_STRENGTH;

            this.vx += normX * force;
            this.vy += normY * force;
            // Flare brightness when scattered
            this.alpha = Math.min(1.0, this.baseAlpha + 0.4);
          }
        }

        // 4. Spring Damping & Integration
        this.vx *= this.damping;
        this.vy *= this.damping;
        this.x += this.vx;
        this.y += this.vy;

        // Alpha decay back to base
        this.alpha += (this.baseAlpha - this.alpha) * 0.08;
      }

      draw(c) {
        c.fillStyle = `rgba(205, 248, 3, ${this.alpha.toFixed(3)})`;
        c.fillRect(this.x - this.radius * 0.5, this.y - this.radius * 0.5, this.radius, this.radius);
      }
    }

    // Initialize 10,000 particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new QuantumParticle(i));
    }

    // ── Rasterize Typography & Extract Coordinate Paths ─────────────
    function generateTargetCoordinates() {
      const offCanvas = document.createElement('canvas');
      const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      offCanvas.width = width;
      offCanvas.height = height;

      offCtx.fillStyle = '#000000';
      offCtx.fillRect(0, 0, width, height);

      // Numbers to generate
      const clusters = [
        { text: '05+', labelCell: labelCells[0] },
        { text: '200+', labelCell: labelCells[1] },
        { text: '150+', labelCell: labelCells[2] }
      ];

      const isMobile = width < 768;
      const allClusterPoints = [[], [], []];

      clusters.forEach((cluster, idx) => {
        let centerX, centerY;
        let fontSize;

        if (!isMobile) {
          // 3 Columns: 1/6th, 3/6th, 5/6th across the canvas
          centerX = (width / 3) * idx + (width / 6);
          centerY = height * 0.40;
          fontSize = Math.min(width * 0.095, 110);
        } else {
          // 1 Column on Mobile: stacked vertically
          centerX = width * 0.5;
          centerY = (height / 3) * idx + (height / 6) - 10;
          fontSize = Math.min(width * 0.18, 68);
        }

        // Render cluster text onto offscreen canvas
        offCtx.clearRect(0, 0, width, height);
        offCtx.font = `800 ${fontSize}px "Manrope", "Inter", -apple-system, sans-serif`;
        offCtx.textAlign = 'center';
        offCtx.textBaseline = 'middle';
        offCtx.fillStyle = '#FFFFFF';
        offCtx.fillText(cluster.text, centerX, centerY);

        // Sample pixel density
        const sampleStep = isMobile ? 3 : 2;
        const boxWidth = Math.min(width * 0.35, 380);
        const boxHeight = fontSize * 1.8;
        const startX = Math.max(0, Math.floor(centerX - boxWidth / 2));
        const startY = Math.max(0, Math.floor(centerY - boxHeight / 2));
        const scanW = Math.min(width - startX, Math.floor(boxWidth));
        const scanH = Math.min(height - startY, Math.floor(boxHeight));

        if (scanW > 0 && scanH > 0) {
          const imgData = offCtx.getImageData(startX, startY, scanW, scanH).data;
          for (let py = 0; py < scanH; py += sampleStep) {
            for (let px = 0; px < scanW; px += sampleStep) {
              const pIndex = (py * scanW + px) * 4;
              const alphaVal = imgData[pIndex + 3];
              if (alphaVal > 110) {
                allClusterPoints[idx].push({
                  x: startX + px + (Math.random() - 0.5) * 1.5,
                  y: startY + py + (Math.random() - 0.5) * 1.5
                });
              }
            }
          }
        }
      });

      // Distribute points across 10,000 particles
      const particlesPerCluster = Math.floor(PARTICLE_COUNT / 3);
      particles.forEach((p, i) => {
        const clusterIndex = Math.min(2, Math.floor(i / particlesPerCluster));
        p.clusterIdx = clusterIndex;
        const clusterPoints = allClusterPoints[clusterIndex];

        if (clusterPoints && clusterPoints.length > 0) {
          const pt = clusterPoints[i % clusterPoints.length];
          // Slight randomized micro-glow dispersion around edges
          const spread = Math.random() < 0.15 ? (Math.random() - 0.5) * 12 : 0;
          p.targetX = pt.x + spread;
          p.targetY = pt.y + spread;
        } else {
          // Fallback if canvas raster sampling was empty
          p.targetX = (width / 3) * clusterIndex + (width / 6);
          p.targetY = height * 0.45;
        }
      });
    }

    // ── Resize & DPR Scaling ─────────────────────────────────────────
    function resizeCanvas() {
      const rect = statsSection.getBoundingClientRect();
      width = Math.floor(rect.width) || window.innerWidth;
      height = Math.floor(rect.height) || 480;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      ctx.scale(dpr, dpr);
      generateTargetCoordinates();
    }

    window.addEventListener('resize', () => {
      resizeCanvas();
    });

    // ── Mouse & Touch Event Tracking ────────────────────────────────
    function updatePointerCoords(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches && e.touches.length ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches && e.touches.length ? e.touches[0].clientY : e.clientY;

      mouse.x = clientX - rect.left;
      mouse.y = clientY - rect.top;
      mouse.active = true;
      mouse.lastMoveTime = performance.now();
    }

    canvas.addEventListener('mousemove', updatePointerCoords);
    canvas.addEventListener('touchmove', updatePointerCoords, { passive: true });
    canvas.addEventListener('touchstart', updatePointerCoords, { passive: true });

    canvas.addEventListener('mouseleave', () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    });

    window.addEventListener('blur', () => {
      mouse.active = false;
    });

    // ── Render & Physics Loop ───────────────────────────────────────
    function render(timestamp) {
      // Clear with pitch-black void
      ctx.clearRect(0, 0, width, height);

      // Inactivity timeout for pointer
      if (mouse.active && performance.now() - mouse.lastMoveTime > 3000) {
        mouse.active = false;
      }

      // Update and draw all particles
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        p.update(timestamp);
        p.draw(ctx);
      }

      animationFrameId = requestAnimationFrame(render);
    }

    // ── Phase 1: Gravitational Assembly (ScrollTrigger) ────────────
    function assembleParticles() {
      isAssembled = true;

      // Animate assembly weight (0 -> 1) with high-velocity snap
      gsap.killTweensOf(statsSection);
      gsap.to({ val: assemblyWeight }, {
        val: 1,
        duration: 1.6,
        ease: 'power3.out',
        onUpdate: function() {
          assemblyWeight = this.targets()[0].val;
        },
        onComplete: () => {
          revealLabels();
        }
      });
    }

    function dissolveParticles() {
      isAssembled = false;
      hasTriggeredLabels = false;

      // Particles fling outward chaotically before floating
      particles.forEach((p) => {
        p.vx += (Math.random() - 0.5) * 8;
        p.vy += (Math.random() - 0.5) * 8;
      });

      gsap.to({ val: assemblyWeight }, {
        val: 0,
        duration: 1.2,
        ease: 'power2.inOut',
        onUpdate: function() {
          assemblyWeight = this.targets()[0].val;
        }
      });

      // Hide DOM labels
      gsap.to(labelCells, {
        opacity: 0,
        filter: 'blur(12px)',
        y: 12,
        duration: 0.6,
        ease: 'power2.in',
        overwrite: true
      });
    }

    // ── Phase 3: DOM Labels Blur-to-Sharp Reveal ───────────────────
    function revealLabels() {
      if (hasTriggeredLabels || !labelCells || labelCells.length === 0) return;
      hasTriggeredLabels = true;

      gsap.to(labelCells, {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        duration: 2.0,
        stagger: 0.18,
        ease: 'power2.out',
        overwrite: true
      });
    }

    // Initial setup
    resizeCanvas();
    render(0);

    // ScrollTrigger Integration
    ScrollTrigger.create({
      trigger: statsSection,
      start: 'top 82%',
      end: 'bottom 12%',
      onEnter: assembleParticles,
      onEnterBack: assembleParticles,
      onLeave: dissolveParticles,
      onLeaveBack: dissolveParticles
    });
  }

  // ════════════════════════════════════════════════════════════
  // 10. KINETIC TYPOGRAPHY & X-RAY CODE-BREAKER SERVICES SECTION
  // ════════════════════════════════════════════════════════════
  function initServicesSection() {
    const section = document.getElementById('services-portfolio') || document.getElementById('services');
    if (!section) return;

    const header = document.getElementById('servicesHeader');
    const rows = section.querySelectorAll('.kinetic-service-row');
    const lens = document.getElementById('xrayTerminalLens');
    const terminalLines = document.getElementById('terminalLines');

    // ── 1. Staggered Entrance Reveal ──────────────────────────
    if (header) {
      gsap.fromTo(header.children, 
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 85%',
          },
        }
      );
    }

    if (rows.length > 0) {
      gsap.fromTo(rows,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
          },
        }
      );
    }

    // ── 2. Live Simulated Telemetry Data for 8 Services ──────
    const TELEMETRY_DATA = [
      {
        lines: [
          "> Executing FluentCRM Funnel Engine... [OK]",
          "> Trigger: Cart Abandoned -> Sending Email 01",
          "> Status: 100% Sequence Automated"
        ]
      },
      {
        lines: [
          "> Syncing WooCommerce Media to S3...",
          "> Invalidating CloudFront Cache...",
          "> Global Edge Latency: 14ms [OPTIMAL]"
        ]
      },
      {
        lines: [
          "> Connecting Omnisend API Gateway...",
          "> Workflow Active: Recovery Sequence #4",
          "> Revenue Metric: +34% Conversion Boost"
        ]
      },
      {
        lines: [
          "> Pinging WP_Mail Route...",
          "> Handshake: SMTP.AMAZONSES.COM:587",
          "> Response: 200 OK (0 Inbox Bounces)"
        ]
      },
      {
        lines: [
          "> Auditing DNS Security Records...",
          "> SPF: PASS | DKIM: 2048-bit PASS | DMARC: REJECT",
          "> Sender Reputation Score: 99.8%"
        ]
      },
      {
        lines: [
          "> Injecting Chat Socket Listener...",
          "> Widget: Tidio Live Chat Active",
          "> Status: User Connected [● Online]"
        ]
      },
      {
        lines: [
          "> Initializing GA4 Measurement ID...",
          "> Tracking Event: purchase_completed",
          "> Data Stream: Active Real-time Analytics"
        ]
      },
      {
        lines: [
          "> Binding Click-to-Call Handlers...",
          "> WhatsApp Direct Socket Initialized",
          "> Action: 1-Click Client Dispatch Ready"
        ]
      }
    ];

    // ── 3. High-Performance Mouse-Tracking Hologram Lens ─────
    let setLensX, setLensY;
    if (lens) {
      setLensX = gsap.quickSetter(lens, 'x', 'px');
      setLensY = gsap.quickSetter(lens, 'y', 'px');
    }

    let isInsideSection = false;
    let currentActiveIdx = -1;
    let typingTimer = null;
    let scrambleIntervals = new Map();

    // Helper: Syntax Highlight Telemetry Output
    function formatTelemetryLine(text) {
      let formatted = text
        .replace(/(>)/g, '<span class="t-prompt">$1</span>')
        .replace(/(\[OK\])/g, '<span class="t-ok">$1</span>')
        .replace(/(\[OPTIMAL\])/g, '<span class="t-ok">$1</span>')
        .replace(/(\[● Online\])/g, '<span class="t-ok">$1</span>')
        .replace(/(PASS)/g, '<span class="t-ok">$1</span>')
        .replace(/(REJECT)/g, '<span class="t-warn">$1</span>')
        .replace(/(100%|3X|14ms|\+34%|99\.8%|200 OK)/g, '<span class="t-hl">$1</span>')
        .replace(/(FluentCRM|AWS S3|CloudFront|Omnisend|FluentSMTP|GA4|WhatsApp|Tidio)/g, '<span class="t-hl">$1</span>');
      return `<div class="terminal-line">${formatted}</div>`;
    }

    // Telemetry Typewriter Engine
    function streamTelemetry(serviceIdx) {
      if (!terminalLines || !TELEMETRY_DATA[serviceIdx]) return;
      if (typingTimer) clearTimeout(typingTimer);
      terminalLines.innerHTML = '';

      const lines = TELEMETRY_DATA[serviceIdx].lines;
      let lineIndex = 0;
      let charIndex = 0;
      let currentLineEl = null;

      function typeNext() {
        if (lineIndex >= lines.length) return;

        if (charIndex === 0) {
          currentLineEl = document.createElement('div');
          currentLineEl.className = 'terminal-line';
          terminalLines.appendChild(currentLineEl);
        }

        const fullLine = lines[lineIndex];
        charIndex++;
        currentLineEl.textContent = fullLine.substring(0, charIndex);

        if (charIndex < fullLine.length) {
          typingTimer = setTimeout(typeNext, 12 + Math.random() * 10);
        } else {
          // Finish line with syntax highlighting
          currentLineEl.innerHTML = formatTelemetryLine(fullLine).replace('<div class="terminal-line">', '').replace('</div>', '');
          lineIndex++;
          charIndex = 0;
          typingTimer = setTimeout(typeNext, 100);
        }
      }

      typeNext();
    }

    // ── 4. X-Ray Matrix Code Scramble Effect ─────────────────
    const CIPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/_#@*&%$!~+=:;';

    function scrambleText(titleEl) {
      const originalText = titleEl.getAttribute('data-text') || titleEl.textContent;
      if (!originalText) return;

      // Clear any existing scramble for this element
      if (scrambleIntervals.has(titleEl)) {
        clearInterval(scrambleIntervals.get(titleEl));
      }

      let iteration = 0;
      const maxIterations = originalText.length;

      const interval = setInterval(() => {
        titleEl.textContent = originalText
          .split('')
          .map((char, index) => {
            if (char === ' ') return ' ';
            if (index < iteration) {
              return originalText[index];
            }
            return CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
          })
          .join('');

        if (iteration >= maxIterations) {
          titleEl.textContent = originalText;
          clearInterval(interval);
          scrambleIntervals.delete(titleEl);
        }

        iteration += 1 / 2; // Scramble speed cadence
      }, 25);

      scrambleIntervals.set(titleEl, interval);
    }

    function resetScramble(titleEl) {
      if (scrambleIntervals.has(titleEl)) {
        clearInterval(scrambleIntervals.get(titleEl));
        scrambleIntervals.delete(titleEl);
      }
      const originalText = titleEl.getAttribute('data-text');
      if (originalText) titleEl.textContent = originalText;
    }

    // ── 5. Mouse Follow & Hologram Physics ───────────────────
    if (!isTouchDevice && lens) {
      const lensWidth = 320;
      const lensHeight = 180;

      section.addEventListener('mouseenter', () => {
        isInsideSection = true;
        lens.classList.add('is-visible');
        gsap.to(lens, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
      });

      section.addEventListener('mouseleave', () => {
        isInsideSection = false;
        currentActiveIdx = -1;
        lens.classList.remove('is-visible');
        gsap.to(lens, { opacity: 0, scale: 0.85, duration: 0.3, ease: 'power2.in', overwrite: 'auto' });

        rows.forEach((r) => {
          r.classList.remove('is-active');
          const title = r.querySelector('.kinetic-row-title');
          if (title) resetScramble(title);
        });
      });

      window.addEventListener('mousemove', (e) => {
        if (!isInsideSection) return;

        // Position lens smoothly with cursor offset and viewport bounds check
        let targetX = e.clientX + 24;
        let targetY = e.clientY - (lensHeight / 2);

        // Keep inside viewport bounds
        if (targetX + lensWidth > window.innerWidth - 16) {
          targetX = e.clientX - lensWidth - 24;
        }
        if (targetY < 80) targetY = 80;
        if (targetY + lensHeight > window.innerHeight - 20) {
          targetY = window.innerHeight - lensHeight - 20;
        }

        setLensX(targetX);
        setLensY(targetY);
      }, { passive: true });
    }

    // ── 6. Row Hover & Interaction Handlers ──────────────────
    rows.forEach((row, idx) => {
      const titleEl = row.querySelector('.kinetic-row-title');

      row.addEventListener('mouseenter', () => {
        rows.forEach((r) => {
          if (r !== row) {
            r.classList.remove('is-active');
            const otherTitle = r.querySelector('.kinetic-row-title');
            if (otherTitle) resetScramble(otherTitle);
          }
        });

        row.classList.add('is-active');

        if (titleEl) {
          scrambleText(titleEl);
        }

        if (currentActiveIdx !== idx) {
          currentActiveIdx = idx;
          streamTelemetry(idx);
        }
      });

      // Mobile / Click tap toggle
      row.addEventListener('click', (e) => {
        // If clicking the button itself, let the link navigate
        if (e.target.closest('.kinetic-order-btn')) return;

        const isExpanded = row.classList.contains('is-active');
        rows.forEach((r) => r.classList.remove('is-active'));
        if (!isExpanded) {
          row.classList.add('is-active');
          if (titleEl) scrambleText(titleEl);
          streamTelemetry(idx);
        }
      });
    });
  }

  // ════════════════════════════════════════════════════════════
  // 11. ABOUT WORKFLOW — NEURAL BLUEPRINT & EXECUTION PIPELINE
  // ════════════════════════════════════════════════════════════
  function initAboutSection() {
    const section = document.getElementById('about-workflow') || document.getElementById('about');
    if (!section) return;

    // ── 1. Section Header Cinematic Reveal ───────────────────
    const headerTag = section.querySelector('.awp-header-tag');
    const headline = section.querySelector('.awp-headline');
    const descriptor = section.querySelector('#awpDescriptor');

    const headerEls = [headerTag, headline, descriptor].filter(Boolean);
    if (headerEls.length) {
      gsap.fromTo(
        headerEls,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }

    // ── 2. Left Column: Scroll-Linked Wire & Matrix Decryption ─
    const wire = section.querySelector('#awpWire');
    const pulse = section.querySelector('#awpPulse');
    const nodes = section.querySelectorAll('.awp-node');
    const decryptedNodes = new Set();
    const cipherChars = '01#@$%&<>{}[]/*+=!_~?';

    // Store original text
    nodes.forEach((node) => {
      const textEl = node.querySelector('.awp-node-text');
      if (textEl) {
        const original = textEl.getAttribute('data-original') || textEl.textContent.trim();
        textEl.setAttribute('data-original', original);
      }
    });

    function decryptText(textEl) {
      const original = textEl.getAttribute('data-original') || textEl.textContent.trim();
      const len = original.length;
      let frame = 0;
      const totalFrames = 24;

      const interval = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const revealedCount = Math.floor(progress * len);

        let str = '';
        for (let i = 0; i < len; i++) {
          if (original[i] === ' ') {
            str += ' ';
          } else if (i < revealedCount) {
            str += original[i];
          } else {
            str += cipherChars[Math.floor(Math.random() * cipherChars.length)];
          }
        }
        textEl.textContent = str;

        if (frame >= totalFrames) {
          clearInterval(interval);
          textEl.textContent = original;
        }
      }, 26);
    }

    if (wire && pulse && nodes.length > 0) {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 70%',
        end: 'bottom 40%',
        scrub: 0.5,
        onUpdate: (self) => {
          const wireHeight = wire.offsetHeight;
          const pulseTravel = Math.max(0, wireHeight - 28);
          const currentPulseY = self.progress * pulseTravel;

          gsap.set(pulse, { y: currentPulseY });

          const wireTopOffset = wire.offsetTop;
          nodes.forEach((node, idx) => {
            const nodeCenterY = node.offsetTop + node.offsetHeight / 2 - wireTopOffset;

            if (currentPulseY >= nodeCenterY - 32) {
              if (!node.classList.contains('is-active')) {
                node.classList.add('is-active');
                const textEl = node.querySelector('.awp-node-text');
                if (textEl && !decryptedNodes.has(idx)) {
                  decryptedNodes.add(idx);
                  decryptText(textEl);
                }
              }
            }
          });
        },
      });
    }

    // ── 3. Right Column: 3D System Topology & Exploded View ───
    const sysNodes = section.querySelectorAll('.awp-sys-node');

    sysNodes.forEach((sysNode) => {
      const pills = sysNode.querySelectorAll('.awp-pill');
      let closeTween = null;

      function openNode() {
        if (closeTween) {
          closeTween.kill();
          closeTween = null;
        }
        sysNode.classList.add('is-exploded');
        sysNode.setAttribute('aria-expanded', 'true');

        // Depth of field: dim other nodes
        sysNodes.forEach((other) => {
          if (other !== sysNode) {
            other.classList.add('is-dimmed');
            other.classList.remove('is-exploded');
            other.setAttribute('aria-expanded', 'false');
            const otherPills = other.querySelectorAll('.awp-pill');
            gsap.to(otherPills, { opacity: 0, y: 10, z: 0, rotateX: 0, duration: 0.25, overwrite: 'auto' });
          }
        });

        // Burst pills out into 3D space with stagger
        gsap.fromTo(
          pills,
          {
            opacity: 0,
            y: 16,
            z: -15,
            rotateX: -20,
            scale: 0.85,
          },
          {
            opacity: 1,
            y: 0,
            z: 24,
            rotateX: 8,
            scale: 1,
            duration: 0.42,
            stagger: 0.04,
            ease: 'back.out(1.8)',
            overwrite: 'auto',
          }
        );
      }

      function closeNode() {
        sysNode.setAttribute('aria-expanded', 'false');
        if (closeTween) closeTween.kill();

        closeTween = gsap.to(pills, {
          opacity: 0,
          y: 10,
          z: 0,
          rotateX: 0,
          scale: 0.9,
          duration: 0.22,
          ease: 'power2.in',
          overwrite: 'auto',
          onComplete: () => {
            sysNode.classList.remove('is-exploded');
          },
        });

        // Restore siblings if no other node is open
        const anyActive = Array.from(sysNodes).some((n) => n !== sysNode && n.classList.contains('is-exploded'));
        if (!anyActive) {
          sysNodes.forEach((n) => n.classList.remove('is-dimmed'));
        }

        // Reset any magnetic pull
        pills.forEach((p) => gsap.to(p, { x: 0, y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' }));
      }

      // Desktop Hover
      if (!isTouchDevice) {
        sysNode.addEventListener('mouseenter', openNode);
        sysNode.addEventListener('mouseleave', closeNode);
      }

      // Click / Touch Toggle
      sysNode.addEventListener('click', (e) => {
        if (e.target.closest('.awp-pill')) return;
        if (sysNode.classList.contains('is-exploded')) {
          closeNode();
        } else {
          openNode();
        }
      });

      // Keyboard Accessibility
      sysNode.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (sysNode.classList.contains('is-exploded')) {
            closeNode();
          } else {
            openNode();
          }
        }
      });

      // ── 4. Pill Magnetism ─────────────────────────────────
      if (!isTouchDevice) {
        sysNode.addEventListener('mousemove', (e) => {
          if (!sysNode.classList.contains('is-exploded')) return;
          const mouseX = e.clientX;
          const mouseY = e.clientY;

          pills.forEach((pill) => {
            const rect = pill.getBoundingClientRect();
            const pillCenterX = rect.left + rect.width / 2;
            const pillCenterY = rect.top + rect.height / 2;
            const dist = Math.hypot(mouseX - pillCenterX, mouseY - pillCenterY);

            if (dist < 55) {
              const pull = (1 - dist / 55) * 11;
              const angle = Math.atan2(mouseY - pillCenterY, mouseX - pillCenterX);
              gsap.to(pill, {
                x: Math.cos(angle) * pull,
                y: Math.sin(angle) * pull,
                duration: 0.18,
                ease: 'power1.out',
                overwrite: 'auto',
              });
            } else {
              gsap.to(pill, {
                x: 0,
                y: 0,
                duration: 0.35,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            }
          });
        });
      }

      // Cursor hover states on pills
      if (DOM.cursor && DOM.cursor.dot && DOM.cursor.ring) {
        pills.forEach((pill) => {
          pill.addEventListener('mouseenter', () => {
            DOM.cursor.dot.classList.add('hovering');
            DOM.cursor.ring.classList.add('hovering');
          });
          pill.addEventListener('mouseleave', () => {
            DOM.cursor.dot.classList.remove('hovering');
            DOM.cursor.ring.classList.remove('hovering');
          });
        });
      }
    });
  }

  // ════════════════════════════════════════════════════════════
  // 12. PORTFOLIO SECTION (Connected Hubs 3D Parallax & Filtering)
  // ════════════════════════════════════════════════════════════
  function initPortfolioSection() {
    const portfolioSection = document.getElementById('portfolio');
    const portfolioGrid = document.getElementById('portfolioGrid');
    const portfolioHeader = document.getElementById('portfolioHeader');
    const portfolioBeacon = document.getElementById('portfolioBeacon');
    const portfolioFilters = document.getElementById('portfolioFilters');

    if (!portfolioGrid || !portfolioSection) return;

    const cards = portfolioGrid.querySelectorAll('.portfolio-card');
    const filterBtns = portfolioFilters ? portfolioFilters.querySelectorAll('.portfolio-filter-btn') : [];

    // ── A. Interactive Section Cursor Spotlight ───────────────
    if (!isTouchDevice) {
      portfolioSection.addEventListener('mousemove', (e) => {
        const rect = portfolioSection.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        portfolioSection.style.setProperty('--pf-x', `${x}px`);
        portfolioSection.style.setProperty('--pf-y', `${y}px`);
      });
    }

    // ── B. Staggered ScrollTrigger Entrance ───────────────────
    // ── B-1. Beacon pop-in ────────────────────────────────────
    if (portfolioBeacon) {
      gsap.fromTo(portfolioBeacon,
        { scale: 0.5, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: 'back.out(1.7)',
          scrollTrigger: { trigger: portfolioBeacon, start: 'top 88%' },
        }
      );
    }

    // ── B-2. Portfolio Header — Killer Entrance ───────────────
    if (portfolioHeader) {
      const tagLine = document.getElementById('portfolioTagLine');
      const tagDot  = tagLine ? tagLine.querySelector('.portfolio-tag-dot') : null;
      const tagText = document.getElementById('portfolioTag');
      const titleWords = document.querySelectorAll('.pt-word');
      const subText = document.getElementById('portfolioSub');

      const headerTL = gsap.timeline({
        scrollTrigger: {
          trigger: portfolioHeader,
          start: 'top 82%',
          once: true,
        }
      });

      // 1. Tag dot flashes on first
      if (tagDot) {
        headerTL.fromTo(tagDot,
          { scale: 0, opacity: 0 },
          { scale: 1.4, opacity: 1, duration: 0.25, ease: 'back.out(3)' },
          0
        ).to(tagDot,
          { scale: 1, duration: 0.2, ease: 'power2.out' },
          0.25
        );
      }

      // 2. Tag text slides in from left with lime glow
      if (tagText) {
        headerTL.fromTo(tagText,
          { x: -30, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
          },
          0.1
        );
      }

      // 3. Title words slam up one by one (clip-path + translateY reveal)
      if (titleWords.length > 0) {
        headerTL.to(titleWords,
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.12,
            ease: 'power4.out',
          },
          0.35
        );
      }

      // 4. Subtitle fades up after title settles
      if (subText) {
        headerTL.to(subText,
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
          },
          0.75
        );
      }
    }


    if (portfolioFilters) {
      gsap.fromTo(portfolioFilters,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: portfolioFilters,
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
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: portfolioGrid,
          start: 'top 82%',
        },
      }
    );

    // ── C. 3D Gyroscope & Holographic Parallax Tilt ──────────
    cards.forEach((card) => {
      const glow = card.querySelector('.portfolio-card-glow');

      if (!isTouchDevice) {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;

          // Max 7.5deg rotation
          const rotateX = ((y - centerY) / centerY) * -7.5;
          const rotateY = ((x - centerX) / centerX) * 7.5;

          gsap.to(card, {
            rotateX: rotateX,
            rotateY: rotateY,
            transformPerspective: 1000,
            duration: 0.25,
            ease: 'power1.out',
            overwrite: 'auto',
          });

          if (glow) {
            glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(205, 248, 3, 0.24), transparent 65%)`;
          }
        });

        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.6,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        });
      }

      // Cursor hover states
      if (DOM.cursor && DOM.cursor.dot && DOM.cursor.ring) {
        card.addEventListener('mouseenter', () => {
          DOM.cursor.dot.classList.add('hovering');
          DOM.cursor.ring.classList.add('hovering');
        });
        card.addEventListener('mouseleave', () => {
          DOM.cursor.dot.classList.remove('hovering');
          DOM.cursor.ring.classList.remove('hovering');
        });
      }
    });

    // ── D. Interactive Category Filter System ─────────────────
    if (filterBtns.length > 0) {
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const filter = btn.getAttribute('data-filter');

          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');

          const visibleCards = [];
          cards.forEach((card) => {
            const category = card.getAttribute('data-category');
            if (filter === 'all' || category === filter) {
              card.classList.remove('is-hidden');
              visibleCards.push(card);
            } else {
              card.classList.add('is-hidden');
            }
          });

          if (visibleCards.length > 0) {
            gsap.fromTo(visibleCards,
              { opacity: 0, scale: 0.94, y: 20 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.45,
                stagger: 0.05,
                ease: 'power2.out',
                overwrite: 'auto',
              }
            );
          }

          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
          }
        });

        // Filter button cursor hover
        if (DOM.cursor && DOM.cursor.dot && DOM.cursor.ring) {
          btn.addEventListener('mouseenter', () => {
            DOM.cursor.dot.classList.add('hovering');
            DOM.cursor.ring.classList.add('hovering');
          });
          btn.addEventListener('mouseleave', () => {
            DOM.cursor.dot.classList.remove('hovering');
            DOM.cursor.ring.classList.remove('hovering');
          });
        }
      });
    }

    // ── E. Magnetic Beacon Micro-Interaction ──────────────────
    if (portfolioBeacon && !isTouchDevice) {
      portfolioBeacon.addEventListener('mousemove', (e) => {
        const rect = portfolioBeacon.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);

        gsap.to(portfolioBeacon, {
          x: x * 0.35,
          y: y * 0.35,
          duration: 0.25,
          ease: 'power1.out',
        });
      });

      portfolioBeacon.addEventListener('mouseleave', () => {
        gsap.to(portfolioBeacon, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.4)',
        });
      });

      if (DOM.cursor && DOM.cursor.dot && DOM.cursor.ring) {
        portfolioBeacon.addEventListener('mouseenter', () => {
          DOM.cursor.dot.classList.add('hovering');
          DOM.cursor.ring.classList.add('hovering');
        });
        portfolioBeacon.addEventListener('mouseleave', () => {
          DOM.cursor.dot.classList.remove('hovering');
          DOM.cursor.ring.classList.remove('hovering');
        });
      }
    }
  }

  // ════════════════════════════════════════════════════════════
  // 13. DRIBBBLE SHOWCASE SECTION (3D Tilt & Stagger Reveal)
  // ════════════════════════════════════════════════════════════
  function initDribbbleSection() {
    const dribbbleGrid = document.getElementById('dribbbleGrid');
    const dribbbleHeader = document.getElementById('dribbbleHeader');
    const dribbbleSection = document.getElementById('dribbble-showcase');

    if (!dribbbleGrid || !dribbbleSection) return;

    const cards = dribbbleGrid.querySelectorAll('.dribbble-card');

    // Staggered Entrance Reveal for Header
    if (dribbbleHeader) {
      gsap.fromTo(dribbbleHeader.children,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: dribbbleHeader,
            start: 'top 85%',
          },
        }
      );
    }

    // Staggered 4x2 Matrix Reveal for Dribbble Cards
    gsap.fromTo(cards,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: dribbbleGrid,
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
  }

  // ════════════════════════════════════════════════════════════
  // 14. TESTIMONIALS SLIDER (32 Real Verified Client Reviews)
  // ════════════════════════════════════════════════════════════
  const TESTIMONIALS_DATA = [
    {
      flag: "🇦🇺",
      code: "AU",
      country: "Australia",
      text: "Excellent service, professional, and experienced. Thamindu knows what he is doing. Would definitely recommend.",
      client: "mindpsyence"
    },
    {
      flag: "🇺🇸",
      code: "US",
      country: "United States",
      text: "Thamindu Manu was able to fix my email delivery issues within 30 minutes! I am so thankful that I can now receive messages from my website contact page via email.",
      client: "georgiamelen"
    },
    {
      flag: "🇹🇳",
      code: "TN",
      country: "Tunisia",
      text: "Great service and Communication with Mr. Thamindu. He Installed FluentCRM pro + FluentSMTP and helped me with the setup of Amazon SES Service and get out of the sandbox. This is my 2nd purchase from him and I will order again.",
      client: "hayfa"
    },
    {
      flag: "🇨🇦",
      code: "CA",
      country: "Canada",
      text: "So fantastic to have professional expertise help us on a project and communicate so clearly. Just a relief working with someone who knows what they are doing. We will definitely reach out again.",
      client: "gluusociety"
    },
    {
      flag: "🇺🇸",
      code: "US",
      country: "United States",
      text: "Excellent knowledge on MonsterInsights and email integrations, helped us to refine and get best out of MonsterInsights. Really good resource and very honest and quick. Definitely would hire him again.",
      client: "lowcarbavenue"
    },
    {
      flag: "🇨🇭",
      code: "CH",
      country: "Switzerland",
      text: "I usually do not give chances to new people without many reviews. I must say I am impressed here and I will make sure to come back for more solutions to this profile.",
      client: "muamercelebic"
    },
    {
      flag: "🇺🇸",
      code: "US",
      country: "United States",
      text: "I had a great experience working with this freelancer. He set up my Tidio chat exactly how I wanted, paying close attention to detail and making adjustments quickly when asked.",
      client: "kathypac"
    },
    {
      flag: "🇻🇪",
      code: "VE",
      country: "Venezuela",
      text: "Everything in the Fluent CRM installation was as advertised on Fiverr GIG. Delivery was fast and the seller answered all my questions quickly. Would order again.",
      client: "junglekid"
    },
    {
      flag: "🇦🇺",
      code: "AU",
      country: "Australia",
      text: "WOW this seller was unbelievable I would highly recommend this guy. The work was completed in just 1 hour! Easy to deal with, very happy I found him. I will definitely use in the future. Thanks GREAT WORK.",
      client: "user86146343"
    },
    {
      flag: "🇬🇧",
      code: "GB",
      country: "United Kingdom",
      text: "Very patient seller. Really appreciate your support and God bless you.",
      client: "ama6ing"
    },
    {
      flag: "🇮🇹",
      code: "IT",
      country: "Italy",
      text: "My professional experience was very good, and I warmly suggest him as a trustworthy helper.",
      client: "wbs_sm"
    },
    {
      flag: "🇺🇸",
      code: "US",
      country: "United States",
      text: "I've been working with Thamindu for several years now, and he consistently delivers excellent results. Very dedicated problem solver.",
      client: "shanedieter"
    },
    {
      flag: "🇻🇳",
      code: "VN",
      country: "Vietnam",
      text: "The freelancer did a great job, I appreciate the quality of service he provided, he understands the situation very well, in detail.",
      client: "pvduongvn"
    },
    {
      flag: "🇩🇪",
      code: "DE",
      country: "Germany",
      text: "Everything perfect - super fast. Thank you!",
      client: "fitnessfreundin"
    },
    {
      flag: "🇨🇦",
      code: "CA",
      country: "Canada",
      text: "Thank you for your help! I'm really grateful as he was really patient with me explaining what I needed since I'm a total newbie. Highly recommend.",
      client: "manexentrik"
    },
    {
      flag: "🇮🇱",
      code: "IL",
      country: "Israel",
      text: "I had the pleasure of working with Thamindu Manu on Fiverr, and I must say, that he exceeded all my expectations.",
      client: "dvirmarom"
    },
    {
      flag: "🇺🇸",
      code: "US",
      country: "United States",
      text: "Always great working with you! Thank you for the fast response and the quick delivery.",
      client: "sgtfro"
    },
    {
      flag: "🇲🇹",
      code: "MT",
      country: "Malta",
      text: "Great thank you would recommend.",
      client: "malta123"
    },
    {
      flag: "🇸🇬",
      code: "SG",
      country: "Singapore",
      text: "Excellent person to work with. He is fast and accurate in his work. Will work again together.",
      client: "ktham"
    },
    {
      flag: "🇧🇪",
      code: "BE",
      country: "Belgium",
      text: "Very good communication and helped me with fixing my problems.",
      client: "revaio"
    },
    {
      flag: "🇳🇱",
      code: "NL",
      country: "Netherlands",
      text: "Was quick and did the extra mile to get it to work, so I'm happy to recommend him.",
      client: "clchiu"
    },
    {
      flag: "🇺🇸",
      code: "US",
      country: "United States",
      text: "He worked fast, but that did not affect the quality of the work. He was professional. The seller was patient as I tried to get myself together—I was all over the place in my excitement. I will work with him on more projects.",
      client: "robynlott"
    },
    {
      flag: "🇸🇪",
      code: "SE",
      country: "Sweden",
      text: "Good Work !",
      client: "ninobaraka"
    },
    {
      flag: "🇮🇹",
      code: "IT",
      country: "Italy",
      text: "He did what I asked him to do.",
      client: "active_fabio"
    },
    {
      flag: "🇧🇩",
      code: "BD",
      country: "Bangladesh",
      text: "As always he was very professional and very good. I have no knowledge on this topic and he was very patient.",
      client: "joelott"
    },
    {
      flag: "🇰🇪",
      code: "KE",
      country: "Kenya",
      text: "Was a complex project which Thamindu was able to deliver well.",
      client: "uncover_africa_"
    },
    {
      flag: "🇨🇭",
      code: "CH",
      country: "Switzerland",
      text: "Very fast seller, I am very happy and I will use him again in the future. Thank you.",
      client: "jdominguezlemoi"
    },
    {
      flag: "🇩🇪",
      code: "DE",
      country: "Germany",
      text: "All perfect and quick! Thank you very much.",
      client: "simonohrndorf"
    },
    {
      flag: "🇬🇧",
      code: "GB",
      country: "United Kingdom",
      text: "Good communication. Fast delivery. Will use again.",
      client: "amirnorris"
    },
    {
      flag: "🇲🇦",
      code: "MA",
      country: "Morocco",
      text: "Fast and reliable.",
      client: "nickpaulus"
    },
    {
      flag: "🇪🇸",
      code: "ES",
      country: "Spain",
      text: "Dedicated, Good communication, Good Job.",
      client: "johnmeah"
    },
    {
      flag: "🇷🇸",
      code: "RS",
      country: "Serbia",
      text: "Great 😃 Efficient and professional. My recommendation.",
      client: "marijanmakaji"
    }
  ];

  // ════════════════════════════════════════════════════════════
  // 14. TESTIMONIALS — ANTI-GRAVITY KINETIC ORBIT & FLAG RADAR
  // ════════════════════════════════════════════════════════════

  function initTestimonialsSection() {
    const section       = document.getElementById('testimonials');
    const monolith      = document.getElementById('tmMonolith');
    const spotlight     = document.getElementById('tmCardSpotlight');
    const gravLine      = document.getElementById('tmGravityLine');
    const activeFlagImg = document.getElementById('tmActiveFlagImg');
    const flagWrap      = document.getElementById('tmFlagWrapper');
    const activeUser    = document.getElementById('tmActiveClient');
    const activeCtry    = document.getElementById('tmActiveCountry');
    const activeQuot    = document.getElementById('tmActiveQuote');
    const activeNum     = document.getElementById('tmActiveNum');
    const progFill      = document.getElementById('tmProgressFill');
    const btnPrev       = document.getElementById('tmBtnPrev');
    const btnNext       = document.getElementById('tmBtnNext');
    const flagStrip     = document.getElementById('tmFlagStrip');
    const stripWrap     = document.getElementById('tmFlagStripContainer');
    const bgCanvas      = document.getElementById('tmBgCanvas');
    const snowCanvas    = document.getElementById('tmSnowCanvas');
    const quoteStage    = document.getElementById('tmQuoteStage');

    if (!section || !monolith || !activeQuot) return;

    const data  = TESTIMONIALS_DATA;
    const total = data.length;
    let currIdx = 0;
    let isTransitioning = false;
    let autoTimer = null;

    // ── 1. Cool Minimal Zero-G Particle Constellation Canvas ───
    if (bgCanvas) {
      const ctx = bgCanvas.getContext('2d');
      let width = (bgCanvas.width = section.offsetWidth);
      let height = (bgCanvas.height = section.offsetHeight);
      let mousePos = { x: width / 2, y: height / 2, active: false };
      let animId;

      window.addEventListener('resize', () => {
        width = bgCanvas.width = section.offsetWidth;
        height = bgCanvas.height = section.offsetHeight;
      });

      section.addEventListener('mousemove', (e) => {
        const rect = section.getBoundingClientRect();
        mousePos.x = e.clientX - rect.left;
        mousePos.y = e.clientY - rect.top;
        mousePos.active = true;
      });

      section.addEventListener('mouseleave', () => {
        mousePos.active = false;
      });

      // Generate floating zero-g quantum particles
      const PARTICLE_COUNT = Math.min(50, Math.max(25, Math.floor(width / 30)));
      const particles = [];
      for (let p = 0; p < PARTICLE_COUNT; p++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.15 - Math.random() * 0.3, // slow upward zero-g drift
          size: Math.random() * 1.5 + 0.8,
          alpha: Math.random() * 0.35 + 0.15,
          pulse: Math.random() * Math.PI * 2
        });
      }

      function drawBg() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.pulse += 0.02;

          // Zero-G wrap around edges
          if (pt.y < -10) pt.y = height + 10;
          if (pt.x < -10) pt.x = width + 10;
          if (pt.x > width + 10) pt.x = -10;

          // Interactive gravitational warp field
          if (mousePos.active) {
            const dx = mousePos.x - pt.x;
            const dy = mousePos.y - pt.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 180 && dist > 0) {
              const force = (180 - dist) / 180;
              pt.x -= (dx / dist) * force * 1.2;
              pt.y -= (dy / dist) * force * 1.2;
            }
          }

          const currentAlpha = pt.alpha * (0.6 + 0.4 * Math.sin(pt.pulse));
          ctx.fillStyle = `rgba(205, 248, 3, ${currentAlpha})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();

          // Draw connecting hairlines between nearby particles
          for (let j = i + 1; j < particles.length; j++) {
            const pt2 = particles[j];
            const dx = pt.x - pt2.x;
            const dy = pt.y - pt2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 110) {
              const lineAlpha = (1 - dist / 110) * 0.12;
              ctx.strokeStyle = `rgba(205, 248, 3, ${lineAlpha})`;
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              ctx.lineTo(pt2.x, pt2.y);
              ctx.stroke();
            }
          }
        }

        animId = requestAnimationFrame(drawBg);
      }

      const bgObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          drawBg();
        } else {
          cancelAnimationFrame(animId);
        }
      }, { threshold: 0.05 });
      bgObserver.observe(section);
    }

    // ── 2. Small Snow Particle Background in Review Text Stage ───
    if (snowCanvas && quoteStage) {
      const sCtx = snowCanvas.getContext('2d');
      let sW = (snowCanvas.width = quoteStage.offsetWidth + 60);
      let sH = (snowCanvas.height = quoteStage.offsetHeight + 40);
      let snowAnimId;

      window.addEventListener('resize', () => {
        if (quoteStage) {
          sW = snowCanvas.width = quoteStage.offsetWidth + 60;
          sH = snowCanvas.height = quoteStage.offsetHeight + 40;
        }
      });

      // Delicate floating snow/stardust micro-particles
      const FLAKE_COUNT = 40;
      const flakes = [];
      for (let f = 0; f < FLAKE_COUNT; f++) {
        flakes.push({
          x: Math.random() * sW,
          y: Math.random() * sH,
          r: Math.random() * 1.4 + 0.6,
          vy: Math.random() * 0.4 + 0.2,
          vx: (Math.random() - 0.5) * 0.25,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: Math.random() * 0.02 + 0.01,
          swayDist: Math.random() * 0.5 + 0.3,
          alpha: Math.random() * 0.45 + 0.15,
          color: Math.random() > 0.3 ? '255, 255, 255' : '205, 248, 3'
        });
      }

      function drawSnow() {
        sCtx.clearRect(0, 0, sW, sH);

        for (let i = 0; i < flakes.length; i++) {
          const fl = flakes[i];
          fl.sway += fl.swaySpeed;
          fl.y += fl.vy;
          fl.x += fl.vx + Math.sin(fl.sway) * fl.swayDist;

          // Wrap around edges
          if (fl.y > sH) {
            fl.y = -4;
            fl.x = Math.random() * sW;
          }
          if (fl.x < -4) fl.x = sW + 4;
          if (fl.x > sW + 4) fl.x = -4;

          sCtx.fillStyle = `rgba(${fl.color}, ${fl.alpha})`;
          sCtx.beginPath();
          sCtx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
          sCtx.fill();
        }

        snowAnimId = requestAnimationFrame(drawSnow);
      }

      const snowObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          drawSnow();
        } else {
          cancelAnimationFrame(snowAnimId);
        }
      }, { threshold: 0.05 });
      snowObserver.observe(section);
    }

    // ── 3. Build Clean Numbered Nodes in Scrubber (No Flags Below) ─
    if (flagStrip) {
      flagStrip.innerHTML = '';
      data.forEach((item, i) => {
        const node = document.createElement('button');
        node.className = `tm-flag-node${i === 0 ? ' active' : ''}`;
        node.type = 'button';
        node.setAttribute('aria-label', `Review ${i + 1} from ${item.country}`);
        node.innerHTML = `<span class="tm-flag-node-idx">${String(i + 1).padStart(2, '0')}</span>`;
        node.addEventListener('click', () => {
          if (currIdx !== i) {
            goToReview(i, i > currIdx ? 'next' : 'prev');
          }
        });
        flagStrip.appendChild(node);
      });
    }

    // ── 4. Kinetic Glyph Decrypt Animation ─────────────────────
    const GLYPHS = 'アイウエオカキクケコサシスセソ0123456789#%&_<>*~+';
    let decryptInterval = null;

    function decryptQuoteText(targetText) {
      if (decryptInterval) {
        clearInterval(decryptInterval);
        decryptInterval = null;
      }

      activeQuot.classList.add('tm-glitch-active');
      let iteration = 0;
      const targetLength = targetText.length;
      const step = Math.max(3, Math.ceil(targetLength / 14));

      decryptInterval = setInterval(() => {
        activeQuot.textContent = targetText
          .split('')
          .map((char, index) => {
            if (index < iteration) {
              return targetText[index];
            }
            if (char === ' ' || char === '\n') return char;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('');

        if (iteration >= targetLength) {
          clearInterval(decryptInterval);
          decryptInterval = null;
          activeQuot.textContent = targetText;
          activeQuot.classList.remove('tm-glitch-active');
          isTransitioning = false;
        }

        iteration += step;
      }, 20);
    }

    // ── 5. Transition to Specific Review & Choreographed Animations
    function goToReview(idx, dir = 'next') {
      if (isTransitioning) {
        if (decryptInterval) {
          clearInterval(decryptInterval);
          decryptInterval = null;
        }
        activeQuot.classList.remove('tm-glitch-active');
        isTransitioning = false;
      }
      isTransitioning = true;
      currIdx = (idx + total) % total;
      const review = data[currIdx];

      // Reset auto-play cycle on manual or programmatic change so user has full viewing time
      restartAutoPlay();

      // Choreographed GSAP micro-animations for all elements
      if (typeof gsap !== 'undefined') {
        const moveOffset = dir === 'next' ? 6 : -6;
        gsap.fromTo(monolith,
          { x: moveOffset, opacity: 0.92 },
          { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
        );

        // Round Country Flag badge spring pop
        if (flagWrap) {
          gsap.fromTo(flagWrap,
            { scale: 0.55, rotate: dir === 'next' ? -20 : 20, opacity: 0.5 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.5, ease: 'back.out(2.2)' }
          );
        }

        // Client Name & Country slide up + fade in
        if (activeUser) {
          gsap.fromTo(activeUser,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }
          );
        }
        if (activeCtry) {
          gsap.fromTo(activeCtry,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, delay: 0.05, ease: 'power2.out' }
          );
        }

        // Verified Badge micro-bounce & glow
        const verifiedPill = document.querySelector('.tm-verified-pill');
        if (verifiedPill) {
          gsap.fromTo(verifiedPill,
            { scale: 0.75, opacity: 0.4 },
            { scale: 1, opacity: 1, duration: 0.4, delay: 0.07, ease: 'back.out(2)' }
          );
        }

        // Star Rating Staggered Sparkle Wave
        const starEls = document.querySelectorAll('.tm-star');
        if (starEls.length) {
          gsap.fromTo(starEls,
            { scale: 0.3, rotate: -30, opacity: 0.2 },
            { scale: 1, rotate: 0, opacity: 1, stagger: 0.04, duration: 0.35, ease: 'back.out(2.5)' }
          );
        }

        // Rating score micro-fade
        const ratingScore = document.getElementById('tmRatingScore');
        if (ratingScore) {
          gsap.fromTo(ratingScore,
            { opacity: 0 },
            { opacity: 1, duration: 0.4, delay: 0.15 }
          );
        }

        // Counter number roll
        if (activeNum) {
          gsap.fromTo(activeNum,
            { y: 6, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }
          );
        }

        // ⚡ 100% Satisfaction Capsule Glow Pulse
        const contractTag = document.getElementById('tmContractTag');
        if (contractTag) {
          gsap.fromTo(contractTag,
            { scale: 0.94, opacity: 0.7 },
            { scale: 1, opacity: 1, duration: 0.45, delay: 0.1, ease: 'back.out(2)' }
          );
        }
      }

      // Update Card Header with Real Round Country Flag Image
      if (activeFlagImg) {
        activeFlagImg.src = `https://flagcdn.com/w80/${review.code.toLowerCase()}.png`;
        activeFlagImg.alt = `${review.country} Flag`;
      }
      if (activeUser) activeUser.textContent = review.client;
      if (activeCtry) activeCtry.textContent = review.country;
      if (activeNum)  activeNum.textContent  = String(currIdx + 1).padStart(2, '0');

      // Update Progress Fill
      if (progFill) {
        const pct = ((currIdx + 1) / total) * 100;
        progFill.style.width = `${pct}%`;
      }

      // Update Active Node in Radar Strip & Smooth Scroll
      if (flagStrip) {
        const nodes = flagStrip.querySelectorAll('.tm-flag-node');
        nodes.forEach((n, i) => {
          const isActive = i === currIdx;
          n.classList.toggle('active', isActive);
          if (isActive && stripWrap) {
            const nodeLeft = n.offsetLeft;
            const nodeWidth = n.offsetWidth;
            const wrapWidth = stripWrap.offsetWidth;
            stripWrap.scrollTo({
              left: nodeLeft - wrapWidth / 2 + nodeWidth / 2,
              behavior: 'smooth'
            });
          }
        });
      }

      // Run kinetic decrypt on quote
      decryptQuoteText(review.text);
    }

    // ── 6. Navigation Buttons ──────────────────────────────────
    if (btnPrev) btnPrev.addEventListener('click', () => goToReview(currIdx - 1, 'prev'));
    if (btnNext) btnNext.addEventListener('click', () => goToReview(currIdx + 1, 'next'));

    // ── 7. 3D Anti-Gravity Parallax Tilt & Cursor Spotlight ───
    if (monolith) {
      monolith.addEventListener('mousemove', (e) => {
        const rect = monolith.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Position spotlight
        if (spotlight) {
          spotlight.style.left = `${x}px`;
          spotlight.style.top  = `${y}px`;
        }

        // 3D Tilt calculation
        if (typeof gsap !== 'undefined') {
          const normX = (x / rect.width) * 2 - 1;   // -1 to 1
          const normY = (y / rect.height) * 2 - 1;  // -1 to 1
          gsap.to(monolith, {
            rotateY:  normX * 4,
            rotateX: -normY * 4,
            duration: 0.3,
            ease:     'power1.out',
            transformPerspective: 1000
          });
        }
      });

      monolith.addEventListener('mouseleave', () => {
        if (typeof gsap !== 'undefined') {
          gsap.to(monolith, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.6,
            ease:     'power2.out'
          });
        }
      });
    }

    // Dynamic Gravity Beam tracking section mouse
    section.addEventListener('mousemove', (e) => {
      if (gravLine) {
        const rect = section.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        gravLine.style.left = `${xPct}%`;
        gravLine.style.opacity = '0.8';
      }
    });

    section.addEventListener('mouseleave', () => {
      if (gravLine) {
        gravLine.style.left = '50%';
        gravLine.style.opacity = '0.5';
      }
    });

    // ── 8. Touch Drag & Swipe on Monolith ───────────────────────
    let touchStartX = 0;
    let touchStartY = 0;
    let isSwiping   = false;

    monolith.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isSwiping = true;
      stopAutoPlay();
    }, { passive: true });

    monolith.addEventListener('touchend', (e) => {
      if (!isSwiping) return;
      isSwiping = false;
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;

      if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) goToReview(currIdx + 1, 'next');
        else            goToReview(currIdx - 1, 'prev');
      }
      restartAutoPlay();
    }, { passive: true });

    // ── 9. Drag-to-Scroll on Radar Flag Strip ───────────────────
    if (stripWrap) {
      let isDown = false;
      let startX;
      let scrollLeft;

      stripWrap.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - stripWrap.offsetLeft;
        scrollLeft = stripWrap.scrollLeft;
        stopAutoPlay();
      });

      stripWrap.addEventListener('mouseleave', () => {
        isDown = false;
        startAutoPlay();
      });

      stripWrap.addEventListener('mouseup', () => {
        isDown = false;
        restartAutoPlay();
      });

      stripWrap.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - stripWrap.offsetLeft;
        const walk = (x - startX) * 1.5;
        stripWrap.scrollLeft = scrollLeft - walk;
      });
    }

    // ── 10. Keyboard Arrow Navigation ──────────────────────────
    window.addEventListener('keydown', (e) => {
      const rect = section.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (inView) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          goToReview(currIdx + 1, 'next');
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          goToReview(currIdx - 1, 'prev');
        }
      }
    });

    // ── 11. Auto-Cycle (7.5s Interval, pauses on card/control hover) ──
    const AUTO_INTERVAL = 7500;
    let isHoverPaused = false;
    let isSectionInView = true;

    function startAutoPlay() {
      stopAutoPlay();
      if (isHoverPaused || !isSectionInView) return;
      autoTimer = setInterval(() => {
        goToReview(currIdx + 1, 'next');
      }, AUTO_INTERVAL);
    }

    function stopAutoPlay() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function restartAutoPlay() {
      stopAutoPlay();
      if (!isHoverPaused && isSectionInView) {
        startAutoPlay();
      }
    }

    // Pause only when hovering directly over the review card or interactive controls
    monolith.addEventListener('mouseenter', () => {
      isHoverPaused = true;
      stopAutoPlay();
    });
    monolith.addEventListener('mouseleave', () => {
      isHoverPaused = false;
      startAutoPlay();
    });

    if (stripWrap) {
      stripWrap.addEventListener('mouseenter', () => {
        isHoverPaused = true;
        stopAutoPlay();
      });
      stripWrap.addEventListener('mouseleave', () => {
        isHoverPaused = false;
        startAutoPlay();
      });
    }

    if (btnPrev) {
      btnPrev.addEventListener('mouseenter', () => { isHoverPaused = true; stopAutoPlay(); });
      btnPrev.addEventListener('mouseleave', () => { isHoverPaused = false; startAutoPlay(); });
    }
    if (btnNext) {
      btnNext.addEventListener('mouseenter', () => { isHoverPaused = true; stopAutoPlay(); });
      btnNext.addEventListener('mouseleave', () => { isHoverPaused = false; startAutoPlay(); });
    }

    // Pause when section is scrolled out of view to save resources
    const viewObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isSectionInView = entry.isIntersecting;
        if (isSectionInView) {
          if (!isHoverPaused) startAutoPlay();
        } else {
          stopAutoPlay();
        }
      });
    }, { threshold: 0.1 });
    viewObserver.observe(section);

    // ── 12. Initial Paint ──────────────────────────────────────
    const first = data[0];
    if (activeFlagImg) {
      activeFlagImg.src = `https://flagcdn.com/w80/${first.code.toLowerCase()}.png`;
      activeFlagImg.alt = `${first.country} Flag`;
    }
    if (activeUser) activeUser.textContent = first.client;
    if (activeCtry) activeCtry.textContent = first.country;
    if (activeQuot) activeQuot.textContent = first.text;
    if (activeNum)  activeNum.textContent  = '01';
    if (progFill)   progFill.style.width   = `${(1 / total) * 100}%`;

    startAutoPlay();
  }


  // ════════════════════════════════════════════════════════════
  // 14. MAGNETIC DATA CORE PHYSICS ECOSYSTEM (#tools-stack)
  // ════════════════════════════════════════════════════════════
  function initToolsStack() {
    const section = document.getElementById('tools-stack');
    if (!section) return;

    const stage = document.getElementById('mdcStage');
    const laserCanvas = document.getElementById('mdcLaserCanvas');
    const coreRing = document.getElementById('mdcCoreRing');
    const coreCenter = document.getElementById('mdcCoreCenter');
    const aura = document.getElementById('mdcAura');
    const header = document.getElementById('mdcHeader');
    const orbitNav = document.getElementById('mdcOrbitNav');
    const catButtons = Array.from(section.querySelectorAll('.mdc-cat-btn'));
    const nodes = Array.from(section.querySelectorAll('.mdc-node'));
    const tooltip = document.getElementById('mdcHudTooltip');
    const ttCat = document.getElementById('mdcTtCat');
    const ttName = document.getElementById('mdcTtName');
    const ttSub = document.getElementById('mdcTtSub');
    const coreLabel = document.getElementById('mdcCoreLabel');

    if (!stage || nodes.length === 0) return;

    // Laser Canvas Context
    const ctx = laserCanvas ? laserCanvas.getContext('2d') : null;

    // State Variables
    let currentFilter = 'all';
    let hoveredNode = null;
    let mousePos = { x: -9999, y: -9999, active: false };
    let laserSparks = [];
    let stageWidth = 0;
    let stageHeight = 0;
    let centerX = 0;
    let centerY = 0;
    let animFrameId = null;

    // ── 1. Calculate Dimensions & Stage Geometry ────────────────────
    function updateMetrics() {
      const rect = stage.getBoundingClientRect();
      stageWidth = Math.floor(rect.width) || window.innerWidth;
      stageHeight = Math.floor(rect.height) || 680;
      centerX = stageWidth * 0.5;
      centerY = stageHeight * 0.5;

      if (laserCanvas && ctx) {
        const secRect = section.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        laserCanvas.width = secRect.width * dpr;
        laserCanvas.height = secRect.height * dpr;
        laserCanvas.style.width = secRect.width + 'px';
        laserCanvas.style.height = secRect.height + 'px';
        ctx.scale(dpr, dpr);
      }

      layoutOrbitButtons();
      layoutRestingNodes();
    }

    // ── 2. Position the 7 Category Buttons around Central Orbit Ring ──
    function layoutOrbitButtons() {
      if (!catButtons.length) return;
      const isMobile = stageWidth < 640;
      const ringRadius = isMobile ? 120 : (stageWidth < 900 ? 140 : 160);

      catButtons.forEach((btn, i) => {
        // Space 7 buttons evenly in a circle starting from top-center
        const angle = (Math.PI * 2 / catButtons.length) * i - Math.PI * 0.5;
        const bx = 160 + ringRadius * Math.cos(angle);
        const by = 160 + ringRadius * Math.sin(angle);
        btn.style.left = bx + 'px';
        btn.style.top = by + 'px';
      });
    }

    // ── 3. Distribute the 29 Tool Nodes into Organic Anti-Gravity Field
    function layoutRestingNodes() {
      const isMobile = stageWidth < 768;
      const innerExclusionRadius = isMobile ? 145 : 190;
      const nodeCount = nodes.length;

      // Assign balanced orbital shells & angles for natural organic scatter
      nodes.forEach((node, i) => {
        // Golden ratio spiral distribution to avoid any clusters or edge pinching
        const phi = (1 + Math.sqrt(5)) / 2;
        const theta = 2 * Math.PI * i / phi;
        
        // Dynamic radial distance from inner ring to outer stage boundary
        const maxRadiusX = (stageWidth * 0.5) - (isMobile ? 36 : 56);
        const maxRadiusY = (stageHeight * 0.5) - (isMobile ? 36 : 56);
        const radiusFactor = 0.2 + (0.8 * (i / nodeCount));
        
        const rx = innerExclusionRadius + (maxRadiusX - innerExclusionRadius) * radiusFactor;
        const ry = (innerExclusionRadius * 0.85) + (maxRadiusY - (innerExclusionRadius * 0.85)) * radiusFactor;

        // Position relative to stage center
        const posX = centerX + Math.cos(theta) * rx;
        const posY = centerY + Math.sin(theta) * ry;

        // Clamp safely within stage bounds
        const pad = isMobile ? 24 : 36;
        const clampedX = Math.max(pad, Math.min(stageWidth - pad, posX));
        const clampedY = Math.max(pad, Math.min(stageHeight - pad, posY));

        node._baseX = clampedX;
        node._baseY = clampedY;
        node._currX = clampedX;
        node._currY = clampedY;

        // Organic floating drift physics properties per node
        node._driftSpeedX = 0.0008 + (i % 7) * 0.0002;
        node._driftSpeedY = 0.0007 + (i % 5) * 0.0002;
        node._driftRadiusX = isMobile ? 6 + (i % 4) * 2 : 12 + (i % 6) * 3;
        node._driftRadiusY = isMobile ? 5 + (i % 3) * 2 : 10 + (i % 5) * 2.5;
        node._driftPhaseX = i * 1.35;
        node._driftPhaseY = i * 2.15;

        // Apply initial placement
        if (currentFilter === 'all') {
          gsap.set(node, { x: clampedX, y: clampedY });
        }
      });
    }

    // ── 4. Continuous Anti-Gravity Drift & Physics Animation Loop ──
    let lastTime = performance.now();
    function physicsLoop(timestamp) {
      const time = timestamp || performance.now();

      // Laser Canvas Clear
      if (laserCanvas && ctx) {
        ctx.clearRect(0, 0, laserCanvas.width, laserCanvas.height);
      }

      // Continuous resting drift when filter is 'ALL'
      if (currentFilter === 'all') {
        nodes.forEach((node) => {
          if (node === hoveredNode) return; // Freeze hovered node
          const ox = Math.sin(time * node._driftSpeedX + node._driftPhaseX) * node._driftRadiusX;
          const oy = Math.cos(time * node._driftSpeedY + node._driftPhaseY) * node._driftRadiusY;
          node._currX = node._baseX + ox;
          node._currY = node._baseY + oy;
          gsap.set(node, { x: node._currX, y: node._currY });
        });
      } else {
        // Subtle orbital breathing in filtered state
        nodes.forEach((node) => {
          if (node._isMatching && node !== hoveredNode) {
            const wobbleX = Math.sin(time * 0.002 + node._driftPhaseX) * 3;
            const wobbleY = Math.cos(time * 0.002 + node._driftPhaseY) * 3;
            gsap.set(node, { x: node._targetX + wobbleX, y: node._targetY + wobbleY });
          }
        });
      }

      // Draw Laser Beam if a node is hovered
      if (hoveredNode && laserCanvas && ctx) {
        drawLaserBeam(time);
      }

      animFrameId = requestAnimationFrame(physicsLoop);
    }

    // ── 5. Interactive Laser Beam & Sparks Rendering ─────────────────
    function drawLaserBeam(time) {
      const nodeRect = hoveredNode.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const secRect = section.getBoundingClientRect();

      // Node center in section coordinates
      const nX = (nodeRect.left + nodeRect.width * 0.5) - secRect.left;
      const nY = (nodeRect.top + nodeRect.height * 0.5) - secRect.top;

      // Target point: mouse position if inside stage, otherwise central core
      let targetX, targetY;
      if (mousePos.active) {
        targetX = mousePos.x;
        targetY = mousePos.y;
      } else {
        targetX = (stageRect.left + stageRect.width * 0.5) - secRect.left;
        targetY = (stageRect.top + stageRect.height * 0.5) - secRect.top;
      }

      const dx = targetX - nX;
      const dy = targetY - nY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 8) {
        // Draw Main Glowing Laser Line
        ctx.save();
        ctx.strokeStyle = 'rgba(205, 248, 3, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#CDF803';
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.moveTo(nX, nY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        // Inner white-hot laser core
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 0.75;
        ctx.shadowBlur = 4;
        ctx.stroke();

        ctx.restore();

        // Spawn traveling laser spark particles along the beam
        if (Math.random() < 0.4) {
          laserSparks.push({
            progress: 0,
            speed: 0.025 + Math.random() * 0.03,
            size: 1.5 + Math.random() * 2,
            alpha: 1
          });
        }

        // Update & Render Laser Sparks
        for (let i = laserSparks.length - 1; i >= 0; i--) {
          const s = laserSparks[i];
          s.progress += s.speed;
          s.alpha = Math.max(0, 1 - s.progress);

          if (s.progress >= 1) {
            laserSparks.splice(i, 1);
            continue;
          }

          const spX = nX + dx * s.progress;
          const spY = nY + dy * s.progress;

          ctx.save();
          ctx.fillStyle = `rgba(205, 248, 3, ${s.alpha.toFixed(2)})`;
          ctx.shadowColor = '#CDF803';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(spX, spY, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // ── 6. Magnetic Physics Filtering Engine (The "Wow" Factor) ───────
    function applyFilter(filter) {
      currentFilter = filter;

      // Update button states
      catButtons.forEach((btn) => {
        const isAct = btn.getAttribute('data-filter') === filter;
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });

      // Update Core HUD Label
      if (coreLabel) {
        coreLabel.textContent = filter === 'all' ? 'CORE ACTIVE' : filter.toUpperCase();
      }

      // Filter: ALL → Return to Organic Anti-Gravity Floating Field
      if (filter === 'all') {
        if (aura) aura.classList.remove('active-filter');

        nodes.forEach((node, i) => {
          node._isMatching = false;
          gsap.killTweensOf(node);
          gsap.to(node, {
            x: node._baseX,
            y: node._baseY,
            scale: 1,
            filter: 'blur(0px)',
            opacity: 1,
            zIndex: 10,
            duration: 1.1,
            delay: (i % 8) * 0.02,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        });
        return;
      }

      // Filter: Category Selected → Magnetic Pull & Repulsion
      if (aura) aura.classList.add('active-filter');

      const matching = [];
      const nonMatching = [];

      nodes.forEach((node) => {
        if (node.getAttribute('data-cat') === filter) {
          matching.push(node);
          node._isMatching = true;
        } else {
          nonMatching.push(node);
          node._isMatching = false;
        }
      });

      // EVENT 1: Magnetic Attraction (Violently pulled into geometric orbit)
      const M = matching.length;
      const isMobile = stageWidth < 640;
      
      // Calculate dynamic radius based on matching count
      let orbitRadius;
      if (M <= 3) {
        orbitRadius = isMobile ? 85 : 120;
      } else if (M <= 6) {
        orbitRadius = isMobile ? 105 : 145;
      } else {
        // For larger clusters (e.g. Email 10 items, Chat 9 items)
        orbitRadius = isMobile ? 125 : 175;
      }

      matching.forEach((node, k) => {
        // Multi-ring stagger for 8+ items to prevent any visual collision
        let r = orbitRadius;
        let angle;
        if (M > 6) {
          const isOuterRing = k % 2 === 1;
          r = isOuterRing ? orbitRadius + (isMobile ? 24 : 36) : orbitRadius - (isMobile ? 16 : 22);
          angle = (Math.PI * 2 / M) * k - Math.PI * 0.5;
        } else {
          angle = (Math.PI * 2 / M) * k - Math.PI * 0.5;
        }

        const targetX = centerX + Math.cos(angle) * r;
        const targetY = centerY + Math.sin(angle) * r;
        node._targetX = targetX;
        node._targetY = targetY;

        gsap.killTweensOf(node);
        gsap.to(node, {
          x: targetX,
          y: targetY,
          scale: isMobile ? 1.08 : 1.2,
          filter: 'blur(0px)',
          opacity: 1,
          zIndex: 35,
          duration: 1.25,
          delay: k * 0.03,
          ease: 'elastic.out(1, 0.72)',
          overwrite: 'auto'
        });
      });

      // EVENT 2: Violent Repulsion & Cinematic Blur (Depth of Field)
      const repelDist = Math.min(stageWidth, stageHeight) * (isMobile ? 0.46 : 0.48);

      nonMatching.forEach((node, k) => {
        // Vector away from center
        const dx = node._baseX - centerX;
        const dy = node._baseY - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const normX = dx / dist;
        const normY = dy / dist;

        // Push toward outer boundary perimeter with organic angle jitter
        const jitter = (Math.sin(k * 1.7) * 40);
        const repelX = centerX + normX * repelDist + jitter;
        const repelY = centerY + normY * repelDist + jitter;

        gsap.killTweensOf(node);
        gsap.to(node, {
          x: Math.max(20, Math.min(stageWidth - 20, repelX)),
          y: Math.max(20, Math.min(stageHeight - 20, repelY)),
          scale: 0.42,
          filter: 'blur(10px)',
          opacity: 0.16,
          zIndex: 2,
          duration: 0.95,
          delay: (k % 5) * 0.02,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      });
    }

    // ── 7. Category Trigger Listeners ─────────────────────────────────
    catButtons.forEach((btn) => {
      const filter = btn.getAttribute('data-filter');

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        applyFilter(filter);
      });

      btn.addEventListener('mouseenter', () => {
        if (currentFilter !== filter) {
          gsap.to(btn, { scale: 1.08, duration: 0.25, ease: 'power2.out' });
        }
      });

      btn.addEventListener('mouseleave', () => {
        if (currentFilter !== filter) {
          gsap.to(btn, { scale: 1, duration: 0.25, ease: 'power2.out' });
        }
      });
    });

    // ── 8. Node Hover Micro-Interactions & Cyber HUD Tooltip ──────────
    nodes.forEach((node) => {
      const showNodeTooltip = () => {
        hoveredNode = node;
        laserSparks = [];

        // Scale up node with vivid highlight
        gsap.to(node, {
          scale: (currentFilter === 'all' ? 1.35 : 1.45),
          zIndex: 60,
          duration: 0.35,
          ease: 'back.out(2)',
          overwrite: 'auto'
        });

        // Update Tooltip Content
        if (tooltip && ttCat && ttName && ttSub) {
          ttCat.textContent = (node.getAttribute('data-cat') || 'TOOL').toUpperCase();
          ttName.textContent = node.getAttribute('data-name') || '';
          ttSub.textContent = node.getAttribute('data-sub') || '';

          // Position Tooltip dynamically above node
          const curX = gsap.getProperty(node, 'x') || node._baseX;
          const curY = gsap.getProperty(node, 'y') || node._baseY;
          tooltip.style.left = curX + 'px';
          tooltip.style.top = curY + 'px';
          tooltip.classList.add('visible');
        }
      };

      const hideNodeTooltip = () => {
        if (hoveredNode === node) {
          hoveredNode = null;
        }

        // Restore scale
        const targetScale = node._isMatching ? 1.2 : (currentFilter === 'all' ? 1 : 0.42);
        const targetZ = node._isMatching ? 35 : (currentFilter === 'all' ? 10 : 2);

        gsap.to(node, {
          scale: targetScale,
          zIndex: targetZ,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto'
        });

        if (tooltip) {
          tooltip.classList.remove('visible');
        }
      };

      node.addEventListener('mouseenter', showNodeTooltip);
      node.addEventListener('mouseleave', hideNodeTooltip);
      node.addEventListener('focus', showNodeTooltip);
      node.addEventListener('blur', hideNodeTooltip);

      // Mobile Touch Tap support
      node.addEventListener('touchstart', (e) => {
        showNodeTooltip();
      }, { passive: true });
    });

    // ── 9. Global Mouse Tracking for Laser Vector ────────────────────
    section.addEventListener('mousemove', (e) => {
      const secRect = section.getBoundingClientRect();
      mousePos.x = e.clientX - secRect.left;
      mousePos.y = e.clientY - secRect.top;
      mousePos.active = true;
    });

    section.addEventListener('mouseleave', () => {
      mousePos.active = false;
      mousePos.x = -9999;
      mousePos.y = -9999;
      if (tooltip) tooltip.classList.remove('visible');
      hoveredNode = null;
    });

    // ── 10. Header & Core Entrance ScrollTrigger ─────────────────────
    if (header) {
      gsap.fromTo(header.children,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            toggleActions: 'play none none none'
          }
        }
      );
    }

    if (coreRing) {
      gsap.fromTo(coreRing,
        { opacity: 0, scale: 0.7 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.2,
          ease: 'elastic.out(1, 0.75)',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none none'
          }
        }
      );
    }

    // Nodes initial cinematic scatter explosion from center
    gsap.fromTo(nodes,
      { opacity: 0, scale: 0.2 },
      {
        opacity: 1,
        scale: 1,
        duration: 1.1,
        stagger: {
          each: 0.02,
          from: 'center'
        },
        ease: 'back.out(1.6)',
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          toggleActions: 'play none none none'
        }
      }
    );

    // ── 11. Resize Handling ──────────────────────────────────────────
    window.addEventListener('resize', () => {
      updateMetrics();
      if (currentFilter !== 'all') {
        applyFilter(currentFilter);
      }
    });

    // Boot
    updateMetrics();
    physicsLoop(0);
  }

  // ════════════════════════════════════════════════════════════
  // 15. CREATIVE NETWORK & CONNECTED HUBS (#creative-network)
  // ════════════════════════════════════════════════════════════
  function initCreativeNetwork() {
    const section = document.getElementById('creative-network');
    if (!section) return;

    const cards = section.querySelectorAll('.cn-card');
    const header = section.querySelector('.cn-header');
    const beacon = document.getElementById('cnBeacon');

    // ── A. Interactive Cursor Light Sweep ───────────────────
    if (!isTouchDevice) {
      section.addEventListener('mousemove', (e) => {
        const rect = section.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        section.style.setProperty('--cn-x', `${x}px`);
        section.style.setProperty('--cn-y', `${y}px`);
      });
    }

    // ── B. Beacon & Header Entrance ──────────────────────────
    if (beacon) {
      gsap.fromTo(beacon,
        { scale: 0.5, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: beacon,
            start: 'top 88%',
          },
        }
      );

      if (!isTouchDevice) {
        beacon.addEventListener('mousemove', (e) => {
          const rect = beacon.getBoundingClientRect();
          const x = e.clientX - (rect.left + rect.width / 2);
          const y = e.clientY - (rect.top + rect.height / 2);

          gsap.to(beacon, {
            x: x * 0.35,
            y: y * 0.35,
            duration: 0.25,
            ease: 'power1.out',
          });
        });

        beacon.addEventListener('mouseleave', () => {
          gsap.to(beacon, {
            x: 0,
            y: 0,
            duration: 0.6,
            ease: 'elastic.out(1, 0.4)',
          });
        });

        if (DOM.cursor && DOM.cursor.dot && DOM.cursor.ring) {
          beacon.addEventListener('mouseenter', () => {
            DOM.cursor.dot.classList.add('hovering');
            DOM.cursor.ring.classList.add('hovering');
          });
          beacon.addEventListener('mouseleave', () => {
            DOM.cursor.dot.classList.remove('hovering');
            DOM.cursor.ring.classList.remove('hovering');
          });
        }
      }
    }

    if (header) {
      gsap.fromTo(header.children,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: header,
            start: 'top 85%',
          },
        }
      );
    }

    // ── C. 3D Parallax Tilt, Node Float & Dynamic Card Glow ─
    cards.forEach((card) => {
      const glow = card.querySelector('.cn-card-glow');

      if (!isTouchDevice) {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;

          // Max 7.5deg rotation
          const rotateX = ((y - centerY) / centerY) * -7.5;
          const rotateY = ((x - centerX) / centerX) * 7.5;

          gsap.to(card, {
            rotateX: rotateX,
            rotateY: rotateY,
            transformPerspective: 1000,
            duration: 0.25,
            ease: 'power1.out',
            overwrite: 'auto',
          });

          if (glow) {
            glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(205, 248, 3, 0.24), transparent 65%)`;
          }
        });

        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.5,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        });
      }

      // Cursor hover triggers
      if (DOM.cursor && DOM.cursor.dot && DOM.cursor.ring) {
        card.addEventListener('mouseenter', () => {
          DOM.cursor.dot.classList.add('hovering');
          DOM.cursor.ring.classList.add('hovering');
        });
        card.addEventListener('mouseleave', () => {
          DOM.cursor.dot.classList.remove('hovering');
          DOM.cursor.ring.classList.remove('hovering');
        });
      }
    });

    // ── D. Staggered Matrix Entrance ────────────────────────
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        {
          opacity: 0,
          y: 35,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }
  }


  // ════════════════════════════════════════════════════════════
  // ════════════════════════════════════════════════════════════
  // ════════════════════════════════════════════════════════════
  // 15B. QUANTUM MICRO-DOCK — MAGNETIC WAVE PHYSICS (#freelance-network)
  // ════════════════════════════════════════════════════════════
  function initFreelanceNetwork() {
    const section        = document.getElementById('freelance-network');
    const dockContainer  = document.getElementById('fnDockContainer');
    const dock           = document.getElementById('fnDock');
    const aura           = document.getElementById('fnAmbientAura');
    const uplinkStatus   = document.getElementById('fnUplinkDynamic');
    const titleAccent    = document.querySelector('.fn-title-accent');
    const nodeEls        = Array.from(document.querySelectorAll('.fn-node'));

    if (!section || !dock || nodeEls.length === 0) return;

    let isDesktop   = window.innerWidth >= 1024;
    let hoveredNode  = null;

    // Platform uplink status descriptions
    const platformTelemetry = {
      FIVERR: 'UPLINK ACTIVE: FIVERR PORTAL // 5.0 ★ // PRO WORDPRESS & AUTOMATION',
      UPWORK: 'UPLINK ACTIVE: UPWORK PORTAL // 100% JOB SUCCESS RATE // TOP RATED',
      PPH:    'UPLINK ACTIVE: PEOPLEPERHOUR // CERTIFIED SPECIALIST // DIRECT HIRE',
      LEGIIT: 'UPLINK ACTIVE: LEGIIT PORTAL // 5.0 ★ VERIFIED REVIEWS // FAST ESCROW',
      GURU:   'UPLINK ACTIVE: GURU PORTAL // VERIFIED ARCHITECT & TECH CONSULTANT',
      KWORK:  'UPLINK ACTIVE: KWORK PORTAL // PRO WORDPRESS & DIGITAL AUTOMATION'
    };

    const defaultUplinkText = 'READY: HOVER A PORTAL NODE TO INITIALIZE STREAM';

    // ── Text Decrypt Scramble Animation Function ──────────────
    function runTextScramble(element, targetText, duration = 650) {
      if (!element) return;
      const chars = '!<>-_\\/[]{}—=+*^?#0123456789ABCDEF';
      const start = performance.now();
      const orig = targetText || element.dataset.scramble || element.textContent;

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        let result = '';
        for (let i = 0; i < orig.length; i++) {
          if (orig[i] === ' ' || orig[i] === '/' || orig[i] === ':') {
            result += orig[i];
          } else if (progress >= (i + 1) / orig.length) {
            result += orig[i];
          } else {
            result += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        element.textContent = result;
        if (progress < 1) {
          requestAnimationFrame(update);
        }
      }
      requestAnimationFrame(update);
    }

    // Title accent hover decrypt animation
    if (titleAccent) {
      titleAccent.addEventListener('mouseenter', () => {
        runTextScramble(titleAccent, 'DEPLOYMENT PORTALS', 500);
      });
    }

    // ── Scroll Entrance Reveal ────────────────────────────────
    if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
      const headerElements = [
        '.fn-eyebrow-wrap',
        '.fn-title',
        '.fn-sub',
        '.fn-telemetry-chips',
        '.fn-uplink-status-wrap',
        '#fnDockContainer'
      ];

      gsap.from(headerElements, {
        scrollTrigger: {
          trigger: '#freelance-network',
          start: 'top 80%',
          toggleActions: 'play none none none',
          once: true
        },
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        onComplete: () => {
          if (titleAccent) runTextScramble(titleAccent, 'DEPLOYMENT PORTALS', 700);
        }
      });
    }

    // ── Reset state on breakpoint switch ─────────────────────
    function syncResponsiveState() {
      const currentIsDesktop = window.innerWidth >= 1024;
      if (currentIsDesktop !== isDesktop) {
        isDesktop = currentIsDesktop;
        hoveredNode = null;
        gsap.killTweensOf([dock, dockContainer, nodeEls]);
        dock.classList.remove('fn-expanded');
        gsap.set(dockContainer, { clearProps: 'all' });
        gsap.set(dock, { clearProps: 'all' });
        nodeEls.forEach(node => {
          node.classList.remove('fn-hovered');
          gsap.set(node, { clearProps: 'all' });
          const icon    = node.querySelector('.fn-icon');
          const bg      = node.querySelector('.fn-node-bg');
          const tooltip = node.querySelector('.fn-tooltip');
          if (icon)    gsap.set(icon,    { clearProps: 'all' });
          if (bg)      gsap.set(bg,      { clearProps: 'all' });
          if (tooltip) gsap.set(tooltip, { clearProps: 'all' });
        });
        if (aura) {
          aura.style.background = 'radial-gradient(ellipse at center, rgba(205, 248, 3, 0.08) 0%, rgba(29, 191, 115, 0.04) 40%, transparent 72%)';
          aura.style.opacity = '0.7';
        }
        if (uplinkStatus) {
          uplinkStatus.textContent = defaultUplinkText;
          uplinkStatus.style.color = '#CDF803';
        }
      }
    }

    // ══════════════════════════════════════════════════════════
    // DESKTOP INTERACTIONS
    // ══════════════════════════════════════════════════════════

    // ── 3D Container Tilt + Magnetic Wave ────────────────────
    dockContainer.addEventListener('mousemove', (e) => {
      if (!isDesktop) return;
      const rect = dock.getBoundingClientRect();
      const cx   = rect.left + rect.width / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2); // -1 to +1
      const dy   = (e.clientY - cy) / (rect.height / 2); // -1 to +1

      // 3D tilt: max ±8deg X, ±5deg Y
      gsap.to(dock, {
        rotationY:  dx * 8,
        rotationX: -dy * 5,
        duration:   0.4,
        ease:       'power2.out',
        overwrite:  'auto'
      });

      // Magnetic wave: update CSS custom properties for radial gradient
      const pctX = ((e.clientX - rect.left) / rect.width)  * 100;
      const pctY = ((e.clientY - rect.top)  / rect.height) * 100;
      dock.style.setProperty('--mx', `${pctX}%`);
      dock.style.setProperty('--my', `${pctY}%`);
    });

    // ── Dock Enter: expand ───────────────────────────────────
    dock.addEventListener('mouseenter', () => {
      if (!isDesktop) return;
      dock.classList.add('fn-expanded');

      gsap.to(dock, {
        width:    720,
        duration: 0.6,
        ease:     'elastic.out(1, 0.6)',
        overwrite:'auto'
      });
    });

    // ── Dock Leave: contract + reset tilt ────────────────────
    dock.addEventListener('mouseleave', () => {
      if (!isDesktop) return;
      dock.classList.remove('fn-expanded');
      hoveredNode = null;

      // Reset tilt
      gsap.to(dock, {
        rotationX: 0,
        rotationY: 0,
        width:     480,
        duration:  0.55,
        ease:      'elastic.out(1, 0.7)',
        overwrite: 'auto'
      });

      // Reset magnetic gradient origin
      dock.style.setProperty('--mx', '50%');
      dock.style.setProperty('--my', '50%');

      // Reset ambient aura and uplink status
      if (aura) {
        aura.style.background = 'radial-gradient(ellipse at center, rgba(205, 248, 3, 0.08) 0%, rgba(29, 191, 115, 0.04) 40%, transparent 72%)';
        aura.style.opacity = '0.7';
      }

      if (uplinkStatus) {
        runTextScramble(uplinkStatus, defaultUplinkText, 400);
        uplinkStatus.style.color = '#CDF803';
      }

      // Reset all nodes
      nodeEls.forEach(node => {
        node.classList.remove('fn-hovered');
        const icon    = node.querySelector('.fn-icon');
        const bg      = node.querySelector('.fn-node-bg');
        const tooltip = node.querySelector('.fn-tooltip');
        const reticle = node.querySelector('.fn-node-reticle');
        const idx     = node.querySelector('.fn-node-idx');

        gsap.to(node, { width: 52, height: 52, scale: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
        if (icon)    gsap.to(icon,    { opacity: 0.95, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))', scale: 1, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
        if (bg)      gsap.to(bg,      { opacity: 0, boxShadow: 'none', duration: 0.35, overwrite: 'auto' });
        if (tooltip) gsap.to(tooltip, { opacity: 0, y: 12, scale: 0.88, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
        if (reticle) gsap.to(reticle, { scale: 1, duration: 0.4, overwrite: 'auto' });
        if (idx)     gsap.to(idx,     { color: 'rgba(255, 255, 255, 0.35)', duration: 0.3, overwrite: 'auto' });
      });
    });

    // ── Node interactions ─────────────────────────────────────
    nodeEls.forEach(node => {
      const color     = node.dataset.color || '#CDF803';
      const rgb       = node.dataset.rgb   || '205, 248, 3';
      const platform  = node.dataset.platform || '';
      const url       = node.getAttribute('href');
      const icon      = node.querySelector('.fn-icon');
      const bg        = node.querySelector('.fn-node-bg');
      const tooltip   = node.querySelector('.fn-tooltip');
      const reticle   = node.querySelector('.fn-node-reticle');
      const idx       = node.querySelector('.fn-node-idx');

      // ── DESKTOP: NODE HOVER IN ────────────────────────────
      node.addEventListener('mouseenter', () => {
        if (!isDesktop) return;
        hoveredNode = node;
        node.classList.add('fn-hovered');

        // Dynamic reactive ambient aura color
        if (aura) {
          aura.style.background = `radial-gradient(ellipse at center, rgba(${rgb}, 0.28) 0%, rgba(${rgb}, 0.08) 45%, transparent 72%)`;
          aura.style.opacity = '1';
        }

        // Live uplink telemetry stream update
        if (uplinkStatus && platformTelemetry[platform]) {
          runTextScramble(uplinkStatus, platformTelemetry[platform], 400);
          uplinkStatus.style.color = color;
        }

        // Inflate hovered node with elastic bounce
        gsap.to(node, { width: 78, height: 78, duration: 0.45, ease: 'back.out(2)', zIndex: 20, overwrite: 'auto' });

        if (icon) {
          gsap.to(icon, {
            opacity: 1,
            filter: `drop-shadow(0 4px 18px ${color}) drop-shadow(0 0 10px rgba(${rgb}, 0.9))`,
            scale:   1.25,
            duration: 0.35,
            ease:    'back.out(1.8)',
            overwrite: 'auto'
          });
        }

        if (bg) {
          gsap.to(bg, {
            opacity:         1,
            backgroundColor: `rgba(${rgb}, 0.16)`,
            borderColor:     color,
            boxShadow:       `0 0 30px ${color}, 0 0 60px rgba(${rgb}, 0.45), inset 0 0 15px rgba(${rgb}, 0.35)`,
            duration: 0.35,
            ease:     'power2.out',
            overwrite: 'auto'
          });
        }

        if (reticle) {
          gsap.to(reticle, { scale: 1.12, duration: 0.35, ease: 'back.out(1.6)', overwrite: 'auto' });
        }

        if (idx) {
          gsap.to(idx, { color: color, duration: 0.3, overwrite: 'auto' });
        }

        if (tooltip) {
          gsap.to(tooltip, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.7)', overwrite: 'auto' });
        }

        // Sibling nodes dim
        nodeEls.forEach(other => {
          if (other !== node) {
            other.classList.remove('fn-hovered');
            gsap.to(other, { width: 50, height: 50, duration: 0.4, ease: 'power2.out', zIndex: 1, overwrite: 'auto' });
            const oIcon    = other.querySelector('.fn-icon');
            const oBg      = other.querySelector('.fn-node-bg');
            const oTooltip = other.querySelector('.fn-tooltip');
            const oReticle = other.querySelector('.fn-node-reticle');
            const oIdx     = other.querySelector('.fn-node-idx');

            if (oIcon)    gsap.to(oIcon,    { opacity: 0.6, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))', scale: 0.92, duration: 0.3, overwrite: 'auto' });
            if (oBg)      gsap.to(oBg,      { opacity: 0,  boxShadow: 'none', duration: 0.25, overwrite: 'auto' });
            if (oTooltip) gsap.to(oTooltip, { opacity: 0,  y: 12, scale: 0.88, duration: 0.2, overwrite: 'auto' });
            if (oReticle) gsap.to(oReticle, { scale: 1, duration: 0.3, overwrite: 'auto' });
            if (oIdx)     gsap.to(oIdx,     { color: 'rgba(255, 255, 255, 0.25)', duration: 0.3, overwrite: 'auto' });
          }
        });
      });

      // ── DESKTOP: NODE HOVER OUT ───────────────────────────
      node.addEventListener('mouseleave', () => {
        if (!isDesktop) return;
        node.classList.remove('fn-hovered');
        gsap.to(node, { width: 52, height: 52, duration: 0.4, ease: 'power3.out', zIndex: 1, overwrite: 'auto' });
        if (icon)    gsap.to(icon,    { opacity: 0.95, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))', scale: 1, duration: 0.35, overwrite: 'auto' });
        if (bg)      gsap.to(bg,      { opacity: 0, boxShadow: 'none', duration: 0.3, overwrite: 'auto' });
        if (reticle) gsap.to(reticle, { scale: 1, duration: 0.35, overwrite: 'auto' });
        if (idx)     gsap.to(idx,     { color: 'rgba(255, 255, 255, 0.35)', duration: 0.3, overwrite: 'auto' });
        if (tooltip) gsap.to(tooltip, { opacity: 0, y: 12, scale: 0.88, duration: 0.2, overwrite: 'auto' });
      });

      // ── CLICK: SHOCKWAVE TELEPORT EFFECT ─────────────────
      node.addEventListener('click', (e) => {
        if (navigator.vibrate) {
          try { navigator.vibrate([25, 40, 25]); } catch (err) {}
        }

        if (uplinkStatus) {
          runTextScramble(uplinkStatus, `TRANSMITTING TELEMETRY... LAUNCHING ${platform} PORTAL ↗`, 400);
          uplinkStatus.style.color = color;
        }

        const tl = gsap.timeline();
        tl.to(node, {
          scale: 0.82,
          duration: 0.12,
          ease: 'power2.in'
        })
        .to(node, {
          scale: isDesktop ? 1.3 : 1.1,
          boxShadow: `0 0 50px ${color}, 0 0 100px rgba(${rgb}, 0.8)`,
          duration: 0.3,
          ease: 'back.out(2)'
        });
      });
    });

    // Window resize listener
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncResponsiveState, 150);
    });
  }



  // ════════════════════════════════════════════════════════════
  // 15C. ZERO-GRAVITY ARC & BIOMETRIC MATRIX (#connected-hubs)
  // ════════════════════════════════════════════════════════════
  function initConnectedHubs() {
    // ── Brand colors hex → RGB helper ───────────────────────────
    function hexToRgb(hex) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `${r}, ${g}, ${b}`;
    }

    // ── ScrambleText helper (no plugin required) ───────────────
    const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#@$%&';

    function scrambleText(el, finalText, duration, brandColor) {
      if (!el) return;
      const totalFrames = Math.ceil(duration * 60);
      let frame = 0;
      const origText = finalText || el.textContent;

      const tick = () => {
        frame++;
        const progress = frame / totalFrames;
        const resolvedCount = Math.floor(progress * origText.length);

        let output = '';
        for (let i = 0; i < origText.length; i++) {
          if (i < resolvedCount) {
            output += origText[i];
          } else {
            output += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
        }
        el.textContent = output;

        // Color morphs from scramble → brand during decryption
        if (progress < 0.5) {
          el.style.color = `rgba(255, 255, 255, ${0.3 + progress * 0.4})`;
        } else {
          el.style.color = '';
        }

        if (frame < totalFrames) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = origText;
          el.style.color = '';
        }
      };
      requestAnimationFrame(tick);
    }

    // ── Fire biometric scan on a card ───────────────────────────
    function fireBiometricScan(card) {
      const laser      = card.querySelector('.zgab-laser-scan');
      const titleEl    = card.querySelector('.zgab-card-title-text');
      const tagEl      = card.querySelector('.zgab-card-tag-text');
      const brandColor = card.dataset.color || '#CDF803';
      const cardHeight = card.offsetHeight;

      // Apply brand CSS variables
      card.style.setProperty('--zgab-brand', brandColor);
      card.style.setProperty('--zgab-brand-rgb', hexToRgb(brandColor));

      if (!laser) return;

      // Kill any running scan
      gsap.killTweensOf(laser);

      // Reset
      gsap.set(laser, { opacity: 0, top: 0 });

      // Scan sweep
      const tl = gsap.timeline();
      tl.to(laser, {
        opacity: 1,
        duration: 0.08
      })
      .to(laser, {
        top: cardHeight,
        duration: 0.6,
        ease: 'none',
        onUpdate: function () {
          const progress = this.progress();
          if (progress >= 0.3 && !card._titleScrambled) {
            card._titleScrambled = true;
            scrambleText(titleEl, titleEl ? titleEl.dataset.original : '', 0.5, brandColor);
          }
          if (progress >= 0.6 && !card._tagScrambled) {
            card._tagScrambled = true;
            scrambleText(tagEl, tagEl ? tagEl.dataset.original : '', 0.35, brandColor);
          }
        }
      })
      .to(laser, {
        opacity: 0,
        duration: 0.15
      });
    }

    // ── The Holographic Glitch-Swap GSAP Timeline ────────────────
    function triggerGlitchSwap(card, isHovering) {
      const logoLayer     = card.querySelector('.zgab-icon-layer-logo');
      const vectorLayer   = card.querySelector('.zgab-icon-layer-vector');
      const iconContainer = card.querySelector('.zgab-icon-container, .Icon-Container');
      const brandColor    = card.dataset.color || '#CDF803';
      const rgb           = hexToRgb(brandColor);

      if (!logoLayer || !vectorLayer) return;

      if (card._glitchTL) {
        card._glitchTL.kill();
      }

      const tl = gsap.timeline();
      card._glitchTL = tl;

      if (isHovering) {
        // Frame 1: Chromatic Aberration Glitch & Jitter
        tl.to(logoLayer, {
          x: 3,
          filter: 'drop-shadow(2px 0 #ff0044) drop-shadow(-2px 0 #00ffff)',
          duration: 0.04,
          repeat: 3,
          yoyo: true,
          ease: 'power1.inOut'
        })
        // Frame 2: Logo instantly scales to 0 and drops to opacity 0
        .to(logoLayer, {
          scale: 0,
          opacity: 0,
          filter: 'drop-shadow(0 0 0 transparent)',
          duration: 0.1,
          ease: 'power2.in'
        }, '-=0.02')
        // Frame 3: Launch Vector violently springs into view with heavy brand glow
        .fromTo(vectorLayer,
          { scale: 0, rotation: -45, opacity: 0 },
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.52,
            ease: 'elastic.out(1.2, 0.4)',
            onStart: () => {
              if (iconContainer) {
                gsap.to(iconContainer, {
                  boxShadow: `0 0 24px rgba(${rgb}, 0.6), inset 0 0 10px rgba(${rgb}, 0.25)`,
                  borderColor: `rgba(${rgb}, 0.65)`,
                  backgroundColor: `rgba(${rgb}, 0.14)`,
                  duration: 0.25
                });
              }
              if (card._isMobileActive && navigator.vibrate) {
                try { navigator.vibrate([15, 40, 15]); } catch (err) {}
              }
            }
          },
          '-=0.04'
        );
      } else {
        // Smooth Reversal: Launch Vector shrinks back
        if (iconContainer) {
          gsap.to(iconContainer, {
            boxShadow: 'none',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            duration: 0.3
          });
        }
        tl.to(vectorLayer, {
          scale: 0,
          rotation: -45,
          opacity: 0,
          duration: 0.16,
          ease: 'power2.in'
        })
        // Brand logo glitches back into reality
        .fromTo(logoLayer,
          { scale: 0, opacity: 0, filter: 'drop-shadow(2px 0 #ff0044) drop-shadow(-2px 0 #00ffff)' },
          {
            scale: 1,
            opacity: 0.7,
            x: 0,
            duration: 0.24,
            ease: 'back.out(1.5)',
            onComplete: () => {
              gsap.set(logoLayer, { clearProps: 'filter,transform' });
            }
          },
          '-=0.04'
        );
      }
    }

    // ── Reset scramble state on leave ───────────────────────────
    function resetCardScramble(card) {
      card._titleScrambled = false;
      card._tagScrambled   = false;
      const titleEl = card.querySelector('.zgab-card-title-text');
      const tagEl   = card.querySelector('.zgab-card-tag-text');
      if (titleEl) {
        titleEl.textContent = titleEl.dataset.original || titleEl.textContent;
        titleEl.style.color = '';
      }
      if (tagEl) {
        tagEl.textContent = tagEl.dataset.original || tagEl.textContent;
        tagEl.style.color = '';
      }
      const laser = card.querySelector('.zgab-laser-scan');
      if (laser) {
        gsap.killTweensOf(laser);
        gsap.set(laser, { opacity: 0, top: 0 });
      }
    }

    // ══════════════════════════════════════════════════════════════
    // PC — Zero-Gravity Arc & Card Interactions
    // ══════════════════════════════════════════════════════════════
    function initPCMode() {
      const section  = document.getElementById('connected-hubs');
      const arcWrap  = document.getElementById('zgabArcWrap');
      const voidBg   = document.getElementById('zgabVoidBg');
      const cards    = Array.from(document.querySelectorAll('#zgabArcWrap .zgab-card'));
      if (!section || !arcWrap || cards.length === 0) return;

      // Apply brand CSS vars to each card immediately
      cards.forEach(card => {
        const color = card.dataset.color || '#CDF803';
        card.style.setProperty('--zgab-brand', color);
        card.style.setProperty('--zgab-brand-rgb', hexToRgb(color));
      });

      // ── Arc rotation config ──────────────────────────────────
      const arcRotations  = [18, 9, 0, -9, -18];
      const arcTranslateZ = [-25, -8, 0, -8, -25];

      // ── Anti-Gravity floating animations ────────────────────
      const floatTweens = [];

      function startAntiGravity() {
        stopAntiGravity();
        cards.forEach((card, i) => {
          const tween = gsap.to(card, {
            y: () => (Math.random() - 0.5) * 16 + (i % 2 === 0 ? 5 : -5),
            rotateX: () => (Math.random() - 0.5) * 3,
            duration: 2.2 + Math.random() * 1.6,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
            delay: Math.random() * 0.8,
          });
          floatTweens.push(tween);
        });
      }

      function stopAntiGravity() {
        floatTweens.forEach(t => t.kill());
        floatTweens.length = 0;
      }

      startAntiGravity();

      // ── Snap into 3D Arc Formation ───────────────────────────
      let arcLocked = false;

      function lockArc() {
        if (arcLocked) return;
        arcLocked = true;
        stopAntiGravity();

        gsap.to(cards, {
          rotateY: (i) => arcRotations[i],
          z: (i) => arcTranslateZ[i],
          y: 0,
          rotateX: 0,
          scale: 1,
          opacity: 1,
          borderRadius: '20px',
          filter: 'blur(0px) grayscale(0)',
          duration: 0.6,
          ease: 'expo.out',
          stagger: 0.03,
        });
      }

      function unlockArc() {
        if (!arcLocked) return;
        arcLocked = false;

        arcWrap.classList.remove('has-hover');
        cards.forEach(c => {
          c.classList.remove('card-active');
          resetCardScramble(c);
          triggerGlitchSwap(c, false);
        });

        gsap.to(cards, {
          opacity: 0.75,
          filter: 'blur(0px) grayscale(0.5)',
          rotateY: (i) => arcRotations[i],
          z: (i) => arcTranslateZ[i],
          y: 0,
          scale: 1,
          borderRadius: '20px',
          duration: 0.5,
          ease: 'expo.out',
          onComplete: startAntiGravity
        });

        if (voidBg) {
          voidBg.style.background = 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(10,17,40,0.6) 0%, #000000 70%)';
        }
      }

      section.addEventListener('mouseenter', lockArc);
      section.addEventListener('mouseleave', unlockArc);

      // ── Individual Card hover: Kinetic Compression & Depth of Field ──
      cards.forEach((card, i) => {
        card.addEventListener('mouseenter', () => {
          lockArc();
          arcWrap.classList.add('has-hover');
          card.classList.add('card-active');

          // 1 & 2. Kinetic Compression & Capsule Morph:
          // Card presses inward (scale: 0.95, translateZ(50px)) and morphs to capsule (40px)
          gsap.to(card, {
            z: arcTranslateZ[i] + 50,
            scale: 0.95,
            borderRadius: '40px',
            opacity: 1,
            filter: 'blur(0px) grayscale(0)',
            duration: 0.4,
            ease: 'power3.out',
          });

          // 3. Depth of Field: un-hovered cards shrink away with heavy blur & low opacity
          cards.forEach((otherCard, otherIdx) => {
            if (otherCard !== card) {
              gsap.to(otherCard, {
                opacity: 0.15,
                filter: 'blur(6px) grayscale(0.6)',
                scale: 0.85,
                borderRadius: '20px',
                z: arcTranslateZ[otherIdx] - 20,
                duration: 0.45,
                ease: 'power3.out'
              });
            }
          });

          // 6. Holographic Glitch-Swap: Logo -> Glowing [ ↗ ]
          triggerGlitchSwap(card, true);

          // 5. Fire 1px laser biometric scan & text decrypt
          card._titleScrambled = false;
          card._tagScrambled   = false;
          fireBiometricScan(card);

          // Reticle: rotate ring 2
          const reticleRing2 = card.querySelector('.zgab-reticle-ring-2');
          if (reticleRing2) {
            gsap.to(reticleRing2, {
              rotation: 360,
              duration: 3,
              ease: 'linear',
              repeat: -1
            });
          }

          // 4. Dual-Tone Lighting: Intense glow behind compressed card (Brand Color + Navy Blue)
          const color = card.dataset.color || '#CDF803';
          const cardIdx = parseInt(card.dataset.card, 10);
          const xPercent = 20 + cardIdx * 15;
          if (voidBg) {
            voidBg.style.background = `radial-gradient(ellipse 100% 80% at ${xPercent}% 55%,
              ${color}44 0%,
              #0A1128ee 45%,
              #000000 85%)`;
          }
        });

        card.addEventListener('mouseleave', () => {
          card.classList.remove('card-active');
          arcWrap.classList.remove('has-hover');

          // Return hovered card to arc slot & 20px radius
          gsap.to(card, {
            z: arcTranslateZ[i],
            scale: 1,
            borderRadius: '20px',
            opacity: 1,
            filter: 'blur(0px) grayscale(0)',
            duration: 0.4,
            ease: 'power3.out',
          });

          // Restore other cards from depth-of-field
          cards.forEach((otherCard, otherIdx) => {
            if (otherCard !== card) {
              gsap.to(otherCard, {
                opacity: 1,
                filter: 'blur(0px) grayscale(0)',
                scale: 1,
                borderRadius: '20px',
                z: arcTranslateZ[otherIdx],
                duration: 0.4,
                ease: 'power3.out'
              });
            }
          });

          // Revert Holographic Glitch-Swap: Launch Vector -> Logo
          triggerGlitchSwap(card, false);

          // Kill reticle rotation
          const reticleRing2 = card.querySelector('.zgab-reticle-ring-2');
          if (reticleRing2) {
            gsap.killTweensOf(reticleRing2);
            gsap.to(reticleRing2, { rotation: 0, duration: 0.3, ease: 'power2.out' });
          }

          resetCardScramble(card);

          // Reset ambient bg
          if (voidBg) {
            voidBg.style.background = 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(10,17,40,0.6) 0%, #000000 70%)';
          }
        });
      });

      // ── ScrollTrigger: header fade-in ───────────────────────
      const header = document.getElementById('zgabHeader');
      if (header && typeof ScrollTrigger !== 'undefined') {
        gsap.fromTo(header,
          { opacity: 0, y: 25 },
          {
            opacity: 1, y: 0,
            duration: 0.8,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 75%',
            }
          }
        );
      }

      // ── ScrollTrigger: cards fan-in ─────────────────────────
      if (typeof ScrollTrigger !== 'undefined') {
        gsap.fromTo(cards,
          { opacity: 0, y: 40, rotateY: 0 },
          {
            opacity: 0.75,
            y: 0,
            rotateY: (i) => arcRotations[i],
            duration: 0.9,
            ease: 'expo.out',
            stagger: 0.05,
            scrollTrigger: {
              trigger: section,
              start: 'top 65%',
            }
          }
        );
      }
    }

    // ══════════════════════════════════════════════════════════════
    // MOBILE — Scroll-Snap Deck with IntersectionObserver
    // ══════════════════════════════════════════════════════════════
    function initMobileMode() {
      const isMobile = window.innerWidth < 1024;
      if (!isMobile) return;

      const deck     = document.getElementById('zgabMobileDeck');
      const section  = document.getElementById('connected-hubs');
      if (!deck || !section) return;

      // Make section's aria-hidden false for mobile
      deck.removeAttribute('aria-hidden');

      // Clear existing if reinitializing
      deck.innerHTML = '';

      const launchVectorSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>`;

      // Data for mobile cards (mirrors HTML data-attrs)
      const hubData = [
        {
          title: 'Contra', tag: '[ FREELANCE ]', color: '#CDF803', idx: '01', href: 'https://shorturl.at/HPrHJ',
          iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7a5 5 0 1 0 5 5"/></svg>',
          holoBadge: 'ESCROW DIRECT',
          holoInner: '<svg viewBox="0 0 64 64" fill="none" class="zgab-holo-svg"><circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3" class="zgab-svg-dash-spin"/><circle cx="32" cy="32" r="21" stroke="currentColor" stroke-width="1" stroke-opacity="0.4"/><path d="M32 18a14 14 0 1 0 14 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="5" fill="currentColor" class="zgab-svg-pulse-core"/><circle cx="46" cy="32" r="3" fill="currentColor"/></svg>'
        },
        {
          title: 'Behance', tag: '[ UI/UX ]', color: '#1769ff', idx: '02', href: 'https://www.behance.net/thamindum',
          iconSvg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.8 12.8c1.2-.3 1.9-1.2 1.9-2.4 0-1.8-1.3-2.6-3.2-2.6H1.5v8.4h5.2c2.1 0 3.5-1 3.5-2.8 0-.4-.1-.7-.4-.9v-.1c.6-.1 1-.3 1-.6zm-4.1-3.4h2.7c.9 0 1.5.3 1.5 1.1s-.6 1.1-1.5 1.1H3.7V9.4zm2.9 5.3H3.7v-2.3h2.9c1 0 1.6.4 1.6 1.1 0 .8-.6 1.2-1.6 1.2zm11.3-4.9c-2.3 0-3.9 1.7-3.9 3.9 0 2.3 1.6 3.9 4 3.9 1.6 0 2.8-.8 3.4-2.1h-1.9c-.3.5-.8.8-1.5.8-1 0-1.7-.6-1.8-1.6h5.4c0-.2.1-.5.1-.7 0-2.4-1.6-4.2-3.7-4.2zm-1.7 3.1c.1-.8.8-1.4 1.7-1.4.9 0 1.5.6 1.6 1.4h-3.3zm-1-3.6h3.4V8.1h-3.4v1.1z"/></svg>',
          holoBadge: 'CASE STUDIES',
          holoInner: '<svg viewBox="0 0 64 64" fill="none" class="zgab-holo-svg"><circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4" class="zgab-svg-dash-spin"/><circle cx="32" cy="32" r="22" stroke="currentColor" stroke-width="1" stroke-opacity="0.3"/><path d="M21 21h10c3.5 0 6 1.8 6 4.5 0 2-1.3 3.4-3.2 3.9 2.5.5 4.2 2.2 4.2 4.8 0 3.3-2.7 5.8-7 5.8H21V21zm5.5 7.5h4c1.8 0 3-.8 3-2.1s-1.2-2.1-3-2.1h-4v4.2zm0 8.2h4.5c2 0 3.5-.9 3.5-2.4s-1.5-2.4-3.5-2.4h-4.5v4.8zM42 27h10v2.8H42V27zm4.8 4.2c4.2 0 7.2 2.8 7.2 7 0 .5 0 1-.1 1.4H43.5c.3 2.2 2 3.5 4.3 3.5 1.8 0 3.1-.7 3.8-1.9h3.2c-1 2.8-3.7 4.5-7 4.5-4.6 0-7.8-3.3-7.8-7.3 0-4.3 3.2-7.2 6.8-7.2zm3.8 6c0-1.8-1.5-3-3.6-3s-3.5 1.2-3.8 3h7.4z" fill="currentColor"/></svg>'
        },
        {
          title: 'Dribbble', tag: '[ SHOTS ]', color: '#ea4c89', idx: '03', href: 'https://dribbble.com/thamindumanu01',
          iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94"/><path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32"/><path d="M8.56 2.75c4.37 6 6 9.42 8 17.72"/></svg>',
          holoBadge: 'SHOT ARCHIVES',
          holoInner: '<svg viewBox="0 0 64 64" fill="none" class="zgab-holo-svg"><circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 3" class="zgab-svg-dash-spin"/><circle cx="32" cy="32" r="20" stroke="currentColor" stroke-width="2"/><path d="M44.5 20C38 27 28 29.5 14 30.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M49 33.5C39 31 29 35.5 21.5 45" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M26 15c7.5 10.5 10.5 16.5 14 33" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="32" r="4" fill="currentColor" class="zgab-svg-pulse-core"/></svg>'
        },
        {
          title: 'Instagram', tag: '[ UPDATES ]', color: '#e1306c', idx: '04', href: 'https://www.instagram.com/thamindu.manu/',
          iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
          holoBadge: 'LIVE TELEMETRY',
          holoInner: '<svg viewBox="0 0 64 64" fill="none" class="zgab-holo-svg"><circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4" class="zgab-svg-dash-spin"/><rect x="18" y="18" width="28" height="28" rx="8" stroke="currentColor" stroke-width="2.2"/><circle cx="32" cy="32" r="7" stroke="currentColor" stroke-width="2.2" class="zgab-svg-pulse-core"/><circle cx="40" cy="24" r="2" fill="currentColor"/></svg>'
        },
        {
          title: 'Facebook', tag: '[ SOCIAL ]', color: '#1877f2', idx: '05', href: 'https://www.facebook.com/thamindu.manu/',
          iconSvg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
          holoBadge: 'COMMUNITY',
          holoInner: '<svg viewBox="0 0 64 64" fill="none" class="zgab-holo-svg"><circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 3" class="zgab-svg-dash-spin"/><circle cx="32" cy="32" r="20" stroke="currentColor" stroke-width="1" stroke-opacity="0.3"/><path d="M37 18h-4.5c-4.2 0-7 2.8-7 7.2v4.3h-4.5v5.5H25.5v13h6V35H37l.8-5.5h-6.3v-3.5c0-1.5.5-2.5 2.5-2.5H37V18z" fill="currentColor"/></svg>'
        },
      ];

      // Build mobile cards
      hubData.forEach((hub, i) => {
        const rgb = hexToRgb(hub.color);
        const a = document.createElement('a');
        a.href = hub.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'zgab-mobile-card';
        a.dataset.mobileCard = i;
        a.dataset.color = hub.color;
        a.style.setProperty('--zgab-brand', hub.color);
        a.style.setProperty('--zgab-brand-rgb', rgb);

        a.innerHTML = `
          <div class="zgab-card-cinematic-bg" aria-hidden="true"></div>
          <div class="zgab-laser-scan" aria-hidden="true"></div>
          <div class="zgab-card-border" aria-hidden="true"></div>
          <div class="zgab-card-toprow">
            <div class="zgab-icon-container">
              <div class="zgab-icon-layer-logo">
                ${hub.iconSvg}
              </div>
              <div class="zgab-icon-layer-vector" aria-hidden="true">
                ${launchVectorSvg}
              </div>
            </div>
            <div class="zgab-reticle" aria-hidden="true">
              <div class="zgab-reticle-dot"></div>
              <div class="zgab-reticle-ring zgab-reticle-ring-1"></div>
              <div class="zgab-reticle-ring zgab-reticle-ring-2"></div>
              <div class="zgab-reticle-cross"></div>
            </div>
          </div>
          <div class="zgab-card-hologram" aria-hidden="true">
            <div class="zgab-holo-ambient-aura"></div>
            <div class="zgab-holo-orbit-ring zgab-holo-orbit-1"></div>
            <div class="zgab-holo-orbit-ring zgab-holo-orbit-2"></div>
            <div class="zgab-holo-orbit-ring zgab-holo-orbit-3"></div>
            <div class="zgab-holo-emblem">${hub.holoInner}</div>
            <div class="zgab-holo-scan-badge"><span>${hub.holoBadge}</span></div>
          </div>
          <div class="zgab-card-body">
            <div class="zgab-card-index">${hub.idx}</div>
            <h3 class="zgab-card-title-text" data-original="${hub.title}">${hub.title}</h3>
            <div class="zgab-card-tag-text" data-original="${hub.tag}">${hub.tag}</div>
          </div>
          <div class="zgab-card-cta">
            <span class="zgab-cta-text">EXPLORE CHANNEL</span>
            <span class="zgab-cta-arrow">↗</span>
          </div>
        `;

        deck.appendChild(a);
      });

      // IntersectionObserver: snap-center detection
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const card = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            if (card.classList.contains('snap-active')) return;
            card.classList.add('snap-active');
            card._isMobileActive = true;
            card._titleScrambled = false;
            card._tagScrambled   = false;
            triggerGlitchSwap(card, true);
            fireBiometricScan(card);
          } else {
            if (card.classList.contains('snap-active')) {
              card.classList.remove('snap-active');
              card._isMobileActive = false;
              triggerGlitchSwap(card, false);
              resetCardScramble(card);
            }
          }
        });
      }, {
        root: deck,
        threshold: 0.5,
      });

      const mobileCards = deck.querySelectorAll('.zgab-mobile-card');
      mobileCards.forEach(c => observer.observe(c));
    }

    // Determine device and init
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      initMobileMode();
    } else {
      initPCMode();
    }

    // Handle resize (debounced)
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth >= 1024) {
          document.querySelectorAll('#zgabArcWrap .zgab-card').forEach(card => {
            const color = card.dataset.color || '#CDF803';
            card.style.setProperty('--zgab-brand', color);
            card.style.setProperty('--zgab-brand-rgb', hexToRgb(color));
          });
        }
      }, 200);
    });
  }

  // ════════════════════════════════════════════════════════════
  // 15. THE COMMAND TERMINAL & BIOMETRIC SLIDER (#contact-terminal)
  // ════════════════════════════════════════════════════════════
  function initContactSection() {
    const section = document.getElementById('contact-terminal');
    if (!section) return;

    // Helper: Hex to RGB string
    function toRgb(hex) {
      if (!hex) return '205, 248, 3';
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      if (isNaN(num)) return '205, 248, 3';
      const r = (num >> 16) & 255;
      const g = (num >> 8) & 255;
      const b = num & 255;
      return `${r}, ${g}, ${b}`;
    }

    // Helper: Matrix / Cyber Scramble Effect
    const chars = '01ABCDEF!@#$%&*><[]/~';
    function scrambleText(element, finalText, duration = 400) {
      if (!element || !finalText) return;
      if (element._scrambleTimer) clearInterval(element._scrambleTimer);
      const start = Date.now();
      element._scrambleTimer = setInterval(() => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const resolvedChars = Math.floor(progress * finalText.length);
        let result = finalText.substring(0, resolvedChars);
        for (let i = resolvedChars; i < finalText.length; i++) {
          if (finalText[i] === ' ') {
            result += ' ';
          } else {
            result += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        element.textContent = result;
        if (progress >= 1) {
          clearInterval(element._scrambleTimer);
          element._scrambleTimer = null;
          element.textContent = finalText;
        }
      }, 30);
    }

    // ── 1. BIOMETRIC DRAG-TO-COPY SLIDER ────────────────────────
    const pill = document.getElementById('ctSliderPill');
    const thumb = document.getElementById('ctSliderThumb');
    const fill = document.getElementById('ctSliderFill');
    const emailEl = document.getElementById('ctSliderEmail');
    const targetEmail = 'thamindumanupriya2@gmail.com';

    if (pill && thumb && fill && emailEl) {
      let isDragging = false;
      let startX = 0;
      let currentX = 0;
      let maxDrag = 0;
      let isSuccess = false;

      function updateMaxDrag() {
        const pillRect = pill.getBoundingClientRect();
        const thumbRect = thumb.getBoundingClientRect();
        maxDrag = Math.max(0, pillRect.width - thumbRect.width - 10);
      }
      updateMaxDrag();
      window.addEventListener('resize', updateMaxDrag);

      function triggerCopySuccess() {
        if (isSuccess) return;
        isSuccess = true;

        // Clipboard copy
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(targetEmail).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = targetEmail;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = targetEmail;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }

        // Visual Success Trigger
        pill.classList.add('copied-success');
        scrambleText(emailEl, 'COPIED TO CLIPBOARD! ✓', 350);

        // Haptic feedback if supported
        if (window.navigator && window.navigator.vibrate) {
          try { window.navigator.vibrate([40, 60, 40]); } catch (e) {}
        }

        // Lock at max
        gsap.to(thumb, { x: maxDrag, duration: 0.2, ease: 'power2.out' });
        fill.style.width = '100%';

        // Reset after 2.6s
        setTimeout(() => {
          gsap.to(thumb, {
            x: 0,
            duration: 0.7,
            ease: 'elastic.out(1, 0.5)',
            onComplete: () => {
              currentX = 0;
            }
          });
          fill.style.width = '0%';
          pill.classList.remove('copied-success');
          scrambleText(emailEl, targetEmail, 300);
          isSuccess = false;
        }, 2600);
      }

      // Pointer / Mouse / Touch events for slider
      function onPointerDown(e) {
        if (isSuccess) return;
        isDragging = true;
        updateMaxDrag();
        startX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        pill.classList.add('is-dragging');
        thumb.classList.add('is-grabbing');
        e.preventDefault();
      }

      function onPointerMove(e) {
        if (!isDragging || isSuccess) return;
        const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
        const deltaX = clientX - startX;
        let newX = Math.max(0, Math.min(deltaX, maxDrag));
        currentX = newX;

        thumb.style.transform = `translateX(${newX}px)`;
        const progressPct = maxDrag > 0 ? (newX / maxDrag) * 100 : 0;
        fill.style.width = `${progressPct}%`;

        // Check if user reached threshold (>= 85%)
        if (progressPct >= 85) {
          isDragging = false;
          pill.classList.remove('is-dragging');
          thumb.classList.remove('is-grabbing');
          triggerCopySuccess();
        }
      }

      function onPointerUp() {
        if (!isDragging) return;
        isDragging = false;
        pill.classList.remove('is-dragging');
        thumb.classList.remove('is-grabbing');

        if (!isSuccess) {
          // Snap back to origin
          gsap.to(thumb, {
            x: 0,
            duration: 0.5,
            ease: 'elastic.out(1, 0.6)',
            onUpdate: () => {
              const matrix = window.getComputedStyle(thumb).transform;
              if (matrix && matrix !== 'none') {
                const values = matrix.split('(')[1].split(')')[0].split(',');
                const cur = parseFloat(values[4]) || 0;
                const pct = maxDrag > 0 ? (cur / maxDrag) * 100 : 0;
                fill.style.width = `${Math.max(0, pct)}%`;
              }
            },
            onComplete: () => {
              currentX = 0;
              fill.style.width = '0%';
              thumb.style.transform = '';
            }
          });
        }
      }

      thumb.addEventListener('mousedown', onPointerDown);
      thumb.addEventListener('touchstart', onPointerDown, { passive: false });

      window.addEventListener('mousemove', onPointerMove);
      window.addEventListener('touchmove', onPointerMove, { passive: false });

      window.addEventListener('mouseup', onPointerUp);
      window.addEventListener('touchend', onPointerUp);

      // Also allow direct click on pill to copy
      pill.addEventListener('click', (e) => {
        if (e.target !== thumb && !thumb.contains(e.target)) {
          triggerCopySuccess();
        }
      });
    }

    // ── 2. CAPSULE NODES & KINETIC COMPRESSION ───────────────────
    const nodeArray = document.getElementById('ctNodeArray');
    const capsules = section.querySelectorAll('.ct-capsule');

    capsules.forEach(capsule => {
      const color = capsule.dataset.color || '#CDF803';
      const rgb = capsule.dataset.rgb || toRgb(color);
      const subEl = capsule.querySelector('.ct-capsule-sub');
      const subText = capsule.dataset.sub || (subEl ? subEl.textContent : '');

      capsule.style.setProperty('--ct-color', color);
      capsule.style.setProperty('--ct-rgb', rgb);

      // Pre-set subtitle text
      if (subEl && subText) {
        subEl.textContent = subText;
      }

      // Kinetic Compression & Glitch hover
      capsule.addEventListener('mouseenter', () => {
        if (nodeArray) nodeArray.classList.add('has-hover');
        if (subEl && subText) {
          scrambleText(subEl, subText, 350);
        }
      });

      capsule.addEventListener('mouseleave', () => {
        if (nodeArray) nodeArray.classList.remove('has-hover');
        if (subEl && subText) {
          subEl.textContent = subText;
        }
        gsap.to(capsule, { x: 0, y: 0, duration: 0.35, ease: 'power2.out' });
      });

      // Subtle Magnetic Follow on PC
      capsule.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 1024) return;
        const rect = capsule.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        gsap.to(capsule, {
          x: relX * 0.08,
          y: relY * 0.12,
          duration: 0.25,
          ease: 'power1.out'
        });
      });
    });

    if (nodeArray) {
      nodeArray.addEventListener('mouseleave', () => {
        nodeArray.classList.remove('has-hover');
      });
    }

    // ── 3. SCROLLTRIGGER CINEMATIC ENTRANCE ───────────────────────
    if (typeof ScrollTrigger !== 'undefined') {
      const leftElements = [
        document.getElementById('ctBeacon'),
        document.getElementById('ctHeading'),
        document.getElementById('ctSubtext'),
        document.getElementById('ctSliderWrap')
      ].filter(Boolean);

      if (leftElements.length > 0) {
        gsap.from(leftElements, {
          opacity: 0,
          y: 35,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: {
            trigger: section,
            start: 'top 75%'
          }
        });
      }

      if (capsules.length > 0) {
        gsap.from(capsules, {
          opacity: 0,
          x: 40,
          scale: 0.96,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: section,
            start: 'top 70%'
          }
        });
      }
    }
  }

  // ════════════════════════════════════════════════════════════
  // 17. KINETIC TELEMETRY RAIL & VELOCITY BEAD
  // ════════════════════════════════════════════════════════════
  function initKineticTelemetryRail() {
    const rail = DOM.telemetry?.rail || document.getElementById('telemetry-rail');
    const track = DOM.telemetry?.track || document.querySelector('.telemetry-rail-track');
    const bead = DOM.telemetry?.bead || document.getElementById('velocity-bead');
    const wake = DOM.telemetry?.wake || document.querySelector('.bead-plasma-wake');
    const hud = DOM.telemetry?.hud || document.getElementById('telemetry-hud');
    const hudPct = DOM.telemetry?.percentage || document.getElementById('telemetry-percentage');
    const nanoHorizon = DOM.telemetry?.nanoHorizon || document.getElementById('nano-horizon');

    if (!rail && !nanoHorizon) return;

    let isDragging = false;
    let isHovered = false;
    let wasHighVelocity = false;
    let hudFadeTimer = null;
    let beadDraggable = null;

    // Metrics helper
    function getMetrics() {
      const winHeight = window.innerHeight || document.documentElement.clientHeight || 1;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.offsetHeight,
        document.body.clientHeight,
        document.documentElement.clientHeight
      );
      const maxScroll = Math.max(1, docHeight - winHeight);
      const beadHeight = bead ? (bead.offsetHeight || 40) : 40;
      const maxTravel = Math.max(1, winHeight - beadHeight);
      return { winHeight, docHeight, maxScroll, beadHeight, maxTravel };
    }

    // Telemetry HUD show & auto-fade controller
    function activateHUD() {
      if (!hud) return;
      clearTimeout(hudFadeTimer);
      gsap.to(hud, { opacity: 1, duration: 0.15, overwrite: 'auto' });
      hudFadeTimer = setTimeout(() => {
        if (!isHovered && !isDragging && hud) {
          gsap.to(hud, { opacity: 0, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
        }
      }, 800);
    }

    // Core scroll & physics updater
    function updateTelemetry() {
      const { maxScroll, maxTravel } = getMetrics();
      const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      const progress = Math.max(0, Math.min(1, currentScroll / maxScroll));
      const pct = Math.round(progress * 100);

      // 1. Mobile Nano-Horizon Reading Bar update
      if (nanoHorizon) {
        nanoHorizon.style.width = (progress * 100) + '%';
      }

      // If on mobile or rail is hidden, skip desktop physics
      if (window.innerWidth < 1024 || !bead || !rail) return;

      // 2. Bead Y position tracking (when not being actively dragged)
      if (!isDragging) {
        const targetY = progress * maxTravel;
        gsap.set(bead, { y: targetY });

        if (beadDraggable) {
          beadDraggable.update();
        }
      }

      // 3. Telemetry HUD percentage and accessibility
      if (hudPct) {
        hudPct.textContent = `${pct}%`;
      }
      bead.setAttribute('aria-valuenow', pct);

      // 4. GSAP Velocity Tracking & Elastic Stretch Physics
      const v = typeof ScrollTrigger !== 'undefined' && ScrollTrigger.getVelocity ? ScrollTrigger.getVelocity() : 0;
      const absV = Math.abs(v);
      const normV = Math.min(absV / 2400, 1); // 0 to 1 normalized velocity

      if (normV > 0.04) {
        wasHighVelocity = true;
        // Elastic stretch: max scaleY = 3.0 (120px tall), scaleX = 0.45-0.5
        const targetScaleY = 1 + normV * 2.0;
        const targetScaleX = Math.max(0.45, 1 - normV * 0.55);

        gsap.to(bead, {
          scaleY: targetScaleY,
          scaleX: targetScaleX,
          duration: 0.1,
          ease: 'power1.out',
          overwrite: 'auto'
        });

        // Plasma Wake Trail: Dynamic directional trailing gradient
        if (wake) {
          if (v > 10) {
            // Scrolling down: trailing plasma wake extends upward
            wake.style.background = 'linear-gradient(to top, #CDF803, rgba(205, 248, 3, 0.4) 40%, transparent 100%)';
            wake.style.transform = 'translateY(-12px)';
          } else if (v < -10) {
            // Scrolling up: trailing plasma wake extends downward
            wake.style.background = 'linear-gradient(to bottom, #CDF803, rgba(205, 248, 3, 0.4) 40%, transparent 100%)';
            wake.style.transform = 'translateY(12px)';
          }
          gsap.to(wake, {
            opacity: normV * 0.9,
            scaleY: 1 + normV * 1.6,
            duration: 0.1,
            ease: 'power1.out',
            overwrite: 'auto'
          });
        }

        activateHUD();
      } else if (wasHighVelocity) {
        // 5. Inertia Snap: When velocity returns to 0, elastic snap back to scale 1
        wasHighVelocity = false;
        gsap.to(bead, {
          scaleY: 1,
          scaleX: 1,
          duration: 0.85,
          ease: 'elastic.out(1, 0.3)',
          overwrite: 'auto'
        });

        if (wake) {
          gsap.to(wake, {
            opacity: 0,
            scaleY: 1,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        }
      }
    }

    // Connect scroll listener and GSAP ticker for ultra-smooth 120fps physics
    window.addEventListener('scroll', () => {
      activateHUD();
      updateTelemetry();
    }, { passive: true });

    gsap.ticker.add(updateTelemetry);

    // 6. Magnetic Grab: GSAP Draggable bound to window scroll
    if (typeof Draggable !== 'undefined' && bead) {
      gsap.registerPlugin(Draggable);
      const initialMetrics = getMetrics();

      beadDraggable = Draggable.create(bead, {
        type: 'y',
        bounds: { minY: 0, maxY: initialMetrics.maxTravel },
        edgeResistance: 0.75,
        cursor: 'grab',
        activeCursor: 'grabbing',
        onPress: function () {
          isDragging = true;
          rail.classList.add('is-dragging');
          bead.classList.add('is-dragging');
          clearTimeout(hudFadeTimer);
          if (hud) gsap.to(hud, { opacity: 1, duration: 0.15, overwrite: 'auto' });
        },
        onDrag: function () {
          const { maxScroll, maxTravel } = getMetrics();
          const dragRatio = Math.max(0, Math.min(1, this.y / maxTravel));
          const targetScroll = dragRatio * maxScroll;
          window.scrollTo(0, targetScroll);

          const pct = Math.round(dragRatio * 100);
          if (hudPct) hudPct.textContent = `${pct}%`;
          if (nanoHorizon) nanoHorizon.style.width = `${pct}%`;
          bead.setAttribute('aria-valuenow', pct);
        },
        onRelease: function () {
          isDragging = false;
          rail.classList.remove('is-dragging');
          bead.classList.remove('is-dragging');
          activateHUD();
        }
      })[0];
    }

    // 7. Rail Click & Hover Interactions
    if (rail) {
      // Click anywhere on rail to smoothly scroll to that position
      rail.addEventListener('click', (e) => {
        if (e.target === bead || bead.contains(e.target) || isDragging) return;
        const { maxScroll, maxTravel, beadHeight } = getMetrics();
        const clickY = e.clientY - (beadHeight / 2);
        const targetRatio = Math.max(0, Math.min(1, clickY / maxTravel));
        window.scrollTo({
          top: targetRatio * maxScroll,
          behavior: 'smooth'
        });
      });

      // Hover expansion & HUD activation
      rail.addEventListener('mouseenter', () => {
        isHovered = true;
        rail.classList.add('is-active');
        if (hud) gsap.to(hud, { opacity: 1, duration: 0.2, overwrite: 'auto' });
      });

      rail.addEventListener('mouseleave', () => {
        isHovered = false;
        rail.classList.remove('is-active');
        activateHUD();
      });
    }

    // 8. Dynamic Bounds Recalibration on Resize & ScrollTrigger Refresh
    const recalibrate = () => {
      const { maxTravel } = getMetrics();
      if (beadDraggable) {
        beadDraggable.applyBounds({ minY: 0, maxY: maxTravel });
      }
      updateTelemetry();
    };

    window.addEventListener('resize', recalibrate);
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.addEventListener('refresh', recalibrate);
    }

    // Initial pass
    updateTelemetry();
  }

  // ════════════════════════════════════════════════════════════
  // 18. THE ENCRYPTED TOPOGRAPHY & VOLUMETRIC CURSOR LIGHT
  // ════════════════════════════════════════════════════════════
  function initAmbientEnvironment() {
    const ambientEnv = DOM.ambient?.root || document.getElementById('ambient-environment');
    const noiseEl = DOM.ambient?.noise || document.getElementById('ambient-noise');
    const topoEl = DOM.ambient?.topography || document.getElementById('ambient-topography');
    const flashlight = DOM.ambient?.flashlight || document.getElementById('cursor-flashlight');
    const orb1 = DOM.ambient?.orb1 || document.getElementById('aurora-orb-1');
    const orb2 = DOM.ambient?.orb2 || document.getElementById('aurora-orb-2');

    if (!ambientEnv) return;

    // ── Layer 1: Matte Glass Noise Animation ──
    // Shift background-position rapidly every 40ms to create live film grain
    if (noiseEl) {
      let lastNoiseTick = 0;
      const noisePositions = [
        '0px 0px', '1px 1px', '-1px 0px', '0px -1px',
        '1px -1px', '-1px 1px', '2px 0px', '-1px -1px',
        '0px 1px', '1px 0px'
      ];
      let noiseIdx = 0;

      const updateNoise = (time) => {
        if (time - lastNoiseTick >= 40) {
          lastNoiseTick = time;
          noiseIdx = (noiseIdx + 1) % noisePositions.length;
          noiseEl.style.backgroundPosition = noisePositions[noiseIdx];
        }
      };
      gsap.ticker.add(updateNoise);
    }

    // ── Layer 2: Encrypted Topography Parallax Drift ──
    // Slowly drift the massive SVG container translate-x: -10% and translate-y: -10% over 60 seconds (infinite alternate linear loop)
    if (topoEl) {
      gsap.to(topoEl, {
        xPercent: -10,
        yPercent: -10,
        duration: 60,
        ease: 'none',
        repeat: -1,
        yoyo: true
      });
    }

    // ── Layer 3 (PC) & Layer 4 (Mobile) Responsive Environment ──
    const mm = gsap.matchMedia();

    // PC UI/UX: Volumetric Cursor Light Flashlight (min-width: 1024px)
    mm.add('(min-width: 1024px)', () => {
      if (flashlight) {
        gsap.set(flashlight, { x: window.innerWidth / 2, y: window.innerHeight / 2 });
        const quickX = gsap.quickTo(flashlight, 'x', { duration: 0.65, ease: 'power2.out' });
        const quickY = gsap.quickTo(flashlight, 'y', { duration: 0.65, ease: 'power2.out' });

        const onMouseMove = (e) => {
          quickX(e.clientX);
          quickY(e.clientY);
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });

        return () => {
          window.removeEventListener('mousemove', onMouseMove);
        };
      }
    });

    // Mobile UI/UX: Ambient Aurora Orbs (max-width: 1023px)
    mm.add('(max-width: 1023px)', () => {
      if (orb1) {
        gsap.to(orb1, {
          x: '30vw',
          y: '35vh',
          duration: 20,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true
        });
      }
      if (orb2) {
        gsap.to(orb2, {
          x: '-35vw',
          y: '-40vh',
          duration: 24,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true
        });
      }
    });
  }

  // ════════════════════════════════════════════════════════════
  // 20. AG KINETIC TEXT & INTERACTION SYSTEM (AWWWARDS EDITION)
  // ════════════════════════════════════════════════════════════

  // Helper: Splits element text into lines wrapped in overflow:hidden masks
  function splitElementIntoMaskedLines(el) {
    if (typeof SplitText !== 'undefined') {
      const split = new SplitText(el, { type: 'lines', linesClass: 'ag-line-inner' });
      split.lines.forEach((line) => {
        const mask = document.createElement('span');
        mask.className = 'ag-line-mask';
        line.parentNode.insertBefore(mask, line);
        mask.appendChild(line);
      });
      return split.lines;
    }

    const originalNodes = Array.from(el.childNodes);
    const words = [];
    el.innerHTML = '';

    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        const tokens = text.split(/(\s+)/);
        tokens.forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            el.appendChild(document.createTextNode(token));
          } else {
            const span = document.createElement('span');
            span.className = 'ag-temp-word';
            span.textContent = token;
            span.style.display = 'inline-block';
            el.appendChild(span);
            words.push(span);
          }
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(true);
        clone.classList.add('ag-temp-word');
        clone.style.display = 'inline-block';
        el.appendChild(clone);
        words.push(clone);
      }
    }

    originalNodes.forEach(processNode);

    const lines = [];
    let currentLine = [];
    let currentTop = null;

    words.forEach((word) => {
      const top = word.offsetTop;
      if (currentTop === null || Math.abs(top - currentTop) > 4) {
        if (currentLine.length > 0) {
          lines.push(currentLine);
        }
        currentLine = [word];
        currentTop = top;
      } else {
        currentLine.push(word);
      }
    });
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }

    el.innerHTML = '';
    const innerLineElements = [];

    lines.forEach((lineWords) => {
      const mask = document.createElement('span');
      mask.className = 'ag-line-mask';
      mask.style.display = 'block';
      mask.style.overflow = 'hidden';

      const inner = document.createElement('span');
      inner.className = 'ag-line-inner';
      inner.style.display = 'block';

      lineWords.forEach((w, idx) => {
        inner.appendChild(document.createTextNode(w.textContent));
        if (idx < lineWords.length - 1) {
          inner.appendChild(document.createTextNode(' '));
        }
      });

      mask.appendChild(inner);
      el.appendChild(mask);
      innerLineElements.push(inner);
    });

    return innerLineElements;
  }

  // Magnetic Scramble Button Engine
  function initMagneticScrambleButtons() {
    if (isTouchDevice) return;

    const buttons = document.querySelectorAll('.ag-magnetic-btn');
    const chars = '01X#*%';

    buttons.forEach((btn) => {
      let textTarget = null;
      for (let node of btn.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim().length > 0) {
          textTarget = node;
          break;
        }
      }
      if (!textTarget) {
        const span = btn.querySelector('span:not([class*="icon"]):not([class*="arrow"]):not([class*="dot"]):not([class*="badge"])') || btn;
        for (let node of span.childNodes) {
          if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim().length > 0) {
            textTarget = node;
            break;
          }
        }
      }

      if (!textTarget) return;

      const originalText = textTarget.nodeValue.trim();
      if (!originalText) return;

      // Check if button is intended to have black text (solid lime CTA buttons)
      const isBlackTextBtn = btn.classList.contains('btn-primary') ||
                             btn.classList.contains('dock-cta-btn') ||
                             btn.classList.contains('kinetic-order-btn') ||
                             btn.id === 'btnPrimary' ||
                             btn.id === 'dockCtaBtn';

      const initialComputedColor = window.getComputedStyle(btn).color;
      const isNaturallyBlack = initialComputedColor === 'rgb(0, 0, 0)' || initialComputedColor === 'rgba(0, 0, 0, 1)';
      const keepBlackText = isBlackTextBtn || isNaturallyBlack;

      let scrambleInterval = null;

      btn.addEventListener('mouseenter', () => {
        // Do not tint lime buttons to lime (keeps black contrast); tint dark buttons to neon green
        if (keepBlackText) {
          btn.style.color = '#000000';
        } else {
          gsap.to(btn, { color: '#CDF803', duration: 0.2, ease: 'power1.out', overwrite: 'auto' });
        }

        if (DOM.cursor && DOM.cursor.ring) {
          DOM.cursor.ring.classList.add('magnetic-hover');
        }

        if (scrambleInterval) clearInterval(scrambleInterval);
        const startTime = performance.now();
        const duration = 250; // 0.25s

        scrambleInterval = setInterval(() => {
          const elapsed = performance.now() - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const resolvedLength = Math.floor(progress * originalText.length);
          let currentString = originalText.slice(0, resolvedLength);

          for (let i = resolvedLength; i < originalText.length; i++) {
            if (originalText[i] === ' ') {
              currentString += ' ';
            } else {
              currentString += chars[Math.floor(Math.random() * chars.length)];
            }
          }

          textTarget.nodeValue = currentString;

          if (progress >= 1) {
            clearInterval(scrambleInterval);
            scrambleInterval = null;
            textTarget.nodeValue = originalText;
          }
        }, 30);
      });

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (e.clientX - centerX) * 0.25;
        const deltaY = (e.clientY - centerY) * 0.25;

        gsap.to(btn, {
          x: deltaX,
          y: deltaY,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      btn.addEventListener('mouseleave', () => {
        if (scrambleInterval) {
          clearInterval(scrambleInterval);
          scrambleInterval = null;
        }
        textTarget.nodeValue = originalText;

        // Restore color: lime buttons strictly stay black (#000000), other buttons restore to initial color
        if (keepBlackText) {
          btn.style.color = '#000000';
        } else {
          gsap.to(btn, {
            color: initialComputedColor || '#ffffff',
            duration: 0.2,
            ease: 'power1.out',
            overwrite: 'auto'
          });
        }

        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: 'elastic.out(1, 0.3)',
          overwrite: 'auto'
        });

        if (DOM.cursor && DOM.cursor.ring) {
          DOM.cursor.ring.classList.remove('magnetic-hover');
        }
      });
    });
  }

  function initAgKineticTextSystem() {
    const mm = gsap.matchMedia();

    // Desktop: Premium Ghost-Line reveals + Magnetic Scramble
    mm.add('(min-width: 1024px)', () => {
      document.querySelectorAll('.ag-split-text').forEach((el) => {
        if (el.dataset.agSplitDone) return;
        el.dataset.agSplitDone = 'true';

        const innerLines = splitElementIntoMaskedLines(el);
        if (innerLines && innerLines.length > 0) {
          gsap.set(innerLines, { y: 20, opacity: 0 });
          gsap.to(innerLines, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              once: true
            }
          });
        }
      });

      initMagneticScrambleButtons();
    });

    // Mobile / Tablet: Convert .ag-split-text to standard block fade (saves CPU, avoids scrolling lag)
    mm.add('(max-width: 1023px)', () => {
      document.querySelectorAll('.ag-split-text').forEach((el) => {
        gsap.fromTo(el,
          { y: 15, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              once: true
            }
          }
        );
      });
    });

    // 3. Batch Fade Nodes (both Desktop & Mobile)
    gsap.set('.ag-fade-node', { y: 15, opacity: 0 });
    ScrollTrigger.batch('.ag-fade-node', {
      start: 'top 85%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          stagger: 0.1,
          overwrite: 'auto'
        });
      }
    });
  }

  // ════════════════════════════════════════════════════════════
  // 19. INITIALIZE EVERYTHING
  // ════════════════════════════════════════════════════════════
  function init() {
    // Lock scroll during preloader
    document.body.style.overflow = 'hidden';

    initCursor();
    initMagnetic();
    initParticles();
    initTacticalHUD();
    initLogoAnimations();
    initScrollParallax();
    initFloatingDock();
    initStatsCounter();
    initServicesSection();
    initToolsStack();
    initAboutSection();
    initPortfolioSection();
    initConnectedHubs();
    initDribbbleSection();
    initTestimonialsSection();
    initFreelanceNetwork();
    initContactSection();
    initKineticTelemetryRail();
    initAmbientEnvironment();
    initAgKineticTextSystem();

    // Start preloader sequence
    const preloaderTL = initPreloader();

    // Unlock scroll and finalize after preloader completes
    preloaderTL.eventCallback('onComplete', () => {
      const preloaderEl = document.getElementById('preloader');
      if (preloaderEl) {
        preloaderEl.style.pointerEvents = 'none';
        preloaderEl.style.display = 'none';
      }
      document.body.style.overflow = '';
      ScrollTrigger.refresh();
    });

    // Safety fallback: guarantee scroll is never permanently locked
    setTimeout(() => {
      document.body.style.overflow = '';
      ScrollTrigger.refresh();
    }, 4000);

    window.addEventListener('load', () => {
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

