/* ============================================================================
   js/cartoon-materials.js — Gritty Cinematic PBR / Toon Dual-Style Pipeline
   ============================================================================ */
(function (global) {
  'use strict';

  // STYLE switch: 'gritty' (default cinematic PBR) | 'toon' (legacy cartoon)
  var STYLE = 'gritty';
  var LOW_QUALITY = false;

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

  function desaturateColor(col) {
    var c = new THREE.Color(col);
    var hsl = {};
    c.getHSL(hsl);
    // Re-grade toward weathered concrete, brick & gritty paint
    c.setHSL(hsl.h, hsl.s * 0.62, Math.min(0.78, hsl.l * 0.90));
    return c;
  }

  function toonMat(color, opts) {
    opts = opts || {};
    var c = STYLE === 'gritty' ? desaturateColor(color) : new THREE.Color(color);

    if (STYLE === 'gritty') {
      if (LOW_QUALITY) {
        var lcfg = { color: c };
        if (opts.map) lcfg.map = opts.map;
        if (opts.side !== undefined) lcfg.side = opts.side;
        if (opts.transparent) { lcfg.transparent = true; lcfg.opacity = opts.opacity !== undefined ? opts.opacity : 1; }
        if (opts.emissive !== undefined) { lcfg.emissive = new THREE.Color(opts.emissive); lcfg.emissiveIntensity = opts.emissiveIntensity || 0.35; }
        return new THREE.MeshLambertMaterial(lcfg);
      }
      var scfg = {
        color: c,
        roughness: opts.roughness !== undefined ? opts.roughness : 0.72,
        metalness: opts.metalness !== undefined ? opts.metalness : 0.12
      };
      if (opts.map) scfg.map = opts.map;
      if (opts.side !== undefined) scfg.side = opts.side;
      if (opts.transparent) { scfg.transparent = true; scfg.opacity = opts.opacity !== undefined ? opts.opacity : 1; }
      if (opts.emissive !== undefined) { scfg.emissive = new THREE.Color(opts.emissive); scfg.emissiveIntensity = opts.emissiveIntensity || 0.35; }
      return new THREE.MeshStandardMaterial(scfg);
    }

    var cfg = {
      color: c,
      gradientMap: opts.steps === 3 ? grad3 : grad4
    };
    if (opts.map) cfg.map = opts.map;
    if (opts.side !== undefined) cfg.side = opts.side;
    if (opts.transparent) { cfg.transparent = true; cfg.opacity = opts.opacity !== undefined ? opts.opacity : 1; }
    if (opts.emissive !== undefined) { cfg.emissive = new THREE.Color(opts.emissive); cfg.emissiveIntensity = opts.emissiveIntensity || 0.35; }
    return new THREE.MeshToonMaterial(cfg);
  }

  // Hazy golden-hour orange-teal atmospheric sky dome + real sun disc + soft cloud layers
  function createCartoonSky(scene) {
    var cv = document.createElement('canvas');
    cv.width = 32; cv.height = 256;
    var g = cv.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    if (STYLE === 'gritty') {
      gr.addColorStop(0.0, '#12263a');
      gr.addColorStop(0.35, '#2b5876');
      gr.addColorStop(0.62, '#6d8b96');
      gr.addColorStop(0.80, '#d98a54');
      gr.addColorStop(1.0, '#f0a868');
    } else {
      gr.addColorStop(0.0, '#1e88e5');
      gr.addColorStop(0.42, '#4fc3f7');
      gr.addColorStop(0.68, '#b3e5fc');
      gr.addColorStop(0.85, '#ffe0b2');
      gr.addColorStop(1.0, '#ffcc80');
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 256);
    var tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;

    var skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(820, 24, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    scene.add(skyMesh);

    // Real glowing sun disc
    var sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(22, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd180, fog: false })
    );
    scene.add(sunDisc);

    // Soft atmospheric cloud layers
    var cloudGroup = new THREE.Group();
    var cMat = new THREE.MeshLambertMaterial({ color: 0xf5e6d3, transparent: true, opacity: 0.52, fog: false });
    var puffGeo = new THREE.PlaneGeometry(1, 1);
    var clouds = [];
    for (var i = 0; i < 28; i++) {
      var m = new THREE.Mesh(puffGeo, cMat);
      var ang = (i / 28) * Math.PI * 2 + Math.random() * 0.3;
      var rad = 220 + Math.random() * 420;
      m.position.set(Math.cos(ang) * rad, 120 + Math.random() * 60, Math.sin(ang) * rad);
      m.rotation.x = Math.PI / 2;
      m.scale.set(55 + Math.random() * 75, 22 + Math.random() * 34, 1);
      cloudGroup.add(m);
      clouds.push({ g: m, spd: 1.2 + Math.random() * 2.0 });
    }
    scene.add(cloudGroup);

    return {
      skyMesh: skyMesh,
      sunDisc: sunDisc,
      cloudGroup: cloudGroup,
      cMat: cMat,
      update: function (dt, elev, rainOn, sunPos) {
        for (var i = 0; i < clouds.length; i++) {
          clouds[i].g.position.x += clouds[i].spd * dt;
          if (clouds[i].g.position.x > 650) clouds[i].g.position.x = -650;
        }
        if (sunPos) {
          sunDisc.position.copy(sunPos).normalize().multiplyScalar(760);
          sunDisc.visible = elev > -0.08 && !rainOn;
        }
        var brightness = rainOn ? 0.50 : (elev > 0.15 ? 0.96 : (elev > -0.1 ? 0.68 : 0.22));
        cMat.color.setRGB(brightness, brightness * (elev < 0.12 && !rainOn ? 0.82 : 0.96), brightness * (elev < 0.12 && !rainOn ? 0.68 : 0.94));
        skyMesh.material.color.setRGB(brightness, brightness, brightness);
      }
    };
  }

  // Gritty concrete/brick building facade texture with grime streaks & lit-ready windows
  function makeIndianFacadeTex() {
    var cv = document.createElement('canvas');
    cv.width = 128; cv.height = 256;
    var g = cv.getContext('2d');
    g.fillStyle = STYLE === 'gritty' ? '#c8c0b4' : '#fff8ec';
    g.fillRect(0, 0, 128, 256);
    // Subtle weathering & grime streaks
    g.fillStyle = 'rgba(40, 35, 30, 0.12)';
    for (var s = 0; s < 18; s++) {
      g.fillRect(Math.random() * 128, Math.random() * 180, 4 + Math.random() * 10, 40 + Math.random() * 70);
    }
    g.fillStyle = 'rgba(70, 62, 54, 0.35)';
    g.fillRect(0, 0, 128, 10);
    g.fillRect(0, 124, 128, 6);
    // Window grid
    for (var y = 22; y < 242; y += 36) {
      for (var x = 12; x < 114; x += 28) {
        g.fillStyle = '#1b2631';
        g.fillRect(x, y, 18, 22);
        g.strokeStyle = '#546e7a';
        g.lineWidth = 1.5;
        g.strokeRect(x, y, 18, 22);
      }
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeHornOkTex() {
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 96;
    var g = cv.getContext('2d');
    g.fillStyle = '#d4a838';
    g.fillRect(0, 0, 256, 96);
    g.strokeStyle = '#7f240c';
    g.lineWidth = 8;
    g.strokeRect(6, 6, 244, 84);
    g.fillStyle = '#143d18';
    g.font = '900 30px "Baloo 2", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HORN OK PLEASE', 128, 40);
    g.fillStyle = '#8e1c1c';
    g.font = '800 18px "Baloo 2", sans-serif';
    g.fillText('★ HYDERABAD AUTO ★', 128, 72);
    var tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  global.CartoonMaterials = {
    STYLE: STYLE,
    setLowQuality: function (isLow) { LOW_QUALITY = Boolean(isLow); },
    grad3: grad3,
    grad4: grad4,
    toonMat: toonMat,
    createCartoonSky: createCartoonSky,
    makeIndianFacadeTex: makeIndianFacadeTex,
    makeHornOkTex: makeHornOkTex
  };
})(window);
