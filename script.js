// Year
document.getElementById("year").textContent = new Date().getFullYear();

// Looping typewriter intro animation (respects prefers-reduced-motion)
(function initIntroTypewriter() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const line1El = document.querySelector(".reveal-line-1");
  const line2El = document.querySelector(".reveal-line-2 em") || document.querySelector(".reveal-line-2");
  if (!line1El || !line2El) return;

  const text1 = line1El.textContent.trim();
  const text2 = line2El.textContent.trim();
  const cursor = document.createElement("span");
  cursor.className = "typing-cursor";

  function runCycle() {
    line1El.textContent = "";
    line2El.textContent = "";
    line1El.appendChild(cursor);

    let i = 0;
    function typeLine1() {
      if (i < text1.length) {
        cursor.before(text1[i++]);
        setTimeout(typeLine1, 36);
      } else {
        setTimeout(() => {
          cursor.remove();
          line2El.appendChild(cursor);
          let j = 0;
          function typeLine2() {
            if (j < text2.length) {
              cursor.before(text2[j++]);
              setTimeout(typeLine2, 40);
            } else {
              // Hold the completed headline, then loop smoothly
              setTimeout(runCycle, 3800);
            }
          }
          typeLine2();
        }, 280);
      }
    }
    setTimeout(typeLine1, 180);
  }

  runCycle();
})();

// Live Abu Dhabi (GST, UTC+4) clock
const timeEl = document.getElementById("local-time");
function updateClock() {
  if (!timeEl) return;
  try {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dubai",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    timeEl.textContent = `${fmt.format(new Date())} GST`;
  } catch {
    timeEl.textContent = "UTC+4";
  }
}
updateClock();
setInterval(updateClock, 30000);

// Safe GA4 custom event helper
function trackEvent(name, params) {
  if (typeof window.gtag === "function") {
    window.gtag("event", name, params || {});
  }
}

// Theme toggle (persisted, no-flash handled in <head>)
function toggleTheme() {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {}
  trackEvent("toggle_theme", { theme: next });
}
document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);

// Copy email button
const copyBtn = document.getElementById("copy-email");
copyBtn?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("farhanlatheefkt@gmail.com");
    copyBtn.textContent = "Copied";
    trackEvent("copy_email");
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1800);
  } catch {
    copyBtn.textContent = "Select email";
  }
});

// Cursor-following spotlight on .spot cards
if (!window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll(".spot").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

// Project filter pills
const projectBtns = document.querySelectorAll("[data-project-filter]");
const projectCards = document.querySelectorAll("#project-list .project-card");
projectBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.projectFilter;
    projectBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    projectCards.forEach((card) => {
      const show = filter === "all" || card.dataset.kind === filter;
      card.hidden = !show;
    });
  });
});

// Tech stack filter pills
const stackBtns = document.querySelectorAll("[data-stack-filter]");
const stackChips = document.querySelectorAll("#stack-chips .stack-chip");
stackBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.stackFilter;
    stackBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    stackChips.forEach((chip) => {
      const show = filter === "all" || chip.dataset.group === filter;
      chip.hidden = !show;
    });
    trackEvent("filter_stack", { category: filter });
  });
});

// Horizontal video carousel buttons
const videoRow = document.getElementById("video-row");
document.querySelectorAll("[data-video-scroll]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!videoRow) return;
    const dir = Number(btn.dataset.videoScroll);
    const card = videoRow.querySelector(".video-card");
    const step = card ? card.getBoundingClientRect().width + 12 : 262;
    videoRow.scrollBy({ left: dir * step, behavior: "smooth" });
  });
});

// Scroll-spy active nav item
const navLinks = document.querySelectorAll("[data-nav]");
const spySections = [
  ["home", "home"],
  ["about", "home"],
  ["projects", "projects"],
  ["freelance-projects", "projects"],
  ["personal-projects", "projects"],
  ["experience", "experience"],
  ["education", "experience"],
  ["stack", "experience"],
  ["github", "experience"],
  ["videos", "videos"],
  ["writing", "videos"],
  ["contact", "contact"],
];
let raf = 0;
function updateSpy() {
  raf = 0;
  let active = "home";
  for (const [id, nav] of spySections) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) {
      active = nav;
    }
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    active = "contact";
  }
  if (window.scrollY < 8) active = "home";
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === active);
  });
}
window.addEventListener("scroll", () => {
  if (!raf) raf = requestAnimationFrame(updateSpy);
}, { passive: true });
window.addEventListener("resize", updateSpy);
updateSpy();

