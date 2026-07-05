/* =========================================================
   RIFQI PORTFOLIO — script.js  (vanilla JS, no libraries)
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Loader ---------- */
  const loader = $("#loader");
  const loaderText = $("#loaderText span");
  let prog = 0;
  const loadTick = setInterval(() => {
    prog = Math.min(100, prog + Math.random() * 18);
    loaderText.textContent = Math.round(prog) + "%";
    if (prog >= 100) {
      clearInterval(loadTick);
      setTimeout(() => loader.classList.add("is-done"), 300);
    }
  }, 120);

  /* ---------- Custom Cursor ---------- */
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  let mx = innerWidth / 2,
    my = innerHeight / 2,
    rx = mx,
    ry = my;

  if (matchMedia("(pointer: fine)").matches) {
    addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    });
    const ringLoop = () => {
      rx = lerp(rx, mx, 0.18);
      ry = lerp(ry, my, 0.18);
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(ringLoop);
    };
    ringLoop();

    addEventListener("mousedown", () => dot.classList.add("is-click"));
    addEventListener("mouseup", () => dot.classList.remove("is-click"));

    const hoverSel = "a, button, .filter, .chip, .float-nav__dot, .to-top, input, textarea, label";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverSel)) {
        dot.classList.add("is-hover");
        ring.classList.add("is-hover");
      }
      if (e.target.closest(".work, .skill-card, .svc, .stat, .tl-item__card, .contact__row")) {
        ring.classList.add("is-card");
      }
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverSel)) {
        dot.classList.remove("is-hover");
        ring.classList.remove("is-hover");
      }
      if (e.target.closest(".work, .skill-card, .svc, .stat, .tl-item__card, .contact__row")) {
        ring.classList.remove("is-card");
      }
    });
  }

  /* ---------- Ripple effect ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-ripple]");
    if (!el) return;
    const r = el.getBoundingClientRect();
    const span = document.createElement("span");
    const size = Math.max(r.width, r.height);
    span.className = "ripple";
    span.style.width = span.style.height = size + "px";
    span.style.left = e.clientX - r.left - size / 2 + "px";
    span.style.top = e.clientY - r.top - size / 2 + "px";
    el.appendChild(span);
    setTimeout(() => span.remove(), 600);
  });

  /* ---------- Scroll progress + back-to-top + active nav ---------- */
  const progress = $("#scrollProgress");
  const toTop = $("#toTop");
  const navDots = $$(".float-nav__dot");
  const sections = $$("main section");

  const onScroll = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
    progress.style.width = (scrolled * 100) + "%";
    toTop.classList.toggle("is-show", h.scrollTop > 600);

    let active = sections[0].id;
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= innerHeight * 0.4) active = s.id;
    });
    navDots.forEach((d) => d.classList.toggle("is-active", d.getAttribute("href") === "#" + active));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Reveal on scroll (IntersectionObserver) ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Skill bars (set width via JS) ---------- */
  $$(".skill-list i[data-level]").forEach((i) => {
    const lvl = i.getAttribute("data-level") + "%";
    i.style.setProperty("--lvl", lvl);
    // observe parent reveal to trigger
    const card = i.closest(".reveal");
    const obs = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          i.style.setProperty("--lvl", lvl);
          const after = i;
          after.style.position = "relative";
          // create inner fill
          const fill = document.createElement("span");
          fill.style.cssText = `position:absolute;inset:0;width:0;border-radius:100px;background:linear-gradient(90deg,var(--c-cyan),var(--c-eblue));box-shadow:0 0 8px var(--c-cyan);transition:width 1.2s var(--ease)`;
          i.appendChild(fill);
          requestAnimationFrame(() => (fill.style.width = lvl));
          obs.disconnect();
        }
      });
    });
    obs.observe(card);
  });

  /* ---------- Circular progress ---------- */
  $$(".circle[data-circle]").forEach((c) => {
    const val = +c.getAttribute("data-circle");
    const bar = $(".circle__bar", c);
    const num = $(".circle__label span", c);
    const C = 2 * Math.PI * 52;
    bar.style.strokeDasharray = C;
    bar.style.strokeDashoffset = C;
    const obs = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        bar.style.strokeDashoffset = C - (val / 100) * C;
        let n = 0;
        const step = () => {
          n += 2;
          if (n >= val) { num.textContent = val; return; }
          num.textContent = n;
          requestAnimationFrame(step);
        };
        step();
        obs.disconnect();
      });
    }, { threshold: 0.4 });
    obs.observe(c);
  });

  /* ---------- Counter animation ---------- */
  $$("[data-count]").forEach((el) => {
    const target = +el.getAttribute("data-count");
    const obs = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        let n = 0;
        const dur = 1600;
        const start = performance.now();
        const tick = (t) => {
          const p = clamp((t - start) / dur, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.disconnect();
      });
    }, { threshold: 0.5 });
    obs.observe(el);
  });

  /* ---------- Typing animation ---------- */
  const typed = $("#typed");
  const phrases = ["Web & App Developer", "Social Media Editor", "Youtube Program Editor", "Multimedia Design", "IoT & AI Enthusiast"];
  if (typed) {
    let pi = 0, ci = 0, deleting = false;
    const type = () => {
      const cur = phrases[pi];
      if (!deleting) {
        typed.textContent = cur.slice(0, ci++);
        if (ci > cur.length) { deleting = true; return setTimeout(type, 1600); }
      } else {
        typed.textContent = cur.slice(0, ci--);
        if (ci < 0) { deleting = false; pi = (pi + 1) % phrases.length; ci = 0; }
      }
      setTimeout(type, deleting ? 50 : 90);
    };
    type();
  }

  /* ---------- 3D Tilt + mouse-follow ---------- */
  if (!prefersReduced) {
    $$("[data-tilt]").forEach((el) => {
      const strength = el.classList.contains("work") ? 10 : 8;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${px * strength}deg) rotateX(${-py * strength}deg) translateY(-6px)`;
        el.style.setProperty("--mx", (px * 100 + 50) + "%");
        el.style.setProperty("--my", (py * 100 + 50) + "%");
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Parallax background on mouse ---------- */
  const blobs = $$(".bg__blob");
  if (!prefersReduced && matchMedia("(pointer: fine)").matches) {
    addEventListener("mousemove", (e) => {
      const px = e.clientX / innerWidth - 0.5;
      const py = e.clientY / innerHeight - 0.5;
      blobs.forEach((b, i) => {
        const f = (i + 1) * 14;
        b.style.translate = `${px * f}px ${py * f}px`;
      });
    });
  }

  /* ---------- Portfolio filter ---------- */
  const filters = $$(".filter");
  const works = $$(".work");
  filters.forEach((f) => {
    f.addEventListener("click", () => {
      filters.forEach((x) => x.classList.remove("is-active"));
      f.classList.add("is-active");
      const cat = f.getAttribute("data-filter");
      works.forEach((w) => {
        const show = cat === "all" || w.getAttribute("data-cat") === cat;
        w.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- Testimonial slider ---------- */
  const track = $("#sliderTrack");
  const dotsWrap = $("#sliderDots");
  if (track && dotsWrap) {
    const slides = $$(".slide", track);
    let idx = 0;
    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.addEventListener("click", () => go(i));
      dotsWrap.appendChild(b);
    });
    const dots = $$("button", dotsWrap);
    const go = (i) => {
      idx = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, j) => d.classList.toggle("is-active", j === idx));
    };
    go(0);
    let timer = setInterval(() => go(idx + 1), 5000);
    track.addEventListener("mouseenter", () => clearInterval(timer));
    track.addEventListener("mouseleave", () => (timer = setInterval(() => go(idx + 1), 5000)));
  }

  /* ---------- Contact form ---------- */
  const form = $("#contactForm");
  const note = $("#contactNote");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      note.style.color = "var(--c-cyan)";
      note.textContent = "Sending...";
      setTimeout(() => {
        note.textContent = "Thanks! Your message has been sent.";
        form.reset();
        setTimeout(() => (note.textContent = ""), 4000);
      }, 900);
    });
  }

  /* ---------- Year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Floating particles (canvas) ---------- */
  const canvas = $("#particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w, h, parts;
    const resize = () => {
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
      const count = Math.min(80, Math.floor(w / 18));
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        a: Math.random() * 0.5 + 0.2,
      }));
    };
    resize();
    addEventListener("resize", resize);
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34,211,238,${p.a})`;
        ctx.fill();
      });
      // connect close particles
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const dx = parts[i].x - parts[j].x;
          const dy = parts[i].y - parts[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 120) {
            ctx.strokeStyle = `rgba(34,211,238,${0.12 * (1 - d / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(parts[i].x, parts[i].y);
            ctx.lineTo(parts[j].x, parts[j].y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    };
    draw();
  }
})();

/* =========================================================
   PROJECT MODAL
   ========================================================= */
(() => {
  const overlay  = document.getElementById('projectModal');
  const closeBtn = document.getElementById('modalClose');
  const slider   = document.getElementById('modalSlider');
  const dotsWrap = document.getElementById('modalDots');
  const titleEl  = document.getElementById('modalTitle');
  const descEl   = document.getElementById('modalDesc');
  const stackEl  = document.getElementById('modalStack');
  const githubEl = document.getElementById('modalGithub');

  let currentImgs = [];
  let currentIdx  = 0;
  let autoTimer   = null;

  function goSlide(idx) {
    currentImgs.forEach((img, i) => img.classList.toggle('is-active', i === idx));
    dotsWrap.querySelectorAll('button').forEach((d, i) => d.classList.toggle('is-active', i === idx));
    currentIdx = idx;
  }

  function openModal(data) {
    // Reset
    slider.innerHTML = '';
    dotsWrap.innerHTML = '';
    stackEl.innerHTML = '';
    clearInterval(autoTimer);

    // Title & desc
    titleEl.textContent = data.title;
    descEl.textContent  = data.desc;

    // Stack badges
    data.stack.split(',').forEach(s => {
      const span = document.createElement('span');
      span.textContent = s.trim();
      stackEl.appendChild(span);
    });

    // GitHub link
    if (data.github) {
      githubEl.href = data.github;
      githubEl.classList.remove('is-hidden');
    } else {
      githubEl.classList.add('is-hidden');
    }

    // Images
    const imgList = data.imgs ? data.imgs.split(',') : [];
    currentImgs = imgList.map((src, i) => {
      const img = document.createElement('img');
      img.src = src.trim();
      img.alt = data.title + ' screenshot ' + (i + 1);
      if (i === 0) img.classList.add('is-active');
      slider.appendChild(img);
      return img;
    });

    // Dots
    if (imgList.length > 1) {
      imgList.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.setAttribute('aria-label', 'Slide ' + (i + 1));
        if (i === 0) btn.classList.add('is-active');
        btn.addEventListener('click', () => { goSlide(i); clearInterval(autoTimer); });
        dotsWrap.appendChild(btn);
      });
      autoTimer = setInterval(() => goSlide((currentIdx + 1) % imgList.length), 3000);
    }

    currentIdx = 0;
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
    clearInterval(autoTimer);
  }

  // Event delegation — tangkap semua klik chip
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;

    if (action === 'preview') {
      window.open(btn.dataset.url, '_blank', 'noopener');
    }

    if (action === 'detail-url') {
      window.open(btn.dataset.url, '_blank', 'noopener');
    }

    if (action === 'detail-modal') {
      // Cari github dari tombol Preview di card yang sama
      const card = btn.closest('.work');
      const previewBtn = card ? card.querySelector('[data-action="preview"]') : null;
      openModal({
        title:  btn.dataset.title,
        desc:   btn.dataset.desc,
        stack:  btn.dataset.stack,
        imgs:   btn.dataset.imgs,
        github: previewBtn ? previewBtn.dataset.url : null,
      });
    }
  });

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
})();
