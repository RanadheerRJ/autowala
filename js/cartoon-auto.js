/* ============================================================================
   js/cartoon-auto.js — Detailed Stylized 3D Indian Cartoon Auto-Rickshaw
   ============================================================================ */
(function (global) {
  'use strict';

  var CM = global.CartoonMaterials;

  function buildCartoonAuto(shadowTex) {
    var group = new THREE.Group();
    var bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    var mTeal = CM.toonMat(0x00bfa5);
    var mDeepTeal = CM.toonMat(0x00897b);
    var mYellow = CM.toonMat(0xffd54f);
    var mCream = CM.toonMat(0xfff8e1);
    var mChrome = CM.toonMat(0xeceff1, { steps: 3 });
    var mTire = CM.toonMat(0x212121, { steps: 3 });
    var mGlass = new THREE.MeshToonMaterial({ color: 0xb3e5fc, transparent: true, opacity: 0.48, gradientMap: CM.grad3 });

    // Lower rounded body tub + yellow waistband
    var chassis = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.82, 2.55), mTeal);
    chassis.position.set(0, 0.74, -0.05);
    bodyGroup.add(chassis);

    var band = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.22, 2.60), mYellow);
    band.position.set(0, 0.96, -0.05);
    bodyGroup.add(band);

    // Rounded front cowl / nose
    var nose = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.95, 12), mDeepTeal);
    nose.position.set(0, 0.82, 1.28);
    bodyGroup.add(nose);

    // Chrome front bumper
    var bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.56, 8), mChrome);
    bumper.rotation.z = Math.PI / 2;
    bumper.position.set(0, 0.36, 1.88);
    bodyGroup.add(bumper);

    // Windshield frame + tinted glass
    var wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.78, 0.08), mYellow);
    wFrame.position.set(0, 1.62, 1.12);
    wFrame.rotation.x = -0.14;
    bodyGroup.add(wFrame);
    var glass = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.62, 0.10), mGlass);
    glass.position.set(0, 1.62, 1.12);
    glass.rotation.x = -0.14;
    bodyGroup.add(glass);

    // Ribbed curved cartoon canopy roof
    var roof = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 2.48, 12, 1, false, 0, Math.PI), mCream);
    roof.rotation.z = Math.PI / 2;
    roof.rotation.y = Math.PI / 2;
    roof.scale.set(1, 0.42, 0.94);
    roof.position.set(0, 2.02, -0.08);
    bodyGroup.add(roof);

    var roofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.10, 2.46), mYellow);
    roofTrim.position.set(0, 2.02, -0.08);
    bodyGroup.add(roofTrim);

    // 4 Support pillars
    [[-0.68, 1.02], [0.68, 1.02], [-0.68, -1.18], [0.68, -1.18]].forEach(function (c) {
      var pil = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.08, 8), mDeepTeal);
      pil.position.set(c[0], 1.54, c[1]);
      bodyGroup.add(pil);
    });

    // Interior seats (driver + rear passenger bench) + dashboard & fare meter
    var seatMat = CM.toonMat(0x5d4037);
    var dSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.48), seatMat);
    dSeat.position.set(0, 0.88, 0.55);
    bodyGroup.add(dSeat);
    var dash = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.34), CM.toonMat(0x263238, { steps: 3 }));
    dash.position.set(0, 1.18, 1.02);
    bodyGroup.add(dash);
    var meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.20, 0.16), mYellow);
    meterBox.position.set(0.46, 1.36, 1.02);
    bodyGroup.add(meterBox);
    var meterLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0x00e676 }));
    meterLed.position.set(0.46, 1.36, 0.93);
    bodyGroup.add(meterLed);
    [-0.78, 0.78].forEach(function (mx) {
      var mir = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.06), mChrome);
      mir.position.set(mx, 1.48, 1.08);
      bodyGroup.add(mir);
    });
    var pBench = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.58), seatMat);
    pBench.position.set(0, 0.90, -0.68);
    bodyGroup.add(pBench);
    var pBack = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.65, 0.14), seatMat);
    pBack.position.set(0, 1.28, -0.96);
    bodyGroup.add(pBack);

    // "HORN OK PLEASE" rear painted plate
    var okPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 0.48),
      new THREE.MeshBasicMaterial({ map: CM.makeHornOkTex() })
    );
    okPlate.rotation.y = Math.PI;
    okPlate.position.set(0, 0.72, -1.35);
    bodyGroup.add(okPlate);

    // Front steering fork + handlebar + front wheel (physically steers!)
    var steerPivot = new THREE.Group();
    steerPivot.position.set(0, 0.34, 1.38);
    bodyGroup.add(steerPivot);

    var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 8), mTire);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.98, -0.45);
    steerPivot.add(bar);

    var mudguard = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10, 1, false, 0, Math.PI), mYellow);
    mudguard.rotation.z = Math.PI / 2;
    mudguard.position.set(0, 0.06, 0);
    steerPivot.add(mudguard);

    function makeWheel() {
      var wg = new THREE.Group();
      var tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 14), mTire);
      tire.rotation.z = Math.PI / 2;
      wg.add(tire);
      var rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 10), mYellow);
      rim.rotation.z = Math.PI / 2;
      wg.add(rim);
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 8), mChrome);
      hub.rotation.z = Math.PI / 2;
      wg.add(hub);
      return wg;
    }

    var wheels = [];
    var frontWheel = makeWheel();
    steerPivot.add(frontWheel);
    wheels.push(frontWheel);

    [[-0.76, 0.34, -0.92], [0.76, 0.34, -0.92]].forEach(function (pos) {
      var w = makeWheel();
      w.position.set(pos[0], pos[1], pos[2]);
      bodyGroup.add(w);
      wheels.push(w);
    });

    // Headlight housing + SpotLight + additive glow cone
    var hlMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff9c4 }));
    hlMesh.position.set(0, 0.94, 1.98);
    bodyGroup.add(hlMesh);

    var headlight = new THREE.SpotLight(0xfff9c4, 0, 52, 0.58, 0.5);
    headlight.position.set(0, 0.96, 2.0);
    headlight.target.position.set(0, 0.3, 15);
    bodyGroup.add(headlight);
    bodyGroup.add(headlight.target);

    var glowCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.3, 10.5, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    glowCone.rotation.x = Math.PI / 2;
    glowCone.position.set(0, 0.85, 7.2);
    bodyGroup.add(glowCone);

    // Turn indicators (front & rear) + brake taillights
    var indLMat = new THREE.MeshBasicMaterial({ color: 0x553300 });
    var indRMat = new THREE.MeshBasicMaterial({ color: 0x553300 });
    var brakeMat = new THREE.MeshBasicMaterial({ color: 0x660000 });

    [[-0.64, 0.72, 1.55], [-0.66, 0.72, -1.34]].forEach(function (p) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), indLMat);
      m.position.set(p[0], p[1], p[2]);
      bodyGroup.add(m);
    });
    [[0.64, 0.72, 1.55], [0.66, 0.72, -1.34]].forEach(function (p) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), indRMat);
      m.position.set(p[0], p[1], p[2]);
      bodyGroup.add(m);
    });
    [[-0.48, 0.72, -1.34], [0.48, 0.72, -1.34]].forEach(function (p) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.06), brakeMat);
      m.position.set(p[0], p[1], p[2]);
      bodyGroup.add(m);
    });

    // Seated Cartoon Driver
    var driver = new global.CartoonCharacter({ role: 'driver', shirt: 0x80cbc4, pants: 0x263238 });
    driver.group.position.set(0, 0.72, 0.45);
    driver.group.scale.setScalar(0.86);
    bodyGroup.add(driver.group);

    // Seated Passenger slot (visible while carrying a passenger!)
    var seatedPax = new global.CartoonCharacter({ role: 'citizen', shirt: 0xff7043, pants: 0xfff8e1 });
    seatedPax.group.position.set(0.18, 0.76, -0.66);
    seatedPax.group.scale.setScalar(0.86);
    seatedPax.group.visible = false;
    bodyGroup.add(seatedPax.group);

    // Blob shadow
    var shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 4.1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.06;
    group.add(shadow);

    // Expanding horn shockwave ring
    var hornRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.95, 28),
      new THREE.MeshBasicMaterial({ color: 0xffeb3b, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    hornRing.rotation.x = -Math.PI / 2;
    hornRing.position.y = 0.16;
    group.add(hornRing);

    // Pooled cartoon exhaust smoke puffs
    var puffPool = [];
    var puffGeo = new THREE.SphereGeometry(0.14, 7, 6);
    var puffMat = new THREE.MeshBasicMaterial({ color: 0xeceff1, transparent: true, opacity: 0.55 });
    for (var pi = 0; pi < 8; pi++) {
      var pm = new THREE.Mesh(puffGeo, puffMat.clone());
      pm.visible = false;
      bodyGroup.add(pm);
      puffPool.push({ m: pm, t: 0, life: 0 });
    }
    var puffSpawnCd = 0;

    return {
      group: group,
      bodyGroup: bodyGroup,
      steerPivot: steerPivot,
      wheels: wheels,
      headlight: headlight,
      glowCone: glowCone,
      hornRing: hornRing,
      driver: driver,
      seatedPax: seatedPax,
      updateVisuals: function (dt, t, speed, steerInput, braking) {
        // Steering fork & wheel spin
        steerPivot.rotation.y = THREE.MathUtils.lerp(steerPivot.rotation.y, steerInput * 0.45, Math.min(1, dt * 10));
        for (var i = 0; i < wheels.length; i++) {
          wheels[i].rotation.x += speed * dt * 2.8;
        }
        // Subtle 2-stroke engine suspension bounce
        bodyGroup.position.y = Math.sin(t * (16 + Math.abs(speed) * 1.2)) * 0.014;

        // Turn indicators & brake lights
        var blink = Math.floor(t * 6) % 2 === 0;
        indLMat.color.setHex(steerInput > 0.1 && blink ? 0xffab00 : 0x4e342e);
        indRMat.color.setHex(steerInput < -0.1 && blink ? 0xffab00 : 0x4e342e);
        brakeMat.color.setHex(braking ? 0xff1744 : 0x660000);

        // Exhaust smoke puffs (object-pooled)
        puffSpawnCd -= dt;
        if (puffSpawnCd <= 0 && Math.abs(speed) > 1.5) {
          puffSpawnCd = 0.11;
          for (var k = 0; k < puffPool.length; k++) {
            if (puffPool[k].life <= 0) {
              puffPool[k].life = 0.55;
              puffPool[k].t = 0;
              puffPool[k].m.position.set(-0.45, 0.32, -1.45);
              puffPool[k].m.scale.setScalar(0.6);
              puffPool[k].m.visible = true;
              break;
            }
          }
        }
        for (var j = 0; j < puffPool.length; j++) {
          var pf = puffPool[j];
          if (pf.life > 0) {
            pf.t += dt;
            var p = pf.t / pf.life;
            if (p >= 1) { pf.life = 0; pf.m.visible = false; }
            else {
              pf.m.position.z -= dt * 2.6;
              pf.m.position.y += dt * 0.9;
              pf.m.scale.setScalar(0.6 + p * 1.5);
              pf.m.material.opacity = (1 - p) * 0.5;
            }
          }
        }

        // Animate driver & seated passenger
        driver.update(dt, t, 'drive', steerInput);
        if (seatedPax.group.visible) {
          seatedPax.update(dt, t, 'sit', steerInput);
        }
      }
    };
  }

  global.buildCartoonAuto = buildCartoonAuto;
})(window);
