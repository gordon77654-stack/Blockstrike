function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function makeWallTexture(id, base) {
  const canvas = makeCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  const rand = seeded(id * 9341 + 51);
  const shade = ctx.createLinearGradient(0, 0, 128, 128);
  shade.addColorStop(0, '#ffffff24');
  shade.addColorStop(.42, '#ffffff08');
  shade.addColorStop(1, '#07101455');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);

  if (id === 2 || id === 3 || id === 4 || id === 5) {
    // Painted corrugated steel with rolled ribs, edge rails, fasteners and weathering.
    for (let x = 0; x < 128; x += 16) {
      const rib = ctx.createLinearGradient(x, 0, x + 16, 0);
      rib.addColorStop(0, '#05090b35');
      rib.addColorStop(.22, '#ffffff20');
      rib.addColorStop(.56, '#ffffff05');
      rib.addColorStop(1, '#05090b30');
      ctx.fillStyle = rib;
      ctx.fillRect(x, 0, 16, 128);
      ctx.fillStyle = '#07101424';
      ctx.fillRect(x + 14, 0, 2, 128);
      ctx.fillStyle = '#ffffff13';
      ctx.fillRect(x + 2, 0, 1, 128);
    }
    ctx.fillStyle = '#10171955';
    ctx.fillRect(6, 0, 3, 128);
    ctx.fillRect(119, 0, 3, 128);
    ctx.fillStyle = '#ffffff25';
    ctx.fillRect(9, 0, 1, 128);
    ctx.fillRect(117, 0, 1, 128);
    for (let y = 12; y < 124; y += 22) {
      ctx.fillStyle = '#10171988';
      ctx.fillRect(7, y, 4, 2);
      ctx.fillRect(117, y, 4, 2);
      ctx.fillStyle = '#e3d4ae88';
      ctx.fillRect(7, y, 2, 1);
      ctx.fillRect(117, y, 2, 1);
    }
    ctx.fillStyle = '#10171955';
    ctx.fillRect(0, 96, 128, 9);
    ctx.fillStyle = '#ffffff1b';
    ctx.fillRect(0, 96, 128, 1);
    ctx.fillStyle = '#e8d4a31a';
    ctx.fillRect(0, 108, 128, 4);
    for (let i = 0; i < 36; i++) {
      const x = rand() * 128;
      const y = 70 + rand() * 58;
      ctx.fillStyle = i % 3 ? '#0c171b24' : '#e7b76624';
      ctx.fillRect(x, y, 1 + rand() * 5, 1 + rand() * 9);
    }
    if (id === 4) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 128, 128);
      ctx.clip();
      ctx.globalAlpha = .54;
      ctx.fillStyle = '#161c1a';
      for (let x = -40; x < 128; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x + 14, 0); ctx.lineTo(x + 54, 128); ctx.lineTo(x + 40, 128);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  } else {
    // Cast concrete / structural steel panels with formwork seams and mineral grain.
    const mottling = ctx.createLinearGradient(0, 0, 128, 0);
    mottling.addColorStop(0, '#ffffff10');
    mottling.addColorStop(.48, '#0b111514');
    mottling.addColorStop(1, '#ffffff08');
    ctx.fillStyle = mottling;
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 64) {
      ctx.fillStyle = '#090f1244'; ctx.fillRect(0, y, 128, 3);
      ctx.fillStyle = '#ffffff20'; ctx.fillRect(0, y + 3, 128, 1);
    }
    for (let x = 0; x < 128; x += 64) {
      ctx.fillStyle = '#080e1130'; ctx.fillRect(x, 0, 2, 128);
      ctx.fillStyle = '#ffffff13'; ctx.fillRect(x + 2, 0, 1, 128);
    }
    ctx.strokeStyle = '#1017194a';
    ctx.lineWidth = 1;
    for (const [x, y] of [[10, 10], [118, 10], [10, 118], [118, 118]]) {
      ctx.fillStyle = '#0b1114aa'; ctx.beginPath(); ctx.arc(x, y, 3.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c6c4b177'; ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    for (let i = 0; i < 160; i++) {
      const x = rand() * 128, y = rand() * 128;
      const light = rand() > .48;
      ctx.fillStyle = light ? '#e5dfcd1a' : '#05090b1d';
      ctx.fillRect(x, y, rand() > .9 ? 3 : 1, 1);
    }
    if (id === 6 || id === 7) {
      ctx.fillStyle = '#0c151933'; ctx.fillRect(0, 42, 128, 3);
      ctx.fillStyle = '#ffffff17'; ctx.fillRect(0, 45, 128, 1);
      for (let x = 20; x < 128; x += 36) {
        ctx.fillStyle = '#10171955'; ctx.fillRect(x, 52, 2, 58);
        ctx.fillStyle = '#ffffff18'; ctx.fillRect(x + 2, 52, 1, 58);
      }
    }
  }
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

