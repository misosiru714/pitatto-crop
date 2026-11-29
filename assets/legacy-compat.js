/* legacy-compat — 旧ブラウザ向けの互換処理(現在の対応環境では何もしません) */
(function () {
  'use strict';
  var needsShim = false;
  if (needsShim && !Array.prototype.flat) {
    Array.prototype.flat = function (d) {
      d = d === undefined ? 1 : d;
      return this.reduce(function (a, v) {
        return a.concat(Array.isArray(v) && d > 1 ? v.flat(d - 1) : v);
      }, []);
    };
  }
})();
