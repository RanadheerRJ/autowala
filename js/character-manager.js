/* ============================================================================
   js/character-manager.js — Distance-Based LOD & Pooled Animated Pedestrians
   ============================================================================ */
(function (global) {
  'use strict';

  var POOL_SIZE = 14;
  var LOD_DIST2 = 75 * 75;
  var SHIRT_PALETTE = [0xff5252, 0xffab40, 0x40c4ff, 0xe040fb, 0x69f0ae, 0xffd740, 0xff7043];
  var PANT_PALETTE = [0xfff8e1, 0x37474f, 0x5d4037, 0x1e88e5, 0xf5f5f5];

  function CharacterManager(scene, peds, pedBodyIM, pedHeadIM) {
    this.scene = scene;
    this.peds = peds;
    this.pedBodyIM = pedBodyIM;
    this.pedHeadIM = pedHeadIM;
    this.dummy = new THREE.Object3D();
    this.pool = [];
    this.nearList = [];

    for (var i = 0; i < POOL_SIZE; i++) {
      var ch = new global.CartoonCharacter({
        role: 'citizen',
        shirt: SHIRT_PALETTE[i % SHIRT_PALETTE.length],
        pants: PANT_PALETTE[i % PANT_PALETTE.length],
        turban: i % 3 === 0,
        bun: i % 3 === 1
      });
      ch.group.visible = false;
      scene.add(ch.group);
      this.pool.push({ char: ch, pedIdx: -1 });
    }
  }

  CharacterManager.prototype.update = function (dt, t, player, pathPointFn, ROAD_W, onHitPed) {
    var peds = this.peds;
    var n = peds.length;
    var near = this.nearList;
    near.length = 0;

    // 1. Update pedestrian positions & collect nearby candidates for animated LOD
    for (var i = 0; i < n; i++) {
      var p = peds[i];
      p.s += p.spd * p.dir * dt;
      if (p.s >= p.road.len) { p.s = p.road.len - 1; p.dir = -1; }
      else if (p.s <= 0) { p.s = 1; p.dir = 1; }
      if (p.jump > 0) p.jump = Math.max(0, p.jump - dt * 3.5);
      if (p.hitCd > 0) p.hitCd -= dt;

      var pt = pathPointFn(p.road, p.s);
      var rx = -pt.dz, rz = pt.dx;
      p.x = pt.x + rx * p.side * (ROAD_W / 2 + 2.0 + p.jump * 1.4);
      p.z = pt.z + rz * p.side * (ROAD_W / 2 + 2.0 + p.jump * 1.4);
      p.yaw = Math.atan2(pt.dx * p.dir, pt.dz * p.dir);

      var dx = player.x - p.x, dz = player.z - p.z;
      var d2 = dx * dx + dz * dz;
      p._d2 = d2;
      p._useRig = false;

      if (d2 < LOD_DIST2) {
        near.push(i);
      }

      if (p.hitCd <= 0 && d2 < 2.4) {
        p.hitCd = 2.5;
        p.jump = 1.2;
        if (onHitPed) onHitPed(p);
      }
    }

    // 2. Sort nearby pedestrians by distance and assign up to POOL_SIZE full animated rigs
    if (near.length > POOL_SIZE) {
      near.sort(function (a, b) { return peds[a]._d2 - peds[b]._d2; });
    }
    var activeCount = Math.min(POOL_SIZE, near.length);
    for (var k = 0; k < POOL_SIZE; k++) {
      var slot = this.pool[k];
      if (k < activeCount) {
        var idx = near[k];
        var ped = peds[idx];
        ped._useRig = true;
        if (slot.pedIdx !== idx) {
          slot.pedIdx = idx;
          slot.char.setColors(
            SHIRT_PALETTE[idx % SHIRT_PALETTE.length],
            PANT_PALETTE[idx % PANT_PALETTE.length]
          );
        }
        slot.char.group.visible = true;
        slot.char.group.position.set(ped.x, 0.08, ped.z);
        slot.char.group.rotation.y = ped.yaw;
        var anim = ped.jump > 0.05 ? 'jump' : (ped.spd > 1.85 ? 'run' : 'walk');
        if (slot.char.setExpression) {
          slot.char.setExpression(ped.jump > 0.05 ? 'surprised' : 'happy');
        }
        slot.char.update(dt, t, anim, ped.jump);
      } else {
        slot.char.group.visible = false;
        slot.pedIdx = -1;
      }
    }

    // 3. Update distant InstancedMesh silhouettes (hide those rendered by full rigs)
    var dummy = this.dummy;
    for (var j = 0; j < n; j++) {
      var pj = peds[j];
      if (pj._useRig) {
        dummy.position.set(0, -100, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        this.pedBodyIM.setMatrixAt(j, dummy.matrix);
        this.pedHeadIM.setMatrixAt(j, dummy.matrix);
      } else {
        var bob = Math.abs(Math.sin(t * 7 + j)) * 0.12 + pj.jump * 0.7;
        dummy.position.set(pj.x, 0.7 + bob, pj.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        this.pedBodyIM.setMatrixAt(j, dummy.matrix);
        dummy.position.set(pj.x, 1.52 + bob, pj.z);
        dummy.updateMatrix();
        this.pedHeadIM.setMatrixAt(j, dummy.matrix);
      }
    }
    this.pedBodyIM.instanceMatrix.needsUpdate = true;
    this.pedHeadIM.instanceMatrix.needsUpdate = true;
  };

  CharacterManager.prototype.dispose = function () {
    for (var i = 0; i < this.pool.length; i++) {
      this.scene.remove(this.pool[i].char.group);
      if (this.pool[i].char.dispose) this.pool[i].char.dispose();
    }
    this.pool.length = 0;
  };

  global.CharacterManager = CharacterManager;
})(window);
