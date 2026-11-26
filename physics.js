"use strict";

const FALL_BALANCE = .90;
const WIND_STRENGTH = .72;

const DIFFICULTIES = {
  easy:   { margin: .09, pull: .52, spill: .66, wind: .64, bump: 10 },
  normal: { margin: .045, pull: .75, spill: .83, wind: .82, bump: 13 },
  hard:   { margin: 0, pull: 1, spill: 1, wind: 1, bump: 16 },
};

class Run {
  constructor(level, difficulty = "hard") {
    this.level = level;
    this.rules = DIFFICULTIES[difficulty];
    this.x = 95;
    this.y = 0;
    this.vy = 0;
    this.speed = level.speed;
    this.time = 0;
    this.water = 100;
    this.input = 0;
    this.brace = 0;
    this.landingSpin = 0;
    this.landingWave = 0;
    this.cleanJump = false;
    this.stride = 0;
    this.landing = 0;
    this.tilt = 0;
    this.spin = 0;
    this.slosh = 0;
    this.waveSpeed = 0;
    this.spilled = 0;
    this.spillSide = 0;
    this.flow = 0;
    this.jumps = 0;
    this.obstacle = null;
    this.support = null;
    this.duckInput = false;
    this.duck = 0;
    this.hitGate = null;
    this.gateHitTime = -Infinity;
    this.done = false;
    this.fallSide = 0;
    this.fallTime = 0;
  }

  get gust() {
    return this.level.gusts.find(zone => this.x >= zone.x && this.x < zone.end);
  }

  get airborne() {
    return this.obstacle !== null;
  }

  get compression() {
    if (!this.landing) return 0;
    const time = (1 - this.landing) / 4;
    return Math.min(1, time / .052) * Math.pow(this.landing, .7);
  }

  spill(amount, side = Math.sign(this.balance) || 1) {
    const loss = Math.min(this.water, amount);
    if (loss <= 0) return;
    if (this.spillSide !== side) this.spilled = 0;
    this.spillSide = side;
    this.water -= loss;
    this.spilled += loss;
  }

  updateOverflow(dt) {
    const lean = this.balance;
    const excess = Math.max(0, Math.abs(lean) - this.safeBalance);
    if (!excess || !this.water) {
      this.flow = 0;
      return;
    }
    const side = Math.sign(lean);
    const fullness = this.water / 100;
    const rate = excess * (43 + 16 * Math.min(1, excess)) *
      (.79 + .21 * fullness) * this.rules.spill;
    if (Math.sign(this.flow) !== side) this.flow = 0;
    this.flow += (side * rate - this.flow) * -Math.expm1(-dt * 22);
    this.spill(Math.abs(this.flow) * dt, side);
  }