// GitHub contribution graph (matches Quietfolio's live fetch)
const ghGraph = document.getElementById("gh-graph");
const ghTotal = document.getElementById("gh-total");
const shade = ["var(--chip)", "#0e4429", "#006d32", "#26a641", "#39d353"];
fetch("https://github-contributions-api.jogruber.de/v4/muhammadfarhankt?y=last")
  .then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  })
  .then((data) => {
    const days = data.contributions || [];
    const grid = document.createElement("div");
    grid.className = "gh-grid";
    for (let i = 0; i < days.length; i += 7) {
      const week = document.createElement("div");
      week.className = "gh-week";
      for (const d of days.slice(i, i + 7)) {
        const cell = document.createElement("span");
        cell.className = "gh-day";
        cell.title = `${d.count} on ${d.date}`;
        cell.style.background = shade[d.level] || shade[0];
        week.appendChild(cell);
      }
      grid.appendChild(week);
    }
    ghGraph?.appendChild(grid);
    const total = data.total?.lastYear;
    if (ghTotal && typeof total === "number") {
      ghTotal.textContent = `${total} contributions in the last year`;
      ghGraph?.setAttribute("aria-label", `GitHub contribution graph: ${total} contributions in the last year`);
    }
  })
  .catch(() => {
    if (ghTotal) {
      ghTotal.innerHTML = '<a href="https://github.com/muhammadfarhankt" target="_blank" rel="noreferrer">View activity on GitHub ↗</a>';
    }
  });

// Command Palette (⌘K / Ctrl+K)
const cmdBackdrop = document.getElementById("cmd-backdrop");
const cmdInput = document.getElementById("cmd-input");
const cmdList = document.getElementById("cmd-list");
const commands = [
  { label: "Home", type: "Section", action: () => location.hash = "#home" },
  { label: "About", type: "Section", action: () => location.hash = "#about" },
  { label: "Products I worked on", type: "Section", action: () => location.hash = "#projects" },
  { label: "Freelance Projects", type: "Section", action: () => location.hash = "#freelance-projects" },
  { label: "Personal Projects", type: "Section", action: () => location.hash = "#personal-projects" },
  { label: "Experience & Education", type: "Section", action: () => location.hash = "#experience" },
  { label: "Tech Stack", type: "Section", action: () => location.hash = "#stack" },
  { label: "GitHub Activity", type: "Section", action: () => location.hash = "#github" },
  { label: "Videos (Tech Doctor Malayalam)", type: "Section", action: () => location.hash = "#videos" },
  { label: "Writing & Community", type: "Section", action: () => location.hash = "#writing" },
  { label: "Contact", type: "Section", action: () => location.hash = "#contact" },
  { label: "Hibah", type: "Product", action: () => window.open("https://hibah.co.in/", "_blank", "noreferrer") },
  { label: "PumpOS", type: "Product", action: () => window.open("https://pumpos.app/", "_blank", "noreferrer") },
  { label: "Nafid POS", type: "Product", action: () => window.open("https://nafid.emirateswebfusion.com/", "_blank", "noreferrer") },
  { label: "SpeedType Dash", type: "Product", action: () => window.open("https://speedtype-dash.vercel.app/s/speedtype-main", "_blank", "noreferrer") },
  { label: "Empire Trading International", type: "Freelance · Beta", action: () => window.open("https://empire-trading-pi.vercel.app/", "_blank", "noreferrer") },
  { label: "Darul Qur'an Academy Calicut", type: "Freelance · Beta", action: () => window.open("https://darul-quran.farhankt3.workers.dev/", "_blank", "noreferrer") },
  { label: "Yaz Dental Clinic", type: "Freelance", action: () => window.open("https://yaz-dental-clinic-dubai.vercel.app/", "_blank", "noreferrer") },
  { label: "Kufu Matrimony", type: "Personal · Beta", action: () => window.open("https://kufu-test.indiasouthcentral.cloudapp.azure.com/app/discover", "_blank", "noreferrer") },
  { label: "Ahdaaf-Fi", type: "Binance Hackathon", action: () => window.open("https://ahdaaf-fi-beta.vercel.app/", "_blank", "noreferrer") },
  { label: "Toggle Dark / Light Theme", type: "Action", action: toggleTheme },
  { label: "GitHub", type: "Link", action: () => window.open("https://github.com/muhammadfarhankt", "_blank", "noreferrer") },
  { label: "LinkedIn", type: "Link", action: () => window.open("https://www.linkedin.com/in/muhammadfarhankt/", "_blank", "noreferrer") },
  { label: "LeetCode", type: "Link", action: () => window.open("https://leetcode.com/u/muhammadfarhankt/", "_blank", "noreferrer") },
  { label: "YouTube — @TechDoctorMalayalam", type: "Link", action: () => window.open("https://www.youtube.com/@TechDoctorMalayalam", "_blank", "noreferrer") },
  { label: "Instagram — @techdoctormalayalam", type: "Link", action: () => window.open("https://www.instagram.com/techdoctormalayalam", "_blank", "noreferrer") },
];

