/**
 * Jeyasimhaa R Portfolio - Main JavaScript Application
 * 
 * Features:
 * - Theme Switcher (Dark/Light)
 * - Canvas Constellation Particle Background
 * - Typing Text Animation
 * - Navigation Scroll Highlighting & Mobile Drawer
 * - Project Filter System
 * - Interactive Modal Simulations (KNN, Linear Regression, CV, Decision Tree)
 * - Portfolio Terminal Simulator
 * - Validation-ready Form Submissions
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();
  initConstellationBg();
  initTypingText();
  initScrollEffects();
  initProjectFilters();
  initMiniCanvasSimulations();
  initTerminal();
});

/* ==========================================================================
   Theme Management
   ========================================================================== */

let currentTheme = 'dark';
let onThemeChangeCallbacks = [];

function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  
  setTheme(savedTheme);
  
  themeToggle.addEventListener('click', () => {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  });
}

function setTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  
  // Trigger any callbacks listening for theme changes
  onThemeChangeCallbacks.forEach(cb => cb(theme));
}

/* ==========================================================================
   Mobile Menu Navigation
   ========================================================================== */

function initMobileNav() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.classList.toggle('open');
    navMenu.classList.toggle('open', isOpen);
  });
  
  // Close menu when clicking links
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });
}

/* ==========================================================================
   Canvas Constellation Particle Background
   ========================================================================== */

function initConstellationBg() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  
  let animationFrameId;
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  
  const particles = [];
  const particleCount = Math.min(60, Math.floor((width * height) / 20000));
  const connectionDistance = 120;
  const mouse = { x: null, y: null, radius: 150 };
  
  // Particle Color based on theme
  let particleColor = currentTheme === 'dark' ? 'rgba(0, 242, 254, 0.45)' : 'rgba(63, 81, 181, 0.25)';
  let lineColor = currentTheme === 'dark' ? 'rgba(108, 92, 231, 0.08)' : 'rgba(63, 81, 181, 0.06)';
  
  onThemeChangeCallbacks.push((theme) => {
    particleColor = theme === 'dark' ? 'rgba(0, 242, 254, 0.45)' : 'rgba(63, 81, 181, 0.25)';
    lineColor = theme === 'dark' ? 'rgba(108, 92, 231, 0.08)' : 'rgba(63, 81, 181, 0.06)';
  });
  
  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 1;
    }
    
    update() {
      this.x += this.vx;
      this.y += this.vy;
      
      // Boundary collision
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
      
      // Mouse interaction (gentle attraction)
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);
        
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x += (dx / dist) * force * 0.4;
          this.y += (dy / dist) * force * 0.4;
        }
      }
    }
    
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = particleColor;
      ctx.fill();
    }
  }
  
  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  }
  
  function animate() {
    ctx.clearRect(0, 0, width, height);
    
    // Update and draw particles
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    
    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        
        if (dist < connectionDistance) {
          const alpha = (connectionDistance - dist) / connectionDistance;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = lineColor.replace(/[^,]+(?=\))/, alpha * (currentTheme === 'dark' ? 0.15 : 0.1));
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    
    animationFrameId = requestAnimationFrame(animate);
  }
  
  // Listeners
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initParticles();
  });
  
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });
  
  initParticles();
  animate();
}

/* ==========================================================================
   Typing Animation (Hero Tagline)
   ========================================================================== */

function initTypingText() {
  const element = document.getElementById('typingText');
  const words = [
    'Predictive Intelligence', 
    'Machine Learning Models', 
    'Deep Learning Systems', 
    'Computer Vision Tech'
  ];
  
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;
  
  function type() {
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
      charIndex--;
      typingSpeed = 50;
    } else {
      charIndex++;
      typingSpeed = 120;
    }
    
    element.textContent = currentWord.substring(0, charIndex);
    
    if (!isDeleting && charIndex === currentWord.length) {
      // Pause at full word
      typingSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typingSpeed = 500; // Pause before typing next word
    }
    
    setTimeout(type, typingSpeed);
  }
  
  setTimeout(type, 1000);
}

