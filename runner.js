"use strict";

const mix = (from, to, amount) => from + (to - from) * amount;
const ease = amount => {
  const t = Math.max(0, Math.min(1, amount));
  return t * t * (3 - 2 * t);
};

function solveLimb(root, target, upper, lower, bend) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const requested = Math.hypot(dx, dy);
  const ux = requested ? dx / requested : 0;
  const uy = requested ? dy / requested : 1;
  const distance = Math.max(Math.abs(upper - lower) + .01, Math.min(requested, upper + lower - .01));
  const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance);
  const offset = Math.sqrt(Math.max(0, upper ** 2 - along ** 2)) * bend;
  return {
    root,
    joint: [root[0] + ux * along + uy * offset, root[1] + uy * along - ux * offset],
    end: [root[0] + ux * distance, root[1] + uy * distance],
  };
}

function rigSegment(from, to, width, taper, fill, stripe) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  ctx.save();
  ctx.translate(...from);
  ctx.rotate(Math.atan2(dy, dx));
  path([[-2, -width], [length - 1, -taper], [length + 2, 0],
    [length - 1, taper], [-2, width], [-width * .52, 0]], fill, ink, 2.5);
  if (stripe) path([[2, -width * .38], [length - 1, -taper * .38]], null, stripe, 1.6);
  ctx.restore();
}

function runnerFeet(run, mode = "play") {
  if (mode === "menu") return [[-9, -6], [9, -6]];
  if (run.fallSide) {
    const flail = Math.sin(run.fallTime * 25) * Math.max(0, 1 - run.fallTime * 2.2);
    return [[-13 + flail * 24, -8], [14 - flail * 24, -12 - Math.abs(flail) * 9]];
  }
  if (run.airborne) {
    const flightTime = run.poseFlightTime ?? 0;
    const falling = Math.max(0, -run.vy / 418);
    const peak = ease(1 - Math.abs(run.vy) / 425) * (1 - .6 * falling);
    const feet = [[19 + 9 * falling, -7 - 31 * peak], [-19 - 6 * falling, -8 - 18 * peak]];
    const transition = ease(flightTime / .12);
    return run.launchFeet ? feet.map(([x, y], i) =>
      [mix(run.launchFeet[i][0], x, transition), mix(run.launchFeet[i][1], y, transition)]) : feet;
  }

  const feet = [0, 1].map(index => {
    const phase = (run.stride / Math.PI + index) % 2;
    const swing = phase >= 1;
    const t = swing ? phase - 1 : phase;
    const reach = Math.PI / .057 / 2;
    const travel = swing ? mix(-reach, reach, ease(t)) : mix(reach, -reach, t);
    const lift = swing ? Math.sin(Math.PI * t) * (17 - 8 * run.duck) : 0;
    return [travel + (index ? 3 : -3), -6 - lift];
  });
  if (!run.touchdownFeet || !run.landing) return feet;

  const progress = 1 - run.landing;
  return feet.map(([x, y], i) => [
    mix(run.touchdownFeet[i][0], x, ease(progress / .76)),
    mix(mix(run.touchdownFeet[i][1], -6, ease(.62 + progress * 2.5)), y, ease(progress / .76)),
  ]);
}

function runnerPose(run, mode) {
  const airborne = run.airborne && !run.fallSide;
  const feet = runnerFeet(run, mode);
  const tilt = Math.max(-.78, Math.min(.78, run.tilt * .48 + run.balance * .94));
  const duck = run.duck;
  const cycle = mode === "menu" || airborne ? 0 : run.stride;
  const runningBob = mode === "play" && !airborne && !run.fallSide ? Math.sin(cycle) ** 2 * 3 : 0;
  const next = run.level.obstacles[run.jumps];
  const braceForJump = mode === "play" && !airborne && !run.support && next ?
    .85 * ease(1 - (next.x - next.lead - run.x) / 40) : 0;
  const crouch = Math.min(31, run.compression * 22 + duck * 29 + braceForJump * 12);
  const hips = [tilt * 14 + run.brace * 2, -43 + crouch - runningBob];
  const torso = tilt * (1.02 - duck * .25) + duck * .52 + braceForJump * .12 + run.compression * .08;
  const armSwing = Math.cos(cycle);
  return { hips, torso, feet, duck, airborne, armSwing };
}

