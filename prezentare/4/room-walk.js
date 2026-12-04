/* A visibility graph around furniture footprints, in the cabinet's local X/Z plane. */
function createRoomWalkPlan(T, footprints) {
  const limits={left:-2.48,right:2.48,back:-3.56,front:-.16};
  const margin=.15, epsilon=.0001;
  let blocks=[];
  function layout(furnishings){
    blocks=[...footprints,...furnishings].map(b=>({
      left:b.min.x-margin,right:b.max.x+margin,back:b.min.z-margin,front:b.max.z+margin
    }));
  }
  function free(x,z){
    return x>=limits.left&&x<=limits.right&&z>=limits.back&&z<=limits.front&&
      !blocks.some(b=>x>b.left+epsilon&&x<b.right-epsilon&&z>b.back+epsilon&&z<b.front-epsilon);
  }
  function nearest(point){
    const x=Math.max(limits.left,Math.min(limits.right,point.x));
    const z=Math.max(limits.back,Math.min(limits.front,point.y));
    if(free(x,z))return new T.Vector2(x,z);
    const xs=[x,limits.left,limits.right],zs=[z,limits.back,limits.front];
    for(const b of blocks){xs.push(b.left,b.right);zs.push(b.back,b.front)}
    let best=null,shortest=Infinity;
    for(const px of xs)for(const pz of zs){
      const sq=(px-x)**2+(pz-z)**2;
      if(sq<shortest&&free(px,pz)){best=new T.Vector2(px,pz);shortest=sq}
    }
    return best;
  }
  function clearLine(a,b){
    // Intersect the open interior of each footprint; touching a padded corner is safe.
    for(const rect of blocks){
      let enter=0,leave=1;
      for(const [start,delta,min,max] of [[a.x,b.x-a.x,rect.left,rect.right],[a.y,b.y-a.y,rect.back,rect.front]]){
        if(Math.abs(delta)<epsilon){
          if(start<=min+epsilon||start>=max-epsilon){leave=-1;break}
        }else{
          const lo=(min+epsilon-start)/delta,hi=(max-epsilon-start)/delta;
          enter=Math.max(enter,Math.min(lo,hi));leave=Math.min(leave,Math.max(lo,hi));
        }
      }
      if(enter<leave)return false;
    }
    return true;
  }
  function route(from,requested){
    const goal=nearest(requested);
    if(!goal||from.distanceTo(goal)<.035)return [];
    if(clearLine(from,goal))return [from.clone(),goal];
    const points=[from.clone(),goal];
    for(const b of blocks)for(const x of [b.left,b.right])for(const z of [b.back,b.front]){
      if(free(x,z))points.push(new T.Vector2(x,z));
    }
    const distance=points.map(()=>Infinity),parent=[],visited=new Set();
    distance[0]=0;
    while(true){
      let best=-1;
      for(let i=0;i<points.length;i++){
        if(!visited.has(i)&&distance[i]<Infinity&&(best<0||distance[i]<distance[best]))best=i;
      }
      if(best<0)return [];
      if(best===1)break;
      visited.add(best);
      for(let i=1;i<points.length;i++){
        if(visited.has(i))continue;
        const cost=distance[best]+points[best].distanceTo(points[i]);
        if(cost<distance[i]&&clearLine(points[best],points[i])){distance[i]=cost;parent[i]=best}
      }
    }
    const path=[];
    for(let i=1;i!==undefined;i=parent[i])path.push(points[i]);
    return path.reverse();
  }
  return {layout,nearest,route};
}
