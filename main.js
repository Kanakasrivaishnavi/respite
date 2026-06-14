/* 
 * Respite: Liquid Narrative Wellness
 * Main Orchestrator and Scroll Interactions
 */

document.addEventListener("DOMContentLoaded", () => {
  // Initialize GSAP ScrollTrigger
  gsap.registerPlugin(ScrollTrigger);

  // 1. Ambient Spotlight Glow Following Cursor
  const ambientGlow = document.getElementById("ambient-glow");
  window.addEventListener("mousemove", (e) => {
    const x = e.clientX;
    const y = e.clientY;
    ambientGlow.style.setProperty("--x", `${x}px`);
    ambientGlow.style.setProperty("--y", `${y}px`);
  });

  // 2. Parallax and Floating Fruit Slice Scroll Behavior
  const apple = document.getElementById("fruit-apple");
  const cucumber = document.getElementById("fruit-cucumber");
  const mint = document.getElementById("fruit-mint");

  window.addEventListener("scroll", () => {
    const scrolled = window.pageYOffset;
    
    // Parallax displacements
    if (apple) apple.style.transform = `translateY(${scrolled * 0.12}px) rotate(${scrolled * 0.05}deg)`;
    if (cucumber) cucumber.style.transform = `translateY(${scrolled * -0.08}px) rotate(${scrolled * -0.04}deg)`;
    if (mint) mint.style.transform = `translateY(${scrolled * 0.05}px) rotate(${scrolled * 0.08}deg)`;
  });

  // 3. SVG Winding Liquid Path Flow Scroll Animation
  const flowPath = document.getElementById("journey-flow-path");
  if (flowPath) {
    const pathLength = flowPath.getTotalLength();
    
    // Set initial dash attributes
    flowPath.style.strokeDasharray = pathLength;
    flowPath.style.strokeDashoffset = pathLength;
    
    // Link path flow directly to the scroll of the #journey section
    gsap.to(flowPath, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: "#journey",
        start: "top center",
        end: "bottom center",
        scrub: 0.5,
      }
    });
  }

  // 4. GSAP Page Entry Animations & Scroll Reveals
  // Act I: Hero Entrance
  const heroTl = gsap.timeline({ defaults: { ease: "power4.out", duration: 1.5 } });
  
  heroTl
    .to("#awakening .label-caps", { opacity: 1, y: 0, delay: 0.2 })
    .to("#awakening .display-lg", { opacity: 1, y: 0 }, "-=1.2")
    .to("#awakening .body-lg", { opacity: 1, y: 0 }, "-=1.0");

  // Act II: Journey Scroll Panel Reveals
  const panels = gsap.utils.toArray(".journey-card");
  panels.forEach((panel) => {
    gsap.to(panel, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: "power2.out",
      scrollTrigger: {
        trigger: panel,
        start: "top 80%",
        end: "top 50%",
        toggleActions: "play none none none"
      }
    });
  });

  // Act III: Digital Blender Entrance
  gsap.to("#creation .awakening-content .label-caps, #creation .awakening-content .display-lg, #creation .awakening-content .body-lg", {
    opacity: 1,
    y: 0,
    stagger: 0.2,
    duration: 1.2,
    scrollTrigger: {
      trigger: "#creation",
      start: "top 75%"
    }
  });

  // 5. Ambient Color transition on blending completed
  const eventBus = {
    listeners: {},
    on(event, callback) {
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(callback);
    },
    emit(event, data) {
      if (this.listeners[event]) {
        this.listeners[event].forEach(cb => cb(data));
      }
    }
  };
  window.respiteEvents = eventBus;

  // Listen to blender splash & color update events to update page-wide aesthetics
  eventBus.on("blended", (recipe) => {
    // 1. Update ambient glow color behind UI to match juice color!
    ambientGlow.style.background = `radial-gradient(800px circle at var(--x, 50%) var(--y, 50%), ${recipe.color}15, transparent 75%)`;
    
    // 2. Update Checkout Bottle Fluid Color!
    const bottleFluid = document.getElementById("bottle-fluid-path");
    const labelBlendType = document.getElementById("label-blend-type");
    
    if (bottleFluid) {
      // Create dynamic color gradient
      const svgDefs = document.querySelector("defs");
      let grad = document.getElementById("checkout-liquid-grad");
      
      if (!grad) {
        grad = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");
        grad.id = "checkout-liquid-grad";
        grad.setAttribute("x1", "0%");
        grad.setAttribute("y1", "0%");
        grad.setAttribute("x2", "100%");
        grad.setAttribute("y2", "0%");
        svgDefs.appendChild(grad);
      }
      
      grad.innerHTML = `
        <stop offset="0%" stop-color="${recipe.color}" stop-opacity="0.9" />
        <stop offset="50%" stop-color="${recipe.color}" stop-opacity="0.6" />
        <stop offset="100%" stop-color="${recipe.color}" stop-opacity="0.9" />
      `;
      
      bottleFluid.setAttribute("fill", "url(#checkout-liquid-grad)");
    }
    
    if (labelBlendType) {
      labelBlendType.textContent = recipe.name.toUpperCase();
      labelBlendType.setAttribute("fill", recipe.color);
    }
  });
});
