window.ICE={"style": "flat", "level": 2, "jitter": 0.16, "seed": 21, "speed": 0.16};

(function(){
var C=window.ICE||{};
var cv=document.getElementById('ice'),ctx=cv.getContext('2d'),fig=cv.parentNode;
var W=0,H=0,dpr=1,S=100,cx=0,wy=0;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var rnd=mulberry(C.seed||7);
function norm(v){var l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function rgba(c,a){return'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a.toFixed(3)+')'}
function clamp(x,a,b){return x<a?a:x>b?b:x}

/* ---------- mesh: icosphere shaped into an iceberg ---------- */
function ico(level){
  var t=(1+Math.sqrt(5))/2;
  var v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm);
  var f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(var l=0;l<level;l++){
    var cache={},nf=[];
    var mid=function(a,b){var k=a<b?a+'_'+b:b+'_'+a;if(cache[k]!==undefined)return cache[k];
      v.push(norm([(v[a][0]+v[b][0])/2,(v[a][1]+v[b][1])/2,(v[a][2]+v[b][2])/2]));return cache[k]=v.length-1};
    f.forEach(function(t){var a=mid(t[0],t[1]),b=mid(t[1],t[2]),c=mid(t[2],t[0]);nf.push([t[0],a,c],[t[1],b,a],[t[2],c,b],[a,b,c])});
    f=nf;
  }
  /* rotate so vertex 0 sits on the +Y pole */
  var a=v[0],ax=cross(a,[0,1,0]),s=Math.hypot(ax[0],ax[1],ax[2]),c=a[1];
  if(s>1e-6){ax=[ax[0]/s,ax[1]/s,ax[2]/s];
    v=v.map(function(p){var d=dot(ax,p),cr=cross(ax,p);
      return[p[0]*c+cr[0]*s+ax[0]*d*(1-c),p[1]*c+cr[1]*s+ax[1]*d*(1-c),p[2]*c+cr[2]*s+ax[2]*d*(1-c)]})}
  return{v:v,f:f};
}
function shape(p){
  var y=p[1],u=Math.max(0,y),d=Math.max(0,-y);
  var n=.5*Math.sin(3.1*p[0]+2*p[1]+1.3)+.3*Math.sin(5.3*p[1]-2.1*p[2]+2.2)+.2*Math.sin(7.7*p[2]+3.3*p[0]);
  var j=(rnd()-.5)*(C.jitter||0);
  var lobe=y<0?.20*Math.sin(4.6*p[0]-3.1*p[2]+d*5.5)+.10*Math.sin(9*p[2]+d*4):0;
  var s=(y>=0?.80-.22*u:.80+.52*d)*(1+.17*n+j+lobe);
  var X=p[0]*s+y*.16-(y<0?d*.20:0), Z=p[2]*s*.80, Y;
  if(y>=0){Y=Math.pow(u,.86)*.90*(1+.10*n);
    Y+=.30*u*u*(.5+.5*Math.sin(5*p[0]+2.4*p[2]+1));
    Y+=.34*u*Math.max(0,Math.sin(4.2*p[0]+1.0)*Math.sin(3.4*p[2]+2.1))}
  else{Y=-d*2.0*(1+.12*n+j*.5)*(1-.10*Math.max(0,Math.sin(6*p[0]+2*p[2])))}
  return[X,Y,Z];
}
var base=ico(C.level||2), V=base.v.map(shape), polys=[];
function clipPoly(pts,keepAbove){
  var out=[];
  for(var i=0;i<pts.length;i++){
    var a=pts[i],b=pts[(i+1)%pts.length],ia=keepAbove?a[1]>=0:a[1]<=0,ib=keepAbove?b[1]>=0:b[1]<=0;
    if(ia)out.push(a);
    if(ia!==ib){var t=(0-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,0,a[2]+(b[2]-a[2])*t])}
  }
  return out;
}
base.f.forEach(function(f){
  var a=V[f[0]],b=V[f[1]],c=V[f[2]];
  var n=norm(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]));
  var cen=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];
  if(dot(n,[cen[0],cen[1]+.55,cen[2]])<0)n=[-n[0],-n[1],-n[2]];
  var tri=[a,b,c],hasA=tri.some(function(p){return p[1]>0}),hasB=tri.some(function(p){return p[1]<0});
  var jit=rnd();
  if(hasA){var pa=clipPoly(tri,true);if(pa.length>=3)polys.push({p:pa,n:n,side:1,j:jit})}
  if(hasB){var pb=clipPoly(tri,false);if(pb.length>=3)polys.push({p:pb,n:n,side:-1,j:jit})}
});