/* ==========================================================================
   Scroll Effects (Navbar shrinking, Link Highlighting)
   ========================================================================== */

function initScrollEffects() {
  const header = document.getElementById('mainHeader');
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');
  const printCvBtn = document.getElementById('printCvBtn');
  
  // Sticky Navbar shrink
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    
    // Highlight links active state based on viewport position
    let currentId = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      
      if (window.scrollY >= top && window.scrollY < top + height) {
        currentId = id;
      }
    });
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  });

  // CV Export Trigger
  printCvBtn.addEventListener('click', () => {
    window.print();
  });
}

/* ==========================================================================
   Project Filters
   ========================================================================== */

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active filter button style
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filterValue = btn.getAttribute('data-filter');
      
      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        
        if (filterValue === 'all' || cardCategory === filterValue) {
          card.style.display = 'flex';
          // trigger dynamic fade-in
          card.style.opacity = '0';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transition = 'opacity 0.4s ease';
          }, 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   Mini Canvas Simulations (Dashboard Cards Previews)
   ========================================================================== */

function initMiniCanvasSimulations() {
  // Vehicle counter increment
  const vehicleCounter = document.getElementById('simVehicleCount');
  if (vehicleCounter) {
    let count = 18;
    setInterval(() => {
      count += Math.floor(Math.random() * 2) + 1;
      vehicleCounter.textContent = count;
    }, 4500);
  }

  // KNN static mini boundary preview
  const knnCanvas = document.getElementById('knnMiniCanvas');
  if (knnCanvas) {
    const ctx = knnCanvas.getContext('2d');
    ctx.fillStyle = '#0f1015';
    ctx.fillRect(0, 0, knnCanvas.width, knnCanvas.height);
    
    // Draw boundary line
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.bezierCurveTo(100, 80, 200, 130, 300, 50);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Draw mock scatter points
    const points = [
      {x: 40, y: 40, col: '#00f2fe'},
      {x: 80, y: 30, col: '#00f2fe'},
      {x: 120, y: 60, col: '#00f2fe'},
      {x: 50, y: 90, col: '#00f2fe'},
      {x: 200, y: 30, col: '#00f2fe'},
      
      {x: 100, y: 150, col: '#6c5ce7'},
      {x: 180, y: 120, col: '#6c5ce7'},
      {x: 220, y: 140, col: '#6c5ce7'},
      {x: 260, y: 100, col: '#6c5ce7'},
      {x: 250, y: 70, col: '#6c5ce7'}
    ];
    
    points.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = p.col;
      ctx.fill();
    });
  }

  // Regression static mini line fit preview
  const regCanvas = document.getElementById('regressionMiniCanvas');
  if (regCanvas) {
    const ctx = regCanvas.getContext('2d');
    ctx.fillStyle = '#0f1015';
    ctx.fillRect(0, 0, regCanvas.width, regCanvas.height);
    
    // Draw axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(30, 20); ctx.lineTo(30, 150); ctx.lineTo(280, 150);
    ctx.stroke();
    
    // Scatter points
    const points = [
      {x: 50, y: 130}, {x: 80, y: 120}, {x: 110, y: 105},
      {x: 140, y: 100}, {x: 170, y: 75}, {x: 200, y: 65},
      {x: 230, y: 55}, {x: 260, y: 40}
    ];
    ctx.fillStyle = '#6c5ce7';
    points.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Regression Line fit
    ctx.strokeStyle = '#00f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 140);
    ctx.lineTo(280, 30);
    ctx.stroke();
  }
}

/* ==========================================================================
   Full Modal Interactive Simulations
   ========================================================================== */

let activeSimInterval = null;
let activeSimCanvas = null;

