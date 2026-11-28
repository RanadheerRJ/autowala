/* ============================================================================
   js/city-gen.js — Gritty Hyderabad Urban Density, Metro Line, Bus Stops & Props
   ============================================================================ */
(function (global) {
  'use strict';

  var CM = global.CartoonMaterials;

  function buildGrittyCityProps(scene, roadPaths, pathPointFn, nearestRoadInfoFn, inLakeFn, ROAD_W) {
    var dummy = new THREE.Object3D();
    var parkedMats = [], busStopMats = [], acMats = [], pillarMats = [], deckMats = [], puddleMats = [];

    // 1. Elevated Hyderabad Metro viaduct along Begumpet-Ameerpet & HITEC corridor (roadPaths[5] & [9])
    [5, 9].forEach(function (rIdx) {
      var rp = roadPaths[rIdx];
      if (!rp) return;
      for (var s = 20; s < rp.len - 20; s += 28) {
        var pt = pathPointFn(rp, s);
        var ang = Math.atan2(pt.dx, pt.dz);
        // Central concrete metro pillar
        dummy.position.set(pt.x, 5.2, pt.z);
        dummy.rotation.set(0, ang, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pillarMats.push(dummy.matrix.clone());

        // Elevated viaduct deck segment
        dummy.position.set(pt.x, 10.6, pt.z);
        dummy.updateMatrix();
        deckMats.push(dummy.matrix.clone());
      }
    });

    // 2. Roadside bus stops, parked cars, and rain puddles along corridors
    roadPaths.forEach(function (rp, rIdx) {
      for (var s = 28; s < rp.len - 28; s += 68) {
        var pt = pathPointFn(rp, s);
        var rx = -pt.dz, rz = pt.dx;
        var ang = Math.atan2(pt.dx, pt.dz);
        var side = (rIdx + Math.floor(s)) % 2 === 0 ? 1 : -1;

        var bx = pt.x + rx * side * (ROAD_W / 2 + 2.8);
        var bz = pt.z + rz * side * (ROAD_W / 2 + 2.8);
        if (!inLakeFn(bx, bz, 4) && nearestRoadInfoFn(bx, bz).d >= ROAD_W / 2 + 1.4) {
          if (Math.random() < 0.45) {
            // Bus stop shelter
            dummy.position.set(bx, 1.4, bz);
            dummy.rotation.set(0, ang, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            busStopMats.push(dummy.matrix.clone());
          } else {
            // Parked car along kerb
            dummy.position.set(pt.x + rx * side * (ROAD_W / 2 - 1.1), 0.72, pt.z + rz * side * (ROAD_W / 2 - 1.1));
            dummy.rotation.set(0, ang, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            parkedMats.push(dummy.matrix.clone());
          }
        }

        // Rain puddle on asphalt (toggled visible in rain)
        dummy.position.set(pt.x + rx * (Math.random() - 0.5) * (ROAD_W - 4), 0.165, pt.z + rz * (Math.random() - 0.5) * (ROAD_W - 4));
        dummy.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI);
        var ps = 1.6 + Math.random() * 2.2;
        dummy.scale.set(ps, ps * 0.7, 1);
        dummy.updateMatrix();
        puddleMats.push(dummy.matrix.clone());
      }
    });

    function addIM(geo, mat, list, cast, recv) {
      if (!list.length) return null;
      var im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach(function (m, i) { im.setMatrixAt(i, m); });
      if (cast) im.castShadow = true;
      if (recv) im.receiveShadow = true;
      scene.add(im);
      return im;
    }

    var mConcrete = CM.toonMat(0x78828a, { roughness: 0.9, metalness: 0.05 });
    var mMetroDeck = CM.toonMat(0x546e7a, { roughness: 0.85, metalness: 0.1 });
    var mShelter = CM.toonMat(0x37474f, { roughness: 0.6, metalness: 0.3 });
    var mParked = CM.toonMat(0x607d8b, { roughness: 0.45, metalness: 0.35 });
    var mPuddle = new THREE.MeshStandardMaterial({ color: 0x3b4d5e, roughness: 0.08, metalness: 0.65, transparent: true, opacity: 0.75 });

    addIM(new THREE.CylinderGeometry(0.95, 1.15, 10.4, 8), mConcrete, pillarMats, true, true);
    addIM(new THREE.BoxGeometry(7.2, 1.5, 29), mMetroDeck, deckMats, true, true);
    addIM(new THREE.BoxGeometry(1.8, 2.5, 5.2), mShelter, busStopMats, true, false);
    addIM(new THREE.BoxGeometry(1.8, 1.15, 3.9), mParked, parkedMats, true, false);
    var puddleIM = addIM(new THREE.CircleGeometry(1, 10), mPuddle, puddleMats, false, false);
    if (puddleIM) puddleIM.visible = false;

    return {
      setRain: function (on) {
        if (puddleIM) puddleIM.visible = Boolean(on);
      }
    };
  }

  global.CityGen = {
    buildGrittyCityProps: buildGrittyCityProps
  };
})(window);
