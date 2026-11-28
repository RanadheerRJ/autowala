/* ============================================================================
   js/world-zones.js — Hyderabad Neighborhood Zones & Spatial Collision Grid
   ============================================================================ */
(function (global) {
  'use strict';

  var ZONES = [
    { name: 'OLD CITY · CHARMINAR', lat: 17.365, lng: 78.475, r: 165 },
    { name: 'TANK BUND · HUSSAIN SAGAR', lat: 17.4239, lng: 78.470, r: 140 },
    { name: 'SECUNDERABAD', lat: 17.438, lng: 78.478, r: 135 },
    { name: 'BANJARA HILLS', lat: 17.4156, lng: 78.4487, r: 135 },
    { name: 'JUBILEE HILLS', lat: 17.4311, lng: 78.4077, r: 145 },
    { name: 'HITEC CITY · MADHAPUR', lat: 17.4486, lng: 78.3910, r: 165 },
    { name: 'AMEERPET · BEGUMPET', lat: 17.4370, lng: 78.4488, r: 135 },
    { name: 'GOLCONDA · MEHDIPATNAM', lat: 17.388, lng: 78.375, r: 185 },
    { name: 'KUKATPALLY', lat: 17.4948, lng: 78.3996, r: 160 }
  ];

  var zoneCoords = null;

  function ensureZones(ll2xz) {
    if (zoneCoords) return zoneCoords;
    zoneCoords = ZONES.map(function (z) {
      var p = ll2xz(z.lat, z.lng);
      return { name: z.name, x: p.x, z: p.z, r2: z.r * z.r };
    });
    return zoneCoords;
  }

  function getZoneName(x, z, ll2xz) {
    var list = ensureZones(ll2xz);
    var best = 'GREATER HYDERABAD';
    var bestD2 = 1e18;
    for (var i = 0; i < list.length; i++) {
      var dx = x - list[i].x, dz = z - list[i].z;
      var d2 = dx * dx + dz * dz;
      if (d2 < list[i].r2 && d2 < bestD2) {
        bestD2 = d2;
        best = list[i].name;
      }
    }
    return best;
  }

  // Lightweight 2D Spatial Hash Grid for O(1) AABB collider queries
  function SpatialGrid(cellSize) {
    this.cellSize = cellSize || 40;
    this.cells = Object.create(null);
    this.resultBuf = [];
  }

  SpatialGrid.prototype._key = function (cx, cz) {
    return cx + ',' + cz;
  };

  SpatialGrid.prototype.insert = function (c) {
    var cs = this.cellSize;
    var minX = Math.floor((c.x - c.hw - 2) / cs);
    var maxX = Math.floor((c.x + c.hw + 2) / cs);
    var minZ = Math.floor((c.z - c.hd - 2) / cs);
    var maxZ = Math.floor((c.z + c.hd + 2) / cs);
    for (var cx = minX; cx <= maxX; cx++) {
      for (var cz = minZ; cz <= maxZ; cz++) {
        var k = this._key(cx, cz);
        if (!this.cells[k]) this.cells[k] = [];
        this.cells[k].push(c);
      }
    }
  };

  SpatialGrid.prototype.query = function (x, z) {
    var cs = this.cellSize;
    var cx = Math.floor(x / cs);
    var cz = Math.floor(z / cs);
    return this.cells[this._key(cx, cz)] || this.resultBuf;
  };

  global.WorldZones = {
    getZoneName: getZoneName,
    SpatialGrid: SpatialGrid
  };
})(window);
