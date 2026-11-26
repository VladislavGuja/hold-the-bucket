"use strict";

function box(x, y, w, h, color, outline, width = 3) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = width;
    const offset = Math.min(1.1, Math.min(w, h) * .055);
    path([[x, y], [x + w * .58, y - offset], [x + w, y + offset],
      [x + w + offset, y + h * .65], [x + w, y + h],
      [x + w * .39, y + h + offset], [x, y + h], [x - offset, y + h * .43], [x, y]], null, outline, width);
  }
}

function path(points, fill, stroke, width = 3) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function oval(x, y, rx, ry, color, stroke, width = 3) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

const ink = "#362e2c";
const palette = ["#d19c81", "#96a99a", "#dfbc8b", "#b5a49b", "#be8a80"];
const noise = (a, b = 0) => {
  const n = Math.sin(a * 812.161 + b * 171.187) * 43758.5453;
  return n - Math.floor(n);
};

const districts = {
  street:  { sky: ["#88afa9", "#dcd4ac", "#efbd91"], walls: palette, light: "#ffe6ae" },
  garden:  { sky: ["#8eb6af", "#d4dec1", "#e6c69c"], walls: ["#aab193", "#dfb58c", "#c18579", "#a1b29f"], light: "#fff1bb" },
  site:    { sky: ["#9aadaf", "#d4c4a4", "#d9a77f"], walls: ["#bd947d", "#bbaa92", "#a69b8d", "#c98c70"], light: "#f9d2a0" },
  market:  { sky: ["#9cb7ac", "#e2cb9c", "#efa58a"], walls: ["#d2ab84", "#bb837a", "#8fa79f", "#d4b976"], light: "#ffe2a1" },
  evening: { sky: ["#697f9c", "#ba929f", "#e6aa88"], walls: ["#9e8690", "#ad8980", "#8b9a97", "#bfa487"], light: "#ffce9c" },
};

function foliage(x, y, scale = 1, flowers = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  path([[-12, 0], [-9, -17], [9, -17], [12, 0]], "#ac745c", ink, 2);
  path([[0, -16], [-2, -36], [0, -42]], null, "#5c765a", 2);
  oval(-8, -27, 10, 5, "#729170", ink, 1.2);
  oval(9, -31, 11, 6, "#8b9e73", ink, 1.2);
  if (flowers) {
    oval(-6, -39, 6, 5, "#d17f79", ink, 1.2);
    oval(4, -42, 5, 5, "#e7ab87", ink, 1.2);
  }
  ctx.restore();
}

function bench(x, y) {
  path([[x + 9, y + 4], [x + 15, y - 31], [x + 85, y - 31], [x + 91, y + 4]], null, ink, 4);
  box(x + 4, y - 31, 92, 8, "#ae7c62", ink, 2);
  box(x, y - 14, 101, 7, "#c0916a", ink, 2);
}

function districtProp(theme, x, y) {
  if (theme === "garden") {
    foliage(x + 31, y, 1.14, true);
    foliage(x + 62, y, .83, true);
    foliage(x + 92, y, 1.05, true);
  } else if (theme === "site") {
    for (let i = 0; i < 3; i++) {
      box(x + i * 24, y - 16, 26, 16, "#ae906f", ink, 2);
    }
    path([[x + 93, y], [x + 100, y - 31], [x + 109, y]], "#d79554", ink, 2);
    path([[x + 96, y - 15], [x + 106, y - 15]], null, "#f1ca9c", 3);
  } else if (theme === "market") {
    box(x, y - 34, 112, 34, "#8eaa91", ink, 2);
    path([[x - 5, y - 46], [x + 117, y - 46], [x + 125, y - 32], [x - 11, y - 32]], "#bb7265", ink, 2);
    for (let stripe = 1; stripe < 4; stripe++) {
      path([[x + stripe * 27, y - 45], [x + stripe * 29, y - 33]], null, "#dfaa84", 6);
    }
  } else if (theme === "evening") {
    bench(x, y);
    foliage(x + 119, y, .9, false);
  } else {
    car(x, y, "#8a9c8e", .78);
  }
}

