/**
 * NEXUS VENDOR DASHBOARD — Business Logic
 * vendor-dashboard.js
 */

document.addEventListener('DOMContentLoaded', () => {
  initPanelSwitcher();
  initMobileSidebar();
  initCounters();
  initScrollReveal();
  initRevenueChart();
  initKanban();
  initCalendar();
  initQuoteBuilder();
  initQuickActions();
  populateDummyData();
});

/* ==========================================
   STATE
   ========================================== */
const state = {
  currentPanel: 'overview',
  revenueData: {
    '7d': [15, 22, 18, 30, 25, 45, 52],
    '30d': [40, 50, 45, 60, 55, 75, 80, 90, 85, 110, 100, 125],
    '90d': [120, 140, 130, 180, 160, 210, 200, 250, 230, 280, 270, 310],
    '12m': [400, 450, 500, 480, 600, 700, 650, 800, 900, 850, 1100, 1250]
  }
};

/* ==========================================
   PANEL NAVIGATION
   ========================================== */
function initPanelSwitcher() {
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetPanel = item.getAttribute('data-panel');
      if (!targetPanel) return;
      
      // Update nav state
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // Update panel visibility
      document.querySelectorAll('.db-panel').forEach(panel => {
        panel.classList.remove('active');
      });
      document.getElementById(`panel-${targetPanel}`).classList.add('active');
      
      // Update Header Title
      const titleEl = document.getElementById('header-section-title');
      titleEl.textContent = item.querySelector('.nav-label').textContent;
      
      state.currentPanel = targetPanel;
      
      // Close mobile sidebar if open
      if (window.innerWidth <= 992) {
        document.getElementById('db-sidebar').classList.remove('mobile-open');
      }

      // Re-trigger reveal animations for new panel
      triggerRevealsInPanel(targetPanel);
    });
  });
}

function switchPanel(panelId) {
  const navItem = document.querySelector(`.nav-item[data-panel="${panelId}"]`);
  if (navItem) navItem.click();
}

/* ==========================================
   MOBILE SIDEBAR
   ========================================== */
function initMobileSidebar() {
  const toggleBtn = document.getElementById('mobile-sidebar-toggle');
  const sidebar = document.getElementById('db-sidebar');
  
  if (window.innerWidth <= 992) {
    toggleBtn.style.display = 'flex';
  }
  
  window.addEventListener('resize', () => {
    if (window.innerWidth <= 992) {
      toggleBtn.style.display = 'flex';
    } else {
      toggleBtn.style.display = 'none';
      sidebar.classList.remove('mobile-open');
    }
  });

  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('mobile-open');
  });
}

/* ==========================================
   ANIMATIONS & REVEAL
   ========================================== */
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

  document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
}

function triggerRevealsInPanel(panelId) {
  const panel = document.getElementById(`panel-${panelId}`);
  if (!panel) return;
  const elements = panel.querySelectorAll('[data-reveal]');
  elements.forEach(el => {
    el.classList.remove('revealed');
    setTimeout(() => el.classList.add('revealed'), 50); // slight delay for animation reflow
  });
}

/* ==========================================
   COUNTERS
   ========================================== */
function initCounters() {
  const formatNumber = (num, prefix = '') => {
    return prefix + Number(num).toLocaleString('en-PK');
  };

  const animateValue = (obj, start, end, duration, prefix) => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutExpo
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = Math.floor(easeProgress * (end - start) + start);
      
      obj.innerHTML = formatNumber(currentVal, prefix);
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        obj.innerHTML = formatNumber(end, prefix);
      }
    };
    window.requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-counter'), 10);
        const prefix = el.getAttribute('data-prefix') || '';
        if (target) {
          animateValue(el, 0, target, 2000, prefix);
          el.removeAttribute('data-counter'); // Prevent re-animating
        }
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('[data-counter]').forEach(el => observer.observe(el));
}

/* ==========================================
   REVENUE CHART (SVG)
   ========================================== */
