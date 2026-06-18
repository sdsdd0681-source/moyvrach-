(function(){
  "use strict";

  /* sticky header */
  var header=document.querySelector('.header');
  if(header){
    var onScroll=function(){ header.classList.toggle('stuck', window.scrollY>10); };
    window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  }

  /* mobile menu */
  var burger=document.querySelector('.burger');
  var menu=document.querySelector('.menu');
  if(burger&&menu){
    burger.addEventListener('click',function(){
      var open=menu.classList.toggle('mobile');
      burger.classList.toggle('open',open);
      document.body.style.overflow=open?'hidden':'';
    });
    menu.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){
        menu.classList.remove('mobile');burger.classList.remove('open');document.body.style.overflow='';
      });
    });
  }

  /* reveal on scroll */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
    },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    document.querySelectorAll('[data-reveal]').forEach(function(el,i){
      el.style.transitionDelay=(Math.min(i%6,5)*60)+'ms';
      io.observe(el);
    });
  } else {
    document.querySelectorAll('[data-reveal]').forEach(function(el){el.classList.add('in');});
  }

  /* FAQ accordion */
  document.querySelectorAll('.q').forEach(function(q){
    var head=q.querySelector('.q-head'), body=q.querySelector('.q-body');
    if(!head||!body) return;
    head.addEventListener('click',function(){
      var open=q.classList.contains('open');
      document.querySelectorAll('.q.open').forEach(function(o){if(o!==q){o.classList.remove('open');o.querySelector('.q-body').style.maxHeight=null;}});
      if(open){q.classList.remove('open');body.style.maxHeight=null;}
      else{q.classList.add('open');body.style.maxHeight=body.scrollHeight+'px';}
    });
  });

  /* count-up */
  function countUp(el){
    var end=parseFloat(el.getAttribute('data-count'))||0;
    var suf=el.getAttribute('data-suffix')||'';
    var dur=1500,start=null;
    function step(ts){ if(!start)start=ts; var p=Math.min((ts-start)/dur,1);
      el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suf; if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  if('IntersectionObserver' in window){
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting&&!e.target.dataset.done){e.target.dataset.done='1';countUp(e.target);io2.unobserve(e.target);}});},{threshold:.6});
    document.querySelectorAll('[data-count]').forEach(function(el){io2.observe(el);});
  }

  /* booking form (demo) */
  document.querySelectorAll('form[data-book]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var btn=f.querySelector('button[type=submit]');
      if(btn){var old=btn.textContent;btn.textContent='Заявка отправлена ✓';btn.disabled=true;
        setTimeout(function(){btn.textContent=old;btn.disabled=false;f.reset();},2600);}
    });
  });

  /* smooth scroll (Lenis) + anchor links */
  var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var lenis=null;
  function bindAnchors(){
    document.querySelectorAll('a[href^="#"]').forEach(function(a){
      if(a.dataset.bound) return; a.dataset.bound='1';
      a.addEventListener('click',function(e){
        var id=a.getAttribute('href'); if(!id||id.length<2) return;
        var t=document.querySelector(id); if(!t) return;
        e.preventDefault();
        if(lenis) lenis.scrollTo(t,{offset:-80}); else t.scrollIntoView({behavior:'smooth'});
      });
    });
  }
  bindAnchors();
  if(!reduce){
    var ls=document.createElement('script');
    ls.src='https://cdnjs.cloudflare.com/ajax/libs/lenis/1.0.42/lenis.min.js';
    ls.onload=function(){
      if(!window.Lenis) return;
      lenis=new Lenis({duration:1.1,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));},smoothWheel:true});
      function raf(t){lenis.raf(t);requestAnimationFrame(raf);} requestAnimationFrame(raf);
    };
    document.head.appendChild(ls);
  }

  /* hero floating particles */
  (function(){
    var c=document.getElementById('heroParticles'); if(!c||reduce) return;
    var ctx=c.getContext('2d'); var dpr=Math.min(window.devicePixelRatio||1,1.5);
    var w=0,h=0,parts=[];
    function init(){ var n=Math.min(64,Math.floor(w*h/22000)); parts=[];
      for(var i=0;i<n;i++){ parts.push({x:Math.random()*w,y:Math.random()*h,
        r:Math.random()*2.4+1,vy:-(Math.random()*0.35+0.12),vx:(Math.random()-0.5)*0.25,
        a:Math.random()*0.5+0.25,coral:Math.random()<0.3}); } }
    function resize(){ var rc=c.getBoundingClientRect(); w=rc.width; h=rc.height;
      c.width=w*dpr; c.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); init(); }
    var vis=true;
    if('IntersectionObserver' in window){ new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(c); }
    function loop(){
      requestAnimationFrame(loop);
      if(!vis){ return; }
      ctx.clearRect(0,0,w,h);
      for(var i=0;i<parts.length;i++){ var p=parts[i];
        p.y+=p.vy; p.x+=p.vx;
        if(p.y<-10){ p.y=h+10; p.x=Math.random()*w; }
        if(p.x<-10)p.x=w+10; if(p.x>w+10)p.x=-10;
        var col=p.coral?'255,106,77':'15,122,99';
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r*3,0,6.283);
        ctx.fillStyle='rgba('+col+','+(p.a*0.12)+')'; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.283);
        ctx.fillStyle='rgba('+col+','+p.a+')'; ctx.fill();
      }
    }
    resize(); setTimeout(resize,300); window.addEventListener('load',resize);
    var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(resize,150);});
    loop();
  })();

  /* hero 3D glowing pulsing heart */
  (function(){
    var c=document.getElementById('heroHeart'); if(!c||reduce) return;
    var ctx=c.getContext('2d'); var dpr=Math.min(window.devicePixelRatio||1,1.5);
    var w=0,h=0,cx=0,cy=0,R=0,ang=0,t=0;
    function glow(r,g,b){ var s=96,o=document.createElement('canvas'); o.width=o.height=s; var x=o.getContext('2d');
      var gr=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
      gr.addColorStop(0,'rgba('+r+','+g+','+b+',1)'); gr.addColorStop(0.25,'rgba('+r+','+g+','+b+',0.65)'); gr.addColorStop(1,'rgba('+r+','+g+','+b+',0)');
      x.fillStyle=gr; x.fillRect(0,0,s,s); return o; }
    var spr=glow(255,25,25);
    function F(x,y,z){ var a=x*x+2.25*y*y+z*z-1; return a*a*a - x*x*z*z*z - 0.1125*y*y*z*z*z; }
    var N=(window.innerWidth<980?2600:7000), pts=[], tries=0;
    while(pts.length<N && tries<9000000){ tries++;
      var x=(Math.random()*2-1)*1.3, y=(Math.random()*2-1)*1.3, z=(Math.random()*2-1)*1.5;
      var f=F(x,y,z);
      /* solid volume fill so the silhouette never shows gaps; shell flag for brighter rim */
      if(f<0){ pts.push({x:x,y:y,z:z,ph:Math.random()*6.283,shell:(f>-0.18)}); }
    }
    function resize(){ var rc=c.getBoundingClientRect(); w=rc.width;h=rc.height; c.width=w*dpr;c.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); cx=w/2; cy=h/2; R=Math.min(w,h)*0.34; }
    function beat(p){ function g(cn,wd){ var d=(p-cn)/wd; return Math.exp(-d*d); } return g(0.12,0.05)+g(0.30,0.07)*0.55; }
    var vis=true;
    if('IntersectionObserver' in window){ new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(c); }
    function loop(){
      requestAnimationFrame(loop);
      if(!vis) return;
      t+=0.016; ang+=0.005;
      var b=beat((t%3.0)/3.0); var pulse=1+b*0.16;
      var sinA=Math.sin(ang),cosA=Math.cos(ang); var rr=R*pulse;
      ctx.clearRect(0,0,w,h); ctx.globalCompositeOperation='lighter';
      for(var i=0;i<pts.length;i++){ var p=pts[i];
        var x1=p.x*cosA - p.y*sinA;
        var yy=p.x*sinA + p.y*cosA;
        var depth=(yy+1.4)/2.8; if(depth<0)depth=0; if(depth>1)depth=1;
        var sx=cx + x1*rr;
        var sy=cy - p.z*rr;
        var tw=0.80+0.20*Math.sin(t*1.6+p.ph);
        var base=p.shell?(0.55+depth*0.85):(0.16+depth*0.30);
        var alpha=Math.min(1, base*tw + b*0.5);
        var size=(p.shell?(1.6+depth*3.6):(1.1+depth*2.2))*pulse + b*1.8;
        ctx.globalAlpha=alpha; ctx.drawImage(spr,sx-size,sy-size,size*2,size*2);
      }
      ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
    }
    resize(); setTimeout(resize,300); window.addEventListener('load',resize);
    var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(resize,150);});
    loop();
  })();

  /* footer year */
  var y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();
})();
