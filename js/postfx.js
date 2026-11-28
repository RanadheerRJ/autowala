/* ============================================================================
   js/postfx.js — Three.js r128 ACES Filmic + Bloom + Vignette/Grain/Chromatic
   ============================================================================ */
(function (global) {
  'use strict';

  var CinematicShader = {
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uSpeed: { value: 0 },
      uVignette: { value: 0.42 },
      uGrain: { value: 0.035 }
    },
    vertexShader: [
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform sampler2D tDiffuse;',
      'uniform float uTime;',
      'uniform float uSpeed;',
      'uniform float uVignette;',
      'uniform float uGrain;',
      'varying vec2 vUv;',
      'float rand(vec2 co) {',
      '  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);',
      '}',
      'void main() {',
      '  vec2 uv = vUv;',
      '  vec2 dir = uv - 0.5;',
      '  float dist = length(dir);',
      '  // Subtle speed-reactive chromatic aberration',
      '  float ca = uSpeed * 0.0032 * dist;',
      '  float r = texture2D(tDiffuse, uv + dir * ca).r;',
      '  float g = texture2D(tDiffuse, uv).g;',
      '  float b = texture2D(tDiffuse, uv - dir * ca).b;',
      '  vec3 col = vec3(r, g, b);',
      '  // Vignette',
      '  float vig = smoothstep(0.88, 0.28, dist);',
      '  col *= mix(1.0 - uVignette, 1.0, vig);',
      '  // Light film grain',
      '  float n = (rand(uv + fract(uTime)) - 0.5) * uGrain;',
      '  col += n;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  };

  function PostFX(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.enabled = false;
    this.composer = null;
    this.bloomPass = null;
    this.gradePass = null;

    if (global.THREE && global.THREE.EffectComposer && global.THREE.RenderPass && global.THREE.ShaderPass) {
      try {
        this.composer = new THREE.EffectComposer(renderer);
        this.composer.addPass(new THREE.RenderPass(scene, camera));

        if (THREE.UnrealBloomPass) {
          this.bloomPass = new THREE.UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            0.32, // strength
            0.45, // radius
            0.82  // threshold
          );
          this.composer.addPass(this.bloomPass);
        }

        this.gradePass = new THREE.ShaderPass(CinematicShader);
        this.composer.addPass(this.gradePass);
      } catch (e) {
        this.composer = null;
      }
    }
  }

  PostFX.prototype.setQuality = function (qualName) {
    // Post-processing only on MED / HIGH; bypassed on LOW for mobile 30+ FPS
    this.enabled = Boolean(this.composer && qualName !== 'LOW');
    if (this.bloomPass) {
      this.bloomPass.enabled = (qualName === 'HIGH');
      this.bloomPass.strength = qualName === 'HIGH' ? 0.34 : 0.22;
    }
  };

  PostFX.prototype.setSize = function (w, h) {
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.setSize(w, h);
  };

  PostFX.prototype.render = function (t, speedNorm) {
    if (this.enabled && this.composer) {
      if (this.gradePass) {
        this.gradePass.uniforms.uTime.value = t;
        this.gradePass.uniforms.uSpeed.value = speedNorm || 0;
      }
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };

  global.PostFX = PostFX;
})(window);
