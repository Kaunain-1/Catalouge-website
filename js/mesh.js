// Warped mesh grid — points are gently pulled toward the cursor, bending
// the grid lines like a gravity well (reference: stretched-wireframe art).
// Calm by design: slow lerp, subtle idle drift, pauses off-screen/hidden,
// and renders a single static frame under prefers-reduced-motion.

const SPACING = 48;
const LINE = "108, 92, 231"; // indigo-violet

export function initMesh(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  let w = 0, h = 0, points = [], cols = 0, rows = 0;
  let raf = 0, running = false, visible = true;
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  function build() {
    const rect = hero.getBoundingClientRect();
    w = Math.max(320, rect.width);
    h = Math.max(320, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / SPACING) + 2;
    rows = Math.ceil(h / SPACING) + 2;
    points = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        points.push({ hx: x * SPACING - SPACING / 2, hy: y * SPACING - SPACING / 2, x: 0, y: 0, warp: 0 });
      }
    }
    points.forEach((p) => { p.x = p.hx; p.y = p.hy; });
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    // Smooth-follow the pointer for a liquid, calm warp
    mouse.x += (mouse.tx - mouse.x) * 0.07;
    mouse.y += (mouse.ty - mouse.y) * 0.07;

    const drift = reduced ? 0 : 1;
    for (const p of points) {
      const dx = mouse.x - p.hx, dy = mouse.y - p.hy;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = Math.exp(-dist / 190) * 30; // gravity well
      const idleX = drift * Math.sin(t / 1800 + p.hx * 0.012 + p.hy * 0.008) * 1.6;
      const idleY = drift * Math.cos(t / 2100 + p.hy * 0.01) * 1.6;
      p.x = p.hx + (dx / dist) * pull + idleX;
      p.y = p.hy + (dy / dist) * pull + idleY;
      p.warp = pull / 30;
    }

    const at = (c, r) => points[r * cols + c];
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p = at(c, r);
        if (c < cols - 1) {
          const q = at(c + 1, r);
          const a = 0.07 + Math.max(p.warp, q.warp) * 0.38;
          ctx.strokeStyle = `rgba(${LINE},${a.toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        if (r < rows - 1) {
          const q = at(c, r + 1);
          const a = 0.07 + Math.max(p.warp, q.warp) * 0.38;
          ctx.strokeStyle = `rgba(${LINE},${a.toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        if (p.warp > 0.12) {
          ctx.fillStyle = `rgba(${LINE},${(p.warp * 0.5).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(${LINE},${Math.min(1, p.warp * 1.1).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  function loop(t) {
    if (!running) return;
    frame(t);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduced) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    mouse.tx = e.clientX - r.left;
    mouse.ty = e.clientY - r.top;
  }
  function onLeave() { mouse.tx = -9999; mouse.ty = -9999; }

  build();
  if (reduced) {
    // One static, gently warped frame centered in the hero
    mouse.x = mouse.tx = w / 2;
    mouse.y = mouse.ty = h / 2;
    frame(0);
    return () => {};
  }

  const ro = new ResizeObserver(() => { build(); });
  ro.observe(hero);
  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !document.hidden) start(); else stop();
  }, { threshold: 0.05 });
  io.observe(hero);

  const onVis = () => { if (document.hidden) stop(); else if (visible) start(); };
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("pointerleave", onLeave);
  start();

  return () => {
    stop();
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", onLeave);
  };
}
