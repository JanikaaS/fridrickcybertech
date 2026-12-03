
    // CAOS platform page: module tabs, animated bars, counting metrics and dashboard reveal.
    (function () {
      /* ---------- Persona role views (new design) - event delegation for nav ---------- */
      (function initPersonas() {
        var view = document.getElementById('caosPersonaView');
        var roleData = {
          ceo: { title: 'CEO / Founder', question: '“Is the business exposed to a material scenario?”', copy: 'CAOS surfaces the attack paths that threaten revenue, customer trust and deal velocity — with the decision owner and investment priority attached to each.' },
          cfo: { title: 'CFO / Finance', question: '“What is our quantified financial exposure?”', copy: 'CAOS models loss ranges per scenario using stated assumptions, so you can weigh mitigation cost against expected loss before approving budget.' },
          ciso: { title: 'CISO / Security', question: '“Which risks actually matter?”', copy: 'CAOS groups weaknesses into material scenarios with owners, business impact and review dates — so you stop chasing findings and start closing decisions.' },
          cto: { title: 'CTO / Engineering', question: '“Which systems are in the attack path?”', copy: 'CAOS traces dependencies and misconfigurations into critical asset paths, giving engineering a prioritised remediation list with business context.' },
          risk: { title: 'Risk / Compliance', question: '“What could trigger regulatory scrutiny?”', copy: 'CAOS links control gaps and evidence to obligations, mapping remediation progress to the frameworks and regulations that matter to auditors.' },
          sales: { title: 'Sales / Trust', question: '“Can we answer buyer security due diligence?”', copy: 'CAOS gives sales a readiness narrative per business service — evidence, scenario coverage and decision status — for enterprise questionnaires and procurement reviews.' },
          board: { title: 'Board / Investor', question: '“Is our risk posture improving over time?”', copy: 'CAOS reports readiness by service, trend over quarter and the decisions moving the number — one defensible view for governance and diligence.' }
        };
        function setActive(role) {
          document.querySelectorAll('.caos-persona-btn').forEach(function (b) {
            var on = b.dataset.role === role;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          if (!view) return;
          var d = roleData[role] || roleData.ceo;
          var title = view.querySelector('.caos-persona-view__title');
          var question = view.querySelector('.caos-persona-view__question');
          var copy = view.querySelector('.caos-persona-view__copy');
          if (title) title.textContent = d.title;
          if (question) question.textContent = d.question;
          if (copy) copy.textContent = d.copy;
        }
        document.addEventListener('click', function (e) {
          var btn = e.target.closest('.caos-persona-btn');
          if (btn) setActive(btn.dataset.role);
        });
        document.addEventListener('keydown', function (e) {
          var btn = e.target.closest('.caos-persona-btn');
          if (btn && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); btn.click(); }
        });
        if (view) setActive('ceo');
      })();

      var page = document.getElementById('page-caos');
      if (!page) return;

      /* ---------- Module tabs ---------- */
      var tabs   = page.querySelectorAll('.caos-tab');
      var panels = page.querySelectorAll('.caos-panel');

      function fillBars(panel) {
        panel.querySelectorAll('[data-bar]').forEach(function (bar) {
          bar.style.width = '0';
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              bar.style.width = getComputedStyle(bar).getPropertyValue('--w') || '0%';
            });
          });
        });
      }

      function drawRing(panel) {
        var ring = panel.querySelector('.caos-ring');
        if (!ring) return;
        var target = parseFloat(ring.style.getPropertyValue('--p')) || 0;
        var dur = 700, start = performance.now();
        (function frame(now) {
          var t = Math.min((now - start) / dur, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          ring.style.setProperty('--p', (target * eased).toFixed(1));
          if (t < 1) requestAnimationFrame(frame);
        })();
      }

      function activate(tab) {
        var key = tab.dataset.tab;
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
        });
        panels.forEach(function (p) {
          var on = p.dataset.panel === key;
          p.hidden = !on;
          p.classList.toggle('is-active', on);
          if (on) { fillBars(p); drawRing(p); }
        });
      }

      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () { activate(tab); });
        tab.addEventListener('keydown', function (e) {
          var i = Array.prototype.indexOf.call(tabs, tab), next = null;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
          if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')  next = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === 'Home') next = tabs[0];
          if (e.key === 'End')  next = tabs[tabs.length - 1];
          if (next) { e.preventDefault(); next.focus(); activate(next); }
        });
      });

      var initial = page.querySelector('.caos-panel.is-active');
      if (initial) { fillBars(initial); drawRing(initial); }

      /* ---------- Scroll reveals + KPI/chart animations ---------- */
      (function initRevealsAndAnims() {
        if ('IntersectionObserver' in window) {
          var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
              }
            });
          }, { threshold: 0.12, rootMargin: '0px 0px -80px 0px' });
          document.querySelectorAll('.caos-reveal').forEach(function (el) { obs.observe(el); });
          document.querySelectorAll('.caos-kpi, .caos-widget__bar, .caos-allocation__fill').forEach(function (el) { obs.observe(el); });
        } else {
          document.querySelectorAll('.caos-reveal').forEach(function (el) { el.classList.add('is-visible'); });
          document.querySelectorAll('.caos-kpi, .caos-widget__bar, .caos-allocation__fill').forEach(function (el) { el.classList.add('is-visible'); });
        }
        // Animate KPI delta text on reveal
        document.querySelectorAll('.caos-kpi').forEach(function (kpi) {
          var delta = kpi.querySelector('.caos-kpi__delta');
          if (delta) {
            var obs2 = new IntersectionObserver(function (entries) {
              entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                  delta.style.opacity = '1';
                  delta.style.transform = 'translateY(0)';
                  obs2.unobserve(entry.target);
                }
              });
            }, { threshold: 0.1 });
            obs2.observe(kpi);
          }
        });
      })();

      /* ---------- Counting metrics ---------- */
      function animateCount(el) {
        if (el.dataset.done) return;
        el.dataset.done = '1';
        var target = parseFloat(el.dataset.count) || 0;
        var suffix = el.dataset.suffix || '';
        var dec    = parseInt(el.dataset.dec || '0', 10);
        var dur = 1400, start = performance.now();
        function frame(now) {
          var t = Math.min((now - start) / dur, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = (target * eased).toFixed(dec) + suffix;
          if (t < 1) requestAnimationFrame(frame);
          else el.textContent = target.toFixed(dec) + suffix;
        }
        requestAnimationFrame(frame);
      }

      if ('IntersectionObserver' in window) {
        var cObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { animateCount(en.target); cObs.unobserve(en.target); }
          });
        }, { threshold: 0.4 });
        page.querySelectorAll('[data-count]').forEach(function (el) { cObs.observe(el); });

        var dash = page.querySelector('.caos-dash');
        if (dash) {
          new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (en) {
              if (en.isIntersecting) { dash.classList.add('is-visible'); obs.unobserve(dash); }
            });
          }, { threshold: 0.3 }).observe(dash);
        }

        /* Safety net: re-observe reveals in case your global script ran before this page was shown */
        var rObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('is-visible'); rObs.unobserve(en.target); }
          });
        }, { threshold: 0.15 });
        page.querySelectorAll('.reveal').forEach(function (el) { rObs.observe(el); });

      } else {
        page.querySelectorAll('[data-count]').forEach(animateCount);
        var dashEl = page.querySelector('.caos-dash');
        if (dashEl) dashEl.classList.add('is-visible');
      }

      /* ---------- Scroll links (data-scroll) ---------- */
      /* Keeps the in-page "Explore the modules" link from changing the hash, which
         the global router would otherwise read as a route change. */
      page.querySelectorAll('a[data-scroll]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
          var hash = anchor.getAttribute('href');
          var id = hash && hash.charAt(0) === '#' ? hash.slice(1) : null;
          var target = id ? document.getElementById(id) : null;
          if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        });
      });
    })();
  