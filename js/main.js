(function () {
  /* ========================================
     Mobile Menu
     ======================================== */
  var hamburger = document.querySelector('.nav-hamburger');
  var mobileMenu = document.getElementById('mobile-menu');

  if (hamburger && mobileMenu) {
    var menuLinks = mobileMenu.querySelectorAll('a');

    function openMenu() {
      mobileMenu.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Close menu');
      document.body.style.overflow = 'hidden';
      if (menuLinks.length) menuLinks[0].focus();
    }

    function closeMenu() {
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Open menu');
      document.body.style.overflow = '';
      hamburger.focus();
    }

    hamburger.addEventListener('click', function () {
      if (mobileMenu.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMenu();
      }

      // Focus trap within mobile menu
      if (e.key === 'Tab' && mobileMenu.classList.contains('open')) {
        var focusable = [hamburger].concat(Array.from(menuLinks));
        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ========================================
     Lenis Smooth Scroll (desktop only)
     ======================================== */
  var lenis = null;
  var isDesktop = window.matchMedia('(min-width: 48rem)').matches;

  if (isDesktop && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.12,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* ========================================
     Nav Auto-Hide on Scroll
     ======================================== */
  var nav = document.querySelector('.nav');
  if (nav) {
    var lastScrollY = 0;
    var SCROLL_THRESHOLD = 5;

    function onScroll(y) {
      var delta = y - lastScrollY;

      if (y <= 0) {
        nav.classList.remove('nav--hidden');
      } else if (delta > SCROLL_THRESHOLD) {
        nav.classList.add('nav--hidden');
      } else if (delta < -SCROLL_THRESHOLD) {
        nav.classList.remove('nav--hidden');
      }

      lastScrollY = y;
    }

    if (lenis) {
      lenis.on('scroll', function (e) { onScroll(e.scroll); });
    } else {
      window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
    }
  }

  /* ========================================
     Back to Top
     ======================================== */
  var backToTop = document.querySelector('.footer-back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', function (e) {
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* ========================================
     Contact Form (Web3Forms)
     ======================================== */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var submitBtn = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      var object = {};
      new FormData(contactForm).forEach(function (value, key) {
        object[key] = value;
      });

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(object),
      })
        .then(function (response) {
          return response.json().then(function (data) {
            if (data.success) {
              alert('Success! Your message has been sent.');
              contactForm.reset();
            } else {
              alert('Error: ' + data.message);
            }
          });
        })
        .catch(function () {
          alert('Something went wrong. Please try again.');
        })
        .finally(function () {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        });
    });
  }

  /* ========================================
     Scroll Reveal
     ======================================== */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var reveals = Array.from(document.querySelectorAll('.reveal'));
  if (!reveals.length) return;

  // Stagger above-fold elements, observe below-fold elements
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      var vh = window.innerHeight;
      var delay = 0;
      var belowFold = [];

      for (var i = 0; i < reveals.length; i++) {
        var el = reveals[i];
        if (el.getBoundingClientRect().top < vh) {
          // Above the fold — staggered CSS transition
          el.style.setProperty('--reveal-delay', delay + 's');
          el.classList.add('is-visible');
          delay += 0.15;
        } else {
          belowFold.push(el);
        }
      }

      // Observe below-fold elements with IntersectionObserver
      if (belowFold.length) {
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        }, {
          rootMargin: '0px 0px -80px 0px'
        });

        belowFold.forEach(function (el) {
          observer.observe(el);
        });
      }
    });
  });
})();
