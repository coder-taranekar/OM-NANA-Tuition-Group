/* ============================================
   Om Nana Tuition Group — JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ─── DOM references ───
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const navLinks    = document.getElementById('navLinks');
  const navOverlay  = document.getElementById('navOverlay');
  const backToTop   = document.getElementById('backToTop');
  const toast       = document.getElementById('toast');

  // ============================================
  // 1. STICKY NAVBAR ON SCROLL
  // ============================================
  const handleScroll = () => {
    // Navbar background
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    // Back-to-top visibility
    backToTop.classList.toggle('show', window.scrollY > 400);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  // ============================================
  // 2. MOBILE MENU TOGGLE
  // ============================================
  const toggleMenu = () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    navOverlay.classList.toggle('show');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  };

  hamburger.addEventListener('click', toggleMenu);
  navOverlay.addEventListener('click', toggleMenu);

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('open')) toggleMenu();
    });
  });

  // ============================================
  // 3. SMOOTH SCROLL (fallback for browsers)
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Back-to-top
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ============================================
  // 4. SCROLL REVEAL ANIMATION
  // ============================================
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach(el => revealObserver.observe(el));

  // ============================================
  // 5. COUNTER ANIMATION (Hero stats)
  // ============================================
  const counters = document.querySelectorAll('.hero-stat .number');

  const animateCounter = (el) => {
    const target = +el.dataset.count;
    const duration = 2000; // ms
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // Ease-out quad
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(target * ease).toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        // Append "+" for large numbers
        el.textContent = target.toLocaleString() + '+';
      }
    };
    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => counterObserver.observe(c));

  // ============================================
  // 6. TESTIMONIAL SLIDER
  // ============================================
  const track    = document.getElementById('testimonialTrack');
  const prevBtn  = document.getElementById('sliderPrev');
  const nextBtn  = document.getElementById('sliderNext');
  const dotsWrap = document.getElementById('sliderDots');
  const slides   = track ? track.children.length : 0;
  let current    = 0;
  let autoSlide;

  // Create dots
  if (dotsWrap) {
    for (let i = 0; i < slides; i++) {
      const dot = document.createElement('div');
      dot.classList.add('slider-dot');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(i));
      dotsWrap.appendChild(dot);
    }
  }

  const updateDots = () => {
    dotsWrap.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  };

  const goToSlide = (index) => {
    current = index;
    track.style.transform = `translateX(-${current * 100}%)`;
    updateDots();
    resetAutoSlide();
  };

  const nextSlide = () => goToSlide((current + 1) % slides);
  const prevSlide = () => goToSlide((current - 1 + slides) % slides);

  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);

  const resetAutoSlide = () => {
    clearInterval(autoSlide);
    autoSlide = setInterval(nextSlide, 5000);
  };
  resetAutoSlide();

  // ============================================
  // 7. ADMISSION FORM VALIDATION
  // ============================================
  const admissionForm = document.getElementById('admissionForm');

  if (admissionForm) {
    admissionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      // Helpers
      const setError = (id, show) => {
        const input = document.getElementById(id);
        const error = document.getElementById(id + 'Error');
        if (show) {
          input.classList.add('error');
          if (error) error.classList.add('show');
          valid = false;
        } else {
          input.classList.remove('error');
          if (error) error.classList.remove('show');
        }
      };

      // Student Name
      const studentName = document.getElementById('studentName').value.trim();
      setError('studentName', studentName.length < 2);

      // Parent Name
      const parentName = document.getElementById('parentName').value.trim();
      setError('parentName', parentName.length < 2);

      // Class
      const studentClass = document.getElementById('studentClass').value;
      setError('studentClass', !studentClass);

      // Phone
      const phone = document.getElementById('phoneNumber').value.trim();
      setError('phoneNumber', !/^\d{10}$/.test(phone));

      // Email (optional but validate if filled)
      const email = document.getElementById('emailAddress').value.trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('emailAddress', true);
      } else {
        setError('emailAddress', false);
      }

      if (valid) {
        showToast();
        admissionForm.reset();
      }
    });

    // Remove error styling on input
    admissionForm.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('error');
        const errEl = document.getElementById(field.id + 'Error');
        if (errEl) errEl.classList.remove('show');
      });
    });
  }

  // ============================================
  // 8. CONTACT FORM (simple validation)
  // ============================================
  const contactForm = document.getElementById('contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name    = document.getElementById('contactName').value.trim();
      const phone   = document.getElementById('contactPhone').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      if (!name || !phone || !message) {
        alert('Please fill in all required fields.');
        return;
      }

      if (!/^\d{10}$/.test(phone)) {
        alert('Please enter a valid 10-digit phone number.');
        return;
      }

      showToast('Message Sent!', "We'll get back to you soon.");
      contactForm.reset();
    });
  }

  // ============================================
  // 9. TOAST NOTIFICATION
  // ============================================
  const showToast = (title, subtitle) => {
    const toastTitle = toast.querySelector('.toast-content strong');
    const toastSub   = toast.querySelector('.toast-content span');
    if (title) toastTitle.textContent = title;
    else toastTitle.textContent = 'Application Submitted!';
    if (subtitle) toastSub.textContent = subtitle;
    else toastSub.textContent = "We'll contact you within 24 hours.";

    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
  };

  // ============================================
  // 10. ACTIVE NAV LINK HIGHLIGHT
  // ============================================
  const sections = document.querySelectorAll('section[id]');

  const activeNavObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.querySelectorAll('a').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' }
  );

  sections.forEach(s => activeNavObserver.observe(s));
});