function openDemoModal(simType) {
  const modalBackdrop = document.getElementById('demoModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  
  modalBackdrop.classList.add('open');
  
  // Clear any existing simulator intervals
  if (activeSimInterval) clearInterval(activeSimInterval);
  modalBody.innerHTML = '';
  
  if (simType === 'vehicle-detection') {
    modalTitle.textContent = "Vehicle Detection & Counting Simulator";
    modalBody.innerHTML = `
      <div class="demo-instructions">
        <strong>Computer Vision Tracker:</strong> This simulation mimics Jeyasimhaa's Real-Time Deep Learning counts on live video feeds. It runs frame-by-frame object classifications using a bounding box coordinate engine.
      </div>
      <div class="demo-canvas-wrapper">
        <canvas id="modalSimCanvas" width="500" height="280"></canvas>
      </div>
      <div class="demo-controls-row">
        <div class="demo-stat-pill">System Status: <strong style="color: #00b894">ACTIVE (YOLOv8)</strong></div>
        <div class="demo-stat-pill">Total Tracked: <strong id="modalTrackedCount">0</strong></div>
      </div>
    `;
    startVehicleDetectionSim();
  } 
  
  else if (simType === 'knn') {
    modalTitle.textContent = "Interactive KNN Classifier Boundary Plotter";
    modalBody.innerHTML = `
      <div class="demo-instructions">
        <strong>Interactive Model:</strong> Click anywhere inside the coordinate grid to project a new observation point. The engine locates the K-Nearest Neighbors (K=5) by Euclidean distance, draws connection indicators, and assigns Class.
      </div>
      <div class="demo-canvas-wrapper">
        <canvas id="modalSimCanvas" width="500" height="280" style="cursor: crosshair"></canvas>
      </div>
      <div class="demo-controls-row">
        <div class="demo-stat-pill">K-Value: <strong>K = 5</strong></div>
        <div class="demo-stat-pill" id="knnResultText">Result: Click to classify</div>
      </div>
    `;
    startKnnSim();
  } 
  
  else if (simType === 'decision-tree') {
    modalTitle.textContent = "Decision Tree Interactive Classification Flow";
    modalBody.innerHTML = `
      <div class="demo-instructions">
        <strong>Logic Trace:</strong> Walk through the classifier node branches to identify if weather parameters are suitable to play outdoor sports. Click options to watch the model traverse node branches.
      </div>
      
      <div class="card glass-card" style="padding: 20px; background: rgba(0,0,0,0.2); border: 1px solid var(--card-border);">
        <h4 style="margin-bottom: 15px; color: var(--accent-cyan)">Dynamic Sample Predictor</h4>
        <div style="display: flex; gap: 15px; margin-bottom: 20px; flex-wrap: wrap;">
          <div>
            <label style="font-size: 0.8rem; display:block; margin-bottom: 5px; color:var(--text-muted)">Outlook</label>
            <select id="dtOutlook" style="padding: 6px 12px; background: var(--bg-primary); color: var(--text-main); border: 1px solid var(--card-border); border-radius: 4px;">
              <option value="Sunny">Sunny</option>
              <option value="Overcast">Overcast</option>
              <option value="Rain">Rain</option>
            </select>
          </div>
          <div>
            <label style="font-size: 0.8rem; display:block; margin-bottom: 5px; color:var(--text-muted)">Humidity</label>
            <select id="dtHumidity" style="padding: 6px 12px; background: var(--bg-primary); color: var(--text-main); border: 1px solid var(--card-border); border-radius: 4px;">
              <option value="High">High</option>
              <option value="Normal">Normal</option>
            </select>
          </div>
          <div>
            <label style="font-size: 0.8rem; display:block; margin-bottom: 5px; color:var(--text-muted)">Wind</label>
            <select id="dtWind" style="padding: 6px 12px; background: var(--bg-primary); color: var(--text-main); border: 1px solid var(--card-border); border-radius: 4px;">
              <option value="Strong">Strong</option>
              <option value="Weak">Weak</option>
            </select>
          </div>
        </div>
        
        <div style="text-align: center; padding: 20px 0;">
          <div id="treeTraceOutput" style="font-family: var(--font-mono); font-size: 1rem; color: var(--accent-cyan); min-height: 50px; background: #07080b; padding: 15px; border-radius: 6px; border-left: 3px solid var(--accent-indigo)">
            Select values to evaluate node branches...
          </div>
        </div>
      </div>
    `;
    startDecisionTreeSim();
  } 
  
  else if (simType === 'linear-regression') {
    modalTitle.textContent = "Least-Squares Linear Regression Fit";
    modalBody.innerHTML = `
      <div class="demo-instructions">
        <strong>Interactive Scatter Engine:</strong> CLICK multiple times inside the grid to plot target variables. The solver executes real-time matrix operations to calculate parameters (Slope <em>m</em>, Intercept <em>c</em>) and draws the optimal line.
      </div>
      <div class="demo-canvas-wrapper">
        <canvas id="modalSimCanvas" width="500" height="280" style="cursor: crosshair"></canvas>
      </div>
      <div class="demo-controls-row" style="flex-wrap: wrap; gap: 8px;">
        <div class="demo-stat-pill">Equation: <span id="regEquationText">Plot points to fit</span></div>
        <button class="btn btn-secondary" style="padding: 6px 16px; font-size: 0.8rem" onclick="clearRegressionPoints()">Clear Points</button>
      </div>
    `;
    startLinearRegressionSim();
  }
}

function closeDemoModal() {
  const modalBackdrop = document.getElementById('demoModal');
  modalBackdrop.classList.remove('open');
  if (activeSimInterval) {
    clearInterval(activeSimInterval);
    activeSimInterval = null;
  }
}

// 1. Vehicle Detection Sim Logic
function startVehicleDetectionSim() {
  const canvas = document.getElementById('modalSimCanvas');
  const ctx = canvas.getContext('2d');
  const counterElement = document.getElementById('modalTrackedCount');
  
  let vehiclesCount = 0;
  const colors = {
    car: '#00f2fe',
    bus: '#6c5ce7',
    bike: '#f1c40f',
    auto: '#00b894'
  };
  
  // Simulated vehicles moving down a road
  const activeVehicles = [
    { y: 40, x: 120, type: 'car', sizeX: 45, sizeY: 25, speed: 1.5, conf: 0.96 },
    { y: 150, x: 280, type: 'bus', sizeX: 60, sizeY: 35, speed: 1.0, conf: 0.92 },
    { y: 220, x: 180, type: 'bike', sizeX: 20, sizeY: 15, speed: 2.1, conf: 0.89 }
  ];
  
  activeSimInterval = setInterval(() => {
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Highway Lanemarkers
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    // Lane lines
    for (let x = 120; x < canvas.width; x += 120) {
      if (x < canvas.width) {
        ctx.setLineDash([15, 15]);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
    }
    ctx.stroke();
    ctx.setLineDash([]); // Reset
    
    // Render and update simulated detection coordinates
    activeVehicles.forEach(veh => {
      veh.y += veh.speed;
      
      // If leaves screen, recycle
      if (veh.y > canvas.height + 40) {
        veh.y = -40;
        veh.x = Math.floor(Math.random() * (canvas.width - 80)) + 40;
        veh.speed = Math.random() * 1.5 + 0.8;
        veh.conf = (Math.random() * 0.15 + 0.82).toFixed(2);
        
        const types = ['car', 'bus', 'bike', 'auto'];
        veh.type = types[Math.floor(Math.random() * types.length)];
        if (veh.type === 'car') { veh.sizeX = 45; veh.sizeY = 25; }
        else if (veh.type === 'bus') { veh.sizeX = 65; veh.sizeY = 35; }
        else if (veh.type === 'bike') { veh.sizeX = 20; veh.sizeY = 15; }
        else { veh.sizeX = 35; veh.sizeY = 25; }
        
        vehiclesCount++;
        counterElement.textContent = vehiclesCount;
      }
      
      // Draw Bounding box
      const color = colors[veh.type];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(veh.x, veh.y, veh.sizeX, veh.sizeY);
      
      // Label tag background
      ctx.fillStyle = color;
      ctx.fillRect(veh.x, veh.y - 16, veh.sizeX, 16);
      
      // Label text
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 9px Courier New';
      ctx.fillText(`${veh.type}: ${Math.floor(veh.conf * 100)}%`, veh.x + 3, veh.y - 5);
      
      // Central tracking dot
      ctx.beginPath();
      ctx.arc(veh.x + veh.sizeX/2, veh.y + veh.sizeY/2, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#d63031';
      ctx.fill();
    });
    
  }, 1000 / 30); // 30 FPS
}

// 2. KNN Simulation Logic
function startKnnSim() {
  const canvas = document.getElementById('modalSimCanvas');
  const ctx = canvas.getContext('2d');
  const resultText = document.getElementById('knnResultText');
  
  // Set up 2 classes of random points
  const points = [];
  
  // Class A (Cyan)
  for (let i = 0; i < 15; i++) {
    points.push({
      x: Math.random() * 220 + 30,
      y: Math.random() * 200 + 40,
      label: 'Class A',
      color: '#00f2fe'
    });
  }
  
  // Class B (Indigo)
  for (let i = 0; i < 15; i++) {
    points.push({
      x: Math.random() * 220 + 250,
      y: Math.random() * 200 + 40,
      label: 'Class B',
      color: '#6c5ce7'
    });
  }
  
  function drawKNNState(testPoint = null) {
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw separating visual boundary line (smooth S curve)
    ctx.beginPath();
    ctx.moveTo(250, 0);
    ctx.bezierCurveTo(220, 100, 280, 180, 250, canvas.height);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Draw background scatter points
    points.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 4;
      ctx.fill();
      ctx.shadowBlur = 0; // Reset
    });
    
    if (testPoint) {
      // Calculate distances to all points
      points.forEach(p => {
        p.distance = Math.hypot(p.x - testPoint.x, p.y - testPoint.y);
      });
      
      // Sort and take K=5 nearest
      const sorted = [...points].sort((a, b) => a.distance - b.distance);
      const nearest = sorted.slice(0, 5);
      const maxDistance = nearest[4].distance;
      
      // Draw Neighborhood Search Circle
      ctx.beginPath();
      ctx.arc(testPoint.x, testPoint.y, maxDistance, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.setLineDash([5, 3]);
      ctx.stroke();
      ctx.fill();
      ctx.setLineDash([]);
      
      // Draw connecting lines to nearest neighbors
      nearest.forEach(n => {
        ctx.beginPath();
        ctx.moveTo(testPoint.x, testPoint.y);
        ctx.lineTo(n.x, n.y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Highlight neighbors
        ctx.beginPath();
        ctx.arc(n.x, n.y, 9, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      
      // Majority voting
      const countA = nearest.filter(n => n.label === 'Class A').length;
      const countB = nearest.filter(n => n.label === 'Class B').length;
      const winner = countA > countB ? 'Class A' : 'Class B';
      const winnerColor = winner === 'Class A' ? '#00f2fe' : '#6c5ce7';
      
      // Draw test point
      ctx.beginPath();
      ctx.arc(testPoint.x, testPoint.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = winnerColor;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      
      // Output log
      resultText.innerHTML = `Result: Classified as <strong style="color: ${winnerColor}">${winner}</strong> (${winner === 'Class A' ? countA : countB}/5 votes)`;
    }
  }
  
  // Click handler
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    // Adjust mouse coordinates for canvas aspect ratio stretching
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    drawKNNState({x, y});
  });
  
  // Initial draw without query point
  drawKNNState();
}

// 3. Decision Tree Logic
function startDecisionTreeSim() {
  const selectOutlook = document.getElementById('dtOutlook');
  const selectHumidity = document.getElementById('dtHumidity');
  const selectWind = document.getElementById('dtWind');
  const traceOutput = document.getElementById('treeTraceOutput');
  
  function evaluateTree() {
    const outlook = selectOutlook.value;
    const humidity = selectHumidity.value;
    const wind = selectWind.value;
    
    let path = `<strong>Root Node [Outlook]</strong>: Checked '${outlook}'<br>`;
    let result = '';
    let resultColor = '';
    
    if (outlook === 'Sunny') {
      path += `└───> Branch <strong>Sunny</strong> -> Checked Humidity: '${humidity}'<br>`;
      if (humidity === 'High') {
        path += `      └───> LeafNode: <strong>No Play</strong> (Humidity High)`;
        result = 'No Play';
        resultColor = '#d63031';
      } else {
        path += `      └───> LeafNode: <strong>Play Tennis</strong> (Humidity Normal)`;
        result = 'Play Tennis';
        resultColor = '#00b894';
      }
    } else if (outlook === 'Overcast') {
      path += `└───> LeafNode: <strong>Play Tennis</strong> (Always suitable if overcast)`;
      result = 'Play Tennis';
      resultColor = '#00b894';
    } else { // Rain
      path += `└───> Branch <strong>Rain</strong> -> Checked Wind: '${wind}'<br>`;
      if (wind === 'Strong') {
        path += `      └───> LeafNode: <strong>No Play</strong> (Wind is too strong)`;
        result = 'No Play';
        resultColor = '#d63031';
      } else {
        path += `      └───> LeafNode: <strong>Play Tennis</strong> (Light rain, weak wind)`;
        result = 'Play Tennis';
        resultColor = '#00b894';
      }
    }
    
    traceOutput.innerHTML = `
      <div style="text-align: left; margin-bottom: 10px; line-height: 1.6;">${path}</div>
      <div style="font-size: 1.1rem; font-weight: bold; margin-top: 15px;">
        Model Decision: <span style="color: ${resultColor}">${result}</span>
      </div>
    `;
  }
  
  // Set change handlers
  selectOutlook.addEventListener('change', evaluateTree);
  selectHumidity.addEventListener('change', evaluateTree);
  selectWind.addEventListener('change', evaluateTree);
  
  // Initial evaluation
  evaluateTree();
}

// 4. Linear Regression Sim Logic
let regressionPoints = [];
function clearRegressionPoints() {
  regressionPoints = [];
  const canvas = document.getElementById('modalSimCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Draw empty grid axis lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 20); ctx.lineTo(40, canvas.height - 40); ctx.lineTo(canvas.width - 40, canvas.height - 40);
    ctx.stroke();
  }
  const eqText = document.getElementById('regEquationText');
  if (eqText) eqText.textContent = "Plot points to fit";
}

function startLinearRegressionSim() {
  const canvas = document.getElementById('modalSimCanvas');
  const ctx = canvas.getContext('2d');
  const eqText = document.getElementById('regEquationText');
  
  regressionPoints = [
    { x: 100, y: 200 },
    { x: 180, y: 170 },
    { x: 260, y: 130 },
    { x: 380, y: 80 }
  ];
  
  function drawRegressionState() {
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Axis lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 20); 
    ctx.lineTo(40, canvas.height - 40); 
    ctx.lineTo(canvas.width - 40, canvas.height - 40);
    ctx.stroke();
    
    // Draw plotted scatter circles
    regressionPoints.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#6c5ce7';
      ctx.shadowColor = '#6c5ce7';
      ctx.shadowBlur = 5;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    
    if (regressionPoints.length > 1) {
      // Calculate Means (Average values)
      let sumX = 0, sumY = 0;
      regressionPoints.forEach(p => { sumX += p.x; sumY += p.y; });
      const meanX = sumX / regressionPoints.length;
      const meanY = sumY / regressionPoints.length;
      
      // Calculate Slope (m) and Intercept (c) using Ordinary Least Squares formula
      // m = Sum((x - meanX) * (y - meanY)) / Sum((x - meanX)^2)
      let num = 0;
      let den = 0;
      regressionPoints.forEach(p => {
        num += (p.x - meanX) * (p.y - meanY);
        den += (p.x - meanX) ** 2;
      });
      
      const m = den === 0 ? 0 : num / den;
      const c = meanY - m * meanX;
      
      // Draw Fitted Line
      ctx.strokeStyle = '#00f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      
      const startX = 40;
      const startY = m * startX + c;
      const endX = canvas.width - 40;
      const endY = m * endX + c;
      
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      
      // Calculate equation in standard y = mx + c notation.
      // (Adjust Y coordinates for canvas coordinates - Y increases downwards)
      const mathM = -m;
      const mathC = (canvas.height - 40) - c;
      eqText.innerHTML = `Line Fit: <strong>y = ${mathM.toFixed(2)}x + ${mathC.toFixed(0)}</strong>`;
    } else {
      eqText.textContent = "Plot at least 2 points to fit a line";
    }
  }
  
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    
    // Bounds check
    if (x > 40 && x < canvas.width - 40 && y > 20 && y < canvas.height - 40) {
      regressionPoints.push({ x, y });
      drawRegressionState();
    }
  });
  
  drawRegressionState();
}

/* ==========================================================================
   AI Terminal Simulator
   ========================================================================== */

const terminalDatabase = {
  objective: `
[CAREER OBJECTIVE]
Enthusiastic Artificial Intelligence and Data Science graduate with a solid foundation in machine 
learning, data analysis, and programming. Proficient in Python, C and Java, with hands-on 
experience in building predictive models, analyzing datasets, and solving real-world problems. 
Eager to apply technical skills, learn continuously, and contribute effectively to innovative, 
data-driven teams.`,
  
  skills: `
[SKILLS SUMMARY]
--------------------------------------------------------------
Programming Languages   :: Python, Java, C
Core Competencies       :: Machine Learning, Artificial Intelligence, Deep Learning
Soft Skills             :: Problem-Solving & Analytical Thinking,
                           Organization & Time Management,
                           Team Collaboration,
                           Continuous Learning Mindset`,
  
  education: `
[EDUCATIONAL QUALIFICATIONS]
--------------------------------------------------------------
1. B.Sc Computer Science with Cyber Security (2024 - 2027)
   Rathinam Global University | CGPA - 8.27
   
2. Higher Secondary Certificate (HSC) (2023 - 2025)
   T.M.H.N.U.V MHSS, Theni | PIN - 625 531`,
  
  projects: `
[FEATURED DATA SCIENCE PROJECTS]
--------------------------------------------------------------
* Deep Learning Project: Vehicle Detection and Counting System
  - Built real-time counting model for cars/buses/bikes in surveillance.
  
* KNN Classification: Proximity classifier modeling
  - Implemented custom distance matrix algorithms and hyperparameter optimization.
  
* Decision Tree Classifier: Optimized classifier logic
  - Integrated pruning algorithms to resolve overfitting in sparse tables.
  
* Linear Regression Model: Outcome prediction model
  - Featured correlation matrices, preprocessing scaling, and residual fits.`,
  
  contact: `
[CONTACT CHANNELS]
--------------------------------------------------------------
Email      :: rjey0711@gmail.com
Phone      :: +91 9940928677
GitHub     :: github.com/Jeyasimhaa
LinkedIn   :: linkedin.com/in/jeyasimhaa-r-337509326/
Address    :: Theni, Tamil Nadu, India - 625 531`,

  languages: `
[LANGUAGES]
--------------------------------------------------------------
Tamil      :: Read | Write | Speak
English    :: Read | Write | Speak`
};

function initTerminal() {
  const terminalInput = document.getElementById('terminalInput');
  const terminalBody = document.getElementById('terminalBody');
  
  if (!terminalInput) return;
  
  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const command = terminalInput.value.trim().toLowerCase();
      processCommand(command);
      terminalInput.value = '';
    }
  });
}