function city(view, theme) {
  const colors = districts[theme];
  const sky = ctx.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, colors.sky[0]);
  sky.addColorStop(.56, colors.sky[1]);
  sky.addColorStop(1, colors.sky[2]);
  box(0, 0, 1280, 720, sky);
  const sunX = 1040 - view * .015;
  oval(sunX, 115, 78, 78, "#f8d9a966");
  oval(sunX, 115, theme === "evening" ? 35 : 50, theme === "evening" ? 35 : 50, colors.light);
  path([[sunX - 83, 134], [sunX - 65, 130], [sunX - 56, 130]], null, "#f8deae", 2);
  path([[sunX + 31, 68], [sunX + 55, 65], [sunX + 84, 66]], null, "#f8deae", 2);
  const cloudOffset = view * .06 % 460;
  for (let i = -1; i < 4; i++) {
    const x = i * 460 + 130 - cloudOffset;
    const y = 94 + noise(i, 12) * 68;
    oval(x, y, 94, 13, "#f9e7c78c");
    oval(x - 20, y - 8, 49, 14, "#f9e7c77a");
    oval(x + 47, y + 21, 65, 3, "#f9e7c77a");
  }
  const distantShift = view * .13;
  const firstTower = Math.floor(distantShift / 139) - 1;
  for (let i = firstTower; i < firstTower + 12; i++) {
    const x = i * 139 - distantShift;
    const h = 80 + noise(i) * 120;
    box(x, 428 - h, 112, h, i % 2 ? "#99a69a" : "#839c92");
    for (let j = 0; j < 3; j++) {
      box(x + 15 + j * 30, 449 - h, 10, h - 34, "#a7b0a1");
    }
  }
  if (theme === "site") {
    const craneX = 1100 - view * .11 % 1350;
    path([[craneX, 367], [craneX, 113], [craneX - 185, 150], [craneX + 57, 145], [craneX, 113]], null, "#9b795e", 5);
    path([[craneX - 145, 151], [craneX - 145, 232], [craneX - 154, 232]], null, "#9b795e", 2);
  }
  const shift = view * .42;
  const first = Math.floor(shift / 228) - 1;
  for (let i = first; i < first + 8; i++) {
    const x = i * 228 - shift;
    const top = 163 + noise(i, 3) * 95;
    const wall = colors.walls[(i % colors.walls.length + colors.walls.length) % colors.walls.length];
    box(x, top, 212, 513 - top, wall, "#695a51", 2);
    path([[x + 3, top + 11], [x + 20, top + 10], [x + 15, 493], [x + 4, 506]], "#f4d6aa65");
    path([[x + 169, top + 13], [x + 209, top + 8], [x + 209, 512], [x + 191, 511]], "#6b62523b");
    path([[x + 1, 452], [x + 78, 451], [x + 145, 455], [x + 212, 454],
      [x + 212, 511], [x + 1, 512]], "#756e6658");
    box(x - 5, top - 5, 221, 11, "#635a52", ink);
    box(x + 158, top - 19, 28, 15, "#918276", "#56625a", 2);
    if (i % 2 === 0) {
      path([[x + 35, top - 5], [x + 35, top - 32], [x + 51, top - 44]], null, "#5d6960", 2);
      path([[x + 19, top - 33], [x + 56, top - 33]], null, "#5d6960", 2);
    }
    box(x + 195, top + 8, 8, 497 - top, "#736e5f70");
    for (let patch = 0; patch < 7; patch++) {
      const px = x + 12 + noise(i, 21 + patch) * 170;
      const py = top + 18 + noise(i, 34 + patch) * (469 - top);
      const w = 10 + noise(patch, i) * 21;
      path([[px, py], [px + w, py - 3], [px + w * .73, py + 4], [px + 4, py + 6]], "#e4ccb363");
    }
    box(x + 7, top + 10, 4, 493 - top, "#f1c5a04f");
    for (let row = 0; top + 35 + row * 56 < 465; row++) {
      for (let col = 0; col < 4; col++) {
        const wx = x + 17 + col * 49;
        const wy = top + 26 + row * 56;
        box(wx, wy, 29, 30, noise(i + col, row) > .74 ? "#e1bb72" : "#476763", ink, 2);
        path([[wx + 14, wy], [wx + 14, wy + 30]], null, "#c6c0a0", 2);
        const balcony = noise(i + row, col + 8);
        if (balcony > .83) {
          box(wx - 8, wy - 4, 45, 40, "#c2b28d", ink, 2);
          box(wx - 4, wy, 37, 24, "#889e94", "#4f655d", 2);
          for (let frame = 1; frame < 3; frame++) box(wx - 4 + frame * 12, wy, 2, 24, "#d0c4a4");
          box(wx - 10, wy + 33, 49, 4, "#766e60", ink, 2);
        } else if (balcony > .56) {
          box(wx - 5, wy + 20, 39, 15, "#71705d", ink, 2);
          path([[wx + 4, wy + 22], [wx + 4, wy + 34]], null, "#a5a08b", 2);
          path([[wx + 23, wy + 22], [wx + 23, wy + 34]], null, "#a5a08b", 2);
          if (theme === "garden" && balcony > .65) foliage(wx + 22, wy + 23, .38, true);
          if (balcony > .7) {
            path([[wx - 1, wy + 10], [wx + 34, wy + 13]], null, "#d4c3a4", 1);
            path([[wx + 8, wy + 10], [wx + 21, wy + 11], [wx + 20, wy + 25], [wx + 7, wy + 23]], "#cd8f79", "#71594c", 1);
          }
        }
      }
    }
    box(x + 77, 467, 55, 46, "#77685e");
    box(x + 84, 471, 41, 42, "#526560", ink);
    box(x + 112, 491, 5, 2, "#d7c28b");
    box(x + 69, 484, 8, 11, "#87a294", "#594f46", 1);
    for (let poster = 0; poster < 3; poster++) {
      const px = x + 145 + poster * 13;
      const py = 469 + noise(i, poster + 98) * 18;
      path([[px, py], [px + 11, py - 1], [px + 12, py + 15], [px + 2, py + 16]],
        ["#ead3a6", "#be876f", "#899889"][poster], "#746659", .8);
      path([[px + 3, py + 4], [px + 8, py + 3], [px + 8, py + 8], [px + 4, py + 9]], null, "#6e655988", .8);
    }
    box(x + 75, 462, 59, 7, "#ac8b71", ink, 2);
    if (i % 5 === 2) {
      for (let floor = 0; floor < 3; floor++) {
        const shelf = 346 + floor * 54;
        path([[x + 142, shelf], [x + 196, shelf + 54], [x + 196, shelf], [x + 142, shelf + 54]], null, "#665d52", 2);
        box(x + 136, shelf, 67, 5, "#b38964", "#665d52", 2);
      }
      path([[x + 142, 346], [x + 142, 510]], null, "#5a6357", 3);
      path([[x + 196, 346], [x + 196, 510]], null, "#5a6357", 3);
    }
  }
  box(0, 512, 1280, 51, "#b5a58b");
  box(0, 551, 1280, 15, "#d8c4a0");
  const asphalt = ctx.createLinearGradient(0, 566, 0, 720);
  asphalt.addColorStop(0, "#596764");
  asphalt.addColorStop(1, "#414e4d");
  box(0, 566, 1280, 154, asphalt);
  box(0, 515, 1280, 4, "#e4cba5");
  path([[0, 542], [252, 541], [510, 543], [801, 541], [1050, 543], [1280, 541]], null, "#d2b995", 1.5);
  path([[0, 565], [1280, 565]], null, ink, 4);
  const near = Math.floor(view / 160) - 1;
  for (let i = near; i < near + 11; i++) {
    const x = i * 160 - view;
    box(x + 12, 652, 82, 4, "#ded0a16f");
    path([[x + 15, 536], [x + 44, 536], [x + 48, 549]], null, "#8e8270", 1);
    const patchY = 593 + noise(i, 24) * 99;
    path([[x + 25, patchY], [x + 62, patchY - 5], [x + 81, patchY + 7], [x + 39, patchY + 11]], "#394a484f");
    for (let chip = 0; chip < 8; chip++) {
      box(x + noise(i, chip + 60) * 154, 573 + noise(chip, i + 11) * 139, 3 + chip % 4, 1, "#c3b69a35");
    }
    path([[x, 551], [x + 7, 565]], null, "#827963", 2);
    path([[x + 70, 598], [x + 79, 594], [x + 93, 595], [x + 99, 591]], null, "#394f49", 2);
  }
  const pole = Math.floor(view / 780);
  for (let i = pole; i <= pole + 2; i++) {
    const x = i * 780 - view + 12;
    oval(x, 523, 31, 7, "#454e465c");
    path([[x, 525], [x, 133], [x + 22, 115], [x + 57, 115]], null, ink, 7);
    oval(x + 55, 118, 17, 5, "#ebc478", ink);
    ctx.beginPath();
    ctx.moveTo(x, 167);
    ctx.quadraticCurveTo(x + 392, 249, x + 780, 169);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const prop = Math.floor((view - 450) / 680);
  for (let i = prop; i < prop + 4; i++) {
    const x = i * 680 - view + 450;
    if (i % 2 === 0) {
      districtProp(theme, x, 534);
      oval(x + 190, 530, 28, 7, "#4e6356");
      oval(x + 181, 523, 16, 10, "#76826a");
      oval(x + 204, 524, 14, 8, "#687860");
    }
    else {
      box(x, 474, 77, 57, "#677e65", ink);
      box(x - 5, 467, 86, 13, "#515f52", ink);
      oval(x + 13, 534, 6, 6, ink);
      oval(x + 65, 534, 6, 6, ink);
      box(x + 29, 496, 20, 11, "#dfb876");
    }
  }
}

