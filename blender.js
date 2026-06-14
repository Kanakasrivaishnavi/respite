/* 
 * Respite: Liquid Narrative Wellness
 * Interactive Digital Blender Engine with Particle Physics Splash
 */

document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const orbs = document.querySelectorAll(".fruit-orb");
  const blenderTarget = document.getElementById("blender-target");
  const blenderFluid = document.getElementById("blender-fluid");
  const blenderPrompt = document.getElementById("blender-prompt");
  
  const recipeName = document.getElementById("recipe-name");
  const recipeDetails = document.getElementById("recipe-details");
  const recipeStats = document.getElementById("recipe-stats");
  const statEffect = document.getElementById("stat-effect");
  
  const btnBlend = document.getElementById("btn-blend");
  const btnReset = document.getElementById("btn-reset-blender");
  
  const particleCanvas = document.getElementById("blender-canvas");
  const ctx = particleCanvas?.getContext("2d");

  // State
  let activeIngredients = [];
  let particles = [];
  let isBlending = false;
  let animationFrameId;

  // Initialize Canvas Size
  function resizeCanvas() {
    if (particleCanvas) {
      particleCanvas.width = blenderTarget.clientWidth;
      particleCanvas.height = blenderTarget.clientHeight;
    }
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // 1. Particle System for Splashes and Blending Vortex
  class Particle {
    constructor(x, y, color, type = "splash") {
      this.x = x;
      this.y = y;
      this.color = color;
      this.type = type;
      
      if (type === "splash") {
        // Flying fountain splash
        const angle = Math.random() * Math.PI - Math.PI; // Upwards semi-circle
        const speed = Math.random() * 6 + 4;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.gravity = 0.25;
        this.alpha = 1.0;
        this.size = Math.random() * 6 + 4;
        this.life = 1.0;
        this.decay = Math.random() * 0.03 + 0.02;
      } else if (type === "vortex") {
        // Spiral circular vortex particles
        this.angle = Math.random() * Math.PI * 2;
        this.radius = Math.random() * 100 + 10;
        this.angularSpeed = Math.random() * 0.15 + 0.08;
        this.radialSpeed = Math.random() * 1.5 + 0.5;
        this.alpha = 1.0;
        this.size = Math.random() * 4 + 2;
      }
    }

    update() {
      if (this.type === "splash") {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity; // Gravity pull
        this.alpha -= this.decay;
        this.life -= this.decay;
      } else if (this.type === "vortex") {
        // Spiral inward / outward vortex
        this.angle += this.angularSpeed;
        this.radius -= this.radialSpeed;
        this.x = particleCanvas.width / 2 + Math.cos(this.angle) * this.radius;
        // Float upwards while swirling
        this.y -= Math.random() * 2 + 1;
        
        if (this.radius <= 5 || this.y < 0) {
          this.alpha = 0; // Destroy
        }
      }
    }

    draw() {
      if (!ctx) return;
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Particle Engine Loop
  function updateParticles() {
    if (!ctx || !particleCanvas) return;
    
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    
    particles = particles.filter(p => p.alpha > 0);
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    if (particles.length > 0 || isBlending) {
      animationFrameId = requestAnimationFrame(updateParticles);
    } else {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  // Trigger liquid splash
  function triggerSplash(x, y, color) {
    // Generate splash droplets
    for (let i = 0; i < 25; i++) {
      particles.push(new Particle(x, y, color, "splash"));
    }
    if (!animationFrameId) {
      updateParticles();
    }
  }

  // Trigger blending vortex
  function triggerVortex() {
    if (!activeIngredients.length) return;
    isBlending = true;
    
    // Continuous vortex particle generation
    const vortexTimer = setInterval(() => {
      if (!isBlending) {
        clearInterval(vortexTimer);
        return;
      }
      
      const randomIng = activeIngredients[Math.floor(Math.random() * activeIngredients.length)];
      for (let i = 0; i < 4; i++) {
        // Spawn from outer rim of blender
        const p = new Particle(0, 0, randomIng.color, "vortex");
        p.y = particleCanvas.height - Math.random() * 150 - 20;
        particles.push(p);
      }
      if (!animationFrameId) updateParticles();
    }, 50);

    // Fast-speed wave vortex animation
    const wave = document.querySelector(".liquid-wave");
    if (wave) {
      wave.style.animation = "heartbeat 0.3s infinite ease-in-out";
    }
  }

  // 2. Color Blending Logic
  function hexToRgb(hex) {
    const bigint = parseInt(hex.replace("#", ""), 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function getBlendedColor() {
    if (activeIngredients.length === 0) return "#b0cdbd";
    
    let totalR = 0, totalG = 0, totalB = 0;
    activeIngredients.forEach(ing => {
      const rgb = hexToRgb(ing.color);
      totalR += rgb.r;
      totalG += rgb.g;
      totalB += rgb.b;
    });

    const avgR = Math.round(totalR / activeIngredients.length);
    const avgG = Math.round(totalG / activeIngredients.length);
    const avgB = Math.round(totalB / activeIngredients.length);

    return rgbToHex(avgR, avgG, avgB);
  }

  // 3. Formulate Recipes Description
  function updateRecipeDisplay() {
    const count = activeIngredients.length;
    if (count === 0) {
      recipeName.textContent = "Sanctuary Blend";
      recipeDetails.textContent = "Your formula is empty. Drop botanical bubbles to blend your wellness sanctuary.";
      recipeStats.style.display = "none";
      btnBlend.disabled = true;
      blenderPrompt.style.display = "block";
      blenderFluid.style.height = "0%";
      return;
    }

    blenderPrompt.style.display = "none";
    
    // Update liquid level based on ingredient count
    const levelPercentage = Math.min(count * 22 + 12, 100);
    blenderFluid.style.height = `${levelPercentage}%`;
    
    // Apply blended color
    const blendColor = getBlendedColor();
    blenderFluid.style.backgroundColor = blendColor;
    blenderFluid.style.fill = blendColor;

    // Calculate recipe descriptions
    let name = "";
    let details = "";
    let effect = "";

    const namesList = activeIngredients.map(ing => ing.name);

    if (count === 1) {
      const ing = activeIngredients[0];
      name = `Pure ${ing.name} Essence`;
      details = `Single-origin extract of premium ${ing.name}. Delivers targeted ${ing.effect.toLowerCase()} to restore balance.`;
      effect = ing.effect;
    } else if (count === 2) {
      if (namesList.includes("Apple") && namesList.includes("Mint")) {
        name = "Crisp Oasis Blend";
        details = "A soothing fusion designed for high-stress environments. Delivers an immediate wave of refreshing calm and crisp mental rejuvenation.";
        effect = "REJUVENATING CALM";
      } else if (namesList.includes("Cucumber") && namesList.includes("Spinach")) {
        name = "Emerald Hydration Complex";
        details = "An organic cellular elixir packed with dense chlorophyll and active electrolytes. Delivers deep hydration and nourishes recovery.";
        effect = "DEEP CELLULAR HYDRATION";
      } else {
        name = "Vitality Duo";
        details = `A restorative compound combining ${namesList[0]} and ${namesList[1]} extracts to replenish core metabolic and nervous systems.`;
        effect = "BALANCED VITALITY";
      }
    } else if (count === 3) {
      name = "Restorative Green Nectar";
      details = `A complex wellness structure of ${namesList[0]}, ${namesList[1]}, and ${namesList[2]}. Tailored to decompress cognitive loads and support cell repair.`;
      effect = "COGNITIVE RESTORATION";
    } else if (count === 4) {
      name = "Respite Liquid Sanctuary";
      details = "The ultimate brand formulation. Pure integration of Apple, Cucumber, Mint, and Spinach, capturing the entire spectrum of mental clarity, deep hydration, and organic vitality.";
      effect = "COMPLETE REPLENISHMENT";
    }

    recipeName.textContent = name;
    recipeDetails.textContent = details;
    recipeStats.style.display = "block";
    statEffect.textContent = effect;
    statEffect.style.color = blendColor;
    
    btnBlend.disabled = false;
  }

  // 4. Handle Drag & Drop Interactions
  orbs.forEach(orb => {
    orb.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", orb.id);
      orb.style.opacity = "0.5";
    });

    orb.addEventListener("dragend", () => {
      orb.style.opacity = "1";
    });

    // Support Click/Tap interaction as a direct alternative!
    orb.addEventListener("click", () => {
      addIngredient(orb);
    });
  });

  blenderTarget.addEventListener("dragover", (e) => {
    e.preventDefault();
    blenderTarget.style.borderColor = "var(--color-liquid-accent)";
    blenderTarget.style.boxShadow = "0 40px 100px rgba(163, 199, 182, 0.2), inset 0 2px 0 rgba(255, 255, 255, 0.2)";
  });

  blenderTarget.addEventListener("dragleave", () => {
    blenderTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
    blenderTarget.style.boxShadow = "0 40px 80px rgba(0, 0, 0, 0.4)";
  });

  blenderTarget.addEventListener("drop", (e) => {
    e.preventDefault();
    blenderTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
    blenderTarget.style.boxShadow = "0 40px 80px rgba(0, 0, 0, 0.4)";
    
    const id = e.dataTransfer.getData("text/plain");
    const orb = document.getElementById(id);
    if (orb) {
      addIngredient(orb);
    }
  });

  // Adding Ingredient Logic
  function addIngredient(orb) {
    if (isBlending) return;
    
    const name = orb.querySelector("span").textContent;
    const color = orb.getAttribute("data-color");
    const effect = orb.getAttribute("data-effect");

    // Max 4 ingredients
    if (activeIngredients.length >= 4) {
      alert("Blender jar is at maximum capacity (4 botanical ingredients). Blend the extract first!");
      return;
    }

    // Add to active list
    activeIngredients.push({ name, color, effect });

    // Trigger dynamic fluid splash at drop location
    const x = particleCanvas.width / 2;
    const y = particleCanvas.height - 40;
    triggerSplash(x, y, color);

    // Dynamic feedback on orb click/drop
    orb.style.transform = "scale(0.8)";
    setTimeout(() => { orb.style.transform = ""; }, 250);

    // Update displays
    updateRecipeDisplay();
  }

  // 5. Blending Execution Trigger
  btnBlend.addEventListener("click", () => {
    if (isBlending || activeIngredients.length === 0) return;

    btnBlend.textContent = "Synthesizing...";
    btnBlend.disabled = true;
    
    // Start vortex spiral animations
    triggerVortex();

    // After 2 seconds, complete blend and emit event
    setTimeout(() => {
      isBlending = false;
      btnBlend.textContent = "Blend Extract";
      btnBlend.disabled = false;
      
      // Clear vortex animation speed
      const wave = document.querySelector(".liquid-wave");
      if (wave) wave.style.animation = "";

      // Emit event to main.js for global theme updates (glow & bottle checkout updates)
      if (window.respiteEvents) {
        window.respiteEvents.emit("blended", {
          name: recipeName.textContent,
          color: getBlendedColor(),
          details: recipeDetails.textContent
        });
      }

      // Smoothly scroll down to checkout reward so user sees their bottle fill up!
      const rewardSection = document.getElementById("reward");
      if (rewardSection) {
        rewardSection.scrollIntoView({ behavior: "smooth" });
      }
    }, 2200);
  });

  // 6. Reset Blender
  btnReset.addEventListener("click", () => {
    if (isBlending) return;
    activeIngredients = [];
    particles = [];
    isBlending = false;
    updateRecipeDisplay();
  });
});
