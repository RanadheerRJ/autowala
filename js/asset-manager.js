/* ============================================================================
   js/asset-manager.js — GLB/GLTF Asset Loader with Progress & Procedural Fallback
   ============================================================================ */
(function (global) {
  'use strict';

  var AssetManager = {
    cache: Object.create(null),
    loaded: 0,
    total: 0,
    onProgress: null,

    loadGLB: function (key, url, fallbackFactory) {
      var self = this;
      if (this.cache[key]) return Promise.resolve(this.cache[key]);

      this.total++;
      // If THREE.GLTFLoader is available and a URL is provided, attempt to load
      if (url && global.THREE && global.THREE.GLTFLoader) {
        return new Promise(function (resolve) {
          try {
            var loader = new global.THREE.GLTFLoader();
            loader.load(
              url,
              function (gltf) {
                self.loaded++;
                self.cache[key] = gltf;
                if (self.onProgress) self.onProgress(self.loaded, self.total);
                resolve(gltf);
              },
              undefined,
              function () {
                self.loaded++;
                var fb = fallbackFactory ? fallbackFactory() : null;
                self.cache[key] = fb;
                if (self.onProgress) self.onProgress(self.loaded, self.total);
                resolve(fb);
              }
            );
          } catch (e) {
            self.loaded++;
            var fb2 = fallbackFactory ? fallbackFactory() : null;
            self.cache[key] = fb2;
            if (self.onProgress) self.onProgress(self.loaded, self.total);
            resolve(fb2);
          }
        });
      }

      // Immediate graceful fallback to procedural cartoon rig
      this.loaded++;
      var fallback = fallbackFactory ? fallbackFactory() : null;
      this.cache[key] = fallback;
      if (this.onProgress) this.onProgress(this.loaded, this.total);
      return Promise.resolve(fallback);
    },

    disposeAll: function () {
      this.cache = Object.create(null);
      this.loaded = 0;
      this.total = 0;
    }
  };

  global.AssetManager = AssetManager;
})(window);
