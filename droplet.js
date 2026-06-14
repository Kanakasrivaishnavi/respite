/* 
 * Respite: Liquid Narrative Wellness
 * Three.js 3D Breathing Water Droplet Simulation
 */

(function () {
  // Initialize Three.js Scene
  const canvas = document.getElementById("droplet-canvas");
  if (!canvas) return;

  let scene, camera, renderer, droplet, clock;
  let originalVertices = [];
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  
  function init() {
    // 1. Create Scene & Camera
    scene = new THREE.Scene();
    
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 6;

    // 2. Create WebGL Renderer with Alpha (Transparency)
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // 3. Create Droplet Geometry (High density Icosahedron for smooth deformations)
    const geometry = new THREE.IcosahedronGeometry(1.5, 5);
    
    // Save original vertex positions for mathematical deformation reference
    const positionAttribute = geometry.attributes.position;
    for (let i = 0; i < positionAttribute.count; i++) {
      originalVertices.push(new THREE.Vector3(
        positionAttribute.getX(i),
        positionAttribute.getY(i),
        positionAttribute.getZ(i)
      ));
    }

    // 4. Create Liquid Glass Physical Material
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xA3C7B6,             /* Soft Emerald Liquid Accent */
      roughness: 0.05,             /* High wet shine gloss */
      metalness: 0.02,
      transmission: 0.95,          /* High transmission of light (glassy) */
      opacity: 1.0,
      ior: 1.333,                  /* Index of Refraction of Water */
      thickness: 1.5,              /* Simulates refraction thickness */
      clearcoat: 1.0,              /* Extra top glare layer */
      clearcoatRoughness: 0.02,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xd9e5df),
      transparent: true
    });

    droplet = new THREE.Mesh(geometry, material);
    scene.add(droplet);

    // 5. Add Immersive Lights
    // Ambient soft illumination
    const ambientLight = new THREE.AmbientLight(0x07140F, 0.6);
    scene.add(ambientLight);

    // Direct lighting for rich glassy specularity / reflections
    const directionalLight1 = new THREE.DirectionalLight(0xF7FBF9, 1.8);
    directionalLight1.position.set(5, 5, 4);
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0xA3C7B6, 1.2);
    directionalLight2.position.set(-5, -3, 2);
    scene.add(directionalLight2);

    const pointLight = new THREE.PointLight(0xF7FBF9, 1.0, 10);
    pointLight.position.set(0, 0, 3);
    scene.add(pointLight);

    // 6. Start Clock
    clock = new THREE.Clock();

    // 7. Event Listeners
    window.addEventListener("resize", onWindowResize);
    window.addEventListener("mousemove", onMouseMove);
    
    // Animate
    animate();
  }

  // Handle Resize
  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // Track Mouse (with slight lag/lerp for parallax ease)
  function onMouseMove(e) {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  // Core Render & Animation Loop
  function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Smoothly interpolate mouse position (lerp)
    mouse.x += (mouse.targetX - mouse.x) * 0.08;
    mouse.y += (mouse.targetY - mouse.y) * 0.08;

    // Apply gentle parallax rotation to the droplet
    if (droplet) {
      droplet.rotation.y = time * 0.12 + mouse.x * 0.4;
      droplet.rotation.x = time * 0.08 + mouse.y * 0.4;
      
      // Floating translation drift
      droplet.position.y = Math.sin(time * 0.6) * 0.12;
      droplet.position.x = Math.cos(time * 0.4) * 0.08;

      // Mathematical Vertex Deformations (Breathing Liquid)
      const geometry = droplet.geometry;
      const positionAttribute = geometry.attributes.position;
      
      for (let i = 0; i < positionAttribute.count; i++) {
        const vertex = originalVertices[i].clone();
        
        // Dynamic multi-wave noise calculations
        // Create organic rippling across the sphere's shell
        const wave1 = Math.sin(vertex.x * 2.2 + time * 1.5) * 0.06;
        const wave2 = Math.cos(vertex.y * 1.8 - time * 1.2) * 0.05;
        const wave3 = Math.sin(vertex.z * 2.5 + time * 2.0) * 0.04;
        
        // Mouse reaction warp: distort droplet slightly when mouse is active
        const dist = vertex.distanceTo(new THREE.Vector3(mouse.x * 1.5, mouse.y * 1.5, 1));
        const warp = (1.0 / (dist + 0.5)) * 0.05;

        const totalDeformation = wave1 + wave2 + wave3 + warp;
        
        // Extrude vertex along its normal
        const normal = originalVertices[i].clone().normalize();
        vertex.addScaledVector(normal, totalDeformation);
        
        // Update positions
        positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
      }

      positionAttribute.needsUpdate = true;
      geometry.computeVertexNormals();
    }

    renderer.render(scene, camera);
  }

  // Trigger setup on load
  init();
})();
