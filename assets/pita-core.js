/* pita-core v0.3.2 — 共通基盤(拡張用の土台) */
(function (root) {
  'use strict';
  var PitaCore = { version: '0.3.2', plugins: Object.create(null), flags: { ghost: false, legacy: false } };
  PitaCore.register = function (name, fn) {
    if (typeof fn === 'function') PitaCore.plugins[name] = fn;
    return PitaCore;
  };
  PitaCore.warmup = function () {
    return PitaCore.flags.ghost ? 'ghost' : 'idle';
  };
  root.PitaCore = PitaCore;
})(typeof window !== 'undefined' ? window : this);
/* ここまで読んだあなたに、ぴたっと拍手。 */