/* ---------- palettes ---------- */
var P={
 low :{aD:[30,86,74],aL:[200,250,228],snow:[244,255,251],uD:[6,28,38],uL:[28,122,106],uA:.82,eA:'rgba(205,255,232,.34)',eU:'rgba(0,217,41,.20)',lw:.7,
       wt:'rgba(0,217,41,.13)',wm:'rgba(8,50,58,.58)',wb:'rgba(11,17,24,0)',hz:.55},
 wire:{wt:'rgba(0,217,41,.10)',wm:'rgba(6,30,36,.60)',wb:'rgba(11,17,24,0)',hz:.30},
 soft:{aD:[84,118,124],aL:[236,252,247],snow:[252,255,253],uD:[8,46,54],uL:[48,182,160],uA:.66,lw:.6,
       wt:'rgba(60,200,170,.20)',wm:'rgba(10,58,66,.52)',wb:'rgba(11,17,24,0)',hz:.5},
 flat:{aD:[24,104,84],aL:[224,255,240],snow:[255,255,255],uD:[4,44,38],uL:[0,168,70],uA:.94,lw:.6,steps:4,
       wt:'rgba(0,217,41,.14)',wm:'rgba(6,40,40,.62)',wb:'rgba(11,17,24,0)',hz:.45}
}[C.style];
var L=norm([-.45,.75,.65]);

/* ---------- layout ---------- */
function resize(){
  var r=cv.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);
  W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  S=Math.min(W*.29,H*.222);cx=W*.5;wy=H*.115+.95*S;
  fig.style.setProperty('--wy',(wy/H*100).toFixed(2)+'%');
  parts.length=0;for(var i=0;i<46;i++)parts.push({x:rnd()*W,y:wy+rnd()*(H-wy),v:3+rnd()*9,r:.6+rnd()*1.6,ph:rnd()*6.28,a:.12+rnd()*.28});
  draw(cur);
}
var parts=[];
function ys(x,t){return wy+Math.sin(x*.032+t*1.3)*1.5+Math.sin(x*.011-t*.8)*1.1}