function car(x, y, paint, scale = 1, soap = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  oval(95, 3, 104, 8, "#2c423d65");
  path([[0, -17], [5, -44], [35, -51], [65, -79], [134, -76], [154, -51],
    [184, -42], [193, -16]], paint, ink, 4);
  path([[49, -50], [72, -72], [126, -69], [145, -49]], "#b2c8b9", ink);
  path([[104, -69], [106, -19]], null, ink, 2);
  path([[58, -52], [84, -68], [96, -68], [76, -52]], "#ebdfbf8c");
  path([[18, -38], [52, -44], [145, -44], [170, -36]], null, "#eee0ba78", 2);
  box(111, -39, 14, 3, ink);
  box(5, -20, 183, 5, "#4e5d56", ink, 2);
  box(169, -34, 22, 10, "#eac882", ink, 2);
  box(4, -33, 14, 9, "#bb654f", ink, 2);
  for (const wheel of [42, 153]) {
    oval(wheel, -14, 17, 17, ink);
    oval(wheel, -14, 7, 7, "#a8a290");
  }
  if (soap) {
    for (let i = 0; i < 12; i++) {
      const px = 58 + noise(i, 5) * 91;
      const bubbleY = -83 + noise(i, 7) * 12;
      oval(px, bubbleY, 5 + noise(i) * 9, 5, "#e5eddb");
      oval(px - 2, bubbleY - 2, 2, 1, "#fff6dc");
    }
  }
  ctx.restore();
}

