/* ============================================================================
   js/cartoon-characters.js — Original Expressive 3D Indian Cartoon Characters
   ============================================================================ */
(function (global) {
  'use strict';

  var CM = global.CartoonMaterials;

  // Shared geometries for zero-allocation reuse (realistic-stylised proportions)
  var GEO = {
    head: new THREE.SphereGeometry(0.22, 14, 12),
    eyeWhite: new THREE.SphereGeometry(0.044, 8, 8),
    pupil: new THREE.SphereGeometry(0.024, 8, 8),
    nose: new THREE.SphereGeometry(0.032, 8, 6),
    torso: new THREE.CylinderGeometry(0.22, 0.24, 0.68, 12),
    hip: new THREE.SphereGeometry(0.23, 10, 8),
    limb: new THREE.CylinderGeometry(0.068, 0.056, 0.52, 8),
    hand: new THREE.SphereGeometry(0.062, 8, 8),
    foot: new THREE.SphereGeometry(0.082, 8, 6),
    turban: new THREE.TorusGeometry(0.19, 0.08, 8, 14),
    hairCap: new THREE.SphereGeometry(0.232, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    bun: new THREE.SphereGeometry(0.09, 8, 8),
    stache: new THREE.BoxGeometry(0.14, 0.032, 0.04),
    brow: new THREE.BoxGeometry(0.072, 0.018, 0.025),
    mouth: new THREE.SphereGeometry(0.035, 8, 6),
    cap: new THREE.CylinderGeometry(0.22, 0.20, 0.12, 12),
    capBrim: new THREE.BoxGeometry(0.26, 0.026, 0.18)
  };

  var SKIN_TONES = [0xd49464, 0xc68652, 0xb87544, 0xe0a578];
  var KURTA_COLORS = [0xff7043, 0xffca28, 0x26c6da, 0xec407a, 0x66bb6a, 0xab47bc, 0x42a5f5];
  var PANT_COLORS = [0xfff8e1, 0x37474f, 0x5d4037, 0x1e88e5, 0xf5f5f5];

  function CartoonCharacter(opts) {
    opts = opts || {};
    var skin = opts.skin || SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
    var shirt = opts.shirt || KURTA_COLORS[Math.floor(Math.random() * KURTA_COLORS.length)];
    var pants = opts.pants || PANT_COLORS[Math.floor(Math.random() * PANT_COLORS.length)];
    var role = opts.role || 'citizen'; // 'citizen' | 'driver' | 'police'

    this.group = new THREE.Group();
    this.root = new THREE.Group();
    this.group.add(this.root);

    var mSkin = CM.toonMat(skin);
    var mShirt = CM.toonMat(shirt);
    var mPants = CM.toonMat(pants);
    var mHair = CM.toonMat(0x1c1917, { steps: 3 });
    var mWhite = CM.toonMat(0xffffff, { steps: 3 });

    // Torso & Hips
    this.torsoPivot = new THREE.Group();
    this.torsoPivot.position.y = 0.78;
    this.root.add(this.torsoPivot);

    var torso = new THREE.Mesh(GEO.torso, mShirt);
    torso.position.y = 0.26;
    this.torsoPivot.add(torso);

    var hip = new THREE.Mesh(GEO.hip, mPants);
    hip.scale.set(1, 0.65, 0.9);
    hip.position.y = -0.02;
    this.torsoPivot.add(hip);

    // Expressive Rounded Cartoon Head
    this.headPivot = new THREE.Group();
    this.headPivot.position.y = 0.72;
    this.torsoPivot.add(this.headPivot);

    var head = new THREE.Mesh(GEO.head, mSkin);
    head.scale.set(1.0, 1.05, 0.98);
    head.position.y = 0.16;
    this.headPivot.add(head);

    // Eyes with blink scaling
    this.eyes = [];
    [-0.105, 0.105].forEach(function (ex) {
      var eyeG = new THREE.Group();
      eyeG.position.set(ex, 0.20, 0.25);
      var ew = new THREE.Mesh(GEO.eyeWhite, mWhite);
      var ep = new THREE.Mesh(GEO.pupil, mHair);
      ep.position.set(0, 0, 0.045);
      eyeG.add(ew); eyeG.add(ep);
      this.headPivot.add(eyeG);
      this.eyes.push(eyeG);
    }, this);

    // Nose
    var nose = new THREE.Mesh(GEO.nose, mSkin);
    nose.position.set(0, 0.14, 0.29);
    this.headPivot.add(nose);

    // Expressive eyebrows & mouth
    this.browL = new THREE.Mesh(GEO.brow, mHair);
    this.browL.position.set(-0.105, 0.285, 0.27);
    this.headPivot.add(this.browL);
    this.browR = new THREE.Mesh(GEO.brow, mHair);
    this.browR.position.set(0.105, 0.285, 0.27);
    this.headPivot.add(this.browR);

    this.mouth = new THREE.Mesh(GEO.mouth, CM.toonMat(0x880e4f, { steps: 3 }));
    this.mouth.scale.set(1.3, 0.45, 0.4);
    this.mouth.position.set(0, 0.055, 0.275);
    this.headPivot.add(this.mouth);
    this.expression = 'neutral';

    // Hair / Turban / Police Cap / Mustache
    if (role === 'police') {
      var cap = new THREE.Mesh(GEO.cap, CM.toonMat(0x8d6e63));
      cap.position.set(0, 0.42, 0);
      this.headPivot.add(cap);
      var brim = new THREE.Mesh(GEO.capBrim, mHair);
      brim.position.set(0, 0.36, 0.18);
      this.headPivot.add(brim);
      var st = new THREE.Mesh(GEO.stache, mHair);
      st.position.set(0, 0.07, 0.28);
      this.headPivot.add(st);
    } else if (role === 'driver') {
      var hCap = new THREE.Mesh(GEO.hairCap, mHair);
      hCap.position.set(0, 0.19, 0);
      this.headPivot.add(hCap);
      var st2 = new THREE.Mesh(GEO.stache, mHair);
      st2.position.set(0, 0.07, 0.28);
      this.headPivot.add(st2);
    } else {
      var hCap2 = new THREE.Mesh(GEO.hairCap, mHair);
      hCap2.position.set(0, 0.19, 0);
      this.headPivot.add(hCap2);
      if (opts.turban) {
        var tb = new THREE.Mesh(GEO.turban, CM.toonMat(opts.turbanColor || 0xff9100));
        tb.rotation.x = Math.PI / 2;
        tb.position.set(0, 0.37, 0);
        this.headPivot.add(tb);
      } else if (opts.bun) {
        var bun = new THREE.Mesh(GEO.bun, mHair);
        bun.position.set(0, 0.22, -0.30);
        this.headPivot.add(bun);
      }
    }

    // Articulated Arms
    this.armL = new THREE.Group();
    this.armL.position.set(-0.31, 0.50, 0);
    var armLM = new THREE.Mesh(GEO.limb, mShirt);
    armLM.position.y = -0.20;
    var handL = new THREE.Mesh(GEO.hand, mSkin);
    handL.position.y = -0.44;
    this.armL.add(armLM); this.armL.add(handL);
    this.torsoPivot.add(this.armL);

    this.armR = new THREE.Group();
    this.armR.position.set(0.31, 0.50, 0);
    var armRM = new THREE.Mesh(GEO.limb, mShirt);
    armRM.position.y = -0.20;
    var handR = new THREE.Mesh(GEO.hand, mSkin);
    handR.position.y = -0.44;
    this.armR.add(armRM); this.armR.add(handR);
    this.torsoPivot.add(this.armR);

    // Articulated Legs
    this.legL = new THREE.Group();
    this.legL.position.set(-0.13, 0.72, 0);
    var legLM = new THREE.Mesh(GEO.limb, mPants);
    legLM.position.y = -0.24;
    var footL = new THREE.Mesh(GEO.foot, mHair);
    footL.scale.set(0.9, 0.65, 1.35);
    footL.position.set(0, -0.48, 0.05);
    this.legL.add(legLM); this.legL.add(footL);
    this.root.add(this.legL);

    this.legR = new THREE.Group();
    this.legR.position.set(0.13, 0.72, 0);
    var legRM = new THREE.Mesh(GEO.limb, mPants);
    legRM.position.y = -0.24;
    var footR = new THREE.Mesh(GEO.foot, mHair);
    footR.scale.set(0.9, 0.65, 1.35);
    footR.position.set(0, -0.48, 0.05);
    this.legR.add(legRM); this.legR.add(footR);
    this.root.add(this.legR);

    this.blinkT = 1.5 + Math.random() * 3.0;
    this.phase = Math.random() * Math.PI * 2;
    this.state = 'idle';
  }

  CartoonCharacter.prototype.setColors = function (shirtHex, pantsHex) {
    // Allows reusing a character instance for different passengers
    if (this.torsoPivot.children[0]) this.torsoPivot.children[0].material.color.setHex(shirtHex);
    if (this.armL.children[0]) this.armL.children[0].material.color.setHex(shirtHex);
    if (this.armR.children[0]) this.armR.children[0].material.color.setHex(shirtHex);
    if (pantsHex && this.legL.children[0]) {
      this.legL.children[0].material.color.setHex(pantsHex);
      this.legR.children[0].material.color.setHex(pantsHex);
    }
  };

  CartoonCharacter.prototype.setExpression = function (expr) {
    this.expression = expr || 'neutral';
    if (!this.mouth || !this.browL) return;
    if (expr === 'surprised') {
      this.browL.position.y = 0.315; this.browR.position.y = 0.315;
      this.mouth.scale.set(0.85, 1.15, 0.5);
    } else if (expr === 'happy') {
      this.browL.position.y = 0.295; this.browR.position.y = 0.295;
      this.mouth.scale.set(1.45, 0.55, 0.4);
    } else {
      this.browL.position.y = 0.285; this.browR.position.y = 0.285;
      this.mouth.scale.set(1.2, 0.42, 0.4);
    }
  };

  CartoonCharacter.prototype.dispose = function () {
    // Shared geometries are kept; dispose per-instance materials safely
    this.group.traverse(function (obj) {
      if (obj.isMesh && obj.material && obj.material.dispose) {
        obj.material.dispose();
      }
    });
  };

  CartoonCharacter.prototype.update = function (dt, t, state, extra) {
    state = state || this.state;
    extra = extra || 0;

    // Blinking animation
    this.blinkT -= dt;
    var eyeScaleY = 1;
    if (this.blinkT <= 0) {
      if (this.blinkT > -0.12) eyeScaleY = 0.12;
      else this.blinkT = 2.2 + Math.random() * 3.0;
    }
    this.eyes[0].scale.y = eyeScaleY;
    this.eyes[1].scale.y = eyeScaleY;

    // Reset defaults
    this.root.position.y = 0;
    this.torsoPivot.rotation.set(0, 0, 0);
    this.headPivot.rotation.set(0, 0, 0);

    if (state === 'idle') {
      var br = Math.sin(t * 2.8 + this.phase);
      this.torsoPivot.position.y = 0.78 + br * 0.018;
      this.headPivot.rotation.y = Math.sin(t * 1.1 + this.phase) * 0.18;
      this.armL.rotation.set(0, 0, 0.12 + br * 0.03);
      this.armR.rotation.set(0, 0, -0.12 - br * 0.03);
      this.legL.rotation.x = 0;
      this.legR.rotation.x = 0;
    } else if (state === 'wave') {
      var w = Math.sin(t * 9.5);
      this.torsoPivot.position.y = 0.78 + Math.abs(Math.sin(t * 4.5)) * 0.04;
      this.headPivot.rotation.z = Math.sin(t * 4.5) * 0.08;
      this.armR.rotation.set(0, 0, -2.55 + w * 0.42);
      this.armL.rotation.set(0, 0, 0.18);
      this.legL.rotation.x = 0;
      this.legR.rotation.x = 0;
    } else if (state === 'walk' || state === 'run') {
      var freq = state === 'run' ? 12.5 : 7.5;
      var amp = state === 'run' ? 0.85 : 0.52;
      var sw = Math.sin(t * freq + this.phase);
      this.root.position.y = Math.abs(sw) * (state === 'run' ? 0.14 : 0.06);
      this.torsoPivot.rotation.x = state === 'run' ? 0.16 : 0.05;
      this.torsoPivot.rotation.y = sw * 0.12;
      this.legL.rotation.x = sw * amp;
      this.legR.rotation.x = -sw * amp;
      this.armL.rotation.set(-sw * amp * 0.9, 0, 0.12);
      this.armR.rotation.set(sw * amp * 0.9, 0, -0.12);
    } else if (state === 'jump') {
      this.root.position.y = Math.max(0, extra) * 0.65;
      this.armL.rotation.set(0, 0, 2.4);
      this.armR.rotation.set(0, 0, -2.4);
      this.legL.rotation.x = -0.35;
      this.legR.rotation.x = 0.35;
    } else if (state === 'sit') {
      // Seated inside the auto-rickshaw
      this.root.position.y = -0.28;
      this.legL.rotation.x = -1.42;
      this.legR.rotation.x = -1.42;
      this.torsoPivot.rotation.z = extra * 0.16; // sway with vehicle turn
      this.headPivot.rotation.y = Math.sin(t * 1.8) * 0.25;
      this.armL.rotation.set(-0.65, 0, 0.15);
      this.armR.rotation.set(-0.65, 0, -0.15);
    } else if (state === 'talk') {
      var tk = Math.sin(t * 14 + this.phase);
      this.torsoPivot.position.y = 0.78 + Math.sin(t * 3) * 0.015;
      this.headPivot.rotation.x = Math.sin(t * 5) * 0.12;
      this.headPivot.rotation.y = Math.sin(t * 2.5) * 0.2;
      this.armL.rotation.set(-0.55 + Math.sin(t * 6) * 0.25, 0, 0.2);
      this.armR.rotation.set(-0.65 - Math.sin(t * 6) * 0.25, 0, -0.2);
      this.legL.rotation.x = 0;
      this.legR.rotation.x = 0;
      if (this.mouth) this.mouth.scale.set(1.1, 0.45 + Math.abs(tk) * 0.75, 0.45);
    } else if (state === 'drive') {
      // Driver holding the auto-rickshaw handlebars
      this.root.position.y = -0.26;
      this.legL.rotation.x = -1.35;
      this.legR.rotation.x = -1.35;
      this.armL.rotation.set(-1.15, 0, 0.12);
      this.armR.rotation.set(-1.15, 0, -0.12);
      this.torsoPivot.rotation.y = extra * 0.22;
      this.headPivot.rotation.y = extra * 0.35;
    }
  };

  global.CartoonCharacter = CartoonCharacter;
})(window);
