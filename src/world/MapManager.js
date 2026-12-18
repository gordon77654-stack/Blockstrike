import { ConcreteYard } from './ConcreteYard.js';
import { ContainerTerminal } from './ContainerTerminal.js';
import { CollisionManager } from './CollisionManager.js';

export class MapManager {
  constructor() {
    this.maps = [new ConcreteYard(), new ContainerTerminal()];
    this.index = 0;
    this.activate();
  }

  activate() {
    this.arena = this.maps[this.index];
    this.collision = new CollisionManager(this.arena);
  }

  cycle() {
    this.index = (this.index + 1) % this.maps.length;
    this.activate();
    return this.arena;
  }
}
