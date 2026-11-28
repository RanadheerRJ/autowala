/* ============================================================================
   js/vehicle-physics.js — Drift, Skid-Mark Decals, Tyre Smoke & Scrape Sparks
   ============================================================================ */
(function (global) {
  'use strict';

  var SKID_MAX = 90;
  var SPARK_MAX = 18;

  function VehicleFX(scene) {
    this.scene = scene;
    this.dummy = new THREE.Object3D();

    // Pooled skid-mark decals
    var skidGeo = new THREE.PlaneGeometry(0.32, 1.15);
    var skidMat = new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.48, depthWrite: false });
    this.skidIM = new THREE.InstancedMesh(skidGeo, skidMat, SKID_MAX);
    this.skidIdx = 0;
    for (var i = 0; i < SKID_MAX; i++) {
      this.dummy.position.set(0, -100, 0);
      this.dummy.scale.set(0, 0, 0);
      this.dummy.updateMatrix();
      this.skidIM.setMatrixAt(i, this.dummy.matrix);
    }
    this.skidIM.instanceMatrix.needsUpdate = true;
    scene.add(this.skidIM);

    // Pooled sparks / tyre smoke particles
    this.sparks = [];
    var spGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    for (var s = 0; s < SPARK_MAX; s++) {
      var m = new THREE.Mesh(spGeo, new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.9 }));
      m.visible = false;
      scene.add(m);
      this.sparks.push({ m: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.35 });
    }
    this.skidCd = 0;
  }

  VehicleFX.prototype.addSkid = function (x, z, yaw) {
    var rx = Math.cos(yaw), rz = -Math.sin(yaw);
    var self = this;
    [-0.72, 0.72].forEach(function (off) {
      self.dummy.position.set(x + rx * off, 0.162, z + rz * off);
      self.dummy.rotation.set(-Math.PI / 2, 0, -yaw);
      self.dummy.scale.set(1, 1, 1);
      self.dummy.updateMatrix();
      self.skidIM.setMatrixAt(self.skidIdx, self.dummy.matrix);
      self.skidIdx = (self.skidIdx + 1) % SKID_MAX;
    });
    this.skidIM.instanceMatrix.needsUpdate = true;
  };

  VehicleFX.prototype.emitSparks = function (x, y, z, colorHex, count) {
    var emitted = 0;
    for (var i = 0; i < this.sparks.length && emitted < (count || 6); i++) {
      var sp = this.sparks[i];
      if (sp.life <= 0) {
        sp.life = 0.28 + Math.random() * 0.22;
        sp.maxLife = sp.life;
        sp.m.material.color.setHex(colorHex || 0xffab40);
        sp.m.position.set(x, y, z);
        sp.vx = (Math.random() - 0.5) * 7;
        sp.vy = 1.5 + Math.random() * 3.5;
        sp.vz = (Math.random() - 0.5) * 7;
        sp.m.visible = true;
        emitted++;
      }
    }
  };

  VehicleFX.prototype.update = function (dt, player, drifting) {
    if (drifting && Math.abs(player.speed) > 5) {
      this.skidCd -= dt;
      if (this.skidCd <= 0) {
        this.skidCd = 0.045;
        this.addSkid(player.x, player.z, player.yaw);
        this.emitSparks(player.x, 0.25, player.z, 0xcfd8dc, 1);
      }
    }
    for (var i = 0; i < this.sparks.length; i++) {
      var sp = this.sparks[i];
      if (sp.life > 0) {
        sp.life -= dt;
        if (sp.life <= 0) {
          sp.m.visible = false;
        } else {
          sp.vy -= 12 * dt;
          sp.m.position.x += sp.vx * dt;
          sp.m.position.y = Math.max(0.18, sp.m.position.y + sp.vy * dt);
          sp.m.position.z += sp.vz * dt;
          sp.m.material.opacity = sp.life / sp.maxLife;
        }
      }
    }
  };

  global.VehicleFX = VehicleFX;
})(window);