function obstacleArt(obstacle, x) {
  const { type, w, h } = obstacle;
  if (type === "puddle") {
    path([[x,ground+4],[x+w*.16,ground-6],[x+w*.72,ground-4],[x+w,ground+8],
      [x+w*.86,ground+18],[x+w*.24,ground+16]], "#557f81", "#384f50", 3);
    for (const position of [.21,.48,.72]) {
      const left = x + w * position;
      path([[left,ground+6],[left+w*.13,ground+4]], null, "#a5bcaf", 2);
    }
    return;
  }
  if (obstacle.platform) {
    platformArt(obstacle, x);
    return;
  }
  if (type === "pit") {
    path([[x - 13, ground], [x + 7, ground - 5], [x + w - 7, ground - 3],
      [x + w + 12, ground + 3], [x + w - 8, ground + 19], [x + 12, ground + 21]],
      "#293b3b", "#3f5049", 3);
    oval(x + w * .53, ground + 11, w * .31, 4, "#597979");
    path([[x + w * .3, ground + 11], [x + w * .52, ground + 10], [x + w * .68, ground + 11]], null, "#98a99a", 1.5);
    path([[x + 4, ground + 4], [x - 12, ground + 10], [x - 25, ground + 9]], null, "#263a39", 2);
    path([[x + w - 4, ground + 5], [x + w + 14, ground + 10], [x + w + 20, ground + 16]], null, "#263a39", 2);
    return;
  }
  box(x, ground - h, w, h, "#aa7650", ink);
  box(x + 6, ground - h + 6, w - 12, h - 12, "#c59a67", "#795641");
  for (let slat = 1; slat < 4; slat++) {
    const y = ground - h + slat * h / 4;
    path([[x + 6, y], [x + w - 6, y]], null, "#9f6a49", 1.5);
    path([[x + 9, y + 3], [x + 24, y + 2]], null, "#ebbc81", 1);
  }
  path([[x + 7, ground - 7], [x + w - 7, ground - h + 7]], null, "#8d6045", 8);
  for (const side of [x + 7, x + w - 7]) {
    oval(side, ground - 7, 2, 2, ink);
    oval(side, ground - h + 7, 2, 2, ink);
  }
}

