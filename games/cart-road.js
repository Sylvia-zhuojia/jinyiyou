export const LENGTH = 126
export const DT = 1 / 60
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const ease = (v, t, a) => v + (t - v) * (1 - Math.exp(-a * DT))

function ramp(s, from, to) {
  const f = clamp((s - from) / (to - from), 0, 1)
  return f * f * (3 - 2 * f)
}

// World forward is -Z. Rendering, steering, footing and replay all sample the same road.
export function road(s) {
  return 1.2 * Math.sin(s * .07) + 7 * ramp(s, 9, 29) - 11 * ramp(s, 32, 56) +
    6 * ramp(s, 64, 88) - 8 * ramp(s, 94, 110) + 3 * ramp(s, 117, 135)
}
export function hill(s) {
  return .25 * Math.sin(s * .15) + 1.1 * ramp(s, 10, 40) + 6.6 * ramp(s, 55, 88)
}
export const slope = s => (hill(s + 1) - hill(s - 1)) * .5
export const yaw = s => Math.atan2(road(s + 1) - road(s - 1), 2)
const curvature = s => (yaw(s + 2) - yaw(s - 2)) / 4

export function routeOffset(s, lap) {
  return 1.35 * Math.sin(s * .13 + lap * 1.8) * ramp(s, 0, 12) * (1 - ramp(s, 115, 126))
}

export function pace(s, lap) {
  return 1.61 + .18 * Math.sin(.21 * s + lap * 1.3) - Math.min(.48, Math.abs(curvature(s + 2)) * 7)
}

export function initial(lap = 0, origin=0, limit=LENGTH) {
  return {
    lap, origin, limit, s: origin, t: 0, lead: origin+10, v: 0, x: routeOffset(origin,lap), lateral: 0, tilt: 0, roll: 0,
    turns:0, ascent:0, descent:0,
    steer: 0, swing: 0, swingV: 0, distance: 0, shake: 0, mismatch: 0,
    steady: 0, near: 0, line: 0, peak: 0, risk: 0, danger: '', control: 0,
    safe: 0, driven: 0, turn: 0, fatigue: 0, wheelGap: 0, stepGap: 0, rush: 0,
  }
}

export function advance(f, input) {
  const {s, lap, v} = f
  const bend = curvature(s + 1.2)
  const grade = slope(s + 1)
  const trail = routeOffset(s + 2.5, lap)
  const gap = f.lead - s
  const desired = pace(s, lap)
  const rate = input.speedHelp
    ? clamp(desired + (gap - 10) * .45, .7, 2.27)
    : (.82 + 1.72 * input.pace) * (1 - Math.max(0, grade) * .86)
  const target = input.turnHelp ? (trail - f.x) * .86 : input.dir * 1.65 - f.x * .18 - bend * v * 1.68
  const speed = ease(v, clamp(rate, .29, 2.55), rate < v ? 2.6 : 1.6)
  const lateral = ease(f.lateral, clamp(target, -1.54, 1.54) * Math.min(1, v), 3.8)
  const steer = ease(f.steer, Math.atan2(lateral, .6 + speed) + bend * 1.4, 4)
  // A damped suspension plus a slower second pendulum for the canopy tassels.
  const acceleration = (lateral - f.lateral) / DT + bend * speed * speed
  const angle = clamp(acceleration * .22 + bend * speed * speed * .125, -.36, .36)
    + (.006 + grade*.021) * Math.sin(f.distance * 5.9)
  const roll = f.roll + (24 * (angle - f.tilt) - 4.2 * f.roll) * DT
  const tilt = f.tilt + roll * DT
  const swingV = f.swingV + (12 * (tilt - f.swing) - 2.8 * f.swingV) * DT
  const abs = Math.abs(tilt)
  const x = clamp(f.x + lateral * DT, -2.95, 2.95)
  const ds = Math.min(f.limit-s,speed * DT)
  const distance = Math.hypot(ds,ds*Math.tan(yaw(s))+lateral*DT,ds*grade)
  const delta = yaw(s+ds)-yaw(s)
  const manual = !input.speedHelp && Math.abs(input.pace)>.12 || !input.turnHelp && Math.abs(input.dir)>.12
  const fatigue = ease(f.fatigue,abs,3.8)
  const onPace = Math.abs(gap-10)<2.2 && Math.abs(x-trail)<1.65 && fatigue<.13
  const leaderRate = clamp(pace(f.lead - 10, lap) * clamp(1 + (10 - gap) * .052, .65, 1.17), .82, 2.05)
  const danger = Math.abs(x) >= 2.75 ? '车轮就要出路了' : gap >= 16 ? '跟不上前队了' :
    gap <= 6.5 ? '离前队太近了' : fatigue>.17 ? '车顶回摆过大' : ''
  const risk = danger ? f.risk + DT : Math.max(0, f.risk - DT * 2)
  return {
    lap, origin:f.origin, limit:f.limit, turns:f.turns, v: speed, x, lateral, tilt, roll, steer, swingV, swing: f.swing + swingV * DT,
    t: f.t + DT, s: Math.min(f.limit, s + ds), lead: f.lead + leaderRate * DT,
    ascent:f.ascent+(s>=55&&s<88&&onPace&&speed>.91?DT:0),
    descent:f.descent+(s>=88&&onPace&&speed>.91?DT:0),
    distance: f.distance + distance, wheelGap:f.wheelGap + (delta + (steer-f.steer)*.18)*1.19,
    stepGap:f.stepGap + (delta + (steer-f.steer)*1.14)*.78,
    steady: f.steady + ds * clamp(1 - Math.max(0, abs - .014) * 5.8, 0, 1),
    near: f.near + ds * clamp(1 - Math.max(0, Math.abs(gap - 10) - .84) / 4.65, 0, 1),
    line: f.line + ds * clamp(1 - Math.max(0, Math.abs(x - routeOffset(s, lap)) - .32) / 1.85, 0, 1),
    peak: Math.max(f.peak, abs), shake: fatigue, mismatch: x - trail,
    turn:bend, fatigue, safe:f.safe+(onPace&&speed>.91?DT:0),
    driven:f.driven + (manual?DT:0), rush: (speed-f.v) / DT,
    risk, danger, control: input.dir,
  }
}

export function marks(f) {
  const score = value => Math.round(clamp(value * 100 / Math.max(1, f.s-f.origin), 0, 100))
  return {steady: score(f.steady), near: score(f.near), line: score(f.line),
    total: score(f.steady * .32 + f.near * .33 + f.line * .35)}
}
