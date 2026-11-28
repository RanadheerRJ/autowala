/* ============================================================================
   js/cartoon-materials.js — Stylized 3D Indian Cartoon Shading & Sky Pipeline
   ============================================================================ */
(function (global) {
  'use strict';

  function makeToonGradient(steps) {
    var cv = document.createElement('canvas');
    cv.width = steps; cv.height = 1;
    var g = cv.getContext('2d');
    for (var i = 0; i < steps; i++) {
      var v = Math.round(95 + (i / (steps - 1)) * 160);
      g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      g.fillRect(i, 0, 1, 1);
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  var grad3 = makeToonGradient(3);
  var grad4 = makeToonGradient(4);

  function toonMat(color, opts) {
    opts = opts || {};
    var cfg = {
      color: color,
      gradientMap: opts.steps === 3 ? grad3 : grad4
    };
    if (opts.map) cfg.map = opts.map;
    if (opts.side !== undefined) cfg.side = opts.side;
    if (opts.transparent) { cfg.transparent = true; cfg.opacity = opts.opacity !== undefined ? opts.opacity : 1; }
    if (opts.emissive !== undefined) { cfg.emissive = new THREE.Color(opts.emissive); cfg.emissiveIntensity = opts.emissiveIntensity || 0.35; }
    return new THREE.MeshToonMaterial(cfg);
  }

  // Stylized sky dome with warm horizon gradient
  function createCartoonSky(scene) {
    var cv = document.createElement('canvas');
    cv.width = 32; cv.height = 256;
    var g = cv.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0, '#1e88e5');
    gr.addColorStop(0.42, '#4fc3f7');
    gr.addColorStop(0.68, '#b3e5fc');
    gr.addColorStop(0.85, '#ffe0b2');
    gr.addColorStop(1.0, '#ffcc80');
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 256);
    var tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;

    var skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(820, 24, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    scene.add(skyMesh);

    // Fluffy stylized cartoon clouds
    var cloudGroup = new THREE.Group();
    var cMat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: grad3, fog: false });
    var puffGeo = new THREE.SphereGeometry(1, 10, 8);
    var clouds = [];
    for (var i = 0; i < 24; i++) {
      var cg = new THREE.Group();
      var ang = (i / 24) * Math.PI * 2 + Math.random() * 0.3;
      var rad = 240 + Math.random() * 380;
      cg.position.set(Math.cos(ang) * rad, 115 + Math.random() * 55, Math.sin(ang) * rad);
      var puffs = 3 + Math.floor(Math.random() * 3);
      for (var p = 0; p < puffs; p++) {
        var m = new THREE.Mesh(puffGeo, cMat);
        var s = 12 + Math.random() * 11;
        m.scale.set(s * 1.4, s * 0.78, s * 1.1);
        m.position.set((p - puffs / 2) * 14, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 7);
        cg.add(m);
      }
      cloudGroup.add(cg);
      clouds.push({ g: cg, spd: 1.5 + Math.random() * 2.2 });
    }
    scene.add(cloudGroup);

    return {
      skyMesh: skyMesh,
      cloudGroup: cloudGroup,
      cMat: cMat,
      update: function (dt, elev, rainOn) {
        for (var i = 0; i < clouds.length; i++) {
          clouds[i].g.position.x += clouds[i].spd * dt;
          if (clouds[i].g.position.x > 650) clouds[i].g.position.x = -650;
        }
        var brightness = rainOn ? 0.62 : (elev > 0.1 ? 1.0 : (elev > -0.1 ? 0.72 : 0.32));
        cMat.color.setRGB(brightness, brightness * (elev < 0.05 && !rainOn ? 0.88 : 1), brightness * (elev < 0.05 && !rainOn ? 0.78 : 1));
        skyMesh.material.color.setRGB(brightness, brightness, brightness);
      }
    };
  }

  // Painted Indian building facade texture (warm stucco + colorful trim + arched windows)
  function makeIndianFacadeTex() {
    var cv = document.createElement('canvas');
    cv.width = 128; cv.height = 256;
    var g = cv.getContext('2d');
    g.fillStyle = '#fff8ec';
    g.fillRect(0, 0, 128, 256);
    // Decorative horizontal cornice bands
    g.fillStyle = 'rgba(255, 145, 0, 0.28)';
    g.fillRect(0, 0, 128, 12);
    g.fillRect(0, 124, 128, 8);
    // Arched Indian windows with shutters
    for (var y = 24; y < 240; y += 44) {
      for (var x = 14; x < 114; x += 36) {
        g.fillStyle = '#2c3e50';
        g.beginPath();
        g.arc(x + 11, y + 10, 11, Math.PI, 0);
        g.lineTo(x + 22, y + 28);
        g.lineTo(x, y + 28);
        g.closePath();
        g.fill();
        g.strokeStyle = '#ffd54f';
        g.lineWidth = 2;
        g.stroke();
      }
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // Back plate "HORN OK PLEASE" texture
  function makeHornOkTex() {
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 96;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffd54f';
    g.fillRect(0, 0, 256, 96);
    g.strokeStyle = '#d84315';
    g.lineWidth = 8;
    g.strokeRect(6, 6, 244, 84);
    g.fillStyle = '#1b5e20';
    g.font = '900 30px "Baloo 2", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HORN OK PLEASE', 128, 40);
    g.fillStyle = '#c62828';
    g.font = '800 18px "Baloo 2", sans-serif';
    g.fillText('★ HYDERABAD AUTO ★', 128, 72);
    var tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  global.CartoonMaterials = {
    grad3: grad3,
    grad4: grad4,
    toonMat: toonMat,
    createCartoonSky: createCartoonSky,
    makeIndianFacadeTex: makeIndianFacadeTex,
    makeHornOkTex: makeHornOkTex
  };
})(window);
