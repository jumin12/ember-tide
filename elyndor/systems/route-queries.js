// Road-graph builds and route searches only read the finished terrain and
// colliders. Each edge sample asks for the same exact height once for its
// clearance and again for its slope, so inside one synchronous search every
// (x,z) answer is reused. Nothing outside the search sees the memo.
const routeQueries151={depth:0,hits:0,misses:0};
function routeMemo151(base){
 let table=null;
 return function(x,z,...rest){
  if(rest.length||typeof x!=='number'||typeof z!=='number')return base.call(this,x,z,...rest);
  table??=new XZTable(256);const hit=table.get(x,z);if(hit!==XZ_MISS){routeQueries151.hits++;return hit;}
  const y=base.call(this,x,z);table.set(x,z,y);routeQueries151.misses++;return y;
 };
}
function withRouteQueries151(fn,self,args){
 if(routeQueries151.depth){routeQueries151.depth++;try{return fn.apply(self,args);}finally{routeQueries151.depth--;}}
 const height=heightAt,ground=groundAt,memoHeight=routeMemo151(height),memoGround=routeMemo151(ground);
 heightAt=memoHeight;groundAt=memoGround;routeQueries151.depth=1;
 try{return fn.apply(self,args);}
 finally{routeQueries151.depth=0;if(heightAt===memoHeight)heightAt=height;if(groundAt===memoGround)groundAt=ground;}
}
const routeGraphBefore151=roadGraph;
roadGraph=function(...args){return roadNavGraph&&!routeQueries151.depth?routeGraphBefore151.apply(this,args):withRouteQueries151(routeGraphBefore151,this,args);};
const routeSearchBefore151=findRoute;
findRoute=function(...args){return withRouteQueries151(routeSearchBefore151,this,args);};
