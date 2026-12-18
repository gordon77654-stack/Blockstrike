export class TargetManager {
  constructor(map) {
    this.map = map;
    const pool = map.targetLocations || map.targetSpawns || [[16, 10], [9, 17], [23, 15], [12, 12], [20, 20], [7, 25]];
    const shuffled = [...pool].sort(() => Math.random() - .5);
    this.items = shuffled.slice(0, Math.min(6, shuffled.length)).map(([x, y]) => this.create(x, y));
  }
  create(x, y) { return { x, y, homeX: x, homeY: y, hp: 100, active: true, respawn: 0, hit: 0, walk: Math.random() * 6.28, turn: .5 + Math.random() * 1.5, speed: .45 + Math.random() * .22, phase: Math.random() * 6, attack: 1 + Math.random() * 2 }; }
  hit(target, damage) {
    if (!target?.active) return false;
    target.hp = Math.max(0, target.hp - damage); target.hit = .18;
    if (!target.hp) { target.active = false; target.respawn = 2.2; return true; }
    return false;
  }
  update(dt, player, attack = () => {}) {
    for (const t of this.items) {
      t.hit = Math.max(0, t.hit - dt); t.phase += dt * 4;
      if (!t.active) { t.respawn -= dt; if (t.respawn <= 0) Object.assign(t, this.create(t.homeX, t.homeY)); continue; }
      const dx = player ? player.x - t.x : 0, dy = player ? player.y - t.y : 0, distance = Math.hypot(dx, dy);
      t.attack -= dt;
      if (player && distance < 18 && t.attack <= 0) { attack(t, distance); t.attack = .85 + Math.random() * .35; }
      t.turn -= dt;
      if (t.turn <= 0) { t.walk = player && distance > 7 ? Math.atan2(dy, dx) : player && distance < 4 ? Math.atan2(-dy, -dx) : t.walk + (Math.random() - .5) * 2.8; t.turn = .35 + Math.random() * .45; }
      const nx = t.x + Math.cos(t.walk) * t.speed * dt, ny = t.y + Math.sin(t.walk) * t.speed * dt;
      if (!this.map.solid(nx, ny) && (!player || Math.hypot(nx - player.x, ny - player.y) > 2.4)) { t.x = nx; t.y = ny; } else { t.walk += Math.PI * .65; t.turn = .2; }
    }
  }
}
