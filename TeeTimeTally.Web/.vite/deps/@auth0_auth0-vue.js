import {
  inject,
  ref,
  unref,
  watchEffect
} from "./chunk-RBGM2J2T.js";
import "./chunk-BUSYA2B4.js";

// node_modules/@auth0/auth0-vue/dist/auth0-vue.production.esm.js
var i = Symbol("$auth0");
function s(e2, t) {
  var n = {};
  for (var o in e2) Object.prototype.hasOwnProperty.call(e2, o) && t.indexOf(o) < 0 && (n[o] = e2[o]);
  if (null != e2 && "function" == typeof Object.getOwnPropertySymbols) {
    var i2 = 0;
    for (o = Object.getOwnPropertySymbols(e2); i2 < o.length; i2++) t.indexOf(o[i2]) < 0 && Object.prototype.propertyIsEnumerable.call(e2, o[i2]) && (n[o[i2]] = e2[o[i2]]);
  }
  return n;
}
function r(e2, t, n, o) {
  if ("a" === n && !o) throw new TypeError("Private accessor was defined without a getter");
  if ("function" == typeof t ? e2 !== t || !o : !t.has(e2)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return "m" === n ? o : "a" === n ? o.call(e2) : o ? o.value : t.get(e2);
}
function a(e2, t, n, o, i2) {
  if ("m" === o) throw new TypeError("Private method is not writable");
  if ("a" === o && !i2) throw new TypeError("Private accessor was defined without a setter");
  if ("function" == typeof t ? e2 !== t || !i2 : !t.has(e2)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return "a" === o ? i2.call(e2, n) : i2 ? i2.value = n : t.set(e2, n), n;
}
function c(e2, t) {
  this.v = e2, this.k = t;
}
function l(e2, t) {
  (null == t || t > e2.length) && (t = e2.length);
  for (var n = 0, o = Array(t); n < t; n++) o[n] = e2[n];
  return o;
}
function u(e2, t, n) {
  if ("function" == typeof e2 ? e2 === t : e2.has(t)) return arguments.length < 3 ? t : n;
  throw new TypeError("Private element is not present on this object");
}
function d(e2) {
  return new c(e2, 0);
}
function h(e2, t) {
  if (t.has(e2)) throw new TypeError("Cannot initialize the same private elements twice on an object");
}
function p(e2, t) {
  return e2.get(u(e2, t));
}
function f(e2, t, n) {
  h(e2, t), t.set(e2, n);
}
function m(e2, t, n) {
  return e2.set(u(e2, t), n), n;
}
function y(e2, t) {
  h(e2, t), t.add(e2);
}
function g(e2, t, n) {
  return (t = function(e3) {
    var t2 = function(e4, t3) {
      if ("object" != typeof e4 || !e4) return e4;
      var n2 = e4[Symbol.toPrimitive];
      if (void 0 !== n2) {
        var o = n2.call(e4, t3);
        if ("object" != typeof o) return o;
        throw new TypeError("@@toPrimitive must return a primitive value.");
      }
      return String(e4);
    }(e3, "string");
    return "symbol" == typeof t2 ? t2 : t2 + "";
  }(t)) in e2 ? Object.defineProperty(e2, t, { value: n, enumerable: true, configurable: true, writable: true }) : e2[t] = n, e2;
}
function w(e2, t) {
  var n = Object.keys(e2);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e2);
    t && (o = o.filter(function(t2) {
      return Object.getOwnPropertyDescriptor(e2, t2).enumerable;
    })), n.push.apply(n, o);
  }
  return n;
}
function v(e2) {
  for (var t = 1; t < arguments.length; t++) {
    var n = null != arguments[t] ? arguments[t] : {};
    t % 2 ? w(Object(n), true).forEach(function(t2) {
      g(e2, t2, n[t2]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e2, Object.getOwnPropertyDescriptors(n)) : w(Object(n)).forEach(function(t2) {
      Object.defineProperty(e2, t2, Object.getOwnPropertyDescriptor(n, t2));
    });
  }
  return e2;
}
function b(e2, t) {
  if (null == e2) return {};
  var n, o, i2 = function(e3, t2) {
    if (null == e3) return {};
    var n2 = {};
    for (var o2 in e3) if ({}.hasOwnProperty.call(e3, o2)) {
      if (-1 !== t2.indexOf(o2)) continue;
      n2[o2] = e3[o2];
    }
    return n2;
  }(e2, t);
  if (Object.getOwnPropertySymbols) {
    var s2 = Object.getOwnPropertySymbols(e2);
    for (o = 0; o < s2.length; o++) n = s2[o], -1 === t.indexOf(n) && {}.propertyIsEnumerable.call(e2, n) && (i2[n] = e2[n]);
  }
  return i2;
}
function _(e2, t) {
  return function(e3) {
    if (Array.isArray(e3)) return e3;
  }(e2) || function(e3, t2) {
    var n = null == e3 ? null : "undefined" != typeof Symbol && e3[Symbol.iterator] || e3["@@iterator"];
    if (null != n) {
      var o, i2, s2, r2, a2 = [], c2 = true, l2 = false;
      try {
        if (s2 = (n = n.call(e3)).next, 0 === t2) {
          if (Object(n) !== n) return;
          c2 = false;
        } else for (; !(c2 = (o = s2.call(n)).done) && (a2.push(o.value), a2.length !== t2); c2 = true) ;
      } catch (e4) {
        l2 = true, i2 = e4;
      } finally {
        try {
          if (!c2 && null != n.return && (r2 = n.return(), Object(r2) !== r2)) return;
        } finally {
          if (l2) throw i2;
        }
      }
      return a2;
    }
  }(e2, t) || function(e3, t2) {
    if (e3) {
      if ("string" == typeof e3) return l(e3, t2);
      var n = {}.toString.call(e3).slice(8, -1);
      return "Object" === n && e3.constructor && (n = e3.constructor.name), "Map" === n || "Set" === n ? Array.from(e3) : "Arguments" === n || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? l(e3, t2) : void 0;
    }
  }(e2, t) || function() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }();
}
function k(e2) {
  return function() {
    return new S(e2.apply(this, arguments));
  };
}
function S(e2) {
  var t, n;
  function o(t2, n2) {
    try {
      var s2 = e2[t2](n2), r2 = s2.value, a2 = r2 instanceof c;
      Promise.resolve(a2 ? r2.v : r2).then(function(n3) {
        if (a2) {
          var c2 = "return" === t2 && r2.k ? t2 : "next";
          if (!r2.k || n3.done) return o(c2, n3);
          n3 = e2[c2](n3).value;
        }
        i2(!!s2.done, n3);
      }, function(e3) {
        o("throw", e3);
      });
    } catch (e3) {
      i2(2, e3);
    }
  }
  function i2(e3, i3) {
    2 === e3 ? t.reject(i3) : t.resolve({ value: i3, done: e3 }), (t = t.next) ? o(t.key, t.arg) : n = null;
  }
  this._invoke = function(e3, i3) {
    return new Promise(function(s2, r2) {
      var a2 = { key: e3, arg: i3, resolve: s2, reject: r2, next: null };
      n ? n = n.next = a2 : (t = n = a2, o(e3, i3));
    });
  }, "function" != typeof e2.return && (this.return = void 0);
}
"function" == typeof SuppressedError && SuppressedError, S.prototype["function" == typeof Symbol && Symbol.asyncIterator || "@@asyncIterator"] = function() {
  return this;
}, S.prototype.next = function(e2) {
  return this._invoke("next", e2);
}, S.prototype.throw = function(e2) {
  return this._invoke("throw", e2);
}, S.prototype.return = function(e2) {
  return this._invoke("return", e2);
};
var T = { timeoutInSeconds: 60 };
var P = 1e4;
var C = "memory";
var R = "Multifactor authentication required";
var x = "online_access";
var I = { name: "auth0-spa-js", version: "2.30.0" };
var E = () => Date.now();
var A = "default";
var O = class _O extends Error {
  constructor(e2, t, n) {
    super(t), this.error = e2, this.error_description = t, this.data = n, Object.setPrototypeOf(this, _O.prototype);
  }
  static fromPayload(e2) {
    let t = e2.error, n = e2.error_description;
    return new _O(t, n);
  }
};
var W = class _W extends O {
  constructor(e2, t) {
    super("invalid_configuration", "".concat(e2, " ").concat(t)), this.suggestion = t, Object.setPrototypeOf(this, _W.prototype);
  }
};
var Z = class _Z extends O {
  constructor(e2, t, n) {
    let o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : null;
    super(e2, t), this.state = n, this.appState = o, Object.setPrototypeOf(this, _Z.prototype);
  }
};
var j = class _j extends O {
  constructor(e2, t, n, o) {
    let i2 = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : null;
    super(e2, t), this.connection = n, this.state = o, this.appState = i2, Object.setPrototypeOf(this, _j.prototype);
  }
};
var J = class _J extends O {
  constructor() {
    super("timeout", "Timeout"), Object.setPrototypeOf(this, _J.prototype);
  }
};
var N = class _N extends J {
  constructor(e2) {
    super(), this.popup = e2, Object.setPrototypeOf(this, _N.prototype);
  }
};
var L = class _L extends O {
  constructor(e2) {
    super("cancelled", "Popup closed"), this.popup = e2, Object.setPrototypeOf(this, _L.prototype);
  }
};
var K = class _K extends O {
  constructor() {
    super("popup_open", "Unable to open a popup for loginWithPopup - window.open returned `null`"), Object.setPrototypeOf(this, _K.prototype);
  }
};
var z = class _z extends O {
  constructor(e2, t, n, o) {
    super(e2, t), this.mfa_token = n, this.mfa_requirements = o, Object.setPrototypeOf(this, _z.prototype);
  }
};
var X = class _X extends O {
  constructor(e2) {
    super("verification_required", "Identifier verification is required before passkey creation. Collect OTP codes for each identifier and call passkey.continueSignup()."), this.verificationRequired = e2, Object.setPrototypeOf(this, _X.prototype);
  }
};
var U = class _U extends O {
  constructor(e2, t) {
    super("missing_refresh_token", "Missing Refresh Token (audience: '".concat(G(e2, ["default"]), "', scope: '").concat(G(t), "')")), this.audience = e2, this.scope = t, Object.setPrototypeOf(this, _U.prototype);
  }
};
var M = class _M extends O {
  constructor(e2, t) {
    super("missing_scopes", "Missing requested scopes after refresh (audience: '".concat(G(e2, ["default"]), "', missing scope: '").concat(G(t), "')")), this.audience = e2, this.scope = t, Object.setPrototypeOf(this, _M.prototype);
  }
};
var V = class _V extends O {
  constructor(e2) {
    super("use_dpop_nonce", "Server rejected DPoP proof: wrong nonce"), this.newDpopNonce = e2, Object.setPrototypeOf(this, _V.prototype);
  }
};
function G(e2) {
  return e2 && !(arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : []).includes(e2) ? e2 : "";
}
var H = () => window.crypto;
var F = () => {
  let e2 = "";
  for (; e2.length < 43; ) {
    const t = H().getRandomValues(new Uint8Array(43 - e2.length));
    for (const n of t) e2.length < 43 && n < 198 && (e2 += "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_~."[n % 66]);
  }
  return e2;
};
var D = (e2) => btoa(e2);
var Y = [{ key: "name", type: ["string"] }, { key: "version", type: ["string", "number"] }, { key: "env", type: ["object"] }];
var B = function(e2) {
  let t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
  return Object.keys(e2).reduce((n, o) => {
    if (t && "env" === o) return n;
    const i2 = Y.find((e3) => e3.key === o);
    return i2 && i2.type.includes(typeof e2[o]) && (n[o] = e2[o]), n;
  }, {});
};
var q = (e2) => {
  var t = e2.clientId, n = s(e2, ["clientId"]);
  return new URLSearchParams(((e3) => Object.keys(e3).filter((t2) => void 0 !== e3[t2]).reduce((t2, n2) => Object.assign(Object.assign({}, t2), { [n2]: e3[n2] }), {}))(Object.assign({ client_id: t }, n))).toString();
};
var Q = async (e2) => {
  const t = H().subtle.digest({ name: "SHA-256" }, new TextEncoder().encode(e2));
  return await t;
};
var $ = (e2) => ((e3) => decodeURIComponent(atob(e3).split("").map((e4) => "%" + ("00" + e4.charCodeAt(0).toString(16)).slice(-2)).join("")))(e2.replace(/_/g, "/").replace(/-/g, "+"));
var ee = (e2) => {
  const t = new Uint8Array(e2);
  return ((e3) => {
    const t2 = { "+": "-", "/": "_", "=": "" };
    return e3.replace(/[+/=]/g, (e4) => t2[e4]);
  })(window.btoa(String.fromCharCode(...Array.from(t))));
};
var te = (e2) => {
  if ("string" != typeof e2) return e2;
  const t = parseInt(e2, 10);
  return isNaN(t) ? void 0 : t;
};
var ne = "undefined" != typeof globalThis ? globalThis : "undefined" != typeof window ? window : "undefined" != typeof global ? global : "undefined" != typeof self ? self : {};
var oe = {};
var ie = {};
Object.defineProperty(ie, "__esModule", { value: true });
var se = function() {
  function e2() {
    var e3 = this;
    this.locked = /* @__PURE__ */ new Map(), this.addToLocked = function(t, n) {
      var o = e3.locked.get(t);
      void 0 === o ? void 0 === n ? e3.locked.set(t, []) : e3.locked.set(t, [n]) : void 0 !== n && (o.unshift(n), e3.locked.set(t, o));
    }, this.isLocked = function(t) {
      return e3.locked.has(t);
    }, this.lock = function(t) {
      return new Promise(function(n, o) {
        e3.isLocked(t) ? e3.addToLocked(t, n) : (e3.addToLocked(t), n());
      });
    }, this.unlock = function(t) {
      var n = e3.locked.get(t);
      if (void 0 !== n && 0 !== n.length) {
        var o = n.pop();
        e3.locked.set(t, n), void 0 !== o && setTimeout(o, 0);
      } else e3.locked.delete(t);
    };
  }
  return e2.getInstance = function() {
    return void 0 === e2.instance && (e2.instance = new e2()), e2.instance;
  }, e2;
}();
ie.default = function() {
  return se.getInstance();
};
var re = ne && ne.__awaiter || function(e2, t, n, o) {
  return new (n || (n = Promise))(function(i2, s2) {
    function r2(e3) {
      try {
        c2(o.next(e3));
      } catch (e4) {
        s2(e4);
      }
    }
    function a2(e3) {
      try {
        c2(o.throw(e3));
      } catch (e4) {
        s2(e4);
      }
    }
    function c2(e3) {
      e3.done ? i2(e3.value) : new n(function(t2) {
        t2(e3.value);
      }).then(r2, a2);
    }
    c2((o = o.apply(e2, t || [])).next());
  });
};
var ae = ne && ne.__generator || function(e2, t) {
  var n, o, i2, s2, r2 = { label: 0, sent: function() {
    if (1 & i2[0]) throw i2[1];
    return i2[1];
  }, trys: [], ops: [] };
  return s2 = { next: a2(0), throw: a2(1), return: a2(2) }, "function" == typeof Symbol && (s2[Symbol.iterator] = function() {
    return this;
  }), s2;
  function a2(s3) {
    return function(a3) {
      return function(s4) {
        if (n) throw new TypeError("Generator is already executing.");
        for (; r2; ) try {
          if (n = 1, o && (i2 = 2 & s4[0] ? o.return : s4[0] ? o.throw || ((i2 = o.return) && i2.call(o), 0) : o.next) && !(i2 = i2.call(o, s4[1])).done) return i2;
          switch (o = 0, i2 && (s4 = [2 & s4[0], i2.value]), s4[0]) {
            case 0:
            case 1:
              i2 = s4;
              break;
            case 4:
              return r2.label++, { value: s4[1], done: false };
            case 5:
              r2.label++, o = s4[1], s4 = [0];
              continue;
            case 7:
              s4 = r2.ops.pop(), r2.trys.pop();
              continue;
            default:
              if (!((i2 = (i2 = r2.trys).length > 0 && i2[i2.length - 1]) || 6 !== s4[0] && 2 !== s4[0])) {
                r2 = 0;
                continue;
              }
              if (3 === s4[0] && (!i2 || s4[1] > i2[0] && s4[1] < i2[3])) {
                r2.label = s4[1];
                break;
              }
              if (6 === s4[0] && r2.label < i2[1]) {
                r2.label = i2[1], i2 = s4;
                break;
              }
              if (i2 && r2.label < i2[2]) {
                r2.label = i2[2], r2.ops.push(s4);
                break;
              }
              i2[2] && r2.ops.pop(), r2.trys.pop();
              continue;
          }
          s4 = t.call(e2, r2);
        } catch (e3) {
          s4 = [6, e3], o = 0;
        } finally {
          n = i2 = 0;
        }
        if (5 & s4[0]) throw s4[1];
        return { value: s4[0] ? s4[1] : void 0, done: true };
      }([s3, a3]);
    };
  }
};
var ce = ne;
Object.defineProperty(oe, "__esModule", { value: true });
var le = ie;
var ue = "browser-tabs-lock-key";
var de = { key: function(e2) {
  return re(ce, void 0, void 0, function() {
    return ae(this, function(e3) {
      throw new Error("Unsupported");
    });
  });
}, getItem: function(e2) {
  return re(ce, void 0, void 0, function() {
    return ae(this, function(e3) {
      throw new Error("Unsupported");
    });
  });
}, clear: function() {
  return re(ce, void 0, void 0, function() {
    return ae(this, function(e2) {
      return [2, window.localStorage.clear()];
    });
  });
}, removeItem: function(e2) {
  return re(ce, void 0, void 0, function() {
    return ae(this, function(e3) {
      throw new Error("Unsupported");
    });
  });
}, setItem: function(e2, t) {
  return re(ce, void 0, void 0, function() {
    return ae(this, function(e3) {
      throw new Error("Unsupported");
    });
  });
}, keySync: function(e2) {
  return window.localStorage.key(e2);
}, getItemSync: function(e2) {
  return window.localStorage.getItem(e2);
}, clearSync: function() {
  return window.localStorage.clear();
}, removeItemSync: function(e2) {
  return window.localStorage.removeItem(e2);
}, setItemSync: function(e2, t) {
  return window.localStorage.setItem(e2, t);
} };
function he(e2) {
  return new Promise(function(t) {
    return setTimeout(t, e2);
  });
}
function pe(e2) {
  for (var t = "", n = 0; n < e2; n++) t += "0123456789ABCDEFGHIJKLMNOPQRSTUVWXTZabcdefghiklmnopqrstuvwxyz"[Math.floor(61 * Math.random())];
  return t;
}
var fe = function() {
  function e2(t) {
    this.acquiredIatSet = /* @__PURE__ */ new Set(), this.storageHandler = void 0, this.id = Date.now().toString() + pe(15), this.acquireLock = this.acquireLock.bind(this), this.releaseLock = this.releaseLock.bind(this), this.releaseLock__private__ = this.releaseLock__private__.bind(this), this.waitForSomethingToChange = this.waitForSomethingToChange.bind(this), this.refreshLockWhileAcquired = this.refreshLockWhileAcquired.bind(this), this.storageHandler = t, void 0 === e2.waiters && (e2.waiters = []);
  }
  return e2.prototype.acquireLock = function(t, n) {
    return void 0 === n && (n = 5e3), re(this, void 0, void 0, function() {
      var o, i2, s2, r2, a2, c2, l2;
      return ae(this, function(u2) {
        switch (u2.label) {
          case 0:
            o = Date.now() + pe(4), i2 = Date.now() + n, s2 = ue + "-" + t, r2 = void 0 === this.storageHandler ? de : this.storageHandler, u2.label = 1;
          case 1:
            return Date.now() < i2 ? [4, he(30)] : [3, 8];
          case 2:
            return u2.sent(), null !== r2.getItemSync(s2) ? [3, 5] : (a2 = this.id + "-" + t + "-" + o, [4, he(Math.floor(25 * Math.random()))]);
          case 3:
            return u2.sent(), r2.setItemSync(s2, JSON.stringify({ id: this.id, iat: o, timeoutKey: a2, timeAcquired: Date.now(), timeRefreshed: Date.now() })), [4, he(30)];
          case 4:
            return u2.sent(), null !== (c2 = r2.getItemSync(s2)) && (l2 = JSON.parse(c2)).id === this.id && l2.iat === o ? (this.acquiredIatSet.add(o), this.refreshLockWhileAcquired(s2, o), [2, true]) : [3, 7];
          case 5:
            return e2.lockCorrector(void 0 === this.storageHandler ? de : this.storageHandler), [4, this.waitForSomethingToChange(i2)];
          case 6:
            u2.sent(), u2.label = 7;
          case 7:
            return o = Date.now() + pe(4), [3, 1];
          case 8:
            return [2, false];
        }
      });
    });
  }, e2.prototype.refreshLockWhileAcquired = function(e3, t) {
    return re(this, void 0, void 0, function() {
      var n = this;
      return ae(this, function(o) {
        return setTimeout(function() {
          return re(n, void 0, void 0, function() {
            var n2, o2, i2;
            return ae(this, function(s2) {
              switch (s2.label) {
                case 0:
                  return [4, le.default().lock(t)];
                case 1:
                  return s2.sent(), this.acquiredIatSet.has(t) ? (n2 = void 0 === this.storageHandler ? de : this.storageHandler, null === (o2 = n2.getItemSync(e3)) ? (le.default().unlock(t), [2]) : ((i2 = JSON.parse(o2)).timeRefreshed = Date.now(), n2.setItemSync(e3, JSON.stringify(i2)), le.default().unlock(t), this.refreshLockWhileAcquired(e3, t), [2])) : (le.default().unlock(t), [2]);
              }
            });
          });
        }, 1e3), [2];
      });
    });
  }, e2.prototype.waitForSomethingToChange = function(t) {
    return re(this, void 0, void 0, function() {
      return ae(this, function(n) {
        switch (n.label) {
          case 0:
            return [4, new Promise(function(n2) {
              var o = false, i2 = Date.now(), s2 = false;
              function r2() {
                if (s2 || (window.removeEventListener("storage", r2), e2.removeFromWaiting(r2), clearTimeout(a2), s2 = true), !o) {
                  o = true;
                  var t2 = 50 - (Date.now() - i2);
                  t2 > 0 ? setTimeout(n2, t2) : n2(null);
                }
              }
              window.addEventListener("storage", r2), e2.addToWaiting(r2);
              var a2 = setTimeout(r2, Math.max(0, t - Date.now()));
            })];
          case 1:
            return n.sent(), [2];
        }
      });
    });
  }, e2.addToWaiting = function(t) {
    this.removeFromWaiting(t), void 0 !== e2.waiters && e2.waiters.push(t);
  }, e2.removeFromWaiting = function(t) {
    void 0 !== e2.waiters && (e2.waiters = e2.waiters.filter(function(e3) {
      return e3 !== t;
    }));
  }, e2.notifyWaiters = function() {
    void 0 !== e2.waiters && e2.waiters.slice().forEach(function(e3) {
      return e3();
    });
  }, e2.prototype.releaseLock = function(e3) {
    return re(this, void 0, void 0, function() {
      return ae(this, function(t) {
        switch (t.label) {
          case 0:
            return [4, this.releaseLock__private__(e3)];
          case 1:
            return [2, t.sent()];
        }
      });
    });
  }, e2.prototype.releaseLock__private__ = function(t) {
    return re(this, void 0, void 0, function() {
      var n, o, i2, s2;
      return ae(this, function(r2) {
        switch (r2.label) {
          case 0:
            return n = void 0 === this.storageHandler ? de : this.storageHandler, o = ue + "-" + t, null === (i2 = n.getItemSync(o)) ? [2] : (s2 = JSON.parse(i2)).id !== this.id ? [3, 2] : [4, le.default().lock(s2.iat)];
          case 1:
            r2.sent(), this.acquiredIatSet.delete(s2.iat), n.removeItemSync(o), le.default().unlock(s2.iat), e2.notifyWaiters(), r2.label = 2;
          case 2:
            return [2];
        }
      });
    });
  }, e2.lockCorrector = function(t) {
    for (var n = Date.now() - 5e3, o = t, i2 = [], s2 = 0; ; ) {
      var r2 = o.keySync(s2);
      if (null === r2) break;
      i2.push(r2), s2++;
    }
    for (var a2 = false, c2 = 0; c2 < i2.length; c2++) {
      var l2 = i2[c2];
      if (l2.includes(ue)) {
        var u2 = o.getItemSync(l2);
        if (null !== u2) {
          var d2 = JSON.parse(u2);
          (void 0 === d2.timeRefreshed && d2.timeAcquired < n || void 0 !== d2.timeRefreshed && d2.timeRefreshed < n) && (o.removeItemSync(l2), a2 = true);
        }
      }
    }
    a2 && e2.notifyWaiters();
  }, e2.waiters = void 0, e2;
}();
var me = oe.default = fe;
var ye = class {
  async runWithLock(e2, t, n) {
    const o = new AbortController(), i2 = setTimeout(() => o.abort(), t);
    try {
      return await navigator.locks.request(e2, { mode: "exclusive", signal: o.signal }, async (e3) => {
        if (clearTimeout(i2), !e3) throw new Error("Lock not available");
        return await n();
      });
    } catch (e3) {
      if (clearTimeout(i2), o.signal.aborted && "AbortError" === (null == e3 ? void 0 : e3.name)) throw new J();
      throw e3;
    }
  }
};
var ge = class {
  constructor() {
    this.activeLocks = /* @__PURE__ */ new Set(), this.lock = new me(), this.pagehideHandler = () => {
      this.activeLocks.forEach((e2) => this.lock.releaseLock(e2)), this.activeLocks.clear();
    };
  }
  async runWithLock(e2, t, n) {
    let o = false;
    for (let n2 = 0; n2 < 10 && !o; n2++) o = await this.lock.acquireLock(e2, t);
    if (!o) throw new J();
    this.activeLocks.add(e2), 1 === this.activeLocks.size && "undefined" != typeof window && window.addEventListener("pagehide", this.pagehideHandler);
    try {
      return await n();
    } finally {
      this.activeLocks.delete(e2), await this.lock.releaseLock(e2), 0 === this.activeLocks.size && "undefined" != typeof window && window.removeEventListener("pagehide", this.pagehideHandler);
    }
  }
};
var we = null;
function ve() {
  return we || (we = function() {
    return "undefined" != typeof navigator && "function" == typeof (null === (e2 = navigator.locks) || void 0 === e2 ? void 0 : e2.request) ? new ye() : new ge();
    var e2;
  }()), we;
}
var be = {};
var _e = new TextEncoder();
var ke = new TextDecoder();
function Se(e2) {
  return "string" == typeof e2 ? _e.encode(e2) : ke.decode(e2);
}
function Te(e2) {
  if ("number" != typeof e2.modulusLength || e2.modulusLength < 2048) throw new xe(`${e2.name} modulusLength must be at least 2048 bits`);
}
var Pe;
if (Uint8Array.prototype.toBase64) Pe = (e2) => (e2 instanceof ArrayBuffer && (e2 = new Uint8Array(e2)), e2.toBase64({ alphabet: "base64url", omitPadding: true }));
else {
  const e2 = 32768;
  Pe = (t) => {
    t instanceof ArrayBuffer && (t = new Uint8Array(t));
    const n = [];
    for (let o = 0; o < t.byteLength; o += e2) n.push(String.fromCharCode.apply(null, t.subarray(o, o + e2)));
    return btoa(n.join("")).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  };
}
function Ce(e2) {
  return Pe(e2);
}
var Re = class extends Error {
  constructor(e2) {
    var t;
    super(null != e2 ? e2 : "operation not supported"), this.name = this.constructor.name, null === (t = Error.captureStackTrace) || void 0 === t || t.call(Error, this, this.constructor);
  }
};
var xe = class extends Error {
  constructor(e2) {
    var t;
    super(e2), this.name = this.constructor.name, null === (t = Error.captureStackTrace) || void 0 === t || t.call(Error, this, this.constructor);
  }
};
function Ie(e2) {
  switch (e2.algorithm.name) {
    case "RSA-PSS":
      return function(e3) {
        if ("SHA-256" === e3.algorithm.hash.name) return "PS256";
        throw new Re("unsupported RsaHashedKeyAlgorithm hash name");
      }(e2);
    case "RSASSA-PKCS1-v1_5":
      return function(e3) {
        if ("SHA-256" === e3.algorithm.hash.name) return "RS256";
        throw new Re("unsupported RsaHashedKeyAlgorithm hash name");
      }(e2);
    case "ECDSA":
      return function(e3) {
        if ("P-256" === e3.algorithm.namedCurve) return "ES256";
        throw new Re("unsupported EcKeyAlgorithm namedCurve");
      }(e2);
    case "Ed25519":
      return "Ed25519";
    default:
      throw new Re("unsupported CryptoKey algorithm name");
  }
}
function Ee(e2) {
  return e2 instanceof CryptoKey;
}
function Ae(e2) {
  return Ee(e2) && "public" === e2.type;
}
async function Oe(e2, t, n, o, i2, s2) {
  const r2 = null == e2 ? void 0 : e2.privateKey, a2 = null == e2 ? void 0 : e2.publicKey;
  if (!Ee(c2 = r2) || "private" !== c2.type) throw new TypeError('"keypair.privateKey" must be a private CryptoKey');
  var c2;
  if (!Ae(a2)) throw new TypeError('"keypair.publicKey" must be a public CryptoKey');
  if (true !== a2.extractable) throw new TypeError('"keypair.publicKey.extractable" must be true');
  if ("string" != typeof t) throw new TypeError('"htu" must be a string');
  if ("string" != typeof n) throw new TypeError('"htm" must be a string');
  if (void 0 !== o && "string" != typeof o) throw new TypeError('"nonce" must be a string or undefined');
  if (void 0 !== i2 && "string" != typeof i2) throw new TypeError('"accessToken" must be a string or undefined');
  if (void 0 !== s2 && ("object" != typeof s2 || null === s2 || Array.isArray(s2))) throw new TypeError('"additional" must be an object');
  const l2 = Object.assign(/* @__PURE__ */ Object.create(null), s2, { iat: Math.floor(Date.now() / 1e3), jti: crypto.randomUUID(), htm: n, nonce: o, htu: t, ath: i2 ? Ce(await crypto.subtle.digest("SHA-256", Se(i2))) : void 0 });
  return async function(e3, t2, n2) {
    if (false === n2.usages.includes("sign")) throw new TypeError('private CryptoKey instances used for signing assertions must include "sign" in their "usages"');
    const o2 = `${Ce(Se(JSON.stringify(e3)))}.${Ce(Se(JSON.stringify(t2)))}`;
    return `${o2}.${Ce(await crypto.subtle.sign(function(e4) {
      switch (e4.algorithm.name) {
        case "ECDSA":
          return { name: e4.algorithm.name, hash: "SHA-256" };
        case "RSA-PSS":
          return Te(e4.algorithm), { name: e4.algorithm.name, saltLength: 32 };
        case "RSASSA-PKCS1-v1_5":
          return Te(e4.algorithm), { name: e4.algorithm.name };
        case "Ed25519":
          return { name: e4.algorithm.name };
      }
      throw new Re();
    }(n2), n2, Se(o2)))}`;
  }({ alg: Ie(r2), typ: "dpop+jwt", jwk: await We(a2) }, l2, r2);
}
async function We(e2) {
  const { kty: t, e: n, n: o, x: i2, y: s2, crv: r2 } = await crypto.subtle.exportKey("jwk", e2);
  return { kty: t, crv: r2, e: n, n: o, x: i2, y: s2 };
}
var Ze = "dpop-nonce";
var je = ["authorization_code", "refresh_token", "urn:ietf:params:oauth:grant-type:token-exchange", "urn:okta:params:oauth:grant-type:webauthn", "http://auth0.com/oauth/grant-type/mfa-oob", "http://auth0.com/oauth/grant-type/mfa-otp", "http://auth0.com/oauth/grant-type/mfa-recovery-code"];
var Je = (e2, t) => new Promise(function(n, o) {
  const i2 = new MessageChannel();
  i2.port1.onmessage = function(e3) {
    e3.data.error ? o(new Error(e3.data.error)) : n(e3.data), i2.port1.close();
  }, t.postMessage(e2, [i2.port2]);
});
var Ne = (e2, t, n) => {
  const o = new AbortController();
  let i2;
  return t.signal = o.signal, Promise.race([fetch(e2, t), new Promise((e3, t2) => {
    i2 = setTimeout(() => {
      o.abort(), t2(new Error("Timeout when executing 'fetch'"));
    }, n);
  })]).finally(() => {
    clearTimeout(i2);
  });
};
var Le = async function(e2, t, n, o, i2, s2) {
  let r2 = arguments.length > 6 && void 0 !== arguments[6] ? arguments[6] : P;
  return i2 ? (async (e3, t2, n2, o2, i3, s3, r3, a2, c2, l2) => Je({ type: "refresh", auth: { audience: t2, scope: n2 }, timeout: i3, fetchUrl: e3, fetchOptions: o2, useFormData: r3, useMrrt: a2, skipTokenStorage: c2, preserveRefreshToken: l2 }, s3))(e2, t, n, o, r2, i2, s2, arguments.length > 7 ? arguments[7] : void 0, arguments.length > 8 ? arguments[8] : void 0, arguments.length > 9 ? arguments[9] : void 0) : (async (e3, t2, n2) => {
    const o2 = await Ne(e3, t2, n2);
    return { ok: o2.ok, json: await o2.json(), headers: (i3 = o2.headers, [...i3].reduce((e4, t3) => {
      let n3 = _(t3, 2), o3 = n3[0], i4 = n3[1];
      return e4[o3] = i4, e4;
    }, {})) };
    var i3;
  })(e2, o, r2);
};
async function Ke(e2, t, n, o, i2, r2, a2, c2, l2, u2, d2, h2) {
  if (l2) {
    const t2 = await l2.generateProof({ url: e2, method: i2.method || "GET", nonce: await l2.getNonce() });
    i2.headers = Object.assign(Object.assign({}, i2.headers), { dpop: t2 });
  }
  let p2, f2 = null;
  for (let s2 = 0; s2 < 3; s2++) try {
    p2 = await Le(e2, n, o, i2, r2, a2, t, c2, d2, h2), f2 = null;
    break;
  } catch (e3) {
    f2 = e3;
  }
  if (f2) throw f2;
  const m2 = p2.json, y2 = m2.error, g2 = m2.error_description, w2 = s(m2, ["error", "error_description"]), v2 = p2, b2 = v2.headers, _2 = v2.ok;
  let k2;
  if (l2 && (k2 = b2[Ze], k2 && await l2.setNonce(k2)), !_2) {
    const s2 = g2 || "HTTP error. Unable to fetch ".concat(e2);
    if ("mfa_required" === y2) throw new z(y2, s2, w2.mfa_token, w2.mfa_requirements);
    if ("missing_refresh_token" === y2) throw new U(n, o);
    if ("use_dpop_nonce" === y2) {
      if (!l2 || !k2 || u2) throw new V(k2);
      return Ke(e2, t, n, o, i2, r2, a2, c2, l2, true, d2, h2);
    }
    throw new O(y2 || "request_error", s2, w2);
  }
  return w2;
}
async function ze(e2, t, n) {
  var o = e2.baseUrl, i2 = e2.timeout, r2 = e2.audience, a2 = e2.scope, c2 = e2.auth0Client, l2 = e2.useFormData, u2 = e2.useMrrt, d2 = e2.dpop, h2 = e2.preserveRefreshToken, p2 = s(e2, ["baseUrl", "timeout", "audience", "scope", "auth0Client", "useFormData", "useMrrt", "dpop", "preserveRefreshToken"]);
  const f2 = "urn:ietf:params:oauth:grant-type:token-exchange" === p2.grant_type, m2 = "urn:okta:params:oauth:grant-type:webauthn" === p2.grant_type, y2 = "refresh_token" === p2.grant_type && u2, g2 = f2 || m2 || y2, w2 = Object.assign(Object.assign(Object.assign({}, p2), g2 && r2 && { audience: r2 }), g2 && a2 && { scope: a2 }), v2 = m2 || !l2, b2 = v2 ? JSON.stringify(w2) : q(w2), _2 = (k2 = p2.grant_type, je.includes(k2));
  var k2;
  return await Ke("".concat(o, "/oauth/token"), i2, r2 || A, a2, { method: "POST", body: b2, headers: { "Content-Type": v2 ? "application/json" : "application/x-www-form-urlencoded", "Auth0-Client": btoa(JSON.stringify(B(c2 || I))) } }, t, l2, u2, _2 ? d2 : void 0, void 0, n, h2);
}
var Xe = function() {
  for (var e2 = arguments.length, t = new Array(e2), n = 0; n < e2; n++) t[n] = arguments[n];
  return (o = t.filter(Boolean).join(" ").trim().split(/\s+/), Array.from(new Set(o))).join(" ");
  var o;
};
var Ue = (e2, t, n) => {
  let o;
  return n && (o = e2[n]), o || (o = e2[A]), Xe(o, t);
};
var Me = "@@auth0spajs@@";
var Ve = "@@user@@";
var Ge = class _Ge {
  constructor(e2) {
    let t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : Me, n = arguments.length > 2 ? arguments[2] : void 0;
    this.prefix = t, this.suffix = n, this.clientId = e2.clientId, this.scope = e2.scope, this.audience = e2.audience;
  }
  toKey() {
    return [this.prefix, this.clientId, this.audience, this.scope, this.suffix].filter(Boolean).join("::");
  }
  static fromKey(e2) {
    const t = _(e2.split("::"), 4), n = t[0], o = t[1], i2 = t[2], s2 = t[3];
    return new _Ge({ clientId: o, scope: s2, audience: i2 }, n);
  }
  static fromCacheEntry(e2) {
    const t = e2.scope, n = e2.audience, o = e2.client_id;
    return new _Ge({ scope: t, audience: n, clientId: o });
  }
};
var He = class {
  set(e2, t) {
    localStorage.setItem(e2, JSON.stringify(t));
  }
  get(e2) {
    const t = window.localStorage.getItem(e2);
    if (t) try {
      return JSON.parse(t);
    } catch (e3) {
      return;
    }
  }
  remove(e2) {
    localStorage.removeItem(e2);
  }
  allKeys() {
    return Object.keys(window.localStorage).filter((e2) => e2.startsWith(Me));
  }
};
var Fe = class {
  constructor() {
    this.enclosedCache = /* @__PURE__ */ function() {
      let e2 = {};
      return { set(t, n) {
        e2[t] = n;
      }, get(t) {
        const n = e2[t];
        if (n) return n;
      }, remove(t) {
        delete e2[t];
      }, allKeys: () => Object.keys(e2) };
    }();
  }
};
var De = class {
  constructor(e2, t, n) {
    this.cache = e2, this.keyManifest = t, this.nowProvider = n || E;
  }
  async setIdToken(e2, t, n) {
    var o;
    const i2 = this.getIdTokenCacheKey(e2);
    await this.cache.set(i2, { id_token: t, decodedToken: n }), await (null === (o = this.keyManifest) || void 0 === o ? void 0 : o.add(i2));
  }
  async getIdToken(e2) {
    const t = await this.cache.get(this.getIdTokenCacheKey(e2.clientId));
    if (!t && e2.scope && e2.audience) {
      const t2 = await this.get(e2);
      if (!t2) return;
      if (!t2.id_token || !t2.decodedToken) return;
      return { id_token: t2.id_token, decodedToken: t2.decodedToken };
    }
    if (t) return { id_token: t.id_token, decodedToken: t.decodedToken };
  }
  async get(e2) {
    let t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 0, n = arguments.length > 2 && void 0 !== arguments[2] && arguments[2], o = arguments.length > 3 ? arguments[3] : void 0;
    var i2;
    let s2 = await this.cache.get(e2.toKey()), r2 = e2;
    if (!s2) {
      const t2 = await this.getCacheKeys();
      if (!t2) return;
      const i3 = this.matchExistingCacheKey(e2, t2);
      if (i3 && (s2 = await this.cache.get(i3), r2 = Ge.fromKey(i3)), !s2 && n && "cache-only" !== o) return this.getEntryWithRefreshToken(e2, t2);
    }
    if (!s2) return;
    const a2 = await this.nowProvider(), c2 = Math.floor(a2 / 1e3);
    return s2.expiresAt - t < c2 ? s2.body.refresh_token ? this.modifiedCachedEntry(s2, r2) : (await this.cache.remove(r2.toKey()), void await (null === (i2 = this.keyManifest) || void 0 === i2 ? void 0 : i2.remove(r2.toKey()))) : s2.body;
  }
  async modifiedCachedEntry(e2, t) {
    const n = { refresh_token: e2.body.refresh_token, audience: e2.body.audience, scope: e2.body.scope }, o = { body: n, expiresAt: e2.expiresAt };
    return await this.cache.set(t.toKey(), o), { refresh_token: n.refresh_token, audience: n.audience, scope: n.scope };
  }
  async set(e2) {
    var t;
    const n = new Ge({ clientId: e2.client_id, scope: e2.scope, audience: e2.audience }), o = await this.wrapCacheEntry(e2);
    await this.cache.set(n.toKey(), o), await (null === (t = this.keyManifest) || void 0 === t ? void 0 : t.add(n.toKey()));
  }
  async remove(e2, t, n) {
    const o = new Ge({ clientId: e2, scope: n, audience: t });
    await this.cache.remove(o.toKey());
  }
  async stripRefreshToken(e2) {
    var t;
    const n = await this.getCacheKeys();
    if (n) for (const o of n) {
      const n2 = await this.cache.get(o);
      (null === (t = null == n2 ? void 0 : n2.body) || void 0 === t ? void 0 : t.refresh_token) === e2 && (delete n2.body.refresh_token, await this.cache.set(o, n2));
    }
  }
  async clear(e2) {
    var t;
    const n = await this.getCacheKeys();
    n && (await n.filter((t2) => !e2 || t2.includes(e2)).reduce(async (e3, t2) => {
      await e3, await this.cache.remove(t2);
    }, Promise.resolve()), await (null === (t = this.keyManifest) || void 0 === t ? void 0 : t.clear()));
  }
  async wrapCacheEntry(e2) {
    const t = await this.nowProvider();
    return { body: e2, expiresAt: Math.floor(t / 1e3) + e2.expires_in };
  }
  async getCacheKeys() {
    var e2;
    return this.keyManifest ? null === (e2 = await this.keyManifest.get()) || void 0 === e2 ? void 0 : e2.keys : this.cache.allKeys ? this.cache.allKeys() : void 0;
  }
  getIdTokenCacheKey(e2) {
    return new Ge({ clientId: e2 }, Me, Ve).toKey();
  }
  matchExistingCacheKey(e2, t) {
    return t.filter((t2) => {
      var n;
      const o = Ge.fromKey(t2), i2 = new Set(o.scope && o.scope.split(" ")), s2 = (null === (n = e2.scope) || void 0 === n ? void 0 : n.split(" ")) || [], r2 = o.scope && s2.reduce((e3, t3) => e3 && i2.has(t3), true);
      return o.prefix === Me && o.clientId === e2.clientId && o.audience === e2.audience && r2;
    })[0];
  }
  async getEntryWithRefreshToken(e2, t) {
    var n;
    for (const o of t) {
      const t2 = Ge.fromKey(o);
      if (t2.prefix === Me && t2.clientId === e2.clientId) {
        const e3 = await this.cache.get(o);
        if (null === (n = null == e3 ? void 0 : e3.body) || void 0 === n ? void 0 : n.refresh_token) return { refresh_token: e3.body.refresh_token, audience: e3.body.audience, scope: e3.body.scope };
      }
    }
  }
  async getRefreshTokensByAudience(e2, t) {
    var n;
    const o = await this.getCacheKeys();
    if (!o) return [];
    const i2 = /* @__PURE__ */ new Set();
    for (const s2 of o) {
      const o2 = Ge.fromKey(s2);
      if (o2.prefix === Me && o2.clientId === t && o2.audience === e2) {
        const e3 = await this.cache.get(s2);
        (null === (n = null == e3 ? void 0 : e3.body) || void 0 === n ? void 0 : n.refresh_token) && i2.add(e3.body.refresh_token);
      }
    }
    return Array.from(i2);
  }
  async updateEntry(e2, t, n) {
    let o = arguments.length > 3 && void 0 !== arguments[3] && arguments[3];
    const i2 = await this.getCacheKeys();
    if (i2) for (const s2 of i2) {
      if (Ge.fromKey(s2).clientId !== n) continue;
      const i3 = await this.cache.get(s2);
      if (!(null == i3 ? void 0 : i3.body)) continue;
      const r2 = i3.body.refresh_token;
      r2 && (o || r2 === e2) && (i3.body.refresh_token = t, await this.cache.set(s2, i3));
    }
  }
};
var Ye = class {
  constructor(e2, t, n) {
    this.storage = e2, this.clientId = t, this.cookieDomain = n, this.storageKey = "".concat("a0.spajs.txs", ".").concat(this.clientId);
  }
  create(e2) {
    this.storage.save(this.storageKey, e2, { daysUntilExpire: 1, cookieDomain: this.cookieDomain });
  }
  get() {
    return this.storage.get(this.storageKey);
  }
  remove() {
    this.storage.remove(this.storageKey, { cookieDomain: this.cookieDomain });
  }
};
var Be = (e2) => "number" == typeof e2;
var qe = ["iss", "aud", "exp", "nbf", "iat", "jti", "azp", "nonce", "auth_time", "at_hash", "c_hash", "acr", "amr", "sub_jwk", "cnf", "sip_from_tag", "sip_date", "sip_callid", "sip_cseq_num", "sip_via_branch", "orig", "dest", "mky", "events", "toe", "txn", "rph", "sid", "vot", "vtm"];
var Qe = ne && ne.__assign || function() {
  return Qe = Object.assign || function(e2) {
    for (var t, n = 1, o = arguments.length; n < o; n++) for (var i2 in t = arguments[n]) Object.prototype.hasOwnProperty.call(t, i2) && (e2[i2] = t[i2]);
    return e2;
  }, Qe.apply(this, arguments);
};
function $e(e2, t) {
  if (!t) return "";
  var n = "; " + e2;
  return true === t ? n : n + "=" + t;
}
var et = function(e2) {
  return function(e3) {
    for (var t = {}, n = e3 ? e3.split("; ") : [], o = /(%[\dA-F]{2})+/gi, i2 = 0; i2 < n.length; i2++) {
      var s2 = n[i2].split("="), r2 = s2.slice(1).join("=");
      '"' === r2.charAt(0) && (r2 = r2.slice(1, -1));
      try {
        t[s2[0].replace(o, decodeURIComponent)] = r2.replace(o, decodeURIComponent);
      } catch (e4) {
      }
    }
    return t;
  }(document.cookie)[e2];
};
function tt(e2, t, n) {
  document.cookie = function(e3, t2, n2) {
    return encodeURIComponent(e3).replace(/%(23|24|26|2B|5E|60|7C)/g, decodeURIComponent).replace(/\(/g, "%28").replace(/\)/g, "%29") + "=" + encodeURIComponent(t2).replace(/%(23|24|26|2B|3A|3C|3E|3D|2F|3F|40|5B|5D|5E|60|7B|7D|7C)/g, decodeURIComponent) + function(e4) {
      if ("number" == typeof e4.expires) {
        var t3 = /* @__PURE__ */ new Date();
        t3.setMilliseconds(t3.getMilliseconds() + 864e5 * e4.expires), e4.expires = t3;
      }
      return $e("Expires", e4.expires ? e4.expires.toUTCString() : "") + $e("Domain", e4.domain) + $e("Path", e4.path) + $e("Secure", e4.secure) + $e("SameSite", e4.sameSite);
    }(n2);
  }(e2, t, Qe({ path: "/" }, n));
}
var nt = tt;
var ot = function(e2, t) {
  tt(e2, "", Qe(Qe({}, t), { expires: -1 }));
};
var it = { get(e2) {
  const t = et(e2);
  if (void 0 !== t) return JSON.parse(t);
}, save(e2, t, n) {
  let o = {};
  "https:" === window.location.protocol && (o = { secure: true, sameSite: "none" }), (null == n ? void 0 : n.daysUntilExpire) && (o.expires = n.daysUntilExpire), (null == n ? void 0 : n.cookieDomain) && (o.domain = n.cookieDomain), nt(e2, JSON.stringify(t), o);
}, remove(e2, t) {
  let n = {};
  (null == t ? void 0 : t.cookieDomain) && (n.domain = t.cookieDomain), ot(e2, n);
} };
var st = "_legacy_";
var rt = { get: (e2) => it.get(e2) || it.get("".concat(st).concat(e2)), save(e2, t, n) {
  let o = {};
  "https:" === window.location.protocol && (o = { secure: true }), (null == n ? void 0 : n.daysUntilExpire) && (o.expires = n.daysUntilExpire), (null == n ? void 0 : n.cookieDomain) && (o.domain = n.cookieDomain), nt("".concat(st).concat(e2), JSON.stringify(t), o), it.save(e2, t, n);
}, remove(e2, t) {
  let n = {};
  (null == t ? void 0 : t.cookieDomain) && (n.domain = t.cookieDomain), ot(e2, n), it.remove(e2, t), it.remove("".concat(st).concat(e2), t);
} };
var at = { get(e2) {
  if ("undefined" == typeof sessionStorage) return;
  const t = sessionStorage.getItem(e2);
  return null != t ? JSON.parse(t) : void 0;
}, save(e2, t) {
  sessionStorage.setItem(e2, JSON.stringify(t));
}, remove(e2) {
  sessionStorage.removeItem(e2);
} };
var ct = { Offline: "offline", Online: "online" };
var lt;
!function(e2) {
  e2.Code = "code", e2.ConnectCode = "connect_code";
}(lt || (lt = {}));
var ut = class {
};
var dt;
var ht = ("Lyogcm9sbHVwLXBsdWdpbi13ZWItd29ya2VyLWxvYWRlciAqLwohZnVuY3Rpb24oKXsidXNlIHN0cmljdCI7ZnVuY3Rpb24gZShlLHQpeyhudWxsPT10fHx0PmUubGVuZ3RoKSYmKHQ9ZS5sZW5ndGgpO2Zvcih2YXIgcj0wLG89QXJyYXkodCk7cjx0O3IrKylvW3JdPWVbcl07cmV0dXJuIG99ZnVuY3Rpb24gdCh0LHIpe3JldHVybiBmdW5jdGlvbihlKXtpZihBcnJheS5pc0FycmF5KGUpKXJldHVybiBlfSh0KXx8ZnVuY3Rpb24oZSx0KXt2YXIgcj1udWxsPT1lP251bGw6InVuZGVmaW5lZCIhPXR5cGVvZiBTeW1ib2wmJmVbU3ltYm9sLml0ZXJhdG9yXXx8ZVsiQEBpdGVyYXRvciJdO2lmKG51bGwhPXIpe3ZhciBvLG4scyxhLGk9W10sYz0hMCxsPSExO3RyeXtpZihzPShyPXIuY2FsbChlKSkubmV4dCwwPT09dCl7aWYoT2JqZWN0KHIpIT09cilyZXR1cm47Yz0hMX1lbHNlIGZvcig7IShjPShvPXMuY2FsbChyKSkuZG9uZSkmJihpLnB1c2goby52YWx1ZSksaS5sZW5ndGghPT10KTtjPSEwKTt9Y2F0Y2goZSl7bD0hMCxuPWV9ZmluYWxseXt0cnl7aWYoIWMmJm51bGwhPXIucmV0dXJuJiYoYT1yLnJldHVybigpLE9iamVjdChhKSE9PWEpKXJldHVybn1maW5hbGx5e2lmKGwpdGhyb3cgbn19cmV0dXJuIGl9fSh0LHIpfHxmdW5jdGlvbih0LHIpe2lmKHQpe2lmKCJzdHJpbmciPT10eXBlb2YgdClyZXR1cm4gZSh0LHIpO3ZhciBvPXt9LnRvU3RyaW5nLmNhbGwodCkuc2xpY2UoOCwtMSk7cmV0dXJuIk9iamVjdCI9PT1vJiZ0LmNvbnN0cnVjdG9yJiYobz10LmNvbnN0cnVjdG9yLm5hbWUpLCJNYXAiPT09b3x8IlNldCI9PT1vP0FycmF5LmZyb20odCk6IkFyZ3VtZW50cyI9PT1vfHwvXig/OlVpfEkpbnQoPzo4fDE2fDMyKSg/OkNsYW1wZWQpP0FycmF5JC8udGVzdChvKT9lKHQscik6dm9pZCAwfX0odCxyKXx8ZnVuY3Rpb24oKXt0aHJvdyBuZXcgVHlwZUVycm9yKCJJbnZhbGlkIGF0dGVtcHQgdG8gZGVzdHJ1Y3R1cmUgbm9uLWl0ZXJhYmxlIGluc3RhbmNlLlxuSW4gb3JkZXIgdG8gYmUgaXRlcmFibGUsIG5vbi1hcnJheSBvYmplY3RzIG11c3QgaGF2ZSBhIFtTeW1ib2wuaXRlcmF0b3JdKCkgbWV0aG9kLiIpfSgpfWNsYXNzIHIgZXh0ZW5kcyBFcnJvcntjb25zdHJ1Y3RvcihlLHQsbyl7c3VwZXIodCksdGhpcy5lcnJvcj1lLHRoaXMuZXJyb3JfZGVzY3JpcHRpb249dCx0aGlzLmRhdGE9byxPYmplY3Quc2V0UHJvdG90eXBlT2YodGhpcyxyLnByb3RvdHlwZSl9c3RhdGljIGZyb21QYXlsb2FkKGUpe2xldCB0PWUuZXJyb3Isbz1lLmVycm9yX2Rlc2NyaXB0aW9uO3JldHVybiBuZXcgcih0LG8pfX1jbGFzcyBvIGV4dGVuZHMgcntjb25zdHJ1Y3RvcihlLHQpe3N1cGVyKCJtaXNzaW5nX3JlZnJlc2hfdG9rZW4iLCJNaXNzaW5nIFJlZnJlc2ggVG9rZW4gKGF1ZGllbmNlOiAnIi5jb25jYXQobihlLFsiZGVmYXVsdCJdKSwiJywgc2NvcGU6ICciKS5jb25jYXQobih0KSwiJykiKSksdGhpcy5hdWRpZW5jZT1lLHRoaXMuc2NvcGU9dCxPYmplY3Quc2V0UHJvdG90eXBlT2YodGhpcyxvLnByb3RvdHlwZSl9fWZ1bmN0aW9uIG4oZSl7cmV0dXJuIGUmJiEoYXJndW1lbnRzLmxlbmd0aD4xJiZ2b2lkIDAhPT1hcmd1bWVudHNbMV0/YXJndW1lbnRzWzFdOltdKS5pbmNsdWRlcyhlKT9lOiIifSJmdW5jdGlvbiI9PXR5cGVvZiBTdXBwcmVzc2VkRXJyb3ImJlN1cHByZXNzZWRFcnJvcjtjb25zdCBzPWU9Pnt2YXIgdD1lLmNsaWVudElkLHI9ZnVuY3Rpb24oZSx0KXt2YXIgcj17fTtmb3IodmFyIG8gaW4gZSlPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoZSxvKSYmdC5pbmRleE9mKG8pPDAmJihyW29dPWVbb10pO2lmKG51bGwhPWUmJiJmdW5jdGlvbiI9PXR5cGVvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKXt2YXIgbj0wO2ZvcihvPU9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZSk7bjxvLmxlbmd0aDtuKyspdC5pbmRleE9mKG9bbl0pPDAmJk9iamVjdC5wcm90b3R5cGUucHJvcGVydHlJc0VudW1lcmFibGUuY2FsbChlLG9bbl0pJiYocltvW25dXT1lW29bbl1dKX1yZXR1cm4gcn0oZSxbImNsaWVudElkIl0pO3JldHVybiBuZXcgVVJMU2VhcmNoUGFyYW1zKChlPT5PYmplY3Qua2V5cyhlKS5maWx0ZXIodD0+dm9pZCAwIT09ZVt0XSkucmVkdWNlKCh0LHIpPT5PYmplY3QuYXNzaWduKE9iamVjdC5hc3NpZ24oe30sdCkse1tyXTplW3JdfSkse30pKShPYmplY3QuYXNzaWduKHtjbGllbnRfaWQ6dH0scikpKS50b1N0cmluZygpfTtsZXQgYT17fSxpPW51bGw7Y29uc3QgYz0oZSx0KT0+IiIuY29uY2F0KGUsInwiKS5jb25jYXQodCksbD0oZSx0KT0+dC5zdGFydHNXaXRoKCIiLmNvbmNhdChlLCJ8IikpLHU9KGUsdCk9PmFbYyhlLHQpXSxmPWU9PntPYmplY3QuZW50cmllcyhhKS5mb3JFYWNoKHI9PntsZXQgbz10KHIsMiksbj1vWzBdO29bMV09PT1lJiZkZWxldGUgYVtuXX0pfSxoPWU9Pntjb25zdCB0PW5ldyBVUkxTZWFyY2hQYXJhbXMoZSkscj17fTtyZXR1cm4gdC5mb3JFYWNoKChlLHQpPT57clt0XT1lfSkscn0sZD1hc3luYyBlPT57bGV0IHIsbixpPWUuZGF0YSxmPWkudGltZW91dCxkPWkuYXV0aCxwPWkuZmV0Y2hVcmwseT1pLmZldGNoT3B0aW9ucyxnPWkudXNlRm9ybURhdGEsYj1pLnVzZU1ycnQsTz1pLnNraXBUb2tlblN0b3JhZ2Usaz1pLnByZXNlcnZlUmVmcmVzaFRva2VuLG09dChlLnBvcnRzLDEpWzBdLGo9e307Y29uc3Qgdj1kfHx7fSxfPXYuYXVkaWVuY2Usdz12LnNjb3BlO3RyeXtjb25zdCBlPWc/aCh5LmJvZHkpOkpTT04ucGFyc2UoeS5ib2R5KTtpZihlLnJlZnJlc2hfdG9rZW58fCJyZWZyZXNoX3Rva2VuIiE9PWUuZ3JhbnRfdHlwZSllLm1mYV90b2tlbiYmKG49dShfLHcpLCFuJiZiJiYobj1hLmxhdGVzdF9yZWZyZXNoX3Rva2VuKSk7ZWxzZXtpZihuPXUoXyx3KSwhbiYmYil7Y29uc3QgZT1hLmxhdGVzdF9yZWZyZXNoX3Rva2VuLHQ9KChlLHQpPT4hIU9iamVjdC5rZXlzKGEpLmZpbmQocj0+e2lmKCJsYXRlc3RfcmVmcmVzaF90b2tlbiIhPT1yKXtjb25zdCBvPWwodCxyKSxuPXIuc3BsaXQoInwiKVsxXS5zcGxpdCgiICIpLHM9ZS5zcGxpdCgiICIpLmV2ZXJ5KGU9Pm4uaW5jbHVkZXMoZSkpO3JldHVybiBvJiZzfX0pKSh3LF8pO2UmJiF0JiYobj1lKX1pZighbil0aHJvdyBuZXcgbyhfLHcpO3kuYm9keT1nP3MoT2JqZWN0LmFzc2lnbihPYmplY3QuYXNzaWduKHt9LGUpLHtyZWZyZXNoX3Rva2VuOm59KSk6SlNPTi5zdHJpbmdpZnkoT2JqZWN0LmFzc2lnbihPYmplY3QuYXNzaWduKHt9LGUpLHtyZWZyZXNoX3Rva2VuOm59KSl9bGV0IGksZDsiZnVuY3Rpb24iPT10eXBlb2YgQWJvcnRDb250cm9sbGVyJiYoaT1uZXcgQWJvcnRDb250cm9sbGVyLHkuc2lnbmFsPWkuc2lnbmFsKTt0cnl7ZD1hd2FpdCBQcm9taXNlLnJhY2UoWyhQPWYsbmV3IFByb21pc2UoZT0+c2V0VGltZW91dChlLFApKSksZmV0Y2gocCxPYmplY3QuYXNzaWduKHt9LHkpKV0pfWNhdGNoKGUpe3JldHVybiB2b2lkIG0ucG9zdE1lc3NhZ2Uoe2Vycm9yOmUubWVzc2FnZX0pfWlmKCFkKXJldHVybiBpJiZpLmFib3J0KCksdm9pZCBtLnBvc3RNZXNzYWdlKHtlcnJvcjoiVGltZW91dCB3aGVuIGV4ZWN1dGluZyAnZmV0Y2gnIn0pO2lmKFU9ZC5oZWFkZXJzLGo9Wy4uLlVdLnJlZHVjZSgoZSxyKT0+e2xldCBvPXQociwyKSxuPW9bMF0scz1vWzFdO3JldHVybiBlW25dPXMsZX0se30pLHI9YXdhaXQgZC5qc29uKCksTylyZXR1cm4gZGVsZXRlIHIucmVmcmVzaF90b2tlbix2b2lkIG0ucG9zdE1lc3NhZ2Uoe29rOmQub2ssanNvbjpyLGhlYWRlcnM6an0pO3IucmVmcmVzaF90b2tlbj8oYiYmKGEubGF0ZXN0X3JlZnJlc2hfdG9rZW49ci5yZWZyZXNoX3Rva2VuLFM9bixNPXIucmVmcmVzaF90b2tlbixPYmplY3QuZW50cmllcyhhKS5mb3JFYWNoKGU9PntsZXQgcj10KGUsMiksbz1yWzBdO3JbMV09PT1TJiYoYVtvXT1NKX0pKSwoKGUsdCxyKT0+e2FbYyh0LHIpXT1lfSkoci5yZWZyZXNoX3Rva2VuLF8sdyksZGVsZXRlIHIucmVmcmVzaF90b2tlbik6a3x8KChlLHQpPT57ZGVsZXRlIGFbYyhlLHQpXX0pKF8sdyksbS5wb3N0TWVzc2FnZSh7b2s6ZC5vayxqc29uOnIsaGVhZGVyczpqfSl9Y2F0Y2goZSl7bS5wb3N0TWVzc2FnZSh7b2s6ITEsanNvbjp7ZXJyb3I6ZS5lcnJvcixlcnJvcl9kZXNjcmlwdGlvbjplLm1lc3NhZ2V9LGhlYWRlcnM6an0pfXZhciBTLE0sVSxQfSxwPWFzeW5jIGU9PntsZXQgcj1lLmRhdGEsbz1yLnRpbWVvdXQsbj1yLmF1dGgsaT1yLmZldGNoVXJsLGM9ci5mZXRjaE9wdGlvbnMsdT1yLnVzZUZvcm1EYXRhLGQ9dChlLnBvcnRzLDEpWzBdO2NvbnN0IHA9KG58fHt9KS5hdWRpZW5jZTt0cnl7Y29uc3QgZT0oZT0+e2NvbnN0IHI9bmV3IFNldDtyZXR1cm4gT2JqZWN0LmVudHJpZXMoYSkuZm9yRWFjaChvPT57bGV0IG49dChvLDIpLHM9blswXSxhPW5bMV07bChlLHMpJiZyLmFkZChhKX0pLEFycmF5LmZyb20ocil9KShwKTtpZigwPT09ZS5sZW5ndGgpcmV0dXJuIHZvaWQgZC5wb3N0TWVzc2FnZSh7b2s6ITB9KTtjb25zdCByPXU/aChjLmJvZHkpOkpTT04ucGFyc2UoYy5ib2R5KTtmb3IoY29uc3QgdCBvZiBlKXtjb25zdCBlPXU/cyhPYmplY3QuYXNzaWduKE9iamVjdC5hc3NpZ24oe30scikse3Rva2VuOnR9KSk6SlNPTi5zdHJpbmdpZnkoT2JqZWN0LmFzc2lnbihPYmplY3QuYXNzaWduKHt9LHIpLHt0b2tlbjp0fSkpO2xldCBuLGEsbCxoOyJmdW5jdGlvbiI9PXR5cGVvZiBBYm9ydENvbnRyb2xsZXImJihuPW5ldyBBYm9ydENvbnRyb2xsZXIsYT1uLnNpZ25hbCk7dHJ5e2g9YXdhaXQgUHJvbWlzZS5yYWNlKFtuZXcgUHJvbWlzZShlPT57bD1zZXRUaW1lb3V0KGUsbyl9KSxmZXRjaChpLE9iamVjdC5hc3NpZ24oT2JqZWN0LmFzc2lnbih7fSxjKSx7Ym9keTplLHNpZ25hbDphfSkpXSkuZmluYWxseSgoKT0+Y2xlYXJUaW1lb3V0KGwpKX1jYXRjaChlKXtyZXR1cm4gdm9pZCBkLnBvc3RNZXNzYWdlKHtlcnJvcjplLm1lc3NhZ2V9KX1pZighaClyZXR1cm4gbiYmbi5hYm9ydCgpLHZvaWQgZC5wb3N0TWVzc2FnZSh7ZXJyb3I6IlRpbWVvdXQgd2hlbiBleGVjdXRpbmcgJ2ZldGNoJyJ9KTtpZighaC5vayl7bGV0IGU7dHJ5e2NvbnN0IHQ9SlNPTi5wYXJzZShhd2FpdCBoLnRleHQoKSk7ZT10LmVycm9yX2Rlc2NyaXB0aW9ufWNhdGNoKGUpe31yZXR1cm4gdm9pZCBkLnBvc3RNZXNzYWdlKHtlcnJvcjplfHwiSFRUUCBlcnJvciAiLmNvbmNhdChoLnN0YXR1cyl9KX1mKHQpfWQucG9zdE1lc3NhZ2Uoe29rOiEwfSl9Y2F0Y2goZSl7ZC5wb3N0TWVzc2FnZSh7ZXJyb3I6ZS5tZXNzYWdlfHwiVW5rbm93biBlcnJvciBkdXJpbmcgdG9rZW4gcmV2b2NhdGlvbiJ9KX19LHk9KGUsdCk9PntpZighaSlyZXR1cm4hMTt0cnl7Y29uc3Qgcj1uZXcgVVJMKGkpLm9yaWdpbixvPW5ldyBVUkwoZS5mZXRjaFVybCk7cmV0dXJuIG8ub3JpZ2luPT09ciYmby5wYXRobmFtZT09PXR9Y2F0Y2goZSl7cmV0dXJuITF9fTthZGRFdmVudExpc3RlbmVyKCJtZXNzYWdlIixlPT57Y29uc3Qgcj1lLmRhdGEsbz10KGUucG9ydHMsMSlbMF07aWYoISgidHlwZSJpbiByKXx8ImluaXQiIT09ci50eXBlKXJldHVybiJ0eXBlImluIHImJiJjbGVhciI9PT1yLnR5cGU/KGE9e30sdm9pZChudWxsPT1vfHxvLnBvc3RNZXNzYWdlKHtvazohMH0pKSk6InR5cGUiaW4gciYmInJldm9rZSI9PT1yLnR5cGU/eShyLCIvb2F1dGgvcmV2b2tlIik/dm9pZCBwKGUpOnZvaWQobnVsbD09b3x8by5wb3N0TWVzc2FnZSh7b2s6ITEsanNvbjp7ZXJyb3I6ImludmFsaWRfZmV0Y2hfdXJsIixlcnJvcl9kZXNjcmlwdGlvbjoiVW5hdXRob3JpemVkIGZldGNoIFVSTCJ9LGhlYWRlcnM6e319KSk6dm9pZCgiZmV0Y2hVcmwiaW4gciYmeShyLCIvb2F1dGgvdG9rZW4iKT9kKGUpOm51bGw9PW98fG8ucG9zdE1lc3NhZ2Uoe29rOiExLGpzb246e2Vycm9yOiJpbnZhbGlkX2ZldGNoX3VybCIsZXJyb3JfZGVzY3JpcHRpb246IlVuYXV0aG9yaXplZCBmZXRjaCBVUkwifSxoZWFkZXJzOnt9fSkpO2lmKG51bGw9PT1pKXRyeXtuZXcgVVJMKHIuYWxsb3dlZEJhc2VVcmwpLGk9ci5hbGxvd2VkQmFzZVVybH1jYXRjaChlKXtyZXR1cm59fSl9KCk7Cgo=", null, false, function(e2) {
  return dt = dt || function(e3, t, n) {
    var o = void 0 === t ? null : t, i2 = function(e4, t2) {
      var n2 = atob(e4);
      if (t2) {
        for (var o2 = new Uint8Array(n2.length), i3 = 0, s3 = n2.length; i3 < s3; ++i3) o2[i3] = n2.charCodeAt(i3);
        return String.fromCharCode.apply(null, new Uint16Array(o2.buffer));
      }
      return n2;
    }(e3, void 0 !== n && n), s2 = i2.indexOf("\n", 10) + 1, r2 = i2.substring(s2) + (o ? "//# sourceMappingURL=" + o : ""), a2 = new Blob([r2], { type: "application/javascript" });
    return URL.createObjectURL(a2);
  }("Lyogcm9sbHVwLXBsdWdpbi13ZWItd29ya2VyLWxvYWRlciAqLwohZnVuY3Rpb24oKXsidXNlIHN0cmljdCI7ZnVuY3Rpb24gZShlLHQpeyhudWxsPT10fHx0PmUubGVuZ3RoKSYmKHQ9ZS5sZW5ndGgpO2Zvcih2YXIgcj0wLG89QXJyYXkodCk7cjx0O3IrKylvW3JdPWVbcl07cmV0dXJuIG99ZnVuY3Rpb24gdCh0LHIpe3JldHVybiBmdW5jdGlvbihlKXtpZihBcnJheS5pc0FycmF5KGUpKXJldHVybiBlfSh0KXx8ZnVuY3Rpb24oZSx0KXt2YXIgcj1udWxsPT1lP251bGw6InVuZGVmaW5lZCIhPXR5cGVvZiBTeW1ib2wmJmVbU3ltYm9sLml0ZXJhdG9yXXx8ZVsiQEBpdGVyYXRvciJdO2lmKG51bGwhPXIpe3ZhciBvLG4scyxhLGk9W10sYz0hMCxsPSExO3RyeXtpZihzPShyPXIuY2FsbChlKSkubmV4dCwwPT09dCl7aWYoT2JqZWN0KHIpIT09cilyZXR1cm47Yz0hMX1lbHNlIGZvcig7IShjPShvPXMuY2FsbChyKSkuZG9uZSkmJihpLnB1c2goby52YWx1ZSksaS5sZW5ndGghPT10KTtjPSEwKTt9Y2F0Y2goZSl7bD0hMCxuPWV9ZmluYWxseXt0cnl7aWYoIWMmJm51bGwhPXIucmV0dXJuJiYoYT1yLnJldHVybigpLE9iamVjdChhKSE9PWEpKXJldHVybn1maW5hbGx5e2lmKGwpdGhyb3cgbn19cmV0dXJuIGl9fSh0LHIpfHxmdW5jdGlvbih0LHIpe2lmKHQpe2lmKCJzdHJpbmciPT10eXBlb2YgdClyZXR1cm4gZSh0LHIpO3ZhciBvPXt9LnRvU3RyaW5nLmNhbGwodCkuc2xpY2UoOCwtMSk7cmV0dXJuIk9iamVjdCI9PT1vJiZ0LmNvbnN0cnVjdG9yJiYobz10LmNvbnN0cnVjdG9yLm5hbWUpLCJNYXAiPT09b3x8IlNldCI9PT1vP0FycmF5LmZyb20odCk6IkFyZ3VtZW50cyI9PT1vfHwvXig/OlVpfEkpbnQoPzo4fDE2fDMyKSg/OkNsYW1wZWQpP0FycmF5JC8udGVzdChvKT9lKHQscik6dm9pZCAwfX0odCxyKXx8ZnVuY3Rpb24oKXt0aHJvdyBuZXcgVHlwZUVycm9yKCJJbnZhbGlkIGF0dGVtcHQgdG8gZGVzdHJ1Y3R1cmUgbm9uLWl0ZXJhYmxlIGluc3RhbmNlLlxuSW4gb3JkZXIgdG8gYmUgaXRlcmFibGUsIG5vbi1hcnJheSBvYmplY3RzIG11c3QgaGF2ZSBhIFtTeW1ib2wuaXRlcmF0b3JdKCkgbWV0aG9kLiIpfSgpfWNsYXNzIHIgZXh0ZW5kcyBFcnJvcntjb25zdHJ1Y3RvcihlLHQsbyl7c3VwZXIodCksdGhpcy5lcnJvcj1lLHRoaXMuZXJyb3JfZGVzY3JpcHRpb249dCx0aGlzLmRhdGE9byxPYmplY3Quc2V0UHJvdG90eXBlT2YodGhpcyxyLnByb3RvdHlwZSl9c3RhdGljIGZyb21QYXlsb2FkKGUpe2xldCB0PWUuZXJyb3Isbz1lLmVycm9yX2Rlc2NyaXB0aW9uO3JldHVybiBuZXcgcih0LG8pfX1jbGFzcyBvIGV4dGVuZHMgcntjb25zdHJ1Y3RvcihlLHQpe3N1cGVyKCJtaXNzaW5nX3JlZnJlc2hfdG9rZW4iLCJNaXNzaW5nIFJlZnJlc2ggVG9rZW4gKGF1ZGllbmNlOiAnIi5jb25jYXQobihlLFsiZGVmYXVsdCJdKSwiJywgc2NvcGU6ICciKS5jb25jYXQobih0KSwiJykiKSksdGhpcy5hdWRpZW5jZT1lLHRoaXMuc2NvcGU9dCxPYmplY3Quc2V0UHJvdG90eXBlT2YodGhpcyxvLnByb3RvdHlwZSl9fWZ1bmN0aW9uIG4oZSl7cmV0dXJuIGUmJiEoYXJndW1lbnRzLmxlbmd0aD4xJiZ2b2lkIDAhPT1hcmd1bWVudHNbMV0/YXJndW1lbnRzWzFdOltdKS5pbmNsdWRlcyhlKT9lOiIifSJmdW5jdGlvbiI9PXR5cGVvZiBTdXBwcmVzc2VkRXJyb3ImJlN1cHByZXNzZWRFcnJvcjtjb25zdCBzPWU9Pnt2YXIgdD1lLmNsaWVudElkLHI9ZnVuY3Rpb24oZSx0KXt2YXIgcj17fTtmb3IodmFyIG8gaW4gZSlPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoZSxvKSYmdC5pbmRleE9mKG8pPDAmJihyW29dPWVbb10pO2lmKG51bGwhPWUmJiJmdW5jdGlvbiI9PXR5cGVvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKXt2YXIgbj0wO2ZvcihvPU9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZSk7bjxvLmxlbmd0aDtuKyspdC5pbmRleE9mKG9bbl0pPDAmJk9iamVjdC5wcm90b3R5cGUucHJvcGVydHlJc0VudW1lcmFibGUuY2FsbChlLG9bbl0pJiYocltvW25dXT1lW29bbl1dKX1yZXR1cm4gcn0oZSxbImNsaWVudElkIl0pO3JldHVybiBuZXcgVVJMU2VhcmNoUGFyYW1zKChlPT5PYmplY3Qua2V5cyhlKS5maWx0ZXIodD0+dm9pZCAwIT09ZVt0XSkucmVkdWNlKCh0LHIpPT5PYmplY3QuYXNzaWduKE9iamVjdC5hc3NpZ24oe30sdCkse1tyXTplW3JdfSkse30pKShPYmplY3QuYXNzaWduKHtjbGllbnRfaWQ6dH0scikpKS50b1N0cmluZygpfTtsZXQgYT17fSxpPW51bGw7Y29uc3QgYz0oZSx0KT0+IiIuY29uY2F0KGUsInwiKS5jb25jYXQodCksbD0oZSx0KT0+dC5zdGFydHNXaXRoKCIiLmNvbmNhdChlLCJ8IikpLHU9KGUsdCk9PmFbYyhlLHQpXSxmPWU9PntPYmplY3QuZW50cmllcyhhKS5mb3JFYWNoKHI9PntsZXQgbz10KHIsMiksbj1vWzBdO29bMV09PT1lJiZkZWxldGUgYVtuXX0pfSxoPWU9Pntjb25zdCB0PW5ldyBVUkxTZWFyY2hQYXJhbXMoZSkscj17fTtyZXR1cm4gdC5mb3JFYWNoKChlLHQpPT57clt0XT1lfSkscn0sZD1hc3luYyBlPT57bGV0IHIsbixpPWUuZGF0YSxmPWkudGltZW91dCxkPWkuYXV0aCxwPWkuZmV0Y2hVcmwseT1pLmZldGNoT3B0aW9ucyxnPWkudXNlRm9ybURhdGEsYj1pLnVzZU1ycnQsTz1pLnNraXBUb2tlblN0b3JhZ2Usaz1pLnByZXNlcnZlUmVmcmVzaFRva2VuLG09dChlLnBvcnRzLDEpWzBdLGo9e307Y29uc3Qgdj1kfHx7fSxfPXYuYXVkaWVuY2Usdz12LnNjb3BlO3RyeXtjb25zdCBlPWc/aCh5LmJvZHkpOkpTT04ucGFyc2UoeS5ib2R5KTtpZihlLnJlZnJlc2hfdG9rZW58fCJyZWZyZXNoX3Rva2VuIiE9PWUuZ3JhbnRfdHlwZSllLm1mYV90b2tlbiYmKG49dShfLHcpLCFuJiZiJiYobj1hLmxhdGVzdF9yZWZyZXNoX3Rva2VuKSk7ZWxzZXtpZihuPXUoXyx3KSwhbiYmYil7Y29uc3QgZT1hLmxhdGVzdF9yZWZyZXNoX3Rva2VuLHQ9KChlLHQpPT4hIU9iamVjdC5rZXlzKGEpLmZpbmQocj0+e2lmKCJsYXRlc3RfcmVmcmVzaF90b2tlbiIhPT1yKXtjb25zdCBvPWwodCxyKSxuPXIuc3BsaXQoInwiKVsxXS5zcGxpdCgiICIpLHM9ZS5zcGxpdCgiICIpLmV2ZXJ5KGU9Pm4uaW5jbHVkZXMoZSkpO3JldHVybiBvJiZzfX0pKSh3LF8pO2UmJiF0JiYobj1lKX1pZighbil0aHJvdyBuZXcgbyhfLHcpO3kuYm9keT1nP3MoT2JqZWN0LmFzc2lnbihPYmplY3QuYXNzaWduKHt9LGUpLHtyZWZyZXNoX3Rva2VuOm59KSk6SlNPTi5zdHJpbmdpZnkoT2JqZWN0LmFzc2lnbihPYmplY3QuYXNzaWduKHt9LGUpLHtyZWZyZXNoX3Rva2VuOm59KSl9bGV0IGksZDsiZnVuY3Rpb24iPT10eXBlb2YgQWJvcnRDb250cm9sbGVyJiYoaT1uZXcgQWJvcnRDb250cm9sbGVyLHkuc2lnbmFsPWkuc2lnbmFsKTt0cnl7ZD1hd2FpdCBQcm9taXNlLnJhY2UoWyhQPWYsbmV3IFByb21pc2UoZT0+c2V0VGltZW91dChlLFApKSksZmV0Y2gocCxPYmplY3QuYXNzaWduKHt9LHkpKV0pfWNhdGNoKGUpe3JldHVybiB2b2lkIG0ucG9zdE1lc3NhZ2Uoe2Vycm9yOmUubWVzc2FnZX0pfWlmKCFkKXJldHVybiBpJiZpLmFib3J0KCksdm9pZCBtLnBvc3RNZXNzYWdlKHtlcnJvcjoiVGltZW91dCB3aGVuIGV4ZWN1dGluZyAnZmV0Y2gnIn0pO2lmKFU9ZC5oZWFkZXJzLGo9Wy4uLlVdLnJlZHVjZSgoZSxyKT0+e2xldCBvPXQociwyKSxuPW9bMF0scz1vWzFdO3JldHVybiBlW25dPXMsZX0se30pLHI9YXdhaXQgZC5qc29uKCksTylyZXR1cm4gZGVsZXRlIHIucmVmcmVzaF90b2tlbix2b2lkIG0ucG9zdE1lc3NhZ2Uoe29rOmQub2ssanNvbjpyLGhlYWRlcnM6an0pO3IucmVmcmVzaF90b2tlbj8oYiYmKGEubGF0ZXN0X3JlZnJlc2hfdG9rZW49ci5yZWZyZXNoX3Rva2VuLFM9bixNPXIucmVmcmVzaF90b2tlbixPYmplY3QuZW50cmllcyhhKS5mb3JFYWNoKGU9PntsZXQgcj10KGUsMiksbz1yWzBdO3JbMV09PT1TJiYoYVtvXT1NKX0pKSwoKGUsdCxyKT0+e2FbYyh0LHIpXT1lfSkoci5yZWZyZXNoX3Rva2VuLF8sdyksZGVsZXRlIHIucmVmcmVzaF90b2tlbik6a3x8KChlLHQpPT57ZGVsZXRlIGFbYyhlLHQpXX0pKF8sdyksbS5wb3N0TWVzc2FnZSh7b2s6ZC5vayxqc29uOnIsaGVhZGVyczpqfSl9Y2F0Y2goZSl7bS5wb3N0TWVzc2FnZSh7b2s6ITEsanNvbjp7ZXJyb3I6ZS5lcnJvcixlcnJvcl9kZXNjcmlwdGlvbjplLm1lc3NhZ2V9LGhlYWRlcnM6an0pfXZhciBTLE0sVSxQfSxwPWFzeW5jIGU9PntsZXQgcj1lLmRhdGEsbz1yLnRpbWVvdXQsbj1yLmF1dGgsaT1yLmZldGNoVXJsLGM9ci5mZXRjaE9wdGlvbnMsdT1yLnVzZUZvcm1EYXRhLGQ9dChlLnBvcnRzLDEpWzBdO2NvbnN0IHA9KG58fHt9KS5hdWRpZW5jZTt0cnl7Y29uc3QgZT0oZT0+e2NvbnN0IHI9bmV3IFNldDtyZXR1cm4gT2JqZWN0LmVudHJpZXMoYSkuZm9yRWFjaChvPT57bGV0IG49dChvLDIpLHM9blswXSxhPW5bMV07bChlLHMpJiZyLmFkZChhKX0pLEFycmF5LmZyb20ocil9KShwKTtpZigwPT09ZS5sZW5ndGgpcmV0dXJuIHZvaWQgZC5wb3N0TWVzc2FnZSh7b2s6ITB9KTtjb25zdCByPXU/aChjLmJvZHkpOkpTT04ucGFyc2UoYy5ib2R5KTtmb3IoY29uc3QgdCBvZiBlKXtjb25zdCBlPXU/cyhPYmplY3QuYXNzaWduKE9iamVjdC5hc3NpZ24oe30scikse3Rva2VuOnR9KSk6SlNPTi5zdHJpbmdpZnkoT2JqZWN0LmFzc2lnbihPYmplY3QuYXNzaWduKHt9LHIpLHt0b2tlbjp0fSkpO2xldCBuLGEsbCxoOyJmdW5jdGlvbiI9PXR5cGVvZiBBYm9ydENvbnRyb2xsZXImJihuPW5ldyBBYm9ydENvbnRyb2xsZXIsYT1uLnNpZ25hbCk7dHJ5e2g9YXdhaXQgUHJvbWlzZS5yYWNlKFtuZXcgUHJvbWlzZShlPT57bD1zZXRUaW1lb3V0KGUsbyl9KSxmZXRjaChpLE9iamVjdC5hc3NpZ24oT2JqZWN0LmFzc2lnbih7fSxjKSx7Ym9keTplLHNpZ25hbDphfSkpXSkuZmluYWxseSgoKT0+Y2xlYXJUaW1lb3V0KGwpKX1jYXRjaChlKXtyZXR1cm4gdm9pZCBkLnBvc3RNZXNzYWdlKHtlcnJvcjplLm1lc3NhZ2V9KX1pZighaClyZXR1cm4gbiYmbi5hYm9ydCgpLHZvaWQgZC5wb3N0TWVzc2FnZSh7ZXJyb3I6IlRpbWVvdXQgd2hlbiBleGVjdXRpbmcgJ2ZldGNoJyJ9KTtpZighaC5vayl7bGV0IGU7dHJ5e2NvbnN0IHQ9SlNPTi5wYXJzZShhd2FpdCBoLnRleHQoKSk7ZT10LmVycm9yX2Rlc2NyaXB0aW9ufWNhdGNoKGUpe31yZXR1cm4gdm9pZCBkLnBvc3RNZXNzYWdlKHtlcnJvcjplfHwiSFRUUCBlcnJvciAiLmNvbmNhdChoLnN0YXR1cyl9KX1mKHQpfWQucG9zdE1lc3NhZ2Uoe29rOiEwfSl9Y2F0Y2goZSl7ZC5wb3N0TWVzc2FnZSh7ZXJyb3I6ZS5tZXNzYWdlfHwiVW5rbm93biBlcnJvciBkdXJpbmcgdG9rZW4gcmV2b2NhdGlvbiJ9KX19LHk9KGUsdCk9PntpZighaSlyZXR1cm4hMTt0cnl7Y29uc3Qgcj1uZXcgVVJMKGkpLm9yaWdpbixvPW5ldyBVUkwoZS5mZXRjaFVybCk7cmV0dXJuIG8ub3JpZ2luPT09ciYmby5wYXRobmFtZT09PXR9Y2F0Y2goZSl7cmV0dXJuITF9fTthZGRFdmVudExpc3RlbmVyKCJtZXNzYWdlIixlPT57Y29uc3Qgcj1lLmRhdGEsbz10KGUucG9ydHMsMSlbMF07aWYoISgidHlwZSJpbiByKXx8ImluaXQiIT09ci50eXBlKXJldHVybiJ0eXBlImluIHImJiJjbGVhciI9PT1yLnR5cGU/KGE9e30sdm9pZChudWxsPT1vfHxvLnBvc3RNZXNzYWdlKHtvazohMH0pKSk6InR5cGUiaW4gciYmInJldm9rZSI9PT1yLnR5cGU/eShyLCIvb2F1dGgvcmV2b2tlIik/dm9pZCBwKGUpOnZvaWQobnVsbD09b3x8by5wb3N0TWVzc2FnZSh7b2s6ITEsanNvbjp7ZXJyb3I6ImludmFsaWRfZmV0Y2hfdXJsIixlcnJvcl9kZXNjcmlwdGlvbjoiVW5hdXRob3JpemVkIGZldGNoIFVSTCJ9LGhlYWRlcnM6e319KSk6dm9pZCgiZmV0Y2hVcmwiaW4gciYmeShyLCIvb2F1dGgvdG9rZW4iKT9kKGUpOm51bGw9PW98fG8ucG9zdE1lc3NhZ2Uoe29rOiExLGpzb246e2Vycm9yOiJpbnZhbGlkX2ZldGNoX3VybCIsZXJyb3JfZGVzY3JpcHRpb246IlVuYXV0aG9yaXplZCBmZXRjaCBVUkwifSxoZWFkZXJzOnt9fSkpO2lmKG51bGw9PT1pKXRyeXtuZXcgVVJMKHIuYWxsb3dlZEJhc2VVcmwpLGk9ci5hbGxvd2VkQmFzZVVybH1jYXRjaChlKXtyZXR1cm59fSl9KCk7Cgo=", null, false), new Worker(dt, e2);
});
var pt = class {
  constructor(e2, t) {
    this.cache = e2, this.clientId = t, this.manifestKey = this.createManifestKeyFrom(this.clientId);
  }
  async add(e2) {
    var t;
    const n = new Set((null === (t = await this.cache.get(this.manifestKey)) || void 0 === t ? void 0 : t.keys) || []);
    n.add(e2), await this.cache.set(this.manifestKey, { keys: [...n] });
  }
  async remove(e2) {
    const t = await this.cache.get(this.manifestKey);
    if (t) {
      const n = new Set(t.keys);
      return n.delete(e2), n.size > 0 ? await this.cache.set(this.manifestKey, { keys: [...n] }) : await this.cache.remove(this.manifestKey);
    }
  }
  get() {
    return this.cache.get(this.manifestKey);
  }
  clear() {
    return this.cache.remove(this.manifestKey);
  }
  createManifestKeyFrom(e2) {
    return "".concat(Me, "::").concat(e2);
  }
};
var ft = "auth0.is.authenticated";
var mt = { memory: () => new Fe().enclosedCache, localstorage: () => new He() };
var yt = (e2) => mt[e2];
var gt = (e2) => {
  const t = e2.openUrl, n = e2.onRedirect, o = s(e2, ["openUrl", "onRedirect"]);
  return Object.assign(Object.assign({}, o), { openUrl: false === t || t ? t : n });
};
var wt = { NONCE: "nonce", KEYPAIR: "keypair" };
var vt = class {
  constructor(e2) {
    this.clientId = e2;
  }
  getVersion() {
    return 1;
  }
  createDbHandle() {
    const e2 = window.indexedDB.open("auth0-spa-js", this.getVersion());
    return new Promise((t, n) => {
      e2.onupgradeneeded = () => Object.values(wt).forEach((t2) => e2.result.createObjectStore(t2)), e2.onerror = () => n(e2.error), e2.onsuccess = () => t(e2.result);
    });
  }
  async getDbHandle() {
    return this.dbHandle || (this.dbHandle = await this.createDbHandle()), this.dbHandle;
  }
  async executeDbRequest(e2, t, n) {
    const o = n((await this.getDbHandle()).transaction(e2, t).objectStore(e2));
    return new Promise((e3, t2) => {
      o.onsuccess = () => e3(o.result), o.onerror = () => t2(o.error);
    });
  }
  buildKey(e2) {
    const t = e2 ? "_".concat(e2) : "auth0";
    return "".concat(this.clientId, "::").concat(t);
  }
  setNonce(e2, t) {
    return this.save(wt.NONCE, this.buildKey(t), e2);
  }
  setKeyPair(e2) {
    return this.save(wt.KEYPAIR, this.buildKey(), e2);
  }
  async save(e2, t, n) {
    await this.executeDbRequest(e2, "readwrite", (e3) => e3.put(n, t));
  }
  findNonce(e2) {
    return this.find(wt.NONCE, this.buildKey(e2));
  }
  findKeyPair() {
    return this.find(wt.KEYPAIR, this.buildKey());
  }
  find(e2, t) {
    return this.executeDbRequest(e2, "readonly", (e3) => e3.get(t));
  }
  async deleteBy(e2, t) {
    const n = await this.executeDbRequest(e2, "readonly", (e3) => e3.getAllKeys());
    await Promise.all((null == n ? void 0 : n.filter(t).map((t2) => this.executeDbRequest(e2, "readwrite", (e3) => e3.delete(t2)))) || []);
  }
  deleteByClientId(e2, t) {
    return this.deleteBy(e2, (e3) => "string" == typeof e3 && e3.startsWith("".concat(t, "::")));
  }
  clearNonces() {
    return this.deleteByClientId(wt.NONCE, this.clientId);
  }
  clearKeyPairs() {
    return this.deleteByClientId(wt.KEYPAIR, this.clientId);
  }
};
var bt = class {
  constructor(e2) {
    this.storage = new vt(e2);
  }
  getNonce(e2) {
    return this.storage.findNonce(e2);
  }
  setNonce(e2, t) {
    return this.storage.setNonce(e2, t);
  }
  async getOrGenerateKeyPair() {
    let e2 = await this.storage.findKeyPair();
    return e2 || (e2 = await async function(e3, t) {
      var n;
      let o;
      if (0 === "ES256".length) throw new TypeError('"alg" must be a non-empty string');
      return o = { name: "ECDSA", namedCurve: "P-256" }, crypto.subtle.generateKey(o, null !== (n = null == t ? void 0 : t.extractable) && void 0 !== n && n, ["sign", "verify"]);
    }(0, { extractable: false }), await this.storage.setKeyPair(e2)), e2;
  }
  async generateProof(e2) {
    const t = await this.getOrGenerateKeyPair();
    return function(e3) {
      let t2 = e3.keyPair, n = e3.url, o = e3.method, i2 = e3.nonce, s2 = e3.accessToken;
      const r2 = function(e4) {
        const t3 = new URL(e4);
        return t3.search = "", t3.hash = "", t3.href;
      }(n);
      return Oe(t2, r2, o, i2, s2);
    }(Object.assign({ keyPair: t }, e2));
  }
  async calculateThumbprint() {
    return function(e2) {
      return async function(e3) {
        if (!Ae(e3)) throw new TypeError('"publicKey" must be a public CryptoKey');
        if (true !== e3.extractable) throw new TypeError('"publicKey.extractable" must be true');
        const t = await We(e3);
        let n;
        switch (t.kty) {
          case "EC":
            n = { crv: t.crv, kty: t.kty, x: t.x, y: t.y };
            break;
          case "OKP":
            n = { crv: t.crv, kty: t.kty, x: t.x };
            break;
          case "RSA":
            n = { e: t.e, kty: t.kty, n: t.n };
            break;
          default:
            throw new Re("unsupported JWK kty");
        }
        return Ce(await crypto.subtle.digest({ name: "SHA-256" }, Se(JSON.stringify(n))));
      }(e2.publicKey);
    }(await this.getOrGenerateKeyPair());
  }
  async clear() {
    await Promise.all([this.storage.clearNonces(), this.storage.clearKeyPairs()]);
  }
};
var _t;
!function(e2) {
  e2.Bearer = "Bearer", e2.DPoP = "DPoP";
}(_t || (_t = {}));
var kt = class {
  constructor(e2, t) {
    this.hooks = t, this.config = Object.assign(Object.assign({}, e2), { fetch: e2.fetch || ("undefined" == typeof window ? fetch : window.fetch.bind(window)) });
  }
  isAbsoluteUrl(e2) {
    return /^(https?:)?\/\//i.test(e2);
  }
  buildUrl(e2, t) {
    if (t) {
      if (this.isAbsoluteUrl(t)) return t;
      if (e2) return "".concat(e2.replace(/\/?\/$/, ""), "/").concat(t.replace(/^\/+/, ""));
    }
    throw new TypeError("`url` must be absolute or `baseUrl` non-empty.");
  }
  getAccessToken(e2) {
    return this.config.getAccessToken ? this.config.getAccessToken(e2) : this.hooks.getAccessToken(e2);
  }
  extractUrl(e2) {
    return "string" == typeof e2 ? e2 : e2 instanceof URL ? e2.href : e2.url;
  }
  buildBaseRequest(e2, t) {
    if (!this.config.baseUrl) return new Request(e2, t);
    const n = this.buildUrl(this.config.baseUrl, this.extractUrl(e2)), o = e2 instanceof Request ? new Request(n, e2) : n;
    return new Request(o, t);
  }
  setAuthorizationHeader(e2, t) {
    let n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : _t.Bearer;
    e2.headers.set("authorization", "".concat(n, " ").concat(t));
  }
  async setDpopProofHeader(e2, t) {
    if (!this.config.dpopNonceId) return;
    const n = await this.hooks.getDpopNonce(), o = await this.hooks.generateDpopProof({ accessToken: t, method: e2.method, nonce: n, url: e2.url });
    e2.headers.set("dpop", o);
  }
  async prepareRequest(e2, t) {
    const n = await this.getAccessToken(t);
    if (void 0 === n) throw new O("missing_access_token", "No access token available");
    let o, i2;
    "string" == typeof n ? (o = this.config.dpopNonceId ? _t.DPoP : _t.Bearer, i2 = n) : (o = n.token_type, i2 = n.access_token), this.setAuthorizationHeader(e2, i2, o), o === _t.DPoP && await this.setDpopProofHeader(e2, i2);
  }
  getHeader(e2, t) {
    return Array.isArray(e2) ? new Headers(e2).get(t) || "" : "function" == typeof e2.get ? e2.get(t) || "" : e2[t] || "";
  }
  hasUseDpopNonceError(e2) {
    if (401 !== e2.status) return false;
    const t = this.getHeader(e2.headers, "www-authenticate");
    return t.includes("invalid_dpop_nonce") || t.includes("use_dpop_nonce");
  }
  async handleResponse(e2, t) {
    const n = this.getHeader(e2.headers, Ze);
    if (n && await this.hooks.setDpopNonce(n), !this.hasUseDpopNonceError(e2)) return e2;
    if (!n || !t.onUseDpopNonceError) throw new V(n);
    return t.onUseDpopNonceError();
  }
  async internalFetchWithAuth(e2, t, n, o) {
    const i2 = this.buildBaseRequest(e2, t);
    await this.prepareRequest(i2, o);
    const s2 = await this.config.fetch(i2);
    return this.handleResponse(s2, n);
  }
  fetchWithAuth(e2, t, n) {
    const o = { onUseDpopNonceError: () => this.internalFetchWithAuth(e2, t, Object.assign(Object.assign({}, o), { onUseDpopNonceError: void 0 }), n) };
    return this.internalFetchWithAuth(e2, t, o, n);
  }
};
var St = class {
  constructor(e2, t) {
    this.myAccountFetcher = e2, this.apiBase = t;
  }
  async connectAccount(e2) {
    const t = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/connected-accounts/connect"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e2) }, { scope: ["create:me:connected_accounts"] });
    return this._handleResponse(t);
  }
  async completeAccount(e2) {
    const t = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/connected-accounts/complete"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e2) }, { scope: ["create:me:connected_accounts"] });
    return this._handleResponse(t);
  }
  async getFactors() {
    const e2 = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/factors"), { method: "GET" }, { scope: ["read:me:factors"] });
    return (await this._handleResponse(e2)).factors;
  }
  async getAuthenticationMethods(e2) {
    const t = e2 ? "?".concat(new URLSearchParams({ type: e2 })) : "", n = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/authentication-methods").concat(t), { method: "GET" }, { scope: ["read:me:authentication_methods"] });
    return (await this._handleResponse(n)).authentication_methods;
  }
  async getAuthenticationMethod(e2) {
    const t = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/authentication-methods/").concat(encodeURIComponent(e2)), { method: "GET" }, { scope: ["read:me:authentication_methods"] });
    return this._handleResponse(t);
  }
  async deleteAuthenticationMethod(e2) {
    const t = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/authentication-methods/").concat(encodeURIComponent(e2)), { method: "DELETE" }, { scope: ["delete:me:authentication_methods"] });
    t.ok || await this._handleResponse(t);
  }
  async updateAuthenticationMethod(e2, t) {
    const n = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/authentication-methods/").concat(encodeURIComponent(e2)), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) }, { scope: ["update:me:authentication_methods"] });
    return this._handleResponse(n);
  }
  async enrollmentChallenge(e2) {
    var t;
    const n = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/authentication-methods"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e2) }, { scope: ["create:me:authentication_methods"] }), o = await this._handleResponse(n), i2 = null !== (t = n.headers.get("location")) && void 0 !== t ? t : "", s2 = decodeURIComponent(i2.split("/").pop() || "");
    return Object.assign(Object.assign({}, o), { id: s2, location: i2 });
  }
  async enrollmentVerify(e2) {
    const t = e2, n = t.location;
    t.type;
    const o = s(t, ["location", "type"]), i2 = await this.myAccountFetcher.fetchWithAuth("".concat(n, "/verify"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) }, { scope: ["create:me:authentication_methods"] });
    return this._handleResponse(i2);
  }
  async getUserProfile(e2) {
    var t;
    const n = new URLSearchParams();
    (null === (t = null == e2 ? void 0 : e2.fields) || void 0 === t ? void 0 : t.length) && n.set("fields", e2.fields.join(",")), false === (null == e2 ? void 0 : e2.includeFields) && n.set("include_fields", "false");
    const o = n.toString() ? "?".concat(n) : "", i2 = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/profile").concat(o), { method: "GET" }, { scope: ["read:me:profile"] });
    return this._handleResponse(i2);
  }
  async updateUserProfile(e2) {
    const t = await this.myAccountFetcher.fetchWithAuth("".concat(this.apiBase, "v1/profile"), { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e2) }, { scope: ["update:me:profile"] });
    return this._handleResponse(t);
  }
  async _handleResponse(e2) {
    let t;
    try {
      t = await e2.text(), t = JSON.parse(t);
    } catch (n) {
      throw new Tt({ type: "invalid_json", status: e2.status, title: "Invalid JSON response", detail: t || String(n) });
    }
    if (e2.ok) return t;
    throw new Tt(t);
  }
};
var Tt = class _Tt extends Error {
  constructor(e2) {
    let t = e2.type, n = e2.status, o = e2.title, i2 = e2.detail, s2 = e2.validation_errors;
    super(i2), this.name = "MyAccountApiError", this.type = t, this.status = n, this.title = o, this.detail = i2, this.validation_errors = s2, Object.setPrototypeOf(this, _Tt.prototype);
  }
};
var Pt = { otp: { authenticatorTypes: ["otp"] }, sms: { authenticatorTypes: ["oob"], oobChannels: ["sms"] }, email: { authenticatorTypes: ["oob"], oobChannels: ["email"] }, push: { authenticatorTypes: ["oob"], oobChannels: ["auth0"] }, voice: { authenticatorTypes: ["oob"], oobChannels: ["voice"] } };
var Ct;
var Rt;
var xt;
if ("undefined" == typeof navigator || null === (Ct = navigator.userAgent) || void 0 === Ct || null === (Rt = Ct.startsWith) || void 0 === Rt || !Rt.call(Ct, "Mozilla/5.0 ")) {
  const e2 = "v3.8.6";
  xt = "".concat("oauth4webapi", "/").concat(e2);
}
function It(e2, t) {
  if (null == e2) return false;
  try {
    return e2 instanceof t || Object.getPrototypeOf(e2)[Symbol.toStringTag] === t.prototype[Symbol.toStringTag];
  } catch (e3) {
    return false;
  }
}
var Et = "ERR_INVALID_ARG_VALUE";
var At = "ERR_INVALID_ARG_TYPE";
function Ot(e2, t, n) {
  const o = new TypeError(e2, { cause: n });
  return Object.assign(o, { code: t }), o;
}
var Wt = Symbol();
var Zt = Symbol();
var jt = Symbol();
var Jt = Symbol();
var Nt = Symbol();
var Lt = Symbol();
var Kt = new TextEncoder();
var zt = new TextDecoder();
function Xt(e2) {
  return "string" == typeof e2 ? Kt.encode(e2) : zt.decode(e2);
}
var Ut;
var Mt;
if (Uint8Array.prototype.toBase64) Ut = (e2) => (e2 instanceof ArrayBuffer && (e2 = new Uint8Array(e2)), e2.toBase64({ alphabet: "base64url", omitPadding: true }));
else {
  const e2 = 32768;
  Ut = (t) => {
    t instanceof ArrayBuffer && (t = new Uint8Array(t));
    const n = [];
    for (let o = 0; o < t.byteLength; o += e2) n.push(String.fromCharCode.apply(null, t.subarray(o, o + e2)));
    return btoa(n.join("")).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  };
}
function Vt(e2) {
  return "string" == typeof e2 ? Mt(e2) : Ut(e2);
}
Mt = Uint8Array.fromBase64 ? (e2) => {
  try {
    return Uint8Array.fromBase64(e2, { alphabet: "base64url" });
  } catch (e3) {
    throw Ot("The input to be decoded is not correctly encoded.", Et, e3);
  }
} : (e2) => {
  try {
    const t = atob(e2.replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "")), n = new Uint8Array(t.length);
    for (let e3 = 0; e3 < t.length; e3++) n[e3] = t.charCodeAt(e3);
    return n;
  } catch (e3) {
    throw Ot("The input to be decoded is not correctly encoded.", Et, e3);
  }
};
var Gt = class extends Error {
  constructor(e2, t) {
    var n;
    super(e2, t), g(this, "code", void 0), this.name = this.constructor.name, this.code = Fn, null === (n = Error.captureStackTrace) || void 0 === n || n.call(Error, this, this.constructor);
  }
};
var Ht = class extends Error {
  constructor(e2, t) {
    var n;
    super(e2, t), g(this, "code", void 0), this.name = this.constructor.name, null != t && t.code && (this.code = null == t ? void 0 : t.code), null === (n = Error.captureStackTrace) || void 0 === n || n.call(Error, this, this.constructor);
  }
};
function Ft(e2, t, n) {
  return new Ht(e2, { code: t, cause: n });
}
function Dt(e2) {
  return null !== e2 && "object" == typeof e2 && !Array.isArray(e2);
}
function Yt(e2) {
  It(e2, Headers) && (e2 = Object.fromEntries(e2.entries()));
  const t = new Headers(null != e2 ? e2 : {});
  if (xt && !t.has("user-agent") && t.set("user-agent", xt), t.has("authorization")) throw Ot('"options.headers" must not include the "authorization" header name', Et);
  return t;
}
function Bt(e2, t) {
  if (void 0 !== t) {
    if ("function" == typeof t && (t = t(e2.href)), !(t instanceof AbortSignal)) throw Ot('"options.signal" must return or be an instance of AbortSignal', At);
    return t;
  }
}
function qt(e2) {
  return e2.includes("//") ? e2.replace("//", "/") : e2;
}
function Qt(e2, t, n, o, i2) {
  try {
    if ("number" != typeof e2 || !Number.isFinite(e2)) throw Ot("".concat(n, " must be a number"), At, i2);
    if (e2 > 0) return;
    if (t) {
      if (0 !== e2) throw Ot("".concat(n, " must be a non-negative number"), Et, i2);
      return;
    }
    throw Ot("".concat(n, " must be a positive number"), Et, i2);
  } catch (e3) {
    if (o) throw Ft(e3.message, o, i2);
    throw e3;
  }
}
function $t(e2, t, n, o) {
  try {
    if ("string" != typeof e2) throw Ot("".concat(t, " must be a string"), At, o);
    if (0 === e2.length) throw Ot("".concat(t, " must not be empty"), Et, o);
  } catch (e3) {
    if (n) throw Ft(e3.message, n, o);
    throw e3;
  }
}
function en(e2) {
  !function(e3, t) {
    if (Cn(e3) !== t) throw function(e4) {
      let t2 = '"response" content-type must be ';
      for (var n = arguments.length, o = new Array(n > 1 ? n - 1 : 0), i2 = 1; i2 < n; i2++) o[i2 - 1] = arguments[i2];
      if (o.length > 2) {
        const e5 = o.pop();
        t2 += "".concat(o.join(", "), ", or ").concat(e5);
      } else 2 === o.length ? t2 += "".concat(o[0], " or ").concat(o[1]) : t2 += o[0];
      return Ft(t2, Qn, e4);
    }(e3, t);
  }(e2, "application/json");
}
function tn() {
  return Vt(crypto.getRandomValues(new Uint8Array(32)));
}
function nn(e2) {
  switch (e2.algorithm.name) {
    case "RSA-PSS":
      return function(e3) {
        switch (e3.algorithm.hash.name) {
          case "SHA-256":
            return "PS256";
          case "SHA-384":
            return "PS384";
          case "SHA-512":
            return "PS512";
          default:
            throw new Gt("unsupported RsaHashedKeyAlgorithm hash name", { cause: e3 });
        }
      }(e2);
    case "RSASSA-PKCS1-v1_5":
      return function(e3) {
        switch (e3.algorithm.hash.name) {
          case "SHA-256":
            return "RS256";
          case "SHA-384":
            return "RS384";
          case "SHA-512":
            return "RS512";
          default:
            throw new Gt("unsupported RsaHashedKeyAlgorithm hash name", { cause: e3 });
        }
      }(e2);
    case "ECDSA":
      return function(e3) {
        switch (e3.algorithm.namedCurve) {
          case "P-256":
            return "ES256";
          case "P-384":
            return "ES384";
          case "P-521":
            return "ES512";
          default:
            throw new Gt("unsupported EcKeyAlgorithm namedCurve", { cause: e3 });
        }
      }(e2);
    case "Ed25519":
    case "ML-DSA-44":
    case "ML-DSA-65":
    case "ML-DSA-87":
      return e2.algorithm.name;
    case "EdDSA":
      return "Ed25519";
    default:
      throw new Gt("unsupported CryptoKey algorithm name", { cause: e2 });
  }
}
function on(e2) {
  const t = null == e2 ? void 0 : e2[Zt];
  return "number" == typeof t && Number.isFinite(t) ? t : 0;
}
function sn(e2) {
  const t = null == e2 ? void 0 : e2[jt];
  return "number" == typeof t && Number.isFinite(t) && -1 !== Math.sign(t) ? t : 30;
}
function rn() {
  return Math.floor(Date.now() / 1e3);
}
function an(e2) {
  if ("object" != typeof e2 || null === e2) throw Ot('"as" must be an object', At);
  $t(e2.issuer, '"as.issuer"');
}
function cn(e2) {
  if ("object" != typeof e2 || null === e2) throw Ot('"client" must be an object', At);
  $t(e2.client_id, '"client.client_id"');
}
function ln(e2) {
  return $t(e2, '"clientSecret"'), (t, n, o, i2) => {
    o.set("client_id", n.client_id), o.set("client_secret", e2);
  };
}
function un(e2, t) {
  const n = (s2 = e2) instanceof CryptoKey ? { key: s2 } : (null == s2 ? void 0 : s2.key) instanceof CryptoKey ? (void 0 !== s2.kid && $t(s2.kid, '"kid"'), { key: s2.key, kid: s2.kid }) : {}, o = n.key, i2 = n.kid;
  var s2;
  return function(e3, t2) {
    if (function(e4, t3) {
      if (!(e4 instanceof CryptoKey)) throw Ot("".concat(t3, " must be a CryptoKey"), At);
    }(e3, t2), "private" !== e3.type) throw Ot("".concat(t2, " must be a private CryptoKey"), Et);
  }(o, '"clientPrivateKey.key"'), async (e3, n2, s3, r2) => {
    var a2;
    const c2 = { alg: nn(o), kid: i2 }, l2 = function(e4, t2) {
      const n3 = rn() + on(t2);
      return { jti: tn(), aud: e4.issuer, exp: n3 + 60, iat: n3, nbf: n3, iss: t2.client_id, sub: t2.client_id };
    }(e3, n2);
    null == t || null === (a2 = t[Nt]) || void 0 === a2 || a2.call(t, c2, l2), s3.set("client_id", n2.client_id), s3.set("client_assertion_type", "urn:ietf:params:oauth:client-assertion-type:jwt-bearer"), s3.set("client_assertion", await async function(e4, t2, n3) {
      if (!n3.usages.includes("sign")) throw Ot('CryptoKey instances used for signing assertions must include "sign" in their "usages"', Et);
      const o2 = "".concat(Vt(Xt(JSON.stringify(e4))), ".").concat(Vt(Xt(JSON.stringify(t2)))), i3 = Vt(await crypto.subtle.sign(function(e5) {
        switch (e5.algorithm.name) {
          case "ECDSA":
            return { name: e5.algorithm.name, hash: uo(e5) };
          case "RSA-PSS":
            switch (lo(e5), e5.algorithm.hash.name) {
              case "SHA-256":
              case "SHA-384":
              case "SHA-512":
                return { name: e5.algorithm.name, saltLength: parseInt(e5.algorithm.hash.name.slice(-3), 10) >> 3 };
              default:
                throw new Gt("unsupported RSA-PSS hash name", { cause: e5 });
            }
          case "RSASSA-PKCS1-v1_5":
            return lo(e5), e5.algorithm.name;
          case "ML-DSA-44":
          case "ML-DSA-65":
          case "ML-DSA-87":
          case "Ed25519":
            return e5.algorithm.name;
        }
        throw new Gt("unsupported CryptoKey algorithm name", { cause: e5 });
      }(n3), n3, Xt(o2)));
      return "".concat(o2, ".").concat(i3);
    }(c2, l2, o));
  };
}
var dn = URL.parse ? (e2, t) => URL.parse(e2, t) : (e2, t) => {
  try {
    return new URL(e2, t);
  } catch (e3) {
    return null;
  }
};
function hn(e2, t) {
  if (t && "https:" !== e2.protocol) throw Ft("only requests to HTTPS are allowed", eo, e2);
  if ("https:" !== e2.protocol && "http:" !== e2.protocol) throw Ft("only HTTP and HTTPS requests are allowed", to, e2);
}
function pn(e2, t, n, o) {
  let i2;
  if ("string" != typeof e2 || !(i2 = dn(e2))) throw Ft("authorization server metadata does not contain a valid ".concat(n ? '"as.mtls_endpoint_aliases.'.concat(t, '"') : '"as.'.concat(t, '"')), void 0 === e2 ? so : ro, { attribute: n ? "mtls_endpoint_aliases.".concat(t) : t });
  return hn(i2, o), i2;
}
function fn(e2, t, n, o) {
  return n && e2.mtls_endpoint_aliases && t in e2.mtls_endpoint_aliases ? pn(e2.mtls_endpoint_aliases[t], t, n, o) : pn(e2[t], t, n, o);
}
var mn = class extends Error {
  constructor(e2, t) {
    var n;
    super(e2, t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "error", void 0), g(this, "status", void 0), g(this, "error_description", void 0), g(this, "response", void 0), this.name = this.constructor.name, this.code = Hn, this.cause = t.cause, this.error = t.cause.error, this.status = t.response.status, this.error_description = t.cause.error_description, Object.defineProperty(this, "response", { enumerable: false, value: t.response }), null === (n = Error.captureStackTrace) || void 0 === n || n.call(Error, this, this.constructor);
  }
};
var yn = class extends Error {
  constructor(e2, t) {
    var n, o;
    super(e2, t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "error", void 0), g(this, "error_description", void 0), this.name = this.constructor.name, this.code = Dn, this.cause = t.cause, this.error = t.cause.get("error"), this.error_description = null !== (n = t.cause.get("error_description")) && void 0 !== n ? n : void 0, null === (o = Error.captureStackTrace) || void 0 === o || o.call(Error, this, this.constructor);
  }
};
var gn = class extends Error {
  constructor(e2, t) {
    var n;
    super(e2, t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "response", void 0), g(this, "status", void 0), this.name = this.constructor.name, this.code = Gn, this.cause = t.cause, this.status = t.response.status, this.response = t.response, Object.defineProperty(this, "response", { enumerable: false }), null === (n = Error.captureStackTrace) || void 0 === n || n.call(Error, this, this.constructor);
  }
};
var wn = "[a-zA-Z0-9!#$%&\\'\\*\\+\\-\\.\\^_`\\|~]+";
var vn = new RegExp("^[,\\s]*(" + wn + ")");
var bn = new RegExp('^[,\\s]*([a-zA-Z0-9!#$%&\\\'\\*\\+\\-\\.\\^_`\\|~]+)\\s*=\\s*"((?:[^"\\\\]|\\\\[\\s\\S])*)"[,\\s]*(.*)');
var _n = new RegExp("^[,\\s]*([a-zA-Z0-9!#$%&\\'\\*\\+\\-\\.\\^_`\\|~]+)\\s*=\\s*([a-zA-Z0-9!#$%&\\'\\*\\+\\-\\.\\^_`\\|~]+)[,\\s]*(.*)");
var kn = new RegExp("^([a-zA-Z0-9\\-\\._\\~\\+\\/]+={0,2})(?:$|[,\\s])(.*)");
async function Sn(e2, t, n) {
  if (e2.status !== t) {
    let t2;
    var o;
    if (Zn(e2), t2 = await async function(e3) {
      if (e3.status > 399 && e3.status < 500) {
        co(e3), en(e3);
        try {
          const t3 = await e3.clone().json();
          if (Dt(t3) && "string" == typeof t3.error && t3.error.length) return t3;
        } catch (e4) {
        }
      }
    }(e2)) throw await (null === (o = e2.body) || void 0 === o ? void 0 : o.cancel()), new mn("server responded with an error in the response body", { cause: t2, response: e2 });
    throw Ft('"response" is not a conform '.concat(n, " response (unexpected HTTP status code)"), $n, e2);
  }
}
function Tn(e2) {
  if (!Kn.has(e2)) throw Ot('"options.DPoP" is not a valid DPoPHandle', Et);
}
var Pn = Symbol();
function Cn(e2) {
  var t;
  return null === (t = e2.headers.get("content-type")) || void 0 === t ? void 0 : t.split(";")[0];
}
async function Rn(e2, t, n, o, i2) {
  if (an(e2), cn(t), !It(o, Response)) throw Ot('"response" must be an instance of Response', At);
  if (Zn(o), 200 !== o.status) throw Ft('"response" is not a conform UserInfo Endpoint response (unexpected HTTP status code)', $n, o);
  let s2;
  if (co(o), "application/jwt" === Cn(o)) {
    const n2 = await ho(await o.text(), po.bind(void 0, t.userinfo_signed_response_alg, e2.userinfo_signing_alg_values_supported, void 0), on(t), sn(t), null == i2 ? void 0 : i2[Lt]).then(jn.bind(void 0, t.client_id)).then(Nn.bind(void 0, e2)), r2 = n2.claims, a2 = n2.jwt;
    An.set(o, a2), s2 = r2;
  } else {
    if (t.userinfo_signed_response_alg) throw Ft("JWT UserInfo Response expected", Yn, o);
    s2 = await go(o);
  }
  if ($t(s2.sub, '"response" body "sub" property', qn, { body: s2 }), n === Pn) ;
  else if ($t(n, '"expectedSubject"'), s2.sub !== n) throw Ft('unexpected "response" body "sub" property value', io, { expected: n, body: s2, attribute: "sub" });
  return s2;
}
async function xn(e2, t, n, o, i2, s2, r2) {
  return await n(e2, t, i2, s2), s2.set("content-type", "application/x-www-form-urlencoded;charset=UTF-8"), ((null == r2 ? void 0 : r2[Jt]) || fetch)(o.href, { body: i2, headers: Object.fromEntries(s2.entries()), method: "POST", redirect: "manual", signal: Bt(o, null == r2 ? void 0 : r2.signal) });
}
async function In(e2, t, n, o, i2, s2) {
  var r2;
  const a2 = fn(e2, "token_endpoint", t.use_mtls_endpoint_aliases, true !== (null == s2 ? void 0 : s2[Wt]));
  i2.set("grant_type", o);
  const c2 = Yt(null == s2 ? void 0 : s2.headers);
  c2.set("accept", "application/json"), void 0 !== (null == s2 ? void 0 : s2.DPoP) && (Tn(s2.DPoP), await s2.DPoP.addProof(a2, c2, "POST"));
  const l2 = await xn(e2, t, n, a2, i2, c2, s2);
  return null == s2 || null === (r2 = s2.DPoP) || void 0 === r2 || r2.cacheNonce(l2, a2), l2;
}
var En = /* @__PURE__ */ new WeakMap();
var An = /* @__PURE__ */ new WeakMap();
function On(e2) {
  if (!e2.id_token) return;
  const t = En.get(e2);
  if (!t) throw Ot('"ref" was already garbage collected or did not resolve from the proper sources', Et);
  return t;
}
async function Wn(e2, t, n, o, i2, s2) {
  if (an(e2), cn(t), !It(n, Response)) throw Ot('"response" must be an instance of Response', At);
  await Sn(n, 200, "Token Endpoint"), co(n);
  const r2 = await go(n);
  if ($t(r2.access_token, '"response" body "access_token" property', qn, { body: r2 }), $t(r2.token_type, '"response" body "token_type" property', qn, { body: r2 }), r2.token_type = r2.token_type.toLowerCase(), void 0 !== r2.expires_in) {
    let e3 = "number" != typeof r2.expires_in ? parseFloat(r2.expires_in) : r2.expires_in;
    Qt(e3, true, '"response" body "expires_in" property', qn, { body: r2 }), r2.expires_in = e3;
  }
  if (void 0 !== r2.refresh_token && $t(r2.refresh_token, '"response" body "refresh_token" property', qn, { body: r2 }), void 0 !== r2.scope && "string" != typeof r2.scope) throw Ft('"response" body "scope" property must be a string', qn, { body: r2 });
  if (void 0 !== r2.id_token) {
    $t(r2.id_token, '"response" body "id_token" property', qn, { body: r2 });
    const s3 = ["aud", "exp", "iat", "iss", "sub"];
    true === t.require_auth_time && s3.push("auth_time"), void 0 !== t.default_max_age && (Qt(t.default_max_age, true, '"client.default_max_age"'), s3.push("auth_time")), null != o && o.length && s3.push(...o);
    const a2 = await ho(r2.id_token, po.bind(void 0, t.id_token_signed_response_alg, e2.id_token_signing_alg_values_supported, "RS256"), on(t), sn(t), i2).then(Un.bind(void 0, s3)).then(Ln.bind(void 0, e2)).then(Jn.bind(void 0, t.client_id)), c2 = a2.claims, l2 = a2.jwt;
    if (Array.isArray(c2.aud) && 1 !== c2.aud.length) {
      if (void 0 === c2.azp) throw Ft('ID Token "aud" (audience) claim includes additional untrusted audiences', oo, { claims: c2, claim: "aud" });
      if (c2.azp !== t.client_id) throw Ft('unexpected ID Token "azp" (authorized party) claim value', oo, { expected: t.client_id, claims: c2, claim: "azp" });
    }
    void 0 !== c2.auth_time && Qt(c2.auth_time, true, 'ID Token "auth_time" (authentication time)', qn, { claims: c2 }), An.set(n, l2), En.set(r2, c2);
  }
  if (void 0 !== (null == s2 ? void 0 : s2[r2.token_type])) s2[r2.token_type](n, r2);
  else if ("dpop" !== r2.token_type && "bearer" !== r2.token_type) throw new Gt("unsupported `token_type` value", { cause: { body: r2 } });
  return r2;
}
function Zn(e2) {
  let t;
  if (t = function(e3) {
    if (!It(e3, Response)) throw Ot('"response" must be an instance of Response', At);
    const t2 = e3.headers.get("www-authenticate");
    if (null === t2) return;
    const n = [];
    let o = t2;
    for (; o; ) {
      var i2;
      let t3 = o.match(vn);
      const c2 = null === (i2 = t3) || void 0 === i2 ? void 0 : i2[1].toLowerCase();
      if (!c2) return;
      const l2 = o.substring(t3[0].length);
      if (l2 && !l2.match(/^[\s,]/)) return;
      const u2 = l2.match(/^\s+(.*)$/), d2 = !!u2;
      o = u2 ? u2[1] : void 0;
      const h2 = {};
      let p2;
      if (d2) for (; o; ) {
        let n2, i3;
        if (t3 = o.match(bn)) {
          var s2 = _(t3, 4);
          if (n2 = s2[1], i3 = s2[2], o = s2[3], i3.includes("\\")) try {
            i3 = JSON.parse('"'.concat(i3, '"'));
          } catch (e4) {
          }
          h2[n2.toLowerCase()] = i3;
        } else {
          if (!(t3 = o.match(_n))) {
            if (t3 = o.match(kn)) {
              if (Object.keys(h2).length) break;
              var r2 = _(t3, 3);
              p2 = r2[1], o = r2[2];
              break;
            }
            return;
          }
          var a2 = _(t3, 4);
          n2 = a2[1], i3 = a2[2], o = a2[3], h2[n2.toLowerCase()] = i3;
        }
      }
      else o = l2 || void 0;
      const f2 = { scheme: c2, parameters: h2 };
      p2 && (f2.token68 = p2), n.push(f2);
    }
    return n.length ? n : void 0;
  }(e2)) throw new gn("server responded with a challenge in the WWW-Authenticate HTTP Header", { cause: t, response: e2 });
}
function jn(e2, t) {
  return void 0 !== t.claims.aud ? Jn(e2, t) : t;
}
function Jn(e2, t) {
  if (Array.isArray(t.claims.aud)) {
    if (!t.claims.aud.includes(e2)) throw Ft('unexpected JWT "aud" (audience) claim value', oo, { expected: e2, claims: t.claims, claim: "aud" });
  } else if (t.claims.aud !== e2) throw Ft('unexpected JWT "aud" (audience) claim value', oo, { expected: e2, claims: t.claims, claim: "aud" });
  return t;
}
function Nn(e2, t) {
  return void 0 !== t.claims.iss ? Ln(e2, t) : t;
}
function Ln(e2, t) {
  var n, o;
  const i2 = null !== (n = null === (o = e2[vo]) || void 0 === o ? void 0 : o.call(e2, t)) && void 0 !== n ? n : e2.issuer;
  if (t.claims.iss !== i2) throw Ft('unexpected JWT "iss" (issuer) claim value', oo, { expected: i2, claims: t.claims, claim: "iss" });
  return t;
}
var Kn = /* @__PURE__ */ new WeakSet();
var zn = Symbol();
var Xn = { aud: "audience", c_hash: "code hash", client_id: "client id", exp: "expiration time", iat: "issued at", iss: "issuer", jti: "jwt id", nonce: "nonce", s_hash: "state hash", sub: "subject", ath: "access token hash", htm: "http method", htu: "http uri", cnf: "confirmation", auth_time: "authentication time" };
function Un(e2, t) {
  for (const n of e2) if (void 0 === t.claims[n]) throw Ft('JWT "'.concat(n, '" (').concat(Xn[n], ") claim missing"), qn, { claims: t.claims });
  return t;
}
var Mn = Symbol();
var Vn = Symbol();
var Gn = "OAUTH_WWW_AUTHENTICATE_CHALLENGE";
var Hn = "OAUTH_RESPONSE_BODY_ERROR";
var Fn = "OAUTH_UNSUPPORTED_OPERATION";
var Dn = "OAUTH_AUTHORIZATION_RESPONSE_ERROR";
var Yn = "OAUTH_JWT_USERINFO_EXPECTED";
var Bn = "OAUTH_PARSE_ERROR";
var qn = "OAUTH_INVALID_RESPONSE";
var Qn = "OAUTH_RESPONSE_IS_NOT_JSON";
var $n = "OAUTH_RESPONSE_IS_NOT_CONFORM";
var eo = "OAUTH_HTTP_REQUEST_FORBIDDEN";
var to = "OAUTH_REQUEST_PROTOCOL_FORBIDDEN";
var no = "OAUTH_JWT_TIMESTAMP_CHECK_FAILED";
var oo = "OAUTH_JWT_CLAIM_COMPARISON_FAILED";
var io = "OAUTH_JSON_ATTRIBUTE_COMPARISON_FAILED";
var so = "OAUTH_MISSING_SERVER_METADATA";
var ro = "OAUTH_INVALID_SERVER_METADATA";
async function ao(e2) {
  if (!It(e2, Response)) throw Ot('"response" must be an instance of Response', At);
  await Sn(e2, 200, "Revocation Endpoint");
}
function co(e2) {
  if (e2.bodyUsed) throw Ot('"response" body has been used already', Et);
}
function lo(e2) {
  const t = e2.algorithm;
  if ("number" != typeof t.modulusLength || t.modulusLength < 2048) throw new Gt("unsupported ".concat(t.name, " modulusLength"), { cause: e2 });
}
function uo(e2) {
  switch (e2.algorithm.namedCurve) {
    case "P-256":
      return "SHA-256";
    case "P-384":
      return "SHA-384";
    case "P-521":
      return "SHA-512";
    default:
      throw new Gt("unsupported ECDSA namedCurve", { cause: e2 });
  }
}
async function ho(e2, t, n, o, i2) {
  let s2, r2, a2 = e2.split("."), c2 = a2[0], l2 = a2[1], u2 = a2.length;
  if (5 === u2) {
    if (void 0 === i2) throw new Gt("JWE decryption is not configured", { cause: e2 });
    var d2 = (e2 = await i2(e2)).split(".");
    c2 = d2[0], l2 = d2[1], u2 = d2.length;
  }
  if (3 !== u2) throw Ft("Invalid JWT", qn, e2);
  try {
    s2 = JSON.parse(Xt(Vt(c2)));
  } catch (e3) {
    throw Ft("failed to parse JWT Header body as base64url encoded JSON", Bn, e3);
  }
  if (!Dt(s2)) throw Ft("JWT Header must be a top level object", qn, e2);
  if (t(s2), void 0 !== s2.crit) throw new Gt('no JWT "crit" header parameter extensions are supported', { cause: { header: s2 } });
  try {
    r2 = JSON.parse(Xt(Vt(l2)));
  } catch (e3) {
    throw Ft("failed to parse JWT Payload body as base64url encoded JSON", Bn, e3);
  }
  if (!Dt(r2)) throw Ft("JWT Payload must be a top level object", qn, e2);
  const h2 = rn() + n;
  if (void 0 !== r2.exp) {
    if ("number" != typeof r2.exp) throw Ft('unexpected JWT "exp" (expiration time) claim type', qn, { claims: r2 });
    if (r2.exp <= h2 - o) throw Ft('unexpected JWT "exp" (expiration time) claim value, expiration is past current timestamp', no, { claims: r2, now: h2, tolerance: o, claim: "exp" });
  }
  if (void 0 !== r2.iat && "number" != typeof r2.iat) throw Ft('unexpected JWT "iat" (issued at) claim type', qn, { claims: r2 });
  if (void 0 !== r2.iss && "string" != typeof r2.iss) throw Ft('unexpected JWT "iss" (issuer) claim type', qn, { claims: r2 });
  if (void 0 !== r2.nbf) {
    if ("number" != typeof r2.nbf) throw Ft('unexpected JWT "nbf" (not before) claim type', qn, { claims: r2 });
    if (r2.nbf > h2 + o) throw Ft('unexpected JWT "nbf" (not before) claim value', no, { claims: r2, now: h2, tolerance: o, claim: "nbf" });
  }
  if (void 0 !== r2.aud && "string" != typeof r2.aud && !Array.isArray(r2.aud)) throw Ft('unexpected JWT "aud" (audience) claim type', qn, { claims: r2 });
  return { header: s2, claims: r2, jwt: e2 };
}
function po(e2, t, n, o) {
  if (void 0 === e2) if (Array.isArray(t)) {
    if (!t.includes(o.alg)) throw Ft('unexpected JWT "alg" header parameter', qn, { header: o, expected: t, reason: "authorization server metadata" });
  } else {
    if (void 0 === n) throw Ft('missing client or server configuration to verify used JWT "alg" header parameter', void 0, { client: e2, issuer: t, fallback: n });
    if ("string" == typeof n ? o.alg !== n : "function" == typeof n ? !n(o.alg) : !n.includes(o.alg)) throw Ft('unexpected JWT "alg" header parameter', qn, { header: o, expected: n, reason: "default value" });
  }
  else if ("string" == typeof e2 ? o.alg !== e2 : !e2.includes(o.alg)) throw Ft('unexpected JWT "alg" header parameter', qn, { header: o, expected: e2, reason: "client configuration" });
}
function fo(e2, t) {
  const n = e2.getAll(t), o = n[0];
  if (n.length > 1) throw Ft('"'.concat(t, '" parameter must be provided only once'), qn);
  return o;
}
var mo = Symbol();
var yo = Symbol();
async function go(e2) {
  let t, n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : en;
  try {
    t = await e2.json();
  } catch (t2) {
    throw n(e2), Ft('failed to parse "response" body as JSON', Bn, t2);
  }
  if (!Dt(t)) throw Ft('"response" body must be a top level object', qn, { body: t });
  return t;
}
var wo = Symbol();
var vo = Symbol();
var bo = new TextEncoder();
var _o = new TextDecoder();
var ko = new TextDecoder("utf-8", { fatal: true });
function So() {
  for (var e2 = arguments.length, t = new Array(e2), n = 0; n < e2; n++) t[n] = arguments[n];
  const o = t.reduce((e3, t2) => e3 + t2.length, 0), i2 = new Uint8Array(o);
  let s2 = 0;
  for (const e3 of t) i2.set(e3, s2), s2 += e3.length;
  return i2;
}
var To = /[^\x00-\x7f]/;
function Po(e2) {
  if ("string" == typeof e2 && e2.length >= 128) {
    if (To.test(e2)) throw new TypeError("non-ASCII string encountered in encode()");
    return bo.encode(e2);
  }
  const t = new Uint8Array(e2.length);
  for (let n = 0; n < e2.length; n++) {
    const o = e2.charCodeAt(n);
    if (o > 127) throw new TypeError("non-ASCII string encountered in encode()");
    t[n] = o;
  }
  return t;
}
function Co(e2) {
  let t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(e2, { alphabet: t ? "base64url" : "base64" });
  if (t) {
    if (e2.includes("+") || e2.includes("/")) throw new TypeError("Invalid base64url");
    e2 = e2.replace(/-/g, "+").replace(/_/g, "/");
  }
  const n = atob(e2), o = new Uint8Array(n.length);
  for (let e3 = 0; e3 < n.length; e3++) o[e3] = n.charCodeAt(e3);
  return o;
}
var Ro = class extends Error {
  constructor(e2, t) {
    var n;
    super(e2, t), g(this, "code", "ERR_JOSE_GENERIC"), this.name = this.constructor.name, null === (n = Error.captureStackTrace) || void 0 === n || n.call(Error, this, this.constructor);
  }
};
g(Ro, "code", "ERR_JOSE_GENERIC");
var xo = class extends Ro {
  constructor(e2, t) {
    let n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "unspecified", o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : "unspecified";
    super(e2, { cause: { claim: n, reason: o, payload: t } }), g(this, "code", "ERR_JWT_CLAIM_VALIDATION_FAILED"), g(this, "claim", void 0), g(this, "reason", void 0), g(this, "payload", void 0), this.claim = n, this.reason = o, this.payload = t;
  }
};
g(xo, "code", "ERR_JWT_CLAIM_VALIDATION_FAILED");
var Io = class extends Ro {
  constructor(e2, t) {
    let n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "unspecified", o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : "unspecified";
    super(e2, { cause: { claim: n, reason: o, payload: t } }), g(this, "code", "ERR_JWT_EXPIRED"), g(this, "claim", void 0), g(this, "reason", void 0), g(this, "payload", void 0), this.claim = n, this.reason = o, this.payload = t;
  }
};
g(Io, "code", "ERR_JWT_EXPIRED");
var Eo = class extends Ro {
  constructor() {
    super(...arguments), g(this, "code", "ERR_JOSE_ALG_NOT_ALLOWED");
  }
};
g(Eo, "code", "ERR_JOSE_ALG_NOT_ALLOWED");
var Ao = class extends Ro {
  constructor() {
    super(...arguments), g(this, "code", "ERR_JOSE_NOT_SUPPORTED");
  }
};
g(Ao, "code", "ERR_JOSE_NOT_SUPPORTED"), g(class extends Ro {
  constructor() {
    super(arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "decryption operation failed", arguments.length > 1 ? arguments[1] : void 0), g(this, "code", "ERR_JWE_DECRYPTION_FAILED");
  }
}, "code", "ERR_JWE_DECRYPTION_FAILED"), g(class extends Ro {
  constructor() {
    super(...arguments), g(this, "code", "ERR_JWE_INVALID");
  }
}, "code", "ERR_JWE_INVALID");
var Oo = class extends Ro {
  constructor() {
    super(...arguments), g(this, "code", "ERR_JWS_INVALID");
  }
};
g(Oo, "code", "ERR_JWS_INVALID");
var Wo = class extends Ro {
  constructor() {
    super(...arguments), g(this, "code", "ERR_JWT_INVALID");
  }
};
g(Wo, "code", "ERR_JWT_INVALID"), g(class extends Ro {
  constructor() {
    super(...arguments), g(this, "code", "ERR_JWK_INVALID");
  }
}, "code", "ERR_JWK_INVALID");
var Zo = class extends Ro {
  constructor() {
    super(...arguments), g(this, "code", "ERR_JWKS_INVALID");
  }
};
g(Zo, "code", "ERR_JWKS_INVALID");
var jo = class extends Ro {
  constructor() {
    super(arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "no applicable key found in the JSON Web Key Set", arguments.length > 1 ? arguments[1] : void 0), g(this, "code", "ERR_JWKS_NO_MATCHING_KEY");
  }
};
g(jo, "code", "ERR_JWKS_NO_MATCHING_KEY");
var Jo = class extends Ro {
  constructor() {
    super(arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "multiple matching keys found in the JSON Web Key Set", arguments.length > 1 ? arguments[1] : void 0), g(this, Symbol.asyncIterator, k(function* () {
    })), g(this, "code", "ERR_JWKS_MULTIPLE_MATCHING_KEYS");
  }
};
g(Jo, "code", "ERR_JWKS_MULTIPLE_MATCHING_KEYS");
var No = class extends Ro {
  constructor() {
    super(arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "request timed out", arguments.length > 1 ? arguments[1] : void 0), g(this, "code", "ERR_JWKS_TIMEOUT");
  }
};
g(No, "code", "ERR_JWKS_TIMEOUT");
var Lo = class extends Ro {
  constructor() {
    super(arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "signature verification failed", arguments.length > 1 ? arguments[1] : void 0), g(this, "code", "ERR_JWS_SIGNATURE_VERIFICATION_FAILED");
  }
};
function Ko(e2) {
  try {
    return Co("string" == typeof e2 ? e2 : _o.decode(e2), true);
  } catch (e3) {
    throw new TypeError("The input to be decoded is not correctly encoded.", { cause: e3 });
  }
}
function zo(e2) {
  return function(e3) {
    let t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
    if (Uint8Array.prototype.toBase64) return e3.toBase64({ alphabet: t ? "base64url" : "base64", omitPadding: t });
    const n = [];
    for (let t2 = 0; t2 < e3.length; t2 += 32768) n.push(String.fromCharCode.apply(null, e3.subarray(t2, t2 + 32768)));
    const o = btoa(n.join(""));
    return t ? o.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_") : o;
  }("string" == typeof e2 ? bo.encode(e2) : e2, true);
}
function Xo(e2) {
  if ("object" != typeof e2 || null === e2 || "[object Object]" !== Object.prototype.toString.call(e2)) return false;
  const t = Object.getPrototypeOf(e2);
  return null === t || null === Object.getPrototypeOf(t);
}
function Uo(e2) {
  return Xo(e2) && Array.isArray(e2.keys) && Array.from(e2.keys).every(Xo);
}
function Mo() {
  const e2 = /* @__PURE__ */ new Set();
  for (var t = arguments.length, n = new Array(t), o = 0; o < t; o++) n[o] = arguments[o];
  for (const t2 of n) if (t2) for (const n2 of Object.keys(t2)) {
    if (e2.has(n2)) return false;
    e2.add(n2);
  }
  return true;
}
function Vo(e2, t, n) {
  try {
    return Ko(e2);
  } catch (e3) {
    throw new n("Failed to base64url decode the ".concat(t), { cause: e3 });
  }
}
g(Lo, "code", "ERR_JWS_SIGNATURE_VERIFICATION_FAILED");
var Go = { __proto__: null, b64: true };
function Ho(e2, t) {
  if (void 0 !== t && (!Array.isArray(t) || t.some((e3) => "string" != typeof e3))) throw new TypeError('"'.concat(e2, '" option must be an array of strings'));
  return void 0 === t ? void 0 : new Set(t);
}
function Fo(e2, t, n, o, i2) {
  if (void 0 !== i2.crit && void 0 === (null == o ? void 0 : o.crit)) throw new e2('"crit" (Critical) Header Parameter MUST be integrity protected');
  if (!o || void 0 === o.crit) return [];
  if (!Array.isArray(o.crit) || 0 === o.crit.length || o.crit.some((e3) => "string" != typeof e3 || 0 === e3.length)) throw new e2('"crit" (Critical) Header Parameter MUST be an array of non-empty strings when present');
  const s2 = void 0 === n ? t : v(v({ __proto__: null }, n), t);
  for (const t2 of o.crit) {
    if (!(t2 in s2)) throw new Ao('Extension Header Parameter "'.concat(t2, '" is not recognized'));
    if (!Object.hasOwn(i2, t2) || void 0 === i2[t2]) throw new e2('Extension Header Parameter "'.concat(t2, '" is missing'));
    if (s2[t2] && (!Object.hasOwn(o, t2) || void 0 === o[t2])) throw new e2('Extension Header Parameter "'.concat(t2, '" MUST be integrity protected'));
  }
  return o.crit;
}
function Do(e2, t) {
  if (t.includes("b64")) {
    const t2 = e2.b64;
    if ("boolean" != typeof t2) throw new Oo('The "b64" (base64url-encode payload) Header Parameter must be a boolean');
    return t2;
  }
  return true;
}
function Yo(e2, t) {
  let n, o;
  try {
    n = JSON.stringify(t), o = JSON.parse(n);
  } catch (t2) {
    throw new e2("JOSE Header is not valid JSON", { cause: t2 });
  }
  if (!Xo(o)) throw new e2("JOSE Header is not a JSON object");
  return [o, n];
}
async function Bo(e2, t, n) {
  var o;
  const i2 = e2.alg, s2 = e2.secret, r2 = "decrypt" === n || "sign" === n;
  if (s2 && t instanceof Uint8Array) return t;
  let a2, c2;
  if (Xo(t)) {
    if (a2 = function(e3) {
      const t2 = si(e3);
      if (void 0 !== t2.ext && "boolean" != typeof t2.ext) throw new TypeError('"ext" (Extractable) Parameter must be a boolean');
      if (void 0 !== t2.key_ops) {
        const e4 = t2.key_ops, n2 = Array.isArray(e4) ? [...e4] : void 0;
        if (!n2 || n2.some((e5) => "string" != typeof e5) || new Set(n2).size !== n2.length) throw new TypeError('"key_ops" (Key Operations) Parameter must be an array of unique strings');
        t2.key_ops = n2;
      }
      return t2;
    }(t), "string" != typeof a2.kty) throw ti(i2, t, s2);
    if (!(s2 ? "oct" === a2.kty && "string" == typeof a2.k : "oct" !== a2.kty && (r2 ? "AKP" === a2.kty && "string" == typeof a2.priv || "string" == typeof a2.d : void 0 === a2.d && void 0 === a2.priv))) throw new TypeError(s2 ? 'JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present' : "JSON Web Key for this operation must be a ".concat(r2 ? "private" : "public", " JWK"));
    if (((e3, t2, n2) => {
      const o2 = e3.alg;
      if (void 0 !== t2.use) {
        const e4 = "sign" === n2 || "verify" === n2 ? "sig" : "enc";
        if (t2.use !== e4) throw new TypeError('Invalid key for this operation, its "use" must be "'.concat(e4, '" when present'));
      }
      if (void 0 !== t2.alg && t2.alg !== o2) throw new TypeError('Invalid key for this operation, its "alg" must be "'.concat(o2, '" when present'));
      if (Array.isArray(t2.key_ops)) {
        var i3;
        const o3 = "encrypt" === n2 || "decrypt" === n2 ? null === (i3 = e3.ops) || void 0 === i3 ? void 0 : i3["encrypt" === n2 ? 0 : 1] : n2;
        if (o3 && !t2.key_ops.includes(o3)) throw new TypeError('Invalid key for this operation, its "key_ops" must include "'.concat(o3, '" when present'));
      }
    })(e2, a2, n), "oct" === a2.kty) return Ko(a2.k);
    if (!Object.isFrozen(t)) {
      const e3 = t.key_ops;
      Array.isArray(e3) && Object.freeze(e3), Object.freeze(t);
    }
  } else {
    if (!ei(t)) throw ti(i2, t, s2);
    const e3 = s2 ? "secret" : r2 ? "private" : "public";
    if (t.type !== e3 && (s2 || ["secret", "public", "private"].includes(t.type))) throw new TypeError("".concat(((e4) => e4[Symbol.toStringTag])(t), ' instances must be of type "').concat(e3, '" for the ').concat(i2, " algorithm"));
    if ($o(t)) return t;
    if (c2 = t, "secret" === c2.type) return c2.export();
  }
  qo || (qo = /* @__PURE__ */ new WeakMap());
  const l2 = t;
  let u2 = qo.get(l2);
  if (null !== (o = u2) && void 0 !== o && o[i2]) return u2[i2];
  if (u2 || qo.set(l2, u2 = {}), c2 && "function" == typeof c2.toCryptoKey) {
    var d2, h2, p2;
    const t2 = "public" === c2.type, n2 = Qo[null === (d2 = c2.asymmetricKeyDetails) || void 0 === d2 ? void 0 : d2.namedCurve], o2 = null !== (h2 = null === (p2 = e2.resolve) || void 0 === p2 ? void 0 : p2.call(e2, { crv: n2, asymmetricKeyType: c2.asymmetricKeyType })) && void 0 !== h2 ? h2 : e2.subtle;
    return u2[i2] = c2.toCryptoKey(o2, t2, e2.usages[t2 ? 0 : 1]);
  }
  return null != a2 || (a2 = c2.export({ format: "jwk" })), a2.alg = i2, u2[i2] = await ri(e2, a2);
}
var qo;
var Qo = { __proto__: null, prime256v1: "P-256", secp384r1: "P-384", secp521r1: "P-521" };
var $o = (e2) => {
  if ("CryptoKey" === (null == e2 ? void 0 : e2[Symbol.toStringTag])) return true;
  try {
    return e2 instanceof CryptoKey;
  } catch (e3) {
    return false;
  }
};
var ei = (e2) => $o(e2) || ((e3) => "KeyObject" === (null == e3 ? void 0 : e3[Symbol.toStringTag]))(e2);
function ti(e2, t, n) {
  const o = ["CryptoKey", "KeyObject", "JSON Web Key"];
  return n && o.push("Uint8Array"), new TypeError(function(e3, t2) {
    for (var n2, o2 = arguments.length, i2 = new Array(o2 > 2 ? o2 - 2 : 0), s2 = 2; s2 < o2; s2++) i2[s2 - 2] = arguments[s2];
    if (i2.length > 2) {
      const t3 = i2.pop();
      e3 += "one of type ".concat(i2.join(", "), ", or ").concat(t3, ".");
    } else 2 === i2.length ? e3 += "one of type ".concat(i2[0], " or ").concat(i2[1], ".") : e3 += "of type ".concat(i2[0], ".");
    return null == t2 ? e3 += " Received ".concat(t2) : "function" == typeof t2 && t2.name ? e3 += " Received function ".concat(t2.name) : "object" == typeof t2 && null != t2 && (null === (n2 = t2.constructor) || void 0 === n2 ? void 0 : n2.name) && (e3 += " Received an instance of ".concat(t2.constructor.name)), e3;
  }("Key for the ".concat(e2, " algorithm must be "), t, ...o));
}
var ni = function(e2) {
  return new TypeError("CryptoKey does not support this operation, its ".concat(arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "algorithm.name", " must be ").concat(e2));
};
function oi(e2, t) {
  const n = t.algorithm.modulusLength;
  if ("number" != typeof n || n < 2048) throw new TypeError("".concat(e2, " requires key modulusLength to be 2048 bits or larger"));
}
function ii(e2, t, n) {
  var o;
  const i2 = e2.algorithm;
  if (i2.name !== t.name) throw ni(t.name);
  if (t.hash && (null === (o = i2.hash) || void 0 === o ? void 0 : o.name) !== t.hash) throw ni(t.hash, "algorithm.hash");
  if (t.namedCurve && i2.namedCurve !== t.namedCurve) throw ni(t.namedCurve, "algorithm.namedCurve");
  if (void 0 !== t.length && i2.length !== t.length) throw ni(t.length, "algorithm.length");
  !function(e3, t2) {
    if (t2 && !e3.usages.includes(t2)) throw new TypeError("CryptoKey does not support this operation, its usages must include ".concat(t2, "."));
  }(e2, n);
}
function si(e2) {
  return v({ __proto__: null }, e2);
}
async function ri(e2, t, n) {
  var o, i2, s2, r2;
  if (!e2.kty.includes(t.kty)) throw new Ao('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');
  const a2 = null !== (o = null === (i2 = e2.resolve) || void 0 === i2 ? void 0 : i2.call(e2, { kty: t.kty, crv: t.crv })) && void 0 !== o ? o : e2.subtle, c2 = !(!t.d && !t.priv), l2 = v(v({}, t), {}, { ext: null != n ? n : t.ext });
  return "AKP" !== l2.kty && delete l2.alg, delete l2.use, crypto.subtle.importKey("jwk", l2, a2, null !== (s2 = l2.ext) && void 0 !== s2 ? s2 : !c2, null !== (r2 = t.key_ops) && void 0 !== r2 ? r2 : e2.usages[c2 ? 1 : 0]);
}
async function ai(e2, t, n) {
  let o = arguments.length > 3 && void 0 !== arguments[3] && arguments[3];
  return e2 instanceof Uint8Array && (e2 = await crypto.subtle.importKey("raw", e2, t, o, [n])), ii(e2, t, n), e2;
}
function ci(e2) {
  const t = { __proto__: null };
  for (const n in e2) t[n] = v(v({}, e2[n]), {}, { alg: n });
  return t;
}
var li = [["encrypt", "wrapKey"], ["decrypt", "unwrapKey"]];
var ui = [[], ["deriveBits"]];
var di = [[], []];
function hi(e2) {
  return { kty: ["RSA"], mode: "key-encryption", subtle: { name: "RSA-OAEP", hash: "SHA-".concat(e2) }, usages: li, ops: ["wrapKey", "unwrapKey"] };
}
function pi(e2) {
  return { kty: ["EC", "OKP"], mode: e2, subtle: { name: "ECDH" }, resolve: (e3) => {
    let t = e3.kty, n = e3.crv, o = e3.asymmetricKeyType;
    if ("X25519" === n || "x25519" === o) return { name: "X25519" };
    if ("OKP" === t) throw new Ao('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');
    return { name: "ECDH", namedCurve: n };
  }, usages: ui, ops: [void 0, "deriveBits"] };
}
function fi(e2) {
  let t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
  return { kty: ["oct"], mode: "key-wrapping", secret: true, subtle: { name: t ? "AES-GCM" : "AES-KW", length: e2 }, usages: di, ops: t ? ["encrypt", "decrypt"] : ["wrapKey", "unwrapKey"] };
}
function mi() {
  return { kty: ["oct"], mode: "key-wrapping", secret: true, subtle: { name: "PBKDF2" }, usages: di, ops: ["deriveBits", "deriveBits"] };
}
var yi = ci({ dir: { kty: ["oct"], mode: "direct-encryption", secret: true, subtle: { name: "AES-GCM" }, usages: di, ops: ["encrypt", "decrypt"] }, "RSA-OAEP": hi(1), "RSA-OAEP-256": hi(256), "RSA-OAEP-384": hi(384), "RSA-OAEP-512": hi(512), "ECDH-ES": pi("direct-key-agreement"), "ECDH-ES+A128KW": pi("key-agreement-with-key-wrapping"), "ECDH-ES+A192KW": pi("key-agreement-with-key-wrapping"), "ECDH-ES+A256KW": pi("key-agreement-with-key-wrapping"), A128KW: fi(128), A192KW: fi(192), A256KW: fi(256), A128GCMKW: fi(128, true), A192GCMKW: fi(192, true), A256GCMKW: fi(256, true), "PBES2-HS256+A128KW": mi(), "PBES2-HS384+A192KW": mi(), "PBES2-HS512+A256KW": mi() });
var gi = ["encrypt", "decrypt"];
function wi(e2) {
  let t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
  return { kty: ["oct"], secret: true, subtle: { name: t ? "AES-CBC" : "AES-GCM", length: e2 }, usages: di, ops: gi, cekBits: e2, ivBits: t ? 128 : 96, cbc: t };
}
var vi;
var bi;
var _i;
var ki;
if (ci({ A128GCM: wi(128), A192GCM: wi(192), A256GCM: wi(256), "A128CBC-HS256": wi(256, true), "A192CBC-HS384": wi(384, true), "A256CBC-HS512": wi(512, true) }), "undefined" == typeof navigator || null === (vi = navigator.userAgent) || void 0 === vi || null === (bi = vi.startsWith) || void 0 === bi || !bi.call(vi, "Mozilla/5.0 ")) {
  const e2 = "v6.8.4";
  ki = "".concat("openid-client", "/").concat(e2), _i = { "user-agent": ki };
}
var Si = (e2) => Ti.get(e2);
var Ti;
var Pi;
function Ci(e2) {
  return void 0 !== e2 ? ln(e2) : (Pi || (Pi = /* @__PURE__ */ new WeakMap()), (e3, t, n, o) => {
    let i2;
    return (i2 = Pi.get(t)) || (function(e4, t2) {
      if ("string" != typeof e4) throw Ai("".concat(t2, " must be a string"), Ei);
      if (0 === e4.length) throw Ai("".concat(t2, " must not be empty"), Ii);
    }(t.client_secret, '"metadata.client_secret"'), i2 = ln(t.client_secret), Pi.set(t, i2)), i2(e3, t, n, o);
  });
}
var Ri = Pn;
var xi = Jt;
var Ii = "ERR_INVALID_ARG_VALUE";
var Ei = "ERR_INVALID_ARG_TYPE";
function Ai(e2, t, n) {
  const o = new TypeError(e2, { cause: n });
  return Object.assign(o, { code: t }), o;
}
var Oi = class extends Error {
  constructor(e2, t) {
    var n;
    super(e2, t), g(this, "code", void 0), this.name = this.constructor.name, this.code = null == t ? void 0 : t.code, null === (n = Error.captureStackTrace) || void 0 === n || n.call(Error, this, this.constructor);
  }
};
function Wi(e2, t, n) {
  return new Oi(e2, { cause: t, code: n });
}
function Zi(e2) {
  if (e2 instanceof TypeError || e2 instanceof Oi || e2 instanceof mn || e2 instanceof yn || e2 instanceof gn) throw e2;
  if (e2 instanceof Ht) switch (e2.code) {
    case eo:
      throw Wi("only requests to HTTPS are allowed", e2, e2.code);
    case to:
      throw Wi("only requests to HTTP or HTTPS are allowed", e2, e2.code);
    case $n:
      throw Wi("unexpected HTTP response status code", e2.cause, e2.code);
    case Qn:
      throw Wi("unexpected response content-type", e2.cause, e2.code);
    case Bn:
      throw Wi("parsing error occured", e2, e2.code);
    case qn:
      throw Wi("invalid response encountered", e2, e2.code);
    case oo:
      throw Wi("unexpected JWT claim value encountered", e2, e2.code);
    case io:
      throw Wi("unexpected JSON attribute value encountered", e2, e2.code);
    case no:
      throw Wi("JWT timestamp claim value failed validation", e2, e2.code);
    default:
      throw Wi(e2.message, e2, e2.code);
  }
  if (e2 instanceof Gt) throw Wi("unsupported operation", e2, e2.code);
  if (e2 instanceof DOMException) switch (e2.name) {
    case "OperationError":
      throw Wi("runtime operation error", e2, Fn);
    case "NotSupportedError":
      throw Wi("runtime unsupported operation", e2, Fn);
    case "TimeoutError":
      throw Wi("operation timed out", e2, "OAUTH_TIMEOUT");
    case "AbortError":
      throw Wi("operation aborted", e2, "OAUTH_ABORT");
  }
  throw new Oi("something went wrong", { cause: e2 });
}
async function ji(e2, t, n, o, i2) {
  const s2 = await async function(e3, t2) {
    var n2, o2;
    if (!(e3 instanceof URL)) throw Ai('"server" must be an instance of URL', Ei);
    const i3 = !e3.href.includes("/.well-known/"), s3 = null !== (n2 = null == t2 ? void 0 : t2.timeout) && void 0 !== n2 ? n2 : 30, r3 = AbortSignal.timeout(1e3 * s3), a3 = await (i3 ? async function(e4, t3) {
      return async function(e5, t4, n3, o3) {
        if (!(e5 instanceof URL)) throw Ot('"'.concat("issuerIdentifier", '" must be an instance of URL'), At);
        hn(e5, true !== (null == o3 ? void 0 : o3[Wt]));
        const i4 = n3(new URL(e5.href)), s4 = Yt(null == o3 ? void 0 : o3.headers);
        return s4.set("accept", "application/json"), ((null == o3 ? void 0 : o3[Jt]) || fetch)(i4.href, { body: void 0, headers: Object.fromEntries(s4.entries()), method: "GET", redirect: "manual", signal: Bt(i4, null == o3 ? void 0 : o3.signal) });
      }(e4, 0, (e5) => {
        switch (null == t3 ? void 0 : t3.algorithm) {
          case void 0:
          case "oidc":
            !function(e6, t4) {
              e6.pathname = qt("".concat(e6.pathname, "/").concat(".well-known/openid-configuration"));
            }(e5);
            break;
          case "oauth2":
            !function(e6, t4) {
              let n3 = arguments.length > 2 && void 0 !== arguments[2] && arguments[2];
              "/" === e6.pathname ? e6.pathname = t4 : e6.pathname = qt("".concat(t4, "/").concat(n3 ? e6.pathname : e6.pathname.replace(/(\/)$/, "")));
            }(e5, ".well-known/oauth-authorization-server");
            break;
          default:
            throw Ot('"options.algorithm" must be "oidc" (default), or "oauth2"', Et);
        }
        return e5;
      }, t3);
    }(e3, { algorithm: null == t2 ? void 0 : t2.algorithm, [Jt]: null == t2 ? void 0 : t2[xi], [Wt]: null == t2 || null === (o2 = t2.execute) || void 0 === o2 ? void 0 : o2.includes(Mi), signal: r3, headers: new Headers(_i) }) : ((null == t2 ? void 0 : t2[xi]) || fetch)((hn(e3, null == t2 || null === (c2 = t2.execute) || void 0 === c2 || !c2.includes(Mi)), e3.href), { headers: Object.fromEntries(new Headers(v({ accept: "application/json" }, _i)).entries()), body: void 0, method: "GET", redirect: "manual", signal: r3 })).then((e4) => async function(e5, t3) {
      const n3 = wo;
      if (!(n3 instanceof URL) && n3 !== wo) throw Ot('"expectedIssuerIdentifier" must be an instance of URL', At);
      if (!It(t3, Response)) throw Ot('"response" must be an instance of Response', At);
      if (200 !== t3.status) throw Ft('"response" is not a conform Authorization Server Metadata response (unexpected HTTP status code)', $n, t3);
      co(t3);
      const o3 = await go(t3);
      if ($t(o3.issuer, '"response" body "issuer" property', qn, { body: o3 }), n3 !== wo && new URL(o3.issuer).href !== n3.href) throw Ft('"response" body "issuer" property does not match the expected value', io, { expected: n3.href, body: o3, attribute: "issuer" });
      return o3;
    }(0, e4)).catch(Zi);
    var c2;
    return i3 && new URL(a3.issuer).href !== e3.href && (function(e4, t3, n3) {
      return !("https://login.microsoftonline.com" !== e4.origin || null != n3 && n3.algorithm && "oidc" !== n3.algorithm || (t3[Ji] = true, 0));
    }(e3, a3, t2) || function(e4, t3) {
      return !(!e4.hostname.endsWith(".b2clogin.com") || null != t3 && t3.algorithm && "oidc" !== t3.algorithm);
    }(e3, t2) || (() => {
      throw new Oi("discovered metadata issuer does not match the expected issuer", { code: io, cause: { expected: e3.href, body: a3, attribute: "issuer" } });
    })()), a3;
  }(e2, i2), r2 = new Ni(s2, t, n, o);
  let a2 = Si(r2);
  if (null != i2 && i2[xi] && (a2.fetch = i2[xi]), null != i2 && i2.timeout && (a2.timeout = i2.timeout), null != i2 && i2.execute) for (const e3 of i2.execute) e3(r2);
  return r2;
}
new TextDecoder();
var Ji = Symbol();
var Ni = class {
  constructor(e2, t, n, o) {
    var i2, s2, r2, a2, c2;
    if ("string" != typeof t || !t.length) throw Ai('"clientId" must be a non-empty string', Ei);
    if ("string" == typeof n && (n = { client_secret: n }), void 0 !== (null === (i2 = n) || void 0 === i2 ? void 0 : i2.client_id) && t !== n.client_id) throw Ai('"clientId" and "metadata.client_id" must be the same', Ii);
    const l2 = v(v({}, structuredClone(n)), {}, { client_id: t });
    let u2;
    l2[Zt] = null !== (s2 = null === (r2 = n) || void 0 === r2 ? void 0 : r2[Zt]) && void 0 !== s2 ? s2 : 0, l2[jt] = null !== (a2 = null === (c2 = n) || void 0 === c2 ? void 0 : c2[jt]) && void 0 !== a2 ? a2 : 30, u2 = o || ("string" == typeof l2.client_secret && l2.client_secret.length ? Ci(l2.client_secret) : (e3, t2, n2, o2) => {
      n2.set("client_id", t2.client_id);
    });
    let d2 = Object.freeze(l2);
    const h2 = structuredClone(e2);
    Ji in e2 && (h2[vo] = (t2) => {
      let n2 = t2.claims.tid;
      return e2.issuer.replace("{tenantid}", n2);
    });
    let p2 = Object.freeze(h2);
    Ti || (Ti = /* @__PURE__ */ new WeakMap()), Ti.set(this, { __proto__: null, as: p2, c: d2, auth: u2, tlsOnly: true, jwksCache: {} });
  }
  serverMetadata() {
    const e2 = structuredClone(Si(this).as);
    return function(e3) {
      Object.defineProperties(e3, /* @__PURE__ */ function(e4) {
        return { supportsPKCE: { __proto__: null, value() {
          var t;
          let n = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "S256";
          return true === (null === (t = e4.code_challenge_methods_supported) || void 0 === t ? void 0 : t.includes(n));
        } } };
      }(e3));
    }(e2), e2;
  }
  clientMetadata() {
    return structuredClone(Si(this).c);
  }
  get timeout() {
    return Si(this).timeout;
  }
  set timeout(e2) {
    Si(this).timeout = e2;
  }
  get [xi]() {
    return Si(this).fetch;
  }
  set [xi](e2) {
    Si(this).fetch = e2;
  }
};
function Li(e2) {
  Object.defineProperties(e2, function(e3) {
    let t;
    if (void 0 !== e3.expires_in) {
      const n = /* @__PURE__ */ new Date();
      n.setSeconds(n.getSeconds() + e3.expires_in), t = n.getTime();
    }
    return { expiresIn: { __proto__: null, value() {
      if (t) {
        const e4 = Date.now();
        return t > e4 ? Math.floor((t - e4) / 1e3) : 0;
      }
    } }, claims: { __proto__: null, value() {
      try {
        return On(this);
      } catch (e4) {
        return;
      }
    } } };
  }(e2));
}
async function Ki(e2, t, n) {
  var o;
  let i2 = arguments.length > 3 && void 0 !== arguments[3] && arguments[3];
  const s2 = null === (o = e2.headers.get("retry-after")) || void 0 === o ? void 0 : o.trim();
  if (void 0 === s2) return;
  let r2;
  if (/^\d+$/.test(s2)) r2 = parseInt(s2, 10);
  else {
    const e3 = new Date(s2);
    if (Number.isFinite(e3.getTime())) {
      const t2 = /* @__PURE__ */ new Date(), n2 = e3.getTime() - t2.getTime();
      n2 > 0 && (r2 = Math.ceil(n2 / 1e3));
    }
  }
  if (i2 && !Number.isFinite(r2)) throw new Ht("invalid Retry-After header value", { cause: e2 });
  r2 > t && await zi(r2 - t, n);
}
function zi(e2, t) {
  return new Promise((n, o) => {
    const i2 = (e3) => {
      try {
        t.throwIfAborted();
      } catch (e4) {
        return void o(e4);
      }
      if (e3 <= 0) return void n();
      const s2 = Math.min(e3, 5);
      setTimeout(() => i2(e3 - s2), 1e3 * s2);
    };
    i2(e2);
  });
}
async function Xi(e2, t) {
  Yi(e2);
  const n = Si(e2), o = n.as, i2 = n.c, s2 = n.auth, r2 = n.fetch, a2 = n.tlsOnly, c2 = n.timeout;
  return async function(e3, t2, n2, o2, i3) {
    an(e3), cn(t2);
    const s3 = fn(e3, "backchannel_authentication_endpoint", t2.use_mtls_endpoint_aliases, true !== (null == i3 ? void 0 : i3[Wt])), r3 = new URLSearchParams(o2);
    r3.set("client_id", t2.client_id);
    const a3 = Yt(null == i3 ? void 0 : i3.headers);
    return a3.set("accept", "application/json"), xn(e3, t2, n2, s3, r3, a3, i3);
  }(o, i2, s2, t, { [Jt]: r2, [Wt]: !a2, headers: new Headers(_i), signal: Bi(c2) }).then((e3) => async function(e4, t2, n2) {
    if (an(e4), cn(t2), !It(n2, Response)) throw Ot('"response" must be an instance of Response', At);
    await Sn(n2, 200, "Backchannel Authentication Endpoint"), co(n2);
    const o2 = await go(n2);
    $t(o2.auth_req_id, '"response" body "auth_req_id" property', qn, { body: o2 });
    let i3 = "number" != typeof o2.expires_in ? parseFloat(o2.expires_in) : o2.expires_in;
    return Qt(i3, true, '"response" body "expires_in" property', qn, { body: o2 }), o2.expires_in = i3, void 0 !== o2.interval && Qt(o2.interval, false, '"response" body "interval" property', qn, { body: o2 }), o2;
  }(o, i2, e3)).catch(Zi);
}
async function Ui(e2, t, n, o) {
  var i2, s2;
  Yi(e2), n = new URLSearchParams(n);
  let r2 = null !== (i2 = t.interval) && void 0 !== i2 ? i2 : 5;
  const a2 = null !== (s2 = null == o ? void 0 : o.signal) && void 0 !== s2 ? s2 : AbortSignal.timeout(1e3 * t.expires_in);
  try {
    await zi(r2, a2);
  } catch (e3) {
    Zi(e3);
  }
  const c2 = Si(e2), l2 = c2.as, u2 = c2.c, d2 = c2.auth, h2 = c2.fetch, p2 = c2.tlsOnly, f2 = c2.nonRepudiation, m2 = c2.timeout, y2 = c2.decrypt, g2 = (i3, s3) => Ui(e2, v(v({}, t), {}, { interval: i3 }), n, v(v({}, o), {}, { signal: a2, flag: s3 })), w2 = function(e3, t2) {
    const n2 = Bi(t2);
    if (!n2) return { signal: e3, cleanup() {
    } };
    const o2 = new AbortController(), i3 = (e4) => {
      const t3 = e4.target;
      o2.abort(t3.reason);
    };
    return e3.aborted ? o2.abort(e3.reason) : n2.aborted ? o2.abort(n2.reason) : (e3.addEventListener("abort", i3, { once: true }), n2.addEventListener("abort", i3, { once: true })), { signal: o2.signal, cleanup() {
      e3.removeEventListener("abort", i3), n2.removeEventListener("abort", i3);
    } };
  }(a2, m2), b2 = await async function(e3, t2, n2, o2, i3) {
    an(e3), cn(t2), $t(o2, '"authReqId"');
    const s3 = new URLSearchParams(null == i3 ? void 0 : i3.additionalParameters);
    return s3.set("auth_req_id", o2), In(e3, t2, n2, "urn:openid:params:grant-type:ciba", s3, i3);
  }(l2, u2, d2, t.auth_req_id, { [Jt]: h2, [Wt]: !p2, additionalParameters: n, DPoP: null == o ? void 0 : o.DPoP, headers: new Headers(_i), signal: w2.signal }).catch(Zi).finally(w2.cleanup);
  var _2;
  if (503 === b2.status && b2.headers.has("retry-after")) return await Ki(b2, r2, a2, true), await (null === (_2 = b2.body) || void 0 === _2 ? void 0 : _2.cancel()), g2(r2);
  const k2 = async function(e3, t2, n2, o2) {
    return Wn(e3, t2, n2, void 0, null == o2 ? void 0 : o2[Lt], null == o2 ? void 0 : o2.recognizedTokenTypes);
  }(l2, u2, b2, { [Lt]: y2 });
  let S2;
  try {
    S2 = await k2;
  } catch (e3) {
    if (Qi(e3, o)) return g2(r2, $i);
    if (e3 instanceof mn) switch (e3.error) {
      case "slow_down":
        r2 += 5;
      case "authorization_pending":
        return await Ki(e3.response, r2, a2), g2(r2);
    }
    Zi(e3);
  }
  return S2.id_token && await (null == f2 ? void 0 : f2(b2)), Li(S2), S2;
}
function Mi(e2) {
  Si(e2).tlsOnly = false;
}
async function Vi(e2, t, n, o, i2) {
  if (Yi(e2), !((null == i2 ? void 0 : i2.flag) === $i || t instanceof URL || function(e3, t2) {
    try {
      return "Request" === Object.getPrototypeOf(e3)[Symbol.toStringTag];
    } catch (e4) {
      return false;
    }
  }(t))) throw Ai('"currentUrl" must be an instance of URL, or Request', Ei);
  let s2, r2;
  const a2 = Si(e2), c2 = a2.as, l2 = a2.c, u2 = a2.auth, d2 = a2.fetch, h2 = a2.tlsOnly, p2 = a2.jarm, f2 = a2.hybrid, m2 = a2.nonRepudiation, y2 = a2.timeout, g2 = a2.decrypt, w2 = a2.implicit;
  if ((null == i2 ? void 0 : i2.flag) === $i) s2 = i2.authResponse, r2 = i2.redirectUri;
  else {
    if (!(t instanceof URL)) {
      const e3 = t;
      switch (t = new URL(t.url), e3.method) {
        case "GET":
          break;
        case "POST":
          const n2 = new URLSearchParams(await async function(e4) {
            if ("POST" !== e4.method) throw Ot("form_post responses are expected to use the POST method", Et, { cause: e4 });
            if ("application/x-www-form-urlencoded" !== Cn(e4)) throw Ot("form_post responses are expected to use the application/x-www-form-urlencoded content-type", Et, { cause: e4 });
            return async function(e5) {
              if (e5.bodyUsed) throw Ot("form_post Request instances must contain a readable body", Et, { cause: e5 });
              return e5.text();
            }(e4);
          }(e3));
          if (f2) t.hash = n2.toString();
          else for (const e4 of n2.entries()) {
            var b2 = _(e4, 2);
            const n3 = b2[0], o2 = b2[1];
            t.searchParams.append(n3, o2);
          }
          break;
        default:
          throw Ai("unexpected Request HTTP method", Ii);
      }
    }
    switch (r2 = function(e3) {
      return (e3 = new URL(e3)).search = "", e3.hash = "", e3.href;
    }(t), true) {
      case !!p2:
        s2 = await p2(t, null == n ? void 0 : n.expectedState);
        break;
      case !!f2:
        s2 = await f2(t, null == n ? void 0 : n.expectedNonce, null == n ? void 0 : n.expectedState, null == n ? void 0 : n.maxAge);
        break;
      case !!w2:
        throw new TypeError("authorizationCodeGrant() cannot be used by response_type=id_token clients");
      default:
        try {
          s2 = function(e3, t2, n2, o2) {
            if (an(e3), cn(t2), n2 instanceof URL && (n2 = n2.searchParams), !(n2 instanceof URLSearchParams)) throw Ot('"parameters" must be an instance of URLSearchParams, or URL', At);
            if (fo(n2, "response")) throw Ft('"parameters" contains a JARM response, use validateJwtAuthResponse() instead of validateAuthResponse()', qn, { parameters: n2 });
            const i3 = fo(n2, "iss"), s3 = fo(n2, "state");
            if (!i3 && e3.authorization_response_iss_parameter_supported) throw Ft('response parameter "iss" (issuer) missing', qn, { parameters: n2 });
            if (i3 && i3 !== e3.issuer) throw Ft('unexpected "iss" (issuer) response parameter value', qn, { expected: e3.issuer, parameters: n2 });
            switch (o2) {
              case void 0:
              case yo:
                if (void 0 !== s3) throw Ft('unexpected "state" response parameter encountered', qn, { expected: void 0, parameters: n2 });
                break;
              case mo:
                break;
              default:
                if ($t(o2, '"expectedState" argument'), s3 !== o2) throw Ft(void 0 === s3 ? 'response parameter "state" missing' : 'unexpected "state" response parameter value', qn, { expected: o2, parameters: n2 });
            }
            if (fo(n2, "error")) throw new yn("authorization response from the server is an error", { cause: n2 });
            const r3 = fo(n2, "id_token"), a3 = fo(n2, "token");
            if (void 0 !== r3 || void 0 !== a3) throw new Gt("implicit and hybrid flows are not supported");
            return c3 = new URLSearchParams(n2), Kn.add(c3), c3;
            var c3;
          }(c2, l2, t.searchParams, null == n ? void 0 : n.expectedState);
        } catch (e3) {
          Zi(e3);
        }
    }
  }
  const k2 = await async function(e3, t2, n2, o2, i3, s3, r3) {
    if (an(e3), cn(t2), !Kn.has(o2)) throw Ot('"callbackParameters" must be an instance of URLSearchParams obtained from "validateAuthResponse()", or "validateJwtAuthResponse()', Et);
    $t(i3, '"redirectUri"');
    const a3 = fo(o2, "code");
    if (!a3) throw Ft('no authorization code in "callbackParameters"', qn);
    const c3 = new URLSearchParams(null == r3 ? void 0 : r3.additionalParameters);
    return c3.set("redirect_uri", i3), c3.set("code", a3), s3 !== zn && ($t(s3, '"codeVerifier"'), c3.set("code_verifier", s3)), In(e3, t2, n2, "authorization_code", c3, r3);
  }(c2, l2, u2, s2, r2, (null == n ? void 0 : n.pkceCodeVerifier) || zn, { additionalParameters: o, [Jt]: d2, [Wt]: !h2, DPoP: null == i2 ? void 0 : i2.DPoP, headers: new Headers(_i), signal: Bi(y2) }).catch(Zi);
  "string" != typeof (null == n ? void 0 : n.expectedNonce) && "number" != typeof (null == n ? void 0 : n.maxAge) || (n.idTokenExpected = true);
  const S2 = async function(e3, t2, n2, o2) {
    return "string" == typeof (null == o2 ? void 0 : o2.expectedNonce) || "number" == typeof (null == o2 ? void 0 : o2.maxAge) || null != o2 && o2.requireIdToken ? async function(e4, t3, n3, o3, i3, s3, r3) {
      const a3 = [];
      switch (o3) {
        case void 0:
          o3 = Mn;
          break;
        case Mn:
          break;
        default:
          $t(o3, '"expectedNonce" argument'), a3.push("nonce");
      }
      switch (null != i3 || (i3 = t3.default_max_age), i3) {
        case void 0:
          i3 = Vn;
          break;
        case Vn:
          break;
        default:
          Qt(i3, true, '"maxAge" argument'), a3.push("auth_time");
      }
      const c3 = await Wn(e4, t3, n3, a3, s3, r3);
      $t(c3.id_token, '"response" body "id_token" property', qn, { body: c3 });
      const l3 = On(c3);
      if (i3 !== Vn) {
        const e5 = rn() + on(t3), n4 = sn(t3);
        if (l3.auth_time + i3 < e5 - n4) throw Ft("too much time has elapsed since the last End-User authentication", no, { claims: l3, now: e5, tolerance: n4, claim: "auth_time" });
      }
      if (o3 === Mn) {
        if (void 0 !== l3.nonce) throw Ft('unexpected ID Token "nonce" claim value', oo, { expected: void 0, claims: l3, claim: "nonce" });
      } else if (l3.nonce !== o3) throw Ft('unexpected ID Token "nonce" claim value', oo, { expected: o3, claims: l3, claim: "nonce" });
      return c3;
    }(e3, t2, n2, o2.expectedNonce, o2.maxAge, o2[Lt], o2.recognizedTokenTypes) : async function(e4, t3, n3, o3, i3) {
      const s3 = await Wn(e4, t3, n3, void 0, o3, i3), r3 = On(s3);
      if (r3) {
        if (void 0 !== t3.default_max_age) {
          Qt(t3.default_max_age, true, '"client.default_max_age"');
          const e5 = rn() + on(t3), n4 = sn(t3);
          if (r3.auth_time + t3.default_max_age < e5 - n4) throw Ft("too much time has elapsed since the last End-User authentication", no, { claims: r3, now: e5, tolerance: n4, claim: "auth_time" });
        }
        if (void 0 !== r3.nonce) throw Ft('unexpected ID Token "nonce" claim value', oo, { expected: void 0, claims: r3, claim: "nonce" });
      }
      return s3;
    }(e3, t2, n2, null == o2 ? void 0 : o2[Lt], null == o2 ? void 0 : o2.recognizedTokenTypes);
  }(c2, l2, k2, { expectedNonce: null == n ? void 0 : n.expectedNonce, maxAge: null == n ? void 0 : n.maxAge, requireIdToken: null == n ? void 0 : n.idTokenExpected, [Lt]: g2 });
  let T2;
  try {
    T2 = await S2;
  } catch (t2) {
    if (Qi(t2, i2)) return Vi(e2, void 0, n, o, v(v({}, i2), {}, { flag: $i, authResponse: s2, redirectUri: r2 }));
    Zi(t2);
  }
  return T2.id_token && await (null == m2 ? void 0 : m2(k2)), Li(T2), T2;
}
async function Gi(e2, t, n, o) {
  Yi(e2), n = new URLSearchParams(n);
  const i2 = Si(e2), s2 = i2.as, r2 = i2.c, a2 = i2.auth, c2 = i2.fetch, l2 = i2.tlsOnly, u2 = i2.nonRepudiation, d2 = i2.timeout, h2 = i2.decrypt, p2 = await async function(e3, t2, n2, o2, i3) {
    an(e3), cn(t2), $t(o2, '"refreshToken"');
    const s3 = new URLSearchParams(null == i3 ? void 0 : i3.additionalParameters);
    return s3.set("refresh_token", o2), In(e3, t2, n2, "refresh_token", s3, i3);
  }(s2, r2, a2, t, { [Jt]: c2, [Wt]: !l2, additionalParameters: n, DPoP: null == o ? void 0 : o.DPoP, headers: new Headers(_i), signal: Bi(d2) }).catch(Zi), f2 = async function(e3, t2, n2, o2) {
    return Wn(e3, t2, n2, void 0, null == o2 ? void 0 : o2[Lt], null == o2 ? void 0 : o2.recognizedTokenTypes);
  }(s2, r2, p2, { [Lt]: h2 });
  let m2;
  try {
    m2 = await f2;
  } catch (i3) {
    if (Qi(i3, o)) return Gi(e2, t, n, v(v({}, o), {}, { flag: $i }));
    Zi(i3);
  }
  return m2.id_token && await (null == u2 ? void 0 : u2(p2)), Li(m2), m2;
}
async function Hi(e2, t, n) {
  Yi(e2), t = new URLSearchParams(t);
  const o = Si(e2), i2 = o.as, s2 = o.c, r2 = o.auth, a2 = o.fetch, c2 = o.tlsOnly, l2 = o.timeout, u2 = await async function(e3, t2, n2, o2, i3) {
    return an(e3), cn(t2), In(e3, t2, n2, "client_credentials", new URLSearchParams(o2), i3);
  }(i2, s2, r2, t, { [Jt]: a2, [Wt]: !c2, DPoP: null == n ? void 0 : n.DPoP, headers: new Headers(_i), signal: Bi(l2) }).catch(Zi), d2 = async function(e3, t2, n2, o2) {
    return Wn(e3, t2, n2, void 0, void 0, void 0);
  }(i2, s2, u2);
  let h2;
  try {
    h2 = await d2;
  } catch (o2) {
    if (Qi(o2, n)) return Hi(e2, t, v(v({}, n), {}, { flag: $i }));
    Zi(o2);
  }
  return Li(h2), h2;
}
function Fi(e2, t) {
  Yi(e2);
  const n = Si(e2), o = n.as, i2 = n.c, s2 = n.tlsOnly, r2 = n.hybrid, a2 = n.jarm, c2 = n.implicit, l2 = fn(o, "authorization_endpoint", false, s2);
  if ((t = new URLSearchParams(t)).has("client_id") || t.set("client_id", i2.client_id), !t.has("request_uri") && !t.has("request")) {
    if (t.has("response_type") || t.set("response_type", r2 ? "code id_token" : c2 ? "id_token" : "code"), c2 && !t.has("nonce")) throw Ai("response_type=id_token clients must provide a nonce parameter in their authorization request parameters", Ii);
    a2 && t.set("response_mode", "jwt");
  }
  for (const e3 of t.entries()) {
    var u2 = _(e3, 2);
    const t2 = u2[0], n2 = u2[1];
    l2.searchParams.append(t2, n2);
  }
  return l2;
}
async function Di(e2, t, n) {
  Yi(e2);
  const o = Fi(e2, t), i2 = Si(e2), s2 = i2.as, r2 = i2.c, a2 = i2.auth, c2 = i2.fetch, l2 = i2.tlsOnly, u2 = i2.timeout, d2 = await async function(e3, t2, n2, o2, i3) {
    var s3;
    an(e3), cn(t2);
    const r3 = fn(e3, "pushed_authorization_request_endpoint", t2.use_mtls_endpoint_aliases, true !== (null == i3 ? void 0 : i3[Wt])), a3 = new URLSearchParams(o2);
    a3.set("client_id", t2.client_id);
    const c3 = Yt(null == i3 ? void 0 : i3.headers);
    c3.set("accept", "application/json"), void 0 !== (null == i3 ? void 0 : i3.DPoP) && (Tn(i3.DPoP), await i3.DPoP.addProof(r3, c3, "POST"));
    const l3 = await xn(e3, t2, n2, r3, a3, c3, i3);
    return null == i3 || null === (s3 = i3.DPoP) || void 0 === s3 || s3.cacheNonce(l3, r3), l3;
  }(s2, r2, a2, o.searchParams, { [Jt]: c2, [Wt]: !l2, DPoP: null == n ? void 0 : n.DPoP, headers: new Headers(_i), signal: Bi(u2) }).catch(Zi), h2 = async function(e3, t2, n2) {
    if (an(e3), cn(t2), !It(n2, Response)) throw Ot('"response" must be an instance of Response', At);
    await Sn(n2, 201, "Pushed Authorization Request Endpoint"), co(n2);
    const o2 = await go(n2);
    $t(o2.request_uri, '"response" body "request_uri" property', qn, { body: o2 });
    let i3 = "number" != typeof o2.expires_in ? parseFloat(o2.expires_in) : o2.expires_in;
    return Qt(i3, true, '"response" body "expires_in" property', qn, { body: o2 }), o2.expires_in = i3, o2;
  }(s2, r2, d2);
  let p2;
  try {
    p2 = await h2;
  } catch (o2) {
    if (Qi(o2, n)) return Di(e2, t, v(v({}, n), {}, { flag: $i }));
    Zi(o2);
  }
  return Fi(e2, { request_uri: p2.request_uri });
}
function Yi(e2) {
  if (!(e2 instanceof Ni)) throw Ai('"config" must be an instance of Configuration', Ei);
  if (Object.getPrototypeOf(e2) !== Ni.prototype) throw Ai("subclassing Configuration is not allowed", Ii);
}
function Bi(e2) {
  return e2 ? AbortSignal.timeout(1e3 * e2) : void 0;
}
async function qi(e2, t, n, o) {
  Yi(e2);
  const i2 = Si(e2), s2 = i2.as, r2 = i2.c, a2 = i2.fetch, c2 = i2.tlsOnly, l2 = i2.nonRepudiation, u2 = i2.timeout, d2 = i2.decrypt, h2 = await async function(e3, t2, n2, o2) {
    an(e3), cn(t2);
    const i3 = fn(e3, "userinfo_endpoint", t2.use_mtls_endpoint_aliases, true !== (null == o2 ? void 0 : o2[Wt])), s3 = Yt(null == o2 ? void 0 : o2.headers);
    return t2.userinfo_signed_response_alg ? s3.set("accept", "application/jwt") : (s3.set("accept", "application/json"), s3.append("accept", "application/jwt")), async function(e4, t3, n3, o3, i4, s4) {
      var r3;
      if ($t(e4, '"accessToken"'), !(n3 instanceof URL)) throw Ot('"url" must be an instance of URL', At);
      hn(n3, true !== (null == s4 ? void 0 : s4[Wt])), o3 = Yt(o3), null != s4 && s4.DPoP && (Tn(s4.DPoP), await s4.DPoP.addProof(n3, o3, "GET".toUpperCase(), e4)), o3.set("authorization", "".concat(o3.has("dpop") ? "DPoP" : "Bearer", " ").concat(e4));
      const a3 = await ((null == s4 ? void 0 : s4[Jt]) || fetch)(n3.href, { duplex: It(null, ReadableStream) ? "half" : void 0, body: null, headers: Object.fromEntries(o3.entries()), method: "GET", redirect: "manual", signal: Bt(n3, null == s4 ? void 0 : s4.signal) });
      return null == s4 || null === (r3 = s4.DPoP) || void 0 === r3 || r3.cacheNonce(a3, n3), a3;
    }(n2, 0, i3, s3, 0, v(v({}, o2), {}, { [Zt]: on(t2) }));
  }(s2, r2, t, { [Jt]: a2, [Wt]: !c2, DPoP: null == o ? void 0 : o.DPoP, headers: new Headers(_i), signal: Bi(u2) }).catch(Zi);
  let p2, f2 = Rn(s2, r2, n, h2, { [Lt]: d2 });
  try {
    p2 = await f2;
  } catch (i3) {
    if (Qi(i3, o)) return qi(e2, t, n, v(v({}, o), {}, { flag: $i }));
    Zi(i3);
  }
  return "application/jwt" === Cn(h2) && await (null == l2 ? void 0 : l2(h2)), p2;
}
function Qi(e2, t) {
  return !(null == t || !t.DPoP || t.flag === $i) && function(e3) {
    if (e3 instanceof gn) {
      const t2 = e3.cause, n = t2[0];
      return 1 === t2.length && "dpop" === n.scheme && "use_dpop_nonce" === n.parameters.error;
    }
    return e3 instanceof mn && "use_dpop_nonce" === e3.error;
  }(e2);
}
Object.freeze(Ni.prototype);
var $i = Symbol();
async function es(e2, t, n, o) {
  Yi(e2);
  const i2 = Si(e2), s2 = i2.as, r2 = i2.c, a2 = i2.auth, c2 = i2.fetch, l2 = i2.tlsOnly, u2 = i2.timeout, d2 = i2.decrypt, h2 = i2.nonRepudiation, p2 = await async function(e3, t2, n2, o2, i3, s3) {
    return an(e3), cn(t2), $t(o2, '"grantType"'), In(e3, t2, n2, o2, new URLSearchParams(i3), s3);
  }(s2, r2, a2, t, new URLSearchParams(n), { [Jt]: c2, [Wt]: !l2, DPoP: null == o ? void 0 : o.DPoP, headers: new Headers(_i), signal: Bi(u2) }).catch(Zi);
  let f2;
  "urn:ietf:params:oauth:grant-type:token-exchange" === t && (f2 = { n_a: () => {
  } });
  const m2 = async function(e3, t2, n2, o2) {
    return Wn(e3, t2, n2, void 0, null == o2 ? void 0 : o2[Lt], null == o2 ? void 0 : o2.recognizedTokenTypes);
  }(s2, r2, p2, { [Lt]: d2, recognizedTokenTypes: f2 });
  let y2;
  try {
    y2 = await m2;
  } catch (i3) {
    if (Qi(i3, o)) return es(e2, t, n, v(v({}, o), {}, { flag: $i }));
    Zi(i3);
  }
  return y2.id_token && await (null == h2 ? void 0 : h2(p2)), Li(y2), y2;
}
var ts = [["verify"], ["sign"]];
function ns(e2) {
  const t = { name: "HMAC", hash: "SHA-".concat(e2) };
  return { kty: ["oct"], secret: true, subtle: t, signing: t, usages: ts };
}
function os(e2, t) {
  const n = { name: t ? "RSA-PSS" : "RSASSA-PKCS1-v1_5", hash: "SHA-".concat(e2) };
  return { kty: ["RSA"], subtle: n, signing: t ? v(v({}, n), {}, { saltLength: t }) : n, usages: ts, minRsaBits: 2048 };
}
function is(e2, t) {
  return { kty: ["EC"], crv: e2, subtle: { name: "ECDSA", namedCurve: e2 }, signing: { name: "ECDSA", hash: "SHA-".concat(t) }, usages: ts };
}
function ss() {
  const e2 = { name: "Ed25519" };
  return { kty: ["OKP"], crv: "Ed25519", subtle: e2, signing: e2, usages: ts };
}
function rs(e2) {
  const t = { name: "ML-DSA-".concat(e2) };
  return { kty: ["AKP"], subtle: t, signing: t, usages: ts };
}
var as = ci({ HS256: ns(256), HS384: ns(384), HS512: ns(512), RS256: os(256), RS384: os(384), RS512: os(512), PS256: os(256, 32), PS384: os(384, 48), PS512: os(512, 64), ES256: is("P-256", 256), ES384: is("P-384", 384), ES512: is("P-521", 512), EdDSA: ss(), Ed25519: ss(), "ML-DSA-44": rs(44), "ML-DSA-65": rs(65), "ML-DSA-87": rs(87) });
function cs(e2) {
  const t = "string" == typeof e2 ? as[e2] : void 0;
  if (!t) throw new Ao("alg ".concat(e2, " is not supported either by JOSE or your javascript runtime"));
  return t;
}
function ls(e2) {
  try {
    return Po(e2);
  } catch (e3) {
    throw new Oo("JWS Compact Serialization payload must use only ASCII characters", { cause: e3 });
  }
}
async function us(e2, t, n, o, i2) {
  var s2;
  const r2 = e2.protected, a2 = e2.header, c2 = e2.payload, l2 = null != i2 ? i2 : function(e3) {
    return void 0 === e3 ? {} : function(e4, t2, n2) {
      let o2;
      try {
        o2 = JSON.parse(ko.decode(Ko(e4)));
      } catch (e5) {
        throw new t2(n2, { cause: e5 });
      }
      if (!Xo(o2)) throw new t2(n2);
      return o2;
    }(e3, Oo, "JWS Protected Header is invalid");
  }(r2);
  if (!Mo(l2, a2)) throw new Oo("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
  const u2 = v(v({}, l2), a2), d2 = Do(l2, Fo(Oo, Go, t[1], l2, u2)), h2 = u2.alg;
  if ("string" != typeof h2 || !h2) throw new Oo('JWS "alg" (Algorithm) Header Parameter missing or invalid');
  if (t[0] && !t[0].has(h2)) throw new Eo('"alg" (Algorithm) Header Parameter value not allowed');
  if (d2) {
    if ("string" != typeof c2) throw new Oo("JWS Payload must be a string");
  } else if ("string" != typeof c2 && !(c2 instanceof Uint8Array)) throw new Oo("JWS Payload must be a string or an Uint8Array instance");
  const p2 = d2 || "string" != typeof c2 ? c2 : o(c2);
  let f2 = false;
  "function" == typeof n && (n = await n(l2, e2), f2 = true);
  const m2 = cs(h2), y2 = So(void 0 !== r2 ? Po(r2) : new Uint8Array(), Po("."), "string" == typeof p2 ? null !== (s2 = t[2]) && void 0 !== s2 ? s2 : t[2] = function(e3, t2, n2) {
    try {
      return Po(e3);
    } catch (e4) {
      throw new n2("The ".concat("payload", " is not a valid base64url string"), { cause: e4 });
    }
  }(p2, 0, Oo) : p2), g2 = Vo(e2.signature, "signature", Oo), w2 = await Bo(m2, n, "verify"), b2 = await ai(w2, m2.subtle, "verify");
  m2.minRsaBits && oi(m2.alg, b2);
  let _2 = false;
  try {
    _2 = await crypto.subtle.verify(m2.signing, b2, g2, y2);
  } catch (e3) {
    throw new Lo(void 0, { cause: e3 });
  }
  if (!_2) throw new Lo();
  const k2 = { payload: "string" == typeof p2 ? Vo(p2, "payload", Oo) : p2 };
  return void 0 !== r2 && (k2.protectedHeader = l2), void 0 !== a2 && (k2.unprotectedHeader = a2), f2 ? [v(v({}, k2), {}, { key: w2 }), d2] : [k2, d2];
}
var ds = (e2) => Math.floor(e2.getTime() / 1e3);
var hs = { s: 1, m: 60, h: 3600, d: 86400, w: 604800, y: 31557600 };
var ps = /^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i;
var fs = "check_failed";
function ms() {
  throw new TypeError("Invalid time period format");
}
function ys(e2) {
  "string" != typeof e2 && ms();
  const t = ps.exec(e2);
  (!t || t[4] && t[1]) && ms();
  const n = parseFloat(t[2]), o = Math.round(n * hs[t[3][0].toLowerCase()]);
  return Number.isFinite(o) || ms(), "-" === t[1] || "ago" === t[4] ? -o : o;
}
function gs(e2, t) {
  if (!Number.isFinite(t)) throw new TypeError("Invalid ".concat(e2, " input"));
  return t;
}
function ws(e2, t) {
  if ("string" != typeof t) throw new TypeError('"'.concat(e2, '" claim must be a string'));
}
function vs(e2, t) {
  return "number" == typeof e2 ? gs(t, e2) : e2 instanceof Date ? gs(t, ds(e2)) : ds(/* @__PURE__ */ new Date()) + ys(e2);
}
var bs = (e2) => {
  const t = e2.toLowerCase();
  return e2.includes("/") ? t : "application/".concat(t);
};
function _s(e2, t) {
  let n = arguments.length > 2 && void 0 !== arguments[2] && arguments[2];
  const o = e2[t];
  if (void 0 !== o || n) {
    if ("number" != typeof o) throw new xo('"'.concat(t, '" claim must be a number'), e2, t, "invalid");
    return o;
  }
}
function ks(e2, t) {
  throw new xo('unexpected "'.concat(t, '" claim value'), e2, t, fs);
}
var Ss;
function Ts(e2) {
  return Ss.get(e2);
}
async function Ps(e2, t, n) {
  const o = await async function(e3, t2, n2) {
    if (e3 instanceof Uint8Array && (e3 = _o.decode(e3)), "string" != typeof e3) throw new Oo("Compact JWS must be a string or Uint8Array");
    const o2 = e3.split("."), i3 = o2[0], s3 = o2[1], r3 = o2[2];
    if (3 !== o2.length) throw new Oo("Invalid Compact JWS");
    return us({ payload: s3, protected: i3, signature: r3 }, t2, n2, ls);
  }(e2, function(e3) {
    return [e3 && Ho("algorithms", e3.algorithms), null == e3 ? void 0 : e3.crit];
  }(n), t), i2 = _(o, 2), s2 = i2[0];
  if (!i2[1]) throw new Wo("JWTs MUST NOT use unencoded payload");
  const r2 = function(e3, t2) {
    let n2, o2 = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {};
    try {
      n2 = JSON.parse(ko.decode(t2));
    } catch (e4) {
      throw new Wo("JWT Claims Set must be a top-level JSON object", { cause: e4 });
    }
    if (!Xo(n2)) throw new Wo("JWT Claims Set must be a top-level JSON object");
    const i3 = o2.typ;
    if (void 0 !== i3 && ("string" != typeof e3.typ || bs(e3.typ) !== bs(i3))) throw new xo('unexpected "typ" JWT header value', n2, "typ", fs);
    const s3 = o2.requiredClaims, r3 = void 0 === s3 ? [] : s3, a2 = o2.issuer, c2 = o2.subject, l2 = o2.audience, u2 = o2.maxTokenAge, d2 = [...r3];
    void 0 !== u2 && d2.push("iat"), void 0 !== l2 && d2.push("aud"), void 0 !== c2 && d2.push("sub"), void 0 !== a2 && d2.push("iss");
    for (const e4 of new Set(d2.reverse())) if (!Object.hasOwn(n2, e4)) throw new xo('missing required "'.concat(e4, '" claim'), n2, e4, "missing");
    var h2, p2;
    void 0 !== a2 && !(Array.isArray(a2) ? a2 : [a2]).includes(n2.iss) && ks(n2, "iss"), void 0 !== c2 && n2.sub !== c2 && ks(n2, "sub"), void 0 !== l2 && (p2 = "string" == typeof l2 ? [l2] : l2, !("string" == typeof (h2 = n2.aud) ? p2.includes(h2) : Array.isArray(h2) && p2.some((e4) => h2.includes(e4)))) && ks(n2, "aud");
    const f2 = o2.clockTolerance;
    let m2 = 0;
    if ("string" == typeof f2) m2 = ys(f2);
    else if (void 0 !== f2) {
      if ("number" != typeof f2) throw new TypeError("Invalid clockTolerance option type");
      m2 = f2;
    }
    gs("clockTolerance option", m2);
    const y2 = o2.currentDate, g2 = gs("currentDate option", ds(void 0 === y2 ? /* @__PURE__ */ new Date() : y2)), w2 = _s(n2, "iat", void 0 !== u2), v2 = _s(n2, "nbf");
    if (void 0 !== v2 && v2 > g2 + m2) throw new xo('"nbf" claim timestamp check failed', n2, "nbf", fs);
    const b2 = _s(n2, "exp");
    if (void 0 !== b2 && b2 <= g2 - m2) throw new Io('"exp" claim timestamp check failed', n2, "exp", fs);
    if (void 0 !== u2) {
      const e4 = g2 - w2;
      if (e4 - m2 > gs("maxTokenAge option", "number" == typeof u2 ? u2 : ys(u2))) throw new Io('"iat" claim timestamp check failed (too far in the past)', n2, "iat", fs);
      if (e4 < -m2) throw new xo('"iat" claim timestamp check failed (it should be in the past)', n2, "iat", fs);
    }
    return n2;
  }(s2.protectedHeader, s2.payload, n);
  return v(v({}, s2), {}, { payload: r2 });
}
var Cs = class {
  constructor() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
    if (!Xo(e2)) throw new TypeError("JWT Claims Set MUST be an object");
    (Ss || (Ss = /* @__PURE__ */ new WeakMap())).set(this, structuredClone(e2));
  }
  setIssuer(e2) {
    return ws("iss", e2), Ts(this).iss = e2, this;
  }
  setSubject(e2) {
    return ws("sub", e2), Ts(this).sub = e2, this;
  }
  setAudience(e2) {
    return function(e3) {
      if ("string" != typeof e3 && (!Array.isArray(e3) || Array.from(e3).some((e4) => "string" != typeof e4))) throw new TypeError('"aud" claim must be a string or an array of strings');
    }(e2), Ts(this).aud = e2, this;
  }
  setJti(e2) {
    return ws("jti", e2), Ts(this).jti = e2, this;
  }
  setNotBefore(e2) {
    return Ts(this).nbf = vs(e2, "setNotBefore"), this;
  }
  setExpirationTime(e2) {
    return Ts(this).exp = vs(e2, "setExpirationTime"), this;
  }
  setIssuedAt(e2) {
    return Ts(this).iat = void 0 === e2 ? ds(/* @__PURE__ */ new Date()) : "string" == typeof e2 ? gs("setIssuedAt", ds(/* @__PURE__ */ new Date()) + ys(e2)) : vs(e2, "setIssuedAt"), this;
  }
};
var Rs = /* @__PURE__ */ new WeakMap();
var xs = class extends Cs {
  constructor() {
    super(...arguments), f(this, Rs, void 0);
  }
  setProtectedHeader(e2) {
    return function(e3, t) {
      if (void 0 !== e3) throw new TypeError("".concat("setProtectedHeader", " can only be called once"));
    }(p(Rs, this)), m(Rs, this, e2), this;
  }
  async sign(e2, t) {
    return async function(e3, t2, n, o, i2) {
      const s2 = _(await async function(e4, t3, n2) {
        let o2 = _(e4, 4), i3 = o2[0], s3 = o2[1], r2 = o2[2], a2 = o2[3], c2 = "";
        if (void 0 !== s3) {
          const e5 = Yo(Oo, s3);
          s3 = e5[0], c2 = zo(e5[1]);
        }
        if (void 0 !== r2 && (r2 = Yo(Oo, r2)[0]), !s3 && !r2) throw new Oo("either setProtectedHeader or setUnprotectedHeader must be called before #sign()");
        if (!Mo(s3, r2)) throw new Oo("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
        const l2 = v(v({}, s3), r2);
        !function(e5, t4) {
          const n3 = (null != t4 ? t4 : {}).crit;
          if (Array.isArray(n3) && new Set(n3).size !== n3.length) throw new e5('"crit" (Critical) Header Parameter MUST NOT contain duplicate values');
        }(Oo, s3);
        const u2 = Do(s3, Fo(Oo, Go, a2, s3, l2));
        u2 || null == n2 || n2();
        const d2 = l2.alg;
        if ("string" != typeof d2 || !d2) throw new Oo('JWS "alg" (Algorithm) Header Parameter missing or invalid');
        const h2 = cs(d2);
        let p2, f2 = "", m2 = i3;
        if (u2) {
          var y2, g2;
          const t4 = e4[4];
          t4 ? (f2 = null !== (y2 = t4[0]) && void 0 !== y2 ? y2 : t4[0] = zo(i3), m2 = null !== (g2 = t4[1]) && void 0 !== g2 ? g2 : t4[1] = Po(f2)) : (f2 = zo(i3), p2 = bo.encode("".concat(c2, ".").concat(f2)));
        }
        null != p2 || (p2 = So(Po(c2), Po("."), m2));
        const w2 = await ai(await Bo(h2, t3, "sign"), h2.subtle, "sign");
        h2.minRsaBits && oi(h2.alg, w2);
        const b2 = { signature: zo(new Uint8Array(await crypto.subtle.sign(h2.signing, w2, p2))), payload: f2 };
        return s3 && (b2.protected = c2), r2 && (b2.header = r2), [b2, u2];
      }([e3, t2, void 0, n], o, () => {
        throw new Wo("JWTs MUST NOT use unencoded payload");
      }), 1)[0];
      return "".concat(s2.protected, ".").concat(s2.payload, ".").concat(s2.signature);
    }(function(e3) {
      const t2 = Ts(e3);
      for (const e4 of ["iat", "nbf", "exp"]) {
        const n = t2[e4];
        if ("number" == typeof n && !Number.isFinite(n)) throw new TypeError('"'.concat(e4, '" claim must be a finite number'));
      }
      return bo.encode(JSON.stringify(t2));
    }(this), p(Rs, this), null == t ? void 0 : t.crit, e2);
  }
};
var Is = '"alg" (Algorithm)';
function Es() {
  throw new Ao("Invalid or unsupported ".concat(arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : 'JWK "alg" (Algorithm) Parameter', " value"));
}
var As = (e2, t) => {
  if (e2.byteLength !== t.length) return false;
  for (let n = 0; n < e2.byteLength; n++) if (e2[n] !== t[n]) return false;
  return true;
};
var Os = (e2) => {
  const t = e2.data[e2.pos++];
  if (void 0 === t) throw new Error("Unexpected end of ASN.1 input");
  return t;
};
var Ws = (e2) => {
  const t = Os(e2);
  if (128 & t) {
    const n = 127 & t;
    let o = 0;
    for (let t2 = 0; t2 < n; t2++) o = o << 8 | Os(e2);
    return o;
  }
  return t;
};
var Zs = (e2, t, n) => {
  if (Os(e2) !== t) throw new Error(n);
};
var js = (e2, t) => {
  if (t < 0 || e2.pos + t > e2.data.length) throw new Error("Unexpected end of ASN.1 input");
  const n = e2.data.subarray(e2.pos, e2.pos + t);
  return e2.pos += t, n;
};
var Js = (e2) => {
  const t = ((e3) => {
    Zs(e3, 6, "Expected algorithm OID");
    const t2 = Ws(e3);
    return js(e3, t2);
  })(e2);
  if (As(t, [43, 101, 110])) return "X25519";
  if (!As(t, [42, 134, 72, 206, 61, 2, 1])) throw new Error("Unsupported key algorithm");
  Zs(e2, 6, "Expected curve OID");
  const n = Ws(e2), o = js(e2, n);
  if (As(o, [42, 134, 72, 206, 61, 3, 1, 7])) return "P-256";
  if (As(o, [43, 129, 4, 0, 34])) return "P-384";
  if (As(o, [43, 129, 4, 0, 35])) return "P-521";
  throw new Error("Unsupported named curve");
};
var Ns = (e2, t, n) => {
  const o = ((e3, t2) => Co(e3.replace(/(?:-----(?:BEGIN|END) PRIVATE KEY-----|\s)/g, "")))(e2);
  return (async (e3, t2, n2, o2) => {
    const i2 = function(e4) {
      if (void 0 !== e4 && "boolean" != typeof e4) throw new TypeError('"extractable" option must be a boolean');
      return e4;
    }(null == o2 ? void 0 : o2.extractable), s2 = function(e4, t3) {
      var n3, o3;
      return null !== (n3 = "string" == typeof e4 ? null !== (o3 = as[e4]) && void 0 !== o3 ? o3 : yi[e4] : void 0) && void 0 !== n3 ? n3 : Es('"alg" (Algorithm)');
    }(n2);
    s2.secret && Es(Is);
    const r2 = "spki" === e3;
    let a2;
    if (s2.resolve) try {
      const n3 = { data: t2, pos: 0 };
      (function(e4, t3) {
        if (Zs(e4, 48, "Invalid ".concat("spki" === t3 ? "SPKI" : "PKCS#8", " structure")), Ws(e4), "pkcs8" === t3) {
          Zs(e4, 2, "Expected version field");
          const t4 = Ws(e4);
          e4.pos += t4;
        }
        Zs(e4, 48, "Expected algorithm identifier"), Ws(e4);
      })(n3, e3), a2 = s2.resolve({ crv: Js(n3) });
    } catch (e4) {
      throw new Ao("Invalid or unsupported key format", { cause: e4 });
    }
    else a2 = s2.subtle;
    return crypto.subtle.importKey(e3, t2, a2, null != i2 ? i2 : r2, s2.usages[r2 ? 0 : 1]);
  })("pkcs8", o, t, n);
};
async function Ls(e2, t, n) {
  const o = e2.get(t) || e2.set(t, {}).get(t), i2 = n.alg;
  if (void 0 === o[i2]) {
    const e3 = ri(n, t, true).then((e4) => {
      if ("public" !== e4.type) throw new Zo("JSON Web Key Set members must be public keys");
      return o[i2] = e4, e4;
    }).catch((t2) => {
      throw o[i2] === e3 && delete o[i2], t2;
    });
    o[i2] = e3;
  }
  return o[i2];
}
function Ks(e2) {
  let t;
  try {
    t = structuredClone(e2);
  } catch (e3) {
    throw new Zo("JSON Web Key Set malformed", { cause: e3 });
  }
  if (!Uo(t)) throw new Zo("JSON Web Key Set malformed");
  const n = t.keys.map((e3) => {
    const t2 = si(e3);
    return Array.isArray(t2.key_ops) && (t2.key_ops = [...t2.key_ops]), t2;
  }), o = /* @__PURE__ */ new WeakMap();
  return Object.defineProperty(async (e3, i2) => {
    const s2 = v(v({}, e3), null == i2 ? void 0 : i2.header), r2 = s2.alg, a2 = s2.kid, c2 = "string" == typeof r2 ? as[r2] : void 0;
    if (!c2 || c2.secret) throw new Ao('Unsupported "alg" value for a JSON Web Key Set');
    const l2 = t.keys.filter((e4, t2) => function(e5, t3, n2, o2) {
      const i3 = e5.kty, s3 = e5.key_ops, r3 = e5.ext, a3 = e5.kid, c3 = e5.alg, l3 = e5.use, u3 = e5.crv;
      return (void 0 === r3 || "boolean" == typeof r3) && (void 0 === s3 || Array.isArray(s3) && s3.every((e6, t4) => "string" == typeof e6 && s3.indexOf(e6) === t4) && s3.includes("verify")) && t3.kty.includes(i3) && (void 0 === o2 || "string" == typeof o2 && o2 === a3) && (void 0 === c3 ? "AKP" !== i3 : n2 === c3) && (void 0 === l3 || "sig" === l3) && (!t3.crv || u3 === t3.crv);
    }(n[t2], c2, r2, a2)), u2 = l2[0], h2 = l2.length;
    if (!h2) throw new jo();
    if (1 !== h2) {
      const e4 = new Jo();
      throw e4[Symbol.asyncIterator] = k(function* () {
        for (const e5 of l2) try {
          yield yield d(Ls(o, e5, c2));
        } catch (e6) {
        }
      }), e4;
    }
    return Ls(o, u2, c2);
  }, "jwks", { value: () => structuredClone(t) });
}
var zs;
var Xs;
var Us;
(typeof navigator > "u" || null === (zs = navigator.userAgent) || void 0 === zs || null === (Xs = zs.startsWith) || void 0 === Xs || !Xs.call(zs, "Mozilla/5.0 ")) && (Us = "jose/v6.2.13");
var Ms = Symbol();
var Vs = Symbol();
function Gs(e2, t) {
  return Number.isFinite(e2) && Date.now() < e2 + t;
}
function Hs(e2, t, n) {
  if (Number.isNaN(e2)) throw new TypeError('"'.concat(n, '" option must not be NaN'));
  return "number" == typeof e2 ? e2 : t;
}
async function Fs(e2, t, n) {
  if ("string" != typeof e2 || 0 !== e2.indexOf("-----BEGIN PRIVATE KEY-----")) throw new TypeError('"pkcs8" must be PKCS#8 formatted string');
  return Ns(e2, t, n);
}
var Ds = ["mfaToken"];
var Ys = ["mfaToken"];
var Bs;
var qs;
var Qs;
var $s;
var er;
var tr;
var nr;
var or;
var ir;
var sr;
var rr;
var ar;
var cr;
var lr;
var ur;
var dr;
var hr;
var pr;
var fr;
var mr;
var yr;
var gr;
var wr;
var vr;
var br;
var _r;
var kr;
var Sr;
var Tr;
var Pr;
var Cr;
var Rr;
var xr;
var Ir;
var Er;
var Ar;
var Or;
var Wr;
var Zr;
var jr;
var Jr;
var Nr;
var Lr;
var Kr;
var zr;
var Xr;
var Ur;
var Mr;
var Vr;
var Gr;
var Hr;
var Fr;
function Dr(e2) {
  if ("object" != typeof e2 || null === e2) return {};
  const t = e2;
  return { statusCode: "number" == typeof t.statusCode ? t.statusCode : void 0, headers: t.headers instanceof Headers ? t.headers : void 0, body: "string" == typeof t.body ? t.body : void 0 };
}
function Yr(e2) {
  var t, n;
  if ("object" != typeof e2 || null === e2) return { error: "unknown_error", error_description: String(e2) };
  const o = e2;
  let i2;
  if (o.response instanceof Response) try {
    i2 = new Headers(o.response.headers), i2.delete("set-cookie");
  } catch (e3) {
    i2 = void 0;
  }
  const s2 = { error: null !== (t = o.error) && void 0 !== t ? t : "", error_description: null !== (n = o.error_description) && void 0 !== n ? n : "", message: o.message, statusCode: "number" == typeof o.status ? o.status : void 0, headers: i2 };
  if ("mfa_required" === o.error && o.cause) {
    s2.mfa_token = "string" == typeof o.cause.mfa_token ? o.cause.mfa_token : void 0;
    const e3 = o.cause.mfa_requirements;
    "object" == typeof e3 && null !== e3 && (s2.mfa_requirements = e3);
  }
  return s2;
}
var Br = class extends Error {
  constructor(e2, t) {
    super(t), g(this, "code", void 0), this.name = "NotSupportedError", this.code = e2;
  }
};
var qr = class extends Error {
  constructor(e2, t, n) {
    super(t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "statusCode", void 0), g(this, "headers", void 0), g(this, "body", void 0), this.code = e2, this.cause = n && { error: n.error, error_description: n.error_description, message: n.message, mfa_token: n.mfa_token, mfa_requirements: n.mfa_requirements };
    const o = Dr(n);
    this.statusCode = o.statusCode, this.headers = o.headers, this.body = o.body;
  }
};
var Qr = class extends qr {
  constructor(e2, t) {
    super("token_by_code_error", e2, t), this.name = "TokenByCodeError";
  }
};
var $r = class extends qr {
  constructor(e2, t) {
    super("token_by_client_credentials_error", e2, t), this.name = "TokenByClientCredentialsError";
  }
};
var ea = class extends qr {
  constructor(e2, t) {
    super("token_by_refresh_token_error", e2, t), this.name = "TokenByRefreshTokenError";
  }
};
var ta = class extends qr {
  constructor(e2, t) {
    super("token_by_password_error", e2, t), this.name = "TokenByPasswordError";
  }
};
var na = class extends qr {
  constructor(e2, t) {
    super("token_for_connection_error", e2, t), this.name = "TokenForConnectionErrorCode";
  }
};
var oa = class extends qr {
  constructor(e2, t) {
    super("token_exchange_error", e2, t), this.name = "TokenExchangeError";
  }
};
var ia = class extends qr {
  constructor(e2, t) {
    super("token_revocation_error", e2, t), this.name = "TokenRevocationError";
  }
};
var sa = class extends qr {
  constructor(e2, t) {
    super("user_info_error", e2, t), this.name = "UserInfoError";
  }
};
var ra = class extends Error {
  constructor(e2) {
    super(e2), g(this, "code", "verify_logout_token_error"), this.name = "VerifyLogoutTokenError";
  }
};
var aa = class extends qr {
  constructor(e2) {
    super("backchannel_authentication_error", "There was an error when trying to use Client-Initiated Backchannel Authentication.", e2), g(this, "code", "backchannel_authentication_error"), this.name = "BackchannelAuthenticationError";
  }
};
var ca = class extends qr {
  constructor(e2) {
    super("build_authorization_url_error", "There was an error when trying to build the authorization URL.", e2), this.name = "BuildAuthorizationUrlError";
  }
};
var la = class extends qr {
  constructor(e2) {
    super("build_link_user_url_error", "There was an error when trying to build the Link User URL.", e2), this.name = "BuildLinkUserUrlError";
  }
};
var ua = class extends qr {
  constructor(e2) {
    super("build_unlink_user_url_error", "There was an error when trying to build the Unlink User URL.", e2), this.name = "BuildUnlinkUserUrlError";
  }
};
var da = class extends Error {
  constructor() {
    super("The client secret or client assertion signing key must be provided."), g(this, "code", "missing_client_auth_error"), this.name = "MissingClientAuthError";
  }
};
var ha = class extends Error {
  constructor(e2) {
    super(e2), g(this, "code", "organization_validation_error"), this.name = "OrganizationValidationError";
  }
};
var pa = class extends Error {
  constructor(e2) {
    super(e2 || "fullResponse: true requested but no HTTP Response was captured. This is a bug in CapturingFetch."), g(this, "code", "missing_captured_response_error"), this.name = "MissingCapturedResponseError";
  }
};
var fa = class extends Error {
  constructor(e2) {
    super(e2 || "The scope option must be a non-empty string of space-separated scopes. Omit it to request the default grant."), g(this, "code", "invalid_scope_error"), this.name = "InvalidScopeError";
  }
};
function ma(e2) {
  try {
    const t = new Headers(e2);
    return t.delete("set-cookie"), t;
  } catch (e3) {
    return new Headers();
  }
}
function ya(e2, t, n) {
  var o;
  const i2 = "object" == typeof t && null !== t ? t : void 0, s2 = null !== (o = null == i2 ? void 0 : i2.response) && void 0 !== o ? o : n, r2 = "number" == typeof (null == i2 ? void 0 : i2.status) ? i2.status : null == s2 ? void 0 : s2.status;
  "number" == typeof r2 && (e2.statusCode = r2), null != s2 && s2.headers && (e2.headers = ma(s2.headers));
}
function ga(e2) {
  return Object.entries(e2).filter((e3) => void 0 !== _(e3, 2)[1]).reduce((e3, t) => v(v({}, e3), {}, { [t[0]]: t[1] }), {});
}
function wa(e2) {
  if (!e2.trim()) throw new ha("organization must not be blank");
}
function va(e2, t) {
  if (!e2) return;
  const n = t.trim();
  if (n.startsWith("org_")) {
    const t2 = e2.org_id;
    if ("string" != typeof t2) throw new ha("Organization Id (org_id) claim must be a string present in the ID token");
    if (t2 !== n) throw new ha('Organization Id (org_id) claim value mismatch in the ID token; expected "'.concat(n, '", found "').concat(t2, '"'));
  } else {
    const t2 = e2.org_name;
    if ("string" != typeof t2) throw new ha("Organization Name (org_name) claim must be a string present in the ID token");
    if (t2.toLowerCase() !== n.toLowerCase()) throw new ha('Organization Name (org_name) claim value mismatch in the ID token; expected "'.concat(n, '", found "').concat(t2, '"'));
  }
}
var ba = class extends Error {
  constructor(e2, t, n) {
    super(t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "statusCode", void 0), g(this, "headers", void 0), g(this, "body", void 0), this.code = e2, this.cause = n && { error: n.error, error_description: n.error_description, message: n.message };
    const o = Dr(n);
    this.statusCode = o.statusCode, this.headers = o.headers, this.body = o.body;
  }
};
var _a = class extends ba {
  constructor(e2, t) {
    super("mfa_list_authenticators_error", e2, t), this.name = "MfaListAuthenticatorsError";
  }
};
var ka = class extends ba {
  constructor(e2, t) {
    super("mfa_enrollment_error", e2, t), this.name = "MfaEnrollmentError";
  }
};
var Sa = class extends ba {
  constructor(e2, t) {
    super("mfa_delete_authenticator_error", e2, t), this.name = "MfaDeleteAuthenticatorError";
  }
};
var Ta = class extends ba {
  constructor(e2, t) {
    super("mfa_challenge_error", e2, t), this.name = "MfaChallengeError";
  }
};
var Pa = class extends ba {
  constructor(e2, t) {
    super("mfa_verify_error", e2, t), this.name = "MfaVerifyError";
  }
};
function Ca(e2) {
  return { id: e2.id, authenticatorType: e2.authenticator_type, active: e2.active, name: e2.name, oobChannels: e2.oob_channels, type: e2.type };
}
var Ra = class e {
  constructor(e2, t, n, o, i2, s2, r2) {
    g(this, "accessToken", void 0), g(this, "idToken", void 0), g(this, "refreshToken", void 0), g(this, "expiresAt", void 0), g(this, "scope", void 0), g(this, "claims", void 0), g(this, "authorizationDetails", void 0), g(this, "tokenType", void 0), g(this, "issuedTokenType", void 0), g(this, "recoveryCode", void 0), g(this, "act", void 0), this.accessToken = e2, this.idToken = n, this.refreshToken = o, this.expiresAt = t, this.scope = i2, this.claims = s2, this.authorizationDetails = r2;
  }
  static fromTokenEndpointResponse(t) {
    const n = t.id_token ? t.claims() : void 0, o = new e(t.access_token, Math.floor(Date.now() / 1e3) + Number(t.expires_in), t.id_token, t.refresh_token, t.scope, n, t.authorization_details);
    return o.tokenType = t.token_type, o.issuedTokenType = t.issued_token_type, o;
  }
};
function xa(e2, t) {
  if (false === t.enabled) return e2;
  const n = { name: t.name, version: t.version }, o = btoa(JSON.stringify(n));
  return async (t2, n2) => {
    const i2 = t2 instanceof Request ? new Headers(t2.headers) : new Headers();
    return null != n2 && n2.headers && new Headers(n2.headers).forEach((e3, t3) => {
      i2.set(t3, e3);
    }), i2.set("Auth0-Client", o), e2(t2, v(v({}, n2), {}, { headers: i2 }));
  };
}
function Ia(e2) {
  var t, n;
  return false === (null == e2 ? void 0 : e2.enabled) ? e2 : { enabled: true, name: null !== (t = null == e2 ? void 0 : e2.name) && void 0 !== t ? t : "@auth0/auth0-auth-js", version: null !== (n = null == e2 ? void 0 : e2.version) && void 0 !== n ? n : "1.18.0" };
}
function Ea(e2) {
  let t;
  const n = async (n2, o) => {
    const i2 = await e2(n2, o);
    return t = i2.clone(), i2;
  };
  return n.getCapturedResponse = () => t, n;
}
function Aa(e2, t, n) {
  if (!t) return e2;
  const o = t.signal, i2 = t.headers, s2 = t.customFetch, r2 = s2 ? xa(s2, n) : e2;
  return o || i2 ? async (e3, t2) => {
    const n2 = i2 ? new Headers(e3 instanceof Request ? e3.headers : void 0) : void 0;
    if (n2 && null != t2 && t2.headers && new Headers(t2.headers).forEach((e4, t3) => n2.set(t3, e4)), i2) for (const e4 of Object.entries(i2)) {
      var s3 = _(e4, 2);
      const t3 = s3[0], o2 = s3[1], i3 = t3.toLowerCase();
      "authorization" !== i3 && "auth0-client" !== i3 && n2.set(t3, o2);
    }
    const a2 = function(e4, t3) {
      if (!e4) return { signal: null != t3 ? t3 : void 0 };
      if (!t3) return { signal: e4 };
      if ("undefined" != typeof AbortSignal && "function" == typeof AbortSignal.any) return { signal: AbortSignal.any([e4, t3]) };
      const n3 = new AbortController(), o2 = [e4, t3], i3 = o2.find((e5) => e5.aborted);
      if (i3) return n3.abort(i3.reason), { signal: n3.signal };
      const s4 = [], r3 = () => {
        o2.forEach((e5, t4) => {
          const n4 = s4[t4];
          n4 && e5.removeEventListener("abort", n4);
        });
      };
      return o2.forEach((e5, t4) => {
        const o3 = () => {
          r3(), n3.abort(e5.reason);
        };
        s4[t4] = o3, e5.addEventListener("abort", o3, { once: true });
      }), { signal: n3.signal, cleanup: r3 };
    }(o, null == t2 ? void 0 : t2.signal);
    try {
      return await r2(e3, v(v(v({}, t2), n2 && { headers: n2 }), {}, { signal: a2.signal }));
    } finally {
      var c2;
      null === (c2 = a2.cleanup) || void 0 === c2 || c2.call(a2);
    }
  } : r2;
}
var Oa = { otp: "http://auth0.com/oauth/grant-type/mfa-otp", oob: "http://auth0.com/oauth/grant-type/mfa-oob", "recovery-code": "http://auth0.com/oauth/grant-type/mfa-recovery-code" };
var Wa = (Bs = /* @__PURE__ */ new WeakMap(), qs = /* @__PURE__ */ new WeakMap(), Qs = /* @__PURE__ */ new WeakMap(), $s = /* @__PURE__ */ new WeakMap(), er = /* @__PURE__ */ new WeakMap(), tr = /* @__PURE__ */ new WeakMap(), nr = /* @__PURE__ */ new WeakMap(), or = /* @__PURE__ */ new WeakSet(), class {
  constructor(e2) {
    var t, n;
    y(this, or), f(this, Bs, void 0), f(this, qs, void 0), f(this, Qs, void 0), f(this, $s, void 0), f(this, er, void 0), f(this, tr, void 0), f(this, nr, void 0), m(Bs, this, "https://".concat(e2.domain)), m(qs, this, e2.clientId), m(Qs, this, e2.clientSecret), m($s, this, null !== (t = e2.customFetch) && void 0 !== t ? t : function() {
      return fetch(...arguments);
    }), m(er, this, null !== (n = e2.telemetryConfig) && void 0 !== n ? n : Ia()), m(tr, this, e2.getConfiguration), m(nr, this, e2.createCaptureConfiguration);
  }
  async listAuthenticators(e2, t) {
    const n = "".concat(p(Bs, this), "/mfa/authenticators"), o = e2.mfaToken, i2 = await u(or, this, Za).call(this, t)(n, { method: "GET", headers: { Authorization: "Bearer ".concat(o), "Content-Type": "application/json" } });
    if (!i2.ok) {
      const e3 = await i2.clone().text(), t2 = i2.status, n2 = ma(i2.headers);
      let s2;
      try {
        s2 = JSON.parse(e3);
      } catch (o2) {
        throw new _a("Failed to list authenticators", { error: "unknown_error", error_description: "Failed to list authenticators", statusCode: t2, headers: n2, body: e3 });
      }
      throw new _a(s2.error_description || "Failed to list authenticators", v(v({}, s2), {}, { statusCode: t2, headers: n2, body: e3 }));
    }
    return (await i2.json()).map(Ca);
  }
  async enrollAuthenticator(e2, t) {
    const n = "".concat(p(Bs, this), "/mfa/associate"), o = e2.mfaToken, i2 = b(e2, Ds), s2 = { authenticator_types: i2.authenticatorTypes };
    "oobChannels" in i2 && (s2.oob_channels = i2.oobChannels), "phoneNumber" in i2 && i2.phoneNumber && (s2.phone_number = i2.phoneNumber), "email" in i2 && i2.email && (s2.email = i2.email);
    const r2 = await u(or, this, Za).call(this, t)(n, { method: "POST", headers: { Authorization: "Bearer ".concat(o), "Content-Type": "application/json" }, body: JSON.stringify(s2) });
    if (!r2.ok) {
      const e3 = await r2.clone().text(), t2 = r2.status, n2 = ma(r2.headers);
      let i3;
      try {
        i3 = JSON.parse(e3);
      } catch (o2) {
        throw new ka("Failed to enroll authenticator", { error: "unknown_error", error_description: "Failed to enroll authenticator", statusCode: t2, headers: n2, body: e3 });
      }
      throw new ka(i3.error_description || "Failed to enroll authenticator", v(v({}, i3), {}, { statusCode: t2, headers: n2, body: e3 }));
    }
    return function(e3) {
      if ("otp" === e3.authenticator_type) return { authenticatorType: "otp", secret: e3.secret, barcodeUri: e3.barcode_uri, recoveryCodes: e3.recovery_codes, id: e3.id };
      if ("oob" === e3.authenticator_type) return { authenticatorType: "oob", oobChannel: e3.oob_channel, oobCode: e3.oob_code, bindingMethod: e3.binding_method, id: e3.id, barcodeUri: e3.barcode_uri, recoveryCodes: e3.recovery_codes };
      throw new Error("Unexpected authenticator type: ".concat(e3.authenticator_type));
    }(await r2.json());
  }
  async deleteAuthenticator(e2, t) {
    const n = e2.authenticatorId, o = e2.mfaToken, i2 = "".concat(p(Bs, this), "/mfa/authenticators/").concat(encodeURIComponent(n)), s2 = await u(or, this, Za).call(this, t)(i2, { method: "DELETE", headers: { Authorization: "Bearer ".concat(o), "Content-Type": "application/json" } });
    if (!s2.ok) {
      const e3 = await s2.clone().text(), t2 = s2.status, n2 = ma(s2.headers);
      let i3;
      try {
        i3 = JSON.parse(e3);
      } catch (o2) {
        throw new Sa("Failed to delete authenticator", { error: "unknown_error", error_description: "Failed to delete authenticator", statusCode: t2, headers: n2, body: e3 });
      }
      throw new Sa(i3.error_description || "Failed to delete authenticator", v(v({}, i3), {}, { statusCode: t2, headers: n2, body: e3 }));
    }
  }
  async challengeAuthenticator(e2, t) {
    const n = "".concat(p(Bs, this), "/mfa/challenge"), o = e2.mfaToken, i2 = b(e2, Ys), s2 = { mfa_token: o, client_id: p(qs, this), challenge_type: i2.challengeType };
    p(Qs, this) && (s2.client_secret = p(Qs, this)), i2.authenticatorId && (s2.authenticator_id = i2.authenticatorId);
    const r2 = await u(or, this, Za).call(this, t)(n, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s2) });
    if (!r2.ok) {
      const e3 = await r2.clone().text(), t2 = r2.status, n2 = ma(r2.headers);
      let i3;
      try {
        i3 = JSON.parse(e3);
      } catch (o2) {
        throw new Ta("Failed to challenge authenticator", { error: "unknown_error", error_description: "Failed to challenge authenticator", statusCode: t2, headers: n2, body: e3 });
      }
      throw new Ta(i3.error_description || "Failed to challenge authenticator", v(v({}, i3), {}, { statusCode: t2, headers: n2, body: e3 }));
    }
    return function(e3) {
      const t2 = { challengeType: e3.challenge_type };
      return void 0 !== e3.oob_code && (t2.oobCode = e3.oob_code), void 0 !== e3.binding_method && (t2.bindingMethod = e3.binding_method), t2;
    }(await r2.json());
  }
  async verify(e2, t) {
    if (!p(tr, this)) throw new Error("MFA verify requires a configuration provider (getConfiguration was not set)");
    const n = { mfa_token: e2.mfaToken };
    if (e2.audience && (n.audience = e2.audience), "otp" === e2.factorType ? n.otp = e2.otp : "oob" === e2.factorType ? (n.oob_code = e2.oobCode, e2.bindingCode && (n.binding_code = e2.bindingCode)) : "recovery-code" === e2.factorType && (n.recovery_code = e2.recoveryCode), e2.fullResponse) {
      var o;
      if (!p(nr, this)) throw new Error("MFA verify fullResponse requires a capture-config factory (createCaptureConfiguration was not set)");
      const a3 = Ea(null !== (o = (await p(tr, this).call(this, t))[xi]) && void 0 !== o ? o : fetch), c3 = await p(nr, this).call(this, a3);
      try {
        const t2 = await es(c3, Oa[e2.factorType], n), o2 = Ra.fromTokenEndpointResponse(t2);
        t2.recovery_code && (o2.recoveryCode = t2.recovery_code);
        const i3 = a3.getCapturedResponse();
        if (!i3) throw new pa();
        return { data: o2, response: i3 };
      } catch (e3) {
        var i2, s2, r2;
        if (e3 instanceof pa) throw e3;
        if (e3 instanceof Pa) throw e3;
        const t2 = e3, n2 = new Pa(t2.error_description || t2.message || "Failed to verify MFA challenge", { error: null !== (i2 = t2.error) && void 0 !== i2 ? i2 : "mfa_verify_error", error_description: null !== (s2 = null !== (r2 = t2.error_description) && void 0 !== r2 ? r2 : t2.message) && void 0 !== s2 ? s2 : "Failed to verify MFA challenge" });
        throw ya(n2, e3, a3.getCapturedResponse()), n2;
      }
    }
    const a2 = await p(tr, this).call(this, t);
    try {
      const t2 = await es(a2, Oa[e2.factorType], n), o2 = Ra.fromTokenEndpointResponse(t2);
      return t2.recovery_code && (o2.recoveryCode = t2.recovery_code), o2;
    } catch (e3) {
      var c2, l2, u2;
      if (e3 instanceof Pa) throw e3;
      const t2 = e3, n2 = new Pa(t2.error_description || t2.message || "Failed to verify MFA challenge", { error: null !== (c2 = t2.error) && void 0 !== c2 ? c2 : "mfa_verify_error", error_description: null !== (l2 = null !== (u2 = t2.error_description) && void 0 !== u2 ? u2 : t2.message) && void 0 !== l2 ? l2 : "Failed to verify MFA challenge" });
      throw ya(n2, e3), n2;
    }
  }
});
function Za(e2) {
  return Aa(p($s, this), e2, p(er, this));
}
var ja = class extends Error {
  constructor(e2, t, n) {
    super(t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "statusCode", void 0), g(this, "headers", void 0), g(this, "body", void 0), this.code = e2, this.cause = n && { error: n.error, error_description: n.error_description, message: n.message };
    const o = Dr(n);
    this.statusCode = o.statusCode, this.headers = o.headers, this.body = o.body;
  }
};
var Ja = class extends ja {
  constructor(e2, t) {
    super("passkey_register_error", e2, t), this.name = "PasskeyRegisterError";
  }
};
var Na = class extends ja {
  constructor(e2, t) {
    super("passkey_challenge_error", e2, t), this.name = "PasskeyChallengeError";
  }
};
var La = class extends ja {
  constructor(e2, t) {
    super("passkey_get_token_error", e2, t), g(this, "isRetryable", void 0), g(this, "verificationRequired", void 0), g(this, "authSession", void 0), this.name = "PasskeyGetTokenError", this.cause = t && { error: t.error, error_description: t.error_description, message: t.message, mfa_token: t.mfa_token, mfa_requirements: t.mfa_requirements, verification_required: t.verification_required, auth_session: t.auth_session }, this.isRetryable = "invalid_grant" === (null == t ? void 0 : t.error) && null != (null == t ? void 0 : t.auth_session), this.verificationRequired = null == t ? void 0 : t.verification_required, this.authSession = null == t ? void 0 : t.auth_session;
  }
};
function Ka(e2) {
  return e2.useMtls ? {} : e2.clientSecret ? { client_secret: e2.clientSecret } : {};
}
var za = "urn:okta:params:oauth:grant-type:webauthn";
var Xa = (ir = /* @__PURE__ */ new WeakMap(), sr = /* @__PURE__ */ new WeakMap(), rr = /* @__PURE__ */ new WeakMap(), ar = /* @__PURE__ */ new WeakMap(), cr = /* @__PURE__ */ new WeakMap(), lr = /* @__PURE__ */ new WeakMap(), ur = /* @__PURE__ */ new WeakSet(), class {
  constructor(e2) {
    var t, n;
    y(this, ur), f(this, ir, void 0), f(this, sr, void 0), f(this, rr, void 0), f(this, ar, void 0), f(this, cr, void 0), f(this, lr, void 0), m(ir, this, "https://".concat(e2.domain)), m(sr, this, e2.clientId), m(rr, this, { clientSecret: e2.clientSecret, useMtls: e2.useMtls }), m(ar, this, null !== (t = e2.customFetch) && void 0 !== t ? t : function() {
      return fetch(...arguments);
    }), m(cr, this, null !== (n = e2.telemetryConfig) && void 0 !== n ? n : Ia()), m(lr, this, e2.grantRequest);
  }
  async register(e2, t) {
    const n = "".concat(p(ir, this), "/passkey/register"), o = v(v(v(v(v(v(v(v({}, e2.email && { email: e2.email }), e2.name && { name: e2.name }), e2.phoneNumber && { phone_number: e2.phoneNumber }), e2.username && { username: e2.username }), e2.givenName && { given_name: e2.givenName }), e2.familyName && { family_name: e2.familyName }), e2.nickname && { nickname: e2.nickname }), e2.picture && { picture: e2.picture }), i2 = v(v({ client_id: p(sr, this) }, Ka(p(rr, this))), {}, { user_profile: o });
    e2.realm && (i2.realm = e2.realm), e2.organization && (i2.organization = e2.organization), e2.userMetadata && (i2.user_metadata = e2.userMetadata), e2.deliveryMethod && (i2.delivery_method = e2.deliveryMethod);
    const s2 = await u(ur, this, Ua).call(this, t)(n, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(i2) });
    if (!s2.ok) {
      const e3 = await u(ur, this, Ma).call(this, s2), t2 = new Ja(e3.error_description || "Failed to request signup challenge", e3);
      throw t2.statusCode = s2.status, t2.headers = ma(s2.headers), t2;
    }
    return v({ authSession: (r2 = await s2.json()).auth_session, authnParamsPublicKey: v({}, r2.authn_params_public_key) }, r2.verification_required && { verificationRequired: r2.verification_required });
    var r2;
  }
  async challenge(e2, t) {
    const n = "".concat(p(ir, this), "/passkey/challenge"), o = v({ client_id: p(sr, this) }, Ka(p(rr, this)));
    null != e2 && e2.realm && (o.realm = e2.realm), null != e2 && e2.organization && (o.organization = e2.organization);
    const i2 = await u(ur, this, Ua).call(this, t)(n, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
    if (!i2.ok) {
      const e3 = await u(ur, this, Ma).call(this, i2), t2 = new Na(e3.error_description || "Failed to request login challenge", e3);
      throw t2.statusCode = i2.status, t2.headers = ma(i2.headers), t2;
    }
    return { authSession: (s2 = await i2.json()).auth_session, authnParamsPublicKey: v({}, s2.authn_params_public_key) };
    var s2;
  }
  async getTokenByPasskey(e2, t) {
    void 0 !== e2.organization && wa(e2.organization);
    const n = new URLSearchParams({ auth_session: e2.authSession, authn_response: JSON.stringify(e2.credential) });
    if (e2.realm && n.append("realm", e2.realm), e2.scope && n.append("scope", e2.scope), e2.audience && n.append("audience", e2.audience), e2.organization && n.append("organization", e2.organization), e2.verification) {
      const t2 = Object.fromEntries(Object.entries(e2.verification).filter((e3) => _(e3, 2)[1]));
      Object.keys(t2).length > 0 && n.append("verification", JSON.stringify(t2));
    }
    let o;
    try {
      o = await p(lr, this).call(this, za, n, t, e2.fullResponse);
    } catch (e3) {
      if (e3 instanceof pa) throw e3;
      const t2 = null == e3 ? void 0 : e3.cause, n2 = Yr(e3), o2 = new La(n2.error_description || "Failed to exchange passkey credential for tokens.", v(v({}, n2), {}, { verification_required: null == t2 ? void 0 : t2.verification_required, auth_session: null == t2 ? void 0 : t2.auth_session }));
      throw ya(o2, e3), o2;
    }
    if (e2.fullResponse) {
      const t2 = o;
      return e2.organization && va(t2.data.claims, e2.organization), t2;
    }
    const i2 = o;
    return e2.organization && va(i2.claims, e2.organization), i2;
  }
});
function Ua(e2) {
  return Aa(p(ar, this), e2, p(cr, this));
}
async function Ma(e2) {
  const t = await e2.clone().text();
  try {
    return v(v({}, JSON.parse(t)), {}, { statusCode: e2.status, headers: e2.headers, body: t });
  } catch (n) {
    return { error: "unknown_error", error_description: 429 === e2.status ? "Too many requests. Please try again later." : "HTTP ".concat(e2.status, " ").concat(e2.statusText), statusCode: e2.status, headers: e2.headers, body: t };
  }
}
var Va = class extends Error {
  constructor(e2, t, n) {
    super(t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "statusCode", void 0), g(this, "headers", void 0), g(this, "body", void 0), Object.setPrototypeOf(this, new.target.prototype), this.code = e2, this.cause = n && (n.error || n.error_description) ? { error: n.error, error_description: n.error_description, message: n.message, mfa_token: n.mfa_token, mfa_requirements: n.mfa_requirements } : void 0;
    const o = Dr(n);
    this.statusCode = o.statusCode, this.headers = o.headers, this.body = o.body;
  }
};
var Ga = class extends Va {
  constructor(e2, t) {
    super("passwordless_start_error", e2, t), this.name = "PasswordlessStartError";
  }
};
var Ha = class extends Va {
  constructor(e2, t) {
    super("passwordless_verify_error", e2, t), this.name = "PasswordlessVerifyError";
  }
};
var Fa = class extends Va {
  constructor(e2, t) {
    super("passwordless_db_get_token_error", e2, t), this.name = "PasswordlessDbGetTokenError";
  }
};
var Da = class extends Va {
  constructor(e2, t, n, o, i2) {
    super("passwordless_challenge_error", e2, n), g(this, "statusCode", void 0), g(this, "validationErrors", void 0), this.name = "PasswordlessChallengeError", this.statusCode = t, this.validationErrors = o, this.headers = null != i2 ? i2 : this.headers;
  }
};
function Ya(e2) {
  return /^\+[1-9]\d{1,14}$/.test(e2);
}
async function Ba(e2, t, n) {
  if (e2.useMtls) return {};
  if (e2.clientAssertionSigningKey) {
    var o;
    const i2 = null !== (o = e2.clientAssertionSigningAlg) && void 0 !== o ? o : "RS256", s2 = e2.clientAssertionSigningKey instanceof CryptoKey ? e2.clientAssertionSigningKey : await Fs(e2.clientAssertionSigningKey, i2);
    return { client_assertion: await new xs({}).setProtectedHeader({ alg: i2 }).setIssuer(t).setSubject(t).setAudience("https://".concat(n, "/")).setJti(crypto.randomUUID()).setIssuedAt().setExpirationTime("".concat(120, "s")).sign(s2), client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer" };
  }
  if (e2.clientSecret) return { client_secret: e2.clientSecret };
  throw new da();
}
var qa = (dr = /* @__PURE__ */ new WeakMap(), hr = /* @__PURE__ */ new WeakMap(), pr = /* @__PURE__ */ new WeakMap(), fr = /* @__PURE__ */ new WeakMap(), mr = /* @__PURE__ */ new WeakMap(), yr = /* @__PURE__ */ new WeakMap(), gr = /* @__PURE__ */ new WeakMap(), wr = /* @__PURE__ */ new WeakSet(), class {
  constructor(e2) {
    var t, n;
    y(this, wr), f(this, dr, void 0), f(this, hr, void 0), f(this, pr, void 0), f(this, fr, void 0), f(this, mr, void 0), f(this, yr, void 0), f(this, gr, void 0), m(hr, this, e2.domain), m(dr, this, "https://".concat(e2.domain)), m(pr, this, e2.clientId), m(fr, this, null !== (t = e2.customFetch) && void 0 !== t ? t : function() {
      return fetch(...arguments);
    }), m(mr, this, null !== (n = e2.telemetryConfig) && void 0 !== n ? n : Ia()), m(yr, this, { clientSecret: e2.clientSecret, clientAssertionSigningKey: e2.clientAssertionSigningKey, clientAssertionSigningAlg: e2.clientAssertionSigningAlg, useMtls: e2.useMtls }), m(gr, this, e2.grantRequest);
  }
  async sendEmail(e2, t) {
    const n = await u(wr, this, $a).call(this, function(e3) {
      var t2;
      const n2 = null !== (t2 = e3.send) && void 0 !== t2 ? t2 : "code", o = { email: e3.email, connection: "email", send: n2 };
      return "link" === n2 && e3.authParams && (o.authParams = e3.authParams), o;
    }(e2), "Failed to send passwordless email", e2.language, t);
    if (e2.fullResponse) return { data: void 0, response: n };
  }
  async sendSms(e2, t) {
    if (!Ya(e2.phoneNumber)) throw new Ga("Phone number must be in E.164 format (e.g. +14155550100).");
    const n = await u(wr, this, $a).call(this, function(e3) {
      return { phone_number: e3.phoneNumber, connection: "sms" };
    }(e2), "Failed to send passwordless SMS", e2.language, t);
    if (e2.fullResponse) return { data: void 0, response: n };
  }
  async challengeWithEmail(e2, t) {
    const n = function(e3) {
      var t2;
      return { email: e3.email, connection: e3.connection, allow_signup: null !== (t2 = e3.allowSignup) && void 0 !== t2 && t2 };
    }(e2);
    return u(wr, this, ec).call(this, n, "Failed to request email OTP challenge", t);
  }
  async challengeWithPhoneNumber(e2, t) {
    if (!Ya(e2.phoneNumber)) throw new Da("Phone number must be in E.164 format (e.g. +14155550100).", 0, void 0, void 0);
    const n = function(e3) {
      var t2;
      const n2 = { phone_number: e3.phoneNumber, connection: e3.connection, allow_signup: null !== (t2 = e3.allowSignup) && void 0 !== t2 && t2 };
      return e3.deliveryMethod && (n2.delivery_method = e3.deliveryMethod), n2;
    }(e2);
    return u(wr, this, ec).call(this, n, "Failed to request phone OTP challenge", t);
  }
  async getTokenByPasswordlessDbConnection(e2, t) {
    const n = new URLSearchParams({ auth_session: e2.authSession, otp: e2.otp });
    if (e2.scope && n.append("scope", e2.scope), e2.audience && n.append("audience", e2.audience), !p(gr, this)) throw new Fa("Missing grant request delegate.", Yr(new Error("missing grantRequest")));
    try {
      return await p(gr, this).call(this, "http://auth0.com/oauth/grant-type/passwordless/otp", n, t, e2.fullResponse);
    } catch (e3) {
      if (e3 instanceof pa) throw e3;
      const t2 = new Fa("There was an error while trying to request a token.", Yr(e3)), n2 = e3;
      throw t2.statusCode = n2._statusCode, t2.headers = n2._headers, t2;
    }
  }
});
function Qa(e2) {
  return Aa(p(fr, this), e2, p(mr, this));
}
async function $a(e2, t, n, o) {
  var i2;
  const s2 = await Ba(p(yr, this), p(pr, this), p(hr, this)), r2 = v(v({ client_id: p(pr, this) }, e2), s2);
  let a2;
  try {
    a2 = await u(wr, this, Qa).call(this, o)("".concat(p(dr, this), "/passwordless/start"), { method: "POST", headers: v({ "Content-Type": "application/json" }, n ? { "x-request-language": n } : {}), body: JSON.stringify(r2) });
  } catch (e3) {
    throw new Ga("".concat(t, ": a network error occurred."));
  }
  if (a2.ok) return a2;
  const c2 = await a2.clone().text();
  let l2;
  if (204 !== a2.status) try {
    l2 = JSON.parse(c2);
  } catch (e3) {
    l2 = void 0;
  }
  const d2 = new Ga((null === (i2 = l2) || void 0 === i2 ? void 0 : i2.error_description) || t, l2);
  throw d2.statusCode = a2.status, d2.headers = ma(a2.headers), d2.body = c2, d2;
}
async function ec(e2, t, n) {
  var o, i2;
  const s2 = await Ba(p(yr, this), p(pr, this), p(hr, this)), r2 = v(v({ client_id: p(pr, this) }, e2), s2);
  let a2;
  try {
    a2 = await u(wr, this, Qa).call(this, n)("".concat(p(dr, this), "/otp/challenge"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r2) });
  } catch (e3) {
    throw new Da("challenge error: a network error occurred.", 0, void 0, void 0);
  }
  if (a2.ok) {
    let n2;
    try {
      n2 = await a2.json();
    } catch (e3) {
      throw new Da("".concat(t, ": could not parse the response body."), a2.status, void 0, void 0, ma(a2.headers));
    }
    return { authSession: n2.auth_session };
  }
  const c2 = await a2.clone().text();
  let l2;
  try {
    l2 = JSON.parse(c2);
  } catch (e3) {
    l2 = void 0;
  }
  const d2 = l2 ? v(v({}, l2), {}, { statusCode: a2.status, headers: a2.headers, body: c2 }) : { error: "", error_description: "", statusCode: a2.status, headers: a2.headers, body: c2 };
  throw new Da((null === (o = l2) || void 0 === o ? void 0 : o.error_description) || t, a2.status, d2, null === (i2 = l2) || void 0 === i2 ? void 0 : i2.validation_errors, ma(a2.headers));
}
var tc = class extends Error {
  constructor(e2, t, n) {
    super(t), g(this, "cause", void 0), g(this, "code", void 0), g(this, "statusCode", void 0), g(this, "headers", void 0), g(this, "body", void 0), Object.setPrototypeOf(this, new.target.prototype), this.code = e2, this.cause = n && { error: n.error, error_description: n.error_description, message: n.message };
    const o = Dr(n);
    this.statusCode = o.statusCode, this.headers = o.headers, this.body = o.body;
  }
};
var nc = class extends tc {
  constructor(e2, t) {
    super("signup_error", e2, t), this.name = "SignUpError";
  }
};
var oc = class extends tc {
  constructor(e2, t) {
    super("change_password_error", e2, t), this.name = "ChangePasswordError";
  }
};
function ic(e2, t, n) {
  for (const o of t) if (null === e2[o] || void 0 === e2[o] || "" === e2[o]) throw new n('Required parameter "'.concat(String(o), '" was null, undefined, or empty.'));
}
function sc(e2) {
  var t, n;
  return { id: null !== (t = null !== (n = e2._id) && void 0 !== n ? n : e2.user_id) && void 0 !== t ? t : e2.id, email: "string" == typeof e2.email ? e2.email : "", emailVerified: Boolean(e2.email_verified), username: e2.username, givenName: e2.given_name, familyName: e2.family_name, name: e2.name, nickname: e2.nickname, picture: e2.picture, userMetadata: e2.user_metadata };
}
var rc = (vr = /* @__PURE__ */ new WeakMap(), br = /* @__PURE__ */ new WeakMap(), _r = /* @__PURE__ */ new WeakMap(), kr = /* @__PURE__ */ new WeakMap(), Sr = /* @__PURE__ */ new WeakSet(), class {
  constructor(e2) {
    var t, n;
    y(this, Sr), f(this, vr, void 0), f(this, br, void 0), f(this, _r, void 0), f(this, kr, void 0), m(vr, this, "https://".concat(e2.domain)), m(br, this, e2.clientId), m(_r, this, null !== (t = e2.customFetch) && void 0 !== t ? t : function() {
      return fetch(...arguments);
    }), m(kr, this, null !== (n = e2.telemetryConfig) && void 0 !== n ? n : Ia());
  }
  async signUp(e2, t) {
    var n;
    ic(e2, ["email", "password", "connection"], nc);
    const o = v({ client_id: null !== (n = e2.clientId) && void 0 !== n ? n : p(br, this) }, function(e3) {
      const t2 = { email: e3.email, password: e3.password, connection: e3.connection };
      return void 0 !== e3.username && (t2.username = e3.username), void 0 !== e3.givenName && (t2.given_name = e3.givenName), void 0 !== e3.familyName && (t2.family_name = e3.familyName), void 0 !== e3.name && (t2.name = e3.name), void 0 !== e3.nickname && (t2.nickname = e3.nickname), void 0 !== e3.picture && (t2.picture = e3.picture), void 0 !== e3.userMetadata && (t2.user_metadata = e3.userMetadata), t2;
    }(e2)), i2 = await u(Sr, this, ac).call(this, "/dbconnections/signup", o, nc, "Failed to sign up", t);
    if (e2.fullResponse) {
      const e3 = i2.clone();
      return { data: sc(await i2.json()), response: e3 };
    }
    return sc(await i2.json());
  }
  async changePassword(e2, t) {
    var n;
    if (ic(e2, ["connection"], oc), !e2.email && !e2.username) throw new oc('Either "email" or "username" is required.');
    const o = v({ client_id: null !== (n = e2.clientId) && void 0 !== n ? n : p(br, this) }, function(e3) {
      const t2 = { connection: e3.connection };
      return void 0 !== e3.email && (t2.email = e3.email), void 0 !== e3.username && (t2.username = e3.username), void 0 !== e3.organization && (t2.organization = e3.organization), t2;
    }(e2)), i2 = await u(Sr, this, ac).call(this, "/dbconnections/change_password", o, oc, "Failed to request a password change", t);
    if (e2.fullResponse) {
      const e3 = i2.clone();
      return { data: await i2.text(), response: e3 };
    }
    return i2.text();
  }
});
async function ac(e2, t, n, o, i2) {
  const s2 = Aa(p(_r, this), i2, p(kr, this));
  let r2;
  try {
    r2 = await s2("".concat(p(vr, this)).concat(e2), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) });
  } catch (e3) {
    throw new n("".concat(o, ": a network error occurred."));
  }
  if (r2.ok) return r2;
  const a2 = await r2.clone().text(), c2 = await async function(e3) {
    let t2;
    try {
      t2 = await e3.json();
    } catch (e4) {
      return;
    }
    return "string" == typeof t2.error ? t2 : "string" == typeof t2.code ? { error: t2.code, error_description: "string" == typeof t2.description ? t2.description : "" } : void 0;
  }(r2.clone()), l2 = new n((null == c2 ? void 0 : c2.error_description) || o, null != c2 ? c2 : { error: "unknown_error", error_description: o });
  throw l2.statusCode = r2.status, l2.headers = ma(r2.headers), l2.body = a2, l2;
}
var cc = class extends Error {
  constructor(e2, t, n) {
    super(t), g(this, "code", void 0), g(this, "cause", void 0), this.name = "AnonymousSessionError", this.code = e2, this.cause = n && { error: n.error, error_description: n.error_description, message: n.message };
  }
};
async function lc(e2, t, n) {
  if (e2.useMtls) return {};
  if (e2.clientAssertionSigningKey) {
    var o;
    const i2 = null !== (o = e2.clientAssertionSigningAlg) && void 0 !== o ? o : "RS256", s2 = e2.clientAssertionSigningKey instanceof CryptoKey ? e2.clientAssertionSigningKey : await Fs(e2.clientAssertionSigningKey, i2);
    return { client_assertion: await new xs({}).setProtectedHeader({ alg: i2 }).setIssuer(t).setSubject(t).setAudience("https://".concat(n, "/")).setJti(crypto.randomUUID()).setIssuedAt().setExpirationTime("".concat(120, "s")).sign(s2), client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer" };
  }
  return e2.clientSecret ? { client_secret: e2.clientSecret } : {};
}
async function uc(e2) {
  const t = "Request failed with status ".concat(e2.status);
  let n = {};
  try {
    n = await e2.json();
  } catch (e3) {
  }
  return { error: "string" == typeof n.error ? n.error : "server_error", error_description: "string" == typeof n.error_description ? n.error_description : t };
}
var dc = (Tr = /* @__PURE__ */ new WeakMap(), Pr = /* @__PURE__ */ new WeakMap(), Cr = /* @__PURE__ */ new WeakMap(), Rr = /* @__PURE__ */ new WeakMap(), xr = /* @__PURE__ */ new WeakMap(), Ir = /* @__PURE__ */ new WeakMap(), Er = /* @__PURE__ */ new WeakMap(), Ar = /* @__PURE__ */ new WeakMap(), Or = /* @__PURE__ */ new WeakSet(), class {
  constructor(e2) {
    var t;
    y(this, Or), f(this, Tr, void 0), f(this, Pr, void 0), f(this, Cr, void 0), f(this, Rr, void 0), f(this, xr, void 0), f(this, Ir, void 0), f(this, Er, void 0), f(this, Ar, void 0), m(Tr, this, e2.domain), m(Pr, this, "https://".concat(e2.domain)), m(Cr, this, e2.clientId), m(Rr, this, e2.clientSecret), m(xr, this, e2.clientAssertionSigningKey), m(Ir, this, e2.clientAssertionSigningAlg), m(Er, this, e2.useMtls), m(Ar, this, null !== (t = e2.customFetch) && void 0 !== t ? t : function() {
      return fetch(...arguments);
    });
  }
  async createSession(e2) {
    const t = { client_id: p(Cr, this) };
    null != e2 && e2.audience && (t.audience = e2.audience), null != e2 && e2.scope && (t.scope = e2.scope), null != e2 && e2.metadata && (t.metadata = e2.metadata);
    const n = await u(Or, this, pc).call(this, t);
    if (!n.sessionToken) throw new cc("server_error", "session_token missing from create session response");
    return { sessionToken: n.sessionToken, accessToken: n.accessToken, expiresAt: n.expiresAt, sessionTokenExpiresAt: n.sessionTokenExpiresAt, scope: n.scope };
  }
  async getAccessToken(e2) {
    return null != e2 && e2.sessionToken ? u(Or, this, hc).call(this, e2.sessionToken, e2) : this.createSession({ audience: null == e2 ? void 0 : e2.audience, scope: null == e2 ? void 0 : e2.scope });
  }
  async logout() {
    const e2 = "".concat(p(Pr, this), "/anonymous/logout"), t = { client_id: p(Cr, this) }, n = await p(Ar, this).call(this, e2, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", redirect: "error", body: JSON.stringify(t) });
    if (!n.ok) {
      const e3 = await uc(n);
      throw new cc(e3.error, e3.error_description || "Failed to end anonymous session", e3);
    }
  }
  async mintTransferToken(e2) {
    const t = "".concat(p(Pr, this), "/anonymous/token"), n = { client_id: p(Cr, this), session_token: e2, audience: "urn:auth0:anon_transfer" };
    try {
      const e3 = await lc({ clientSecret: p(Rr, this), clientAssertionSigningKey: p(xr, this), clientAssertionSigningAlg: p(Ir, this), useMtls: p(Er, this) }, p(Cr, this), p(Tr, this));
      Object.assign(n, e3);
      const o = await p(Ar, this).call(this, t, { method: "POST", headers: { "Content-Type": "application/json" }, redirect: "error", body: JSON.stringify(n) });
      if (!o.ok) return null;
      const i2 = await o.json();
      return "string" == typeof i2.anon_transfer_token ? i2.anon_transfer_token : null;
    } catch (e3) {
      return null;
    }
  }
});
async function hc(e2, t) {
  const n = { client_id: p(Cr, this), session_token: e2 };
  null != t && t.audience && (n.audience = t.audience), null != t && t.scope && (n.scope = t.scope);
  const o = await u(Or, this, pc).call(this, n);
  return { sessionToken: e2, accessToken: o.accessToken, expiresAt: o.expiresAt, sessionTokenExpiresAt: o.sessionTokenExpiresAt, scope: o.scope };
}
async function pc(e2) {
  const t = "".concat(p(Pr, this), "/anonymous/token"), n = await lc({ clientSecret: p(Rr, this), clientAssertionSigningKey: p(xr, this), clientAssertionSigningAlg: p(Ir, this), useMtls: p(Er, this) }, p(Cr, this), p(Tr, this));
  Object.assign(e2, n);
  const o = await p(Ar, this).call(this, t, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", redirect: "error", body: JSON.stringify(e2) });
  if (!o.ok) {
    const e3 = await uc(o);
    throw new cc(e3.error, e3.error_description || "Anonymous token request failed", e3);
  }
  let i2;
  try {
    i2 = await o.json();
  } catch (e3) {
    throw new cc("server_error", "Invalid response from anonymous token endpoint");
  }
  return function(e3) {
    const t2 = Math.floor(Date.now() / 1e3);
    if ("string" != typeof e3.access_token || !e3.access_token) throw new cc("server_error", "access_token missing or invalid in anonymous token response");
    const n2 = e3.expires_in;
    if ("number" != typeof n2 || !Number.isFinite(n2)) throw new cc("server_error", "expires_in missing or invalid in anonymous token response");
    return { accessToken: e3.access_token, expiresAt: t2 + n2, scope: e3.scope, sessionToken: e3.session_token, sessionTokenExpiresAt: "number" == typeof e3.session_expires_in && Number.isFinite(e3.session_expires_in) ? t2 + e3.session_expires_in : void 0 };
  }(i2);
}
var fc = (Wr = /* @__PURE__ */ new WeakMap(), Zr = /* @__PURE__ */ new WeakMap(), jr = /* @__PURE__ */ new WeakMap(), class {
  constructor(e2, t) {
    f(this, Wr, /* @__PURE__ */ new Map()), f(this, Zr, void 0), f(this, jr, void 0), m(jr, this, Math.max(1, Math.floor(e2))), m(Zr, this, Math.max(0, Math.floor(t)));
  }
  get(e2) {
    const t = p(Wr, this).get(e2);
    if (t) {
      if (!(Date.now() >= t.expiresAt)) return p(Wr, this).delete(e2), p(Wr, this).set(e2, t), t.value;
      p(Wr, this).delete(e2);
    }
  }
  set(e2, t, n) {
    p(Wr, this).has(e2) && p(Wr, this).delete(e2);
    const o = null != n && Number.isFinite(n) && n > 0 ? n : p(Zr, this);
    for (p(Wr, this).set(e2, { value: t, expiresAt: Date.now() + o }); p(Wr, this).size > p(jr, this); ) {
      const e3 = p(Wr, this).keys().next().value;
      if (void 0 === e3) break;
      p(Wr, this).delete(e3);
    }
  }
});
var mc = /* @__PURE__ */ new Map();
function yc(e2) {
  return { ttlMs: 1e3 * ("number" == typeof (null == e2 ? void 0 : e2.ttl) ? e2.ttl : 600), maxEntries: "number" == typeof (null == e2 ? void 0 : e2.maxEntries) && e2.maxEntries > 0 ? e2.maxEntries : 100 };
}
var gc = class {
  static createDiscoveryCache(e2) {
    const t = (n = e2.maxEntries, o = e2.ttlMs, "".concat(n, ":").concat(o));
    var n, o;
    let i2 = (s2 = t, mc.get(s2));
    var s2;
    return i2 || (i2 = new fc(e2.maxEntries, e2.ttlMs), mc.set(t, i2)), i2;
  }
  static createJwksCache() {
    return {};
  }
};
var wc = "openid profile email offline_access";
var vc = Object.freeze(/* @__PURE__ */ new Set(["grant_type", "client_id", "client_secret", "client_assertion", "client_assertion_type", "subject_token", "subject_token_type", "requested_token_type", "actor_token", "actor_token_type", "audience", "aud", "resource", "resources", "resource_indicator", "scope", "connection", "login_hint", "organization", "assertion"]));
function bc(e2) {
  if (null == e2) throw new oa("subject_token is required");
  if ("string" != typeof e2) throw new oa("subject_token must be a string");
  if (0 === e2.trim().length) throw new oa("subject_token cannot be blank or whitespace");
  if (e2 !== e2.trim()) throw new oa("subject_token must not include leading or trailing whitespace");
  if (/^bearer\s+/i.test(e2)) throw new oa("subject_token must not include the 'Bearer ' prefix");
}
function _c(e2, t) {
  if (t) for (const o of Object.entries(t)) {
    var n = _(o, 2);
    const t2 = n[0], i2 = n[1];
    if (!vc.has(t2)) if (Array.isArray(i2)) {
      if (i2.length > 20) throw new oa("Parameter '".concat(t2, "' exceeds maximum array size of ").concat(20));
      i2.forEach((n2) => {
        e2.append(t2, n2);
      });
    } else e2.append(t2, i2);
  }
}
var kc = "urn:auth0:params:oauth:grant-type:token-exchange:federated-connection-access-token";
var Sc = "urn:ietf:params:oauth:grant-type:token-exchange";
var Tc = "urn:ietf:params:oauth:token-type:access_token";
function Pc(e2, t) {
  return (n, o) => {
    const i2 = null == o ? void 0 : o.body;
    if (t !== za || !(i2 instanceof URLSearchParams)) return e2(n, o);
    const s2 = {};
    for (const e3 of i2) {
      var r2 = _(e3, 2);
      const t2 = r2[0], n2 = r2[1];
      s2[t2] = "authn_response" === t2 || "verification" === t2 ? JSON.parse(n2) : n2;
    }
    const a2 = new Headers(null == o ? void 0 : o.headers);
    return a2.set("Content-Type", "application/json"), e2(n, v(v({}, o), {}, { headers: a2, body: JSON.stringify(s2) }));
  };
}
var Cc = (Jr = /* @__PURE__ */ new WeakMap(), Nr = /* @__PURE__ */ new WeakMap(), Lr = /* @__PURE__ */ new WeakMap(), Kr = /* @__PURE__ */ new WeakMap(), zr = /* @__PURE__ */ new WeakMap(), Xr = /* @__PURE__ */ new WeakMap(), Ur = /* @__PURE__ */ new WeakMap(), Mr = /* @__PURE__ */ new WeakMap(), Vr = /* @__PURE__ */ new WeakMap(), Gr = /* @__PURE__ */ new WeakMap(), Hr = /* @__PURE__ */ new WeakMap(), Fr = /* @__PURE__ */ new WeakSet(), class {
  constructor(e2) {
    var t;
    if (y(this, Fr), f(this, Jr, void 0), f(this, Nr, void 0), f(this, Lr, void 0), f(this, Kr, void 0), f(this, zr, void 0), f(this, Xr, void 0), f(this, Ur, void 0), f(this, Mr, void 0), f(this, Vr, void 0), f(this, Gr, void 0), f(this, Hr, void 0), g(this, "mfa", void 0), g(this, "passkey", void 0), g(this, "passwordless", void 0), g(this, "database", void 0), g(this, "anonymous", void 0), m(zr, this, e2), e2.useMtls && !e2.customFetch) throw new Br("mtls_without_custom_fetch_not_supported", "Using mTLS without a custom fetch implementation is not supported");
    m(Ur, this, Ia(e2.telemetry)), m(Xr, this, xa(null !== (t = e2.customFetch) && void 0 !== t ? t : function() {
      return fetch(...arguments);
    }, p(Ur, this)));
    const n = yc(e2.discoveryCache);
    m(Vr, this, gc.createDiscoveryCache(n)), m(Gr, this, /* @__PURE__ */ new Map()), m(Hr, this, gc.createJwksCache()), this.mfa = new Wa({ domain: p(zr, this).domain, clientId: p(zr, this).clientId, clientSecret: p(zr, this).clientSecret, customFetch: p(Xr, this), telemetryConfig: p(Ur, this), getConfiguration: async (e3) => (await u(Fr, this, Ec).call(this, e3)).configuration, createCaptureConfiguration: async (e3) => {
      const t2 = (await u(Fr, this, Ac).call(this)).serverMetadata;
      return u(Fr, this, xc).call(this, t2, e3);
    } }), this.passkey = new Xa({ domain: p(zr, this).domain, clientId: p(zr, this).clientId, clientSecret: p(zr, this).clientSecret, useMtls: p(zr, this).useMtls, customFetch: p(Xr, this), telemetryConfig: p(Ur, this), grantRequest: async (e3, t2, n2, o) => {
      const i2 = (await u(Fr, this, Ac).call(this)).serverMetadata, s2 = u(Fr, this, Ic).call(this, n2);
      if (o) {
        const n3 = Ea(s2), o2 = await u(Fr, this, xc).call(this, i2, n3);
        o2[xi] = Pc(n3, e3);
        const r3 = await es(o2, e3, t2), a3 = Ra.fromTokenEndpointResponse(r3), c2 = n3.getCapturedResponse();
        if (!c2) throw new pa();
        return { data: a3, response: c2 };
      }
      const r2 = await u(Fr, this, xc).call(this, i2);
      r2[xi] = Pc(s2, e3);
      const a2 = await es(r2, e3, t2);
      return Ra.fromTokenEndpointResponse(a2);
    } }), this.passwordless = new qa({ domain: p(zr, this).domain, clientId: p(zr, this).clientId, customFetch: p(Xr, this), telemetryConfig: p(Ur, this), clientSecret: p(zr, this).clientSecret, clientAssertionSigningKey: p(zr, this).clientAssertionSigningKey, clientAssertionSigningAlg: p(zr, this).clientAssertionSigningAlg, useMtls: p(zr, this).useMtls, grantRequest: async (e3, t2, n2, o) => {
      const i2 = (await u(Fr, this, Ec).call(this, n2)).configuration;
      if (o) {
        var s2;
        const n3 = Ea(null !== (s2 = i2[xi]) && void 0 !== s2 ? s2 : p(Xr, this)), o2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), n3), r2 = await es(o2, e3, t2), a2 = Ra.fromTokenEndpointResponse(r2), c2 = n3.getCapturedResponse();
        if (!c2) throw new pa();
        return { data: a2, response: c2 };
      }
      try {
        const n3 = await es(i2, e3, t2);
        return Ra.fromTokenEndpointResponse(n3);
      } catch (e4) {
        const t3 = e4, n3 = {};
        throw ya(n3, e4), t3._statusCode = n3.statusCode, t3._headers = n3.headers, e4;
      }
    } }), this.database = new rc({ domain: p(zr, this).domain, clientId: p(zr, this).clientId, customFetch: p(Xr, this), telemetryConfig: p(Ur, this) }), this.anonymous = new dc({ domain: p(zr, this).domain, clientId: p(zr, this).clientId, clientSecret: p(zr, this).clientSecret, clientAssertionSigningKey: p(zr, this).clientAssertionSigningKey, clientAssertionSigningAlg: p(zr, this).clientAssertionSigningAlg, useMtls: p(zr, this).useMtls, customFetch: p(Xr, this) });
  }
  async getServerMetadata() {
    return (await u(Fr, this, Ac).call(this)).serverMetadata;
  }
  async buildAuthorizationUrl(e2) {
    const t = (await u(Fr, this, Ac).call(this)).serverMetadata;
    if (null != e2 && e2.pushedAuthorizationRequests && !t.pushed_authorization_request_endpoint) throw new Br("par_not_supported_error", "The Auth0 tenant does not have pushed authorization requests enabled. Learn how to enable it here: https://auth0.com/docs/get-started/applications/configure-par");
    try {
      return await u(Fr, this, Lc).call(this, e2);
    } catch (e3) {
      throw new ca(e3);
    }
  }
  async buildLinkUserUrl(e2) {
    try {
      const t = await u(Fr, this, Lc).call(this, { authorizationParams: v(v({}, e2.authorizationParams), {}, { requested_connection: e2.connection, requested_connection_scope: e2.connectionScope, scope: "openid link_account offline_access", id_token_hint: e2.idToken }) });
      return { linkUserUrl: t.authorizationUrl, codeVerifier: t.codeVerifier };
    } catch (e3) {
      throw new la(e3);
    }
  }
  async buildUnlinkUserUrl(e2) {
    try {
      const t = await u(Fr, this, Lc).call(this, { authorizationParams: v(v({}, e2.authorizationParams), {}, { requested_connection: e2.connection, scope: "openid unlink_account", id_token_hint: e2.idToken }) });
      return { unlinkUserUrl: t.authorizationUrl, codeVerifier: t.codeVerifier };
    } catch (e3) {
      throw new ua(e3);
    }
  }
  async backchannelAuthentication(e2, t) {
    var n;
    const o = await u(Fr, this, Ec).call(this, t), i2 = o.configuration, s2 = o.serverMetadata, r2 = ga(v(v({}, p(zr, this).authorizationParams), null == e2 ? void 0 : e2.authorizationParams)), a2 = new URLSearchParams(v(v({ scope: wc }, r2), {}, { client_id: p(zr, this).clientId, binding_message: e2.bindingMessage, login_hint: JSON.stringify({ format: "iss_sub", iss: s2.issuer, sub: e2.loginHint.sub }) }));
    if (e2.requestedExpiry && a2.append("requested_expiry", e2.requestedExpiry.toString()), e2.authorizationDetails && a2.append("authorization_details", JSON.stringify(e2.authorizationDetails)), e2.fullResponse) {
      var c2;
      const e3 = Ea(null !== (c2 = i2[xi]) && void 0 !== c2 ? c2 : p(Xr, this)), n2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), e3);
      try {
        const t2 = await Xi(i2, a2), o2 = await Ui(n2, t2), s3 = e3.getCapturedResponse();
        if (!s3) throw new pa();
        return { data: Ra.fromTokenEndpointResponse(o2), response: s3 };
      } catch (t2) {
        if (t2 instanceof pa) throw t2;
        const n3 = new aa(t2);
        throw ya(n3, t2, e3.getCapturedResponse()), n3;
      }
    }
    const l2 = Ea(null !== (n = i2[xi]) && void 0 !== n ? n : p(Xr, this)), d2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), l2);
    try {
      const e3 = await Xi(i2, a2), t2 = await Ui(d2, e3);
      return Ra.fromTokenEndpointResponse(t2);
    } catch (e3) {
      const t2 = new aa(e3);
      throw ya(t2, e3, l2.getCapturedResponse()), t2;
    }
  }
  async initiateBackchannelAuthentication(e2, t) {
    var n;
    const o = await u(Fr, this, Ec).call(this, t), i2 = o.configuration, s2 = o.serverMetadata, r2 = ga(v(v({}, p(zr, this).authorizationParams), null == e2 ? void 0 : e2.authorizationParams)), a2 = new URLSearchParams(v(v({ scope: wc }, r2), {}, { client_id: p(zr, this).clientId, binding_message: e2.bindingMessage, login_hint: JSON.stringify({ format: "iss_sub", iss: s2.issuer, sub: e2.loginHint.sub }) }));
    e2.requestedExpiry && a2.append("requested_expiry", e2.requestedExpiry.toString()), e2.authorizationDetails && a2.append("authorization_details", JSON.stringify(e2.authorizationDetails));
    const c2 = Ea(null !== (n = i2[xi]) && void 0 !== n ? n : p(Xr, this)), l2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), c2);
    try {
      const e3 = await Xi(l2, a2);
      return { authReqId: e3.auth_req_id, expiresIn: e3.expires_in, interval: e3.interval };
    } catch (e3) {
      const t2 = new aa(e3), n2 = c2.getCapturedResponse();
      throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
    }
  }
  async backchannelAuthenticationGrant(e2, t) {
    var n;
    let o = e2.authReqId;
    const i2 = (await u(Fr, this, Ec).call(this, t)).configuration, s2 = new URLSearchParams({ auth_req_id: o }), r2 = Ea(null !== (n = i2[xi]) && void 0 !== n ? n : p(Xr, this)), a2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), r2);
    try {
      const e3 = await es(a2, "urn:openid:params:grant-type:ciba", s2);
      return Ra.fromTokenEndpointResponse(e3);
    } catch (e3) {
      const t2 = new aa(e3), n2 = r2.getCapturedResponse();
      throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
    }
  }
  async getTokenForConnection(e2, t) {
    var n;
    if (e2.refreshToken && e2.accessToken) throw new na("Either a refresh or access token should be specified, but not both.");
    const o = null !== (n = e2.accessToken) && void 0 !== n ? n : e2.refreshToken;
    if (!o) throw new na("Either a refresh or access token must be specified.");
    try {
      return await this.exchangeToken(v({ connection: e2.connection, subjectToken: o, subjectTokenType: e2.accessToken ? Tc : "urn:ietf:params:oauth:token-type:refresh_token", loginHint: e2.loginHint }, e2.fullResponse ? { fullResponse: true } : {}), t);
    } catch (e3) {
      if (e3 instanceof oa) {
        const t2 = new na(e3.message, e3.cause);
        throw t2.statusCode = e3.statusCode, t2.headers = e3.headers, t2;
      }
      throw e3;
    }
  }
  async exchangeToken(e2, t) {
    return e2.fullResponse ? "connection" in e2 ? u(Fr, this, Wc).call(this, e2, t, true) : u(Fr, this, jc).call(this, e2, t, true) : "connection" in e2 ? u(Fr, this, Wc).call(this, e2, t) : u(Fr, this, jc).call(this, e2, t);
  }
  async getTokenByCode(e2, t, n) {
    var o;
    const i2 = (await u(Fr, this, Ec).call(this, n)).configuration;
    if (void 0 !== t.organization && wa(t.organization), t.fullResponse) {
      var s2;
      const n2 = Ea(null !== (s2 = i2[xi]) && void 0 !== s2 ? s2 : p(Xr, this)), o2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), n2);
      let r3, a3;
      try {
        const i3 = await Vi(o2, e2, { pkceCodeVerifier: t.codeVerifier });
        if (r3 = Ra.fromTokenEndpointResponse(i3), a3 = n2.getCapturedResponse(), !a3) throw new pa();
      } catch (e3) {
        if (e3 instanceof pa) throw e3;
        const t2 = new Qr("There was an error while trying to request a token.", Yr(e3)), o3 = n2.getCapturedResponse();
        throw t2.statusCode = null == o3 ? void 0 : o3.status, t2.headers = o3 ? ma(o3.headers) : void 0, t2;
      }
      return t.organization && va(r3.claims, t.organization), { data: r3, response: a3 };
    }
    const r2 = Ea(null !== (o = i2[xi]) && void 0 !== o ? o : p(Xr, this)), a2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), r2);
    let c2;
    try {
      const n2 = await Vi(a2, e2, { pkceCodeVerifier: t.codeVerifier });
      c2 = Ra.fromTokenEndpointResponse(n2);
    } catch (e3) {
      const t2 = new Qr("There was an error while trying to request a token.", Yr(e3)), n2 = r2.getCapturedResponse();
      throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
    }
    return t.organization && va(c2.claims, t.organization), c2;
  }
  async getTokenByMagicLinkCode(e2, t, n) {
    var o;
    const i2 = (await u(Fr, this, Ec).call(this, n)).configuration;
    if (null != t && t.fullResponse) {
      var s2;
      const n2 = Ea(null !== (s2 = i2[xi]) && void 0 !== s2 ? s2 : p(Xr, this)), o2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), n2);
      try {
        const i3 = await Vi(o2, e2, { expectedState: null == t ? void 0 : t.expectedState }), s3 = Ra.fromTokenEndpointResponse(i3), r3 = n2.getCapturedResponse();
        if (!r3) throw new pa();
        return { data: s3, response: r3 };
      } catch (e3) {
        if (e3 instanceof pa) throw e3;
        const t2 = e3 instanceof Error && e3.message ? e3.message : "There was an error while trying to request a token.", o3 = new Qr(t2, e3), i3 = n2.getCapturedResponse();
        throw o3.statusCode = null == i3 ? void 0 : i3.status, o3.headers = i3 ? ma(i3.headers) : void 0, o3;
      }
    }
    const r2 = Ea(null !== (o = i2[xi]) && void 0 !== o ? o : p(Xr, this)), a2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), r2);
    try {
      const n2 = await Vi(a2, e2, { expectedState: null == t ? void 0 : t.expectedState });
      return Ra.fromTokenEndpointResponse(n2);
    } catch (e3) {
      const t2 = e3 instanceof Error && e3.message ? e3.message : "There was an error while trying to request a token.", n2 = new Qr(t2, e3), o2 = r2.getCapturedResponse();
      throw n2.statusCode = null == o2 ? void 0 : o2.status, n2.headers = o2 ? ma(o2.headers) : void 0, n2;
    }
  }
  async getTokenByRefreshToken(e2, t) {
    var n;
    const o = (await u(Fr, this, Ec).call(this, t)).configuration, i2 = new URLSearchParams();
    if (e2.audience && i2.append("audience", e2.audience), e2.scope && i2.append("scope", e2.scope), e2.fullResponse) {
      var s2;
      const t2 = Ea(null !== (s2 = o[xi]) && void 0 !== s2 ? s2 : p(Xr, this)), n2 = await u(Fr, this, xc).call(this, o.serverMetadata(), t2);
      try {
        const o2 = await Gi(n2, e2.refreshToken, i2), s3 = Ra.fromTokenEndpointResponse(o2), r3 = t2.getCapturedResponse();
        if (!r3) throw new pa();
        return { data: s3, response: r3 };
      } catch (e3) {
        if (e3 instanceof pa) throw e3;
        const n3 = new ea("The access token has expired and there was an error while trying to refresh it.", Yr(e3)), o2 = t2.getCapturedResponse();
        throw n3.statusCode = null == o2 ? void 0 : o2.status, n3.headers = o2 ? ma(o2.headers) : void 0, n3;
      }
    }
    const r2 = Ea(null !== (n = o[xi]) && void 0 !== n ? n : p(Xr, this)), a2 = await u(Fr, this, xc).call(this, o.serverMetadata(), r2);
    try {
      const t2 = await Gi(a2, e2.refreshToken, i2);
      return Ra.fromTokenEndpointResponse(t2);
    } catch (e3) {
      const t2 = new ea("The access token has expired and there was an error while trying to refresh it.", Yr(e3)), n2 = r2.getCapturedResponse();
      throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
    }
  }
  async revokeToken(e2, t) {
    var n;
    const o = (await u(Fr, this, Ec).call(this, t)).configuration, i2 = {};
    e2.tokenTypeHint && (i2.token_type_hint = e2.tokenTypeHint);
    const s2 = Ea(null !== (n = o[xi]) && void 0 !== n ? n : p(Xr, this)), r2 = await u(Fr, this, xc).call(this, o.serverMetadata(), s2);
    try {
      await async function(e3, t2, n2) {
        Yi(e3);
        const o2 = Si(e3), i3 = o2.as, s3 = o2.c, r3 = o2.auth, a2 = o2.fetch, c2 = o2.tlsOnly, l2 = o2.timeout;
        return async function(e4, t3, n3, o3, i4) {
          an(e4), cn(t3), $t(o3, '"token"');
          const s4 = fn(e4, "revocation_endpoint", t3.use_mtls_endpoint_aliases, true !== (null == i4 ? void 0 : i4[Wt])), r4 = new URLSearchParams(null == i4 ? void 0 : i4.additionalParameters);
          r4.set("token", o3);
          const a3 = Yt(null == i4 ? void 0 : i4.headers);
          return a3.delete("accept"), xn(e4, t3, n3, s4, r4, a3, i4);
        }(i3, s3, r3, t2, { [Jt]: a2, [Wt]: !c2, additionalParameters: new URLSearchParams(n2), headers: new Headers(_i), signal: Bi(l2) }).then(ao).catch(Zi);
      }(r2, e2.token, i2);
    } catch (e3) {
      const t2 = new ia("An error occurred while trying to revoke the token.", Yr(e3)), n2 = s2.getCapturedResponse();
      throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
    }
  }
  async getUserInfo(e2, t) {
    const n = (await u(Fr, this, Ec).call(this, t, true)).configuration;
    try {
      var o;
      return await qi(n, e2.accessToken, null !== (o = e2.expectedSubject) && void 0 !== o ? o : Ri);
    } catch (e3) {
      throw new sa("There was an error while trying to retrieve the user info.", Yr(e3));
    }
  }
  async getTokenByPassword(e2, t) {
    var n;
    const o = (await u(Fr, this, Ec).call(this, t)).configuration, i2 = new URLSearchParams({ username: e2.username, password: e2.password });
    e2.audience && i2.append("audience", e2.audience), e2.scope && i2.append("scope", e2.scope), e2.realm && i2.append("realm", e2.realm);
    let s2 = o;
    if (e2.auth0ForwardedFor) {
      const t2 = await u(Fr, this, Nc).call(this);
      s2 = new Ni(o.serverMetadata(), p(zr, this).clientId, { client_secret: p(zr, this).clientSecret, use_mtls_endpoint_aliases: p(zr, this).useMtls }, t2);
      const n2 = o[xi];
      s2[xi] = (t3, o2) => n2(t3, v(v({}, o2), {}, { headers: v(v({}, o2.headers), {}, { "auth0-forwarded-for": e2.auth0ForwardedFor }) }));
    }
    if (e2.fullResponse) {
      var r2;
      const e3 = Ea(null !== (r2 = s2[xi]) && void 0 !== r2 ? r2 : p(Xr, this)), n2 = await u(Fr, this, xc).call(this, s2.serverMetadata(), e3);
      try {
        const t2 = await es(n2, "password", i2), o2 = Ra.fromTokenEndpointResponse(t2), s3 = e3.getCapturedResponse();
        if (!s3) throw new pa();
        return { data: o2, response: s3 };
      } catch (t2) {
        if (t2 instanceof pa) throw t2;
        const n3 = new ta("There was an error while trying to request a token.", Yr(t2)), o2 = e3.getCapturedResponse();
        throw n3.statusCode = null == o2 ? void 0 : o2.status, n3.headers = o2 ? ma(o2.headers) : void 0, n3;
      }
    }
    const a2 = Ea(null !== (n = s2[xi]) && void 0 !== n ? n : p(Xr, this)), c2 = await u(Fr, this, xc).call(this, s2.serverMetadata(), a2);
    try {
      const e3 = await es(c2, "password", i2);
      return Ra.fromTokenEndpointResponse(e3);
    } catch (e3) {
      const t2 = new ta("There was an error while trying to request a token.", Yr(e3)), n2 = a2.getCapturedResponse();
      throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
    }
  }
  async getTokenByPasswordlessEmail(e2, t) {
    const n = new URLSearchParams({ username: e2.email, otp: e2.code, realm: "email" });
    return e2.audience && n.append("audience", e2.audience), e2.scope && n.append("scope", e2.scope), u(Fr, this, Jc).call(this, n, t, e2.fullResponse);
  }
  async getTokenByPasswordlessSms(e2, t) {
    if (!Ya(e2.phoneNumber)) throw new Ha("Phone number must be in E.164 format (e.g. +14155550100).");
    const n = new URLSearchParams({ username: e2.phoneNumber, otp: e2.code, realm: "sms" });
    return e2.audience && n.append("audience", e2.audience), e2.scope && n.append("scope", e2.scope), u(Fr, this, Jc).call(this, n, t, e2.fullResponse);
  }
  async getTokenByClientCredentials(e2, t) {
    var n;
    const o = function(e3) {
      if (null == e3) return;
      const t2 = "string" == typeof e3 ? e3.split(/\s+/).filter(Boolean) : [];
      if (0 === t2.length) throw new fa();
      return t2.join(" ");
    }(e2.scope), i2 = (await u(Fr, this, Ec).call(this, t)).configuration;
    if (e2.fullResponse) {
      var s2;
      const t2 = Ea(null !== (s2 = i2[xi]) && void 0 !== s2 ? s2 : p(Xr, this)), n2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), t2), r3 = new URLSearchParams({ audience: e2.audience });
      e2.organization && r3.append("organization", e2.organization), void 0 !== o && r3.append("scope", o);
      try {
        const e3 = await Hi(n2, r3), o2 = Ra.fromTokenEndpointResponse(e3), i3 = t2.getCapturedResponse();
        if (!i3) throw new pa();
        return { data: o2, response: i3 };
      } catch (e3) {
        if (e3 instanceof pa) throw e3;
        const n3 = new $r("There was an error while trying to request a token.", Yr(e3)), o2 = t2.getCapturedResponse();
        throw n3.statusCode = null == o2 ? void 0 : o2.status, n3.headers = o2 ? ma(o2.headers) : void 0, n3;
      }
    }
    const r2 = Ea(null !== (n = i2[xi]) && void 0 !== n ? n : p(Xr, this)), a2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), r2);
    try {
      const t2 = new URLSearchParams({ audience: e2.audience });
      e2.organization && t2.append("organization", e2.organization), void 0 !== o && t2.append("scope", o);
      const n2 = await Hi(a2, t2);
      return Ra.fromTokenEndpointResponse(n2);
    } catch (e3) {
      const t2 = new $r("There was an error while trying to request a token.", Yr(e3)), n2 = r2.getCapturedResponse();
      throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
    }
  }
  async buildLogoutUrl(e2) {
    const t = await u(Fr, this, Ac).call(this), n = t.configuration;
    if (!t.serverMetadata.end_session_endpoint) {
      const t2 = new URL("https://".concat(p(zr, this).domain, "/v2/logout"));
      return t2.searchParams.set("returnTo", e2.returnTo), t2.searchParams.set("client_id", p(zr, this).clientId), e2.federated && t2.searchParams.set("federated", ""), t2;
    }
    const o = { post_logout_redirect_uri: e2.returnTo };
    return e2.federated && (o.federated = ""), function(e3, t2) {
      Yi(e3);
      const n2 = Si(e3), o2 = n2.as, i2 = n2.c, s2 = fn(o2, "end_session_endpoint", false, n2.tlsOnly);
      (t2 = new URLSearchParams(t2)).has("client_id") || t2.set("client_id", i2.client_id);
      for (const e4 of t2.entries()) {
        var r2 = _(e4, 2);
        const t3 = r2[0], n3 = r2[1];
        s2.searchParams.append(t3, n3);
      }
      return s2;
    }(n, o);
  }
  async verifyLogoutToken(e2) {
    const t = (await u(Fr, this, Ac).call(this)).serverMetadata, n = yc(p(zr, this).discoveryCache), o = t.jwks_uri;
    p(Mr, this) || m(Mr, this, function(e3, t2) {
      if (!(e3 instanceof URL)) throw new TypeError("url must be an instance of URL");
      const n2 = new URL(e3.href).href, o2 = null != t2 ? t2 : {}, i3 = o2.timeoutDuration;
      if ("number" == typeof i3 && (!Number.isInteger(i3) || i3 < 0)) throw new TypeError('"timeoutDuration" option must be a non-negative integer');
      const s2 = "number" == typeof i3 ? i3 : 5e3, r2 = Hs(o2.cooldownDuration, 3e4, "cooldownDuration"), a2 = Hs(o2.cacheMaxAge, 6e5, "cacheMaxAge"), c2 = new Headers(o2.headers);
      Us && !c2.has("User-Agent") && c2.set("User-Agent", Us), c2.has("accept") || c2.set("accept", "application/json, application/jwk-set+json");
      const l2 = o2[Ms], u2 = o2[Vs];
      let d2, h2, p2, f2 = 0, m2 = 0;
      if (u2 && "object" == typeof u2) {
        const e4 = u2.uat, t3 = u2.jwks;
        Gs(e4, a2) && Uo(t3) && (d2 = e4, p2 = Ks(t3));
      }
      const y2 = async () => {
        if (h2 && (typeof WebSocketPair < "u" || typeof navigator < "u" && "Cloudflare-Workers" === navigator.userAgent || typeof EdgeRuntime < "u" && "vercel" === EdgeRuntime) && (h2 = void 0), !h2) {
          const e4 = ++f2, t3 = h2 = async function(e5, t4, n3) {
            let o3 = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : fetch;
            const i4 = await o3(e5, { method: "GET", signal: n3, redirect: "manual", headers: t4 }).catch((e6) => {
              throw "TimeoutError" === e6.name ? new No(void 0, { cause: e6 }) : e6;
            });
            if (200 !== i4.status) throw new Ro("Expected 200 OK from the JSON Web Key Set HTTP response");
            try {
              return await i4.json();
            } catch (e6) {
              throw new Ro("Failed to parse the JSON Web Key Set HTTP response as JSON", { cause: e6 });
            }
          }(n2, c2, AbortSignal.timeout(s2), l2).then((t4) => {
            const n3 = Ks(t4);
            if (e4 <= m2) return;
            p2 = n3;
            const o3 = Date.now();
            u2 && (u2.uat = o3, u2.jwks = t4), d2 = o3, m2 = e4;
          }).finally(() => {
            h2 === t3 && (h2 = void 0);
          });
        }
        await h2;
      };
      return Object.defineProperties(async (e4, t3) => {
        (!p2 || !Gs(d2, a2)) && await y2();
        try {
          return await p2(e4, t3);
        } catch (n3) {
          if (n3 instanceof jo && !Gs(d2, r2)) return await y2(), p2(e4, t3);
          throw n3;
        }
      }, { coolingDown: { get: () => Gs(d2, r2), enumerable: true }, fresh: { get: () => Gs(d2, a2), enumerable: true }, reload: { value: y2, enumerable: true }, reloading: { get: () => !!h2, enumerable: true }, jwks: { value: () => {
        var e4;
        return null === (e4 = p2) || void 0 === e4 ? void 0 : e4.jwks();
      }, enumerable: true } });
    }(new URL(o), { cacheMaxAge: n.ttlMs, [Ms]: p(Xr, this), [Vs]: p(Hr, this) }));
    const i2 = (await Ps(e2.logoutToken, p(Mr, this), { issuer: t.issuer, audience: p(zr, this).clientId, algorithms: ["RS256"], requiredClaims: ["iat"] })).payload;
    if (!("sid" in i2) && !("sub" in i2)) throw new ra('either "sid" or "sub" (or both) claims must be present');
    if ("sid" in i2 && "string" != typeof i2.sid) throw new ra('"sid" claim must be a string');
    if ("sub" in i2 && "string" != typeof i2.sub) throw new ra('"sub" claim must be a string');
    if ("nonce" in i2) throw new ra('"nonce" claim is prohibited');
    if (!("events" in i2)) throw new ra('"events" claim is missing');
    if ("object" != typeof i2.events || null === i2.events) throw new ra('"events" claim must be an object');
    if (!("http://schemas.openid.net/event/backchannel-logout" in i2.events)) throw new ra('"http://schemas.openid.net/event/backchannel-logout" member is missing in the "events" claim');
    if ("object" != typeof i2.events["http://schemas.openid.net/event/backchannel-logout"]) throw new ra('"http://schemas.openid.net/event/backchannel-logout" member in the "events" claim must be an object');
    return { sid: i2.sid, sub: i2.sub };
  }
});
function Rc() {
  const e2 = p(zr, this).domain.toLowerCase();
  return "".concat(e2, "|mtls:").concat(p(zr, this).useMtls ? "1" : "0");
}
async function xc(e2, t) {
  let n = arguments.length > 2 && void 0 !== arguments[2] && arguments[2];
  const o = await u(Fr, this, Nc).call(this, n), i2 = new Ni(e2, p(zr, this).clientId, { client_secret: p(zr, this).clientSecret, use_mtls_endpoint_aliases: p(zr, this).useMtls }, o);
  return i2[xi] = null != t ? t : p(Xr, this), i2;
}
function Ic(e2) {
  return Aa(p(Xr, this), e2, p(Ur, this));
}
async function Ec(e2) {
  let t = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
  const n = await u(Fr, this, Ac).call(this, t), o = n.configuration, i2 = n.serverMetadata;
  if (!e2) return { configuration: o, serverMetadata: i2 };
  const s2 = u(Fr, this, Ic).call(this, e2);
  return { configuration: await u(Fr, this, xc).call(this, i2, s2, t), serverMetadata: i2 };
}
async function Ac() {
  let e2 = arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
  const t = p(e2 ? Nr : Jr, this);
  if (t && p(Lr, this)) return { configuration: t, serverMetadata: p(Lr, this) };
  const n = u(Fr, this, Rc).call(this);
  e2 || await u(Fr, this, Nc).call(this, false);
  const o = p(Vr, this).get(n);
  if (o) return u(Fr, this, Oc).call(this, o.serverMetadata, e2);
  const i2 = p(Gr, this).get(n);
  if (i2) {
    const t2 = await i2;
    return u(Fr, this, Oc).call(this, t2.serverMetadata, e2);
  }
  const s2 = (async () => {
    const e3 = (await ji(new URL("https://".concat(p(zr, this).domain)), p(zr, this).clientId, { use_mtls_endpoint_aliases: p(zr, this).useMtls }, (e4, t2, n2, o2) => {
      n2.set("client_id", t2.client_id);
    }, { [xi]: p(Xr, this) })).serverMetadata();
    return p(Vr, this).set(n, { serverMetadata: e3 }), { serverMetadata: e3 };
  })();
  s2.catch(() => {
  }), p(Gr, this).set(n, s2);
  try {
    const t2 = (await s2).serverMetadata;
    return u(Fr, this, Oc).call(this, t2, e2);
  } finally {
    p(Gr, this).delete(n);
  }
}
async function Oc(e2, t) {
  const n = await u(Fr, this, xc).call(this, e2, void 0, t);
  return m(Lr, this, e2), m(t ? Nr : Jr, this, n), { configuration: n, serverMetadata: e2 };
}
async function Wc(e2, t, n) {
  var o, i2, s2;
  const r2 = (await u(Fr, this, Ec).call(this, t)).configuration;
  if ("audience" in e2 || "resource" in e2) throw new oa("audience and resource parameters are not supported for Token Vault exchanges");
  bc(e2.subjectToken);
  const a2 = new URLSearchParams({ connection: e2.connection, subject_token: e2.subjectToken, subject_token_type: null !== (o = e2.subjectTokenType) && void 0 !== o ? o : Tc, requested_token_type: null !== (i2 = e2.requestedTokenType) && void 0 !== i2 ? i2 : "http://auth0.com/oauth/token-type/federated-connection-access-token" });
  if (e2.loginHint && a2.append("login_hint", e2.loginHint), e2.scope && a2.append("scope", e2.scope), _c(a2, e2.extra), n) {
    var c2;
    const t2 = Ea(null !== (c2 = r2[xi]) && void 0 !== c2 ? c2 : p(Xr, this)), o2 = await u(Fr, this, xc).call(this, r2.serverMetadata(), t2);
    try {
      const e3 = await es(o2, kc, a2), n2 = Ra.fromTokenEndpointResponse(e3), i3 = t2.getCapturedResponse();
      if (!i3) throw new pa();
      return { data: n2, response: i3 };
    } catch (n2) {
      if (n2 instanceof pa) throw n2;
      const o3 = new oa("Failed to exchange token for connection '".concat(e2.connection, "'."), Yr(n2)), i3 = t2.getCapturedResponse();
      throw o3.statusCode = null == i3 ? void 0 : i3.status, o3.headers = i3 ? ma(i3.headers) : void 0, o3;
    }
  }
  const l2 = Ea(null !== (s2 = r2[xi]) && void 0 !== s2 ? s2 : p(Xr, this)), d2 = await u(Fr, this, xc).call(this, r2.serverMetadata(), l2);
  try {
    const e3 = await es(d2, kc, a2);
    return Ra.fromTokenEndpointResponse(e3);
  } catch (t2) {
    const n2 = new oa("Failed to exchange token for connection '".concat(e2.connection, "'."), Yr(t2)), o2 = l2.getCapturedResponse();
    throw n2.statusCode = null == o2 ? void 0 : o2.status, n2.headers = o2 ? ma(o2.headers) : void 0, n2;
  }
}
function Zc(e2, t, n) {
  var o;
  if (n.organization && va(e2.claims, n.organization), n.actorToken) if (null !== (o = e2.claims) && void 0 !== o && o.act) e2.act = e2.claims.act;
  else try {
    e2.act = function(e3) {
      if ("string" != typeof e3) throw new Wo("JWTs must use Compact JWS serialization, JWT must be a string");
      const t2 = e3.split("."), n2 = t2[1], o2 = t2.length;
      if (5 === o2) throw new Wo("Only JWTs using Compact JWS serialization can be decoded");
      if (3 !== o2) throw new Wo("Invalid JWT");
      if (!n2) throw new Wo("JWTs must contain a payload");
      let i2, s2;
      try {
        i2 = Ko(n2);
      } catch (e4) {
        throw new Wo("Failed to base64url decode the payload", { cause: e4 });
      }
      try {
        s2 = JSON.parse(ko.decode(i2));
      } catch (e4) {
        throw new Wo("Failed to parse the decoded payload as JSON", { cause: e4 });
      }
      if (!Xo(s2)) throw new Wo("Invalid JWT Claims Set");
      return s2;
    }(t.access_token).act;
  } catch (e3) {
  }
  return e2;
}
async function jc(e2, t, n) {
  var o;
  const i2 = (await u(Fr, this, Ec).call(this, t)).configuration;
  if (bc(e2.subjectToken), void 0 !== e2.organization && wa(e2.organization), void 0 !== e2.actorToken && void 0 === e2.actorTokenType) throw new oa("actorTokenType is required when actorToken is provided");
  const s2 = new URLSearchParams({ subject_token_type: e2.subjectTokenType, subject_token: e2.subjectToken });
  if (e2.audience && s2.append("audience", e2.audience), e2.scope && s2.append("scope", e2.scope), e2.requestedTokenType && s2.append("requested_token_type", e2.requestedTokenType), e2.organization && s2.append("organization", e2.organization), e2.actorToken && s2.append("actor_token", e2.actorToken), e2.actorTokenType && s2.append("actor_token_type", e2.actorTokenType), _c(s2, e2.extra), n) {
    var r2;
    const t2 = Ea(null !== (r2 = i2[xi]) && void 0 !== r2 ? r2 : p(Xr, this)), o2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), t2);
    let a3, c3, l3;
    try {
      if (c3 = await es(o2, Sc, s2), a3 = Ra.fromTokenEndpointResponse(c3), l3 = t2.getCapturedResponse(), !l3) throw new pa();
    } catch (n2) {
      if (n2 instanceof pa) throw n2;
      const o3 = new oa("Failed to exchange token of type '".concat(e2.subjectTokenType, "'").concat(e2.audience ? " for audience '".concat(e2.audience, "'") : "", "."), Yr(n2)), i3 = t2.getCapturedResponse();
      throw o3.statusCode = null == i3 ? void 0 : i3.status, o3.headers = i3 ? ma(i3.headers) : void 0, o3;
    }
    return u(Fr, this, Zc).call(this, a3, c3, e2), { data: a3, response: l3 };
  }
  const a2 = Ea(null !== (o = i2[xi]) && void 0 !== o ? o : p(Xr, this)), c2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), a2);
  let l2, d2;
  try {
    d2 = await es(c2, Sc, s2), l2 = Ra.fromTokenEndpointResponse(d2);
  } catch (t2) {
    const n2 = new oa("Failed to exchange token of type '".concat(e2.subjectTokenType, "'").concat(e2.audience ? " for audience '".concat(e2.audience, "'") : "", "."), Yr(t2)), o2 = a2.getCapturedResponse();
    throw n2.statusCode = null == o2 ? void 0 : o2.status, n2.headers = o2 ? ma(o2.headers) : void 0, n2;
  }
  return u(Fr, this, Zc).call(this, l2, d2, e2), l2;
}
async function Jc(e2, t, n) {
  var o;
  const i2 = (await u(Fr, this, Ec).call(this, t)).configuration;
  if (n) {
    var s2;
    const t2 = Ea(null !== (s2 = i2[xi]) && void 0 !== s2 ? s2 : p(Xr, this)), n2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), t2);
    try {
      const o2 = await es(n2, "http://auth0.com/oauth/grant-type/passwordless/otp", e2), i3 = Ra.fromTokenEndpointResponse(o2), s3 = t2.getCapturedResponse();
      if (!s3) throw new pa();
      return { data: i3, response: s3 };
    } catch (e3) {
      if (e3 instanceof pa) throw e3;
      const n3 = new Ha("There was an error while trying to request a token.", Yr(e3)), o2 = t2.getCapturedResponse();
      throw n3.statusCode = null == o2 ? void 0 : o2.status, n3.headers = o2 ? ma(o2.headers) : void 0, n3;
    }
  }
  const r2 = Ea(null !== (o = i2[xi]) && void 0 !== o ? o : p(Xr, this)), a2 = await u(Fr, this, xc).call(this, i2.serverMetadata(), r2);
  try {
    const t2 = await es(a2, "http://auth0.com/oauth/grant-type/passwordless/otp", e2);
    return Ra.fromTokenEndpointResponse(t2);
  } catch (e3) {
    const t2 = new Ha("There was an error while trying to request a token.", Yr(e3)), n2 = r2.getCapturedResponse();
    throw t2.statusCode = null == n2 ? void 0 : n2.status, t2.headers = n2 ? ma(n2.headers) : void 0, t2;
  }
}
async function Nc() {
  let e2 = arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
  const t = !!p(zr, this).clientSecret || !!p(zr, this).clientAssertionSigningKey || !!p(zr, this).useMtls;
  return e2 && !t ? (e3, t2, n, o) => {
    n.set("client_id", t2.client_id);
  } : (p(Kr, this) || m(Kr, this, (async () => {
    if (!p(zr, this).clientSecret && !p(zr, this).clientAssertionSigningKey && !p(zr, this).useMtls) throw new da();
    if (p(zr, this).useMtls) return (e4, t2, n, o) => {
      n.set("client_id", t2.client_id);
    };
    let e3 = p(zr, this).clientAssertionSigningKey;
    return !e3 || e3 instanceof CryptoKey || (e3 = await Fs(e3, p(zr, this).clientAssertionSigningAlg || "RS256")), e3 ? function(e4, t2) {
      return un(e4, void 0);
    }(e3) : Ci(p(zr, this).clientSecret);
  })().catch((e3) => {
    throw m(Kr, this, void 0), e3;
  })), p(Kr, this));
}
async function Lc(e2) {
  const t = (await u(Fr, this, Ac).call(this)).configuration, n = tn(), o = await function(e3) {
    return async function(e4) {
      return $t(e4, "codeVerifier"), Vt(await crypto.subtle.digest("SHA-256", Xt(e4)));
    }(e3);
  }(n), i2 = ga(v(v({}, p(zr, this).authorizationParams), null == e2 ? void 0 : e2.authorizationParams)), s2 = new URLSearchParams(v(v({ scope: wc }, i2), {}, { client_id: p(zr, this).clientId, code_challenge: o, code_challenge_method: "S256" }));
  return { authorizationUrl: null != e2 && e2.pushedAuthorizationRequests ? await Di(t, s2) : await Fi(t, s2), codeVerifier: n };
}
var Kc;
var zc;
var Xc;
var Uc = new fc(1e3, 6e4);
var Mc = class _Mc extends O {
  constructor(e2, t) {
    super(e2, t), Object.setPrototypeOf(this, _Mc.prototype);
  }
  static fromPayload(e2) {
    let t = e2.error, n = e2.error_description;
    return new _Mc(t, n);
  }
};
var Vc = class _Vc extends Mc {
  constructor(e2, t) {
    super(e2, t), Object.setPrototypeOf(this, _Vc.prototype);
  }
};
var Gc = class _Gc extends Mc {
  constructor(e2, t) {
    super(e2, t), Object.setPrototypeOf(this, _Gc.prototype);
  }
};
var Hc = class _Hc extends Mc {
  constructor(e2, t) {
    super(e2, t), Object.setPrototypeOf(this, _Hc.prototype);
  }
};
var Fc = class _Fc extends Mc {
  constructor(e2, t) {
    super(e2, t), Object.setPrototypeOf(this, _Fc.prototype);
  }
};
var Dc = class _Dc extends Mc {
  constructor(e2, t) {
    super(e2, t), Object.setPrototypeOf(this, _Dc.prototype);
  }
};
var Yc = class {
  constructor() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : 6e5;
    this.contexts = /* @__PURE__ */ new Map(), this.ttlMs = e2;
  }
  set(e2, t) {
    this.cleanup(), this.contexts.set(e2, Object.assign(Object.assign({}, t), { createdAt: Date.now() }));
  }
  get(e2) {
    const t = this.contexts.get(e2);
    if (t) {
      if (!(Date.now() - t.createdAt > this.ttlMs)) return t;
      this.contexts.delete(e2);
    }
  }
  remove(e2) {
    this.contexts.delete(e2);
  }
  cleanup() {
    const e2 = Date.now();
    for (const n of this.contexts) {
      var t = _(n, 2);
      const o = t[0];
      e2 - t[1].createdAt > this.ttlMs && this.contexts.delete(o);
    }
  }
  get size() {
    return this.contexts.size;
  }
};
var Bc = class {
  constructor(e2, t) {
    this.authJsMfaClient = e2, this.auth0Client = t, this.contextManager = new Yc();
  }
  setMFAAuthDetails(e2, t, n, o) {
    this.contextManager.set(e2, { scope: t, audience: n, mfaRequirements: o });
  }
  async getAuthenticators(e2) {
    var t, n, o;
    const i2 = this.contextManager.get(e2);
    if (!i2) throw new Vc("invalid_request", "MFA context not found for this MFA token");
    const s2 = null === (n = null === (t = i2.mfaRequirements) || void 0 === t ? void 0 : t.challenge) || void 0 === n ? void 0 : n.map((e3) => e3.type);
    try {
      const t2 = await this.authJsMfaClient.listAuthenticators({ mfaToken: e2 });
      return s2 && 0 !== s2.length ? t2.filter((e3) => !!e3.type && s2.includes(e3.type)) : t2;
    } catch (e3) {
      if (e3 instanceof _a) throw new Vc(null === (o = e3.cause) || void 0 === o ? void 0 : o.error, e3.message);
      throw e3;
    }
  }
  async enroll(e2) {
    var t;
    const n = function(e3) {
      const t2 = Pt[e3.factorType];
      return Object.assign(Object.assign(Object.assign({ mfaToken: e3.mfaToken, authenticatorTypes: t2.authenticatorTypes }, t2.oobChannels && { oobChannels: t2.oobChannels }), "phoneNumber" in e3 && { phoneNumber: e3.phoneNumber }), "email" in e3 && { email: e3.email });
    }(e2);
    try {
      return await this.authJsMfaClient.enrollAuthenticator(n);
    } catch (e3) {
      if (e3 instanceof ka) throw new Gc(null === (t = e3.cause) || void 0 === t ? void 0 : t.error, e3.message);
      throw e3;
    }
  }
  async challenge(e2) {
    var t;
    try {
      const t2 = { challengeType: e2.challengeType, mfaToken: e2.mfaToken };
      return e2.authenticatorId && (t2.authenticatorId = e2.authenticatorId), await this.authJsMfaClient.challengeAuthenticator(t2);
    } catch (e3) {
      if (e3 instanceof Ta) throw new Hc(null === (t = e3.cause) || void 0 === t ? void 0 : t.error, e3.message);
      throw e3;
    }
  }
  async getEnrollmentFactors(e2) {
    const t = this.contextManager.get(e2);
    if (!t || !t.mfaRequirements) throw new Dc("mfa_context_not_found", "MFA context not found for this MFA token. Please retry the original request to get a new MFA token.");
    return t.mfaRequirements.enroll && 0 !== t.mfaRequirements.enroll.length ? t.mfaRequirements.enroll : [];
  }
  async verify(e2) {
    const t = this.contextManager.get(e2.mfaToken);
    if (!t) throw new Fc("mfa_context_not_found", "MFA context not found for this MFA token. Please retry the original request to get a new MFA token.");
    const n = function(e3) {
      return "otp" in e3 && e3.otp ? "http://auth0.com/oauth/grant-type/mfa-otp" : "oobCode" in e3 && e3.oobCode ? "http://auth0.com/oauth/grant-type/mfa-oob" : "recoveryCode" in e3 && e3.recoveryCode ? "http://auth0.com/oauth/grant-type/mfa-recovery-code" : void 0;
    }(e2);
    if (!n) throw new Fc("invalid_request", "Unable to determine grant type. Provide one of: otp, oobCode, or recoveryCode.");
    const o = t.scope, i2 = t.audience;
    try {
      const t2 = await this.auth0Client._requestTokenForMfa({ grant_type: n, mfaToken: e2.mfaToken, scope: o, audience: i2, otp: e2.otp, oob_code: e2.oobCode, binding_code: e2.bindingCode, recovery_code: e2.recoveryCode });
      return this.contextManager.remove(e2.mfaToken), t2;
    } catch (e3) {
      if (e3 instanceof Fc) throw new Fc(e3.error, e3.error_description);
      throw e3;
    }
  }
};
var qc = class _qc extends Error {
  constructor(e2, t, n) {
    super(t), this.name = "PasskeyError", this.code = e2, this.cause = n, Object.setPrototypeOf(this, _qc.prototype);
  }
};
var Qc = class {
  constructor(e2, t) {
    Kc.set(this, void 0), zc.set(this, void 0), Xc.set(this, null), a(this, Kc, e2, "f"), a(this, zc, t, "f");
  }
  async signup(e2) {
    if (!window.PublicKeyCredential) throw new qc("passkey_not_supported", "WebAuthn is not supported in this browser.");
    a(this, Xc, null, "f");
    const t = e2.scope, n = e2.audience, o = s(e2, ["scope", "audience"]), i2 = await r(this, Kc, "f").register(o);
    if (i2.verificationRequired && i2.verificationRequired.length > 0) throw a(this, Xc, { authSession: i2.authSession, publicKey: tl(i2.authnParamsPublicKey), verificationRequired: i2.verificationRequired, realm: o.realm, organization: o.organization, scope: t, audience: n }, "f"), new X(i2.verificationRequired);
    const c2 = tl(i2.authnParamsPublicKey), l2 = await navigator.credentials.create({ publicKey: c2 });
    if (!l2) throw new qc("passkey_cancelled", "Passkey creation was cancelled or no credential was returned.");
    const u2 = ol(l2);
    return r(this, zc, "f")._requestTokenForPasskey({ authSession: i2.authSession, credential: u2, realm: o.realm, organization: o.organization, scope: t, audience: n });
  }
  async login(e2) {
    if (!window.PublicKeyCredential) throw new qc("passkey_not_supported", "WebAuthn is not supported in this browser.");
    const t = e2 || {}, n = t.scope, o = t.audience, i2 = s(t, ["scope", "audience"]), a2 = await r(this, Kc, "f").challenge(Object.keys(i2).length > 0 ? i2 : void 0), c2 = nl(a2.authnParamsPublicKey), l2 = await navigator.credentials.get({ publicKey: c2 });
    if (!l2) throw new qc("passkey_cancelled", "Passkey authentication was cancelled or no credential was returned.");
    const u2 = il(l2);
    return r(this, zc, "f")._requestTokenForPasskey({ authSession: a2.authSession, credential: u2, realm: i2.realm, organization: i2.organization, scope: n, audience: o });
  }
  async getSignupChallenge(e2) {
    if (!window.PublicKeyCredential) throw new qc("passkey_not_supported", "WebAuthn is not supported in this browser.");
    const t = await r(this, Kc, "f").register(e2);
    return Object.assign({ authSession: t.authSession, publicKey: tl(t.authnParamsPublicKey) }, t.verificationRequired && { verificationRequired: t.verificationRequired });
  }
  async getLoginChallenge(e2) {
    if (!window.PublicKeyCredential) throw new qc("passkey_not_supported", "WebAuthn is not supported in this browser.");
    const t = await r(this, Kc, "f").challenge(e2);
    return { authSession: t.authSession, publicKey: nl(t.authnParamsPublicKey) };
  }
  async getTokenWithPasskey(e2) {
    if (!window.PublicKeyCredential) throw new qc("passkey_not_supported", "WebAuthn is not supported in this browser.");
    const t = e2.authSession, n = e2.credential, o = e2.realm, i2 = e2.organization, s2 = e2.scope, a2 = e2.audience, c2 = e2.verification, l2 = null != c2 ? c2 : {};
    if (Object.keys(l2).some((e3) => "" === l2[e3])) throw new qc("missing_verification_code", "OTP codes in verification must not be empty.");
    const u2 = n.response;
    let d2;
    if (u2 instanceof AuthenticatorAttestationResponse) d2 = ol(n);
    else {
      if (!(u2 instanceof AuthenticatorAssertionResponse)) throw new qc("passkey_invalid_credential", "The provided credential is not a valid attestation or assertion response.");
      d2 = il(n);
    }
    return r(this, zc, "f")._requestTokenForPasskey({ authSession: t, credential: d2, realm: o, organization: i2, scope: s2, audience: a2, verification: c2 });
  }
  async continueSignup(e2) {
    if (!r(this, Xc, "f")) throw new qc("no_pending_signup", "No pending signup found. Call signup() first and catch PasskeyVerificationRequiredError.");
    const t = r(this, Xc, "f").verificationRequired.filter((t2) => !(null == e2 ? void 0 : e2[t2]));
    if (t.length > 0) throw new qc("missing_verification_code", "Missing OTP code for: ".concat(t.join(", "), ". Pass a code for each identifier in verificationRequired."));
    const n = r(this, Xc, "f");
    a(this, Xc, null, "f");
    const o = n.authSession, i2 = n.publicKey, s2 = n.realm, c2 = n.organization, l2 = n.scope, u2 = n.audience;
    let d2 = n.credential;
    if (!d2) {
      let t2;
      try {
        t2 = await navigator.credentials.create({ publicKey: i2 });
      } catch (e3) {
        throw a(this, Xc, n, "f"), e3;
      }
      if (!t2) throw a(this, Xc, n, "f"), new qc("passkey_cancelled", "Passkey creation was cancelled or no credential was returned.");
      d2 = ol(t2);
    }
    try {
      return await r(this, zc, "f")._requestTokenForPasskey({ authSession: o, credential: d2, realm: s2, organization: c2, scope: l2, audience: u2, verification: e2 });
    } catch (e3) {
      throw e3 instanceof La && e3.isRetryable && a(this, Xc, Object.assign(Object.assign({}, n), { authSession: e3.authSession, verificationRequired: e3.verificationRequired, credential: d2 }), "f"), e3;
    }
  }
};
function $c(e2) {
  const t = new Uint8Array(e2), n = Array.from(t, (e3) => String.fromCharCode(e3)).join("");
  return btoa(n).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function el(e2) {
  const t = e2.replace(/-/g, "+").replace(/_/g, "/"), n = t + "=".repeat((4 - t.length % 4) % 4), o = atob(n), i2 = new Uint8Array(o.length);
  for (let e3 = 0; e3 < o.length; e3++) i2[e3] = o.charCodeAt(e3);
  return i2.buffer;
}
function tl(e2) {
  return Object.assign(Object.assign({}, e2), { challenge: el(e2.challenge), user: Object.assign(Object.assign({}, e2.user), { id: el(e2.user.id) }), pubKeyCredParams: e2.pubKeyCredParams, authenticatorSelection: e2.authenticatorSelection });
}
function nl(e2) {
  return Object.assign(Object.assign({}, e2), { challenge: el(e2.challenge) });
}
function ol(e2) {
  var t;
  const n = e2.response;
  return { id: e2.id, rawId: $c(e2.rawId), type: e2.type, authenticatorAttachment: null !== (t = e2.authenticatorAttachment) && void 0 !== t ? t : void 0, response: { clientDataJSON: $c(n.clientDataJSON), attestationObject: $c(n.attestationObject) }, clientExtensionResults: e2.getClientExtensionResults() };
}
function il(e2) {
  var t;
  const n = e2.response;
  return { id: e2.id, rawId: $c(e2.rawId), type: e2.type, authenticatorAttachment: null !== (t = e2.authenticatorAttachment) && void 0 !== t ? t : void 0, response: { clientDataJSON: $c(n.clientDataJSON), authenticatorData: $c(n.authenticatorData), signature: $c(n.signature), userHandle: n.userHandle ? $c(n.userHandle) : void 0 }, clientExtensionResults: e2.getClientExtensionResults() };
}
function sl(e2) {
  return { get() {
    try {
      const t = window.localStorage.getItem(e2);
      return t ? JSON.parse(t) : null;
    } catch (e3) {
      return null;
    }
  }, set(t) {
    try {
      window.localStorage.setItem(e2, JSON.stringify(t));
    } catch (e3) {
    }
  }, remove() {
    try {
      window.localStorage.removeItem(e2);
    } catch (e3) {
    }
  } };
}
function rl() {
  let e2 = null;
  return { get: () => e2, set: (t) => {
    e2 = t;
  }, remove: () => {
    e2 = null;
  } };
}
Kc = /* @__PURE__ */ new WeakMap(), zc = /* @__PURE__ */ new WeakMap(), Xc = /* @__PURE__ */ new WeakMap();
var al = class {
  constructor(e2, t) {
    this.slots = /* @__PURE__ */ new Map(), this.baseKey = "".concat("@@auth0spajs@@", "::").concat(e2, "::anonymous");
    try {
      this.useLocalStorage = "localStorage" === t && "undefined" != typeof window && !!window.localStorage;
    } catch (e3) {
      this.useLocalStorage = false;
    }
    this.sessionKey = "".concat(this.baseKey, "::").concat("session"), this.sessionStore = this.useLocalStorage ? sl(this.sessionKey) : rl();
    const n = "".concat(this.baseKey, "::").concat("session_expired");
    this.expiredStore = this.useLocalStorage ? sl(n) : rl();
  }
  getStore(e2, t) {
    const n = "".concat(this.baseKey, "::").concat(JSON.stringify([null != e2 ? e2 : "", null != t ? t : ""]));
    return this.slots.has(n) || this.slots.set(n, this.useLocalStorage ? sl(n) : rl()), this.slots.get(n);
  }
  getSessionToken() {
    return this.sessionStore.get();
  }
  setSessionToken(e2) {
    this.sessionStore.set(e2), this.expiredStore.remove();
  }
  isSessionExpired() {
    return !!this.expiredStore.get();
  }
  markSessionExpired() {
    this.expiredStore.set(true);
  }
  removeAll() {
    if (this.sessionStore.remove(), this.expiredStore.remove(), this.slots.forEach((e2) => e2.remove()), this.slots.clear(), this.useLocalStorage) try {
      const e2 = this.baseKey + "::", t = [];
      for (let n = 0; n < window.localStorage.length; n++) {
        const o = window.localStorage.key(n);
        (null == o ? void 0 : o.startsWith(e2)) && t.push(o);
      }
      t.forEach((e3) => window.localStorage.removeItem(e3));
    } catch (e2) {
    }
  }
};
var cl = class {
  constructor(e2, t) {
    let n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "localStorage", o = arguments.length > 3 ? arguments[3] : void 0;
    this.authJsClient = e2, this.clientId = t, this.cache = new al(t, n), this.lockManager = null != o ? o : ve();
  }
  async createSession(e2) {
    const t = await this.authJsClient.createSession(e2);
    return this.cache.setSessionToken(Object.assign({ sessionToken: t.sessionToken }, void 0 !== t.sessionTokenExpiresAt && { sessionTokenExpiresAt: t.sessionTokenExpiresAt })), this.cache.getStore(null == e2 ? void 0 : e2.audience, null == e2 ? void 0 : e2.scope).set(Object.assign({ accessToken: t.accessToken, expiresAt: t.expiresAt }, void 0 !== t.scope && { scope: t.scope })), t;
  }
  async getTokenSilently(e2) {
    const t = this.cache.getStore(null == e2 ? void 0 : e2.audience, null == e2 ? void 0 : e2.scope), n = t.get();
    return n && n.expiresAt - 60 > Date.now() / 1e3 ? n : this.lockManager.runWithLock("anonymous::".concat(this.clientId), 5e3, async () => {
      var n2;
      if (this.cache.isSessionExpired()) throw new cc("session_expired", "The anonymous session has expired. Call createSession() to start a new one.");
      const o = t.get();
      if (o && o.expiresAt - 60 > Date.now() / 1e3) return o;
      const i2 = null === (n2 = this.cache.getSessionToken()) || void 0 === n2 ? void 0 : n2.sessionToken;
      let s2;
      try {
        s2 = await this.authJsClient.getAccessToken(Object.assign(Object.assign({}, e2), { sessionToken: i2 }));
      } catch (e3) {
        throw e3 instanceof cc && ("session_expired" === e3.code || "invalid_session_token" === e3.code) && (this.cache.removeAll(), this.cache.markSessionExpired()), e3;
      }
      return this.cache.getStore(null == e2 ? void 0 : e2.audience, null == e2 ? void 0 : e2.scope).set(Object.assign({ accessToken: s2.accessToken, expiresAt: s2.expiresAt }, void 0 !== s2.scope && { scope: s2.scope })), this.cache.getSessionToken() || this.cache.setSessionToken(Object.assign({ sessionToken: s2.sessionToken }, void 0 !== s2.sessionTokenExpiresAt && { sessionTokenExpiresAt: s2.sessionTokenExpiresAt })), Object.assign({ accessToken: s2.accessToken, expiresAt: s2.expiresAt }, void 0 !== s2.scope && { scope: s2.scope });
    });
  }
  async mintTransferToken() {
    const e2 = this.cache.getSessionToken();
    return (null == e2 ? void 0 : e2.sessionToken) ? this.authJsClient.mintTransferToken(e2.sessionToken) : null;
  }
  async logout() {
    await this.authJsClient.logout(), this.cache.removeAll();
  }
  hasSession() {
    var e2;
    return !!(null === (e2 = this.cache.getSessionToken()) || void 0 === e2 ? void 0 : e2.sessionToken);
  }
  getClaims() {
    return null;
  }
};
var ll = class {
  resolveOnlineAccess(e2) {
    if ("online" !== e2.refreshTokenMode) return false;
    if (true !== e2.useRefreshTokens) throw new W('`refreshTokenMode: "online"` requires the refresh-token grant.', "Set `useRefreshTokens: true`.");
    if (true !== e2.useDpop) throw new W('`refreshTokenMode: "online"` requires DPoP, which is missing or disabled.', "Set `useDpop: true` (DPoP is mandatory for online access).");
    return true;
  }
  warnEnterpriseConnectConfig(e2) {
    var t, n;
    if (true !== e2.enterpriseConnect) return;
    const o = null === (t = e2.authorizationParams) || void 0 === t ? void 0 : t.scope;
    (true === e2.useRefreshTokens || "string" == typeof o && o.includes("offline_access")) && console.warn("Enterprise Connect issues no refresh token; `useRefreshTokens` and `offline_access` in `scope` have no effect."), (null === (n = e2.authorizationParams) || void 0 === n ? void 0 : n.organization) && console.warn("Enterprise Connect resolves the organization from the email domain (Home Realm Discovery); a static `organization` breaks multi-customer setups.");
  }
  constructor(e2) {
    let t, n;
    if (this.userCache = new Fe().enclosedCache, this.defaultOptions = { authorizationParams: { scope: "openid profile email" }, useRefreshTokensFallback: false, useFormData: true, refreshTokenMode: "offline", anonymousSessionsCacheMode: "localStorage" }, this.onlineAccess = this.resolveOnlineAccess(e2), this.warnEnterpriseConnectConfig(e2), this.options = Object.assign(Object.assign(Object.assign({}, this.defaultOptions), e2), { authorizationParams: Object.assign(Object.assign({}, this.defaultOptions.authorizationParams), e2.authorizationParams) }), "undefined" != typeof window && (() => {
      if (!H()) throw new Error("For security reasons, `window.crypto` is required to run `auth0-spa-js`.");
      if (void 0 === H().subtle) throw new Error("\n      auth0-spa-js must run on a secure origin. See https://github.com/auth0/auth0-spa-js/blob/main/FAQ.md#why-do-i-get-auth0-spa-js-must-run-on-a-secure-origin for more information.\n    ");
    })(), this.lockManager = ve(), e2.cache && e2.cacheLocation && console.warn("Both `cache` and `cacheLocation` options have been specified in the Auth0Client configuration; ignoring `cacheLocation` and using `cache`."), e2.cache) n = e2.cache;
    else {
      if (t = e2.cacheLocation || C, !yt(t)) throw new Error('Invalid cache location "'.concat(t, '"'));
      n = yt(t)();
    }
    var o;
    this.httpTimeoutMs = e2.httpTimeoutInSeconds ? 1e3 * e2.httpTimeoutInSeconds : P, this.cookieStorage = false === e2.legacySameSiteCookie ? it : rt, this.orgHintCookieName = (o = this.options.clientId, "auth0.".concat(o, ".organization_hint")), this.isAuthenticatedCookieName = ((e3) => "auth0.".concat(e3, ".is.authenticated"))(this.options.clientId), this.sessionCheckExpiryDays = e2.sessionCheckExpiryDays || 1;
    const i2 = e2.useCookiesForTransactions ? this.cookieStorage : at;
    let s2 = "";
    var r2;
    this.onlineAccess ? s2 = x : this.options.useRefreshTokens && (s2 = "offline_access"), this.scope = function(e3, t2) {
      for (var n2 = arguments.length, o2 = new Array(n2 > 2 ? n2 - 2 : 0), i3 = 2; i3 < n2; i3++) o2[i3 - 2] = arguments[i3];
      if ("object" != typeof e3) return { [A]: Xe(t2, e3, ...o2) };
      let s3 = { [A]: Xe(t2, ...o2) };
      return Object.keys(e3).forEach((n3) => {
        const i4 = e3[n3];
        s3[n3] = Xe(t2, i4, ...o2);
      }), s3;
    }(this.options.authorizationParams.scope, "openid", s2), this.transactionManager = new Ye(i2, this.options.clientId, this.options.cookieDomain), this.nowProvider = this.options.nowProvider || E, this.cacheManager = new De(n, n.allKeys ? void 0 : new pt(n, this.options.clientId), this.nowProvider), this.dpop = this.options.useDpop ? new bt(this.options.clientId) : void 0, this.domainUrl = (r2 = this.options.domain, /^https?:\/\//.test(r2) ? r2 : "https://".concat(r2)), this.tokenIssuer = ((e3, t2) => e3 ? e3.startsWith("https://") ? e3 : "https://".concat(e3, "/") : "".concat(t2, "/"))(this.options.issuer, this.domainUrl);
    const a2 = "".concat(this.domainUrl, "/me/"), c2 = this.createFetcher(Object.assign(Object.assign({}, this.options.useDpop && { dpopNonceId: "__auth0_my_account_api__" }), { getAccessToken: (e3) => {
      var t2;
      return this.getTokenSilently({ authorizationParams: { scope: null === (t2 = null == e3 ? void 0 : e3.scope) || void 0 === t2 ? void 0 : t2.join(" "), audience: a2 }, detailedResponse: true });
    } }));
    this.myAccount = new St(c2, a2), this.authJsClient = new Cc({ domain: this.options.domain, clientId: this.options.clientId }), this.mfa = new Bc(this.authJsClient.mfa, this), this.anonymous = new cl(this.authJsClient.anonymous, this.options.clientId, this.options.anonymousSessionsCacheMode, this.lockManager), this.passkey = new Qc(this.authJsClient.passkey, this), "undefined" != typeof window && window.Worker && this.options.useRefreshTokens && t === C && (this.options.workerUrl ? this.worker = new Worker(this.options.workerUrl) : this.worker = new ht(), this.worker.postMessage({ type: "init", allowedBaseUrl: this.domainUrl }));
  }
  getConfiguration() {
    return Object.freeze({ domain: this.options.domain, clientId: this.options.clientId });
  }
  _url(e2) {
    const t = this.options.auth0Client || I, n = B(t, true), o = encodeURIComponent(btoa(JSON.stringify(n)));
    return "".concat(this.domainUrl).concat(e2, "&auth0Client=").concat(o);
  }
  _authorizeUrl(e2) {
    return this._url("/authorize?".concat(q(e2)));
  }
  async _verifyIdToken(e2, t, n, o) {
    const i2 = await this.nowProvider();
    return ((e3) => {
      if (!e3.id_token) throw new Error("ID token is required but missing");
      const t2 = ((e4) => {
        const t3 = e4.split("."), n3 = _(t3, 3), o3 = n3[0], i4 = n3[1], s2 = n3[2];
        if (3 !== t3.length || !o3 || !i4 || !s2) throw new Error("ID token could not be decoded");
        const r2 = JSON.parse($(i4)), a2 = { __raw: e4 }, c2 = {};
        return Object.keys(r2).forEach((e5) => {
          a2[e5] = r2[e5], qe.includes(e5) || (c2[e5] = r2[e5]);
        }), { encoded: { header: o3, payload: i4, signature: s2 }, header: JSON.parse($(o3)), claims: a2, user: c2 };
      })(e3.id_token);
      if (!t2.claims.iss) throw new Error("Issuer (iss) claim must be a string present in the ID token");
      if (t2.claims.iss !== e3.iss) throw new Error('Issuer (iss) claim mismatch in the ID token; expected "'.concat(e3.iss, '", found "').concat(t2.claims.iss, '"'));
      if (!t2.user.sub) throw new Error("Subject (sub) claim must be a string present in the ID token");
      if ("RS256" !== t2.header.alg) throw new Error('Signature algorithm of "'.concat(t2.header.alg, '" is not supported. Expected the ID token to be signed with "RS256".'));
      if (!t2.claims.aud || "string" != typeof t2.claims.aud && !Array.isArray(t2.claims.aud)) throw new Error("Audience (aud) claim must be a string or array of strings present in the ID token");
      if (Array.isArray(t2.claims.aud)) {
        if (!t2.claims.aud.includes(e3.aud)) throw new Error('Audience (aud) claim mismatch in the ID token; expected "'.concat(e3.aud, '" but was not one of "').concat(t2.claims.aud.join(", "), '"'));
        if (t2.claims.aud.length > 1) {
          if (!t2.claims.azp) throw new Error("Authorized Party (azp) claim must be a string present in the ID token when Audience (aud) claim has multiple values");
          if (t2.claims.azp !== e3.aud) throw new Error('Authorized Party (azp) claim mismatch in the ID token; expected "'.concat(e3.aud, '", found "').concat(t2.claims.azp, '"'));
        }
      } else if (t2.claims.aud !== e3.aud) throw new Error('Audience (aud) claim mismatch in the ID token; expected "'.concat(e3.aud, '" but found "').concat(t2.claims.aud, '"'));
      if (e3.nonce) {
        if (!t2.claims.nonce) throw new Error("Nonce (nonce) claim must be a string present in the ID token");
        if (t2.claims.nonce !== e3.nonce) throw new Error('Nonce (nonce) claim mismatch in the ID token; expected "'.concat(e3.nonce, '", found "').concat(t2.claims.nonce, '"'));
      }
      if (null != e3.max_age && !Be(t2.claims.auth_time)) throw new Error("Authentication Time (auth_time) claim must be a number present in the ID token when Max Age (max_age) is specified");
      if (null == t2.claims.exp || !Be(t2.claims.exp)) throw new Error("Expiration Time (exp) claim must be a number present in the ID token");
      if (!Be(t2.claims.iat)) throw new Error("Issued At (iat) claim must be a number present in the ID token");
      const n2 = e3.leeway || 60, o2 = new Date(e3.now || Date.now()), i3 = /* @__PURE__ */ new Date(0);
      if (i3.setUTCSeconds(t2.claims.exp + n2), o2 > i3) throw new Error("Expiration Time (exp) claim error in the ID token; current time (".concat(o2, ") is after expiration time (").concat(i3, ")"));
      if (null != t2.claims.nbf && Be(t2.claims.nbf)) {
        const e4 = /* @__PURE__ */ new Date(0);
        if (e4.setUTCSeconds(t2.claims.nbf - n2), o2 < e4) throw new Error("Not Before time (nbf) claim in the ID token indicates that this token can't be used just yet. Current time (".concat(o2, ") is before ").concat(e4));
      }
      if (null != t2.claims.auth_time && Be(t2.claims.auth_time)) {
        const i4 = /* @__PURE__ */ new Date(0);
        if (i4.setUTCSeconds(parseInt(t2.claims.auth_time) + e3.max_age + n2), o2 > i4) throw new Error("Authentication Time (auth_time) claim in the ID token indicates that too much time has passed since the last end-user authentication. Current time (".concat(o2, ") is after last auth at ").concat(i4));
      }
      if (e3.organization) {
        const n3 = e3.organization.trim();
        if (n3.startsWith("org_")) {
          const e4 = n3;
          if (!t2.claims.org_id) throw new Error("Organization ID (org_id) claim must be a string present in the ID token");
          if (e4 !== t2.claims.org_id) throw new Error('Organization ID (org_id) claim mismatch in the ID token; expected "'.concat(e4, '", found "').concat(t2.claims.org_id, '"'));
        } else {
          const e4 = n3.toLowerCase();
          if (!t2.claims.org_name) throw new Error("Organization Name (org_name) claim must be a string present in the ID token");
          if (e4 !== t2.claims.org_name) throw new Error('Organization Name (org_name) claim mismatch in the ID token; expected "'.concat(e4, '", found "').concat(t2.claims.org_name, '"'));
        }
      }
      return t2;
    })({ iss: this.tokenIssuer, aud: this.options.clientId, id_token: e2, nonce: t, organization: n, leeway: this.options.leeway, max_age: te(null != o ? o : this.options.authorizationParams.max_age), now: i2 });
  }
  _processOrgHint(e2) {
    e2 ? this.cookieStorage.save(this.orgHintCookieName, e2, { daysUntilExpire: this.sessionCheckExpiryDays, cookieDomain: this.options.cookieDomain }) : this.cookieStorage.remove(this.orgHintCookieName, { cookieDomain: this.options.cookieDomain });
  }
  _extractSessionTransferToken(e2) {
    return new URLSearchParams(window.location.search).get(e2) || void 0;
  }
  _clearSessionTransferTokenFromUrl(e2) {
    try {
      const t = new URL(window.location.href);
      t.searchParams.has(e2) && (t.searchParams.delete(e2), window.history.replaceState({}, "", t.toString()));
    } catch (e3) {
    }
  }
  _applySessionTransferToken(e2) {
    const t = this.options.sessionTransferTokenQueryParamName;
    if (!t || e2.session_transfer_token) return e2;
    const n = this._extractSessionTransferToken(t);
    return n ? (this._clearSessionTransferTokenFromUrl(t), Object.assign(Object.assign({}, e2), { session_transfer_token: n })) : e2;
  }
  async _applyAnonTransferToken(e2) {
    const t = await this.anonymous.mintTransferToken();
    return t ? Object.assign(Object.assign({}, e2), { anon_transfer_token: t }) : e2;
  }
  async _prepareAuthorizeUrl(e2, t, n) {
    var o;
    const i2 = D(F()), s2 = D(F()), r2 = F(), a2 = await Q(r2), c2 = ee(a2), l2 = await (null === (o = this.dpop) || void 0 === o ? void 0 : o.calculateThumbprint()), u2 = ((e3, t2, n2, o2, i3, s3, r3, a3, c3) => Object.assign(Object.assign(Object.assign({ client_id: e3.clientId }, e3.authorizationParams), n2), { scope: Ue(t2, n2.scope, n2.audience), response_type: "code", response_mode: a3 || "query", state: o2, nonce: i3, redirect_uri: r3 || e3.authorizationParams.redirect_uri, code_challenge: s3, code_challenge_method: "S256", dpop_jkt: c3 }))(this.options, this.scope, e2, i2, s2, c2, e2.redirect_uri || this.options.authorizationParams.redirect_uri || n, null == t ? void 0 : t.response_mode, l2), d2 = this._authorizeUrl(u2);
    return { nonce: s2, code_verifier: r2, scope: u2.scope, audience: u2.audience || A, redirect_uri: u2.redirect_uri, state: i2, url: d2, max_age: u2.max_age };
  }
  async loginWithPopup(e2, t) {
    var n;
    if (e2 = e2 || {}, !(t = t || {}).popup && (t.popup = ((e3) => {
      const t2 = window.screenX + (window.innerWidth - 400) / 2, n2 = window.screenY + (window.innerHeight - 600) / 2;
      return window.open("", "auth0:authorize:popup", "left=".concat(t2, ",top=").concat(n2, ",width=").concat(400, ",height=").concat(600, ",resizable,scrollbars=yes,status=1"));
    })(), !t.popup)) throw new K();
    const o = await this._applyAnonTransferToken(this._applySessionTransferToken(e2.authorizationParams || {})), i2 = await this._prepareAuthorizeUrl(o, { response_mode: "web_message" }, window.location.origin);
    t.popup.location.href = i2.url;
    const s2 = await ((e3, t2) => new Promise((n2, o2) => {
      let i3;
      const s3 = setInterval(() => {
        e3.popup && e3.popup.closed && (clearInterval(s3), clearTimeout(r3), window.removeEventListener("message", i3, false), o2(new L(e3.popup)));
      }, 1e3), r3 = setTimeout(() => {
        clearInterval(s3), o2(new N(e3.popup)), window.removeEventListener("message", i3, false);
      }, 1e3 * (e3.timeoutInSeconds || 60));
      i3 = function(a2) {
        if (a2.origin === t2 && a2.data && "authorization_response" === a2.data.type) {
          if (clearTimeout(r3), clearInterval(s3), window.removeEventListener("message", i3, false), false !== e3.closePopup && e3.popup.close(), a2.data.response.error) return o2(O.fromPayload(a2.data.response));
          n2(a2.data.response);
        }
      }, window.addEventListener("message", i3);
    }))(Object.assign(Object.assign({}, t), { timeoutInSeconds: t.timeoutInSeconds || this.options.authorizeTimeoutInSeconds || 60 }), new URL(i2.url).origin);
    if (i2.state !== s2.state) throw new O("state_mismatch", "Invalid state");
    const r2 = (null === (n = e2.authorizationParams) || void 0 === n ? void 0 : n.organization) || this.options.authorizationParams.organization;
    await this._requestToken({ audience: i2.audience, scope: i2.scope, code_verifier: i2.code_verifier, grant_type: "authorization_code", code: s2.code, redirect_uri: i2.redirect_uri }, { nonceIn: i2.nonce, organization: r2, max_age: i2.max_age });
  }
  async getUser() {
    var e2;
    if (await this._isSessionCeilingReached()) return;
    const t = await this._getIdTokenFromCache();
    return null === (e2 = null == t ? void 0 : t.decodedToken) || void 0 === e2 ? void 0 : e2.user;
  }
  async getIdTokenClaims() {
    var e2;
    if (await this._isSessionCeilingReached()) return;
    const t = await this._getIdTokenFromCache();
    return null === (e2 = null == t ? void 0 : t.decodedToken) || void 0 === e2 ? void 0 : e2.claims;
  }
  async loginWithRedirect() {
    var e2;
    const t = gt(arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {}), n = t.openUrl, o = t.fragment, i2 = t.appState, r2 = s(t, ["openUrl", "fragment", "appState"]), a2 = (null === (e2 = r2.authorizationParams) || void 0 === e2 ? void 0 : e2.organization) || this.options.authorizationParams.organization, c2 = await this._applyAnonTransferToken(this._applySessionTransferToken(r2.authorizationParams || {})), l2 = await this._prepareAuthorizeUrl(c2), u2 = l2.url, d2 = s(l2, ["url"]);
    this.transactionManager.create(Object.assign(Object.assign(Object.assign({}, d2), { appState: i2, response_type: lt.Code }), a2 && { organization: a2 }));
    const h2 = o ? "".concat(u2, "#").concat(o) : u2;
    n ? await n(h2) : window.location.assign(h2);
  }
  async handleRedirectCallback() {
    const e2 = (arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : window.location.href).split("?").slice(1);
    if (0 === e2.length) throw new Error("There are no query params available for parsing.");
    const t = this.transactionManager.get();
    if (!t) throw new O("missing_transaction", "Invalid state");
    this.transactionManager.remove();
    const n = ((e3) => {
      e3.indexOf("#") > -1 && (e3 = e3.substring(0, e3.indexOf("#")));
      const t2 = new URLSearchParams(e3);
      return { state: t2.get("state"), code: t2.get("code") || void 0, connect_code: t2.get("connect_code") || void 0, error: t2.get("error") || void 0, error_description: t2.get("error_description") || void 0 };
    })(e2.join(""));
    return t.response_type === lt.ConnectCode ? this._handleConnectAccountRedirectCallback(n, t) : this._handleLoginRedirectCallback(n, t);
  }
  async _handleLoginRedirectCallback(e2, t) {
    const n = e2.code, o = e2.state, i2 = e2.error, s2 = e2.error_description;
    if (i2) throw new Z(i2, s2 || i2, o, t.appState);
    if (!t.code_verifier || t.state && t.state !== o) throw new O("state_mismatch", "Invalid state");
    const r2 = t.organization, a2 = t.nonce, c2 = t.redirect_uri;
    return await this._requestToken(Object.assign({ audience: t.audience, scope: t.scope, code_verifier: t.code_verifier, grant_type: "authorization_code", code: n }, c2 ? { redirect_uri: c2 } : {}), { nonceIn: a2, organization: r2, max_age: t.max_age }), { appState: t.appState, response_type: lt.Code };
  }
  async _handleConnectAccountRedirectCallback(e2, t) {
    const n = e2.connect_code, o = e2.state, i2 = e2.error, s2 = e2.error_description;
    if (i2) throw new j(i2, s2 || i2, t.connection, o, t.appState);
    if (!n) throw new O("missing_connect_code", "Missing connect code");
    if (!(t.code_verifier && t.state && t.auth_session && t.redirect_uri && t.state === o)) throw new O("state_mismatch", "Invalid state");
    const r2 = await this.myAccount.completeAccount({ auth_session: t.auth_session, connect_code: n, redirect_uri: t.redirect_uri, code_verifier: t.code_verifier });
    return Object.assign(Object.assign({}, r2), { appState: t.appState, response_type: lt.ConnectCode });
  }
  async _maybeCreateAnonymousSession() {
    if (this.options.createAnonymousSessionOnFailedSilentAuth) {
      if (this.anonymous.hasSession()) return;
      try {
        await this.anonymous.getTokenSilently();
      } catch (e2) {
        console.debug("[auth0-spa-js] Anonymous session creation failed", e2);
      }
    }
  }
  async checkSession(e2) {
    if (!this.cookieStorage.get(this.isAuthenticatedCookieName)) {
      if (!this.cookieStorage.get(ft)) return void await this._maybeCreateAnonymousSession();
      this.cookieStorage.save(this.isAuthenticatedCookieName, true, { daysUntilExpire: this.sessionCheckExpiryDays, cookieDomain: this.options.cookieDomain }), this.cookieStorage.remove(ft);
    }
    try {
      await this.getTokenSilently(e2);
    } catch (e3) {
      e3 instanceof O && "login_required" === e3.error && e3.error_description !== R && await this._maybeCreateAnonymousSession();
    }
  }
  async getTokenSilently() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
    var t, n;
    const o = Object.assign(Object.assign({ cacheMode: "on" }, e2), { authorizationParams: Object.assign(Object.assign(Object.assign({}, this.options.authorizationParams), e2.authorizationParams), { scope: Ue(this.scope, null === (t = e2.authorizationParams) || void 0 === t ? void 0 : t.scope, (null === (n = e2.authorizationParams) || void 0 === n ? void 0 : n.audience) || this.options.authorizationParams.audience) }) }), i2 = await ((e3, t2) => {
      let n2 = be[t2];
      return n2 || (n2 = e3().finally(() => {
        delete be[t2], n2 = null;
      }), be[t2] = n2), n2;
    })(() => this._getTokenSilently(o), "".concat(this.options.clientId, "::").concat(o.authorizationParams.audience, "::").concat(o.authorizationParams.scope, "::").concat(o.cacheMode));
    return e2.detailedResponse ? i2 : null == i2 ? void 0 : i2.access_token;
  }
  async _getTokenSilently(e2) {
    const t = e2.cacheMode, n = s(e2, ["cacheMode"]);
    if (await this._isSessionCeilingReached()) return;
    if ("off" !== t) {
      const e3 = await this._getEntryFromCache({ scope: n.authorizationParams.scope, audience: n.authorizationParams.audience || A, clientId: this.options.clientId, cacheMode: t });
      if (e3) return e3;
    }
    if ("cache-only" === t) return;
    const o = (i2 = this.options.clientId, r2 = n.authorizationParams.audience || "default", "".concat("auth0.lock.getTokenSilently", ".").concat(i2, ".").concat(r2));
    var i2, r2;
    try {
      return await this.lockManager.runWithLock(o, 5e3, async () => {
        if ("off" !== t) {
          const e4 = await this._getEntryFromCache({ scope: n.authorizationParams.scope, audience: n.authorizationParams.audience || A, clientId: this.options.clientId });
          if (e4) return e4;
        }
        const e3 = this.options.useRefreshTokens ? await this._getTokenUsingRefreshToken(n) : await this._getTokenFromIFrame(n), o2 = e3.id_token, i3 = e3.token_type, s2 = e3.access_token, r3 = e3.oauthTokenScope, a2 = e3.expires_in;
        return Object.assign(Object.assign({ id_token: o2, token_type: i3, access_token: s2 }, r3 ? { scope: r3 } : null), { expires_in: a2 });
      });
    } catch (e3) {
      if (this._isInteractiveError(e3) && "popup" === this.options.interactiveErrorHandler) return await this._handleInteractiveErrorWithPopup(n);
      throw e3;
    }
  }
  _isInteractiveError(e2) {
    return e2 instanceof z || e2 instanceof O && this._isIframeMfaError(e2);
  }
  _isIframeMfaError(e2) {
    return "login_required" === e2.error && e2.error_description === R;
  }
  async _handleInteractiveErrorWithPopup(e2) {
    try {
      await this.loginWithPopup({ authorizationParams: e2.authorizationParams });
      const t = await this._getEntryFromCache({ scope: e2.authorizationParams.scope, audience: e2.authorizationParams.audience || A, clientId: this.options.clientId });
      if (!t) throw new O("interactive_handler_cache_miss", "Token not found in cache after interactive authentication");
      return t;
    } catch (e3) {
      throw e3;
    }
  }
  async getTokenWithPopup() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {}, t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
    var n, o;
    const i2 = Object.assign(Object.assign({}, e2), { authorizationParams: Object.assign(Object.assign(Object.assign({}, this.options.authorizationParams), e2.authorizationParams), { scope: Ue(this.scope, null === (n = e2.authorizationParams) || void 0 === n ? void 0 : n.scope, (null === (o = e2.authorizationParams) || void 0 === o ? void 0 : o.audience) || this.options.authorizationParams.audience) }) });
    return t = Object.assign(Object.assign({}, T), t), await this.loginWithPopup(i2, t), (await this.cacheManager.get(new Ge({ scope: i2.authorizationParams.scope, audience: i2.authorizationParams.audience || A, clientId: this.options.clientId }), void 0, this.options.useMrrt)).access_token;
  }
  async isAuthenticated() {
    return !!await this.getUser();
  }
  _buildLogoutUrl(e2) {
    null !== e2.clientId ? e2.clientId = e2.clientId || this.options.clientId : delete e2.clientId;
    const t = e2.logoutParams || {}, n = t.federated, o = s(t, ["federated"]), i2 = n ? "&federated" : "";
    return this._url("/v2/logout?".concat(q(Object.assign({ clientId: e2.clientId }, o)))) + i2;
  }
  async revokeRefreshToken() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
    if (!this.options.useRefreshTokens) return;
    const t = e2.audience || this.options.authorizationParams.audience || A, n = await this.cacheManager.getRefreshTokensByAudience(t, this.options.clientId);
    await async function(e3, t2) {
      let n2 = e3.auth0Client, o = e3.useFormData, i2 = e3.refreshTokens, s2 = e3.audience, r2 = e3.client_id, a2 = e3.onRefreshTokenRevoked;
      const c2 = e3.timeout || P, l2 = "refresh_token", u2 = "".concat(e3.baseUrl, "/oauth/revoke"), d2 = { "Content-Type": o ? "application/x-www-form-urlencoded" : "application/json", "Auth0-Client": btoa(JSON.stringify(B(n2 || I))) };
      if (t2) {
        const n3 = { client_id: r2, token_type_hint: l2 }, i3 = o ? q(n3) : JSON.stringify(n3);
        try {
          return await Je({ type: "revoke", timeout: c2, fetchUrl: u2, fetchOptions: { method: "POST", body: i3, headers: d2 }, useFormData: o, auth: { audience: null != s2 ? s2 : A } }, t2);
        } catch (e4) {
          throw new O("revoke_error", e4.message);
        }
      }
      for (const t3 of i2) {
        const n3 = { client_id: r2, token_type_hint: l2, token: t3 }, i3 = o ? q(n3) : JSON.stringify(n3), s3 = await Ne(u2, { method: "POST", body: i3, headers: d2 }, c2);
        if (!s3.ok) {
          let t4, n4;
          try {
            var h2 = JSON.parse(await s3.text());
            t4 = h2.error, n4 = h2.error_description;
          } catch (e4) {
          }
          throw new O(t4 || "revoke_error", n4 || "HTTP error ".concat(s3.status));
        }
        await (null == a2 ? void 0 : a2(t3));
      }
    }({ baseUrl: this.domainUrl, timeout: this.httpTimeoutMs, auth0Client: this.options.auth0Client, useFormData: this.options.useFormData, client_id: this.options.clientId, refreshTokens: n, audience: t, onRefreshTokenRevoked: (e3) => this.cacheManager.stripRefreshToken(e3) }, this.worker), this.onlineAccess && await this._clearLocalSession();
  }
  async logout() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
    var t;
    this.options.enterpriseConnect && true !== (null === (t = e2.logoutParams) || void 0 === t ? void 0 : t.federated) && console.warn("Enterprise Connect logout without `federated: true` leaves the enterprise IdP session alive; the next login may silently reuse the previous user.");
    const n = gt(e2), o = n.openUrl, i2 = s(n, ["openUrl"]);
    await this._clearLocalSession(e2.clientId);
    const r2 = this._buildLogoutUrl(i2);
    o ? await o(r2) : false !== o && window.location.assign(r2);
  }
  async _getTokenFromIFrame(e2) {
    const t = (n = this.options.clientId, "".concat("auth0.lock.getTokenFromIFrame", ".").concat(n));
    var n;
    try {
      return await this.lockManager.runWithLock(t, 5e3, async () => {
        const t2 = Object.assign(Object.assign({}, e2.authorizationParams), { prompt: "none" }), n2 = this.cookieStorage.get(this.orgHintCookieName);
        n2 && !t2.organization && (t2.organization = n2);
        const o = await this._prepareAuthorizeUrl(t2, { response_mode: "web_message" }, window.location.origin), i2 = o.url, s2 = o.state, r2 = o.nonce, a2 = o.code_verifier, c2 = o.redirect_uri, l2 = o.scope, u2 = o.audience, d2 = o.max_age;
        if (window.crossOriginIsolated) throw new O("login_required", "The application is running in a Cross-Origin Isolated context, silently retrieving a token without refresh token is not possible.");
        const h2 = e2.timeoutInSeconds || this.options.authorizeTimeoutInSeconds;
        let p2;
        try {
          p2 = new URL(this.domainUrl).origin;
        } catch (e3) {
          p2 = this.domainUrl;
        }
        const f2 = await function(e3, t3) {
          let n3 = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 60;
          return new Promise((o2, i3) => {
            const s3 = window.document.createElement("iframe");
            s3.setAttribute("width", "0"), s3.setAttribute("height", "0"), s3.style.display = "none";
            const r3 = () => {
              window.document.body.contains(s3) && (window.document.body.removeChild(s3), window.removeEventListener("message", a3, false));
            };
            let a3;
            const c3 = setTimeout(() => {
              i3(new J()), r3();
            }, 1e3 * n3);
            a3 = function(e4) {
              if (e4.origin != t3) return;
              if (!e4.data || "authorization_response" !== e4.data.type) return;
              const n4 = e4.source;
              n4 && n4.close(), e4.data.response.error ? i3(O.fromPayload(e4.data.response)) : o2(e4.data.response), clearTimeout(c3), window.removeEventListener("message", a3, false), setTimeout(r3, 2e3);
            }, window.addEventListener("message", a3, false), window.document.body.appendChild(s3), s3.setAttribute("src", e3);
          });
        }(i2, p2, h2);
        if (s2 !== f2.state) throw new O("state_mismatch", "Invalid state");
        const m2 = await this._requestToken(Object.assign(Object.assign({}, e2.authorizationParams), { code_verifier: a2, code: f2.code, grant_type: "authorization_code", redirect_uri: c2, timeout: e2.authorizationParams.timeout || this.httpTimeoutMs }), { nonceIn: r2, organization: t2.organization, max_age: d2 });
        return Object.assign(Object.assign({}, m2), { scope: l2, oauthTokenScope: m2.scope, audience: u2 });
      });
    } catch (e3) {
      throw "login_required" === e3.error && (e3 instanceof O && this._isIframeMfaError(e3) && "popup" === this.options.interactiveErrorHandler || this.logout({ openUrl: false })), e3;
    }
  }
  async _getTokenUsingRefreshToken(e2) {
    const t = await this.cacheManager.get(new Ge({ scope: e2.authorizationParams.scope, audience: e2.authorizationParams.audience || A, clientId: this.options.clientId }), void 0, this.options.useMrrt);
    if (!(t && t.refresh_token || this.worker)) {
      if (this.options.useRefreshTokensFallback) return await this._getTokenFromIFrame(e2);
      throw new U(e2.authorizationParams.audience || A, e2.authorizationParams.scope);
    }
    const n = e2.authorizationParams.redirect_uri || this.options.authorizationParams.redirect_uri || window.location.origin, o = "number" == typeof e2.timeoutInSeconds ? 1e3 * e2.timeoutInSeconds : null, i2 = ((e3, t2, n2, o2) => {
      var i3;
      if (e3 && n2 && o2) {
        if (t2.audience !== n2) return t2.scope;
        const e4 = o2.split(" "), s3 = (null === (i3 = t2.scope) || void 0 === i3 ? void 0 : i3.split(" ")) || [], r3 = s3.every((t3) => e4.includes(t3));
        return e4.length >= s3.length && r3 ? o2 : t2.scope;
      }
      return t2.scope;
    })(this.options.useMrrt, e2.authorizationParams, null == t ? void 0 : t.audience, null == t ? void 0 : t.scope);
    try {
      const l2 = await this._requestToken(Object.assign(Object.assign(Object.assign({}, e2.authorizationParams), { grant_type: "refresh_token", refresh_token: t && t.refresh_token, redirect_uri: n }), o && { timeout: o }), { scopesToRequest: i2 });
      if (await this._propagateRotatedRefreshToken(null == t ? void 0 : t.refresh_token, l2.refresh_token), this.options.useMrrt && (s2 = null == t ? void 0 : t.audience, r2 = null == t ? void 0 : t.scope, a2 = e2.authorizationParams.audience, c2 = e2.authorizationParams.scope, s2 !== a2 || !((e3, t2) => {
        const n2 = (null == t2 ? void 0 : t2.split(" ")) || [];
        return ((null == e3 ? void 0 : e3.split(" ")) || []).every((e4) => n2.includes(e4));
      })(c2, r2))) {
        const t2 = ((e3, t3, n2) => {
          const o2 = (null == e3 ? void 0 : e3.split(" ")) || [], i3 = n2 ? o2.filter((e4) => e4 !== x) : o2, s3 = (null == t3 ? void 0 : t3.split(" ")) || [];
          return i3.filter((e4) => -1 == s3.indexOf(e4)).join(",");
        })(i2, l2.scope, this.onlineAccess);
        if (t2) {
          if (this.options.useRefreshTokensFallback) return await this._getTokenFromIFrame(e2);
          throw await this.cacheManager.remove(this.options.clientId, e2.authorizationParams.audience || A, e2.authorizationParams.scope), new M(e2.authorizationParams.audience || "default", t2);
        }
      }
      return Object.assign(Object.assign({}, l2), { scope: e2.authorizationParams.scope, oauthTokenScope: l2.scope, audience: e2.authorizationParams.audience || A });
    } catch (t2) {
      if (t2.message) {
        if (t2.message.includes("user is blocked")) throw await this.logout({ openUrl: false }), t2;
        if ((t2.message.includes("Missing Refresh Token") || t2.message.includes("invalid refresh token")) && this.options.useRefreshTokensFallback) return await this._getTokenFromIFrame(e2);
      }
      throw t2;
    }
    var s2, r2, a2, c2;
  }
  async _propagateRotatedRefreshToken(e2, t) {
    !this.onlineAccess && t && e2 && await this.cacheManager.updateEntry(e2, t, this.options.clientId, this.options.useMrrt);
  }
  async _saveEntryInCache(e2) {
    const t = e2.decodedToken.claims, n = t.session_expiry, o = t.iat;
    if (void 0 !== n) {
      if ("number" != typeof n) throw new O("invalid_token", "Invalid session_expiry: value must be a number.");
      if (n >= 1e10) throw new O("invalid_token", "Invalid session_expiry: value appears to be in milliseconds; expected a Unix timestamp in seconds.");
      if (void 0 === o || n <= o) throw new O("invalid_token", "Invalid session_expiry: session ceiling is before or at the token issue time.");
    }
    const i2 = e2.id_token, r2 = e2.decodedToken, a2 = s(e2, ["id_token", "decodedToken"]);
    this.userCache.set(Ve, { id_token: i2, decodedToken: r2 }), await this.cacheManager.setIdToken(this.options.clientId, e2.id_token, e2.decodedToken), await this.cacheManager.set(a2);
  }
  async _clearLocalSession() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : this.options.clientId;
    var t;
    null === e2 ? await this.cacheManager.clear() : await this.cacheManager.clear(e2), this.cookieStorage.remove(this.orgHintCookieName, { cookieDomain: this.options.cookieDomain }), this.cookieStorage.remove(this.isAuthenticatedCookieName, { cookieDomain: this.options.cookieDomain }), this.userCache.remove(Ve);
    try {
      await (null === (t = this.dpop) || void 0 === t ? void 0 : t.clear());
    } catch (e3) {
    }
    if (this.worker) try {
      await Je({ type: "clear" }, this.worker);
    } catch (e3) {
    }
  }
  async _isSessionCeilingReached() {
    var e2, t;
    const n = this.userCache.get(Ve), o = null != n ? n : await this.cacheManager.getIdToken(new Ge({ clientId: this.options.clientId })), i2 = null === (t = null === (e2 = null == o ? void 0 : o.decodedToken) || void 0 === e2 ? void 0 : e2.claims) || void 0 === t ? void 0 : t.session_expiry;
    if (void 0 === i2) return false;
    const s2 = await this.nowProvider();
    return Math.floor(s2 / 1e3) >= i2 - 30 && (await this._clearLocalSession(), true);
  }
  async _getIdTokenFromCache() {
    const e2 = this.options.authorizationParams.audience || A, t = this.scope[e2], n = await this.cacheManager.getIdToken(new Ge({ clientId: this.options.clientId, audience: e2, scope: t })), o = this.userCache.get(Ve);
    return n && n.id_token === (null == o ? void 0 : o.id_token) ? o : (this.userCache.set(Ve, n), n);
  }
  async _getEntryFromCache(e2) {
    let t = e2.scope, n = e2.audience, o = e2.clientId, i2 = e2.cacheMode;
    const s2 = await this.cacheManager.get(new Ge({ scope: t, audience: n, clientId: o }), 60, this.options.useMrrt, i2);
    if (s2 && s2.access_token) {
      const e3 = s2.token_type, t2 = s2.access_token, n2 = s2.oauthTokenScope, o2 = s2.expires_in, i3 = await this._getIdTokenFromCache();
      return i3 && Object.assign(Object.assign({ id_token: i3.id_token, token_type: e3 || "Bearer", access_token: t2 }, n2 ? { scope: n2 } : null), { expires_in: o2 });
    }
  }
  _storeMfaContext(e2, t, n) {
    e2 instanceof z && this.mfa.setMFAAuthDetails(e2.mfa_token, t, n, e2.mfa_requirements);
  }
  async _requestToken(e2, t) {
    var n, o, i2, s2, r2, a2;
    const c2 = t || {}, l2 = c2.nonceIn, u2 = c2.organization, d2 = c2.scopesToRequest, h2 = c2.max_age;
    try {
      const t2 = await ze(Object.assign(Object.assign({ baseUrl: this.domainUrl, client_id: this.options.clientId, auth0Client: this.options.auth0Client, useFormData: this.options.useFormData, timeout: this.httpTimeoutMs, useMrrt: this.options.useMrrt, dpop: this.dpop, preserveRefreshToken: this.onlineAccess }, e2), { scope: d2 || e2.scope }), this.worker);
      let c3 = await this._verifyIdToken(t2.id_token, l2, u2, h2);
      if ("authorization_code" === e2.grant_type) {
        const e3 = await this._getIdTokenFromCache();
        (null === (o = null === (n = null == e3 ? void 0 : e3.decodedToken) || void 0 === n ? void 0 : n.claims) || void 0 === o ? void 0 : o.sub) && e3.decodedToken.claims.sub !== c3.claims.sub && (await this.cacheManager.clear(this.options.clientId), this.userCache.remove(Ve));
      }
      if ("authorization_code" !== e2.grant_type) {
        const e3 = await this._getIdTokenFromCache(), t3 = null === (s2 = null === (i2 = null == e3 ? void 0 : e3.decodedToken) || void 0 === i2 ? void 0 : i2.claims) || void 0 === s2 ? void 0 : s2.session_expiry;
        void 0 !== t3 && (c3 = Object.assign(Object.assign({}, c3), { claims: Object.assign(Object.assign({}, c3.claims), { session_expiry: t3 }) }));
      }
      return !t2.refresh_token && this.onlineAccess && (t2.refresh_token = null !== (r2 = e2.refresh_token) && void 0 !== r2 ? r2 : null === (a2 = await this.cacheManager.get(new Ge({ scope: d2 || e2.scope, audience: e2.audience || A, clientId: this.options.clientId }), void 0, this.options.useMrrt)) || void 0 === a2 ? void 0 : a2.refresh_token), await this._saveEntryInCache(Object.assign(Object.assign(Object.assign(Object.assign({}, t2), { decodedToken: c3, scope: e2.scope, audience: e2.audience || A }), t2.scope ? { oauthTokenScope: t2.scope } : null), { client_id: this.options.clientId })), this.cookieStorage.save(this.isAuthenticatedCookieName, true, { daysUntilExpire: this.sessionCheckExpiryDays, cookieDomain: this.options.cookieDomain }), this._processOrgHint(u2 || c3.claims.org_id), Object.assign(Object.assign({}, t2), { decodedToken: c3 });
    } catch (t2) {
      throw "authorization_code" !== e2.grant_type && this._storeMfaContext(t2, d2 || e2.scope, e2.audience), t2;
    }
  }
  _buildTokenExchangeParams(e2) {
    return Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, e2), { grant_type: "urn:ietf:params:oauth:grant-type:token-exchange", subject_token: e2.subject_token, subject_token_type: e2.subject_token_type }), e2.actor_token && { actor_token: e2.actor_token }), e2.actor_token_type && { actor_token_type: e2.actor_token_type }), { scope: Ue(this.scope, e2.scope, e2.audience || this.options.authorizationParams.audience), audience: e2.audience || this.options.authorizationParams.audience, organization: e2.organization || this.options.authorizationParams.organization });
  }
  async loginWithCustomTokenExchange(e2) {
    const t = this._buildTokenExchangeParams(e2);
    return this._requestToken(t, { organization: t.organization });
  }
  async customTokenExchange(e2) {
    const t = this._buildTokenExchangeParams(e2);
    try {
      const n = await ze(Object.assign(Object.assign({}, t), { baseUrl: this.domainUrl, client_id: this.options.clientId, auth0Client: this.options.auth0Client, useFormData: this.options.useFormData, timeout: this.httpTimeoutMs, dpop: this.dpop }), this.worker, true);
      return n.id_token && await this._verifyIdToken(n.id_token, void 0, e2.organization), n;
    } catch (e3) {
      throw this._storeMfaContext(e3, t.scope, t.audience), e3;
    }
  }
  async exchangeToken(e2) {
    return this.loginWithCustomTokenExchange(e2);
  }
  _assertDpop(e2) {
    if (!e2) throw new Error("`useDpop` option must be enabled before using DPoP.");
  }
  getDpopNonce(e2) {
    return this._assertDpop(this.dpop), this.dpop.getNonce(e2);
  }
  setDpopNonce(e2, t) {
    return this._assertDpop(this.dpop), this.dpop.setNonce(e2, t);
  }
  generateDpopProof(e2) {
    return this._assertDpop(this.dpop), this.dpop.generateProof(e2);
  }
  createFetcher() {
    let e2 = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {};
    return new kt(e2, { isDpopEnabled: () => !!this.options.useDpop, getAccessToken: (e3) => {
      var t;
      return this.getTokenSilently({ authorizationParams: { scope: null === (t = null == e3 ? void 0 : e3.scope) || void 0 === t ? void 0 : t.join(" "), audience: null == e3 ? void 0 : e3.audience }, detailedResponse: true });
    }, getDpopNonce: () => this.getDpopNonce(e2.dpopNonceId), setDpopNonce: (t) => this.setDpopNonce(t, e2.dpopNonceId), generateDpopProof: (e3) => this.generateDpopProof(e3) });
  }
  async connectAccountWithRedirect(e2) {
    const t = e2.openUrl, n = e2.appState, o = e2.connection, i2 = e2.scopes, s2 = e2.authorization_params, r2 = e2.redirectUri, a2 = void 0 === r2 ? this.options.authorizationParams.redirect_uri || window.location.origin : r2;
    if (!o) throw new Error("connection is required");
    const c2 = D(F()), l2 = F(), u2 = await Q(l2), d2 = ee(u2), h2 = await this.myAccount.connectAccount({ connection: o, scopes: i2, redirect_uri: a2, state: c2, code_challenge: d2, code_challenge_method: "S256", authorization_params: s2 }), p2 = h2.connect_uri, f2 = h2.connect_params, m2 = h2.auth_session;
    this.transactionManager.create({ state: c2, code_verifier: l2, auth_session: m2, redirect_uri: a2, appState: n, connection: o, response_type: lt.ConnectCode });
    const y2 = new URL(p2);
    y2.searchParams.set("ticket", f2.ticket), t ? await t(y2.toString()) : window.location.assign(y2);
  }
  async _requestTokenForPasskey(e2) {
    var t;
    const n = e2.audience || this.options.authorizationParams.audience, o = e2.organization || this.options.authorizationParams.organization, i2 = !!e2.verification && Object.keys(e2.verification).length > 0;
    try {
      return await this._requestToken(Object.assign(Object.assign(Object.assign(Object.assign({ grant_type: "urn:okta:params:oauth:grant-type:webauthn", auth_session: e2.authSession, authn_response: e2.credential }, e2.realm && { realm: e2.realm }), o && { organization: o }), i2 && { verification: e2.verification }), { scope: Ue(this.scope, e2.scope, n), audience: n }));
    } catch (e3) {
      if (e3 instanceof O && (null === (t = e3.data) || void 0 === t ? void 0 : t.auth_session) && e3.data.verification_required) throw new La(e3.error_description, { error: e3.error, error_description: e3.error_description, auth_session: e3.data.auth_session, verification_required: e3.data.verification_required });
      throw e3;
    }
  }
  async _requestTokenForMfa(e2, t) {
    const n = e2.mfaToken, o = s(e2, ["mfaToken"]), i2 = await this.cacheManager.get(new Ge({ scope: o.scope, audience: o.audience || A, clientId: this.options.clientId }), void 0, this.options.useMrrt), r2 = await this._requestToken(Object.assign(Object.assign({}, o), { mfa_token: n }), t);
    return await this._propagateRotatedRefreshToken(null == i2 ? void 0 : i2.refresh_token, r2.refresh_token), r2;
  }
};
function ul(e2, t, n) {
  var o;
  return async function(e3, t2, n2) {
    const o2 = t2.toLowerCase(), i2 = e3.replace(/^https?:\/\//, ""), s2 = "".concat(i2, "|").concat(o2), r2 = Uc.get(s2);
    if (void 0 !== r2) return r2;
    try {
      var a2;
      const e4 = new URL("https://".concat(i2, "/.well-known/webfinger"));
      e4.searchParams.set("resource", "urn:auth0:discovery:domain:".concat(o2)), e4.searchParams.set("rel", "http://openid.net/specs/connect/1.0/issuer");
      let t3 = null !== (a2 = null == n2 ? void 0 : n2.customFetch) && void 0 !== a2 ? a2 : globalThis.fetch;
      null != n2 && n2.telemetry && false !== n2.telemetry.enabled && (t3 = xa(t3, n2.telemetry));
      const r3 = await t3(e4.toString());
      return r3.ok ? (Uc.set(s2, true), true) : 404 === r3.status ? (Uc.set(s2, false, 15e3), false) : 429 === r3.status && (console.warn("[Auth0] isFederatedDomain: rate limit hit (429)"), false);
    } catch (e4) {
      return false;
    }
  }(e2.replace(/^https?:\/\//i, "").toLowerCase(), t.toLowerCase(), Object.assign(Object.assign({}, n), { telemetry: null !== (o = null == n ? void 0 : n.telemetry) && void 0 !== o ? o : I }));
}
function dl(t) {
  return new Promise((n) => {
    !function(t2, n2) {
      const o = watchEffect(() => {
        t2() && (n2(), o());
      });
    }(t, n);
  });
}
function hl(e2) {
  (null == e2 ? void 0 : e2.redirect_uri) && (console.warn("Using `redirect_uri` has been deprecated, please use `authorizationParams.redirect_uri` instead as `redirectUri` will be no longer supported in a future version"), e2.authorizationParams = e2.authorizationParams || {}, e2.authorizationParams.redirect_uri = e2.redirect_uri, delete e2.redirect_uri);
}
var pl = () => {
  console.error("Please ensure Auth0's Vue plugin is correctly installed.");
};
var fl = { isLoading: ref(false), isAuthenticated: ref(false), user: ref(void 0), idTokenClaims: ref(void 0), error: ref(null), loginWithPopup: pl, loginWithRedirect: pl, loginWithCustomTokenExchange: pl, getAccessTokenSilently: pl, getAccessTokenWithPopup: pl, logout: pl, revokeRefreshToken: pl, checkSession: pl, handleRedirectCallback: pl, getDpopNonce: pl, setDpopNonce: pl, generateDpopProof: pl, createFetcher: pl, mfa: { setMFAAuthDetails: pl, getAuthenticators: pl, enroll: pl, challenge: pl, verify: pl, getEnrollmentFactors: pl }, passkey: { signup: pl, login: pl, continueSignup: pl, getSignupChallenge: pl, getLoginChallenge: pl, getTokenWithPasskey: pl }, myAccount: { getFactors: pl, getAuthenticationMethods: pl, getAuthenticationMethod: pl, updateAuthenticationMethod: pl, deleteAuthenticationMethod: pl, enrollmentChallenge: pl, enrollmentVerify: pl, getUserProfile: pl, updateUserProfile: pl } };
var ml = ref(fl);
var yl = class {
  constructor(e2, n) {
    var o, i2;
    this.clientOptions = e2, this.pluginOptions = n, this.isLoading = ref(true), this.isAuthenticated = ref(false), this.user = ref({}), this.idTokenClaims = ref(), this.error = ref(null), this.mfa = fl.mfa, this.passkey = fl.passkey, this.myAccount = fl.myAccount, o = this, i2 = ["constructor"], Object.getOwnPropertyNames(Object.getPrototypeOf(o)).filter((e3) => !i2.includes(e3)).forEach((e3) => o[e3] = o[e3].bind(o));
  }
  install(e2) {
    this._client = new ll(Object.assign(Object.assign({}, this.clientOptions), { auth0Client: { name: "auth0-vue", version: "2.3.1" } })), this.mfa = this._client.mfa, this.myAccount = this._client.myAccount;
    const t = this._client.passkey;
    this.passkey = { signup: (e3) => this.__proxy(() => t.signup(e3)), login: (e3) => this.__proxy(() => t.login(e3)), continueSignup: (e3) => this.__proxy(() => t.continueSignup(e3)), getSignupChallenge: (e3) => this.__proxy(() => t.getSignupChallenge(e3), false), getLoginChallenge: (e3) => this.__proxy(() => t.getLoginChallenge(e3), false), getTokenWithPasskey: (e3) => this.__proxy(() => t.getTokenWithPasskey(e3)) }, this.__checkSession(e2.config.globalProperties.$router), e2.config.globalProperties.$auth0 = this, e2.provide(i, this), ml.value = this;
  }
  async loginWithRedirect(e2) {
    return hl(e2), this._client.loginWithRedirect(e2);
  }
  async loginWithPopup(e2, t) {
    return hl(e2), this.__proxy(() => this._client.loginWithPopup(e2, t));
  }
  async logout(e2) {
    return (null == e2 ? void 0 : e2.openUrl) || false === (null == e2 ? void 0 : e2.openUrl) ? this.__proxy(() => this._client.logout(e2)) : this._client.logout(e2);
  }
  async revokeRefreshToken(e2) {
    return this.__proxy(() => this._client.revokeRefreshToken(e2));
  }
  async getAccessTokenSilently(e2 = {}) {
    return hl(e2), this.__proxy(() => this._client.getTokenSilently(e2));
  }
  async getAccessTokenWithPopup(e2, t) {
    return hl(e2), this.__proxy(() => this._client.getTokenWithPopup(e2, t));
  }
  async loginWithCustomTokenExchange(e2) {
    return this.__proxy(() => this._client.loginWithCustomTokenExchange(e2));
  }
  async checkSession(e2) {
    return this.__proxy(() => this._client.checkSession(e2));
  }
  async handleRedirectCallback(e2) {
    return this.__proxy(() => this._client.handleRedirectCallback(e2));
  }
  async getDpopNonce(e2) {
    return this.__proxy(() => this._client.getDpopNonce(e2));
  }
  async setDpopNonce(e2, t) {
    return this.__proxy(() => this._client.setDpopNonce(e2, t));
  }
  async generateDpopProof(e2) {
    return this.__proxy(() => this._client.generateDpopProof(e2));
  }
  createFetcher(e2) {
    return this._client.createFetcher(e2);
  }
  async __checkSession(e2) {
    var t, n;
    const o = window.location.search;
    try {
      if ((o.includes("code=") || o.includes("error=")) && o.includes("state=") && !(null === (t = this.pluginOptions) || void 0 === t ? void 0 : t.skipRedirectCallback)) {
        const t2 = await this.handleRedirectCallback(), n2 = null == t2 ? void 0 : t2.appState, o2 = null == n2 ? void 0 : n2.target, i2 = null != o2 ? o2 : "/";
        return e2 ? (window.history.replaceState({}, "", window.location.pathname), e2.push(i2)) : window.history.replaceState({}, "", null != o2 ? o2 : window.location.pathname), t2;
      }
      await this.checkSession();
    } catch (t2) {
      window.history.replaceState({}, "", "/"), e2 && e2.push((null === (n = this.pluginOptions) || void 0 === n ? void 0 : n.errorPath) || "/");
    }
  }
  async __refreshState() {
    this.isAuthenticated.value = await this._client.isAuthenticated(), this.user.value = await this._client.getUser(), this.idTokenClaims.value = await this._client.getIdTokenClaims(), this.isLoading.value = false;
  }
  async __proxy(e2, t = true) {
    let n;
    try {
      n = await e2(), this.error.value = null;
    } catch (e3) {
      throw this.error.value = e3, e3;
    } finally {
      t && await this.__refreshState();
    }
    return n;
  }
};
async function gl(e2, t, o) {
  const i2 = async () => !!unref(e2.isAuthenticated) || (await e2.loginWithRedirect(Object.assign(Object.assign({}, o), { appState: Object.assign({ target: t.fullPath }, null == o ? void 0 : o.appState) })), false);
  return unref(e2.isLoading) ? (await dl(() => !unref(e2.isLoading)), i2()) : i2();
}
function wl(e2) {
  const { app: t, redirectLoginOptions: o } = !e2 || "config" in e2 ? { app: e2, redirectLoginOptions: void 0 } : e2;
  return async (e3) => gl(t ? t.config.globalProperties.$auth0 : unref(ml), e3, o);
}
async function vl(e2) {
  return gl(unref(ml), e2);
}
function bl(e2, t) {
  return hl(e2), new yl(e2, t);
}
function _l() {
  return inject(i);
}
export {
  i as AUTH0_INJECTION_KEY,
  yl as Auth0Plugin,
  Fe as InMemoryCache,
  W as InvalidConfigurationError,
  He as LocalStorageCache,
  Hc as MfaChallengeError,
  Gc as MfaEnrollmentError,
  Dc as MfaEnrollmentFactorsError,
  Mc as MfaError,
  Vc as MfaListAuthenticatorsError,
  z as MfaRequiredError,
  Fc as MfaVerifyError,
  M as MissingScopesError,
  Tt as MyAccountApiError,
  Na as PasskeyChallengeError,
  qc as PasskeyError,
  La as PasskeyGetTokenError,
  Ja as PasskeyRegisterError,
  X as PasskeyVerificationRequiredError,
  ct as RefreshTokenMode,
  V as UseDpopNonceError,
  ut as User,
  vl as authGuard,
  bl as createAuth0,
  wl as createAuthGuard,
  ul as isFederatedDomain,
  _l as useAuth0
};
//# sourceMappingURL=@auth0_auth0-vue.js.map
