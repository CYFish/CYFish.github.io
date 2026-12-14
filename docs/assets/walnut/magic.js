function remember(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function recall(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
const autoPlay = document.getElementById("walnut-auto"),
  canvas = document.getElementById("walnut-magic"),
  localCtx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const localDuration = 1.9;
autoPlay.checked = !reduced.matches && recall("walnut.auto") !== "false";
let trailTimer,
  trailFrame,
  localTimer,
  frame,
  playing = false,
  last = "";
function targets() {
  return Array.from(
    document
      .getElementById("walnut-library")
      .querySelectorAll(
        '[data-item="castle"],[data-item="landscape"],[data-item="paperweight"]',
      ),
  );
}
function stopMagic() {
  stopTrail();
  stopLocal();
}
function stopLocal() {
  cancelAnimationFrame(frame);
  localCtx.clearRect(0, 0, canvas.width, canvas.height);
  playing = false;
}
function clearTimers() {
  clearTimeout(trailTimer);
  clearTimeout(localTimer);
}
function canPlayMagic() {
  return active && autoPlay.checked && !document.hidden;
}
function scheduleTrail() {
  if (!canPlayMagic()) return;
  trailTimer = setTimeout(
    () => {
      if (!playTrail()) scheduleTrail();
    },
    3000 + Math.random() * 2000,
  );
}
function scheduleMagic() {
  clearTimers();
  if (!canPlayMagic()) return;
  function nextLocal() {
    localTimer = setTimeout(
      () => {
        playMagic(false);
        nextLocal();
      },
      2400 + Math.random() * 600,
    );
  }
  scheduleTrail();
  nextLocal();
}
autoPlay.onchange = () => {
  remember("walnut.auto", autoPlay.checked);
  stopMagic();
  scheduleMagic();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopMagic();
    clearTimers();
  } else scheduleMagic();
});
window.addEventListener("resize", () => {
  const trailWasPlaying = trailFrame !== undefined;
  stopMagic();
  if (trailWasPlaying) scheduleTrail();
});
function glow(x, y, r, c, a, ctx = localCtx) {
  if (a <= 0) return;
  ctx.globalAlpha = Math.min(1, a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(0.28, c + "99");
  g.addColorStop(1, c + "00");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function star(x, y, r, c, a, ctx = localCtx) {
  if (a <= 0) return;
  glow(x, y, 2.5 * r, c, a * 0.55, ctx);
  ctx.globalAlpha = Math.min(1, a);
  ctx.fillStyle = "#fff9dc";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    let angle = (i * Math.PI) / 4,
      radius = i % 2 ? r * 0.21 : r;
    ctx.lineTo(
      x + Math.cos(angle) * radius * 0.82,
      y + Math.sin(angle) * radius,
    );
  }
  ctx.closePath();
  ctx.fill();
}
function playMagic(manual) {
  const ctx = localCtx;
  if (
    document.hidden ||
    document.querySelector("dialog[open]") ||
    (!manual && playing)
  )
    return;
  let list = targets(),
    visible = list.filter((b) => {
      let r = b.getBoundingClientRect();
      return r.top > 0 && r.bottom < innerHeight;
    });
  if (!manual && !visible.length) return;
  if (!manual) list = visible;
  if (!list.length) return;
  stopLocal();
  let target =
    list[(list.findIndex((b) => b.dataset.item === last) + 1) % list.length];
  last = target.dataset.item;
  if (manual && !visible.includes(target))
    target.scrollIntoView({ block: "center", behavior: "instant" });
  let img = target.querySelector("img"),
    type = last,
    scale = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  let start = performance.now();
  playing = true;
  function render(now) {
    const elapsed = (now - start) / 1000;
    if (elapsed > localDuration || !img.isConnected) {
      stopLocal();
      return;
    }
    // Keep the existing animation phases within the shorter playback time.
    const t = elapsed * (4.3 / localDuration);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    let { x, y, width: w, height: h } = img.getBoundingClientRect(),
      s = Math.max(0.7, w / 150),
      tau = Math.PI * 2;
    if (!w || !h) {
      stopLocal();
      return;
    }
    let pulse = (delay, duration) =>
      Math.sin(Math.PI * Math.max(0, Math.min(1, (t - delay) / duration))) ** 2;
    if (type === "castle") {
      [
        [0.246, 0.744],
        [0.311, 0.744],
        [0.474, 0.61],
        [0.648, 0.65],
        [0.47, 0.4],
        [0.787, 0.806],
      ].forEach(([u, v], i) => {
        let a = pulse(0.12 + i * 0.28, 2.66);
        glow(x + w * u, y + h * v, w * 0.098, "#ffae39", a * 0.93);
        ctx.globalAlpha = a;
        ctx.fillStyle = "#ffce68";
        ctx.beginPath();
        ctx.ellipse(x + w * u, y + h * v, w * 0.014, h * 0.041, 0, 0, tau);
        ctx.fill();
      });
    } else if (type === "landscape") {
      for (let i = 0; i < 18; i++) {
        let a = pulse(0.15 + i * 0.095, 2.32),
          v = 0.627 + i * 0.009,
          u = 0.665 + 0.09 * Math.sin(i * 11) + 0.026 * Math.cos(i + 3 * t);
        ctx.globalAlpha = a * 0.84;
        ctx.fillStyle = i % 3 ? "#ffe6a1" : "#fffde1";
        ctx.beginPath();
        ctx.ellipse(
          x + w * u,
          y + h * v,
          (0.012 + 0.041 * Math.abs(Math.cos(i + t * 2))) * w,
          s * 0.62,
          0,
          0,
          tau,
        );
        ctx.fill();
      }
      glow(
        x + w * 0.68,
        y + h * 0.64,
        w * 0.14,
        "#ffdb8d",
        pulse(0.44, 3.2) * 0.42,
      );
    } else {
      [
        [0.47, 0.57],
        [0.45, 0.379],
        [0.59, 0.3],
        [0.735, 0.439],
        [0.66, 0.604],
      ].forEach(([u, v], i) =>
        star(
          x + w * u,
          y + h * v,
          w * 0.084,
          "#ffe29c",
          pulse(0.15 + i * 0.51, 1.45),
        ),
      );
      glow(
        x + 0.33 * w,
        y + 0.47 * h,
        w * 0.27,
        "#ffd77c",
        pulse(0.36, 3.6) * 0.35,
      );
    }
    frame = requestAnimationFrame(render);
  }
  frame = requestAnimationFrame(render);
}
const trail = document.getElementById("walnut-trail"),
  pen = trail.getContext("2d");
function stopTrail() {
  cancelAnimationFrame(trailFrame);
  trailFrame = undefined;
  pen.clearRect(0, 0, trail.width, trail.height);
}
// Sample by arc length so the comet never stalls at a turn.
function ribbon(width, height, rows) {
  const pts = [],
    lengths = [];
  let length = 0;
  for (let i = 0; i <= rows * 120; i++) {
    const v = i / (rows * 120),
      phase = v * rows * Math.PI;
    const x = width * (0.5 - 0.467 * Math.cos(phase));
    const y =
      height * (0.945 - 0.89 * v + (0.096 * Math.sin(phase * 2)) / rows);
    if (i) length += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    lengths.push(length);
    pts.push([x, y]);
  }
  return (u) => {
    let lo = 0,
      hi = pts.length - 1,
      dist = Math.max(0, Math.min(1, u)) * length;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (lengths[mid] < dist) lo = mid;
      else hi = mid;
    }
    const f = (dist - lengths[lo]) / (lengths[hi] - lengths[lo]);
    return [0, 1].map((i) => pts[lo][i] * (1 - f) + pts[hi][i] * f);
  };
}
function playTrail() {
  const shelf = document.getElementById("walnut-shelves"),
    rows = shelf.children.length;
  const rect = shelf.getBoundingClientRect();
  if (
    !rows ||
    !rect.width ||
    rect.top >= innerHeight ||
    rect.bottom <= 0 ||
    document.querySelector("dialog[open]")
  )
    return false;
  const scale = Math.min(devicePixelRatio, 2),
    s = Math.max(0.7, Math.min(1.28, rect.width / 680));
  trail.width = innerWidth * scale;
  trail.height = innerHeight * scale;
  trail.style.width = innerWidth + "px";
  trail.style.height = innerHeight + "px";
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  pen.globalCompositeOperation = "lighter";
  const duration = rows;
  const particleTail = 0.9;
  const particlesPerSecond = 210;
  const pt = ribbon(rect.width, rect.height, rows);
  const dust = Array.from({ length: duration * particlesPerSecond }, (_, i) => [
    (i + Math.random()) / particlesPerSecond,
    Math.random() - 0.5,
    Math.random(),
    Math.random(),
  ]);
  const start = performance.now();
  function render(now) {
    const t = (now - start) / 1000;
    if (t >= duration + particleTail) {
      stopTrail();
      scheduleTrail();
      return;
    }
    const box = shelf.getBoundingClientRect();
    pen.clearRect(0, 0, innerWidth, innerHeight);
    pen.save();
    pen.translate(box.left, box.top);
    const fade = (time) =>
      Math.max(0, Math.min(1, time * 2.6, (duration - time) * 2.6));
    for (let i = 0; i < 90; i++) {
      let time = t - i * 0.009;
      if (time <= 0 || time > duration) continue;
      let p = pt(time / duration),
        q = pt((time - 0.009) / duration),
        a = (1 - i / 90) ** 2 * fade(time);
      pen.globalAlpha = a * 0.78;
      pen.lineCap = "round";
      pen.strokeStyle = "#fff0ad";
      pen.lineWidth = 1.8 * s * (1 - i / 94);
      pen.beginPath();
      pen.moveTo(...p);
      pen.lineTo(...q);
      pen.stroke();
      glow(...p, 8 * s, "#ffc972", a * 0.19, pen);
    }
    if (t < duration) star(...pt(t / duration), 9 * s, "#ffcf79", fade(t), pen);
    const firstParticle = Math.max(0, Math.floor((t - particleTail) * particlesPerSecond));
    const endParticle = Math.min(dust.length, Math.ceil(t * particlesPerSecond));
    for (let i = firstParticle; i < endParticle; i++) {
      const [birth, v, r, z] = dust[i];
      const age = (t - birth) / (0.4 + (particleTail - 0.4) * z);
      if (age < 0 || age > 1) continue;
      let [px, py] = pt(birth / duration),
        a =
          Math.sin(Math.PI * age) ** 0.8 *
          (0.64 + 0.36 * Math.cos(13 * age + z * 12)) *
          fade(birth);
      star(
        px + v * age * 43 * s,
        py + (v * (12 + age * 79) + age * age * 32) * s,
        (0.68 + 3.3 * r * r) * s,
        z > 0.8 ? "#caeaff" : "#ffdf92",
        a,
        pen,
      );
    }
    pen.restore();
    trailFrame = requestAnimationFrame(render);
  }
  trailFrame = requestAnimationFrame(render);
  return true;
}
let active = false;
export function setActive(enabled) {
  if (enabled === active) return;
  active = enabled;
  clearTimers();
  stopMagic();
  if (active) scheduleMagic();
}
reduced.onchange = () => {
  if (reduced.matches) {
    autoPlay.checked = false;
    clearTimers();
    stopMagic();
  }
};
