// hud.js: everything the pilot reads — altitude, speed and heading in
// big lit figures, a throttle bar, ring pips, and (in cockpit view) a
// full instrument panel: artificial horizon, altimeter tape, airspeed
// tape and a compass strip. All canvas-drawn, no images.

import { clamp, lerp } from './random.js';

function panel(ctx, x, y, w, h, radius = 10) {
  ctx.fillStyle = 'rgba(8, 14, 22, 0.72)';
  ctx.strokeStyle = 'rgba(120, 200, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
}

function litText(ctx, text, x, y, size, color = '#d8f4ff', align = 'left') {
  ctx.font = `700 ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(80, 200, 255, 0.8)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
}

function smallText(ctx, text, x, y, size = 11, color = '#9fc6dd', align = 'left') {
  ctx.font = `600 ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawHud(ctx, w, h, s) {
  // Top-left: the three numbers that matter.
  panel(ctx, 16, 14, 252, 92);
  smallText(ctx, 'ALTITUDE', 30, 34);
  litText(ctx, `${Math.round(s.plane.y * 32)}`, 30, 66, 30);
  smallText(ctx, 'FT', 138, 66, 12);
  smallText(ctx, 'SPEED', 168, 34);
  litText(ctx, `${Math.round(s.plane.speed * 1.9)}`, 168, 66, 30);
  smallText(ctx, 'KTS', 240, 66, 12);
  panel(ctx, 16, 114, 252, 44);
  smallText(ctx, 'HEADING', 30, 132);
  litText(ctx, `${String(Math.round(s.headingDeg)).padStart(3, '0')}°`, 30, 150, 20);
  smallText(ctx, ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(s.headingDeg / 45) % 8], 108, 150, 14, '#ffd166');

  // Top-right: score and rings.
  panel(ctx, w - 268, 14, 252, 92);
  smallText(ctx, 'SCORE', w - 254, 34);
  litText(ctx, `${s.score}`, w - 254, 66, 30, '#ffd166');
  smallText(ctx, `RINGS  ${s.ringsPassed} / ${s.ringsTotal}`, w - 254, 94, 13);
  for (let i = 0; i < s.ringsTotal; i++) {
    ctx.fillStyle = i < s.ringsPassed ? '#37e0ff' : 'rgba(160, 200, 225, 0.35)';
    ctx.beginPath();
    ctx.arc(w - 246 + i * 23, 132, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bottom-left: throttle bar.
  panel(ctx, 16, h - 58, 252, 44);
  smallText(ctx, 'THROTTLE', 30, h - 40);
  ctx.fillStyle = 'rgba(160, 200, 225, 0.25)';
  ctx.fillRect(30, h - 32, 200, 8);
  const tw = 200 * clamp(s.throttle, 0, 1);
  const tg = ctx.createLinearGradient(30, 0, 230, 0);
  tg.addColorStop(0, '#37e0ff');
  tg.addColorStop(1, '#ffd166');
  ctx.fillStyle = tg;
  ctx.fillRect(30, h - 32, tw, 8);
  if (s.boostLeft > 0) smallText(ctx, 'BOOST', 238, h - 40, 11, '#ff9e56');

  // Centre reticle.
  ctx.strokeStyle = 'rgba(216, 244, 255, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.42, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w / 2 - 22, h * 0.42);
  ctx.lineTo(w / 2 - 8, h * 0.42);
  ctx.moveTo(w / 2 + 8, h * 0.42);
  ctx.lineTo(w / 2 + 22, h * 0.42);
  ctx.moveTo(w / 2, h * 0.42 - 22);
  ctx.lineTo(w / 2, h * 0.42 - 8);
  ctx.moveTo(w / 2, h * 0.42 + 8);
  ctx.lineTo(w / 2, h * 0.42 + 22);
  ctx.stroke();

  // Message line.
  if (s.message) {
    smallText(ctx, s.message, w / 2, 196, 17, '#eafcff', 'center');
  }
  if (s.state === 'menu') {
    ctx.fillStyle = 'rgba(5, 10, 18, 0.45)';
    ctx.fillRect(0, 0, w, h);
    litText(ctx, 'SKYLINE RUN', w / 2, h * 0.30, 64, '#f2f8ff', 'center');
    smallText(ctx, 'Golden-hour flight to the island runway — thread all ten rings, then clear the threshold.', w / 2, h * 0.30 + 34, 16, '#cfe8f7', 'center');
    panel(ctx, w / 2 - 260, h * 0.44, 520, 148);
    smallText(ctx, 'FLY', w / 2 - 240, h * 0.44 + 30, 13, '#37e0ff');
    smallText(ctx, 'Arrow keys or WASD to steer  •  W / S throttle  •  SPACE boost  •  C cockpit view', w / 2 - 240, h * 0.44 + 56, 14, '#d8f4ff');
    smallText(ctx, 'Mouse: hold and drag to steer. Fly through a ring to score.', w / 2 - 240, h * 0.44 + 80, 14, '#d8f4ff');
    smallText(ctx, 'Watch the ridge to the east and the sea to the west — the ground bites.', w / 2 - 240, h * 0.44 + 104, 14, '#d8f4ff');
    litText(ctx, 'CLICK OR PRESS ENTER TO FLY', w / 2, h * 0.44 + 132, 15, '#ffd166', 'center');
  }
  if (s.state === 'complete' || s.state === 'crashed') {
    ctx.fillStyle = 'rgba(5, 10, 18, 0.55)';
    ctx.fillRect(0, 0, w, h);
    const title = s.state === 'complete' ? 'MISSION COMPLETE' : 'CRASHED';
    const color = s.state === 'complete' ? '#7dffa8' : '#ff7a6e';
    litText(ctx, title, w / 2, h * 0.36, 56, color, 'center');
    smallText(ctx, s.endLine, w / 2, h * 0.36 + 36, 17, '#eafcff', 'center');
    litText(ctx, `SCORE  ${s.score}`, w / 2, h * 0.36 + 92, 30, '#ffd166', 'center');
    smallText(ctx, 'Press ENTER or click to fly again', w / 2, h * 0.36 + 128, 15, '#cfe8f7', 'center');
  }
}

// Cockpit view: canopy frame, dashboard and lit instruments over the
// world seen through the windscreen.
export function drawCockpit(ctx, w, h, s) {
  // Canopy frame: dark struts around the view.
  ctx.fillStyle = '#10161d';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, 46);
  ctx.lineTo(0, 46);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(120, 0);
  ctx.lineTo(70, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(w - 120, 0);
  ctx.lineTo(w - 70, h);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  // Centre pillar.
  ctx.fillRect(w / 2 - 7, 0, 14, 120);
  // Dashboard.
  const dy = h - 190;
  ctx.fillStyle = '#141b23';
  ctx.fillRect(0, dy, w, 190);
  ctx.fillStyle = '#232d38';
  ctx.fillRect(0, dy, w, 4);
  // Artificial horizon.
  const hx = w / 2;
  const hy = dy + 104;
  ctx.save();
  ctx.beginPath();
  ctx.arc(hx, hy, 52, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(hx, hy);
  ctx.rotate(-s.plane.roll);
  ctx.translate(0, clamp(s.plane.pitch * 160, -50, 50));
  ctx.fillStyle = '#3f8fd2';
  ctx.fillRect(-60, -60, 120, 60);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(-60, 0, 120, 60);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.lineTo(60, 0);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#9fc6dd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(hx, hy, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 28, hy);
  ctx.lineTo(hx - 7, hy);
  ctx.moveTo(hx + 7, hy);
  ctx.lineTo(hx + 28, hy);
  ctx.stroke();

  // Altimeter tape (left) and airspeed tape (right).
  drawTape(ctx, 150, dy + 22, 90, 124, Math.round(s.plane.y * 32), 100, 'ALT', 'FT');
  drawTape(ctx, w - 240, dy + 22, 90, 124, Math.round(s.plane.speed * 1.9), 10, 'SPD', 'KTS');
  // Compass strip across the dash.
  const cx = w / 2;
  smallText(ctx, 'HDG', cx, dy + 16, 11, '#9fc6dd', 'center');
  litText(ctx, `${String(Math.round(s.headingDeg)).padStart(3, '0')}°`, cx, dy + 40, 22, '#d8f4ff', 'center');
  // Warning lights.
  const stall = s.plane.speed < 70;
  ctx.fillStyle = stall ? '#ff4d4d' : 'rgba(120, 140, 155, 0.4)';
  ctx.beginPath();
  ctx.arc(cx - 150, dy + 32, 9, 0, Math.PI * 2);
  ctx.fill();
  smallText(ctx, 'STALL', cx - 150, dy + 54, 10, stall ? '#ff8a80' : '#7d93a5', 'center');
  ctx.fillStyle = s.boostLeft > 0 ? '#ff9e56' : 'rgba(120, 140, 155, 0.4)';
  ctx.beginPath();
  ctx.arc(cx + 150, dy + 32, 9, 0, Math.PI * 2);
  ctx.fill();
  smallText(ctx, 'BOOST', cx + 150, dy + 54, 10, s.boostLeft > 0 ? '#ffcf9e' : '#7d93a5', 'center');
  // Ring pips on the dash.
  for (let i = 0; i < s.ringsTotal; i++) {
    ctx.fillStyle = i < s.ringsPassed ? '#37e0ff' : 'rgba(160, 200, 225, 0.3)';
    ctx.beginPath();
    ctx.arc(cx - 100 + i * 22, dy + 168, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  smallText(ctx, `SCORE ${s.score}`, cx, dy + 186, 13, '#ffd166', 'center');
}

function drawTape(ctx, x, y, w, h, value, step, label, unit) {
  panel(ctx, x, y, w, h, 8);
  smallText(ctx, label, x + w / 2, y + 14, 10, '#9fc6dd', 'center');
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 4, y + 20, w - 8, h - 44);
  ctx.clip();
  const centre = y + 20 + (h - 44) / 2;
  const pxPerUnit = (h - 44) / (step * 4);
  const base = Math.floor(value / step) * step;
  for (let v = base - step * 2; v <= base + step * 2; v += step) {
    const yy = centre + (value - v) * pxPerUnit;
    smallText(ctx, `${v}`, x + w / 2, yy + 4, 12, '#d8f4ff', 'center');
    ctx.strokeStyle = 'rgba(160, 200, 225, 0.4)';
    ctx.beginPath();
    ctx.moveTo(x + 10, yy);
    ctx.lineTo(x + w - 10, yy);
    ctx.stroke();
  }
  ctx.restore();
  // Opaque centre band so tick lines never cross the live value.
  ctx.fillStyle = '#0d141c';
  ctx.fillRect(x + 4, centre - 11, w - 8, 22);
  ctx.strokeStyle = 'rgba(55, 224, 255, 0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 4.5, centre - 11.5, w - 9, 22);
  litText(ctx, `${value}`, x + w / 2, centre + 7, 18, '#ffffff', 'center');
  smallText(ctx, unit, x + w / 2, y + h - 6, 10, '#9fc6dd', 'center');
  void lerp;
}
