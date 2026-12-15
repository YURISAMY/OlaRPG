/* ═══════════════════════════════════════════════════════════════════════════
   OlaRPG — Módulo Compartilhado de Sessão, Equipes e Ponte Bestiário ↔ Escudo
   Compatível com Browser (window.OlaRPGSession) e Node (module.exports).
   ═══════════════════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OlaRPGSession = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBz2JJELV8eDjFW4WnLiLUz6PuArqmVLT8',
    authDomain: 'olaaa-rpg.firebaseapp.com',
    databaseURL: 'https://olaaa-rpg-default-rtdb.firebaseio.com',
    projectId: 'olaaa-rpg'
  };

  var STORAGE_KEYS = {
    BATTLE_VERSION: 'rpg-battle-version',
    BATTLE_STATE: 'rpg-battle-state',
    SESSION_CODE: 'rpg-battle-session-code',
    TURN_STATE: 'rpg-battle-turn-state'
  };

  var BATTLE_VERSION = 'v6';
  var CHANNEL_NAME = 'olarpg_battle_bridge_v1';

  var EQUIPES = {
    JOGADORES: 'jogadores',
    INIMIGOS: 'inimigos',
    NEUTRO: 'neutro'
  };

  var EQUIPE_ORDER = [EQUIPES.JOGADORES, EQUIPES.INIMIGOS, EQUIPES.NEUTRO];

  var EQUIPE_META = {
    jogadores: { id: 'jogadores', label: 'Jogadores', short: 'JOG', icon: '🛡️', color: '#4ade80' },
    inimigos:  { id: 'inimigos',  label: 'Inimigos',  short: 'INI', icon: '⚔️', color: '#f87171' },
    neutro:    { id: 'neutro',    label: 'Neutro',    short: 'NEU', icon: '⚖️', color: '#fbbf24' }
  };

  var _db = null;
  var _channel = null;

  function getDb() {
    if (_db) return _db;
    if (typeof firebase === 'undefined' || !firebase) return null;
    try {
      if (!firebase.apps || !firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      _db = firebase.database();
      return _db;
    } catch (e) {
      if (typeof console !== 'undefined' && console.error) {
        console.error('[OlaRPGSession] Erro ao iniciar Firebase:', e);
      }
      return null;
    }
  }

  function sanitizeCode(raw) {
    return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  }

  function getSavedSessionCode() {
    try {
      if (typeof localStorage === 'undefined') return '';
      return sanitizeCode(localStorage.getItem(STORAGE_KEYS.SESSION_CODE) || '');
    } catch (e) {
      return '';
    }
  }

  function setSavedSessionCode(code) {
    var clean = sanitizeCode(code);
    try {
      if (typeof localStorage !== 'undefined') {
        if (clean) localStorage.setItem(STORAGE_KEYS.SESSION_CODE, clean);
        else localStorage.removeItem(STORAGE_KEYS.SESSION_CODE);
      }
    } catch (e) {}
    return clean;
  }

  function getSessionRef(code, subPath) {
    var db = getDb();
    var clean = sanitizeCode(code);
    if (!db || !clean) return null;
    var base = 'sessions/' + clean;
    return db.ref(subPath ? (base + '/' + subPath) : base);
  }

  function getDefaultEquipe(tipo) {
    if (tipo === 'player' || tipo === 'jogador') return EQUIPES.JOGADORES;
    if (tipo === 'monster' || tipo === 'monstro') return EQUIPES.INIMIGOS;
    return EQUIPES.NEUTRO;
  }

  function normalizeEquipe(val, tipo) {
    var s = String(val || '').trim().toLowerCase();
    if (s === 'jogadores' || s === 'jogador' || s === 'aliado' || s === 'aliados') return EQUIPES.JOGADORES;
    if (s === 'inimigos' || s === 'inimigo' || s === 'monstro' || s === 'monstros') return EQUIPES.INIMIGOS;
    if (s === 'neutro' || s === 'neutros') return EQUIPES.NEUTRO;
    return getDefaultEquipe(tipo);
  }

  function nextEquipe(current, tipo) {
    var cur = normalizeEquipe(current, tipo);
    var idx = EQUIPE_ORDER.indexOf(cur);
    return EQUIPE_ORDER[(idx + 1) % EQUIPE_ORDER.length];
  }

  function equipeMeta(val, tipo) {
    var cur = normalizeEquipe(val, tipo);
    return EQUIPE_META[cur] || EQUIPE_META.neutro;
  }

  function parseMonsterSize(sizeText) {
    var s = String(sizeText || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/colossal/.test(s)) return { label: 'Colossal', blocks: 4 };
    if (/enorme/.test(s)) return { label: 'Enorme', blocks: 3 };
    if (/grande/.test(s)) return { label: 'Grande', blocks: 2 };
    if (/pequen/.test(s)) return { label: 'Pequeno', blocks: 1 };
    if (/minuscul/.test(s)) return { label: 'Minúsculo', blocks: 1 };
    return { label: 'Médio', blocks: 1 };
  }

  function getChannel() {
    if (_channel) return _channel;
    if (typeof BroadcastChannel !== 'undefined') {
      try { _channel = new BroadcastChannel(CHANNEL_NAME); } catch (e) { _channel = null; }
    }
    return _channel;
  }

  function loadBattleMonsters() {
    try {
      if (typeof localStorage === 'undefined') return [];
      var ver = localStorage.getItem(STORAGE_KEYS.BATTLE_VERSION);
      if (ver !== BATTLE_VERSION) return [];
      var raw = localStorage.getItem(STORAGE_KEYS.BATTLE_STATE);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveBattleMonsters(list, opts) {
    opts = opts || {};
    var safe = Array.isArray(list) ? list : [];
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.BATTLE_VERSION, BATTLE_VERSION);
        localStorage.setItem(STORAGE_KEYS.BATTLE_STATE, JSON.stringify(safe));
      }
    } catch (e) {}
    if (opts.broadcast !== false) {
      var ch = getChannel();
      if (ch) {
        try {
          ch.postMessage({
            type: 'monsters_updated',
            source: opts.source || 'unknown',
            ts: Date.now(),
            count: safe.length
          });
        } catch (e) {}
      }
    }
    return safe;
  }

  function subscribeBattleMonsters(onUpdate, mySource) {
    var unsubs = [];
    var ch = getChannel();
    if (ch) {
      var onMsg = function (ev) {
        var d = ev && ev.data;
        if (!d || d.type !== 'monsters_updated') return;
        if (mySource && d.source === mySource) return;
        onUpdate(loadBattleMonsters(), d);
      };
      ch.addEventListener('message', onMsg);
      unsubs.push(function () { ch.removeEventListener('message', onMsg); });
    }
    if (typeof window !== 'undefined' && window.addEventListener) {
      var onStorage = function (ev) {
        if (ev && ev.key === STORAGE_KEYS.BATTLE_STATE) {
          onUpdate(loadBattleMonsters(), { type: 'storage', ts: Date.now() });
        }
      };
      window.addEventListener('storage', onStorage);
      unsubs.push(function () { window.removeEventListener('storage', onStorage); });
    }
    return function () {
      unsubs.forEach(function (fn) { try { fn(); } catch (e) {} });
    };
  }

  function syncMonstersToFirebase(code, monsters) {
    var ref = getSessionRef(code, 'monsters');
    if (!ref) return false;
    var payload = {};
    (monsters || []).forEach(function (m, idx) {
      if (!m || !m.id) return;
      var sz = parseMonsterSize(m.size || m.tamanho || m.subtitle || '');
      payload[String(m.id)] = {
        id: String(m.id),
        order: idx,
        name: m.name || 'Monstro',
        instance: m.instance != null ? m.instance : 1,
        displayName: m.displayName || m.name || 'Monstro',
        subtitle: m.subtitle || '',
        titleColor: m.titleColor || '',
        difficulty: m.difficulty || 'comum',
        hp: m.hp != null ? m.hp : 0,
        maxHp: m.maxHp != null ? m.maxHp : 0,
        st: m.st != null ? m.st : 0,
        maxSt: m.maxSt != null ? m.maxSt : 0,
        fo: m.fo != null ? m.fo : 0,
        maxFo: m.maxFo != null ? m.maxFo : 0,
        recSt: m.recSt != null ? m.recSt : 0,
        recFo: m.recFo != null ? m.recFo : 0,
        ca: m.ca != null ? m.ca : 10,
        atq: m.atq != null ? m.atq : 0,
        initiative: m.initiative != null ? m.initiative : null,
        attributes: m.attributes || {},
        skills: Array.isArray(m.skills) ? m.skills : [],
        effects: Array.isArray(m.effects) ? m.effects : [],
        equipe: normalizeEquipe(m.equipe, 'monster'),
        size: sz.label,
        footprint: m.footprint || sz.blocks,
        updatedAt: Date.now()
      };
    });
    try {
      ref.set(payload);
      return true;
    } catch (e) {
      return false;
    }
  }

  function fetchMonstersFromFirebase(code, onLoaded) {
    var ref = getSessionRef(code, 'monsters');
    if (!ref) return false;
    ref.once('value', function (snap) {
      var raw = snap.val();
      if (!raw || typeof raw !== 'object') {
        if (onLoaded) onLoaded([]);
        return;
      }
      var arr = Object.keys(raw).map(function (k) { return raw[k]; }).filter(Boolean);
      arr.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      if (onLoaded) onLoaded(arr);
    });
    return true;
  }

  /**
   * Referência ISOLADA fora de sessions/{code} para imagens Base64/URL de mapas.
   * Caminho: mapAssets/{code}/{mapId}
   */
  function getMapAssetRef(code, mapId) {
    var db = getDb();
    var clean = sanitizeCode(code);
    var mid = String(mapId || '').replace(/[^A-Za-z0-9_-]/g, '');
    if (!db || !clean || !mid) return null;
    return db.ref('mapAssets/' + clean + '/' + mid);
  }

  return {
    FIREBASE_CONFIG: FIREBASE_CONFIG,
    STORAGE_KEYS: STORAGE_KEYS,
    BATTLE_VERSION: BATTLE_VERSION,
    EQUIPES: EQUIPES,
    EQUIPE_ORDER: EQUIPE_ORDER,
    EQUIPE_META: EQUIPE_META,
    getDb: getDb,
    sanitizeCode: sanitizeCode,
    getSavedSessionCode: getSavedSessionCode,
    setSavedSessionCode: setSavedSessionCode,
    getSessionRef: getSessionRef,
    getMapAssetRef: getMapAssetRef,
    getDefaultEquipe: getDefaultEquipe,
    normalizeEquipe: normalizeEquipe,
    nextEquipe: nextEquipe,
    equipeMeta: equipeMeta,
    parseMonsterSize: parseMonsterSize,
    loadBattleMonsters: loadBattleMonsters,
    saveBattleMonsters: saveBattleMonsters,
    subscribeBattleMonsters: subscribeBattleMonsters,
    syncMonstersToFirebase: syncMonstersToFirebase,
    fetchMonstersFromFirebase: fetchMonstersFromFirebase
  };
});