function platformArt({ platform, w, h }, x) {
  const top = ground - h;
  oval(x + w / 2, ground + 5, w / 2 + 21, 8, "#293d3a88");
  if (platform === "van") {
    path([[x - 32, ground - 12], [x - 25, top + 22], [x, top], [x + w, top],
      [x + w + 10, top + 10], [x + w + 16, ground - 12]], "#ba7e63", ink, 4);
    path([[x - 20, top + 25], [x + 5, top + 7], [x + 47, top + 7], [x + 46, top + 26]], "#92aaa0", ink, 2);
    path([[x + 59, top + 8], [x + w - 8, top + 8], [x + w - 7, ground - 21], [x + 58, ground - 19]], "#ce9070", "#8c584e", 2);
    path([[x + 55, top + 10], [x + 55, ground - 17], [x - 29, ground - 15]], null, "#70463c", 2);
    for (const wheel of [x + 9, x + w - 11]) {
      oval(wheel, ground - 10, 13, 13, ink);
      oval(wheel, ground - 10, 6, 6, "#a9a695");
    }
    box(x - 29, top + 34, 12, 7, "#f3cb82", ink, 2);
    box(x + w + 4, top + 32, 10, 7, "#bd574b", ink, 2);
  } else if (platform === "bench") {
    for (const foot of [x + 16, x + w - 25]) {
      box(foot, top + 9, 9, h - 9, "#536b5d", ink, 2);
    }
    box(x - 4, top, w + 8, 13, "#b48156", ink, 3);
    box(x + 10, top + 18, w - 20, 6, "#85674c", ink, 2);
  } else if (platform === "ramp") {
    path([[x-30,ground],[x,top],[x+w,top],[x+w+15,ground]], "#899c8d", ink, 3);
    for (const brace of [x+23,x+w*.54,x+w-25]) {
      path([[brace,top+10],[brace+15,ground-2]], null, "#526b60", 5);
    }
    box(x,top,w,10,"#c69567",ink,2);
  } else if (platform === "stall") {
    for (const foot of [x + 13, x + w - 18]) {
      box(foot, top + 3, 9, h + 1, "#765645", ink, 2);
    }
    path([[x + 23, top + 12], [x + 54, ground - 6], [x + w - 22, ground - 6],
      [x + w - 16, top + 12]], "#7b9d8c", ink, 2);
    for (let fold = 1; fold < 6; fold++) {
      path([[x + fold * w / 7, top + 11], [x + fold * w / 7 + 19, ground - 8]], null, "#5c8277", 2);
    }
    box(x - 2, top, w + 4, 13, "#c69666", ink, 3);
  } else {
    for (let section = 0; section < 3; section++) {
      const left = x + section * w / 3;
      box(left, top, w / 3, h, "#a69781", ink, 2);
      path([[left + 4, top + 10], [left + w / 3 - 6, top + 10]], null, "#d4bfa0", 2);
      path([[left + w / 3 * .55, top + 14], [left + w / 3 * .45, top + 24],
        [left + w / 3 * .68, top + 32]], null, "#736d61", 1.5);
    }
  }
  path([[x + 2, top + 1], [x + w - 2, top + 1]], null, "#f2cc94", 2.5);
}