let filtered = commands;
let selectedIdx = 0;

function renderCmds() {
  if (!cmdList) return;
  cmdList.innerHTML = "";
  if (!filtered.length) {
    cmdList.innerHTML = '<li class="cmd-empty">No matches found</li>';
    return;
  }
  filtered.forEach((cmd, i) => {
    const li = document.createElement("li");
    li.className = "cmd-item" + (i === selectedIdx ? " selected" : "");
    li.setAttribute("role", "option");
    li.innerHTML = `<span>${cmd.label}</span><span class="cmd-item-type">${cmd.type}</span>`;
    li.addEventListener("click", () => {
      closeCmd();
      cmd.action();
    });
    cmdList.appendChild(li);
  });
}

function openCmd() {
  if (!cmdBackdrop || !cmdInput) return;
  cmdBackdrop.hidden = false;
  cmdInput.value = "";
  filtered = commands;
  selectedIdx = 0;
  renderCmds();
  cmdInput.focus();
  trackEvent("open_command_palette");
}

function closeCmd() {
  if (cmdBackdrop) cmdBackdrop.hidden = true;
}

document.getElementById("cmd-open")?.addEventListener("click", openCmd);
cmdBackdrop?.addEventListener("click", (e) => {
  if (e.target === cmdBackdrop) closeCmd();
});
cmdInput?.addEventListener("input", () => {
  const q = cmdInput.value.trim().toLowerCase();
  filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.type.toLowerCase().includes(q));
  selectedIdx = 0;
  renderCmds();
});
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdBackdrop?.hidden) openCmd();
    else closeCmd();
    return;
  }
  if (!cmdBackdrop || cmdBackdrop.hidden) return;
  if (e.key === "Escape") {
    closeCmd();
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    selectedIdx = (selectedIdx + 1) % Math.max(filtered.length, 1);
    renderCmds();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    selectedIdx = (selectedIdx - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1);
    renderCmds();
  } else if (e.key === "Enter" && filtered[selectedIdx]) {
    e.preventDefault();
    const cmd = filtered[selectedIdx];
    closeCmd();
    cmd.action();
  }
});

