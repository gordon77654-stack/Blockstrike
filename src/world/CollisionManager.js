export class CollisionManager{constructor(map){this.map=map}blocked(x,y,r){return this.map.solid(x-r,y-r)||this.map.solid(x+r,y-r)||this.map.solid(x-r,y+r)||this.map.solid(x+r,y+r)}}
