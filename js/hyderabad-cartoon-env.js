/* ============================================================================
   js/hyderabad-cartoon-env.js — Stylized Cartoon Hyderabad Landmarks & Signals
   ============================================================================ */
(function (global) {
  'use strict';

  var CM = global.CartoonMaterials;

  function buildCartoonLandmark(lm) {
    var g = new THREE.Group();
    var mCream = CM.toonMat(0xfff3e0);
    var mGold = CM.toonMat(0xffd54f);
    var mAcc = CM.toonMat(lm.color);
    var mArch = CM.toonMat(0x4e342e);

    if (lm.type === 'charminar') {
      // Grand Charminar base with 4 arched portals
      var base = new THREE.Mesh(new THREE.BoxGeometry(15, 12.5, 15), mCream);
      base.position.y = 6.25; g.add(base);
      var band = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.4, 15.6), mGold);
      band.position.y = 12.2; g.add(band);

      var arch1 = new THREE.Mesh(new THREE.BoxGeometry(6.2, 7.6, 15.5), mArch);
      arch1.position.y = 3.8; g.add(arch1);
      var arch2 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 7.6, 6.2), mArch);
      arch2.position.y = 3.8; g.add(arch2);

      // 4 Ornate Minarets with balconies, fluted onion domes & golden finials
      [[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(function (c) {
        var min = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.75, 24, 12), mCream);
        min.position.set(c[0], 12, c[1]); g.add(min);
        [14, 20].forEach(function (by) {
          var balc = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.85, 0.9, 12), mGold);
          balc.position.set(c[0], by, c[1]); g.add(balc);
        });
        var dome = new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 10), mAcc);
        dome.scale.set(1, 1.2, 1);
        dome.position.set(c[0], 25.2, c[1]); g.add(dome);
        var fin = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.2, 8), mGold);
        fin.position.set(c[0], 28.0, c[1]); g.add(fin);
      });
    } else if (lm.type === 'hitec') {
      // Iconic Cyber Towers curved stylized glass cylinders + helipad
      var mGlass = CM.toonMat(0x40c4ff);
      var mRim = CM.toonMat(0xe1f5fe);
      [[0, 40, 0, 9.5], [-10.5, 28, 4, 7.2], [10.5, 32, -3, 7.2]].forEach(function (t) {
        var tw = new THREE.Mesh(new THREE.CylinderGeometry(t[3] * 0.65, t[3] * 0.72, t[1], 14), mGlass);
        tw.position.set(t[0], t[1] / 2, t[2]); g.add(tw);
        var ring = new THREE.Mesh(new THREE.TorusGeometry(t[3] * 0.68, 0.45, 8, 16), mRim);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(t[0], t[1] - 2, t[2]); g.add(ring);
      });
    } else if (lm.type === 'golconda') {
      var mSand = CM.toonMat(0xbcaaa4);
      var w1 = new THREE.Mesh(new THREE.BoxGeometry(22, 7.5, 20), mSand); w1.position.y = 3.75; g.add(w1);
      var w2 = new THREE.Mesh(new THREE.BoxGeometry(14, 13, 13), mSand); w2.position.y = 9.5; g.add(w2);
      var gate = new THREE.Mesh(new THREE.BoxGeometry(5, 5.5, 20.5), mArch); gate.position.y = 2.75; g.add(gate);
      var keep = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.5, 18, 10), mAcc); keep.position.y = 13; g.add(keep);
      var domeG = new THREE.Mesh(new THREE.SphereGeometry(3.8, 10, 8), mGold); domeG.position.y = 22.2; g.add(domeG);
    } else if (lm.type === 'metro') {
      var pil = new THREE.Mesh(new THREE.BoxGeometry(3.2, 8, 3.2), CM.toonMat(0x78909c)); pil.position.y = 4; g.add(pil);
      var conc = new THREE.Mesh(new THREE.BoxGeometry(22, 4.8, 8.5), CM.toonMat(0xcfd8dc)); conc.position.y = 9.6; g.add(conc);
      var roof = new THREE.Mesh(new THREE.BoxGeometry(23, 1.4, 9.5), mAcc); roof.position.y = 12.6; g.add(roof);
    } else if (lm.type === 'park') {
      var lawn = new THREE.Mesh(new THREE.CylinderGeometry(14, 15, 0.9, 16), CM.toonMat(0x66bb6a)); lawn.position.y = 0.45; g.add(lawn);
      var mTr = CM.toonMat(0x6d4c41);
      var mLf = CM.toonMat(0x43a047);
      for (var t = 0; t < 6; t++) {
        var tx = Math.cos(t * 1.05) * 7, tz = Math.sin(t * 1.05) * 7;
        var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.48, 3.5, 8), mTr);
        trunk.position.set(tx, 2.2, tz); g.add(trunk);
        var puff = new THREE.Mesh(new THREE.SphereGeometry(2.5, 10, 8), mLf);
        puff.position.set(tx, 4.8, tz); g.add(puff);
      }
    } else {
      var main = new THREE.Mesh(new THREE.BoxGeometry(17, 11.5, 13), mCream); main.position.y = 5.75; g.add(main);
      var top = new THREE.Mesh(new THREE.BoxGeometry(18, 2.4, 14), mAcc); top.position.y = 12.2; g.add(top);
      var domeS = new THREE.Mesh(new THREE.SphereGeometry(3.2, 10, 8), mGold); domeS.position.y = 14.2; g.add(domeS);
    }
    return g;
  }

  // Stylized Traffic Signals at major intersections
  function createTrafficSignals(scene, roadPaths) {
    var signals = [];
    var mPole = CM.toonMat(0x37474f, { steps: 3 });
    var mBox = CM.toonMat(0x212121, { steps: 3 });
    var mRed = new THREE.MeshBasicMaterial({ color: 0xff1744 });
    var mAmb = new THREE.MeshBasicMaterial({ color: 0xffab00 });
    var mGrn = new THREE.MeshBasicMaterial({ color: 0x00e676 });
    var mOff = new THREE.MeshBasicMaterial({ color: 0x333333 });

    for (var i = 0; i < Math.min(8, roadPaths.length); i++) {
      var p = roadPaths[i].pts[0];
      var sg = new THREE.Group();
      sg.position.set(p.x + 9.5, 0, p.z + 9.5);
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.2, 8), mPole);
      pole.position.y = 3.1; sg.add(pole);
      var box = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.9, 0.55), mBox);
      box.position.y = 5.6; sg.add(box);

      var lR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mRed); lR.position.set(0, 6.1, 0.26); sg.add(lR);
      var lA = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mOff); lA.position.set(0, 5.6, 0.26); sg.add(lA);
      var lG = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mOff); lG.position.set(0, 5.1, 0.26); sg.add(lG);
      scene.add(sg);
      signals.push({ lR: lR, lA: lA, lG: lG, phase: i * 1.3, x: p.x, z: p.z, isRed: true });
    }

    return {
      update: function (t) {
        for (var i = 0; i < signals.length; i++) {
          var s = signals[i];
          var cyc = (t + s.phase) % 12;
          s.isRed = cyc < 5;
          s.lR.material = s.isRed ? mRed : mOff;
          s.lA.material = (cyc >= 5 && cyc < 6.5) ? mAmb : mOff;
          s.lG.material = cyc >= 6.5 ? mGrn : mOff;
        }
      },
      isRedNear: function (x, z) {
        for (var i = 0; i < signals.length; i++) {
          var s = signals[i];
          if (!s.isRed) continue;
          var dx = x - s.x, dz = z - s.z;
          var d2 = dx * dx + dz * dz;
          if (d2 > 64 && d2 < 324) return true;
        }
        return false;
      }
    };
  }

  global.HyderabadCartoonEnv = {
    buildCartoonLandmark: buildCartoonLandmark,
    createTrafficSignals: createTrafficSignals
  };
})(window);