function initRevenueChart() {
  const drawChart = (svgId, dataPoints, height, colorClass) => {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    
    // Clear previous
    svg.innerHTML = '';
    
    const w = 600;
    const h = height;
    const max = Math.max(...dataPoints) * 1.2;
    const min = 0;
    
    const stepX = w / (dataPoints.length - 1);
    const getX = (i) => i * stepX;
    const getY = (val) => h - ((val - min) / (max - min)) * (h - 20) - 10;
    
    // Path points
    let d = `M 0,${getY(dataPoints[0])} `;
    for (let i = 1; i < dataPoints.length; i++) {
      d += `L ${getX(i)},${getY(dataPoints[i])} `;
    }
    
    // Area
    let areaD = `${d} L ${w},${h} L 0,${h} Z`;
    
    // Gradient
    const gradientId = `grad-${svgId}`;
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    
    let colorBase, colorFade;
    if (colorClass === 'blue') {
      colorBase = 'rgba(37, 99, 235, 0.4)'; colorFade = 'rgba(37, 99, 235, 0)';
    } else if (colorClass === 'gold') {
      colorBase = 'rgba(212, 175, 55, 0.4)'; colorFade = 'rgba(212, 175, 55, 0)';
    } else {
      // Emerald default
      colorBase = 'rgba(15, 91, 62, 0.4)'; colorFade = 'rgba(15, 91, 62, 0)';
    }

    defs.innerHTML = `
      <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${colorBase}" />
        <stop offset="100%" stop-color="${colorFade}" />
      </linearGradient>
    `;
    svg.appendChild(defs);
    
    // Area Path
    const area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    area.setAttribute('d', areaD);
    area.setAttribute('fill', `url(#${gradientId})`);
    svg.appendChild(area);
    
    // Line Path
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', d);
    line.setAttribute('fill', 'none');
    
    if (colorClass === 'blue') line.setAttribute('stroke', '#2563EB');
    else if (colorClass === 'gold') line.setAttribute('stroke', '#D4AF37');
    else line.setAttribute('stroke', '#0F5B3E');
    
    line.setAttribute('stroke-width', '3');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-linejoin', 'round');
    
    // Stroke animation
    const length = line.getTotalLength ? line.getTotalLength() : 1500;
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;
    line.style.transition = 'stroke-dashoffset 1.5s ease-out';
    svg.appendChild(line);
    
    // Trigger animation
    setTimeout(() => { line.style.strokeDashoffset = '0'; }, 50);
  };

  const drawMainChart = (range) => {
    drawChart('revenue-chart', state.revenueData[range], 200, 'emerald');
  };
  const drawAnalyticsChart = (range) => {
    drawChart('analytics-chart', state.revenueData[range], 240, 'blue');
  };

  // Initial draw
  drawMainChart('7d');
  drawAnalyticsChart('7d');
  
  // Setup sparklines
  const drawSpark = (id, data, color) => { drawChart(id, data, 36, color); };
  drawSpark('spark-revenue', state.revenueData['7d'], 'emerald');
  drawSpark('spark-leads', [2,4,3,6,5,8,7], 'blue');
  drawSpark('spark-conversion', [50,55,60,58,62,65,68], 'gold');
  drawSpark('spark-response', [35,30,28,25,22,20,18], 'rose');
  drawSpark('spark-views', [100,120,150,140,180,200,240], 'emerald');
  drawSpark('spark-success', [80,82,85,84,88,90,92], 'gold');

  // Analytics tab sparklines
  drawSpark('a-spark-1', state.revenueData['30d'], 'emerald');
  drawSpark('a-spark-2', state.revenueData['30d'].map(x=>x/5), 'blue');
  drawSpark('a-spark-3', [60,62,65,64,66,68], 'gold');

  // Tab Listeners
  document.querySelectorAll('#chart-tabs .chart-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const t = e.target;
      t.parentElement.querySelectorAll('.chart-tab').forEach(el => el.classList.remove('active'));
      t.classList.add('active');
      drawMainChart(t.getAttribute('data-range'));
    });
  });

  document.querySelectorAll('#analytics-tabs .chart-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const t = e.target;
      t.parentElement.querySelectorAll('.chart-tab').forEach(el => el.classList.remove('active'));
      t.classList.add('active');
      drawAnalyticsChart(t.getAttribute('data-range'));
    });
  });
}

/* ==========================================
   KANBAN DRAG & DROP
   ========================================== */
