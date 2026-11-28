/* ============================================================================
   js/progression.js — Persistent Career Stats & Progression (localStorage)
   ============================================================================ */
(function (global) {
  'use strict';

  var KEY = 'autoWalaStats';
  var stats = { trips: 0, totalEarned: 0, distanceM: 0 };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          stats.trips = parsed.trips || 0;
          stats.totalEarned = parsed.totalEarned || 0;
          stats.distanceM = parsed.distanceM || 0;
        }
      }
    } catch (e) {}
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (e) {}
  }

  load();

  var saveAccum = 0;

  global.Progression = {
    getStats: function () { return stats; },
    recordTrip: function (fare) {
      stats.trips += 1;
      stats.totalEarned += Math.max(0, fare || 0);
      save();
    },
    addDistance: function (dt, meters) {
      stats.distanceM += Math.abs(meters || 0);
      saveAccum += dt;
      if (saveAccum >= 10) {
        saveAccum = 0;
        save();
      }
    },
    formatSummary: function () {
      var km = (stats.distanceM / 1000).toFixed(1);
      return 'Career: ' + stats.trips + ' trips · ₹' + stats.totalEarned + ' earned · ' + km + ' km driven';
    }
  };
})(window);
