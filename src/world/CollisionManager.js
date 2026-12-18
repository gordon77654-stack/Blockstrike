export class CollisionManager{constructor(map){this.map=map}blocked(x,y,r){for(let i=0;i<8;i++){const a=i*Math.PI/4;if(this.map.solid(x+Math.cos(a)*r,y+Math.sin(a)*r))return true}return false}}