function gateArt(gate, view, front = false) {
  const x = gate.x - view;
  if (x + gate.w < -40 || x > 1320) return;
  const floor = ground - gate.floor;
  const opening = floor - gate.clearance;
  if (front) {
    if (gate.type === "barrier") {
      box(x,opening-16,gate.w,16,"#50797b",ink,3);
      for (const stripe of [.15,.38,.62,.85]) {
        const left = x + stripe * gate.w;
        path([[left-5,opening-12],[left+3,opening-4]], null, "#e6dbac", 3);
      }
    } else if (gate.type === "awning") {
      path([[x - 7, opening - 26], [x + gate.w - 6, opening - 26],
        [x + gate.w + 6, opening], [x, opening]], "#bb7162", ink, 3);
      for (let strip = 1; strip < 5; strip++) {
        const left = x + strip * gate.w / 5;
        path([[left - 7, opening - 25], [left, opening]], null, "#e2a783", 5);
      }
    } else {
      box(x, opening - 17, gate.w, 17, "#cc9762", ink, 3);
      for (let strip = 0; strip < 4; strip++) {
        const left = x + 8 + strip * gate.w / 4;
        path([[left, opening - 13], [left + 9, opening - 4]], null, "#8d5c49", 4);
      }
    }
  } else {
    path([[x + 3, floor], [x + 3, opening - 21], [x + gate.w - 3, opening - 21],
      [x + gate.w - 3, floor]], null, "#3d5750", 5);
    path([[x + 5, opening - 14], [x + gate.w - 4, floor - 6]], null, "#637970", 2);
  }
}

function characterFace(scared, panic, relieved, customer = null) {
  oval(5, -58, 22, 23, "#e1a879", ink, 4);
  oval(23, -54, 7, 5, "#edb289", ink, 2);
  path([[-14, -62], [-14, -76], [-2, -83], [17, -78], [24, -67], [0, -71], [-7, -59]],
    ["garden", "evening"].includes(customer) ? "#c1b9aa" : "#543e38", ink, 2);
  if (customer === "site") {
    path([[-17, -67], [-15, -79], [-5, -86], [11, -86], [19, -80], [22, -69], [29, -68],
      [28, -64], [-19, -65]], "#e7b861", ink, 2);
  }
  if (scared) oval(5, -60, 5, 7, "#fff2d9", ink, 1.3);
  oval(13 + panic * 2, -61, scared ? 6.5 : 3.5, scared ? 9 : 4.5, "#fff1d4", ink, 1.2);
  if (scared) oval(6 + panic, -59, 1.7, 2.4, ink);
  oval(14 + panic * 3, -60, scared ? 2.1 : 1.7, 2.7, ink);
  path([[8, scared ? -69 : -66], [15, -67], [19, -66]], null, "#574238", 2);
  path([[-10, -50], [-7, -44], [-2, -42]], null, "#9c6a52", 1.5);
  if (scared) {
    oval(14, -46, 5 + panic * 3, 5 + panic * 3, "#5f3434", ink, 2);
    path([[10, -51], [19, -50], [17, -48], [11, -48]], "#fff0cf");
    if (panic > .72) {
      path([[-18, -64], [-23, -74], [-20, -83], [-14, -71]], "#9adad1", "#356f72", 1.4);
    }
  } else if (relieved) {
    path([[7, -50], [21, -49], [16, -43], [10, -44]], "#faf0d5", ink, 2);
  } else {
    path([[9, -48], [19, -49]], null, ink, 2);
  }
}