function makeFloorTexture() {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rand = seeded(88221);
  const wash = ctx.createLinearGradient(0, 0, 256, 256);
  wash.addColorStop(0, '#787a70');
  wash.addColorStop(.5, '#62665e');
  wash.addColorStop(1, '#4b514d');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 256, 256);
  // Fine aggregate, worn patches, hairline cracks and old paint scuffs.
  for (let i = 0; i < 6200; i++) {
    const x = rand() * 256, y = rand() * 256, r = .35 + rand() * 1.7;
    ctx.fillStyle = rand() > .5 ? '#dedbc91a' : '#10171624';
    ctx.fillRect(x, y, r, r * (.5 + rand()));
  }
  for (let i = 0; i < 24; i++) {
    const x = rand() * 256, y = rand() * 256;
    ctx.strokeStyle = i % 2 ? '#20272525' : '#d3c9aa18';
    ctx.lineWidth = .6 + rand() * 1.2;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) ctx.lineTo(x + (rand() - .5) * 28, y + j * 4 + rand() * 9);
    ctx.stroke();
  }
  ctx.save();
  ctx.globalAlpha = .34;
  ctx.strokeStyle = '#d7c89f';
  ctx.lineWidth = 3;
  ctx.setLineDash([15, 25]);
  ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(256, 128); ctx.stroke();
  ctx.globalAlpha = .25;
  ctx.strokeStyle = '#252b28';
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(0, 133); ctx.lineTo(256, 133); ctx.stroke();
  ctx.restore();
  return canvas;
}

function makeSkyTexture() {
  const canvas = makeCanvas(1024, 384);
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 384);
  sky.addColorStop(0, '#315568');
  sky.addColorStop(.47, '#76a9aa');
  sky.addColorStop(.78, '#d1b98d');
  sky.addColorStop(1, '#827d6d');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1024, 384);
  const sun = ctx.createRadialGradient(740, 132, 8, 740, 132, 210);
  sun.addColorStop(0, '#fff5d7d9'); sun.addColorStop(.12, '#ffe7b477'); sun.addColorStop(1, '#ffe7b400');
  ctx.fillStyle = sun; ctx.fillRect(490, 0, 500, 340);
  ctx.fillStyle = '#fff2d7'; ctx.beginPath(); ctx.arc(740, 132, 25, 0, Math.PI * 2); ctx.fill();
  const rand = seeded(7331);
  ctx.save(); ctx.filter = 'blur(15px)';
  for (let i = 0; i < 34; i++) {
    const x = rand() * 1120 - 40, y = 34 + rand() * 190, width = 34 + rand() * 105, height = 5 + rand() * 17;
    ctx.fillStyle = i % 3 ? '#edf0e544' : '#334c5a24';
    ctx.beginPath(); ctx.ellipse(x, y, width, height, (rand() - .5) * .08, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Distant refinery silhouettes make the arena feel embedded in a larger site.
  ctx.fillStyle = '#263b4355';
  ctx.fillRect(0, 319, 1024, 65);
  ctx.fillStyle = '#1d343c70';
  for (const [x, y, w, h] of [[26, 286, 58, 98], [117, 311, 104, 73], [257, 278, 42, 106], [318, 297, 88, 87], [480, 305, 112, 79], [650, 267, 48, 117], [722, 294, 92, 90], [870, 282, 62, 102], [952, 305, 72, 79]]) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#24394088';
  for (const [x, y, w] of [[32, 275, 9], [272, 263, 11], [667, 251, 9], [891, 266, 10]]) { ctx.fillRect(x, y, w, 133); ctx.fillRect(x - 12, y + 27, w + 24, 5); }
  ctx.fillStyle = '#e6bb7755';
  for (const [x, y] of [[133, 330], [152, 330], [333, 316], [354, 316], [740, 315], [762, 315], [880, 304]]) ctx.fillRect(x, y, 7, 5);
  return canvas;
}

export class MaterialFactory {
  static create(palette) {
    const floor = makeFloorTexture();
    const floorData = floor.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 256, 256).data;
    return { walls: this.wallTextures(palette), floor, floorData, sky: this.skyTexture() };
  }
  static wallTextures(palette) {
    return Object.fromEntries(Object.entries(palette).map(([id, color]) => [id, makeWallTexture(Number(id), color)]));
  }
  static floorTexture() { return makeFloorTexture(); }
  static skyTexture() { return makeSkyTexture(); }
}
