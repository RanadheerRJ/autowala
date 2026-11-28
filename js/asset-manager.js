/* ============================================================================
   js/asset-manager.js — Production GLB/GLTF Asset Loader, Manifest & Fallbacks
   ============================================================================ */
(function (global) {
  'use strict';

  // Central asset manifest — register future GLB/texture assets here
  var MANIFEST = {
    // Example: 'charminar': { url: 'assets/charminar.glb', type: 'glb' }
  };

  var AssetManager = {
    manifest: MANIFEST,
    cache: Object.create(null),
    inFlight: Object.create(null),
    sharedKeys: Object.create(null),
    loaded: 0,
    total: 0,
    onProgress: null,

    register: function (key, config) {
      this.manifest[key] = config;
    },

    _emitProgress: function () {
      if (this.onProgress) {
        var pct = this.total > 0 ? Math.min(100, Math.round((this.loaded / this.total) * 100)) : 100;
        this.onProgress(this.loaded, this.total, pct);
      }
    },

    loadGLB: function (key, url, fallbackFactory, opts) {
      opts = opts || {};
      var self = this;
      var timeoutMs = opts.timeoutMs || 8000;
      if (opts.shared) this.sharedKeys[key] = true;

      if (!url && this.manifest[key] && this.manifest[key].url) {
        url = this.manifest[key].url;
      }
      if (this.cache[key]) return Promise.resolve(this.cache[key]);
      if (this.inFlight[key]) return this.inFlight[key];

      this.total++;
      this._emitProgress();

      var resolveFallback = function () {
        self.loaded++;
        var fb = fallbackFactory ? fallbackFactory() : null;
        self.cache[key] = fb;
        delete self.inFlight[key];
        self._emitProgress();
        return fb;
      };

      if (url && global.THREE && global.THREE.GLTFLoader) {
        var p = new Promise(function (resolve) {
          var settled = false;
          var timer = setTimeout(function () {
            if (settled) return;
            settled = true;
            resolve(resolveFallback());
          }, timeoutMs);

          try {
            var loader = new global.THREE.GLTFLoader();
            loader.load(
              url,
              function (gltf) {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                if (gltf && gltf.scene) {
                  self.loaded++;
                  self.cache[key] = gltf;
                  delete self.inFlight[key];
                  self._emitProgress();
                  resolve(gltf);
                } else {
                  resolve(resolveFallback());
                }
              },
              undefined,
              function () {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                resolve(resolveFallback());
              }
            );
          } catch (e) {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(resolveFallback());
          }
        });
        this.inFlight[key] = p;
        return p;
      }

      return Promise.resolve(resolveFallback());
    },

    dispose: function (key) {
      if (this.sharedKeys[key]) return;
      var asset = this.cache[key];
      if (asset && asset.scene && asset.scene.traverse) {
        asset.scene.traverse(function (obj) {
          if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach(function (m) { if (m && m.dispose) m.dispose(); });
            } else if (obj.material.dispose) {
              obj.material.dispose();
            }
          }
        });
      }
      delete this.cache[key];
    },

    disposeAll: function () {
      var self = this;
      Object.keys(this.cache).forEach(function (k) { self.dispose(k); });
      this.inFlight = Object.create(null);
      this.loaded = 0;
      this.total = 0;
    }
  };

  global.AssetManager = AssetManager;
})(window);
