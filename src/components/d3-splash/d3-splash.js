/* D3 Epargne : splash 3D. Voir LISEZMOI.md pour l'intégration.
   API : D3Splash.play(), D3Splash.hide(), événements document "d3splash:hide" (la sortie démarre) et "d3splash:done". */
(function(){
  'use strict';
  if(window.D3Splash) return;

  var root,raf=0,timers=[],done=false,progressDone=false;
  var auto=true,once=true,keep=false;
  var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function R(a,b){return a+Math.random()*(b-a)}
  function u(n){return 'calc(var(--u) * '+n+')'}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function clearTimers(){timers.forEach(clearTimeout);timers=[]}

  function markup(){
    return ''+
      '<div class="d3s-camera" aria-hidden="true"><div class="d3s-orbit"><div class="d3s-sway">'+
        '<div class="d3s-floor"></div><div class="d3s-pool"></div><div class="d3s-rays"></div><div class="d3s-glow"></div>'+
        '<div class="d3s-dust"></div><div class="d3s-stack"></div>'+
        '<div class="d3s-ring"></div><div class="d3s-ring"></div><div class="d3s-beam"></div>'+
        '<div class="d3s-mono"><div class="d3s-float"><div class="d3s-extrude"></div></div></div>'+
        '<div class="d3s-sparks"></div>'+
      '</div></div></div>'+
      '';
  }

  function populate(){
    /* pile de 9 pièces - tightened spread and adjusted landing heights */
    var stack=root.querySelector('.d3s-stack'), N=9, T=2, BASE=10;
    for(var i=0;i<N;i++){
      var d=document.createElement('div'); d.className='d3s-drop';
      d.style.cssText='--y:'+u(BASE-i*T)+';--x:'+u(R(-14,14).toFixed(1))+';--z:'+u(R(-12,12).toFixed(1))+
        ';--rx:'+Math.round(R(540,1080))+'deg;--ry:'+Math.round(R(-360,360))+'deg;--sp:'+Math.round(R(-40,40))+
        'deg;--dl:'+(0.3+i*0.14).toFixed(2)+'s';
      var s='';
      for(var k=0;k<8;k++){
        var cls=k===7?'d3s-slice d3s-face':(k===0?'d3s-slice d3s-back':'d3s-slice d3s-rim'+(k%2));
        s+='<i class="'+cls+'" style="transform:translateZ('+u(((k-3.5)*0.4).toFixed(2))+')">'+(k===7?'D':'')+'</i>';
      }
      d.innerHTML='<div class="d3s-tumble"><div class="d3s-coin">'+s+'</div></div>';
      stack.appendChild(d);
    }

    /* monogramme extrudé : 16 couches du vert très sombre au vert moyen, puis la face brillante */
    var h='';
    for(var j=0;j<16;j++){
      var t=j/15;
      var c='rgb('+Math.round(6+10*t)+','+Math.round(44+66*t)+','+Math.round(34+50*t)+')';
      h+='<span class="d3s-lyr" style="--c:'+c+';transform:translateZ('+u(-4+j*0.5)+')">D3</span>';
    }
    h+='<span class="d3s-lyr d3s-front" style="transform:translateZ('+u(4)+')">D3</span>';
    root.querySelector('.d3s-extrude').innerHTML=h;

    /* étincelles à l'arrivée du monogramme */
    var sh='';
    for(var m=0;m<30;m++){
      var a=R(0,Math.PI*2), r=R(16,58);
      sh+='<i class="d3s-spark" style="--s:'+u(R(.7,1.5).toFixed(2))+';--c:'+(m%3?'#f2b134':'#22b88a')+
        ';--tx:'+u((Math.cos(a)*r).toFixed(1))+';--tz:'+u((Math.sin(a)*r).toFixed(1))+';--ty:'+u((-R(10,48)).toFixed(1))+
        ';--dl:'+(2.15+R(0,.3)).toFixed(2)+'s"></i>';
    }
    root.querySelector('.d3s-sparks').innerHTML=sh;

    /* poussière ambiante */
    var dh='';
    for(var q=0;q<34;q++){
      var dur=R(7,13);
      dh+='<i class="d3s-mote" style="--s:'+u(R(.5,1.2).toFixed(2))+';--c:'+(q%4?'#f2b134':'#22b88a')+
        ';--x:'+u(R(-62,62).toFixed(1))+';--z:'+u(R(-45,40).toFixed(1))+';--o:'+R(.3,.75).toFixed(2)+
        ';--dur:'+dur.toFixed(1)+'s;--dl:-'+R(0,dur).toFixed(1)+'s"></i>';
    }
    root.querySelector('.d3s-dust').innerHTML=dh;
  }

  function setP(p){
    root.style.setProperty('--p',p);
  }

  function maybeHide(){
    if(!auto||!progressDone) return;
    if(document.readyState==='complete') hide();
    else window.addEventListener('load',function(){ hide(); },{once:true});
  }

  function play(){
    if(!root) return;
    clearTimers(); cancelAnimationFrame(raf);
    done=false; progressDone=false;
    root.hidden=false;
    root.classList.remove('d3s-exit','d3s-play');
    void root.offsetWidth;
    root.classList.add('d3s-play');
    if(reduce){ setP(1); progressDone=true; maybeHide(); return; }
    setP(0);
    var t0=performance.now(), delay=500, dur=3900;
    (function tick(now){
      var t=Math.min(1,Math.max(0,(now-t0-delay)/dur));
      setP(ease(t));
      if(t<1){ raf=requestAnimationFrame(tick); }
      else { progressDone=true; maybeHide(); }
    })(t0);
  }

  function finish(){
    done=true;
    root.hidden=true;
    root.classList.remove('d3s-exit','d3s-play');
    try{ sessionStorage.setItem('d3s-seen','1'); }catch(e){}
    document.dispatchEvent(new CustomEvent('d3splash:done'));
    if(!keep) root.remove();
  }

  function hide(){
    if(!root||done||root.hidden) return;
    cancelAnimationFrame(raf); setP(1);
    root.classList.add('d3s-exit');
    document.dispatchEvent(new CustomEvent('d3splash:hide'));
    clearTimers();
    timers.push(setTimeout(finish,reduce?50:1500));
  }

  function init(){
    root=document.getElementById('d3-splash');
    if(!root){
      root=document.createElement('div');
      root.id='d3-splash'; root.className='d3s';
      document.body.insertBefore(root,document.body.firstChild);
    }
    auto=root.getAttribute('data-auto')!=='false';
    once=root.getAttribute('data-once')!=='false';
    keep=root.getAttribute('data-keep')==='true';
    var seen=false;
    try{ seen=sessionStorage.getItem('d3s-seen')==='1'; }catch(e){}
    if(once&&seen){ root.remove(); root=null; return; }
    root.setAttribute('role','status');
    root.setAttribute('aria-label','Chargement de D3 Epargne');
    root.innerHTML=markup();
    populate();
    play();
  }

  window.D3Splash={play:play,hide:hide};
  if(document.body) init();
  else document.addEventListener('DOMContentLoaded',init);
})();
