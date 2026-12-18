export class CollisionManager {
  constructor(map) { this.map = map; }

  blocked(x, y, radius) {
    const minX = Math.floor(x - radius), maxX = Math.floor(x + radius);
    const minY = Math.floor(y - radius), maxY = Math.floor(y + radius);
    for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) {
      if (!this.map.solid(cx + .5, cy + .5)) continue;
      const nearestX = Math.max(cx, Math.min(x, cx + 1));
      const nearestY = Math.max(cy, Math.min(y, cy + 1));
      const dx = x - nearestX, dy = y - nearestY;
      if (dx * dx + dy * dy < radius * radius) return true;
    }
    return false;
  }
}