function rigLeg(pose, index) {
  const far = index === 1;
  const hips = [pose.hips[0] + (far ? 5 : -5), pose.hips[1]];
  const foot = [...pose.feet[index]];
  const legLength = 56;
  const dy = foot[1] - hips[1];
  const reach = Math.sqrt(Math.max(0, (legLength - .1) ** 2 - dy ** 2));
  foot[0] = hips[0] + Math.max(-reach, Math.min(reach, foot[0] - hips[0]));
  const leg = solveLimb(hips, foot, 29, 27, 1);
  const fabric = far ? "#375d56" : "#53756a";
  const trim = far ? "#799888" : "#a4b89a";
  rigSegment(leg.root, leg.joint, 8.4, 6.7, fabric, trim);
  rigSegment(leg.joint, leg.end, 6.9, 5.1, fabric, trim);
  ctx.save();
  ctx.translate(...leg.end);
  ctx.rotate(pose.airborne ? (far ? -.19 : .22) : 0);
  oval(4, 1, 10, 5, "#e7d7b1", ink, 2.6);
  path([[-2, 3], [12, 3]], null, "#939184", 1.5);
  ctx.restore();
}

function rigArm(run, pose, far) {
  const swing = pose.armSwing * (far ? 1 : -1);
  const shoulder = [far ? 12 : -13, -33];
  const effort = Math.min(1, Math.abs(run.tilt) + Math.abs(run.brace) * .4);
  const flail = run.fallSide ? Math.sin(run.fallTime * 22 + (far ? 0 : Math.PI)) *
    Math.max(0, 1 - run.fallTime * 2) : 0;
  const spread = pose.airborne ? 11 : 0;
  const hand = [shoulder[0] + swing * 17 + (far ? 1 : -1) * (7 + spread + effort * 8) + flail * 22,
    -7 - spread - effort * 9 - Math.abs(flail) * 27 - pose.duck * 6];
  const arm = solveLimb(shoulder, hand, 17, 16, far ? -1 : 1);
  const fabric = far ? "#b9694d" : "#db8a61";
  rigSegment(arm.root, arm.joint, 5.8, 4.6, fabric, null);
  rigSegment(arm.joint, arm.end, 4.7, 3.7, fabric, null);
  oval(...arm.end, 5, 5.6, far ? "#d99971" : "#e7ac7e", ink, 2);
}

function rigTorso(pose) {
  oval(1, -20, 22, 27 - pose.duck * 2, "#b95c45", ink, 4);
  path([[-12, -35], [-7, -11], [-5, 0]], null, "#ecaa80", 2.5);
  path([[9, -37], [11, -20], [10, -4]], null, "#793e35", 2);
  path([[3, -15], [11, -12], [17, -15]], null, "#dc8964", 2);
  box(9, -27, 4, 5, "#ddcb9e");
}

function runnerHeadAngle(run, pose) {
  return -pose.torso * .15 + run.spin * .026;
}

function turnedPoint(x, y, angle) {
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];
}

function bucketRim(run, side) {
  const pose = runnerPose(run, "play");
  const lip = turnedPoint(side * 23, -38, run.spin * .048);
  const handoff = turnedPoint(lip[0] + 2, lip[1] - 37, pose.torso + runnerHeadAngle(run, pose));
  const neck = turnedPoint(0, -41, pose.torso);
  let x = pose.hips[0] + neck[0] + handoff[0];
  let y = pose.hips[1] + neck[1] + handoff[1];
  if (run.fallSide) {
    const tumble = Math.min(1, run.fallTime / .48);
    const turn = ease(tumble);
    [x, y] = turnedPoint(x, y, run.fallSide * turn * 1.53);
    x += run.fallSide * turn * 15;
    y -= 17 * Math.sin(tumble * Math.PI);
  }
  return [run.x + x, ground - run.y + y];
}

function drawRunner(x, y, run, mode) {
  const surface = run.support?.h ?? 0;
  oval(x, y - surface + 5, 22 + Math.max(0, run.y - surface) * .09, 6, "#273a365f");
  ctx.save();
  ctx.translate(x, y - run.y);
  if (run.fallSide) {
    const tumble = Math.min(1, run.fallTime / .48);
    if (tumble > .64 && tumble < 1) impactBurst(run.fallSide, tumble);
    ctx.translate(run.fallSide * ease(tumble) * 15, -17 * Math.sin(tumble * Math.PI));
    ctx.rotate(run.fallSide * ease(tumble) * 1.53);
  }
  const pose = runnerPose(run, mode);
  rigLeg(pose, 1);
  rigLeg(pose, 0);
  ctx.translate(...pose.hips);
  oval(0, -2, 14, 9, "#45675d", ink, 2.5);
  ctx.rotate(pose.torso);
  rigArm(run, pose, true);
  rigTorso(pose);
  rigArm(run, pose, false);

  ctx.translate(0, -41);
  oval(0, 0, 8, 9, "#d09871", ink, 2);
  ctx.rotate(runnerHeadAngle(run, pose));
  ctx.translate(0, 41);
  const panic = Math.min(1, Math.abs(run.balance) / FALL_BALANCE);
  characterFace(Boolean(run.fallSide || Math.abs(run.balance) > run.safeBalance), panic, mode === "end" && run.won);
  bucket(run);
  ctx.restore();
}


