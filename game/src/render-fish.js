// Drawing each species so it reads as itself at thumbnail size: perch bars,
// carp scales, trout speckles, catfish whiskers, pike jaw, koi patches.

export function drawFishShape(ctx, species, x, y, size, angle, facingLeft) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(facingLeft ? -size : size, size);

  // Tail and fins first, behind the body.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(0.78, 0); ctx.lineTo(1.25, -0.42); ctx.lineTo(1.18, 0); ctx.lineTo(1.25, 0.42);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-0.1, -0.34); ctx.quadraticCurveTo(0.25, -0.72, 0.55, -0.3); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0.05, 0.3); ctx.quadraticCurveTo(0.3, 0.62, 0.5, 0.28); ctx.closePath(); ctx.fill();

  // Body: pointed snout for pike, deep belly for carp and koi.
  const deep = species.pattern === 'scales' || species.pattern === 'patches' ? 0.52 : 0.4;
  const snout = species.pattern === 'longjaw' ? -1.25 : -1.0;
  const bodyGradient = ctx.createLinearGradient(0, -deep, 0, deep);
  bodyGradient.addColorStop(0, species.body);
  bodyGradient.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGradient;
  ctx.beginPath();
  ctx.moveTo(snout, 0);
  ctx.quadraticCurveTo(-0.4, -deep, 0.45, -deep * 0.72);
  ctx.quadraticCurveTo(0.95, -0.18, 0.92, 0);
  ctx.quadraticCurveTo(0.95, 0.18, 0.45, deep * 0.72);
  ctx.quadraticCurveTo(-0.4, deep, snout, 0);
  ctx.fill();

  // Species markings.
  ctx.save();
  ctx.clip();
  if (species.pattern === 'bars') {
    ctx.fillStyle = species.stripe;
    for (const bx of [-0.45, -0.05, 0.35]) ctx.fillRect(bx, -0.6, 0.16, 1.2);
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = species.stripe; ctx.lineWidth = 0.045;
    for (let row = -2; row <= 2; row++) for (let col = -3; col <= 3; col++) {
      ctx.beginPath(); ctx.arc(col * 0.26 + (row % 2) * 0.13, row * 0.2, 0.15, 0.15, Math.PI - 0.15); ctx.stroke();
    }
  } else if (species.pattern === 'speckles') {
    ctx.fillStyle = species.stripe;
    for (let i = 0; i < 26; i++) {
      const px = -0.85 + ((i * 37) % 170) / 100, py = -0.32 + ((i * 53) % 64) / 100;
      ctx.beginPath(); ctx.arc(px, py, 0.045, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(217,95,67,0.55)'; ctx.fillRect(-0.9, -0.07, 1.8, 0.14);
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = species.stripe;
    for (const [px, py, r] of [[-0.5, -0.15, 0.3], [0.05, 0.12, 0.36], [0.55, -0.18, 0.26]]) {
      ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.62, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === 'longjaw') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 14; i++) ctx.fillRect(-0.7 + (i % 7) * 0.24, -0.25 + Math.floor(i / 7) * 0.4, 0.13, 0.07);
  }
  ctx.restore();

  if (species.pattern === 'whiskers') {
    ctx.strokeStyle = species.stripe; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-0.95, 0.08 * dir);
      ctx.quadraticCurveTo(-1.35, 0.3 * dir, -1.55, 0.12 * dir); ctx.stroke();
    }
  }

  // Gill curve, eye, mouth.
  ctx.strokeStyle = 'rgba(30,40,50,0.45)'; ctx.lineWidth = 0.05;
  ctx.beginPath(); ctx.arc(-0.55, 0, 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#16222c';
  ctx.beginPath(); ctx.arc(-0.72, -0.12, 0.085, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-0.75, -0.15, 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,50,0.6)'; ctx.lineWidth = 0.045;
  ctx.beginPath(); ctx.moveTo(snout + 0.02, 0.05); ctx.quadraticCurveTo(snout + 0.22, 0.14, snout + 0.34, 0.06); ctx.stroke();
  ctx.restore();
}

export function drawBobber(ctx, x, y, dip) {
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath(); ctx.arc(x, y + dip, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath(); ctx.arc(x, y + dip, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,55,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y + dip, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(x - 2, y + dip - 24, 4, 14);
}

export function drawSplashRings(ctx, x, y, t, strength) {
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.9 + i / 3) % 1;
    ctx.lineWidth = 3 - phase * 2;
    ctx.globalAlpha = (1 - phase) * strength;
    ctx.beginPath();
    ctx.ellipse(x, y, 14 + phase * 64, 5 + phase * 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawSplashDroplets(ctx, x, y, t, count) {
  ctx.fillStyle = 'rgba(240,250,255,0.95)';
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * (0.15 + (i % 9) / 12);
    const speed = 60 + (i * 29) % 90;
    const age = (t * 1.6 + i * 0.13) % 0.55;
    const px = x + Math.cos(angle) * speed * age;
    const py = y + Math.sin(angle) * speed * age + 260 * age * age;
    ctx.beginPath(); ctx.arc(px, py, 3.4 - age * 3, 0, Math.PI * 2); ctx.fill();
  }
}