function initKanban() {
  const kanbanData = [
    { col: 'new', title: 'Hassan Family', ev: 'Wedding · 450 guests', val: 'PKR 2.4L', date: 'Oct 12' },
    { col: 'new', title: 'TechCorp Gala', ev: 'Corporate · 200 guests', val: 'PKR 1.8L', date: 'Nov 05' },
    { col: 'contacted', title: 'Zoya Mehndi', ev: 'Mehndi · 150 guests', val: 'PKR 85K', date: 'Sep 28' },
    { col: 'sent', title: 'Bilal Reception', ev: 'Walima · 600 guests', val: 'PKR 3.2L', date: 'Dec 15' },
    { col: 'negotiating', title: 'Sara Engagement', ev: 'Engagement · 80 guests', val: 'PKR 60K', date: 'Aug 20' },
    { col: 'confirmed', title: 'Ayesha & Bilal', ev: 'Wedding · 500 guests', val: 'PKR 2.8L', date: 'Dec 28' },
    { col: 'confirmed', title: 'Ali Birthday', ev: 'Birthday · 50 guests', val: 'PKR 45K', date: 'Jul 10' }
  ];

  const cols = [
    { id: 'new', name: 'New Inquiry', color: 'blue' },
    { id: 'contacted', name: 'Contacted', color: 'slate' },
    { id: 'sent', name: 'Quote Sent', color: 'gold' },
    { id: 'negotiating', name: 'Negotiating', color: 'amber' },
    { id: 'confirmed', name: 'Confirmed', color: 'emerald' },
    { id: 'completed', name: 'Completed', color: 'gray' }
  ];

  const board = document.getElementById('kanban-board');
  if(!board) return;

  cols.forEach(col => {
    const colItems = kanbanData.filter(d => d.col === col.id);
    const colHTML = `
      <div class="kanban-col">
        <div class="kanban-col-header">
          <div class="kanban-col-title">${col.name}</div>
          <div class="kanban-count" id="count-${col.id}">${colItems.length}</div>
        </div>
        <div class="kanban-cards" id="col-${col.id}">
          ${colItems.map(item => createKanbanCardHTML(item)).join('')}
        </div>
      </div>
    `;
    board.insertAdjacentHTML('beforeend', colHTML);
  });

  // Setup Drag & Drop
  let draggedItem = null;

  document.querySelectorAll('.kboard-card').forEach(card => {
    card.addEventListener('dragstart', (e) => {
      draggedItem = card;
      setTimeout(() => card.classList.add('dragging'), 0);
    });
    card.addEventListener('dragend', () => {
      draggedItem.classList.remove('dragging');
      draggedItem = null;
      updateKanbanCounts();
    });
  });

  document.querySelectorAll('.kanban-cards').forEach(container => {
    container.addEventListener('dragover', (e) => {
      e.preventDefault();
      container.classList.add('drag-over');
      const afterElement = getDragAfterElement(container, e.clientY);
      if (afterElement == null) {
        container.appendChild(draggedItem);
      } else {
        container.insertBefore(draggedItem, afterElement);
      }
    });
    container.addEventListener('dragleave', () => {
      container.classList.remove('drag-over');
    });
    container.addEventListener('drop', () => {
      container.classList.remove('drag-over');
    });
  });
}

function createKanbanCardHTML(item) {
  return `
    <div class="kboard-card" draggable="true">
      <div class="kboard-client">${item.title}</div>
      <div class="kboard-event">${item.ev}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div class="kboard-value">${item.val}</div>
        <div class="kboard-date">🗓 ${item.date}</div>
      </div>
    </div>
  `;
}

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.kboard-card:not(.dragging)')];
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function updateKanbanCounts() {
  document.querySelectorAll('.kanban-cards').forEach(container => {
    const id = container.id.replace('col-', '');
    const countEl = document.getElementById(`count-${id}`);
    if(countEl) countEl.textContent = container.children.length;
  });
}

/* ==========================================
   CALENDAR
   ========================================== */