/* ---------- drawing ---------- */
function drawWater(t){
  var g=ctx.createLinearGradient(0,wy,0,H);g.addColorStop(0,P.wt);g.addColorStop(.42,P.wm);g.addColorStop(1,P.wb);
  ctx.beginPath();ctx.moveTo(0,ys(0,t));for(var x=0;x<=W;x+=8)ctx.lineTo(x,ys(x,t));ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fillStyle=g;ctx.fill();
  /* light shafts */
  for(var i=0;i<5;i++){
    var x0=W*(.08+.2*i)+Math.sin(t*.25+i*1.7)*24,w=22+i%3*10;
    var gg=ctx.createLinearGradient(0,wy,0,wy+H*.62);gg.addColorStop(0,'rgba(170,255,215,'+(C.style==='wire'?.03:.075)+')');gg.addColorStop(1,'rgba(170,255,215,0)');
    ctx.beginPath();ctx.moveTo(x0,wy+2);ctx.lineTo(x0+w,wy+2);ctx.lineTo(x0+w+70,wy+H*.62);ctx.lineTo(x0-50,wy+H*.62);ctx.closePath();ctx.fillStyle=gg;ctx.fill();
  }
  if(C.style==='wire'){ /* sonar rings from the keel + depth ticks */
    ctx.save();ctx.beginPath();ctx.rect(0,wy,W,H-wy);ctx.clip();
    for(var k=0;k<3;k++){var ph=((t*.22+k/3)%1),rx=S*(.5+ph*2.6);
      ctx.beginPath();ctx.ellipse(cx,wy+S*1.75,rx,rx*.2,0,0,Math.PI*2);ctx.strokeStyle='rgba(0,217,41,'+(.34*(1-ph)).toFixed(3)+')';ctx.lineWidth=1;ctx.stroke()}
    ctx.restore();
    ctx.strokeStyle='rgba(148,163,184,.30)';ctx.lineWidth=1;
    for(var d=0;d<=10;d++){var yy=wy+d*S*.24;ctx.beginPath();ctx.moveTo(W-30,yy);ctx.lineTo(W-(d%5===0?12:20),yy);ctx.stroke()}
    ctx.beginPath();ctx.moveTo(W-30,wy);ctx.lineTo(W-30,wy+S*2.4);ctx.stroke();
  }
}
function drawParts(t,dt){
  ctx.save();ctx.beginPath();ctx.rect(0,wy,W,H-wy);ctx.clip();
  parts.forEach(function(p){p.y-=p.v*dt;p.x+=Math.sin(t*.6+p.ph)*.15;if(p.y<wy){p.y=H;p.x=Math.random()*W}
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fillStyle='rgba(190,255,225,'+(p.a*clamp((p.y-wy)/80,0,1)).toFixed(3)+')';ctx.fill()});
  ctx.restore();
}
function facets(ang){
  var ca=Math.cos(ang),sa=Math.sin(ang),out=[];
  for(var i=0;i<polys.length;i++){
    var q=polys[i],n=q.n,rn=[n[0]*ca+n[2]*sa,n[1],-n[0]*sa+n[2]*ca],back=rn[2]<=0;
    if(back&&!(C.style==='wire'))continue;
    var pts=[],zs=0,ys_=0;
    for(var k=0;k<q.p.length;k++){var p=q.p[k],x=p[0]*ca+p[2]*sa,z=-p[0]*sa+p[2]*ca,pf=1+z*.07;
      pts.push([cx+x*S*pf,wy-p[1]*S*pf]);zs+=z;ys_+=p[1]}
    out.push({pts:pts,z:zs/q.p.length,rn:rn,side:q.side,cy:ys_/q.p.length,j:q.j,back:back});
  }
  out.sort(function(a,b){return a.z-b.z});return out;
}
function path(pts){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath()}
function drawBerg(list,side){
  list.forEach(function(f){
    if(f.side!==side)return;
    var lam=Math.max(0,dot(f.rn,L)),sh=.30+.70*lam;
    if(P.steps)sh=Math.round(sh*P.steps)/P.steps;
    sh=clamp(sh+(f.j-.5)*.06,0,1);
    path(f.pts);
    if(C.style==='wire'){
      if(side===1){
        if(f.back){ctx.strokeStyle='rgba(0,217,41,.14)';ctx.lineWidth=.6;ctx.stroke();return}
        ctx.fillStyle='rgba(0,217,41,'+(.04+.10*lam).toFixed(3)+')';ctx.fill();
        ctx.shadowColor='rgba(0,217,41,.7)';ctx.shadowBlur=7;ctx.strokeStyle='rgba(90,255,130,.92)';ctx.lineWidth=1;ctx.stroke();ctx.shadowBlur=0;
      }else{
        var dd=clamp(-f.cy/2.1,0,1);
        if(f.back){ctx.strokeStyle='rgba(0,217,41,'+(.07*(1-dd)).toFixed(3)+')';ctx.lineWidth=.5;ctx.stroke();return}
        ctx.fillStyle='rgba(0,217,41,'+(.02+.05*lam).toFixed(3)+')';ctx.fill();
        ctx.strokeStyle='rgba(0,217,41,'+(.34-.20*dd).toFixed(3)+')';ctx.lineWidth=.8;ctx.stroke();
      }
      return;
    }
    if(side===1){
      var col=mix(P.aD,P.aL,sh);col=mix(col,P.snow,clamp((f.rn[1]-.40)/.45,0,1)*.65);
      ctx.fillStyle=rgba(col,1);ctx.fill();
      ctx.strokeStyle=P.eA||rgba(col,1);ctx.lineWidth=P.lw;ctx.stroke();
    }else{
      var dd2=clamp(-f.cy/2.1,0,1),c2=mix(P.uD,P.uL,sh*(1-.55*dd2));
      ctx.fillStyle=rgba(c2,P.uA*(1-.42*dd2));ctx.fill();
      ctx.strokeStyle=P.eU||rgba(c2,P.uA*(1-.42*dd2));ctx.lineWidth=P.lw;ctx.stroke();
    }
  });
}
function drawSurface(t){
  var g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(160,255,210,0)');g.addColorStop(.2,'rgba(160,255,210,.55)');g.addColorStop(.8,'rgba(160,255,210,.55)');g.addColorStop(1,'rgba(160,255,210,0)');
  ctx.beginPath();ctx.moveTo(0,ys(0,t));for(var x=0;x<=W;x+=6)ctx.lineTo(x,ys(x,t));ctx.strokeStyle=g;ctx.lineWidth=1.2;ctx.stroke();
  for(var i=0;i<3;i++){var ph=((t*.18+i/3)%1);ctx.beginPath();ctx.ellipse(cx,wy+1,S*(.78+ph*.75),3+ph*5,0,0,6.283);ctx.strokeStyle='rgba(190,255,225,'+(.34*(1-ph)).toFixed(3)+')';ctx.lineWidth=1;ctx.stroke()}
}
function haze(){
  var g=ctx.createLinearGradient(0,wy,0,wy+S*2.3);g.addColorStop(0,'rgba(11,17,24,0)');g.addColorStop(1,'rgba(11,17,24,'+P.hz+')');
  ctx.fillStyle=g;ctx.fillRect(0,wy,W,S*2.4);
}
var cur=.7,last=0;
function draw(ang,t,dt){
  t=t||0;dt=dt||0;ctx.clearRect(0,0,W,H);
  drawWater(t);
  var list=facets(ang);
  drawBerg(list,-1);haze();drawParts(t,dt);drawSurface(t);drawBerg(list,1);
}

/* ---------- loop: pauses off-screen / hidden tab; static for reduced motion ---------- */
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var fz=(location.search.match(/[?&]f=([\d.]+)/)||[])[1];
var run=false,vis=true,raf=0,t0=0;
function tick(ts){
  if(!run)return;raf=requestAnimationFrame(tick);
  if(!t0)t0=ts;var t=(ts-t0)/1000,dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;
  cur=(C.speed||.17)*t+.7;draw(cur,t,dt);
}
function start(){if(run||reduce||fz!==undefined||!vis||document.hidden)return;run=true;last=0;raf=requestAnimationFrame(tick)}
function stop(){run=false;cancelAnimationFrame(raf)}
if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;vis?start():stop()},{threshold:.05}).observe(cv);
document.addEventListener('visibilitychange',function(){document.hidden?stop():start()});
addEventListener('resize',resize);
if(fz!==undefined)cur=parseFloat(fz);
resize();start();
})();
