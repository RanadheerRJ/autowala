/* ============================================================================
   js/cartoon-characters.js — Realistic Human-Proportioned 3D Character Rigs
   ~7.5-head anatomy, articulated elbows/knees, natural face, hair & skin tones.
   Keeps the CartoonCharacter API used by character-manager, cartoon-auto,
   and the game loop: update / setColors / setExpression / dispose.
   ============================================================================ */
(function (global) {
  'use strict';

  var CM = global.CartoonMaterials;

  // Shared geometries for zero-allocation reuse (realistic human proportions)
  var GEO = {
    head: new THREE.SphereGeometry(0.115, 18, 14),
    chin: new THREE.SphereGeometry(0.052, 10, 8),
    ear: new THREE.SphereGeometry(0.033, 8, 6),
    eyeWhite: new THREE.SphereGeometry(0.023, 10, 8),
    pupil: new THREE.SphereGeometry(0.0115, 8, 6),
    nose: new THREE.BoxGeometry(0.03, 0.055, 0.038),
    mouth: new THREE.BoxGeometry(0.062, 0.014, 0.02),
    brow: new THREE.BoxGeometry(0.056, 0.015, 0.018),
    stache: new THREE.BoxGeometry(0.055, 0.016, 0.024),
    neck: new THREE.CylinderGeometry(0.052, 0.062, 0.13, 10),
    torso: new THREE.CylinderGeometry(0.15, 0.205, 0.5, 14),
    pelvis: new THREE.CylinderGeometry(0.158, 0.145, 0.2, 14),
    shoulder: new THREE.SphereGeometry(0.072, 10, 8),
    collar: new THREE.TorusGeometry(0.075, 0.022, 8, 14),
    upperArm: new THREE.CylinderGeometry(0.058, 0.05, 0.27, 10),
    forearm: new THREE.CylinderGeometry(0.047, 0.038, 0.25, 10),
    hand: new THREE.BoxGeometry(0.068, 0.105, 0.048),
    thigh: new THREE.CylinderGeometry(0.088, 0.072, 0.31, 10),
    calf: new THREE.CylinderGeometry(0.07, 0.052, 0.26, 10),
    shoe: new THREE.BoxGeometry(0.098, 0.075, 0.235),
    hair: new THREE.SphereGeometry(0.1215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    hairLong: new THREE.SphereGeometry(0.123, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.66),
    bun: new THREE.SphereGeometry(0.078, 10, 8),
    turban: new THREE.TorusGeometry(0.108, 0.052, 10, 16),
    turbanTop: new THREE.SphereGeometry(0.1, 12, 10),
    cap: new THREE.CylinderGeometry(0.122, 0.128, 0.08, 12),
    capBrim: new THREE.BoxGeometry(0.17, 0.016, 0.085)
  };

  // Realistic skin, hair & clothing palettes
  var SKIN_TONES = [0xf0c8a0, 0xe0ac78, 0xc98f5f, 0xb0764a, 0x96603c];
  var HAIR_TONES = [0x1c1917, 0x241c15, 0x2e2119, 0x12100e];
  var KURTA_COLORS = [0xff7043, 0xffca28, 0x26c6da, 0xec407a, 0x66bb6a, 0xab47bc, 0x42a5f5];
  var PANT_COLORS = [0xfff8e1, 0x37474f, 0x5d4037, 0x1e88e5, 0xf5f5f5];

  function CartoonCharacter(opts) {
    opts = opts || {};
    var skin = opts.skin || SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
    var shirt = opts.shirt || KURTA_COLORS[Math.floor(Math.random() * KURTA_COLORS.length)];
    var pants = opts.pants || PANT_COLORS[Math.floor(Math.random() * PANT_COLORS.length)];
    var hairCol = opts.hair || HAIR_TONES[Math.floor(Math.random() * HAIR_TONES.length)];
    var role = opts.role || 'citizen'; // 'citizen' | 'driver' | 'police'

    this.group = new THREE.Group();
    this.root = new THREE.Group();
    this.group.add(this.root);

    var mSkin = CM.toonMat(skin);
    var mShirt = CM.toonMat(shirt);
    var mPants = CM.toonMat(pants);
    var mHair = CM.toonMat(hairCol, { steps: 3 });
    var mWhite = CM.toonMat(0xf5f2ee, { steps: 3 });
    var mPupil = CM.toonMat(0x171310, { steps: 3 });
    var mLip = CM.toonMat(0x8d5b52, { steps: 3 });
    var mShoe = CM.toonMat(0x2b2422, { steps: 3 });
    this.mShirt = mShirt;
    this.mPants = mPants;

    /* ---------- Legs (hip pivots at 0.72 — matches seated poses in the auto) */
    this.kneeL = new THREE.Group();
    this.kneeR = new THREE.Group();
    this.legL = new THREE.Group();
    this.legR = new THREE.Group();

    function buildLeg(leg, knee, side) {
      leg.position.set(0.105 * side, 0.72, 0);
      var thigh = new THREE.Mesh(GEO.thigh, mPants);
      thigh.position.y = -0.155;
      leg.add(thigh);
      knee.position.y = -0.31;
      var calf = new THREE.Mesh(GEO.calf, mPants);
      calf.position.y = -0.13;
      knee.add(calf);
      var shoe = new THREE.Mesh(GEO.shoe, mShoe);
      shoe.position.set(0, -0.295, 0.055);
      knee.add(shoe);
      leg.add(knee);
    }
    buildLeg(this.legL, this.kneeL, -1);
    buildLeg(this.legR, this.kneeR, 1);
    this.root.add(this.legL);
    this.root.add(this.legR);

    /* ---------- Torso (waist pivot at 0.78) */
    this.torsoPivot = new THREE.Group();
    this.torsoPivot.position.y = 0.78;
    this.root.add(this.torsoPivot);

    var pelvis = new THREE.Mesh(GEO.pelvis, mPants);
    pelvis.position.y = 0.025;
    this.torsoPivot.add(pelvis);

    var torso = new THREE.Mesh(GEO.torso, mShirt);
    torso.position.y = 0.32;
    this.torsoPivot.add(torso);

    // Shoulder caps + shirt collar for a clothed silhouette
    [-1, 1].forEach(function (side) {
      var sh = new THREE.Mesh(GEO.shoulder, mShirt);
      sh.position.set(0.208 * side, 0.545, 0);
      this.torsoPivot.add(sh);
    }, this);
    var collar = new THREE.Mesh(GEO.collar, mShirt);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.575;
    this.torsoPivot.add(collar);

    /* ---------- Head (pivot at 1.40 world ≈ 7.5-head proportions) */
    this.headPivot = new THREE.Group();
    this.headPivot.position.y = 0.62;
    this.torsoPivot.add(this.headPivot);

    var neck = new THREE.Mesh(GEO.neck, mSkin);
    neck.position.y = 0.05;
    this.headPivot.add(neck);

    var head = new THREE.Mesh(GEO.head, mSkin);
    head.scale.set(0.9, 1.1, 0.97);
    head.position.y = 0.215;
    this.headPivot.add(head);

    var chin = new THREE.Mesh(GEO.chin, mSkin);
    chin.scale.set(0.88, 0.72, 0.82);
    chin.position.set(0, 0.128, 0.055);
    this.headPivot.add(chin);

    // Ears
    [-1, 1].forEach(function (side) {
      var ear = new THREE.Mesh(GEO.ear, mSkin);
      ear.scale.set(0.48, 1, 0.8);
      ear.position.set(0.108 * side, 0.21, -0.012);
      this.headPivot.add(ear);
    }, this);

    // Eyes with blink scaling (whites + pupils)
    this.eyes = [];
    [-0.052, 0.052].forEach(function (ex) {
      var eyeG = new THREE.Group();
      eyeG.position.set(ex, 0.238, 0.092);
      var ew = new THREE.Mesh(GEO.eyeWhite, mWhite);
      ew.scale.set(1.05, 0.9, 0.7);
      var ep = new THREE.Mesh(GEO.pupil, mPupil);
      ep.position.set(0, 0, 0.0155);
      eyeG.add(ew); eyeG.add(ep);
      this.headPivot.add(eyeG);
      this.eyes.push(eyeG);
    }, this);

    // Eyebrows & mouth (expression handles)
    this.browL = new THREE.Mesh(GEO.brow, mHair);
    this.browL.position.set(-0.052, 0.284, 0.098);
    this.headPivot.add(this.browL);
    this.browR = new THREE.Mesh(GEO.brow, mHair);
    this.browR.position.set(0.052, 0.284, 0.098);
    this.headPivot.add(this.browR);

    this.mouth = new THREE.Mesh(GEO.mouth, mLip);
    this.mouth.position.set(0, 0.138, 0.098);
    this.headPivot.add(this.mouth);
    this.expression = 'neutral';

    // Nose
    var nose = new THREE.Mesh(GEO.nose, mSkin);
    nose.position.set(0, 0.192, 0.105);
    this.headPivot.add(nose);

    /* ---------- Hair / headwear by role & options */
    if (role === 'police') {
      var cap = new THREE.Mesh(GEO.cap, CM.toonMat(0x8d6e63));
      cap.position.y = 0.335;
      this.headPivot.add(cap);
      var brim = new THREE.Mesh(GEO.capBrim, mHair);
      brim.position.set(0, 0.297, 0.098);
      brim.rotation.x = 0.12;
      this.headPivot.add(brim);
      var st = new THREE.Mesh(GEO.stache, mHair);
      st.position.set(0, 0.159, 0.099);
      this.headPivot.add(st);
    } else if (role === 'driver') {
      var hCap = new THREE.Mesh(GEO.hair, mHair);
      hCap.scale.set(1.01, 1.07, 1.05);
      hCap.position.y = 0.228;
      this.headPivot.add(hCap);
      var st2 = new THREE.Mesh(GEO.stache, mHair);
      st2.position.set(0, 0.159, 0.099);
      this.headPivot.add(st2);
    } else if (opts.turban) {
      var mTurban = CM.toonMat(opts.turbanColor || 0xff9100);
      var tb = new THREE.Mesh(GEO.turban, mTurban);
      tb.rotation.x = Math.PI / 2;
      tb.position.y = 0.318;
      this.headPivot.add(tb);
      var tt = new THREE.Mesh(GEO.turbanTop, mTurban);
      tt.scale.set(1, 0.72, 1);
      tt.position.y = 0.352;
      this.headPivot.add(tt);
    } else if (opts.bun) {
      var hLong = new THREE.Mesh(GEO.hairLong, mHair);
      hLong.scale.set(1.01, 1.05, 1.05);
      hLong.position.y = 0.222;
      this.headPivot.add(hLong);
      var bun = new THREE.Mesh(GEO.bun, mHair);
      bun.position.set(0, 0.245, -0.135);
      this.headPivot.add(bun);
    } else {
      var hC = new THREE.Mesh(GEO.hair, mHair);
      hC.scale.set(1.01, 1.07, 1.05);
      hC.position.y = 0.228;
      this.headPivot.add(hC);
    }

    /* ---------- Arms (shoulder pivots at 1.305 world) */
    this.elbowL = new THREE.Group();
    this.elbowR = new THREE.Group();
    this.armL = new THREE.Group();
    this.armR = new THREE.Group();

    function buildArm(arm, elbow, side) {
      arm.position.set(0.222 * side, 0.525, 0);
      var upper = new THREE.Mesh(GEO.upperArm, mShirt);
      upper.position.y = -0.135;
      arm.add(upper);
      elbow.position.y = -0.27;
      var fore = new THREE.Mesh(GEO.forearm, mSkin);
      fore.position.y = -0.125;
      elbow.add(fore);
      var hand = new THREE.Mesh(GEO.hand, mSkin);
      hand.position.y = -0.305;
      elbow.add(hand);
      arm.add(elbow);
    }
    buildArm(this.armL, this.elbowL, -1);
    buildArm(this.armR, this.elbowR, 1);
    this.torsoPivot.add(this.armL);
    this.torsoPivot.add(this.armR);

    this.blinkT = 1.5 + Math.random() * 3.0;
    this.phase = Math.random() * Math.PI * 2;
    this.state = 'idle';
  }

  CartoonCharacter.prototype.setColors = function (shirtHex, pantsHex) {
    // Allows reusing a character instance for different passengers
    if (this.mShirt && shirtHex !== undefined && shirtHex !== null) this.mShirt.color.setHex(shirtHex);
    if (this.mPants && pantsHex !== undefined && pantsHex !== null) this.mPants.color.setHex(pantsHex);
  };

  CartoonCharacter.prototype.setExpression = function (expr) {
    this.expression = expr || 'neutral';
    if (!this.mouth || !this.browL) return;
    if (expr === 'surprised') {
      this.browL.position.y = 0.303; this.browR.position.y = 0.303;
      this.mouth.scale.set(0.85, 3.4, 1);
    } else if (expr === 'happy') {
      this.browL.position.y = 0.291; this.browR.position.y = 0.291;
      this.mouth.scale.set(1.22, 1.9, 1);
    } else {
      this.browL.position.y = 0.284; this.browR.position.y = 0.284;
      this.mouth.scale.set(1, 1, 1);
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
    this.kneeL.rotation.x = 0.06; this.kneeR.rotation.x = 0.06;
    this.elbowL.rotation.x = -0.14; this.elbowR.rotation.x = -0.14;

    if (state === 'idle') {
      var br = Math.sin(t * 2.8 + this.phase);
      this.torsoPivot.position.y = 0.78 + br * 0.012;
      this.headPivot.rotation.y = Math.sin(t * 1.1 + this.phase) * 0.18;
      this.armL.rotation.set(0, 0, 0.10 + br * 0.025);
      this.armR.rotation.set(0, 0, -0.10 - br * 0.025);
      this.legL.rotation.x = 0;
      this.legR.rotation.x = 0;
    } else if (state === 'wave') {
      var w = Math.sin(t * 9.5);
      this.torsoPivot.position.y = 0.78 + Math.abs(Math.sin(t * 4.5)) * 0.035;
      this.headPivot.rotation.z = Math.sin(t * 4.5) * 0.08;
      this.armR.rotation.set(0, 0, -2.45 + w * 0.38);
      this.elbowR.rotation.x = -0.35 + w * 0.30;
      this.armL.rotation.set(0, 0, 0.14);
      this.legL.rotation.x = 0;
      this.legR.rotation.x = 0;
    } else if (state === 'walk' || state === 'run') {
      var freq = state === 'run' ? 12.5 : 7.5;
      var amp = state === 'run' ? 0.85 : 0.52;
      var sw = Math.sin(t * freq + this.phase);
      this.root.position.y = Math.abs(sw) * (state === 'run' ? 0.12 : 0.05);
      this.torsoPivot.rotation.x = state === 'run' ? 0.14 : 0.04;
      this.torsoPivot.rotation.y = sw * 0.10;
      this.legL.rotation.x = sw * amp;
      this.legR.rotation.x = -sw * amp;
      // Knees bend through the swing phase
      this.kneeL.rotation.x = 0.10 + Math.max(0, Math.sin(t * freq + this.phase - 1.15)) * (0.45 + amp * 0.75);
      this.kneeR.rotation.x = 0.10 + Math.max(0, Math.sin(t * freq + this.phase - 1.15 + Math.PI)) * (0.45 + amp * 0.75);
      this.armL.rotation.set(-sw * amp * 0.85, 0, 0.10);
      this.armR.rotation.set(sw * amp * 0.85, 0, -0.10);
      this.elbowL.rotation.x = -0.22 - Math.max(0, -sw) * amp * 0.5;
      this.elbowR.rotation.x = -0.22 - Math.max(0, sw) * amp * 0.5;
      this.headPivot.rotation.x = state === 'run' ? 0.06 : 0;
    } else if (state === 'jump') {
      this.root.position.y = Math.max(0, extra) * 0.65;
      this.armL.rotation.set(0, 0, 2.35);
      this.armR.rotation.set(0, 0, -2.35);
      this.elbowL.rotation.x = -0.35;
      this.elbowR.rotation.x = -0.35;
      this.legL.rotation.x = -0.38;
      this.legR.rotation.x = 0.38;
      this.kneeL.rotation.x = 0.65;
      this.kneeR.rotation.x = 0.35;
    } else if (state === 'sit') {
      // Seated inside the auto-rickshaw
      this.root.position.y = -0.24;
      this.legL.rotation.x = -1.32;
      this.legR.rotation.x = -1.32;
      this.kneeL.rotation.x = 1.18;
      this.kneeR.rotation.x = 1.18;
      this.torsoPivot.rotation.z = extra * 0.16; // sway with vehicle turn
      this.headPivot.rotation.y = Math.sin(t * 1.8) * 0.25;
      this.armL.rotation.set(-0.55, 0, 0.15);
      this.armR.rotation.set(-0.55, 0, -0.15);
      this.elbowL.rotation.x = -0.85;
      this.elbowR.rotation.x = -0.85;
    } else if (state === 'talk') {
      var tk = Math.sin(t * 14 + this.phase);
      this.torsoPivot.position.y = 0.78 + Math.sin(t * 3) * 0.012;
      this.headPivot.rotation.x = Math.sin(t * 5) * 0.12;
      this.headPivot.rotation.y = Math.sin(t * 2.5) * 0.2;
      this.armL.rotation.set(-0.42 + Math.sin(t * 6) * 0.22, 0, 0.12);
      this.armR.rotation.set(-0.52 - Math.sin(t * 6) * 0.22, 0, -0.12);
      this.elbowL.rotation.x = -0.75 + Math.sin(t * 6) * 0.18;
      this.elbowR.rotation.x = -0.80 - Math.sin(t * 6) * 0.18;
      this.legL.rotation.x = 0;
      this.legR.rotation.x = 0;
      if (this.mouth) this.mouth.scale.set(1, 0.8 + Math.abs(tk) * 5.2, 1);
    } else if (state === 'drive') {
      // Driver holding the auto-rickshaw handlebars
      this.root.position.y = -0.26;
      this.legL.rotation.x = -1.28;
      this.legR.rotation.x = -1.28;
      this.kneeL.rotation.x = 1.12;
      this.kneeR.rotation.x = 1.12;
      this.armL.rotation.set(-1.02, 0, 0.11);
      this.armR.rotation.set(-1.02, 0, -0.11);
      this.elbowL.rotation.x = -0.92;
      this.elbowR.rotation.x = -0.92;
      this.torsoPivot.rotation.y = extra * 0.22;
      this.headPivot.rotation.y = extra * 0.35;
    }
  };

  global.CartoonCharacter = CartoonCharacter;
})(window);