function initCalendar() {
  const grid = document.getElementById('calendar-grid');
  if(!grid) return;

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Headers
  daysOfWeek.forEach(d => {
    grid.insertAdjacentHTML('beforeend', `<div class="cal-day-header">${d}</div>`);
  });

  // Mock Days (June 2026 starts on Monday)
  const totalDays = 30;
  for (let i = 1; i <= totalDays; i++) {
    let classes = 'cal-day';
    let dots = '';
    
    if (i === 4) classes += ' today';
    if ([8, 15, 22, 28].includes(i)) {
      classes += ' booked';
      dots = `<div class="cal-event-dots"><div class="cal-dot emerald"></div></div>`;
    }
    if ([10, 18].includes(i)) {
      dots = `<div class="cal-event-dots"><div class="cal-dot blue"></div></div>`;
    }

    grid.insertAdjacentHTML('beforeend', `
      <div class="${classes}">
        <span class="cal-day-num">${i}</span>
        ${dots}
      </div>
    `);
  }
}

/* ==========================================
   QUOTE BUILDER
   ========================================== */
function openQuotePanel() {
  document.getElementById('quote-panel').classList.add('open');
  document.getElementById('quote-backdrop').classList.add('open');
  if (document.getElementById('quote-line-items').children.length === 0) {
    addQuoteLine('Photography Core Package', '1', '125000');
    addQuoteLine('Drone Coverage (Add-on)', '1', '25000');
  }
}

function closeQuotePanel() {
  document.getElementById('quote-panel').classList.remove('open');
  document.getElementById('quote-backdrop').classList.remove('open');
}

window.openQuotePanel = openQuotePanel;
window.closeQuotePanel = closeQuotePanel;

function addQuoteLine(desc = '', qty = '1', price = '0') {
  const container = document.getElementById('quote-line-items');
  const div = document.createElement('div');
  div.className = 'quote-line';
  div.innerHTML = `
    <input type="text" placeholder="Description" value="${desc}" onchange="updateQuoteTotal()">
    <input type="number" placeholder="Qty" value="${qty}" min="1" style="width:60px;" onchange="updateQuoteTotal()" class="q-qty">
    <input type="number" placeholder="Price" value="${price}" style="width:100px;" onchange="updateQuoteTotal()" class="q-price">
    <button onclick="this.parentElement.remove(); updateQuoteTotal()" style="color:var(--rose);padding:4px;" title="Remove">✕</button>
  `;
  container.appendChild(div);
  updateQuoteTotal();
}

window.addQuoteLine = addQuoteLine;

function updateQuoteTotal() {
  const lines = document.querySelectorAll('.quote-line');
  let total = 0;
  lines.forEach(line => {
    const qty = parseFloat(line.querySelector('.q-qty').value) || 0;
    const price = parseFloat(line.querySelector('.q-price').value) || 0;
    total += qty * price;
  });

  const discountToggle = document.getElementById('discount-toggle');
  const discountPct = parseFloat(document.getElementById('discount-pct').value) || 0;
  
  if (discountToggle && discountToggle.checked) {
    total = total - (total * (discountPct / 100));
  }

  const display = document.getElementById('quote-total-display');
  if(display) display.textContent = `PKR ${total.toLocaleString('en-PK')}`;
}
window.updateQuoteTotal = updateQuoteTotal;

function sendQuote() {
  const btn = document.querySelector('.btn-panel-primary');
  const origText = btn.innerHTML;
  btn.innerHTML = 'Sending...';
  setTimeout(() => {
    btn.innerHTML = '✅ Quote Sent Successfully';
    btn.style.background = 'var(--emerald)';
    setTimeout(() => {
      closeQuotePanel();
      btn.innerHTML = origText;
      btn.style.background = '';
    }, 1500);
  }, 1000);
}
window.sendQuote = sendQuote;

/* ==========================================
   QUICK ACTIONS FAB
   ========================================== */
function initQuickActions() {
  // handled via inline onclick toggleFab
}

function toggleFab() {
  document.getElementById('fab-menu').classList.toggle('open');
  const btn = document.getElementById('fab-main-btn');
  if(document.getElementById('fab-menu').classList.contains('open')) {
    btn.style.transform = 'scale(1.1) rotate(45deg)';
  } else {
    btn.style.transform = 'none';
  }
}
window.toggleFab = toggleFab;

/* ==========================================
   DUMMY DATA GENERATORS
   ========================================== */