function drawCustomer(x, y, theme) {
  oval(x, y + 5, 22, 6, "#273a365f");
  ctx.save();
  ctx.translate(x, y);
  for (const [hip, foot, shade] of [[3, 8, "#375d56"], [-7, -8, "#53756a"]]) {
    const leg = [[hip, -44], [foot + 11, -22], [foot, -5]];
    path(leg, null, ink, 17);
    path(leg, null, shade, 11);
    oval(foot + 4, -5, 10, 5, "#e7d7b1", ink);
  }
  ctx.translate(0, -45);
  ctx.rotate(-.12);
  oval(1, -20, 22, 27, ({ street: "#718b65", garden: "#a15f70", site: "#d08a4f",
    market: "#789aab", evening: "#8a748d" })[theme], ink, 4);
  const backArm = [[-13, -32], [-13, -15], [-6, -6]];
  path(backArm, null, ink, 12);
  path(backArm, null, "#90a878", 8);
  oval(-6, -6, 5, 6, "#e7ac7e", ink, 2);
  characterFace(false, 0, false, theme);
  const arm = [[10, -34], [26, -25], [44, -37]];
  path(arm, null, ink, 12);
  path(arm, null, "#90a878", 8);
  oval(46, -38, 8, 5, "#e9c469", ink, 2);
  ctx.restore();
}

function impactBurst(side, progress) {
  ctx.save();
  ctx.translate(side * 83, 3);
  ctx.scale(side, 1);
  ctx.globalAlpha = 1 - (progress - .64) / .36;
  path([[-27, 4], [-24, -8], [-40, -17], [-20, -17], [-21, -31], [-8, -24],
    [1, -40], [7, -26], [26, -29], [20, -14], [39, -12], [24, -4], [32, 6]],
    "#f5cc88", ink, 2.5);
  path([[-15, -8], [-4, -15], [4, -9], [12, -17]], null, "#ad5e48", 2);
  ctx.restore();
}

function paperGrain() {
  const grain = document.createElement("canvas");
  grain.width = 256;
  grain.height = 256;
  const brush = grain.getContext("2d");
  for (let i = 0; i < 5700; i++) {
    brush.fillStyle = i % 3 ? "#442f28" : "#fff2c9";
    brush.globalAlpha = .035 + noise(i, 4) * .10;
    brush.fillRect(noise(i, 1) * 256, noise(i, 8) * 256, i % 4 ? 1 : 2, 1);
  }
  return ctx.createPattern(grain, "repeat");
}


function bucket(model) {
  ctx.save();
  ctx.translate(2, -78);
  ctx.rotate(model.spin * .048);
  const metal = ctx.createLinearGradient(-23, -15, 23, -15);
  metal.addColorStop(0, "#5d7478");
  metal.addColorStop(.32, "#c9d1bc");
  metal.addColorStop(.62, "#8fa7a2");
  metal.addColorStop(1, "#5c7377");
  path([[-23, -38], [23, -38], [17, -3], [8, -1], [-16, -4]], metal, ink, 4);
  path([[-18, -30], [-5, -32], [-7, -8], [-13, -9]], "#c6ccc0");
  path([[8, -7], [11, -16], [16, -14]], null, "#627975", 2);
  oval(0, -38, 24, 7, "#394f4e", ink, 3);
  if (model.water > 0) {
    const fullness = model.water / 100;
    const lean = Math.max(-1, Math.min(1, model.balance / model.safeBalance));
    const crest = 3.8 + (1 - fullness) * 23;
    const middle = -38 + crest;
    const rebound = Math.max(-2.5, Math.min(2.5, model.waveSpeed * .84));
    const surface = [];
    for (let x = -23; x <= 23; x += 2) {
      const along = x / 23;
      const ripple = (1 - along * along) * rebound * Math.sin(along * 4.8 - model.time * 13);
      const lift = Math.sign(lean) * along * Math.abs(lean) * crest;
      surface.push([x, middle - lift + ripple]);
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-23, -38);
    ctx.ellipse(0, -38, 23, 7, 0, Math.PI, 2 * Math.PI);
    ctx.lineTo(17, -4);
    ctx.lineTo(-16, -4);
    ctx.closePath();
    ctx.clip();
    path([...surface, [24, 0], [-24, 0]], "#51bcb6b9");
    path(surface, null, "#b9f0da", 2.3);
    path(surface.slice(5, 16).map(([x, y]) => [x, y + 3]), null, "#7ed9d0", 1.3);
    ctx.restore();
    path([[-23, -38], [-16, -4], [8, -1], [17, -3], [23, -38]], null, ink, 3);
    if (model.flow) {
      const side = Math.sign(model.flow);
      const amount = Math.min(8, Math.abs(model.flow) * .29);
      path([[side * 18, -38], [side * 23, -38], [side * (24 + amount), -36 + amount]],
        null, "#8be2d3", 2);
    }
  }
  path([[-20, -12], [-13, -7], [-3, -5], [10, -7], [18, -13]], null, "#d0dbcf", 1.5);
  oval(-20, -27, 2, 2, "#e5ddba", ink, 1);
  oval(20, -27, 2, 2, "#e5ddba", ink, 1);
  ctx.restore();
}

