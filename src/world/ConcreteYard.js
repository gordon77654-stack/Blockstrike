export class ConcreteYard{constructor(){this.w=32;this.h=32;this.grid=Array.from({length:this.h},(_,y)=>Array.from({length:this.w},(_,x)=>x===0||y===0||x===this.w-1||y===this.h-1?1:0));this.colors={1:'#53676a',2:'#d26d4c',3:'#418d90',4:'#d9a33e',5:'#647da4',6:'#75847c',7:'#c6b997'};this.put(3,3,8,8,2);this.put(21,3,8,8,3);this.put(3,21,8,8,4);this.put(21,21,8,8,5);for(const [x,y,id]of [[9,12,6],[21,18,6],[14,15,7],[17,16,7],[12,19,3],[20,12,4],[15,5,6]])this.grid[y][x]=id;for(let x=12;x<20;x++){this.grid[7][x]=6}}
put(x,y,w,h,id){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.grid[j][i]=id}at(x,y){const a=this.grid[Math.floor(y)]?.[Math.floor(x)];return a||0}solid(x,y){return this.at(x,y)!==0} }


