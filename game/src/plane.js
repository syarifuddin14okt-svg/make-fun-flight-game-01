// plane.js: the jet itself, drawn as flat vector art on the canvas — a
// swept-wing interceptor with a glass canopy, twin tails and a lit
// afterburner — plus the soft shadow it throws on the ground below.

export function drawJet(ctx, x, y, size, roll, afterburner) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(roll);
  ctx.scale(size, size);
  // Afterburner flame, drawn first so the fuselage sits over its root.
  if (afterburner > 0) {
    const flick = 0.85 + Math.random() * 0.3;
    const flame = ctx.createLinearGradient(0, 0, 0, 1.15 * flick * afterburner);
    flame.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
    flame.addColorStop(0.5, 'rgba(255, 150, 50, 0.85)');
    flame.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-0.10, 0.52);
    ctx.lineTo(0.10, 0.52);
    ctx.lineTo(0, 0.52 + 1.15 * flick * afterburner);
    ctx.closePath();
    ctx.fill();
  }
  // Main wings: swept back, light grey on top, darker beneath.
  ctx.fillStyle = '#b9c4cf';
  ctx.beginPath();
  ctx.moveTo(-0.08, -0.05);
  ctx.lineTo(-1.05, 0.42);
  ctx.lineTo(-0.98, 0.55);
  ctx.lineTo(-0.05, 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0.08, -0.05);
  ctx.lineTo(1.05, 0.42);
  ctx.lineTo(0.98, 0.55);
  ctx.lineTo(0.05, 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8b98a6';
  ctx.beginPath();
  ctx.moveTo(-1.05, 0.42);
  ctx.lineTo(-0.98, 0.55);
  ctx.lineTo(-0.55, 0.47);
  ctx.lineTo(-0.85, 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1.05, 0.42);
  ctx.lineTo(0.98, 0.55);
  ctx.lineTo(0.55, 0.47);
  ctx.lineTo(0.85, 0.36);
  ctx.closePath();
  ctx.fill();
  // Twin tail fins.
  ctx.fillStyle = '#a7b2be';
  ctx.beginPath();
  ctx.moveTo(-0.10, 0.30);
  ctx.lineTo(-0.30, 0.62);
  ctx.lineTo(-0.16, 0.62);
  ctx.lineTo(-0.02, 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0.10, 0.30);
  ctx.lineTo(0.30, 0.62);
  ctx.lineTo(0.16, 0.62);
  ctx.lineTo(0.02, 0.34);
  ctx.closePath();
  ctx.fill();
  // Fuselage: a long tapered body, pale on top, shadowed underneath.
  const body = ctx.createLinearGradient(-0.16, 0, 0.16, 0);
  body.addColorStop(0, '#7e8b99');
  body.addColorStop(0.45, '#e8edf2');
  body.addColorStop(1, '#7e8b99');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -0.78);
  ctx.quadraticCurveTo(0.14, -0.30, 0.15, 0.28);
  ctx.quadraticCurveTo(0.15, 0.55, 0, 0.58);
  ctx.quadraticCurveTo(-0.15, 0.55, -0.15, 0.28);
  ctx.quadraticCurveTo(-0.14, -0.30, 0, -0.78);
  ctx.fill();
  // Canopy: a glass teardrop with a bright glint.
  ctx.fillStyle = '#274b6d';
  ctx.beginPath();
  ctx.moveTo(0, -0.62);
  ctx.quadraticCurveTo(0.09, -0.38, 0.07, -0.12);
  ctx.quadraticCurveTo(0, -0.05, -0.07, -0.12);
  ctx.quadraticCurveTo(-0.09, -0.38, 0, -0.62);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 225, 255, 0.9)';
  ctx.beginPath();
  ctx.ellipse(-0.025, -0.42, 0.018, 0.075, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Wingtip lights: red port, green starboard, always lit.
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(-1.02, 0.48, 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#35e05a';
  ctx.beginPath();
  ctx.arc(1.02, 0.48, 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The jet's shadow on the ground: a soft dark ellipse that shrinks and
// fades as the plane climbs, which sells the altitude at a glance.
export function drawPlaneShadow(ctx, sx, sy, scale, altitude) {
  const alpha = Math.max(0.05, 0.30 - altitude * 0.0011);
  const rx = Math.max(8, 46 * scale);
  const ry = Math.max(3, 12 * scale);
  ctx.fillStyle = `rgba(10, 20, 30, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
