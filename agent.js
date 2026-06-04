/**
 * ==========================================
 * NEXUS MASTER AI AGENT — CONVERSATION ENGINE
 * Pakistan's Event Ecosystem Platform
 * ==========================================
 */

(function () {
  'use strict';

  // ==========================================
  // KNOWLEDGE BASE — PRICING & RECOMMENDATIONS
  // ==========================================

  const KB = {
    venuePricing: {
      islamabad: { low: 250000, mid: 600000, high: 1500000 },
      lahore:    { low: 200000, mid: 500000, high: 1200000 },
      karachi:   { low: 180000, mid: 450000, high: 1100000 },
      rawalpindi:{ low: 150000, mid: 350000, high: 800000 },
      peshawar:  { low: 120000, mid: 300000, high: 650000 },
      faisalabad:{ low: 130000, mid: 300000, high: 700000 },
    },
    cateringPerHead: { traditional: 1200, deluxe: 1800, imperial: 3200 },
    serviceRates: {
      photography:   { low: 60000,  mid: 100000, high: 200000 },
      videography:   { low: 70000,  mid: 120000, high: 250000 },
      decoration:    { low: 80000,  mid: 180000, high: 450000 },
      dj:            { low: 30000,  mid: 55000,  high: 120000 },
      lighting:      { low: 40000,  mid: 90000,  high: 200000 },
      makeup:        { low: 25000,  mid: 60000,  high: 150000 },
      transport:     { low: 20000,  mid: 50000,  high: 120000 },
      entertainment: { low: 40000,  mid: 90000,  high: 250000 },
      drone:         { low: 25000,  mid: 45000,  high: 80000  },
      led_wall:      { low: 50000,  mid: 100000, high: 200000 },
    },
    venues: {
      islamabad: [
        { name: 'The Royal Crown Marquee', type: 'Marquee', capacity: '300–800', priceRange: 'PKR 1,800–2,500/Guest', rating: '4.9 ⭐', tag: 'Elite Verified', city: 'E-11, Islamabad' },
        { name: 'Serena Hotel Ballroom', type: '5-Star Hotel', capacity: '200–600', priceRange: 'PKR 3,500–5,000/Guest', rating: '4.8 ⭐', tag: 'Luxury', city: 'Sector G-5, Islamabad' },
        { name: 'Margalla Garden Lawns', type: 'Outdoor Garden', capacity: '150–500', priceRange: 'PKR 900–1,400/Guest', rating: '4.7 ⭐', tag: 'Available', city: 'Margalla Hills, Islamabad' },
      ],
      lahore: [
        { name: 'Mughal-e-Azam Grand Ballroom', type: 'Ballroom', capacity: '200–600', priceRange: 'PKR 2,200–3,000/Guest', rating: '4.8 ⭐', tag: 'Elite Verified', city: 'Gulberg III, Lahore' },
        { name: 'PC Hotel Lahore', type: '5-Star Hotel', capacity: '300–1000', priceRange: 'PKR 3,000–4,500/Guest', rating: '4.9 ⭐', tag: 'Luxury', city: 'Shahrah-e-Quaid-e-Azam, Lahore' },
        { name: 'Royal Palm Golf Club Lawn', type: 'Outdoor Lawn', capacity: '200–800', priceRange: 'PKR 1,200–2,000/Guest', rating: '4.7 ⭐', tag: 'Available', city: 'Canal Road, Lahore' },
      ],
      karachi: [
        { name: 'DHA Golf Club Premium Lawn', type: 'Outdoor Garden', capacity: '400–1500', priceRange: 'PKR 3,500–5,000/Guest', rating: '5.0 ⭐', tag: 'Elite Verified', city: 'Phase VIII, DHA, Karachi' },
        { name: 'Movenpick Hotel Karachi', type: '5-Star Hotel', capacity: '200–700', priceRange: 'PKR 2,800–4,200/Guest', rating: '4.8 ⭐', tag: 'Luxury', city: 'Club Road, Karachi' },
        { name: 'The Grand Marquee Karachi', type: 'Marquee', capacity: '250–700', priceRange: 'PKR 1,500–2,300/Guest', rating: '4.6 ⭐', tag: 'Available', city: 'Clifton, Karachi' },
      ],
      default: [
        { name: 'Premier Banquet Hall', type: 'Banquet Hall', capacity: '100–500', priceRange: 'PKR 800–1,500/Guest', rating: '4.5 ⭐', tag: 'Verified', city: 'City Centre' },
        { name: 'Garden View Marquee', type: 'Marquee', capacity: '150–600', priceRange: 'PKR 600–1,200/Guest', rating: '4.4 ⭐', tag: 'Verified', city: 'Main Boulevard' },
      ]
    },
    vendors: {
      photography: [
        { name: 'Tariq S. Fine-Art Studio', spec: 'Cinematic & Editorial', price: 'From PKR 95,000', rating: '4.95 ⭐', response: '<15 mins', tag: 'Elite Verified' },
        { name: 'Frames by Farhan', spec: 'Traditional & Candid', price: 'From PKR 65,000', rating: '4.80 ⭐', response: '<1 hr', tag: 'Verified' },
      ],
      decoration: [
        { name: 'Hina Jalal Signature Decor', spec: 'Luxury Floral & Stage', price: 'From PKR 120,000', rating: '4.90 ⭐', response: '<30 mins', tag: 'Elite Verified' },
        { name: 'Dream Stage Decor', spec: 'Theme & Backdrop Design', price: 'From PKR 75,000', rating: '4.75 ⭐', response: '<2 hrs', tag: 'Verified' },
      ],
      catering: [
        { name: 'Kitchen Concierge Co.', spec: 'Multi-Cuisine & Live Stations', price: 'From PKR 1,500/Head', rating: '4.82 ⭐', response: '<1 hr', tag: 'Verified' },
        { name: 'Desi Dastarkhan', spec: 'Traditional Pakistani Cuisine', price: 'From PKR 900/Head', rating: '4.70 ⭐', response: '<2 hrs', tag: 'Verified' },
      ],
      dj: [
        { name: 'DJ Zain & Sound Co.', spec: 'Full Sound & DJ Sets', price: 'From PKR 45,000', rating: '4.85 ⭐', response: '<30 mins', tag: 'Elite Verified' },
      ],
    }
  };

  // ==========================================
  // SESSION STATE
  // ==========================================

  let session = {
    step: 'greeting',
    eventType: null,
    city: null,
    date: null,
    guests: null,
    budget: null,
    services: [],
    name: null,
    context: 'client', // 'client' | 'vendor'
  };

  // ==========================================
  // DOM — BUILD WIDGET HTML
  // ==========================================

  function buildWidget() {
    // --- Trigger Button ---
    const triggerBtn = document.createElement('button');
    triggerBtn.id = 'nexus-agent-trigger';
    triggerBtn.className = 'nexus-agent-trigger';
    triggerBtn.setAttribute('aria-label', 'Open NEXUS AI Event Planner');
    triggerBtn.innerHTML = `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        <line x1="9" y1="10" x2="15" y2="10"/>
        <line x1="9" y1="14" x2="13" y2="14"/>
      </svg>
      <span class="agent-notif-dot" id="agent-notif-dot"></span>
    `;

    // --- Chat Panel ---
    const panel = document.createElement('div');
    panel.id = 'nexus-agent-panel';
    panel.className = 'nexus-agent-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'NEXUS AI Event Planner Chat');
    panel.innerHTML = `
      <!-- Header -->
      <div class="agent-panel-header">
        <div class="agent-identity">
          <div class="agent-avatar">
            ✨
            <span class="agent-status-dot"></span>
          </div>
          <div class="agent-info">
            <h4>NEXUS AI Planner</h4>
            <p>Plan · Compare · Book · Celebrate</p>
          </div>
        </div>
        <div class="agent-header-actions">
          <button class="agent-header-btn" id="agent-restart-btn" title="Restart Conversation">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/></svg>
          </button>
          <button class="agent-header-btn" id="agent-close-btn" title="Close Chat">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>

      <!-- Capability Pills -->
      <div class="agent-caps-strip">
        <span class="agent-cap-pill venue">📍 Venues</span>
        <span class="agent-cap-pill budget">💰 Budgets</span>
        <span class="agent-cap-pill vendor">🌟 Vendors</span>
        <span class="agent-cap-pill plan">📋 Packages</span>
        <span class="agent-cap-pill venue">📅 Booking</span>
        <span class="agent-cap-pill vendor">🎬 Media</span>
      </div>

      <!-- Messages -->
      <div class="agent-messages" id="agent-messages"></div>

      <!-- Quick Replies -->
      <div class="quick-replies-container" id="agent-quick-replies"></div>

      <!-- Input Area -->
      <div class="agent-input-area">
        <input
          type="text"
          class="agent-input"
          id="agent-input"
          placeholder="Type a message…"
          autocomplete="off"
          maxlength="300"
        />
        <button class="agent-send-btn" id="agent-send-btn" aria-label="Send Message">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>

      <!-- Reset Bar -->
      <div class="agent-reset-bar">
        <button class="agent-reset-btn" id="agent-reset-bar-btn">↺ Start a new planning session</button>
      </div>
    `;

    document.body.appendChild(triggerBtn);
    document.body.appendChild(panel);
  }

  // ==========================================
  // DOM HELPERS
  // ==========================================

  function getEl(id) { return document.getElementById(id); }

  function scrollToBottom() {
    const msgs = getEl('agent-messages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  }

  function clearQuickReplies() {
    const qr = getEl('agent-quick-replies');
    if (qr) qr.innerHTML = '';
  }

  function renderQuickReplies(chips) {
    clearQuickReplies();
    if (!chips || chips.length === 0) return;
    const container = getEl('agent-quick-replies');
    chips.forEach(chip => {
      const btn = document.createElement('button');
      btn.className = 'qr-chip' + (chip.rose ? ' rose' : '');
      btn.textContent = chip.label;
      btn.addEventListener('click', () => {
        handleUserInput(chip.value || chip.label);
      });
      container.appendChild(btn);
    });
  }

  function appendMessage(role, content, extraHtml) {
    const msgs = getEl('agent-messages');
    if (!msgs) return;

    const row = document.createElement('div');
    row.className = `msg-row ${role}`;

    const avatarEl = document.createElement('div');
    avatarEl.className = `msg-avatar-sm ${role}`;
    avatarEl.textContent = role === 'agent' ? '✨' : '👤';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    // Sanitize for display
    bubble.innerHTML = content.replace(/\n/g, '<br>') + (extraHtml ? extraHtml : '');

    row.appendChild(avatarEl);
    row.appendChild(bubble);
    msgs.appendChild(row);
    scrollToBottom();
  }

  function showTyping() {
    const msgs = getEl('agent-messages');
    if (!msgs) return;
    const row = document.createElement('div');
    row.className = 'msg-row agent typing';
    row.id = 'typing-indicator';
    row.innerHTML = `
      <div class="msg-avatar-sm">✨</div>
      <div class="msg-bubble">
        <div class="typing-dots">
          <span></span><span></span><span></span>
        </div>
      </div>`;
    msgs.appendChild(row);
    scrollToBottom();
  }

  function hideTyping() {
    const t = getEl('typing-indicator');
    if (t) t.remove();
  }

  function agentReply(text, quickReplies, extraHtml, delay) {
    clearQuickReplies();
    showTyping();
    setTimeout(() => {
      hideTyping();
      appendMessage('agent', text, extraHtml);
      if (quickReplies && quickReplies.length > 0) {
        renderQuickReplies(quickReplies);
      }
    }, delay || 700);
  }

  // ==========================================
  // BUDGET CALCULATION ENGINE
  // ==========================================

  function estimateBudget(eventType, city, guests, budgetLevel) {
    const cityKey = city ? city.toLowerCase() : 'lahore';
    const venueData = KB.venuePricing[cityKey] || KB.venuePricing.lahore;
    const level = budgetLevel || 'mid';

    const venueCost = venueData[level];
    const cateringMap = { low: 'traditional', mid: 'deluxe', high: 'imperial' };
    const cateringCostPerHead = KB.cateringPerHead[cateringMap[level]];
    const cateringTotal = cateringCostPerHead * (guests || 200);
    const photoCost = KB.serviceRates.photography[level];
    const decorCost = KB.serviceRates.decoration[level];

    let lines = [];
    let subtotal = 0;

    lines.push({ label: `Venue (${city || 'City Centre'})`, val: venueCost });
    subtotal += venueCost;

    lines.push({ label: `Catering × ${guests || 200} Guests`, val: cateringTotal });
    subtotal += cateringTotal;

    lines.push({ label: 'Photography & Coverage', val: photoCost });
    subtotal += photoCost;

    lines.push({ label: 'Stage Decoration & Floral', val: decorCost });
    subtotal += decorCost;

    if (eventType === 'wedding' || eventType === 'barat') {
      const entCost = KB.serviceRates.dj[level];
      lines.push({ label: 'DJ & Sound System', val: entCost });
      subtotal += entCost;
    }

    const discount = Math.round(subtotal * 0.10);
    const total = subtotal - discount;

    return { lines, subtotal, discount, total };
  }

  function buildBudgetCard(budgetData) {
    let linesHtml = budgetData.lines
      .map(l => `<div class="budget-line"><span>${l.label}</span><span>${fmtPKR(l.val)}</span></div>`)
      .join('');
    return `
      <div class="agent-budget-card">
        <h5>💰 Estimated Event Budget</h5>
        ${linesHtml}
        <div class="budget-line discount"><span>NEXUS Ecosystem Discount (10%)</span><span>−${fmtPKR(budgetData.discount)}</span></div>
        <div class="budget-line total"><span>Estimated Total</span><span>${fmtPKR(budgetData.total)}</span></div>
      </div>`;
  }

  function fmtPKR(n) {
    return 'PKR ' + n.toLocaleString('en-PK');
  }

  // ==========================================
  // VENUE RECOMMENDATION CARDS
  // ==========================================

  function buildVenueCards(city) {
    const cityKey = city ? city.toLowerCase() : 'default';
    const venues = KB.venues[cityKey] || KB.venues.default;
    return venues.map(v => `
      <div class="agent-rec-card">
        <div class="agent-rec-card-header">
          <span class="agent-rec-title">${v.name}</span>
          <span class="agent-rec-badge ${v.tag.includes('Luxury') || v.tag.includes('Elite') ? 'gold' : ''}">${v.tag}</span>
        </div>
        <div class="agent-rec-detail">📍 ${v.city} &nbsp;|&nbsp; 🏛 ${v.type} &nbsp;|&nbsp; 👥 ${v.capacity} Guests<br>${v.rating}</div>
        <div class="agent-rec-price">${v.priceRange}</div>
      </div>`).join('');
  }

  function buildVendorCards(category) {
    const catKey = category ? category.toLowerCase() : 'photography';
    const vendors = KB.vendors[catKey] || KB.vendors.photography;
    return vendors.map(v => `
      <div class="agent-rec-card">
        <div class="agent-rec-card-header">
          <span class="agent-rec-title">${v.name}</span>
          <span class="agent-rec-badge ${v.tag.includes('Elite') ? 'gold' : ''}">${v.tag}</span>
        </div>
        <div class="agent-rec-detail">🎯 ${v.spec}<br>${v.rating} &nbsp;|&nbsp; ⚡ Response: ${v.response}</div>
        <div class="agent-rec-price">${v.price}</div>
      </div>`).join('');
  }

  // ==========================================
  // CONVERSATION FLOW ENGINE
  // ==========================================

  const STEPS = {
    greeting: {
      trigger: () => {
        agentReply(
          `Assalam-o-Alaikum! 👋\n\nWelcome to **NEXUS** — Pakistan's first complete Event Ecosystem Platform.\n\nI'm your AI Event Planner. I can help you:`,
          null,
          `<div style="margin-top:10px; display:flex; flex-direction:column; gap:6px;">
            <div style="font-size:0.8rem; color:#0F5B3E;">✅ Find premium venues in your city</div>
            <div style="font-size:0.8rem; color:#0F5B3E;">✅ Estimate your full event budget</div>
            <div style="font-size:0.8rem; color:#0F5B3E;">✅ Discover verified vendors & packages</div>
            <div style="font-size:0.8rem; color:#0F5B3E;">✅ Build a complete event plan</div>
          </div>`,
          800
        );

        setTimeout(() => {
          agentReply(
            'Are you planning an event, or are you a vendor looking to list your services?',
            [
              { label: '🎉 Plan My Event', value: 'plan' },
              { label: '📋 Explore Packages', value: 'packages' },
              { label: '🏢 List My Business', value: 'vendor', rose: true },
            ],
            null,
            1800
          );
          session.step = 'context_choice';
        }, 1800);
      }
    }
  };

  function handleUserInput(text) {
    const input = text.trim();
    if (!input) return;

    // Dismiss notif dot
    const dot = getEl('agent-notif-dot');
    if (dot) dot.style.display = 'none';

    appendMessage('user', input);
    clearQuickReplies();

    // Clear input field if it was a typed message
    const inputEl = getEl('agent-input');
    if (inputEl) inputEl.value = '';

    // Route based on current step
    processStep(input.toLowerCase());
  }

  function processStep(raw) {
    const r = raw.toLowerCase();

    // --- GLOBAL INTENTS (can interrupt from any state) ---
    if (/restart|reset|start over|new session/i.test(r)) { resetSession(); return; }
    if (/venue|hall|marquee|location/i.test(r) && session.step !== 'ask_city') {
      if (session.city) {
        showVenueRecommendations(); return;
      }
    }
    if (/budget|cost|estimate|price|how much/i.test(r) && session.eventType && session.guests) {
      showBudgetEstimate(); return;
    }
    if (/vendor|photographer|decor|caterer|dj|makeup/i.test(r)) {
      detectAndShowVendor(r); return;
    }

    // --- STEP MACHINE ---
    switch (session.step) {

      case 'context_choice':
        if (/plan|event|wedding|birthday|corporate|party|mehndi|barat/i.test(r)) {
          session.context = 'client';
          session.step = 'ask_event_type';
          askEventType();
        } else if (/package|explore/i.test(r)) {
          session.context = 'client';
          showPackageMenu();
        } else if (/vendor|business|list|register|join/i.test(r)) {
          session.context = 'vendor';
          session.step = 'vendor_flow';
          startVendorFlow();
        } else {
          agentReply(
            "I didn't quite catch that. Are you planning an event or listing a vendor service?",
            [
              { label: '🎉 Plan My Event', value: 'plan' },
              { label: '🏢 List My Business', value: 'vendor', rose: true },
            ]
          );
        }
        break;

      case 'ask_event_type':
        const detectedEvent = detectEventType(r);
        if (detectedEvent) {
          session.eventType = detectedEvent;
          session.step = 'ask_city';
          agentReply(`Great choice! A **${capitalize(detectedEvent)}** — one of our most popular event categories.\n\nWhich city will this event be held in?`,
            [
              { label: '📍 Islamabad', value: 'islamabad' },
              { label: '📍 Lahore', value: 'lahore' },
              { label: '📍 Karachi', value: 'karachi' },
              { label: '📍 Rawalpindi', value: 'rawalpindi' },
              { label: '📍 Peshawar', value: 'peshawar' },
            ]
          );
        } else {
          agentReply('What type of event are you planning?', [
            { label: '💍 Wedding / Barat', value: 'wedding' },
            { label: '💃 Mehndi / Mayun', value: 'mehndi' },
            { label: '🎂 Birthday Party', value: 'birthday' },
            { label: '🏢 Corporate Event', value: 'corporate' },
            { label: '🎉 Private Party', value: 'party' },
          ]);
        }
        break;

      case 'ask_city':
        const detectedCity = detectCity(r);
        if (detectedCity) {
          session.city = detectedCity;
          session.step = 'ask_guests';
          agentReply(`Perfect — **${capitalize(detectedCity)}** has some beautiful venues on NEXUS!\n\nApproximately how many guests are you expecting?`,
            [
              { label: '50–100 Guests', value: '75' },
              { label: '100–200 Guests', value: '150' },
              { label: '200–400 Guests', value: '300' },
              { label: '400–600 Guests', value: '500' },
              { label: '600+ Guests', value: '700' },
            ]
          );
        } else {
          agentReply('Which city is the event in?', [
            { label: '📍 Islamabad', value: 'islamabad' },
            { label: '📍 Lahore', value: 'lahore' },
            { label: '📍 Karachi', value: 'karachi' },
            { label: '📍 Rawalpindi', value: 'rawalpindi' },
            { label: '📍 Faisalabad', value: 'faisalabad' },
          ]);
        }
        break;

      case 'ask_guests':
        const guests = extractNumber(r);
        if (guests && guests >= 10 && guests <= 5000) {
          session.guests = guests;
          session.step = 'ask_budget';
          agentReply(`Got it — **${guests} guests**. That helps narrow down the ideal venues and catering volume.\n\nWhat is your approximate total budget range?`,
            [
              { label: '💰 Under PKR 5 Lakhs', value: 'low' },
              { label: '💰 PKR 5L – 15L', value: 'mid' },
              { label: '💰 PKR 15L – 30L', value: 'high' },
              { label: '💰 30L+ (No Limit)', value: 'high' },
            ]
          );
        } else {
          agentReply('How many guests are you expecting? You can type a number like "250" or select an option.',
            [
              { label: '~100 Guests', value: '100' },
              { label: '~250 Guests', value: '250' },
              { label: '~500 Guests', value: '500' },
            ]
          );
        }
        break;

      case 'ask_budget':
        let budgetLevel = 'mid';
        if (/low|under|5\s*l|cheap|budget/i.test(r)) budgetLevel = 'low';
        else if (/high|luxury|premium|30|no limit/i.test(r)) budgetLevel = 'high';
        else budgetLevel = 'mid';

        session.budget = budgetLevel;
        session.step = 'show_results';
        showFullRecommendations();
        break;

      case 'show_results':
      case 'done':
        handleFollowUp(r);
        break;

      case 'vendor_flow':
        handleVendorFlow(r);
        break;

      default:
        handleFreeInput(r);
    }
  }

  // ==========================================
  // FLOW ACTIONS
  // ==========================================

  function askEventType() {
    agentReply(
      'What type of event are you planning? 🎊',
      [
        { label: '💍 Wedding / Barat', value: 'wedding' },
        { label: '💃 Mehndi / Mayun', value: 'mehndi' },
        { label: '🎂 Birthday Party', value: 'birthday' },
        { label: '🏢 Corporate Event', value: 'corporate' },
        { label: '🤝 Engagement', value: 'engagement' },
        { label: '🎉 Private Party', value: 'party' },
      ]
    );
  }

  function showVenueRecommendations() {
    const cards = buildVenueCards(session.city);
    agentReply(
      `Here are **top-rated venues in ${capitalize(session.city || 'your city')}** on NEXUS:\n\n_Ranked by availability, capacity match, and your budget tier._`,
      null,
      cards,
      700
    );
    setTimeout(() => {
      agentReply(
        'Would you like to get a full budget estimate, or see specific vendors like photographers or decorators?',
        [
          { label: '💰 See Budget Estimate', value: 'budget' },
          { label: '📸 Photographers', value: 'photographers' },
          { label: '🌸 Decoration', value: 'decoration' },
          { label: '🍽 Catering', value: 'catering' },
        ],
        null,
        1500
      );
    }, 1500);
  }

  function showBudgetEstimate() {
    const budgetData = estimateBudget(session.eventType, session.city, session.guests, session.budget);
    agentReply(
      `Here is your estimated event budget for a **${capitalize(session.eventType || 'Event')} in ${capitalize(session.city || 'your city')}** for ${session.guests || 200} guests:\n\n_Assumptions: Mid-tier services. Final quotes vary by exact vendor and date._`,
      null,
      buildBudgetCard(budgetData),
      700
    );
    setTimeout(() => {
      agentReply(
        'This estimate includes a 10% NEXUS Ecosystem discount automatically applied when you book through the platform. Want to adjust services or explore venues?',
        [
          { label: '🏛 See Venues', value: 'venues' },
          { label: '📸 Photographers', value: 'photographers' },
          { label: '📋 View Packages', value: 'packages' },
          { label: '📞 Get Full Quote', value: 'quote', rose: true },
        ],
        null,
        2000
      );
    }, 2000);
  }

  function showFullRecommendations() {
    agentReply(
      `Excellent! I have everything I need to build your **${capitalize(session.eventType)} in ${capitalize(session.city)}** for ${session.guests} guests.\n\nLet me prepare your personalized recommendations…`,
      null,
      null,
      600
    );

    setTimeout(() => {
      // Show venues first
      const venueCards = buildVenueCards(session.city);
      agentReply(
        `🏛 **Recommended Venues in ${capitalize(session.city)}**\n_(Matched to your guest count and budget)_`,
        null,
        venueCards,
        1200
      );
    }, 1200);

    setTimeout(() => {
      // Show budget estimate
      const budgetData = estimateBudget(session.eventType, session.city, session.guests, session.budget);
      agentReply(
        `💰 **Your Personalised Budget Estimate**\n_Based on your selections:_`,
        null,
        buildBudgetCard(budgetData),
        2500
      );
    }, 2500);

    setTimeout(() => {
      agentReply(
        `You're all set! 🎉\n\nYou can now:\n• Lock this estimate in the **Budget Builder** above\n• Browse full vendor portfolios\n• Request official quotations\n\nWhat would you like to explore next?`,
        [
          { label: '📸 Find Photographers', value: 'photographers' },
          { label: '🌸 Find Decorators', value: 'decoration' },
          { label: '🍽 Find Caterers', value: 'catering' },
          { label: '🔒 Lock In My Quote', value: 'quote', rose: true },
        ],
        null,
        4000
      );
      session.step = 'done';
    }, 4000);
  }

  function detectAndShowVendor(r) {
    let cat = 'photography';
    if (/decor|stage|floral|flower/i.test(r)) cat = 'decoration';
    else if (/cater|food|biryani|kitchen/i.test(r)) cat = 'catering';
    else if (/dj|sound|music/i.test(r)) cat = 'dj';
    else if (/photo|camera|portrait/i.test(r)) cat = 'photography';

    const cards = buildVendorCards(cat);
    agentReply(
      `Here are our top **${capitalize(cat)}** vendors on NEXUS:\n_(All listed vendors are background-verified)_`,
      null,
      cards,
      700
    );

    setTimeout(() => {
      agentReply('Want to see their full portfolios or get a quote from one of them?',
        [
          { label: '💰 Get a Quote', value: 'quote', rose: true },
          { label: '🏛 Back to Venues', value: 'venues' },
          { label: '💰 Budget Estimate', value: 'budget' },
        ],
        null,
        1600
      );
    }, 1600);
  }

  function showPackageMenu() {
    agentReply(
      `📦 **NEXUS Pre-Engineered Event Packages**\n\nOur packages are pre-negotiated with elite vendors, saving you 10–20% vs. booking individually.`,
      [
        { label: '💍 Wedding Packages', value: 'wedding package' },
        { label: '💃 Mehndi Packages', value: 'mehndi package' },
        { label: '🏢 Corporate Packages', value: 'corporate package' },
        { label: '🎂 Birthday Packages', value: 'birthday package' },
      ],
      null,
      800
    );
    session.step = 'context_choice';
  }

  function startVendorFlow() {
    agentReply(
      `Welcome to the **NEXUS Vendor Portal**! 🚀\n\nWe help Pakistani event service providers grow their business with verified leads, digital proposals, and escrow payments.\n\nWhat type of service do you offer?`,
      [
        { label: '🏛 Venue / Marquee', value: 'venues vendor' },
        { label: '📸 Photography', value: 'photography vendor' },
        { label: '🍽 Catering', value: 'catering vendor' },
        { label: '🌸 Decoration', value: 'decor vendor' },
        { label: '🎵 Entertainment', value: 'dj vendor' },
      ]
    );
  }

  function handleVendorFlow(r) {
    agentReply(
      `To get your business listed on NEXUS, here's what we'll need:\n\n**Business Profile Checklist:**\n• Business Name & Owner Name\n• Service Category & Specialization\n• 5–10 high-resolution portfolio images\n• Clear package descriptions (3 tiers recommended)\n• Pricing ranges\n• Contact number & response time commitment\n\n**Pro Tips to maximize your NEXUS profile:**\n✅ Businesses with portfolio images get **3x more enquiries**\n✅ Responding within 15 minutes earns an **Elite Verified** badge\n✅ Offering 3 package tiers increases conversions by **40%**\n\nShall I open the vendor registration form?`,
      [
        { label: '✅ Open Registration Form', value: 'open registration', rose: true },
        { label: '📸 Portfolio Tips', value: 'portfolio tips' },
        { label: '💰 Pricing Strategy', value: 'pricing tips' },
      ]
    );
    session.step = 'done';
  }

  function handleFreeInput(r) {
    if (/open registration|register|sign up/i.test(r)) {
      agentReply('Opening the vendor registration form for you now! 🚀');
      setTimeout(() => { openVendorModal && openVendorModal(); }, 800);
      return;
    }
    if (/portfolio tips/i.test(r)) {
      agentReply(
        `📸 **Portfolio Photography Tips for NEXUS Vendors:**\n\n• **Cover photo**: Use your most impressive wide-angle shot\n• **Consistency**: Same quality and lighting across all images\n• **Caption**: Add a brief description (venue, event type, guests served)\n• **Frequency**: Upload new photos after every booking\n• **Minimum**: At least 8–10 images recommended before going live\n\nA professional-looking profile earns trust instantly.`
      );
      return;
    }
    if (/pricing tips|price strategy/i.test(r)) {
      agentReply(
        `💰 **Pricing Strategy Tips for NEXUS Vendors:**\n\n• **3-Tier Model**: Offer Silver, Gold, and Premium packages\n• **Transparency**: Always include what's NOT included\n• **Market Rate**: Browse similar vendors to stay competitive\n• **Discounts**: Offer early-bird and off-season rates (–10–15%)\n• **Bundle Value**: Combine services (e.g., photo + video) to increase basket size\n\nVendors using 3-tier pricing earn **2.3× more bookings** on NEXUS.`
      );
      return;
    }
    if (/quote|book|confirm/i.test(r)) {
      agentReply(
        `To request an official quotation:\n\n1️⃣ Lock your estimates using the **Budget Builder** on this page\n2️⃣ Click **"Lock in Quote & Design"** to create your proposal\n3️⃣ Our team will connect you with matched vendors within **2 hours**\n\nAlternatively, you can call us directly or WhatsApp us.`,
        [
          { label: '🔒 Open Budget Builder', value: 'budget builder' },
          { label: '📞 Contact Support', value: 'contact' },
        ]
      );
      return;
    }
    if (/budget builder/i.test(r)) {
      agentReply('Scrolling to the Budget Builder now!');
      setTimeout(() => {
        const el = document.getElementById('budget-builder');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 600);
      return;
    }
    if (/contact|phone|whatsapp|call/i.test(r)) {
      agentReply(
        `📞 **NEXUS Support:**\n\n• WhatsApp: +92 300 NEXUS01\n• Email: support@nexus.pk\n• Hours: Mon–Sat, 9am–9pm PKT\n\nOur event concierge team is available 7 days a week for premium clients. 🤝`
      );
      return;
    }

    // Fallback
    agentReply(
      `I'm here to help you plan your perfect event! You can ask me about:\n\n• **Venues** in any Pakistani city\n• **Budget estimates** for any event type\n• **Vendors** (photographers, caterers, decorators…)\n• **Packages** (Wedding, Mehndi, Corporate, Birthday)\n• **Vendor registration** for listing your business`,
      [
        { label: '🎉 Plan My Event', value: 'plan' },
        { label: '🏛 Find Venues', value: 'venues' },
        { label: '💰 Budget Estimate', value: 'budget' },
        { label: '🏢 Register as Vendor', value: 'vendor', rose: true },
      ]
    );
  }

  function handleFollowUp(r) {
    if (/venue|hall|marquee/i.test(r)) { showVenueRecommendations(); return; }
    if (/budget|cost|estimate/i.test(r)) { showBudgetEstimate(); return; }
    if (/photo|camera/i.test(r)) { detectAndShowVendor('photo'); return; }
    if (/decor|stage|floral/i.test(r)) { detectAndShowVendor('decor'); return; }
    if (/cater|food/i.test(r)) { detectAndShowVendor('catering'); return; }
    if (/dj|sound|music/i.test(r)) { detectAndShowVendor('dj'); return; }
    if (/package/i.test(r)) { showPackageMenu(); return; }
    handleFreeInput(r);
  }

  // ==========================================
  // UTILITY HELPERS
  // ==========================================

  function detectEventType(r) {
    if (/wedding|barat|walima|nikkah/i.test(r)) return 'wedding';
    if (/mehndi|mayun/i.test(r)) return 'mehndi';
    if (/birthday|cake|party/i.test(r)) return 'birthday';
    if (/corporate|conference|seminar|launch|gala/i.test(r)) return 'corporate';
    if (/engagement|ring/i.test(r)) return 'engagement';
    if (/exhibition|expo/i.test(r)) return 'exhibition';
    if (/plan|event/i.test(r)) return 'wedding'; // default
    return null;
  }

  function detectCity(r) {
    if (/islamabad|isb/i.test(r)) return 'islamabad';
    if (/lahore|lhr/i.test(r)) return 'lahore';
    if (/karachi|khi/i.test(r)) return 'karachi';
    if (/rawalpindi|pindi|rwp/i.test(r)) return 'rawalpindi';
    if (/peshawar|pesh/i.test(r)) return 'peshawar';
    if (/faisalabad|fsd/i.test(r)) return 'faisalabad';
    return null;
  }

  function extractNumber(r) {
    const m = r.match(/\d[\d,]*/);
    if (m) return parseInt(m[0].replace(/,/g, ''), 10);
    // word numbers
    if (/hundred/i.test(r)) return 100;
    if (/fifty|50/i.test(r)) return 50;
    if (/two hundred|200/i.test(r)) return 200;
    if (/five hundred|500/i.test(r)) return 500;
    return null;
  }

  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function resetSession() {
    session = { step: 'greeting', eventType: null, city: null, date: null, guests: null, budget: null, services: [], name: null, context: 'client' };
    const msgs = getEl('agent-messages');
    if (msgs) msgs.innerHTML = '';
    clearQuickReplies();
    STEPS.greeting.trigger();
  }

  // ==========================================
  // WIDGET CONTROLLER
  // ==========================================

  function togglePanel() {
    const panel = getEl('nexus-agent-panel');
    const trigger = getEl('nexus-agent-trigger');
    const isOpen = panel.classList.toggle('open');
    trigger.classList.toggle('open', isOpen);
    trigger.setAttribute('aria-expanded', isOpen);

    if (isOpen) {
      const dot = getEl('agent-notif-dot');
      if (dot) dot.style.display = 'none';
      getEl('agent-input') && getEl('agent-input').focus();
    }
  }

  // ==========================================
  // INITIALISE
  // ==========================================

  function init() {
    buildWidget();

    // Wire toggle
    getEl('nexus-agent-trigger').addEventListener('click', togglePanel);
    getEl('agent-close-btn').addEventListener('click', togglePanel);

    // Wire restart
    const restartBtns = ['agent-restart-btn', 'agent-reset-bar-btn'];
    restartBtns.forEach(id => {
      const btn = getEl(id);
      if (btn) btn.addEventListener('click', resetSession);
    });

    // Wire send
    getEl('agent-send-btn').addEventListener('click', () => {
      const val = getEl('agent-input').value.trim();
      if (val) handleUserInput(val);
    });

    getEl('agent-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const val = e.target.value.trim();
        if (val) handleUserInput(val);
      }
    });

    // Auto-open after short delay with greeting
    setTimeout(() => {
      STEPS.greeting.trigger();
    }, 400);
  }

  // Run after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
