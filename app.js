/**
 * ==========================================
 * NEXUS — INTERACTIVE ENGINE v2.0
 * WOW-Factor Edition
 * ==========================================
 */

(function () {
  'use strict';

  // ==========================================
  // SCROLL REVEAL SYSTEM
  // ==========================================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

  // ==========================================
  // HEADER — Scroll State
  // ==========================================
  const header = document.getElementById('main-header');

  const headerObserver = new IntersectionObserver(([entry]) => {
    header && header.classList.toggle('scrolled', !entry.isIntersecting);
  }, { threshold: 0.05 });

  const heroEl = document.getElementById('hero');
  if (heroEl) headerObserver.observe(heroEl);

  // ==========================================
  // MOBILE HAMBURGER MENU
  // ==========================================
  window.toggleMobileMenu = function () {
    const drawer = document.getElementById('mobile-drawer');
    const ham = document.getElementById('hamburger-menu');
    if (!drawer) return;
    const isOpen = drawer.classList.toggle('open');
    if (ham) {
      const spans = ham.querySelectorAll('span');
      if (isOpen) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    }
  };

  const ham = document.getElementById('hamburger-menu');
  if (ham) ham.addEventListener('click', toggleMobileMenu);

  // Close on backdrop click
  const drawer = document.getElementById('mobile-drawer');
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) toggleMobileMenu();
    });
  }

  // ==========================================
  // HERO DATE DEFAULT
  // ==========================================
  const dateInput = document.getElementById('event-date');
  if (dateInput) {
    const future = new Date();
    future.setMonth(future.getMonth() + 3);
    dateInput.value = future.toISOString().split('T')[0];
    dateInput.min = new Date().toISOString().split('T')[0];
  }

  // Sync search guest count with budget builder slider
  const searchGuests = document.getElementById('guest-count-search');
  const slider = document.getElementById('guest-slider');
  if (searchGuests && slider) {
    searchGuests.addEventListener('change', () => {
      const v = Math.min(1000, Math.max(50, parseInt(searchGuests.value) || 250));
      slider.value = v;
      updateSliderProgress(slider);
      calculateBudget();
    });
    slider.addEventListener('input', () => {
      searchGuests.value = slider.value;
    });
  }

  // ==========================================
  // BUDGET BUILDER — FULL ENGINE
  // ==========================================
  const VENUE_COSTS = { standard: 800, premium: 1500, luxury: 2800 };
  const CATERING_COSTS = { standard: 1200, premium: 1800, luxury: 3000 };

  let builderState = {
    guests: 250,
    venueCost: 800,
    cateringCost: 1200,
    services: {
      photography: { price: 95000,  active: true,  label: 'Photography' },
      decor:       { price: 120000, active: true,  label: 'Stage & Decor' },
      dj:          { price: 45000,  active: false, label: 'DJ & Sound' },
      videography: { price: 110000, active: false, label: 'Cinematic Video' },
    }
  };

  // Slider
  function updateSliderProgress(sliderEl) {
    const min = parseInt(sliderEl.min), max = parseInt(sliderEl.max), val = parseInt(sliderEl.value);
    const pct = ((val - min) / (max - min)) * 100;
    sliderEl.style.setProperty('--range-pct', pct + '%');
  }

  if (slider) {
    updateSliderProgress(slider);
    slider.addEventListener('input', () => {
      builderState.guests = parseInt(slider.value);
      const display = document.getElementById('guest-count-display');
      if (display) display.textContent = `${slider.value} Guests`;
      updateSliderProgress(slider);
      calculateBudget();
    });
  }

  // Venue tier selector
  document.querySelectorAll('#venue-package-selectors .package-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('#venue-package-selectors .package-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      builderState.venueCost = parseInt(opt.dataset.baseCost);
      calculateBudget();
    });
  });

  // Catering tier selector
  document.querySelectorAll('#catering-package-selectors .package-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('#catering-package-selectors .package-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      builderState.cateringCost = parseInt(opt.dataset.baseCost);
      calculateBudget();
    });
  });

  // Service toggles
  document.querySelectorAll('.service-toggle-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = card.dataset.service;
      if (!builderState.services[key]) return;
      const isSelected = card.classList.toggle('selected');
      builderState.services[key].active = isSelected;
      const check = card.querySelector('.checkbox-custom');
      if (check) check.textContent = isSelected ? '✓' : '';
      calculateBudget();
    });
  });

  function formatPKR(n) {
    if (n >= 100000) return 'PKR ' + (n / 100000).toFixed(1).replace(/\.0$/, '') + 'L';
    return 'PKR ' + n.toLocaleString('en-PK');
  }

  function formatPKRFull(n) {
    return 'PKR ' + n.toLocaleString('en-PK');
  }

  function calculateBudget() {
    const { guests, venueCost, cateringCost, services } = builderState;

    const venueTotal    = venueCost * guests;
    const cateringTotal = cateringCost * guests;

    let serviceTotal = 0;
    Object.values(services).forEach(s => { if (s.active) serviceTotal += s.price; });

    const subtotal   = venueTotal + cateringTotal + serviceTotal;
    const discount   = Math.round(subtotal * 0.10);
    const total      = subtotal - discount;

    // Build receipt items
    const container = document.getElementById('receipt-items-container');
    if (container) {
      let html = `
        <div class="receipt-item"><span class="label">Venue (${guests} Guests × PKR ${venueCost.toLocaleString()})</span><span class="val">${formatPKR(venueTotal)}</span></div>
        <div class="receipt-item"><span class="label">Catering (${guests} Guests × PKR ${cateringCost.toLocaleString()})</span><span class="val">${formatPKR(cateringTotal)}</span></div>
      `;
      Object.values(services).forEach(s => {
        if (s.active) {
          html += `<div class="receipt-item"><span class="label">${s.label}</span><span class="val">${formatPKR(s.price)}</span></div>`;
        }
      });
      container.innerHTML = html;
    }

    // Update totals
    const discountEl = document.getElementById('receipt-discount');
    const totalEl    = document.getElementById('receipt-total-price');
    if (discountEl) discountEl.textContent = `−${formatPKR(discount)}`;
    if (totalEl)    { totalEl.textContent = formatPKRFull(total); animateNumber(totalEl, total); }

    // Update floating sticky summary
    updateFloatingQuote(total);

    // Update hero fintech card total
    const hbcTotal = document.getElementById('hbc-total-display');
    if (hbcTotal) hbcTotal.textContent = formatPKRFull(total);
  }

  function animateNumber(el, target) {
    el.setAttribute('data-target-val', target);
    const start = parseInt(el.textContent.replace(/[^0-9]/g, '')) || 0;
    const duration = 600;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (target - start) * ease);
      el.textContent = formatPKRFull(current);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ==========================================
  // PACKAGE PRESET LOADER
  // ==========================================
  window.loadPackagePreset = function (type, guests, venueCostPerHead, cateringCostPerHead, services) {
    // Update slider
    if (slider) {
      slider.value = guests;
      updateSliderProgress(slider);
    }
    const display = document.getElementById('guest-count-display');
    if (display) display.textContent = `${guests} Guests`;
    builderState.guests = guests;

    // Venue tier
    const venueOptions = document.querySelectorAll('#venue-package-selectors .package-option');
    venueOptions.forEach(opt => {
      opt.classList.remove('selected');
      if (parseInt(opt.dataset.baseCost) === venueCostPerHead) opt.classList.add('selected');
    });
    builderState.venueCost = venueCostPerHead;

    // Catering tier
    const cateringOptions = document.querySelectorAll('#catering-package-selectors .package-option');
    cateringOptions.forEach(opt => {
      opt.classList.remove('selected');
      if (parseInt(opt.dataset.baseCost) === cateringCostPerHead) opt.classList.add('selected');
    });
    builderState.cateringCost = cateringCostPerHead;

    // Services
    document.querySelectorAll('.service-toggle-card').forEach(card => {
      const key = card.dataset.service;
      const shouldBeActive = services.includes(key);
      if (builderState.services[key]) builderState.services[key].active = shouldBeActive;
      card.classList.toggle('selected', shouldBeActive);
      const check = card.querySelector('.checkbox-custom');
      if (check) check.textContent = shouldBeActive ? '✓' : '';
    });

    calculateBudget();

    // Smooth scroll to builder
    const builder = document.getElementById('budget-builder');
    if (builder) builder.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Run initial calc
  calculateBudget();

  // ==========================================
  // FLOATING STICKY QUOTE SUMMARY
  // ==========================================
  const floatingQuote = document.getElementById('floating-quote-summary');
  const budgetBuilderSection = document.getElementById('budget-builder');

  function updateFloatingQuote(total) {
    const priceEl = document.getElementById('floating-total-price');
    if (priceEl) priceEl.textContent = formatPKRFull(total);
  }

  if (budgetBuilderSection) {
    const stickyObserver = new IntersectionObserver(([entry]) => {
      if (floatingQuote) floatingQuote.classList.toggle('hidden', entry.isIntersecting);
    }, { threshold: 0.1 });
    stickyObserver.observe(budgetBuilderSection);
  }

  // ==========================================
  // VENUES CAROUSEL
  // ==========================================
  const viewport = document.getElementById('venues-carousel');
  const prevBtn  = document.getElementById('carousel-prev');
  const nextBtn  = document.getElementById('carousel-next');

  if (viewport && prevBtn && nextBtn) {
    const cardWidth = () => {
      const card = viewport.querySelector('.venue-card');
      return card ? card.offsetWidth + 24 : 384;
    };
    prevBtn.addEventListener('click', () => { viewport.scrollBy({ left: -cardWidth(), behavior: 'smooth' }); });
    nextBtn.addEventListener('click', () => { viewport.scrollBy({ left:  cardWidth(), behavior: 'smooth' }); });
  }

  // ==========================================
  // PACKAGE TABS
  // ==========================================
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      document.querySelectorAll('.tab-pane').forEach(p => {
        p.classList.remove('active');
        p.querySelectorAll('[data-reveal]').forEach(el => el.classList.remove('revealed'));
      });

      const target = document.getElementById(btn.dataset.tab);
      if (target) {
        target.classList.add('active');
        // Trigger reveal for newly shown elements
        setTimeout(() => {
          target.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));
        }, 50);
      }
    });
  });

  // ==========================================
  // METRICS COUNTER ANIMATION
  // ==========================================
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      const hasPlus = target >= 100;
      const duration = 2200;
      const startTime = performance.now();

      function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

      function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.round(easeOutExpo(progress) * target);
        el.textContent = value.toLocaleString('en-PK') + (hasPlus && progress >= 1 ? '+' : '');
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('.metric-number[data-target]').forEach(el => counterObserver.observe(el));

  // ==========================================
  // QUICK QUOTE MODAL HELPER
  // ==========================================
  window.openQuickQuote = function (name, basePrice) {
    const msg = `You've selected:\n\n📍 ${name}\n💰 Starting from PKR ${basePrice.toLocaleString()}/Guest\n\nThis will open a detailed quote form and match you with the venue coordinator within 2 hours.`;
    if (confirm(msg + '\n\nProceed to full quote?')) {
      window.location.hash = '#budget-builder';
      document.getElementById('budget-builder')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // ==========================================
  // VIDEO MODAL
  // ==========================================
  window.openVideoModal = function (url) {
    const modal  = document.getElementById('video-modal');
    const iframe = document.getElementById('video-iframe');
    if (!modal || !iframe) return;
    iframe.src = url + '?autoplay=1';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeVideoModal = function () {
    const modal  = document.getElementById('video-modal');
    const iframe = document.getElementById('video-iframe');
    if (!modal || !iframe) return;
    iframe.src = '';
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  // ==========================================
  // VENDOR MODAL
  // ==========================================
  window.openVendorModal = function () {
    const modal = document.getElementById('vendor-modal');
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeVendorModal = function () {
    const modal = document.getElementById('vendor-modal');
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVideoModal();
      closeVendorModal();
    }
  });

  // ==========================================
  // SEARCH BAR SUBMIT
  // ==========================================
  const searchBtn = document.getElementById('btn-search-go');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const type  = document.getElementById('event-type')?.value;
      const city  = document.getElementById('city-select')?.value;
      const gst   = document.getElementById('guest-count-search')?.value;
      if (gst && slider) {
        const v = Math.min(1000, Math.max(50, parseInt(gst) || 250));
        slider.value = v;
        builderState.guests = v;
        updateSliderProgress(slider);
        const display = document.getElementById('guest-count-display');
        if (display) display.textContent = `${v} Guests`;
        calculateBudget();
      }
      document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Lock Quote button
  const lockBtn = document.getElementById('btn-lock-quote');
  if (lockBtn) {
    lockBtn.addEventListener('click', () => {
      const total = document.getElementById('receipt-total-price')?.textContent || 'N/A';
      openVendorModal();
    });
  }

  // ==========================================
  // SMOOTH ANCHOR NAVIGATION
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ==========================================
  // CSS CUSTOM PROPERTY — Range Slider track
  // ==========================================
  document.querySelectorAll('input[type="range"]').forEach(s => {
    updateSliderProgress(s);
    s.addEventListener('input', () => updateSliderProgress(s));
  });

  // ==========================================
  // HERO ACTIVITY TICKER SWAP
  // ==========================================
  const tickerMessages = [
    '🎉 Sana & Bilal just booked Serena Ballroom, Islamabad &nbsp;&nbsp;·&nbsp;&nbsp; ✅ DJ Zain confirmed for Saturday in Lahore &nbsp;&nbsp;·&nbsp;&nbsp; 📸 Tariq Studio got a new 5-star review',
    '📍 Kitchen Concierge confirmed 350-guest Karachi event &nbsp;&nbsp;·&nbsp;&nbsp; 🌸 Hina Jalal Decor booked for next Friday &nbsp;&nbsp;·&nbsp;&nbsp; 🎂 Dream Theme Gala reserved for December 15',
    '💍 Mughal-e-Azam Ballroom fully booked in December &nbsp;&nbsp;·&nbsp;&nbsp; 📸 80 new photographers joined NEXUS this month &nbsp;&nbsp;·&nbsp;&nbsp; ✅ Royal Crown Marquee verified Elite',
  ];
  let tickerIdx = 0;
  const tickerEl = document.getElementById('activity-ticker-text');
  if (tickerEl) {
    setInterval(() => {
      tickerIdx = (tickerIdx + 1) % tickerMessages.length;
      tickerEl.style.opacity = '0';
      setTimeout(() => {
        tickerEl.innerHTML = tickerMessages[tickerIdx];
        tickerEl.style.opacity = '1';
      }, 400);
    }, 8000);
  }

  // ==========================================
  // HERO GUEST COUNT INPUT SYNCED
  // ==========================================
  const guestSearchInput = document.getElementById('guest-count-search');
  if (guestSearchInput && slider) {
    slider.addEventListener('input', () => {
      guestSearchInput.value = slider.value;
    });
  }

})();
