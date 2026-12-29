document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');
  const filters = document.querySelectorAll('.filter-button');
  const propertyCards = Array.from(document.querySelectorAll('.property-card'));
  const listingCount = document.querySelector('#listing-count');
  const listingGrid = document.querySelector('#listing-grid');
  const listingCarousel = document.querySelector('#listing-carousel');
  const carouselPosition = document.querySelector('#carousel-position');
  const previousProperty = document.querySelector('#previous-property');
  const nextProperty = document.querySelector('#next-property');
  const carouselToggle = document.querySelector('#carousel-toggle');
  const formFeedback = document.querySelector('#form-feedback');
  const year = document.querySelector('#current-year');

  if (window.lucide) {
    window.lucide.createIcons();
  }

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (formFeedback && new URLSearchParams(window.location.search).get('enquiry') === 'sent') {
    formFeedback.hidden = false;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll('.section-heading, .intro-heading, .intro-copy, .stat, .expertise-card, .market-list span, .contact-copy, .form-panel');

  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealTargets.forEach((target, index) => {
      target.classList.add('reveal-ready');
      target.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -45px' });

    revealTargets.forEach((target) => revealObserver.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add('is-revealed'));
  }

  document.querySelectorAll('video').forEach((video) => {
    if (reduceMotion) {
      video.pause();
      return;
    }

    const playVideo = () => video.play().catch(() => {});
    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.isIntersecting ? playVideo() : video.pause());
      }, { threshold: 0.08 });
      videoObserver.observe(video);
    } else {
      playVideo();
    }

    document.addEventListener('visibilitychange', () => {
      document.hidden ? video.pause() : playVideo();
    });
  });

  const closeMenu = () => {
    if (!menuToggle || !navigation) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    const icon = menuToggle.querySelector('[data-lucide]');
    if (icon) {
      icon.setAttribute('data-lucide', 'menu');
      if (window.lucide) window.lucide.createIcons();
    }
  };

  if (menuToggle && navigation) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('is-open', !isOpen);
      document.body.classList.toggle('menu-open', !isOpen);
      const icon = menuToggle.querySelector('[data-lucide]');
      if (icon) {
        icon.setAttribute('data-lucide', isOpen ? 'menu' : 'x');
        if (window.lucide) window.lucide.createIcons();
      }
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 680) closeMenu();
    });
  }

  if (listingGrid && listingCarousel && propertyCards.length) {
    let selectedRegion = 'all';
    let activeIndex = 0;
    let isPaused = reduceMotion;
    let pointerInside = false;
    let focusInside = false;

    const getVisibleCards = () => propertyCards.filter((card) =>
      selectedRegion === 'all' || card.dataset.region === selectedRegion
    );

    const updateCarousel = (index, announce = false) => {
      const visibleCards = getVisibleCards();
      activeIndex = ((index % visibleCards.length) + visibleCards.length) % visibleCards.length;

      propertyCards.forEach((card) => {
        const slideIndex = visibleCards.indexOf(card);
        const isCurrent = slideIndex === activeIndex;
        card.hidden = !isCurrent;
        card.classList.toggle('is-current', isCurrent);
        card.setAttribute('aria-hidden', String(!isCurrent));
        card.setAttribute('role', 'group');
        card.setAttribute('aria-roledescription', 'slide');
        if (slideIndex !== -1) {
          card.setAttribute('aria-label', `Slide ${slideIndex + 1} of ${visibleCards.length}`);
        }

        if (isCurrent) {
          const image = card.querySelector('.property-image');
          if (image) image.loading = 'eager';
        }
      });

      if (listingCount) listingCount.textContent = String(visibleCards.length);
      if (carouselPosition) {
        carouselPosition.innerHTML = `${String(activeIndex + 1).padStart(2, '0')} <span>/</span> ${String(visibleCards.length).padStart(2, '0')}`;
        carouselPosition.setAttribute('aria-live', announce ? 'polite' : 'off');
      }

      const onlyOneSlide = visibleCards.length < 2;
      if (previousProperty) previousProperty.disabled = onlyOneSlide;
      if (nextProperty) nextProperty.disabled = onlyOneSlide;
    };

    const updateToggle = () => {
      if (!carouselToggle) return;
      carouselToggle.textContent = isPaused ? 'Play slideshow' : 'Pause slideshow';
      carouselToggle.setAttribute('aria-pressed', String(isPaused));
      if (carouselPosition) carouselPosition.setAttribute('aria-live', isPaused ? 'polite' : 'off');
    };

    listingGrid.classList.add('is-enhanced');
    updateCarousel(0);
    updateToggle();

    filters.forEach((button) => {
      button.addEventListener('click', () => {
        selectedRegion = button.dataset.filter || 'all';
        filters.forEach((filter) => {
          const isActive = filter === button;
          filter.classList.toggle('is-active', isActive);
          filter.setAttribute('aria-pressed', String(isActive));
        });
        updateCarousel(0, true);
      });
    });

    if (previousProperty) previousProperty.addEventListener('click', () => updateCarousel(activeIndex - 1, true));
    if (nextProperty) nextProperty.addEventListener('click', () => updateCarousel(activeIndex + 1, true));

    if (carouselToggle) {
      carouselToggle.hidden = reduceMotion;
      carouselToggle.addEventListener('click', () => {
        isPaused = !isPaused;
        focusInside = isPaused;
        updateToggle();
      });
    }

    listingCarousel.addEventListener('mouseenter', () => { pointerInside = true; });
    listingCarousel.addEventListener('mouseleave', () => { pointerInside = false; });
    listingCarousel.addEventListener('focusin', () => { focusInside = true; });
    listingCarousel.addEventListener('focusout', (event) => {
      if (!listingCarousel.contains(event.relatedTarget)) focusInside = false;
    });

    if (!reduceMotion) {
      window.setInterval(() => {
        if (!isPaused && !pointerInside && !focusInside && !document.hidden) {
          updateCarousel(activeIndex + 1);
        }
      }, 7000);
    }
  }

  document.querySelectorAll('[data-inquiry]').forEach((link) => {
    link.addEventListener('click', () => {
      const message = document.querySelector('#message');
      if (message) {
        message.value = `I'm interested in ${link.dataset.inquiry}. Please send me more information.`;
      }
    });
  });

});