function executeTerminalCommand(cmd) {
  processCommand(cmd);
}

function processCommand(cmd) {
  const terminalBody = document.getElementById('terminalBody');
  if (!terminalBody) return;
  
  // Append user command
  const userLine = document.createElement('div');
  userLine.className = 'terminal-line';
  userLine.innerHTML = `<span class="terminal-prompt">jeyasimhaa-agent:~$</span> <span class="terminal-user-line">${cmd}</span>`;
  terminalBody.appendChild(userLine);
  
  const outputLine = document.createElement('div');
  outputLine.className = 'terminal-line terminal-output';
  
  if (cmd === 'clear') {
    terminalBody.innerHTML = `
      <div class="terminal-line">
        <span class="terminal-system">System: Terminal cleared.</span>
      </div>
    `;
    return;
  }
  
  switch (cmd) {
    case 'help':
      outputLine.innerHTML = `
Available Commands:
  <span class="cmd-highlight">help</span>       - Display active shell commands
  <span class="cmd-highlight">objective</span>  - View professional career goal
  <span class="cmd-highlight">skills</span>     - Review language stack & competency metrics
  <span class="cmd-highlight">education</span>  - Check academic degrees and university scores
  <span class="cmd-highlight">projects</span>   - View detailed machine learning build logs
  <span class="cmd-highlight">languages</span>  - View language speaking proficiencies
  <span class="cmd-highlight">contact</span>    - Output email address and social profiles
  <span class="cmd-highlight">clear</span>      - Flush console lines
      `;
      break;
    case 'objective':
    case 'career-goal':
      outputLine.innerHTML = terminalDatabase.objective.replace(/\n/g, '<br>');
      break;
    case 'skills':
      outputLine.innerHTML = terminalDatabase.skills.replace(/\n/g, '<br>');
      break;
    case 'education':
      outputLine.innerHTML = terminalDatabase.education.replace(/\n/g, '<br>');
      break;
    case 'projects':
      outputLine.innerHTML = terminalDatabase.projects.replace(/\n/g, '<br>');
      break;
    case 'contact':
    case 'contact-info':
      outputLine.innerHTML = terminalDatabase.contact.replace(/\n/g, '<br>');
      break;
    case 'languages':
      outputLine.innerHTML = terminalDatabase.languages.replace(/\n/g, '<br>');
      break;
    case '':
      // Empty input
      return;
    default:
      outputLine.innerHTML = `Error: command not found: "${cmd}". Type <span class="cmd-highlight">help</span> for assistance.`;
      break;
  }
  
  terminalBody.appendChild(outputLine);
  
  // Scroll to bottom
  terminalBody.scrollTop = terminalBody.scrollHeight;
}

/* ==========================================================================
   Contact Form Submissions
   ========================================================================== */

function handleContactSubmit(event) {
  event.preventDefault();
  
  const submitBtn = document.getElementById('formSubmitBtn');
  const feedback = document.getElementById('formFeedback');
  const form = document.getElementById('contactForm');
  
  submitBtn.classList.add('loading');
  feedback.className = 'form-feedback';
  feedback.style.display = 'none';
  
  // Simulate mail sender api call (1.5s delay)
  setTimeout(() => {
    submitBtn.classList.remove('loading');
    
    // Check validation (basic mockup success)
    feedback.textContent = "Thank you! Your message has been sent successfully. Jeyasimhaa will get back to you shortly.";
    feedback.classList.add('success');
    form.reset();
    
    // Auto-clear message after 5 seconds
    setTimeout(() => {
      feedback.style.display = 'none';
    }, 5000);
  }, 1500);
}
