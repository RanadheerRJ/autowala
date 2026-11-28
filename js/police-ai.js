/* ============================================================================
   js/police-ai.js — Road-Guided Police Pursuit, 3★+ Roadblocks & Evade Cooldown
   ============================================================================ */
(function (global) {
  'use strict';

  function PoliceAI(scene) {
    this.scene = scene;
    this.evadeT = 0;

    // 3★+ Roadblock barricade obstacle (yellow/black striped barrier)
    this.barricade = new THREE.Group();
    var bar = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.1, 0.7),
      new THREE.MeshStandardMaterial({ color: 0xffca28, roughness: 0.6, metalness: 0.2 })
    );
    bar.position.y = 0.65;
    this.barricade.add(bar);
    var lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xff1744 })
    );
    lamp.position.set(0, 1.35, 0);
    this.barricade.add(lamp);
    this.barricadeLamp = lamp;
    this.barricade.visible = false;
    scene.add(this.barricade);

    this.barActive = false;
    this.barX = 0;
    this.barZ = 0;
    this.barCd = 0;
  }

  PoliceAI.prototype.update = function (dt, t, player, policeJeeps, wantedStars, nearestRoadInfoFn, onHitBarricade, onEvadeTick) {
    if (this.barCd > 0) this.barCd -= dt;

    // 1. 3★+ Roadblock placement ahead of player on nearest road
    if (wantedStars >= 3) {
      if (!this.barActive && this.barCd <= 0) {
        var ax = player.x + Math.sin(player.yaw) * 65;
        var az = player.z + Math.cos(player.yaw) * 65;
        var nr = nearestRoadInfoFn(ax, az);
        if (nr) {
          this.barX = nr.x;
          this.barZ = nr.z;
          this.barricade.position.set(this.barX, 0.14, this.barZ);
          this.barricade.rotation.y = Math.atan2(nr.dx, nr.dz);
          this.barricade.visible = true;
          this.barActive = true;
        }
      }
    } else if (this.barActive) {
      this.barActive = false;
      this.barricade.visible = false;
    }

    if (this.barActive) {
      this.barricadeLamp.visible = Math.floor(t * 6) % 2 === 0;
      var dx = player.x - this.barX, dz = player.z - this.barZ;
      var d2 = dx * dx + dz * dz;
      if (d2 < 12) {
        this.barActive = false;
        this.barricade.visible = false;
        this.barCd = 14;
        if (onHitBarricade) onHitBarricade();
      } else if (d2 > 140 * 140) {
        this.barActive = false;
        this.barricade.visible = false;
      }
    }

    // 2. "Lose the cops" search-radius cooldown (>115m from all active jeeps)
    if (wantedStars > 0) {
      var minD2 = 1e18;
      for (var i = 0; i < policeJeeps.length; i++) {
        var jp = policeJeeps[i];
        if (!jp.active) continue;
        var jdx = player.x - jp.x, jdz = player.z - jp.z;
        var jd2 = jdx * jdx + jdz * jdz;
        if (jd2 < minD2) minD2 = jd2;
      }
      if (minD2 > 115 * 115) {
        this.evadeT += dt;
        if (onEvadeTick) onEvadeTick(dt, this.evadeT);
      } else {
        this.evadeT = 0;
      }
    } else {
      this.evadeT = 0;
    }
  };

  global.PoliceAI = PoliceAI;
})(window);