  advance(dt) {
    if (this.done) return;
    if (this.fallSide) {
      this.fallTime += dt;
      this.vy -= 1300 * dt;
      const floor = this.support?.h ?? 0;
      this.y = Math.max(floor, this.y + this.vy * dt);
      this.done = this.fallTime >= .7 && this.y === floor;
      return;
    }
    this.time += dt;
    this.duck += (Number(this.duckInput) - this.duck) * (1 - Math.exp(-15 * dt));
    this.landing = Math.max(0, this.landing - dt * 4);
    const next = this.level.obstacles[this.jumps];
    if (!this.airborne && !this.support && next && this.x >= next.x - next.lead) {
      this.obstacle = next;
      this.jumps++;
      this.y = .01;
      this.vy = next.launch ?? 418;
      this.cleanJump = Math.abs(this.balance) <= .12;
      const wobble = Math.min(1, Math.max(0, (Math.abs(this.balance) - .10) / .4));
      this.spin += next.kick * .95 * wobble;
      this.waveSpeed += next.kick * .53 * wobble;
    }

    this.x = Math.min(this.level.length, this.x + this.speed * dt);
    if (this.support && this.x >= this.support.x + this.support.w) {
      this.cleanJump = Math.abs(this.balance) <= .12;
      this.obstacle = { kick: -this.support.kick * .76 };
      this.support = null;
      this.vy = 0;
    }
    if (this.airborne) {
      const previousHeight = this.y;
      this.vy -= 885 * dt;
      this.y += this.vy * dt;
      const platform = this.obstacle.platform && this.x >= this.obstacle.x &&
        this.x < this.obstacle.x + this.obstacle.w && previousHeight >= this.obstacle.h;
      const floor = platform ? this.obstacle.h : 0;
      if (this.vy <= 0 && this.y <= floor) {
        const impact = Math.min(1, Math.abs(this.vy) / 418);
        const kick = this.obstacle.kick * impact;
        const lean = Math.abs(this.balance);
        const imbalance = Math.max(0, Math.min(1, (lean - .12) / .48));
        this.cleanJump = false;
        this.y = floor;
        this.vy = 0;
        this.landing = 1;
        this.stride = 0;
        this.landingSpin += kick * 3.4 * imbalance;
        this.landingWave += kick * 1.85 * imbalance;
        this.support = platform ? this.obstacle : null;
        this.obstacle = null;
      }
    } else {
      this.stride += this.speed * dt * .057;
    }

    for (const gate of this.level.gates) {
      if (this.hitGate === gate || this.x + 9 < gate.x || this.x - 9 > gate.x + gate.w) continue;
      const head = this.y + 169 - this.duck * 48;
      if (head > gate.floor + gate.clearance) {
        this.hitGate = gate;
        this.gateHitTime = this.time;
        this.spill(this.rules.bump, -1);
        this.landingSpin -= 1.15;
        this.landingWave -= 1.8;
      }
    }

    const sway = Math.sin(this.time * 2.6) * 1.9 + Math.sin(this.time * 4.2) * .55;
    const settle = 1 - Math.exp(-16 * dt);
    this.spin += this.landingSpin * settle;
    this.waveSpeed += this.landingWave * settle;
    this.landingSpin *= 1 - settle;
    this.landingWave *= 1 - settle;

    this.brace += (this.input - this.brace) * (1 - Math.exp(-12 * dt));
    const steady = this.cleanJump && this.airborne;
    const outside = Math.max(0, Math.abs(this.balance) - this.safeBalance);
    const side = Math.sign(this.balance);
    const restoring = outside === 0 ? this.tilt * (steady ? 7 : 4) : 0;
    const pull = outside > 0 ? side * Math.min(1.75, .40 + 2.8 * outside) * this.rules.pull : 0;
    const puddles = this.level.puddles;
    const wet = !this.airborne && !this.support &&
      puddles?.some(puddle => this.x >= puddle.x && this.x < puddle.x + puddle.w);
    const slip = wet ? Math.sin(this.time * 8) * .85 : 0;
    const torque = this.brace * (wet ? 4.9 : 6.4) + slip + sway * (outside > 0 ? 0 : steady ? .15 : 1) +
      pull - restoring - this.spin * (steady ? 8 : 4.2);
    this.spin += torque * dt;
    const zone = this.gust;
    const edge = zone ? Math.min(1, (this.x - zone.x) / 55, (zone.end - this.x) / 55) : 0;
    const wind = !this.airborne && zone ? zone.drift * edge * WIND_STRENGTH * this.rules.wind : 0;
    this.tilt = Math.max(-1.12, Math.min(1.12, this.tilt + (this.spin + wind) * dt));
    this.waveSpeed += (this.spin * 2.5 + wind * 1.2 - this.slosh * 32 - this.waveSpeed * (steady ? 9 : 6.2)) * dt;
    this.slosh += this.waveSpeed * dt;
    this.updateOverflow(dt);
    if (Math.abs(this.balance) > FALL_BALANCE) {
      this.fallSide = Math.sign(this.balance);
      this.vy = Math.min(0, this.vy);
      this.spill(Math.min(14, this.water), this.fallSide);
      this.flow = 0;
    } else {
      this.done = this.x >= this.level.length;
    }
  }

  get balance() {
    return this.tilt + this.slosh;
  }

  get safeBalance() {
    return this.level.balanceZone + this.rules.margin;
  }

  get won() {
    return this.done && !this.fallSide && this.water >= this.level.threshold;
  }
}

if (typeof module !== "undefined") module.exports = { Run, FALL_BALANCE };







