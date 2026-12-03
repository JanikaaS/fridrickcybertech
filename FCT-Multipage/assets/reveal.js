
(function(){
  var queued=false;
  function run(){
    queued=false;
    document.querySelectorAll('.page.is-active .reveal:not(.is-visible)').forEach(function(e){
      if(e.getBoundingClientRect().top < innerHeight*0.95) e.classList.add('is-visible');
    });
  }
  function queue(){ if(!queued){ queued=true; requestAnimationFrame(run); } }
  addEventListener('scroll', queue, {passive:true});
  addEventListener('hashchange', function(){ setTimeout(run, 350); });
  setTimeout(run, 600);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)
    document.querySelectorAll('.reveal').forEach(function(e){ e.classList.add('is-visible'); });
})();
