// The same connected-joint renderer used in the approved standalone mascot demo.
// A controller owns one canvas; invisible/old chat avatars do not run animation loops.
export function createRobotMotion(canvas, initialMode='idle', animated=true) {
  const c=canvas.getContext('2d');
  if(!c)return null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0, visible=true, disposed=false;
  const PI=Math.PI, TAU=2*PI;
  const pose={lift:0, lean:0, tilt:0, shoulder:2.43, elbow:2.87, wrist:0, leftShoulder:-2.58,leftElbow:-2.98, joy:0, thinking:0, listen:0};
  let mode=initialMode, start=performance.now(), previous=start, focusX=0, focusY=0, gazeX=0,gazeY=0, nextBlink=start+2200, blinkAt=-1;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,s)=>a+(b-a)*s;
  function path(draw,fill,stroke='#295744',width=2.3){c.beginPath();draw();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}}
  function oval(x,y,rx,ry,fill,stroke=null,w=2){path(()=>c.ellipse(x,y,rx,ry,0,0,TAU),fill,stroke,w)}
  function rounded(x,y,w,h,r,fill,stroke='#315d49',sw=2.3){path(()=>c.roundRect(x,y,w,h,r),fill,stroke,sw)}
  function gradient(x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([n,col])=>g.addColorStop(n,col));return g}
  const shell=()=>gradient(-30,-34,42,45,[[0,'#ffffff'],[.55,'#f9fcf4'],[1,'#c9decf']]);
  const green=()=>gradient(-20,-22,15,30,[[0,'#98d950'],[.55,'#53ac3d'],[1,'#227b39']]);
  function leaf(x,y,scale,rot){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);path(()=>{c.moveTo(0,0);c.bezierCurveTo(-23,-26,-11,-44,19,-49);c.bezierCurveTo(23,-23,14,-7,0,0)},green(),'#367d35',1.5);path(()=>{c.moveTo(0,0);c.quadraticCurveTo(6,-22,14,-34)},null,'#d5f7ab',1.4);c.restore()}
  function segment(x1,y1,x2,y2,width){
    path(()=>{c.moveTo(x1,y1);c.lineTo(x2,y2)},null,'#315d49',width+4);
    path(()=>{c.moveTo(x1,y1);c.lineTo(x2,y2)},null,'#edf6e9',width);
    path(()=>{c.moveTo(x1+2,y1-1);c.lineTo(x2+2,y2-1)},null,'#ffffff',Math.max(3,width*.24));
  }
  function hand(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(.82,.82);
    // Wrist + four rounded fingers and thumb, all one connected silhouette.
    path(()=>{c.moveTo(-8,5);c.quadraticCurveTo(-12,-1,-13,-8);c.lineTo(-18,-15);c.quadraticCurveTo(-22,-20,-18,-23);c.quadraticCurveTo(-15,-26,-11,-21);c.lineTo(-8,-17);
      c.lineTo(-10,-31);c.quadraticCurveTo(-10,-37,-6,-37);c.quadraticCurveTo(-2,-37,-2,-32);c.lineTo(-1,-25);c.lineTo(0,-34);c.quadraticCurveTo(1,-39,5,-38);c.quadraticCurveTo(9,-37,8,-32);c.lineTo(8,-24);c.lineTo(11,-31);c.quadraticCurveTo(13,-36,17,-33);c.quadraticCurveTo(19,-31,17,-26);c.lineTo(15,-20);c.quadraticCurveTo(21,-27,24,-23);c.quadraticCurveTo(27,-19,23,-14);c.lineTo(17,-5);c.quadraticCurveTo(13,5,8,7);c.closePath()},shell(),'#315d49',2.1);
    path(()=>{c.moveTo(-7,-13);c.quadraticCurveTo(0,-18,8,-11)},null,'#accbb0',1.5);
    c.restore();
  }
  function arm(x,y,a,b,w,side){
    const len1=39,len2=35,ex=x+Math.sin(a)*len1,ey=y-Math.cos(a)*len1,hx=ex+Math.sin(b)*len2,hy=ey-Math.cos(b)*len2;
    segment(x,y,ex,ey,19);oval(ex,ey,11,11,'#d3e8c9','#315d49',2);oval(ex,ey,5,5,'#75b04d');
    segment(ex,ey,hx,hy,16);oval(hx,hy,9,9,'#b7d8a8','#315d49',1.8);
    if(side===-1){c.save();c.translate(hx,hy);c.scale(-1,1);hand(0,0,-b-w);c.restore()}else hand(hx,hy,b+w);
  }
  function face(blink,t){
    const joy=pose.joy,think=pose.thinking,listen=pose.listen;
    c.save();c.translate(gazeX*3+think*3,gazeY*2-think*2);
    for(const x of [-30,30]){
      c.save();c.translate(x,-5+think*(x>0?-3:1));c.scale(1,Math.max(.07,1-blink));
      if(joy>.42){path(()=>{c.moveTo(-11,3);c.quadraticCurveTo(0,-17,11,3)},null,'#dcffcb',5.5)}
      else{oval(0,-1,8.5,11.5,'#d8ffc8');oval(2,-4,2.3,3,'white')}
      c.restore()
    }
    c.restore();
    oval(-46,12,9,4.5,joy>.3?'#f8b98a66':'#75be6c39');oval(46,12,9,4.5,joy>.3?'#f8b98a66':'#75be6c39');
    if(think>.55){path(()=>{c.moveTo(-5,19);c.quadraticCurveTo(4,15,10,19)},null,'#ddffcc',3.3)}
    else if(joy>.5){
      path(()=>{c.moveTo(-15,14);c.quadraticCurveTo(0,22,15,14);c.quadraticCurveTo(10,37,0,36);c.quadraticCurveTo(-11,36,-15,14)},'#0a3625','#d9ffc8',2.8);
      oval(0,30,7,3,'#f6b598');
    }else if(listen>.55){oval(0,21,5+Math.sin(t*3)*1.2,6,'#c7fbb2')}
    else path(()=>{c.moveTo(-12,15);c.quadraticCurveTo(0,29,12,15)},null,'#ddffcf',3.9);
  }
  function draw(now,blink){
    const t=reduced.matches?0:now/1000;
    c.setTransform(canvas.width/360,0,0,canvas.height/330,0,0);c.clearRect(0,0,360,330);
    const y=pose.lift, breath=reduced.matches?0:Math.sin(t*2.5)*1.4;
    c.globalAlpha=.10;oval(180,294,64+clamp(y,-12,0)*.5,10+y*.14,'#244b2a');c.globalAlpha=1;
    c.save();c.translate(180,190+y+breath);c.rotate(pose.lean);
    // Feet, legs, articulated arms behind torso.
    segment(-26,57,-31,84,15);segment(26,57,31,84,15);
    rounded(-50,80,37,18,9,shell());rounded(13,80,37,18,9,shell());
    arm(-44,12,pose.leftShoulder,pose.leftElbow,0,-1);
    arm(44,12,pose.shoulder,pose.elbow,pose.wrist,1);
    path(()=>{c.moveTo(-30,-11);c.quadraticCurveTo(-55,3,-51,32);c.quadraticCurveTo(-52,67,-23,74);c.quadraticCurveTo(0,80,23,74);c.quadraticCurveTo(51,67,51,32);c.quadraticCurveTo(55,3,30,-11);c.closePath()},shell());
    rounded(-27,25,54,34,16,'#e4f2d9','#bfd9b4',1.2);
    leaf(-2,51,.60,.32);path(()=>{c.moveTo(-9,53);c.quadraticCurveTo(-3,45,3,40)},null,'#438e38',1.5);
    rounded(-18,-21,36,22,10,'#6bab47','#315d49',2.1);
    // Helmet turns around its neck, plant stays attached to helmet.
    c.save();c.translate(0,-16);c.rotate(pose.tilt);c.translate(0,-55);
    c.save();c.translate(0,-55);c.rotate(reduced.matches?0:Math.sin(t*3)*.065+pose.tilt*.2);path(()=>{c.moveTo(0,10);c.quadraticCurveTo(1,-5,-1,-17)},null,'#39853b',5);leaf(-1,-13,.72,-.88);leaf(-1,-15,.78,.92);c.restore();
    rounded(-87,-20,23,43,12,green(),'#315d49',2.3);rounded(64,-20,23,43,12,green(),'#315d49',2.3);
    path(()=>{c.moveTo(-72,-20);c.bezierCurveTo(-70,-49,-43,-59,0,-59);c.bezierCurveTo(43,-59,70,-49,72,-20);c.bezierCurveTo(79,19,67,47,37,53);c.quadraticCurveTo(0,61,-37,53);c.bezierCurveTo(-67,47,-79,19,-72,-20);c.closePath()},gradient(0,-60,0,62,[[0,'#ffffff'],[.68,'#f4f8ed'],[1,'#d1e3ce']]),'#315d49',2.8);
    rounded(-57,-31,114,76,28,gradient(0,-31,0,45,[[0,'#174e34'],[1,'#07321f']]),'#1e5f41',2);
    path(()=>{c.moveTo(-43,-21);c.quadraticCurveTo(-5,-31,36,-22)},null,'#73aa6a66',3);
    face(blink,t);c.restore();c.restore();
    if(pose.thinking>.22){for(let i=0;i<3;i++){c.globalAlpha=pose.thinking*(.45+.45*(1+Math.sin(t*4-i*.8))/2);oval(227+i*12,50-i*6,3.5+i,3.5+i,'#44954b')}c.globalAlpha=1}
    if(pose.joy>.3){for(let i=0;i<3;i++){const a=i*2.25+t*.55;const x=180+Math.cos(a)*112,yy=154+Math.sin(a)*87; c.globalAlpha=(pose.joy-.25)*.7;path(()=>{c.moveTo(x-5,yy);c.lineTo(x+5,yy);c.moveTo(x,yy-5);c.lineTo(x,yy+5)},null,'#77b74a',2.2)}c.globalAlpha=1}
  }
  function tick(now,once=false){
    const dt=clamp((now-previous)/1000,0,.08);previous=now;let secs=(now-start)/1000;
    if((mode==='wave' && secs>3.2)||(mode==='happy' && secs>2.6)){mode='idle';start=now;secs=0}
    const wave=mode==='wave',happy=mode==='happy',thinking=mode==='thinking',listening=mode==='listening'||mode==='speaking';
    const r=reduced.matches,t=r?0:secs;
    const w=wave?Math.sin(t*TAU*1.5):0;
    const desired={lift:happy?(r?0:-15*Math.pow(Math.sin(t*PI*1.65),2)):wave?(r?0:-5-3*Math.sin(t*4)):0,
      lean:wave?-.055+.018*w:happy?.07*Math.sin(t*5):thinking?.045:0,
      tilt:wave?-.07+(.035*w):happy?.09*Math.sin(t*5):thinking?-.18:listening?.13:Math.sin(r?0:now/1300)*.025,
      shoulder:wave?1.63+.11*w:happy?1.62+.11*Math.sin(t*7):thinking?1.92:2.43,
      elbow:wave?.58+.34*w:happy?.65+.12*Math.sin(t*7):thinking?-1.15:2.87,
      wrist:wave?.17*w:0,
      leftShoulder:happy?-1.62-.11*Math.sin(t*7):-2.58,leftElbow:happy?-.65-.12*Math.sin(t*7):-2.98,
      joy:wave?.85:happy?1:0,thinking:thinking?1:0,listen:listening?1:0};
    const blend=r?1:1-Math.exp(-dt*13);
    Object.keys(pose).forEach(k=>pose[k]=mix(pose[k],desired[k],blend));
    gazeX=mix(gazeX,focusX,blend*.6);gazeY=mix(gazeY,focusY,blend*.6);
    if(now>nextBlink){blinkAt=now;nextBlink=now+2300+Math.random()*2300}
    const elapsed=now-blinkAt,blink=r?0:(elapsed>=0&&elapsed<210?Math.sin(PI*elapsed/210):0);
    draw(now,blink);
    if(!once && visible && !document.hidden && !reduced.matches && animated) { raf=requestAnimationFrame(tick); }
  }

  function refresh(){
    cancelAnimationFrame(raf);
    if(disposed)return;
    previous=performance.now();
    if(!animated || reduced.matches) {
      // Static poses are intentionally crisp for historical messages.
      previous-=1000;
      tick(performance.now(),true);
    }else if(visible && !document.hidden)raf=requestAnimationFrame(tick);
  }
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;refresh();
  });
  observer?.observe(canvas);
  const move=e=>{
    const r=canvas.getBoundingClientRect();
    focusX=clamp(((e.clientX-r.left)/r.width-.5)*2,-1,1);
    focusY=clamp(((e.clientY-r.top)/r.height-.46)*2,-1,1);
  };
  const leave=()=>{focusX=focusY=0;};
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerleave',leave);
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  draw(performance.now(),0);
  refresh();
  return {
    setMode(next){
      mode=next;start=performance.now();refresh();
    },
    dispose(){
      disposed=true;cancelAnimationFrame(raf);observer?.disconnect();
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerleave',leave);
      reduced.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
    }
  };
}