function populateDummyData() {
  
  // 1. Leads
  const leadsData = [
    { p: 'hot', name: 'Ayesha Khan', type: 'Wedding', city: 'Islamabad', guests: '450', bgt: 'PKR 2-3L', d: 'Oct 24' },
    { p: 'new', name: 'TechCorp Gala', type: 'Corporate', city: 'Lahore', guests: '200', bgt: 'PKR 5L+', d: 'Nov 12' },
    { p: 'hot', name: 'Fatima Mehndi', type: 'Mehndi', city: 'Islamabad', guests: '150', bgt: 'PKR 1.5L', d: 'Sep 28' },
    { p: 'warm', name: 'Bilal Walima', type: 'Wedding', city: 'Rawalpindi', guests: '600', bgt: 'PKR 3-4L', d: 'Dec 15' },
    { p: 'new', name: 'Sara Engagement', type: 'Wedding', city: 'Islamabad', guests: '80', bgt: 'PKR 1L', d: 'Aug 20' }
  ];

  const leadsList = document.getElementById('leads-list-full');
  const leadsPreview = document.getElementById('overview-leads-preview');
  
  if(leadsList && leadsPreview) {
    let html = '';
    leadsData.forEach(l => {
      let typeClass = l.type.toLowerCase();
      html += `
        <div class="lead-card ${l.p}">
          <div class="lead-avatar av-${l.p === 'hot' ? 'gold' : (l.p === 'new' ? 'blue' : 'emerald')}">${l.name.charAt(0)}</div>
          <div class="lead-info">
            <div class="lead-name">${l.name} <span class="lead-priority priority-${l.p}">${l.p}</span></div>
            <div class="lead-meta">
              <span class="lead-meta-chip type-${typeClass}">${l.type}</span>
              <span>📍 ${l.city}</span>
              <span>👥 ${l.guests} Guests</span>
              <span>💰 ${l.bgt}</span>
              <span>🗓 ${l.d}</span>
            </div>
          </div>
          <div class="lead-actions">
            <button class="btn-xs btn-outline-xs">Message</button>
            <button class="btn-xs btn-primary-xs" onclick="openQuotePanel()">Send Quote</button>
          </div>
        </div>
      `;
    });
    leadsList.innerHTML = html;
    // only show 3 in preview
    leadsPreview.innerHTML = html.split('</div>').slice(0, 12).join('</div>') + '</div>'; 
  }

  // 2. Active Quotes
  const quotesList = document.getElementById('quotes-list');
  if(quotesList) {
    quotesList.innerHTML = `
      <div style="padding:16px;border:1px solid var(--border);border-radius:var(--r-md);display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-family:var(--font-display);font-weight:700;font-size:0.9rem;">Hassan Wedding Package</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Sent 2 days ago to Zainab H.</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:800;color:var(--emerald);">PKR 2,45,000</div>
          <div style="display:inline-block;padding:2px 8px;background:var(--amber-light);color:#b45309;font-size:0.65rem;border-radius:999px;font-weight:700;margin-top:4px;">Pending Response</div>
        </div>
      </div>
      <div style="padding:16px;border:1px solid var(--border);border-radius:var(--r-md);display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-family:var(--font-display);font-weight:700;font-size:0.9rem;">Corporate Annual Dinner</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">Sent today to Ali K.</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:800;color:var(--emerald);">PKR 1,80,000</div>
          <div style="display:inline-block;padding:2px 8px;background:var(--blue-light);color:var(--blue);font-size:0.65rem;border-radius:999px;font-weight:700;margin-top:4px;">Under Review</div>
        </div>
      </div>
    `;
  }

  // 3. Pipeline Preview
  const pipePreview = document.getElementById('pipeline-preview');
  if(pipePreview) {
    pipePreview.innerHTML = `
      <div style="display:flex;justify-content:space-between;padding:10px;background:var(--canvas);border-radius:var(--r-md);">
        <span style="font-size:0.8rem;font-weight:600;">New Inquiries</span>
        <span style="font-size:0.8rem;font-weight:800;color:var(--blue);">2 Leads (PKR 4.2L)</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px;background:var(--canvas);border-radius:var(--r-md);">
        <span style="font-size:0.8rem;font-weight:600;">Negotiating</span>
        <span style="font-size:0.8rem;font-weight:800;color:var(--amber);">1 Lead (PKR 60K)</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px;background:var(--canvas);border-radius:var(--r-md);">
        <span style="font-size:0.8rem;font-weight:600;">Confirmed (Upcoming)</span>
        <span style="font-size:0.8rem;font-weight:800;color:var(--emerald);">2 Events (PKR 3.25L)</span>
      </div>
    `;
  }

  // 4. Upcoming Events
  const upcoming = document.getElementById('upcoming-events');
  if(upcoming) {
    upcoming.innerHTML = `
      <div style="display:flex;gap:16px;align-items:center;">
        <div style="width:48px;height:48px;background:var(--blue-light);border-radius:var(--r-md);display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--blue);">
          <span style="font-size:0.65rem;font-weight:700;text-transform:uppercase;">Jun</span>
          <span style="font-family:var(--font-display);font-size:1.1rem;font-weight:900;line-height:1;">08</span>
        </div>
        <div>
          <div style="font-family:var(--font-display);font-size:0.9rem;font-weight:700;">Fatima & Umar Wedding</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">📍 Serena Hotel, Islamabad · ⏰ 6:00 PM</div>
        </div>
      </div>
      <div style="display:flex;gap:16px;align-items:center;">
        <div style="width:48px;height:48px;background:var(--emerald-light);border-radius:var(--r-md);display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--emerald);">
          <span style="font-size:0.65rem;font-weight:700;text-transform:uppercase;">Jun</span>
          <span style="font-family:var(--font-display);font-size:1.1rem;font-weight:900;line-height:1;">15</span>
        </div>
        <div>
          <div style="font-family:var(--font-display);font-size:0.9rem;font-weight:700;">Tech Conference Shoot</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">📍 Jinnah Convention Center · ⏰ 9:00 AM</div>
        </div>
      </div>
    `;
  }

  // 5. Packages
  const pkgs = document.getElementById('packages-grid');
  if(pkgs) {
    pkgs.innerHTML = `
      <div class="pkg-card">
        <div class="pkg-card-top">
          <span class="pkg-type-badge" style="background:#fdf4ff;color:#9333ea;">Wedding</span>
          <button style="color:var(--text-muted);">⋮</button>
        </div>
        <div class="pkg-name">Premium Gold Photography</div>
        <div class="pkg-price">PKR 1,50,000</div>
        <div class="pkg-popularity-bar"><div class="pkg-popularity-fill" style="width:0;background:linear-gradient(90deg,var(--emerald),var(--emerald-mid));" data-width="85%"></div></div>
        <div class="pkg-stats"><span>Popularity: High</span><span>Conv: 42%</span></div>
      </div>
      <div class="pkg-card">
        <div class="pkg-card-top">
          <span class="pkg-type-badge" style="background:#fff7ed;color:#c2410c;">Mehndi</span>
          <button style="color:var(--text-muted);">⋮</button>
        </div>
        <div class="pkg-name">Vibrant Mehndi Shoot</div>
        <div class="pkg-price">PKR 85,000</div>
        <div class="pkg-popularity-bar"><div class="pkg-popularity-fill" style="width:0;background:linear-gradient(90deg,var(--blue),#60a5fa);" data-width="60%"></div></div>
        <div class="pkg-stats"><span>Popularity: Medium</span><span>Conv: 38%</span></div>
      </div>
      <div class="pkg-card">
        <div class="pkg-card-top">
          <span class="pkg-type-badge" style="background:var(--blue-light);color:var(--blue);">Corporate</span>
          <button style="color:var(--text-muted);">⋮</button>
        </div>
        <div class="pkg-name">Corporate Event Pack</div>
        <div class="pkg-price">PKR 1,20,000</div>
        <div class="pkg-popularity-bar"><div class="pkg-popularity-fill" style="width:0;background:linear-gradient(90deg,var(--gold),#f5d060);" data-width="40%"></div></div>
        <div class="pkg-stats"><span>Popularity: Growing</span><span>Conv: 25%</span></div>
      </div>
    `;
    setTimeout(() => {
      document.querySelectorAll('.pkg-popularity-fill').forEach(el => {
        el.style.width = el.getAttribute('data-width');
      });
    }, 500);
  }

  // 6. Portfolio
  const port = document.getElementById('portfolio-grid');
  if(port) {
    port.innerHTML = `
      <div class="portfolio-item">
        <div class="portfolio-placeholder" style="background:#e2e8f0;color:#94a3b8;">📸</div>
        <div class="portfolio-overlay">
          <div style="font-family:var(--font-display);font-weight:700;color:#fff;margin-bottom:8px;">Royal Wedding Collection</div>
          <div class="portfolio-stats">
            <span class="pstat">👁 1.2k</span>
            <span class="pstat">❤️ 84</span>
          </div>
        </div>
      </div>
      <div class="portfolio-item">
        <div class="portfolio-placeholder" style="background:#cbd5e1;color:#64748b;">📸</div>
        <div class="portfolio-overlay">
          <div style="font-family:var(--font-display);font-weight:700;color:#fff;margin-bottom:8px;">Vibrant Mehndi Night</div>
          <div class="portfolio-stats">
            <span class="pstat">👁 850</span>
            <span class="pstat">❤️ 56</span>
          </div>
        </div>
      </div>
      <div class="portfolio-item">
        <div class="portfolio-placeholder" style="background:#94a3b8;color:#475569;">🎥</div>
        <div class="portfolio-overlay">
          <div style="font-family:var(--font-display);font-weight:700;color:#fff;margin-bottom:8px;">Cinematic Highlight Reel</div>
          <div class="portfolio-stats">
            <span class="pstat">👁 2.4k</span>
            <span class="pstat">❤️ 150</span>
          </div>
        </div>
      </div>
    `;
  }

  // 7. Reviews
  const reviews = document.getElementById('reviews-list');
  if(reviews) {
    reviews.innerHTML = `
      <div class="review-card">
        <div class="review-header">
          <div class="review-avatar" style="background:var(--emerald);">SK</div>
          <div>
            <div class="review-name">Sarah Khalid</div>
            <div class="review-event">Wedding Event · Dec 2025</div>
          </div>
          <div class="review-stars">★★★★★</div>
        </div>
        <div class="review-text">"Ahmed and his team were absolutely phenomenal! They captured every special moment of our wedding beautifully. The album quality is premium, and they delivered everything ahead of schedule. Highly recommended!"</div>
      </div>
      <div class="review-card">
        <div class="review-header">
          <div class="review-avatar" style="background:var(--blue);">ZR</div>
          <div>
            <div class="review-name">Zain Raza</div>
            <div class="review-event">Corporate Annual Gala · Nov 2025</div>
          </div>
          <div class="review-stars">★★★★★</div>
        </div>
        <div class="review-text">"Very professional service. They arrived on time, brought top-tier equipment, and the cinematic video they produced for our company was exceptional. Will hire again for our next event."</div>
      </div>
    `;
  }

  // 8. Messages
  const msgThreads = document.getElementById('msg-threads');
  if(msgThreads) {
    msgThreads.innerHTML = `
      <div class="msg-thread active">
        <div class="msg-thread-avatar" style="background:var(--emerald);">AB</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;">
            <div class="msg-thread-name">Ayesha & Bilal</div>
            <div class="msg-thread-time">10:42 AM</div>
          </div>
          <div style="display:flex;align-items:center;">
            <div class="msg-thread-preview">Yes, the quote looks perfect. How do we proceed with the advance payment?</div>
            <div class="msg-unread-dot"></div>
          </div>
        </div>
      </div>
      <div class="msg-thread">
        <div class="msg-thread-avatar" style="background:var(--gold);">HK</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;">
            <div class="msg-thread-name">Hassan Khan</div>
            <div class="msg-thread-time">Yesterday</div>
          </div>
          <div style="display:flex;align-items:center;">
            <div class="msg-thread-preview">Thank you, we will get back to you soon.</div>
          </div>
        </div>
      </div>
      <div class="msg-thread">
        <div class="msg-thread-avatar" style="background:var(--rose);">TG</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;">
            <div class="msg-thread-name">TechCorp Gala</div>
            <div class="msg-thread-time">Monday</div>
          </div>
          <div style="display:flex;align-items:center;">
            <div class="msg-thread-preview">Can you send the revised quotation with drone coverage?</div>
            <div class="msg-unread-dot"></div>
          </div>
        </div>
      </div>
    `;
  }

  const chat = document.getElementById('chat-messages');
  if(chat) {
    chat.innerHTML = `
      <div style="text-align:center;font-size:0.7rem;color:var(--text-faint);margin:10px 0;">Today</div>
      <div class="msg-bubble-row received">
        <div class="msg-bubble received">Hi Ahmed, we reviewed your photography portfolio on NEXUS and absolutely loved it! Are you available for Dec 28th in Islamabad?</div>
      </div>
      <div class="msg-bubble-row sent">
        <div class="msg-bubble sent">Hello Ayesha! Thank you so much. Yes, I am available on Dec 28th. Could you share a bit more about the guest count and venue?</div>
      </div>
      <div class="msg-bubble-row received">
        <div class="msg-bubble received">It will be at Serena Hotel, around 500 guests. We want both photography and videography.</div>
      </div>
      <div class="msg-bubble-row received">
        <div class="msg-bubble received">Yes, the quote looks perfect. How do we proceed with the advance payment?</div>
      </div>
    `;
    chat.scrollTop = chat.scrollHeight;
  }

  // 9. Transactions
  const tx = document.getElementById('transactions-list');
  if(tx) {
    tx.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
        <thead>
          <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--text-muted);font-family:var(--font-display);">
            <th style="padding:12px 8px;font-weight:700;">Date</th>
            <th style="padding:12px 8px;font-weight:700;">Client / Event</th>
            <th style="padding:12px 8px;font-weight:700;">Amount</th>
            <th style="padding:12px 8px;font-weight:700;">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:12px 8px;">02 Jun 2026</td>
            <td style="padding:12px 8px;"><strong>Ayesha Khan</strong><br><span style="font-size:0.75rem;color:var(--text-muted);">Advance Payment</span></td>
            <td style="padding:12px 8px;font-weight:700;font-family:var(--font-display);">PKR 75,000</td>
            <td style="padding:12px 8px;"><span style="padding:3px 8px;background:var(--emerald-light);color:var(--emerald);border-radius:999px;font-size:0.7rem;font-weight:700;">Completed</span></td>
          </tr>
          <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:12px 8px;">28 May 2026</td>
            <td style="padding:12px 8px;"><strong>TechCorp</strong><br><span style="font-size:0.75rem;color:var(--text-muted);">Final Settlement</span></td>
            <td style="padding:12px 8px;font-weight:700;font-family:var(--font-display);">PKR 50,000</td>
            <td style="padding:12px 8px;"><span style="padding:3px 8px;background:var(--emerald-light);color:var(--emerald);border-radius:999px;font-size:0.7rem;font-weight:700;">Completed</span></td>
          </tr>
          <tr>
            <td style="padding:12px 8px;">25 May 2026</td>
            <td style="padding:12px 8px;"><strong>Bilal Walima</strong><br><span style="font-size:0.75rem;color:var(--text-muted);">Advance Payment</span></td>
            <td style="padding:12px 8px;font-weight:700;font-family:var(--font-display);">PKR 85,000</td>
            <td style="padding:12px 8px;"><span style="padding:3px 8px;background:var(--gold-light);color:#a07d1c;border-radius:999px;font-size:0.7rem;font-weight:700;">Processing</span></td>
          </tr>
        </tbody>
      </table>
    `;
  }
}

// Chat handlers
function sendQuickReply(btn) {
  const input = document.getElementById('msg-text-input');
  input.value = btn.innerText;
  sendMessage();
}
window.sendQuickReply = sendQuickReply;

function sendMessage() {
  const input = document.getElementById('msg-text-input');
  const chat = document.getElementById('chat-messages');
  const text = input.value.trim();
  
  if(text) {
    chat.insertAdjacentHTML('beforeend', `
      <div class="msg-bubble-row sent" style="opacity:0;transform:translateY(10px);transition:all 0.3s ease;">
        <div class="msg-bubble sent">${text}</div>
      </div>
    `);
    input.value = '';
    
    // Animate in
    setTimeout(() => {
      const newMsg = chat.lastElementChild;
      newMsg.style.opacity = '1';
      newMsg.style.transform = 'translateY(0)';
      chat.scrollTop = chat.scrollHeight;
    }, 10);
  }
}
window.sendMessage = sendMessage;
