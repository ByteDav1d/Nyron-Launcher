// Call once per frame. Coordinates are normalized to [-1,1], positive down/right.
// Time is monotonic seconds. Output is additive XYZ in model degrees.
export const defaults = {
  "headYaw": 35,
  "headPitchMin": -15,
  "headPitchMax": 20,
  "bodyYaw": 8,
  "bodyDelaySeconds": 0.12,
  "dampingRatio": 1,
  "settle95Seconds": 0.25,
  "returnAfterSeconds": 2,
  "idleOnly": true
};
export function createGaze(config = defaults) {
  let prev, last, x, y, history = [];
  const head = [0,0], pitch = [0,0], body = [0,0];
  function spring(state, target, dt) {
    const w = 4.744 / config.settle95Seconds;
    const d = state[0] - target, b = state[1] + w*d, e = Math.exp(-w*dt);
    state[0] = target + (d + b*dt)*e;
    state[1] = (state[1] - w*b*dt)*e;
    return state[0];
  }
  return function gaze(px, py, time, idle = true) {
    if (![px,py,time].every(Number.isFinite)) throw new TypeError('Expected finite coordinates and seconds');
    if (!idle || time < prev) {
      for (const s of [head,pitch,body]) s.fill(0);
      x = y = last = prev = undefined;
      history = [];
      return {head:[0,0,0],body:[0,0,0]};
    }
    const dt = prev === undefined ? 0 : time - prev;
    prev = time;
    const clamp = n => Math.max(-1,Math.min(1,n));
    if (px !== x || py !== y) {
      x = px; y = py; last = time;
      history.push([time,clamp(x)]);
    }
    const dx = time-last >= config.returnAfterSeconds ? 0 : clamp(x);
    const dy = time-last >= config.returnAfterSeconds ? 0 : clamp(y);
    const before = time - config.bodyDelaySeconds;
    while (history.length > 1 && history[1][0] <= before) history.shift();
    const delayed = history[0][0] <= before && before-last < config.returnAfterSeconds ? history[0][1] : 0;
    return {
      head:[spring(pitch,dy*(dy<0 ? -config.headPitchMin : config.headPitchMax),dt), spring(head,dx*config.headYaw,dt),0],
      body:[0,spring(body,delayed*config.bodyYaw,dt),0]
    };
  };
}
