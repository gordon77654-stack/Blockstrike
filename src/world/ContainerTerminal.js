export class ContainerTerminal {
  constructor() {
    this.name = 'CONTAINER TERMINAL';
    this.w = 32;
    this.h = 32;
    this.playerSpawn = { x: 16, y: 28 };
    this.targetSpawns = [[16, 9], [7, 16], [24, 16], [11, 21], [20, 22], [16, 14]];
    this.targetLocations = this.targetSpawns.concat([[5, 12], [26, 18], [10, 23], [22, 8], [6, 21], [25, 24], [14, 18], [19, 12]]);
    this.grid = Array.from({ length: this.h }, (_, y) =>
      Array.from({ length: this.w }, (_, x) =>
        x === 0 || y === 0 || x === this.w - 1 || y === this.h - 1 ? 1 : 0
      )
    );
    this.colors = {
      1: '#596769',
      2: '#c45a43',
      3: '#31858a',
      4: '#d4a642',
      5: '#5477a1',
      6: '#6a7774',
      7: '#a49c83',
    };

    // Staggered freight stacks make a clear center lane with two flanking routes.
    this.put(2, 3, 5, 6, 2);
    this.put(25, 3, 5, 7, 3);
    this.put(12, 4, 8, 2, 6);
    this.put(8, 10, 2, 9, 3);
    this.put(22, 10, 2, 9, 2);
    this.put(12, 12, 3, 2, 4);
    this.put(17, 16, 3, 2, 5);
    this.put(13, 20, 6, 2, 7);
    this.put(3, 23, 6, 6, 4);
    this.put(24, 23, 5, 6, 5);
    this.put(11, 26, 3, 2, 6);
    this.put(19, 26, 3, 2, 6);
  }

  put(x, y, width, height, id) {
    for (let row = y; row < y + height; row++) {
      for (let col = x; col < x + width; col++) this.grid[row][col] = id;
    }
  }

  at(x, y) {
    return this.grid[Math.floor(y)]?.[Math.floor(x)] || 0;
  }

  solid(x, y) {
    return this.at(x, y) !== 0;
  }
}