function destinationArt(level, end) {
  const theme = level.theme;
  if (theme === "street") {
    car(end + 20, ground - 16, "#b56854", 1, true);
    box(end + 96, ground - 12, 19, 16, "#899c95", ink, 2);
    oval(end + 105, ground - 12, 10, 4, "#435856", ink, 2);
  } else if (theme === "garden") {
    box(end + 14, ground - 146, 169, 146, "#c29b82", ink, 2);
    box(end + 22, ground - 155, 154, 10, "#a47c68", ink, 2);
    box(end + 45, ground - 131, 75, 48, "#839d97", ink, 2);
    path([[end + 36, ground - 93], [end + 130, ground - 93]], null, ink, 3);
    for (const x of [57, 86, 113, 158]) foliage(end + x, ground - (x === 158 ? 3 : 88), .74, true);
  } else if (theme === "site") {
    districtProp("site", end + 36, ground - 2);
    box(end + 122, ground - 39, 24, 37, "#a1aaa0", ink, 2);
    box(end + 129, ground - 45, 10, 7, "#617c75", ink, 2);
  } else if (theme === "market") {
    districtProp("market", end + 71, ground - 1);
    path([[end + 107, ground - 44], [end + 120, ground - 44], [end + 114, ground - 27]], "#b98563", ink, 2);
    oval(end + 113, ground - 49, 9, 7, "#f3c3ae", ink, 2);
  } else {
    bench(end + 73, ground - 1);
    oval(end + 141, ground - 18, 13, 10, "#ba835f", ink, 2);
    path([[end + 148, ground - 19], [end + 159, ground - 28]], null, ink, 3);
    foliage(end + 193, ground + 1, 1.5);
  }
  drawCustomer(end + 63, ground + 1, theme);
}

function finishArt(view, level) {
  const end = level.length - view;
  if (end > 1320 || end < -260) return;
  path([[end, ground - 134], [end, ground + 2]], null, ink, 4);
  path([[end, ground - 134], [end + 41, ground - 126], [end, ground - 114]], "#edbf82", ink, 2);
  destinationArt(level, end);
}




function windArt(view, zones, time) {
  for (const zone of zones) {
    const start = zone.x - view;
    const length = zone.end - zone.x;
    if (start > 1330 || start + length < -50) continue;
    const direction = Math.sign(zone.drift);
    for (let i = 0; i < 12; i++) {
      const shift = (time * (118 + i * 7) + i * 73) % length;
      const x = start + (direction > 0 ? shift : length - shift);
      const y = ground - 18 - noise(i, zone.x) * 183 + Math.sin(time * 5 + i) * 10;
      path([[x - direction * 20, y + 3], [x - direction * 7, y], [x, y]], null, "#fff0cb95", 1.7);
      path([[x, y], [x + direction * 7, y - 3], [x + direction * 13, y + 1],
        [x + direction * 4, y + 4]], i % 2 ? "#c59a6c" : "#a6ac76", "#6d795e", .9);
    }
  }
}



