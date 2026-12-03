
    // ---------- Website-wide scroll background parallax + section reveals (every page) ----------
    (function initScrollBg() {
      var orbs = document.querySelectorAll('.caos-scroll-orb');
      var sections = document.querySelectorAll('section');
      if (!orbs.length && !sections.length) return;
      var ticking = false;
      function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var sy = window.scrollY || 0;
          var wh = window.innerHeight;
          // Subtle parallax: orbs drift at different speeds
          orbs.forEach(function (orb, i) {
            var speed = (i + 1) * 0.08;
            var y = sy * speed;
            var x = i % 2 === 0 ? y * 0.3 : -y * 0.25;
            orb.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
            orb.style.opacity = Math.min(0.15, 0.08 + Math.abs(Math.sin(sy * 0.001 + i)) * 0.06);
          });
          // Reveal sections as they enter viewport
          sections.forEach(function (sec) {
            var rect = sec.getBoundingClientRect();
            if (rect.top < wh * 0.78 && rect.bottom > wh * 0.15) {
              sec.classList.add('is-visible');
            }
          });
          ticking = false;
        });
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    })();
  