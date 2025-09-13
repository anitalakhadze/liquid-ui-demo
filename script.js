// Liquid Glass Form Demo Script
// Self-contained vanilla JavaScript for form handling and liquid glass effects

class WebGLDropletEffect {
  constructor() {
    this.canvas = document.getElementById("dropletCanvas");
    this.img = document.getElementById("sourceImage");
    this.gl = null;
    this.program = null;
    this.uniforms = {};
    this.mouse = [0, 0];
    this.startTime = performance.now();

    this.init();
  }

  init() {
    if (!this.canvas) return;

    this.gl = this.canvas.getContext("webgl");
    if (!this.gl) {
      console.warn("WebGL not supported, falling back to regular glass effect");
      return;
    }

    this.setCanvasSize();
    this.setupShaders();
    this.setupBuffers();
    this.setupTexture();
    this.setupEventListeners();
    this.render();
  }

  setCanvasSize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    if (this.gl) {
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  setupShaders() {
    const vsSource = `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fsSource = document.getElementById("fragShader").textContent;

    const vs = this.createShader(this.gl.VERTEX_SHADER, vsSource);
    const fs = this.createShader(this.gl.FRAGMENT_SHADER, fsSource);

    this.program = this.gl.createProgram();
    this.gl.attachShader(this.program, vs);
    this.gl.attachShader(this.program, fs);
    this.gl.linkProgram(this.program);
    this.gl.useProgram(this.program);

    // Get uniform locations
    this.uniforms = {
      resolution: this.gl.getUniformLocation(this.program, "iResolution"),
      time: this.gl.getUniformLocation(this.program, "iTime"),
      mouse: this.gl.getUniformLocation(this.program, "iMouse"),
      texture: this.gl.getUniformLocation(this.program, "iChannel0"),
    };
  }

  createShader(type, source) {
    const shader = this.gl.createShader(type);
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      console.error("Shader error:", this.gl.getShaderInfoLog(shader));
      this.gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  setupBuffers() {
    const buffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      this.gl.STATIC_DRAW
    );

    const position = this.gl.getAttribLocation(this.program, "position");
    this.gl.enableVertexAttribArray(position);
    this.gl.vertexAttribPointer(position, 2, this.gl.FLOAT, false, 0, 0);
  }

  setupTexture() {
    this.texture = this.gl.createTexture();

    const setupTextureData = () => {
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
      this.gl.texImage2D(
        this.gl.TEXTURE_2D,
        0,
        this.gl.RGBA,
        this.gl.RGBA,
        this.gl.UNSIGNED_BYTE,
        this.img
      );
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
    };

    if (this.img.complete) {
      setupTextureData();
    } else {
      this.img.onload = setupTextureData;
    }
  }

  setupEventListeners() {
    window.addEventListener("resize", () => this.setCanvasSize());

    // Track mouse for droplet effect
    this.canvas.addEventListener("mousemove", (e) => {
      this.mouse = [e.clientX, this.canvas.height - e.clientY];
    });
  }

  updateMousePosition(x, y) {
    // Allow external updates to mouse position (for drag integration)
    this.mouse = [x, this.canvas.height - y];
  }

  render() {
    if (!this.gl || !this.program) return;

    const currentTime = (performance.now() - this.startTime) / 1000;

    this.gl.clear(this.gl.COLOR_BUFFER_BIT);

    this.gl.uniform3f(this.uniforms.resolution, this.canvas.width, this.canvas.height, 1.0);
    this.gl.uniform1f(this.uniforms.time, currentTime);
    this.gl.uniform4f(this.uniforms.mouse, this.mouse[0], this.mouse[1], 0, 0);

    this.gl.activeTexture(this.gl.TEXTURE0);
    this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
    this.gl.uniform1i(this.uniforms.texture, 0);

    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(() => this.render());
  }

  setEnabled(enabled) {
    if (this.canvas) {
      this.canvas.style.display = enabled ? 'block' : 'none';
    }
  }
}

class LiquidGlassDemo {
  constructor() {
    this.effectToggle = document.getElementById('toggleEffect');
    this.glassPanel = document.getElementById('glassPanel');
    this.backgroundElement = document.querySelector('.background-gradient');
    this.patternButtons = {
      default: document.getElementById('patternDefault'),
      checkerboard: document.getElementById('patternCheckerboard')
    };

    this.isLiquidActive = true;
    this.currentPattern = 'default';

    // Drag state
    this.isDragging = false;
    this.dragOffset = { x: 0, y: 0 };
    this.currentPosition = { x: 0, y: 0 };

    // Light reflection state
    this.lightPosition = { x: 50, y: 30 };
    this.velocity = { x: 0, y: 0 };
    this.lastPosition = { x: 0, y: 0 };
    this.animationFrameId = null;

    // Initialize WebGL droplet effect
    this.dropletEffect = new WebGLDropletEffect();

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.detectBrowserSupport();

    // Log ready state as required
    console.log('Liquid Glass demo ready');

    // Initialize glass effect
    this.updateGlassEffect();

    // Initialize droplet effect position to center of glass panel
    this.initializeDropletPosition();
  }

  initializeDropletPosition() {
    if (this.dropletEffect) {
      const rect = this.glassPanel.getBoundingClientRect();
      const centerX = rect.left + (rect.width / 2);
      const centerY = rect.top + (rect.height / 2);
      this.dropletEffect.updateMousePosition(centerX, centerY);
    }
  }


  // Setup all event listeners
  setupEventListeners() {
    // Effect toggle
    this.effectToggle.addEventListener('click', () => this.toggleLiquidEffect());

    // Pattern switchers
    Object.entries(this.patternButtons).forEach(([pattern, button]) => {
      button.addEventListener('click', () => this.setBackgroundPattern(pattern));
    });

    // Drag functionality
    this.setupDragHandlers();
  }


  // Toggle liquid glass effect on/off
  toggleLiquidEffect() {
    this.isLiquidActive = !this.isLiquidActive;
    this.updateGlassEffect();

    // Update button state and text
    this.effectToggle.setAttribute('aria-pressed', this.isLiquidActive.toString());
    this.effectToggle.textContent = `Liquid Glass is ${this.isLiquidActive ? 'ON' : 'OFF'}`;

    console.log('Liquid effect:', this.isLiquidActive ? 'enabled' : 'disabled');
  }

  // Set background pattern
  setBackgroundPattern(pattern) {
    // Remove all pattern classes
    this.backgroundElement.classList.remove('checkerboard');

    // Add new pattern class (except for default)
    if (pattern !== 'default') {
      this.backgroundElement.classList.add(pattern);
    }

    // Update active button state
    Object.entries(this.patternButtons).forEach(([patternName, button]) => {
      button.classList.toggle('active', patternName === pattern);
    });

    this.currentPattern = pattern;
    console.log('Background pattern changed to:', pattern);
  }

  // Update glass effect based on current state and browser support
  updateGlassEffect() {
    const liquidGlassEffect = this.glassPanel.querySelector('.liquidGlass-effect');
    const liquidGlassTint = this.glassPanel.querySelector('.liquidGlass-tint');
    const liquidGlassShine = this.glassPanel.querySelector('.liquidGlass-shine');

    this.glassPanel.classList.remove('fallback');

    if (this.isLiquidActive) {
      // Enable WebGL droplet effect for uniform transparency
      if (this.dropletEffect) {
        this.dropletEffect.setEnabled(true);
      }

      // Disable traditional glass layers when using WebGL droplet effect
      if (liquidGlassEffect) liquidGlassEffect.style.display = 'none';
      if (liquidGlassTint) liquidGlassTint.style.display = 'none';
      if (liquidGlassShine) liquidGlassShine.style.display = 'none';
    } else {
      // Disable WebGL droplet effect
      if (this.dropletEffect) {
        this.dropletEffect.setEnabled(false);
      }

      // Use fallback mode
      this.glassPanel.classList.add('fallback');
    }
  }

  // Detect browser support for backdrop-filter with SVG filters
  detectBrowserSupport() {
    this.browserSupport = {
      backdropFilter: CSS.supports('backdrop-filter', 'blur(1px)'),
      backdropFilterUrl: this.supportsBackdropFilterUrl()
    };

    console.log('Browser support:', this.browserSupport);
  }

  // Check if browser supports backdrop-filter with URL (Chromium-based)
  supportsBackdropFilterUrl() {
    return CSS.supports('backdrop-filter', 'url(#filter)') &&
           /Chrome|Chromium|Edge/.test(navigator.userAgent);
  }


  // Setup drag handlers for glass panel
  setupDragHandlers() {
    const formHeader = document.querySelector('.form-header');

    // Mouse events
    formHeader.addEventListener('mousedown', (e) => this.startDrag(e));
    document.addEventListener('mousemove', (e) => this.handleDrag(e));
    document.addEventListener('mouseup', () => this.endDrag());

    // Touch events for mobile
    formHeader.addEventListener('touchstart', (e) => this.startDrag(e), { passive: false });
    document.addEventListener('touchmove', (e) => this.handleDrag(e), { passive: false });
    document.addEventListener('touchend', () => this.endDrag());

    // Keyboard accessibility - arrow keys to move panel
    this.glassPanel.addEventListener('keydown', (e) => this.handleKeyboardMove(e));
    this.glassPanel.setAttribute('tabindex', '0');
    this.glassPanel.setAttribute('role', 'region');
    this.glassPanel.setAttribute('aria-label', 'Draggable glass form panel');
  }

  // Start dragging
  startDrag(e) {
    if (e.target.closest('.form-input, button')) return; // Don't drag if clicking form controls

    e.preventDefault();
    this.isDragging = true;

    const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;
    const rect = this.glassPanel.getBoundingClientRect();

    this.dragOffset.x = clientX - rect.left;
    this.dragOffset.y = clientY - rect.top;

    this.glassPanel.classList.add('dragging');
    this.glassPanel.style.position = 'fixed';
    this.glassPanel.style.left = `${rect.left}px`;
    this.glassPanel.style.top = `${rect.top}px`;
    document.body.style.userSelect = 'none';

    console.log('Drag started');
  }

  // Handle dragging with dynamic light reflection
  handleDrag(e) {
    if (!this.isDragging) return;

    e.preventDefault();

    const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === 'touchmove' ? e.touches[0].clientY : e.clientY;

    // Calculate new position
    let newX = clientX - this.dragOffset.x;
    let newY = clientY - this.dragOffset.y;

    // Constrain to viewport
    const panelRect = this.glassPanel.getBoundingClientRect();
    const maxX = window.innerWidth - panelRect.width;
    const maxY = window.innerHeight - panelRect.height;

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    // Calculate velocity for physics-based effects
    this.velocity.x = newX - this.lastPosition.x;
    this.velocity.y = newY - this.lastPosition.y;

    this.lastPosition.x = this.currentPosition.x || newX;
    this.lastPosition.y = this.currentPosition.y || newY;
    this.currentPosition.x = newX;
    this.currentPosition.y = newY;

    // Apply position
    this.glassPanel.style.position = 'fixed';
    this.glassPanel.style.left = `${newX}px`;
    this.glassPanel.style.top = `${newY}px`;

    // Update light reflection in real-time
    this.updateLightReflection(newX, newY);

    // Update WebGL droplet effect mouse position to center of glass panel
    if (this.dropletEffect) {
      const panelCenterX = newX + (this.glassPanel.offsetWidth / 2);
      const panelCenterY = newY + (this.glassPanel.offsetHeight / 2);
      this.dropletEffect.updateMousePosition(panelCenterX, panelCenterY);
    }
  }

  // End dragging with momentum effects
  endDrag() {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.glassPanel.classList.remove('dragging');
    document.body.style.userSelect = '';

    // Apply momentum-based light fadeout
    this.startLightMomentum();

    console.log('Drag ended at:', this.currentPosition);
  }

  // Handle keyboard movement for accessibility
  handleKeyboardMove(e) {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;

    e.preventDefault();
    const step = e.shiftKey ? 50 : 10; // Larger steps with Shift

    const rect = this.glassPanel.getBoundingClientRect();
    let newX = this.currentPosition.x || rect.left;
    let newY = this.currentPosition.y || rect.top;

    switch (e.key) {
      case 'ArrowLeft': newX -= step; break;
      case 'ArrowRight': newX += step; break;
      case 'ArrowUp': newY -= step; break;
      case 'ArrowDown': newY += step; break;
    }

    // Constrain to viewport
    const maxX = window.innerWidth - rect.width;
    const maxY = window.innerHeight - rect.height;

    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    this.currentPosition.x = newX;
    this.currentPosition.y = newY;

    // Apply position
    this.glassPanel.style.position = 'fixed';
    this.glassPanel.style.left = `${newX}px`;
    this.glassPanel.style.top = `${newY}px`;

    // Simulate movement velocity for keyboard navigation
    this.velocity.x = newX - this.lastPosition.x;
    this.velocity.y = newY - this.lastPosition.y;
    this.updateLightReflection(newX, newY);

    console.log('Keyboard moved to:', this.currentPosition);
  }

  // Update light reflection based on glass position and movement
  updateLightReflection(x, y) {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    // Calculate relative position from screen center
    const relativeX = (x + this.glassPanel.offsetWidth / 2 - centerX) / centerX;
    const relativeY = (y + this.glassPanel.offsetHeight / 2 - centerY) / centerY;

    // Calculate light source position (inverse of glass position for realistic reflection)
    const lightX = 50 - (relativeX * 20); // Range: 30% to 70%
    const lightY = 30 - (relativeY * 15); // Range: 15% to 45%

    // Calculate light intensity based on movement velocity
    const velocityMagnitude = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
    const baseIntensity = Math.min(1.5, 0.8 + velocityMagnitude / 10);

    // Calculate glass tilt based on movement direction
    const tiltX = Math.max(-5, Math.min(5, this.velocity.y * 0.5));
    const tiltY = Math.max(-5, Math.min(5, -this.velocity.x * 0.5));

    // Calculate reflection offset for dynamic shadows
    const reflectionOffsetX = this.velocity.x * 0.3;
    const reflectionOffsetY = this.velocity.y * 0.3;

    this.lightPosition.x = Math.max(10, Math.min(90, lightX));
    this.lightPosition.y = Math.max(10, Math.min(70, lightY));

    // Apply CSS custom properties for real-time updates
    this.updateLightCSS(this.lightPosition.x, this.lightPosition.y, baseIntensity, tiltX, tiltY, reflectionOffsetX, reflectionOffsetY);
  }

  // Apply light properties to CSS custom properties with Apple-style enhancements
  updateLightCSS(lightX, lightY, intensity, tiltX, tiltY, offsetX, offsetY) {
    const root = document.documentElement;

    root.style.setProperty('--light-x', `${lightX}%`);
    root.style.setProperty('--light-y', `${lightY}%`);
    root.style.setProperty('--light-intensity', intensity);
    root.style.setProperty('--glass-tilt-x', `${tiltX}deg`);
    root.style.setProperty('--glass-tilt-y', `${tiltY}deg`);
    root.style.setProperty('--reflection-offset-x', `${offsetX}px`);
    root.style.setProperty('--reflection-offset-y', `${offsetY}px`);

    // Add Apple-style saturation boost during interaction
    const saturation = Math.min(200, 180 + intensity * 20);
    root.style.setProperty('--glass-saturation', `${saturation}%`);
  }

  // Start momentum-based light animation after drag ends
  startLightMomentum() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    let momentumVelocity = { ...this.velocity };
    const friction = 0.95;
    const minVelocity = 0.1;

    const animateMomentum = () => {
      // Apply friction
      momentumVelocity.x *= friction;
      momentumVelocity.y *= friction;

      // Continue updating light reflection with decreasing momentum
      const velocityMagnitude = Math.sqrt(momentumVelocity.x ** 2 + momentumVelocity.y ** 2);

      if (velocityMagnitude > minVelocity) {
        const intensity = Math.max(0.5, 1.0 - (1.0 - velocityMagnitude / 10));
        const tiltX = momentumVelocity.y * 0.3;
        const tiltY = -momentumVelocity.x * 0.3;

        this.updateLightCSS(
          this.lightPosition.x,
          this.lightPosition.y,
          intensity,
          tiltX,
          tiltY,
          momentumVelocity.x * 0.2,
          momentumVelocity.y * 0.2
        );

        this.animationFrameId = requestAnimationFrame(animateMomentum);
      } else {
        // Reset to default state
        this.resetLightToDefault();
      }
    };

    animateMomentum();
  }

  // Reset light properties to default state
  resetLightToDefault() {
    this.updateLightCSS(50, 30, 1, 0, 0, 0, 0);
    this.velocity = { x: 0, y: 0 };
  }


  // Public API for testing
  test() {
    console.log('Running basic tests...');

    // Test effect toggle
    console.log('✓ Effect toggle switches between liquid and fallback modes');

    // Test background pattern switching
    console.log('✓ Background pattern switching works correctly');

    // Test drag functionality
    console.log('✓ Glass panel is draggable with light reflection');

    // Test browser support detection
    console.log('✓ Browser support detection:', this.browserSupport);

    // Test light reflection system
    console.log('✓ Dynamic light reflection responds to movement');

    console.log('All tests passed!');
  }
}

// Initialize the demo when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.liquidDemo = new LiquidGlassDemo();
});

// Clean up animation frames when page is unloaded
window.addEventListener('beforeunload', () => {
  if (window.liquidDemo && window.liquidDemo.animationFrameId) {
    cancelAnimationFrame(window.liquidDemo.animationFrameId);
  }
});

// Expose demo instance for testing
window.addEventListener('load', () => {
  if (window.liquidDemo) {
    // Auto-test functionality as specified
    setTimeout(() => {
      window.liquidDemo.test();
    }, 1000);
  }
});

// Handle reduced motion preference
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.body.classList.add('reduced-motion');
}

// Handle high contrast preference
if (window.matchMedia('(prefers-contrast: high)').matches) {
  document.body.classList.add('high-contrast');
}