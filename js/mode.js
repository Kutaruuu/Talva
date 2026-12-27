// What the event modes share with the rest of the world, kept apart so nothing has to import in a circle.
export const Z={on:false,list:[],lying:[],grid:new Map(),
 // the closest of them to a point, within r
 near(x,z,r){let b=null,bd=r*r;const i=Math.floor(x/16),j=Math.floor(z/16),n=Math.ceil(r/16);for(let a=i-n;a<=i+n;a++)for(let c=j-n;c<=j+n;c++){const L=this.grid.get(a*8192+c);if(L)for(const q of L){const d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;b=q}}}return b}};
