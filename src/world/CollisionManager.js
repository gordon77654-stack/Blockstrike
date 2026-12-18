export class CollisionManager {
  constructor(map) { this.map = map; }

  blocked(x, y, radius) {
    const minX = Math.floor(x - radius + .5), maxX = Math.floor(x + radius + .5);
    const minY = Math.floor(y - radius + .5), maxY = Math.floor(y + radius + .5);
    for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) {
      if (!this.map.solid(cx, cy)) continue;
      const nearestX = Math.max(cx - .5, Math.min(x, cx + .5));
      const nearestY = Math.max(cy - .5, Math.min(y, cy + .5));
      const dx = x - nearestX, dy = y - nearestY;
      if (dx * dx + dy * dy < radius * radius) return true;
    }
    return false;
  }
}
