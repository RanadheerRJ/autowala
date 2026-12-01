/* ============================================================================
   js/vehicle-manager.js — Distance-Based LOD Stylized Cartoon Traffic Vehicles
   ============================================================================ */
(function (global) {
  'use strict';

  var CM = global.CartoonMaterials;
  var LOD_DIST2 = 110 * 110;
  var POOL_SIZE = 16;

  // Shared wheel geometry & materials
  var WHEEL_GEO = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10);
  var TIRE_MAT = CM.toonMat(0x212121, { steps: 3 });
  var RIM_MAT = CM.toonMat(0xeceff1, { steps: 3 });
  var GLASS_MAT = new THREE.MeshToonMaterial({ color: 0xb3e5fc, transparent: true, opacity: 0.65, gradientMap: CM.grad3 });
  var HL_MAT = new THREE.MeshBasicMaterial({ color: 0xfff9c4 });
  var BRK_OFF = new THREE.MeshBasicMaterial({ color: 0x660000 });
  var BRK_ON = new THREE.MeshBasicMaterial({ color: 0xff1744 });

  function makeWheel(scale) {
    var wg = new THREE.Group();
    var t = new THREE.Mesh(WHEEL_GEO, TIRE_MAT);
    t.rotation.z = Math.PI / 2;
    t.scale.setScalar(scale || 1);
    wg.add(t);
    return wg;
  }

  function buildCartoonTrafficMesh(type, colorHex) {
    var g = new THREE.Group();
    var bodyG = new THREE.Group();
    g.add(bodyG);
    var mBody = CM.toonMat(colorHex);
    var mAcc = CM.toonMat(0xffd54f);
    var mCream = CM.toonMat(0xfff8e1);
    var wheels = [];
    var brakeLights = [];

    if (type === 'auto') {
      var b = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.78, 2.4), mBody);
      b.position.y = 0.70; bodyG.add(b);
      var r = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.28, 2.15), mCream);
      r.position.set(0, 1.88, -0.05); bodyG.add(r);
      var ws = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 0.08), GLASS_MAT);
      ws.position.set(0, 1.45, 1.0); bodyG.add(ws);
      [[0, 0.32, 1.15], [-0.7, 0.32, -0.85], [0.7, 0.32, -0.85]].forEach(function (p) {
        var w = makeWheel(0.9); w.position.set(p[0], p[1], p[2]); bodyG.add(w); wheels.push(w);
      });
      var hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), HL_MAT);
      hl.position.set(0, 0.85, 1.25); bodyG.add(hl);
      [-0.45, 0.45].forEach(function (x) {
        var bl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), BRK_OFF);
        bl.position.set(x, 0.68, -1.22); bodyG.add(bl); brakeLights.push(bl);
      });
    } else if (type === 'bus') {
      var busB = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.2, 8.4), mBody);
      busB.position.y = 1.55; bodyG.add(busB);
      var stripe = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.35, 8.45), mAcc);
      stripe.position.y = 1.2; bodyG.add(stripe);
      var win = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.72, 7.2), GLASS_MAT);
      win.position.set(0, 2.05, 0.2); bodyG.add(win);
      [[-1.2, 0.48, 2.6], [1.2, 0.48, 2.6], [-1.2, 0.48, -2.6], [1.2, 0.48, -2.6]].forEach(function (p) {
        var w = makeWheel(1.35); w.position.set(p[0], p[1], p[2]); bodyG.add(w); wheels.push(w);
      });
      [-0.85, 0.85].forEach(function (x) {
        var hl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), HL_MAT);
        hl.position.set(x, 0.85, 4.22); bodyG.add(hl);
        var bl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), BRK_OFF);
        bl.position.set(x, 0.9, -4.22); bodyG.add(bl); brakeLights.push(bl);
      });
    } else if (type === 'truck') {
      var cab = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.9, 2.2), mAcc);
      cab.position.set(0, 1.45, 2.3); bodyG.add(cab);
      var cargo = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 4.8), mBody);
      cargo.position.set(0, 1.65, -1.2); bodyG.add(cargo);
      var wsf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 0.08), GLASS_MAT);
      wsf.position.set(0, 1.85, 3.42); bodyG.add(wsf);
      [[-1.15, 0.48, 2.3], [1.15, 0.48, 2.3], [-1.15, 0.48, -2.2], [1.15, 0.48, -2.2]].forEach(function (p) {
        var w = makeWheel(1.35); w.position.set(p[0], p[1], p[2]); bodyG.add(w); wheels.push(w);
      });
      [-0.8, 0.8].forEach(function (x) {
        var hl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), HL_MAT);
        hl.position.set(x, 0.85, 3.42); bodyG.add(hl);
        var bl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.08), BRK_OFF);
        bl.position.set(x, 0.85, -3.62); bodyG.add(bl); brakeLights.push(bl);
      });
    } else if (type === 'scooter') {
      var sb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 1.75), mBody);
      sb.position.y = 0.62; bodyG.add(sb);
      var rider = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.85, 8), mAcc);
      rider.position.set(0, 1.25, -0.15); bodyG.add(rider);
      var helm = new THREE.Mesh(new THREE.SphereGeometry(0.23, 8, 8), mCream);
      helm.position.set(0, 1.82, -0.12); bodyG.add(helm);
      [[0, 0.28, 0.68], [0, 0.28, -0.68]].forEach(function (p) {
        var w = makeWheel(0.75); w.position.set(p[0], p[1], p[2]); bodyG.add(w); wheels.push(w);
      });
      var hlS = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), HL_MAT);
      hlS.position.set(0, 0.95, 0.88); bodyG.add(hlS);
      var blS = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.06), BRK_OFF);
      blS.position.set(0, 0.72, -0.89); bodyG.add(blS); brakeLights.push(blS);
    } else {
      // Stylized Hatchback / Sedan Car
      var cb = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.75, 4.0), mBody);
      cb.position.y = 0.68; bodyG.add(cb);
      var top = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.62, 2.2), mCream);
      top.position.set(0, 1.32, -0.15); bodyG.add(top);
      var cwin = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.45, 2.0), GLASS_MAT);
      cwin.position.set(0, 1.32, -0.15); bodyG.add(cwin);
      [[-0.92, 0.34, 1.25], [0.92, 0.34, 1.25], [-0.92, 0.34, -1.25], [0.92, 0.34, -1.25]].forEach(function (p) {
        var w = makeWheel(1.0); w.position.set(p[0], p[1], p[2]); bodyG.add(w); wheels.push(w);
      });
      [-0.65, 0.65].forEach(function (x) {
        var hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), HL_MAT);
        hl.position.set(x, 0.72, 2.02); bodyG.add(hl);
        var bl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), BRK_OFF);
        bl.position.set(x, 0.72, -2.02); bodyG.add(bl); brakeLights.push(bl);
      });
    }

    return { group: g, bodyG: bodyG, wheels: wheels, brakeLights: brakeLights, type: type };
  }

  function VehicleManager(scene, trafficGroups, allTraffic) {
    this.scene = scene;
    this.trafficGroups = trafficGroups;
    this.allTraffic = allTraffic;
    this.dummy = new THREE.Object3D();
    this.pools = Object.create(null);

    var counts = { auto: 4, car: 4, bus: 2, truck: 2, scooter: 4 };
    var cols = { auto: 0x26a69a, car: 0xe53935, bus: 0x1e88e5, truck: 0xfb8c00, scooter: 0xab47bc };
    Object.keys(counts).forEach(function (tp) {
      this.pools[tp] = [];
      for (var i = 0; i < counts[tp]; i++) {
        var rig = buildCartoonTrafficMesh(tp, cols[tp]);
        rig.group.visible = false;
        scene.add(rig.group);
        this.pools[tp].push(rig);
      }
    }, this);
  }

  VehicleManager.prototype.update = function (dt, t, player) {
    var dummy = this.dummy;
    var pools = this.pools;

    this.trafficGroups.forEach(function (tg) {
      var tp = tg.spec.type;
      var pool = pools[tp] || [];
      var near = [];

      for (var i = 0; i < tg.list.length; i++) {
        var v = tg.list[i];
        var dx = player.x - v.x, dz = player.z - v.z;
        v._d2 = dx * dx + dz * dz;
        v._useRig = false;
        if (!v.jacked && v._d2 < LOD_DIST2) near.push(i);
      }
      if (near.length > pool.length) {
        near.sort(function (a, b) { return tg.list[a]._d2 - tg.list[b]._d2; });
      }
      var active = Math.min(pool.length, near.length);
      for (var k = 0; k < pool.length; k++) {
        var rig = pool[k];
        if (k < active) {
          var v2 = tg.list[near[k]];
          v2._useRig = true;
          rig.group.visible = true;
          rig.group.position.set(v2.x, 0.14, v2.z);
          rig.group.rotation.y = v2.yaw;
          rig.bodyG.position.y = Math.sin(t * 14 + k) * 0.015;
          for (var wi = 0; wi < rig.wheels.length; wi++) {
            rig.wheels[wi].rotation.x += v2.curSpd * dt * 2.5;
          }
          var braking = v2.curSpd < v2.spd * 0.45;
          for (var bi = 0; bi < rig.brakeLights.length; bi++) {
            rig.brakeLights[bi].material = braking ? BRK_ON : BRK_OFF;
          }
        } else {
          rig.group.visible = false;
        }
      }

      // Hide instanced boxes for vehicles rendered with full cartoon rigs
      var sp = tg.spec;
      for (var j = 0; j < tg.list.length; j++) {
        var vj = tg.list[j];
        if (vj._useRig) {
          dummy.position.set(0, -100, 0);
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          tg.bodyIM.setMatrixAt(j, dummy.matrix);
          tg.cabIM.setMatrixAt(j, dummy.matrix);
        }
      }
      tg.bodyIM.instanceMatrix.needsUpdate = true;
      tg.cabIM.instanceMatrix.needsUpdate = true;
    });
  };

  global.VehicleManager = VehicleManager;
  global.VehicleManager.buildCartoonTrafficMesh = buildCartoonTrafficMesh;
})(window);