// Quietfolio-style pixel cursor trail + focus reticle + click/tap sparks
// Fine pointers get full reticle + spotlight + trail + burst; touch devices get smooth pixel trail + tap burst
(function initCursorFx() {
  const canvas = document.getElementById("cursor-fx");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isFinePointer = window.matchMedia("(pointer: fine)").matches;
  const PX = 6;
  const TRAIL_MS = 650;
  let w = 0;
  let h = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const dots = [];
  const sparks = [];
  const mouse = { x: -100, y: -100, inside: false, hot: false, rect: null };
  const ring = { x: -100, y: -100, w: 12, h: 12, a: 0 };
  let last = null;
  let rafId = 0;
  let running = false;
  let hueShift = 0;
  let lastMove = 0;

  const isLight = () => document.documentElement.dataset.theme === "light";
  const color = (hue, a) => (isLight() ? `hsla(${hue}, 80%, 42%, ${a})` : `hsla(${hue}, 95%, 66%, ${a})`);
  const start = () => {
    if (!running) {
      running = true;
      rafId = requestAnimationFrame(frame);
    }
  };

  function addDots(x0, y0, x1, y1, now) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / PX));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const gx = Math.round((x0 + (x1 - x0) * t) / PX) * PX;
      const gy = Math.round((y0 + (y1 - y0) * t) / PX) * PX;
      const prev = dots[dots.length - 1];
      if (prev && prev.x === gx && prev.y === gy) continue;
      hueShift = (hueShift + 2.2) % 360;
      dots.push({ x: gx, y: gy, born: now, hue: 200 + 70 * (0.5 + 0.5 * Math.sin(hueShift / 28)) });
    }
  }

  function bracket(cx, cy, hw, hh, arm) {
    const x0 = cx - hw;
    const x1 = cx + hw;
    const y0 = cy - hh;
    const y1 = cy + hh;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + arm); ctx.lineTo(x0, y0); ctx.lineTo(x0 + arm, y0);
    ctx.moveTo(x1 - arm, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + arm);
    ctx.moveTo(x1, y1 - arm); ctx.lineTo(x1, y1); ctx.lineTo(x1 - arm, y1);
    ctx.moveTo(x0 + arm, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - arm);
    ctx.stroke();
  }

  function frame(now) {
    ctx.clearRect(0, 0, w, h);
    const light = isLight();
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";

    // Soft spotlight glow (fine pointers only)
    if (isFinePointer && mouse.inside) {
      const g = ctx.createRadialGradient(ring.x, ring.y, 0, ring.x, ring.y, 190);
      g.addColorStop(0, light ? "rgba(60,90,220,0.07)" : "rgba(110,140,255,0.10)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(ring.x - 190, ring.y - 190, 380, 380);
    }

    // Pixel trail
    while (dots.length && now - dots[0].born > TRAIL_MS) dots.shift();
    for (const d of dots) {
      const life = 1 - (now - d.born) / TRAIL_MS;
      const s = PX * (0.35 + 0.65 * life);
      ctx.fillStyle = color(d.hue, Math.pow(life, 1.4) * 0.9);
      ctx.fillRect(d.x - s / 2, d.y - s / 2, s, s);
    }

    // Click sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      const age = now - p.born;
      if (age > p.ttl) {
        sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.vx *= 0.985;
      const life = 1 - age / p.ttl;
      const s = Math.max(2, Math.round((PX * 0.7 * life) / 2) * 2);
      ctx.fillStyle = color(p.hue, life);
      ctx.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, s, s);
    }

    // Focus reticle (fine pointers only)
    if (isFinePointer) {
      ctx.globalCompositeOperation = "source-over";
      const tx = mouse.hot && mouse.rect ? mouse.rect.left + mouse.rect.width / 2 : mouse.x;
      const ty = mouse.hot && mouse.rect ? mouse.rect.top + mouse.rect.height / 2 : mouse.y;
      const tw = mouse.hot && mouse.rect ? mouse.rect.width / 2 + 6 : 11;
      const th = mouse.hot && mouse.rect ? mouse.rect.height / 2 + 6 : 11;
      const k = mouse.hot ? 0.28 : 0.35;
      ring.x += (tx - ring.x) * k;
      ring.y += (ty - ring.y) * k;
      ring.w += (tw - ring.w) * 0.25;
      ring.h += (th - ring.h) * 0.25;
      ring.a += ((mouse.inside ? 1 : 0) - ring.a) * 0.2;

      if (ring.a > 0.02) {
        ctx.lineWidth = 1.5;
        ctx.lineCap = "square";
        ctx.strokeStyle = light ? `rgba(10,10,10,${0.7 * ring.a})` : `rgba(245,245,244,${0.85 * ring.a})`;
        bracket(ring.x, ring.y, ring.w, ring.h, Math.min(6, ring.w, ring.h));
        if (!mouse.hot) {
          ctx.fillStyle = light ? `rgba(10,10,10,${ring.a})` : `rgba(245,245,244,${ring.a})`;
          ctx.fillRect(mouse.x - 1, mouse.y - 1, 2, 2);
        }
      }

      const settled = Math.abs(tx - ring.x) < 0.3 && Math.abs(ty - ring.y) < 0.3 && Math.abs(tw - ring.w) < 0.3;
      const idle = !dots.length && !sparks.length && settled && (!mouse.inside ? ring.a < 0.03 : now - lastMove > 1500);
      if (idle) {
        running = false;
        if (!mouse.inside) ctx.clearRect(0, 0, w, h);
        return;
      }
    } else if (!dots.length && !sparks.length) {
      running = false;
      ctx.clearRect(0, 0, w, h);
      return;
    }
    rafId = requestAnimationFrame(frame);
  }

  function spawnBurst(x, y, now) {
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      const sp = 1.2 + Math.random() * 2.6;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        born: now,
        ttl: 450 + Math.random() * 300,
        hue: 190 + Math.random() * 100,
      });
    }
    ring.w = 6;
    ring.h = 6;
    start();
  }

  window.addEventListener("pointermove", (e) => {
    const now = performance.now();
    const isTouch = e.pointerType === "touch";
    if (!isTouch) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.inside = true;
      lastMove = now;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const target = el?.closest("a, button, [role='button'], input, summary") || null;
      mouse.hot = !!target;
      mouse.rect = target ? target.getBoundingClientRect() : null;
    }
    if (last) addDots(last.x, last.y, e.clientX, e.clientY, now);
    last = { x: e.clientX, y: e.clientY };
    start();
  }, { passive: true });

  window.addEventListener("pointerdown", (e) => {
    const now = performance.now();
    last = { x: e.clientX, y: e.clientY };
    spawnBurst(e.clientX, e.clientY, now);
  }, { passive: true });

  window.addEventListener("pointerup", () => {
    if (!isFinePointer) last = null;
  }, { passive: true });

  window.addEventListener("pointercancel", () => {
    last = null;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    const t = e.touches[0];
    if (!t) return;
    const now = performance.now();
    if (last) addDots(last.x, last.y, t.clientX, t.clientY, now);
    last = { x: t.clientX, y: t.clientY };
    start();
  }, { passive: true });

  window.addEventListener("touchend", () => {
    last = null;
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => {
    mouse.inside = false;
    last = null;
    start();
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(rafId);
    }
  });
})();
