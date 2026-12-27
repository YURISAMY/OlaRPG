/* ═══════════════════════════════════════════════════════════════════════════
   OlaRPG — Módulo Genérico de Cena de Tensão / Perseguição
   - Reutilizável para Voo/Dragão, Perseguição em Floresta/Rua, Cerco ou Custom
   - Gaveta retrátil no Escudo do Mestre + HUD sincronizada na Ficha do Jogador
   - Tabelas configuráveis (d6/d8/d10/d12) com Import/Export JSON + disparo de QTE
   - Persistência em localStorage + sincronização em tempo real via Firebase RTDB
   ═══════════════════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OlaRPGTension = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STORAGE_KEY = 'olarpg_tension_state_v1';

  var PRESETS = {
    dragao: {
      id: 'dragao',
      label: '🐉 Voo / Dragão',
      sceneTitle: 'Batalha Aérea sobre o Dragão',
      counterName: 'Equilíbrio',
      threshold: 3,
      successResetTo: 2,
      triggerLabel: 'Teste de Queda',
      failLabel: 'Caindo / Pendurado',
      reliefActionName: 'Segurar Firme',
      reliefAmount: 2,
      tableId: 'dragao'
    },
    floresta: {
      id: 'floresta',
      label: '🌲 Perseguição (Floresta/Rua)',
      sceneTitle: 'Perseguição na Mata',
      counterName: 'Pressão / Alcance',
      threshold: 3,
      successResetTo: 2,
      triggerLabel: 'Perseguidor Alcançou',
      failLabel: 'Alcançado / Cercado',
      reliefActionName: 'Despistar / Fôlego',
      reliefAmount: 2,
      tableId: 'floresta'
    },
    custom: {
      id: 'custom',
      label: '⚙️ Customizada',
      sceneTitle: 'Cena de Tensão',
      counterName: 'Tensão',
      threshold: 3,
      successResetTo: 2,
      triggerLabel: 'Gatilho Crítico',
      failLabel: 'Em Perigo',
      reliefActionName: 'Focar / Estabilizar',
      reliefAmount: 2,
      tableId: 'dragao'
    }
  };

  var DEFAULT_TABLES = {
    dragao: {
      id: 'dragao',
      name: '🐉 Tabela Dragão (1d10)',
      die: 10,
      entries: [
        { min: 1, max: 2, title: '🔥 Sopro de Fogo', test: 'DES CD 14', qteAttr: 'attr:des', qteCd: 14, effect: 'O dragão inimigo cospe fogo na direção do grupo. Falha: dano de fogo e +1 Equilíbrio. Sucesso: se abaixa e não toma dano.' },
        { min: 3, max: 4, title: '💥 Avanço / Impacto', test: 'FOR/Atletismo CD 14', qteAttr: 'pericia:atletismo', qteCd: 14, effect: 'Impacto brutal entre os dragões. Falha: +2 Equilíbrio. Sucesso: +1 Equilíbrio (o tranco atinge todos).' },
        { min: 5, max: 5, title: '🦅 Mergulho Brusco', test: 'DES/Acrobacia CD 13', qteAttr: 'pericia:acrobacia', qteCd: 13, effect: 'O dragão aliado dá um rasante para desviar. Quem não usou Segurar Firme rola DES/Acrobacia ou ganha +1 Equilíbrio.' },
        { min: 6, max: 6, title: '⛈️ Rajada de Tempestade', test: 'Automático', qteAttr: '', qteCd: 0, effect: 'Vento cortante e relâmpago. Todos ganham +1 Equilíbrio e ataques à distância ficam com desvantagem até o próximo turno.' },
        { min: 7, max: 7, title: '🩸 Rasante de Garras', test: 'DES CD 14 (1 alvo)', qteAttr: 'attr:des', qteCd: 14, effect: 'O dragão inimigo raspa as garras em 1 jogador aleatório/exposto. Falha: dano e +2 Equilíbrio.' },
        { min: 8, max: 8, title: '🐲 Fúria do Dragão Aliado', test: 'Vantagem Aliada', qteAttr: '', qteCd: 0, effect: 'O dragão aliado morde o inimigo! Dano bônus no dragão inimigo e aliados próximos reduzem −1 Equilíbrio.' },
        { min: 9, max: 9, title: '🌬️ Correntes de Ar (Calma)', test: 'Respiro', qteAttr: '', qteCd: 0, effect: 'Os dragões ganham altitude por um instante. Todos reduzem −1 Equilíbrio automaticamente, mas o inimigo ganha distância/preparo.' },
        { min: 10, max: 10, title: '⚡ Abertura Crítica!', test: 'Oportunidade', qteAttr: '', qteCd: 0, effect: 'O dragão inimigo expõe o flanco! O próximo ataque contra o chefe ou seu dragão tem vantagem (ou crítico ampliado).' }
      ]
    },
    floresta: {
      id: 'floresta',
      name: '🌲 Tabela Floresta / Perseguição (1d10)',
      die: 10,
      entries: [
        { min: 1, max: 2, title: '🌿 Galho / Raiz Traiçoeira', test: 'DES/Acrobacia CD 13', qteAttr: 'pericia:acrobacia', qteCd: 13, effect: 'Raízes e cipós cruzam a trilha. Falha: tropeça e ganha +1 Pressão.' },
        { min: 3, max: 4, title: '🏃 Cerrar Distância', test: 'FOR/Atletismo CD 14', qteAttr: 'pericia:atletismo', qteCd: 14, effect: 'O perseguidor acelera pelo terreno. Falha: +2 Pressão. Sucesso: +1 Pressão.' },
        { min: 5, max: 5, title: '🌫️ Névoa / Cipoal Fechado', test: 'SAB/Percepção CD 13', qteAttr: 'pericia:percepcao', qteCd: 13, effect: 'Visibilidade despenca. Falha: perde a trilha principal e ganha +1 Pressão.' },
        { min: 6, max: 6, title: '🐺 Ruído de Matilha', test: 'Automático', qteAttr: '', qteCd: 0, effect: 'Ecos cercam o grupo. Todos ganham +1 Pressão e Furtividade fica com desvantagem até o próximo turno.' },
        { min: 7, max: 7, title: '🪨 Atalho Fechado', test: 'DES CD 14 (1 alvo)', qteAttr: 'attr:des', qteCd: 14, effect: 'Um desmoronamento bloqueia quem está à frente. Falha: +2 Pressão para contornar.' },
        { min: 8, max: 8, title: '💧 Rastro Apagado', test: 'Alívio', qteAttr: '', qteCd: 0, effect: 'O grupo atravessa um riacho/pedregulho. Todos reduzem −1 Pressão.' },
        { min: 9, max: 9, title: '☀️ Clareira Segura', test: 'Respiro', qteAttr: '', qteCd: 0, effect: 'Brecha aberta no terreno. Todos reduzem −1 Pressão e ganham linha de visão limpa.' },
        { min: 10, max: 10, title: '🪤 Emboscada do Terreno!', test: 'Oportunidade', qteAttr: '', qteCd: 0, effect: 'O grupo pode derrubar um tronco/pedra no perseguidor — próximo ataque ou teste contra ele tem vantagem!' }
      ]
    }
  };

  /* ── FUNÇÕES PURAS (EXPORTADAS PARA TESTES) ── */

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function classifyLevel(val, threshold, failed) {
    var t = Math.max(1, parseInt(threshold, 10) || 3);
    var v = Math.max(0, parseInt(val, 10) || 0);
    if (failed) return 'failed';
    if (v >= t) return 'trigger';
    if (v === t - 1) return 'warn';
    return 'safe';
  }

  function applyDelta(curVal, delta) {
    return Math.max(0, (parseInt(curVal, 10) || 0) + (parseInt(delta, 10) || 0));
  }

  function resolveEventRoll(table, rollValue) {
    if (!table || !Array.isArray(table.entries) || !table.entries.length) return null;
    var r = parseInt(rollValue, 10) || 1;
    for (var i = 0; i < table.entries.length; i++) {
      var e = table.entries[i];
      var mn = parseInt(e.min, 10) || 1;
      var mx = parseInt(e.max, 10) || mn;
      if (r >= mn && r <= mx) return Object.assign({ roll: r, die: table.die || 10 }, e);
    }
    return Object.assign({ roll: r, die: table.die || 10 }, table.entries[table.entries.length - 1]);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function injectStylesOnce() {
    if (typeof document === 'undefined' || document.getElementById('olarpg-tension-styles')) return;
    var st = document.createElement('style');
    st.id = 'olarpg-tension-styles';
    st.textContent =
      /* ── GM DRAWER ── */
      '.tn-drawer{position:fixed;top:0;right:0;height:100vh;width:380px;max-width:94vw;z-index:2460;transform:translateX(100%);transition:transform .28s cubic-bezier(.22,1,.36,1);background:linear-gradient(180deg,rgba(14,10,20,0.97),rgba(8,7,14,0.98));border-left:1px solid rgba(245,158,11,0.38);box-shadow:-12px 0 38px rgba(0,0,0,0.75);display:flex;flex-direction:column;color:#f5ead6;font-family:"Crimson Pro",Georgia,serif;}' +
      '.tn-drawer.open{transform:translateX(0);}' +
      '.tn-handle{position:absolute;left:-32px;top:62%;transform:translateY(-50%);width:32px;padding:12px 4px;border-radius:8px 0 0 8px;border:1px solid rgba(245,158,11,0.55);border-right:none;background:linear-gradient(180deg,#5c2d0c,#2b1205);color:#fde68a;font-family:"Cinzel",serif;font-size:10px;font-weight:700;letter-spacing:.12em;writing-mode:vertical-rl;text-orientation:mixed;cursor:pointer;box-shadow:-4px 0 16px rgba(0,0,0,0.6);display:flex;align-items:center;gap:5px;user-select:none;}' +
      '.tn-handle:hover{background:linear-gradient(180deg,#7c3a0f,#3d1a08);color:#fff;}' +
      '.tn-head{padding:12px 14px;border-bottom:1px solid rgba(245,158,11,0.25);display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(245,158,11,0.08);}' +
      '.tn-head h3{font-family:"Cinzel",serif;font-size:14px;letter-spacing:.1em;color:#fde68a;margin:0;}' +
      '.tn-body{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:12px;}' +
      '.tn-sec{padding:10px 11px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.09);display:flex;flex-direction:column;gap:8px;}' +
      '.tn-sec-title{font-family:"Cinzel",serif;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#f3c358;display:flex;align-items:center;justify-content:space-between;gap:6px;}' +
      '.tn-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}' +
      '.tn-inp,.tn-sel{background:#090b12;color:#f5ead6;border:1px solid rgba(245,158,11,0.3);border-radius:6px;padding:5px 8px;font-size:12px;font-family:inherit;outline:none;}' +
      '.tn-inp:focus,.tn-sel:focus{border-color:#f59e0b;}' +
      '.tn-btn{background:#1b2030;color:#f5ead6;border:1px solid rgba(245,158,11,0.38);border-radius:6px;padding:5px 9px;font-size:11px;font-family:"Cinzel",serif;letter-spacing:.05em;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all .15s;}' +
      '.tn-btn:hover{background:#293047;border-color:#fbbf24;color:#fff;}' +
      '.tn-btn.primary{background:linear-gradient(135deg,rgba(245,158,11,0.35),rgba(180,83,9,0.35));border-color:#f59e0b;color:#fff7dc;font-weight:700;}' +
      '.tn-btn.danger{border-color:rgba(239,68,68,0.5);background:rgba(127,29,29,0.3);color:#fecaca;}' +
      '.tn-btn.ok{border-color:rgba(74,222,128,0.5);background:rgba(20,83,45,0.32);color:#bbf7d0;}' +
      '.tn-active-toggle{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:7px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.35);cursor:pointer;font-family:"Cinzel",serif;font-size:12px;color:#fde68a;}' +
      /* Combatants */
      '.tn-comb{padding:8px 9px;border-radius:7px;background:rgba(6,8,14,0.85);border:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:6px;}' +
      '.tn-comb.warn{border-color:rgba(251,191,36,0.65);background:rgba(120,53,15,0.22);}' +
      '.tn-comb.trigger{border-color:#ef4444;background:rgba(127,29,29,0.32);box-shadow:0 0 14px rgba(239,68,68,0.28);}' +
      '.tn-comb.failed{border-color:#dc2626;background:rgba(69,10,10,0.55);}' +
      '.tn-comb-top{display:flex;align-items:center;justify-content:space-between;gap:6px;}' +
      '.tn-badge{font-family:"Share Tech Mono",monospace;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;}' +
      '.tn-badge.safe{background:rgba(34,197,94,0.2);color:#86efac;border:1px solid rgba(34,197,94,0.4);}' +
      '.tn-badge.warn{background:rgba(245,158,11,0.25);color:#fde68a;border:1px solid rgba(245,158,11,0.55);}' +
      '.tn-badge.trigger,.tn-badge.failed{background:rgba(239,68,68,0.3);color:#fecaca;border:1px solid #ef4444;}' +
      /* Event result */
      '.tn-ev-card{padding:10px 11px;border-radius:8px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.45);display:flex;flex-direction:column;gap:5px;}' +
      '.tn-ev-title{font-family:"Cinzel",serif;font-size:14px;font-weight:700;color:#fde68a;}' +
      '.tn-ev-test{font-family:"Share Tech Mono",monospace;font-size:11px;color:#93c5fd;}' +
      '.tn-ev-desc{font-size:13px;line-height:1.4;color:#efe5d0;}' +
      '.tn-log{max-height:130px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;font-size:12px;color:rgba(245,234,214,0.75);}' +
      '.tn-log-item{padding:4px 6px;border-radius:4px;background:rgba(0,0,0,0.35);border-left:2px solid rgba(245,158,11,0.5);}' +
      /* ── PLAYER FLOATING HUD ── */
      '.tn-player-hud{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:920;width:360px;max-width:94vw;border-radius:10px;background:rgba(10,9,16,0.93);backdrop-filter:blur(10px);border:1px solid rgba(245,158,11,0.48);box-shadow:0 12px 34px rgba(0,0,0,0.78);color:#f5ead6;font-family:"Crimson Pro",Georgia,serif;overflow:hidden;display:none;}' +
      '.tn-player-hud.show{display:block;}' +
      '.tn-ph-head{padding:7px 11px;background:linear-gradient(90deg,rgba(245,158,11,0.22),rgba(120,53,15,0.16));border-bottom:1px solid rgba(245,158,11,0.28);display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:move;user-select:none;}' +
      '.tn-ph-title{font-family:"Cinzel",serif;font-size:12px;font-weight:700;letter-spacing:.08em;color:#fde68a;}' +
      '.tn-ph-body{padding:9px 11px;display:flex;flex-direction:column;gap:8px;}' +
      '.tn-ph-list{display:flex;flex-wrap:wrap;gap:5px;}' +
      '.tn-ph-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;font-size:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);}' +
      '.tn-ph-chip.me{border-color:#38bdf8;background:rgba(56,189,248,0.14);font-weight:700;}' +
      '.tn-ph-chip.warn{border-color:#f59e0b;background:rgba(245,158,11,0.18);color:#fde68a;}' +
      '.tn-ph-chip.trigger,.tn-ph-chip.failed{border-color:#ef4444;background:rgba(239,68,68,0.24);color:#fecaca;}';
    document.head.appendChild(st);
  }

  /* ── CONTROLADOR DO MESTRE (ESCUDO DO MESTRE) ── */
  function mountGM(opts) {
    opts = opts || {};
    injectStylesOnce();

    function makeDefaultState() {
      var p = PRESETS.dragao;
      return {
        active: false,
        presetId: p.id,
        sceneTitle: p.sceneTitle,
        counterName: p.counterName,
        threshold: p.threshold,
        successResetTo: p.successResetTo,
        triggerLabel: p.triggerLabel,
        failLabel: p.failLabel,
        reliefActionName: p.reliefActionName,
        reliefAmount: p.reliefAmount,
        tableId: p.tableId,
        tables: clone(DEFAULT_TABLES),
        counters: {}, // { id: { id, name, val, failed, manual?:boolean } }
        lastEvent: null,
        history: []
      };
    }

    var state = makeDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state = Object.assign(makeDefaultState(), parsed);
          if (!state.tables || !state.tables.dragao) state.tables = Object.assign(clone(DEFAULT_TABLES), state.tables || {});
        }
      }
    } catch (_) {}

    var tensionRef = null;
    var editorOpen = false;
    var lastSyncedPushTs = 0;

    function saveLocal() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
    }

    function pushFirebase() {
      saveLocal();
      if (!tensionRef) return;
      lastSyncedPushTs = Date.now();
      tensionRef.set({
        active: !!state.active,
        presetId: state.presetId,
        sceneTitle: state.sceneTitle,
        counterName: state.counterName,
        threshold: state.threshold,
        successResetTo: state.successResetTo,
        triggerLabel: state.triggerLabel,
        failLabel: state.failLabel,
        reliefActionName: state.reliefActionName,
        reliefAmount: state.reliefAmount,
        counters: state.counters || {},
        lastEvent: state.lastEvent || null,
        history: (state.history || []).slice(0, 15),
        updatedAt: lastSyncedPushTs
      }).catch(function () {});
    }

    function addHistory(text) {
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, '0');
      var mm = String(now.getMinutes()).padStart(2, '0');
      state.history = state.history || [];
      state.history.unshift({ ts: Date.now(), time: hh + ':' + mm, text: text });
      if (state.history.length > 20) state.history.length = 20;
    }

    function syncCombatantsFromSession() {
      var players = (typeof opts.getPlayers === 'function' ? opts.getPlayers() : {}) || {};
      if (!state.counters) state.counters = {};
      Object.keys(players).forEach(function (pid) {
        var p = players[pid];
        if (!p) return;
        if (!state.counters[pid]) {
          state.counters[pid] = { id: pid, name: p.name || 'Jogador', val: 0, failed: false, manual: false };
        } else {
          state.counters[pid].name = p.name || state.counters[pid].name;
        }
      });
    }

    // Build Drawer DOM
    var drawer = document.createElement('div');
    drawer.id = 'tension-drawer';
    drawer.className = 'tn-drawer';
    drawer.innerHTML =
      '<button type="button" class="tn-handle" id="tension-handle" title="Abrir/fechar Cena de Tensão / Perseguição">🔥 TENSÃO</button>' +
      '<div class="tn-head">' +
        '<h3>🔥 CENA DE TENSÃO</h3>' +
        '<button type="button" class="tn-btn" id="tn-close-btn">✕</button>' +
      '</div>' +
      '<div class="tn-body" id="tn-body"></div>';
    document.body.appendChild(drawer);

    var handle = drawer.querySelector('#tension-handle');
    handle.addEventListener('click', function () {
      if (handle.dataset.dragged === '1') return;
      drawer.classList.toggle('open');
      if (drawer.classList.contains('open')) {
        syncCombatantsFromSession();
        render();
      }
    });
    drawer.querySelector('#tn-close-btn').addEventListener('click', function () {
      drawer.classList.remove('open');
    });
    if (window.OlaDiceFX && typeof window.OlaDiceFX.makeSideTabDraggable === 'function') {
      try {
        window.OlaDiceFX.makeSideTabDraggable(handle, [handle], 'olarpg_tension_tab_top');
      } catch (_) {}
    }

    var bodyEl = drawer.querySelector('#tn-body');

    function getCurrentTable() {
      return (state.tables && state.tables[state.tableId]) || DEFAULT_TABLES.dragao;
    }

    function render() {
      syncCombatantsFromSession();
      var tbl = getCurrentTable();
      var combatList = Object.keys(state.counters || {}).map(function (k) { return state.counters[k]; }).filter(Boolean);

      var html =
        '<label class="tn-active-toggle">' +
          '<span>🎬 Cena ativa para os jogadores</span>' +
          '<input type="checkbox" id="tn-active-chk"' + (state.active ? ' checked' : '') + '>' +
        '</label>' +

        // 1. PRESET & CONFIG
        '<div class="tn-sec">' +
          '<div class="tn-sec-title"><span>Preset de Cena</span></div>' +
          '<div class="tn-row">' +
            '<select class="tn-sel" id="tn-preset-sel" style="flex:1;">' +
              Object.keys(PRESETS).map(function (k) {
                return '<option value="' + k + '"' + (state.presetId === k ? ' selected' : '') + '>' + esc(PRESETS[k].label) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          (state.presetId === 'custom' ? (
            '<div class="tn-row">' +
              '<input class="tn-inp" id="tn-cfg-title" value="' + esc(state.sceneTitle) + '" placeholder="Título da cena" style="flex:1;">' +
            '</div>' +
            '<div class="tn-row">' +
              '<input class="tn-inp" id="tn-cfg-cname" value="' + esc(state.counterName) + '" placeholder="Contador (ex: Equilíbrio)" style="flex:1;">' +
              '<input class="tn-inp" id="tn-cfg-thresh" type="number" min="1" max="20" value="' + state.threshold + '" title="Limite de gatilho" style="width:62px;">' +
            '</div>' +
            '<div class="tn-row">' +
              '<input class="tn-inp" id="tn-cfg-trig" value="' + esc(state.triggerLabel) + '" placeholder="Texto do gatilho" style="flex:1;">' +
              '<input class="tn-inp" id="tn-cfg-relief" value="' + esc(state.reliefActionName) + '" placeholder="Ação de alívio (-2)" style="flex:1;">' +
            '</div>'
          ) : (
            '<div style="font-size:12px;color:rgba(245,234,214,0.72);">' +
              '<strong>' + esc(state.counterName) + '</strong> · Gatilho em <strong>' + state.threshold + '+</strong> (' + esc(state.triggerLabel) + ') · Alívio: <strong>' + esc(state.reliefActionName) + ' (−' + state.reliefAmount + ')</strong>' +
            '</div>'
          )) +
        '</div>' +

        // 2. CONTADORES POR COMBATENTE
        '<div class="tn-sec">' +
          '<div class="tn-sec-title">' +
            '<span>📊 ' + esc(state.counterName) + ' (' + combatList.length + ')</span>' +
            '<button type="button" class="tn-btn" id="tn-add-manual">+ Manual</button>' +
          '</div>' +
          '<div class="tn-row">' +
            '<button type="button" class="tn-btn danger" id="tn-all-plus">+1 Todos</button>' +
            '<button type="button" class="tn-btn ok" id="tn-all-minus">−1 Todos</button>' +
            '<button type="button" class="tn-btn" id="tn-all-reset">↺ Zerar</button>' +
          '</div>' +
          (combatList.length ? combatList.map(function (c) {
            var cls = classifyLevel(c.val, state.threshold, c.failed);
            var stTxt = c.failed ? ('💀 ' + state.failLabel) : (cls === 'trigger' ? ('⚠️ ' + state.triggerLabel + '!') : (cls === 'warn' ? '⚠️ Alerta' : 'Estável'));
            return '<div class="tn-comb ' + cls + '" data-cid="' + esc(c.id) + '">' +
              '<div class="tn-comb-top">' +
                '<strong style="font-size:13px;">' + esc(c.name) + '</strong>' +
                '<span class="tn-badge ' + cls + '">' + c.val + '/' + state.threshold + ' · ' + esc(stTxt) + '</span>' +
              '</div>' +
              '<div class="tn-row">' +
                '<button type="button" class="tn-btn" data-act="delta" data-d="-1" data-cid="' + esc(c.id) + '">−1</button>' +
                '<button type="button" class="tn-btn" data-act="delta" data-d="1" data-cid="' + esc(c.id) + '">+1</button>' +
                '<button type="button" class="tn-btn ok" data-act="relief" data-cid="' + esc(c.id) + '" title="Passar a vez para reduzir −' + state.reliefAmount + '">🛡️ ' + esc(state.reliefActionName) + ' (−' + state.reliefAmount + ')</button>' +
                (c.manual ? '<button type="button" class="tn-btn danger" data-act="del" data-cid="' + esc(c.id) + '" style="margin-left:auto;">✕</button>' : '') +
              '</div>' +
              (cls === 'trigger' ? (
                '<div class="tn-row">' +
                  '<button type="button" class="tn-btn ok" data-act="pass" data-cid="' + esc(c.id) + '">✅ Passou (→ ' + state.successResetTo + ')</button>' +
                  '<button type="button" class="tn-btn danger" data-act="fail" data-cid="' + esc(c.id) + '">💀 Falhou (' + esc(state.failLabel) + ')</button>' +
                '</div>'
              ) : '') +
              (c.failed ? (
                '<div class="tn-row">' +
                  '<button type="button" class="tn-btn ok" data-act="rescue" data-cid="' + esc(c.id) + '">🤝 Resgatado / Salvo (→ ' + state.successResetTo + ')</button>' +
                '</div>'
              ) : '') +
            '</div>';
          }).join('') : '<div style="font-size:12px;opacity:.6;">Nenhum jogador conectado. Conecte uma sessão ou clique em + Manual.</div>') +
        '</div>' +

        // 3. TABELA DE EVENTOS
        '<div class="tn-sec">' +
          '<div class="tn-sec-title">' +
            '<span>🎲 Tabela de Eventos</span>' +
            '<button type="button" class="tn-btn" id="tn-toggle-editor">' + (editorOpen ? '▲ Fechar Editor' : '✏️ Editar/JSON') + '</button>' +
          '</div>' +
          '<div class="tn-row">' +
            '<select class="tn-sel" id="tn-table-sel" style="flex:1;">' +
              Object.keys(state.tables || {}).map(function (tid) {
                var t = state.tables[tid];
                return '<option value="' + esc(tid) + '"' + (state.tableId === tid ? ' selected' : '') + '>' + esc(t.name) + '</option>';
              }).join('') +
            '</select>' +
            '<select class="tn-sel" id="tn-die-sel" title="Dado da tabela">' +
              [6, 8, 10, 12].map(function (d) {
                return '<option value="' + d + '"' + ((tbl.die || 10) === d ? ' selected' : '') + '>1d' + d + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<button type="button" class="tn-btn primary" id="tn-roll-btn" style="width:100%;justify-content:center;padding:8px;">🎲 ROLAR EVENTO (1d' + (tbl.die || 10) + ')</button>' +
          (state.lastEvent ? (
            '<div class="tn-ev-card">' +
              '<div class="tn-ev-title">[' + state.lastEvent.roll + '/d' + (state.lastEvent.die || 10) + '] ' + esc(state.lastEvent.title) + '</div>' +
              (state.lastEvent.test ? '<div class="tn-ev-test">🎯 ' + esc(state.lastEvent.test) + '</div>' : '') +
              '<div class="tn-ev-desc">' + esc(state.lastEvent.effect) + '</div>' +
              (state.lastEvent.qteAttr && state.lastEvent.qteCd ? (
                '<button type="button" class="tn-btn primary" id="tn-fire-qte-btn" style="margin-top:4px;justify-content:center;">⚡ Disparar Teste na Mesa (' + esc(state.lastEvent.test) + ')</button>'
              ) : '') +
            '</div>'
          ) : '') +
          (editorOpen ? (
            '<div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:8px;display:flex;flex-direction:column;gap:6px;">' +
              '<div class="tn-row">' +
                '<button type="button" class="tn-btn" id="tn-add-entry">+ Entrada</button>' +
                '<label class="tn-btn">📥 Importar JSON<input type="file" id="tn-imp-json" accept=".json" style="display:none;"></label>' +
                '<button type="button" class="tn-btn" id="tn-exp-json">📤 Exportar</button>' +
              '</div>' +
              '<div style="max-height:150px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;">' +
                (tbl.entries || []).map(function (e, ei) {
                  return '<div style="font-size:11px;padding:4px 6px;background:rgba(0,0,0,0.4);border-radius:4px;display:flex;justify-content:space-between;gap:6px;">' +
                    '<span><strong>' + e.min + (e.max > e.min ? '–' + e.max : '') + ':</strong> ' + esc(e.title) + '</span>' +
                    '<button type="button" class="tn-btn danger" data-del-entry="' + ei + '" style="padding:1px 5px;">✕</button>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>'
          ) : '') +
        '</div>' +

        // 4. HISTÓRICO
        '<div class="tn-sec">' +
          '<div class="tn-sec-title"><span>📜 Histórico</span><button type="button" class="tn-btn" id="tn-clear-log">Limpar</button></div>' +
          '<div class="tn-log">' +
            ((state.history && state.history.length)
              ? state.history.map(function (h) { return '<div class="tn-log-item"><strong>' + esc(h.time) + '</strong> · ' + esc(h.text) + '</div>'; }).join('')
              : '<div style="opacity:.55;">Nenhuma rolagem registrada ainda.</div>') +
          '</div>' +
        '</div>';

      bodyEl.innerHTML = html;
      bindBodyEvents();
    }

    function bindBodyEvents() {
      var chk = bodyEl.querySelector('#tn-active-chk');
      if (chk) chk.addEventListener('change', function (e) {
        state.active = !!e.target.checked;
        addHistory(state.active ? 'Cena ativada para os jogadores' : 'Cena pausada/ocultada');
        pushFirebase();
        render();
      });

      var psel = bodyEl.querySelector('#tn-preset-sel');
      if (psel) psel.addEventListener('change', function (e) {
        var pid = e.target.value;
        var p = PRESETS[pid];
        if (!p) return;
        state.presetId = pid;
        if (pid !== 'custom') {
          state.sceneTitle = p.sceneTitle;
          state.counterName = p.counterName;
          state.threshold = p.threshold;
          state.successResetTo = p.successResetTo;
          state.triggerLabel = p.triggerLabel;
          state.failLabel = p.failLabel;
          state.reliefActionName = p.reliefActionName;
          state.reliefAmount = p.reliefAmount;
          state.tableId = p.tableId;
        }
        pushFirebase();
        render();
      });

      var bindCfg = function (id, key, isNum) {
        var el = bodyEl.querySelector(id);
        if (!el) return;
        el.addEventListener('change', function () {
          state[key] = isNum ? (parseInt(el.value, 10) || 3) : el.value.trim();
          pushFirebase();
          render();
        });
      };
      bindCfg('#tn-cfg-title', 'sceneTitle', false);
      bindCfg('#tn-cfg-cname', 'counterName', false);
      bindCfg('#tn-cfg-thresh', 'threshold', true);
      bindCfg('#tn-cfg-trig', 'triggerLabel', false);
      bindCfg('#tn-cfg-relief', 'reliefActionName', false);

      var addMan = bodyEl.querySelector('#tn-add-manual');
      if (addMan) addMan.addEventListener('click', function () {
        var nm = prompt('Nome do combatente/aliado:', 'Aliado');
        if (!nm || !nm.trim()) return;
        var cid = 'man_' + Date.now();
        state.counters[cid] = { id: cid, name: nm.trim(), val: 0, failed: false, manual: true };
        pushFirebase();
        render();
      });

      var allPlus = bodyEl.querySelector('#tn-all-plus');
      if (allPlus) allPlus.addEventListener('click', function () {
        Object.values(state.counters).forEach(function (c) { if (c && !c.failed) c.val = applyDelta(c.val, 1); });
        addHistory('+1 ' + state.counterName + ' em todos');
        pushFirebase(); render();
      });

      var allMinus = bodyEl.querySelector('#tn-all-minus');
      if (allMinus) allMinus.addEventListener('click', function () {
        Object.values(state.counters).forEach(function (c) { if (c) c.val = applyDelta(c.val, -1); });
        addHistory('−1 ' + state.counterName + ' em todos');
        pushFirebase(); render();
      });

      var allReset = bodyEl.querySelector('#tn-all-reset');
      if (allReset) allReset.addEventListener('click', function () {
        Object.values(state.counters).forEach(function (c) { if (c) { c.val = 0; c.failed = false; } });
        addHistory('Contadores zerados');
        pushFirebase(); render();
      });

      bodyEl.querySelectorAll('button[data-act]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-cid');
          var act = btn.getAttribute('data-act');
          var c = state.counters && state.counters[cid];
          if (!c) return;
          if (act === 'delta') {
            var d = parseInt(btn.getAttribute('data-d'), 10) || 0;
            c.val = applyDelta(c.val, d);
            addHistory(c.name + ': ' + (d > 0 ? '+' + d : d) + ' → ' + c.val);
          } else if (act === 'relief') {
            c.val = applyDelta(c.val, -(state.reliefAmount || 2));
            addHistory(c.name + ' usou ' + state.reliefActionName + ' (−' + (state.reliefAmount || 2) + ') → ' + c.val);
          } else if (act === 'pass') {
            c.val = state.successResetTo != null ? state.successResetTo : 2;
            c.failed = false;
            addHistory('✅ ' + c.name + ' passou em ' + state.triggerLabel + ' (voltou para ' + c.val + ')');
          } else if (act === 'fail') {
            c.failed = true;
            addHistory('💀 ' + c.name + ' FALHOU em ' + state.triggerLabel + ' (' + state.failLabel + ')!');
          } else if (act === 'rescue') {
            c.failed = false;
            c.val = state.successResetTo != null ? state.successResetTo : 2;
            addHistory('🤝 ' + c.name + ' foi resgatado (voltou para ' + c.val + ')');
          } else if (act === 'del') {
            delete state.counters[cid];
          }
          pushFirebase();
          render();
        });
      });

      var tsel = bodyEl.querySelector('#tn-table-sel');
      if (tsel) tsel.addEventListener('change', function (e) {
        state.tableId = e.target.value;
        saveLocal();
        render();
      });

      var dsel = bodyEl.querySelector('#tn-die-sel');
      if (dsel) dsel.addEventListener('change', function (e) {
        var tbl = getCurrentTable();
        tbl.die = parseInt(e.target.value, 10) || 10;
        saveLocal();
        render();
      });

      var rollBtn = bodyEl.querySelector('#tn-roll-btn');
      if (rollBtn) rollBtn.addEventListener('click', function () {
        var tbl = getCurrentTable();
        var die = tbl.die || 10;
        var roll = 1 + Math.floor(Math.random() * die);
        var ev = resolveEventRoll(tbl, roll);
        if (!ev) return;
        ev.ts = Date.now();
        state.lastEvent = ev;
        addHistory('🎲 [' + roll + '/d' + die + '] ' + ev.title + (ev.test ? ' (' + ev.test + ')' : ''));
        if (typeof opts.onLog === 'function') {
          opts.onLog('🔥 ' + state.sceneTitle, '<b>[' + roll + '/d' + die + '] ' + esc(ev.title) + '</b>' + (ev.test ? ' · <i>' + esc(ev.test) + '</i>' : '') + ' — ' + esc(ev.effect));
        }
        pushFirebase();
        render();
      });

      var qteBtn = bodyEl.querySelector('#tn-fire-qte-btn');
      if (qteBtn && state.lastEvent) qteBtn.addEventListener('click', function () {
        if (typeof opts.onTriggerQte === 'function') {
          opts.onTriggerQte(state.lastEvent.qteAttr, state.lastEvent.qteCd, state.lastEvent.title);
        }
      });

      var togEd = bodyEl.querySelector('#tn-toggle-editor');
      if (togEd) togEd.addEventListener('click', function () { editorOpen = !editorOpen; render(); });

      var addEnt = bodyEl.querySelector('#tn-add-entry');
      if (addEnt) addEnt.addEventListener('click', function () {
        var tbl = getCurrentTable();
        var rng = prompt('Faixa do dado (ex: 1-2 ou 5):', '1');
        if (!rng) return;
        var parts = rng.split(/[-–]/).map(function (x) { return parseInt(x.trim(), 10); });
        var mn = parts[0] || 1, mx = parts[1] || mn;
        var title = prompt('Título do evento:', 'Novo Evento');
        if (!title) return;
        var test = prompt('Teste/CD (opcional, ex: DES CD 14):', '') || '';
        var effect = prompt('Efeito mecânico:', '') || '';
        tbl.entries.push({ min: mn, max: mx, title: title.trim(), test: test.trim(), qteAttr: '', qteCd: 0, effect: effect.trim() });
        saveLocal(); render();
      });

      bodyEl.querySelectorAll('button[data-del-entry]').forEach(function (b) {
        b.addEventListener('click', function () {
          var tbl = getCurrentTable();
          tbl.entries.splice(parseInt(b.getAttribute('data-del-entry'), 10), 1);
          saveLocal(); render();
        });
      });

      var expBtn = bodyEl.querySelector('#tn-exp-json');
      if (expBtn) expBtn.addEventListener('click', function () {
        var tbl = getCurrentTable();
        var blob = new Blob([JSON.stringify(tbl, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'tabela-tensao-' + (tbl.id || 'custom') + '.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      });

      var impInp = bodyEl.querySelector('#tn-imp-json');
      if (impInp) impInp.addEventListener('change', function (ev) {
        var f = ev.target.files && ev.target.files[0];
        if (!f) return;
        var rd = new FileReader();
        rd.onload = function (re) {
          try {
            var parsed = JSON.parse(re.target.result);
            if (!parsed || !Array.isArray(parsed.entries)) throw new Error('JSON sem campo entries[]');
            var id = parsed.id || ('imp_' + Date.now());
            state.tables[id] = { id: id, name: parsed.name || 'Tabela Importada', die: parseInt(parsed.die, 10) || 10, entries: parsed.entries };
            state.tableId = id;
            saveLocal(); render();
          } catch (err) { alert('JSON inválido: ' + err.message); }
        };
        rd.readAsText(f);
      });

      var clrLog = bodyEl.querySelector('#tn-clear-log');
      if (clrLog) clrLog.addEventListener('click', function () {
        state.history = [];
        pushFirebase(); render();
      });
    }

    function attachSession(code) {
      if (tensionRef) { tensionRef.off(); tensionRef = null; }
      var S = window.OlaRPGSession;
      if (!code || !S) return;
      tensionRef = S.getSessionRef(code, 'tension');
      if (!tensionRef) return;
      // Ouve ações dos jogadores (ex.: quando um jogador clica em "Segurar Firme" na própria Ficha)
      tensionRef.on('value', function (snap) {
        var val = snap.val();
        if (!val) return;
        if (val.updatedAt && val.updatedAt === lastSyncedPushTs) return;
        if (val.counters) state.counters = val.counters;
        if (Array.isArray(val.history)) state.history = val.history;
        saveLocal();
        if (drawer.classList.contains('open')) render();
      });
    }

    render();
    return {
      attachSession: attachSession,
      refreshPlayers: function () { if (drawer.classList.contains('open')) render(); },
      open: function () { drawer.classList.add('open'); render(); },
      getState: function () { return state; }
    };
  }

  /* ── HUD SINCRONIZADA DO JOGADOR (FICHA FINAL) ── */
  function mountPlayer(opts) {
    opts = opts || {};
    injectStylesOnce();

    var hud = document.createElement('div');
    hud.id = 'tension-player-hud';
    hud.className = 'tn-player-hud';
    hud.innerHTML =
      '<div class="tn-ph-head" id="tn-ph-head">' +
        '<span class="tn-ph-title" id="tn-ph-title">🔥 CENA DE TENSÃO</span>' +
        '<button type="button" class="tn-btn" id="tn-ph-min" style="padding:2px 7px;">−</button>' +
      '</div>' +
      '<div class="tn-ph-body" id="tn-ph-body"></div>';
    document.body.appendChild(hud);

    var collapsed = false;
    var lastData = null;
    var tensionRef = null;
    var head = hud.querySelector('#tn-ph-head');
    var body = hud.querySelector('#tn-ph-body');
    var minBtn = hud.querySelector('#tn-ph-min');

    minBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      collapsed = !collapsed;
      body.style.display = collapsed ? 'none' : 'flex';
      minBtn.textContent = collapsed ? '+' : '−';
    });

    // Arrastável livremente pela barra superior
    var drag = null;
    head.addEventListener('mousedown', function (e) {
      if (e.target.closest('button')) return;
      var rect = hud.getBoundingClientRect();
      hud.style.transform = 'none';
      hud.style.left = rect.left + 'px';
      hud.style.top = rect.top + 'px';
      drag = { sx: e.clientX, sy: e.clientY, ox: rect.left, oy: rect.top };
    });
    window.addEventListener('mousemove', function (e) {
      if (!drag) return;
      hud.style.left = Math.max(4, Math.min(window.innerWidth - 120, drag.ox + (e.clientX - drag.sx))) + 'px';
      hud.style.top = Math.max(4, Math.min(window.innerHeight - 60, drag.oy + (e.clientY - drag.sy))) + 'px';
    });
    window.addEventListener('mouseup', function () { drag = null; });

    function renderPlayerHud(data) {
      lastData = data;
      if (!data || !data.active) {
        hud.classList.remove('show');
        return;
      }
      hud.classList.add('show');
      var myId = typeof opts.getPlayerId === 'function' ? String(opts.getPlayerId() || '') : '';
      hud.querySelector('#tn-ph-title').textContent = '🔥 ' + (data.sceneTitle || 'Cena de Tensão');

      var counters = Object.values(data.counters || {}).filter(Boolean);
      var myEntry = myId && data.counters ? data.counters[myId] : null;
      var thresh = data.threshold || 3;
      var reliefAmt = data.reliefAmount || 2;
      var reliefName = data.reliefActionName || 'Segurar Firme';

      var evHtml = data.lastEvent
        ? '<div class="tn-ev-card" style="padding:7px 9px;">' +
            '<div class="tn-ev-title" style="font-size:13px;">[' + data.lastEvent.roll + '/d' + (data.lastEvent.die || 10) + '] ' + esc(data.lastEvent.title) + '</div>' +
          '</div>'
        : '';

      var chipsHtml = '<div class="tn-ph-list">' + counters.map(function (c) {
        var cls = classifyLevel(c.val, thresh, c.failed);
        var isMe = myId && String(c.id) === myId;
        var stIcon = c.failed ? '💀' : (cls === 'trigger' ? '⚠️' : '');
        return '<span class="tn-ph-chip ' + cls + (isMe ? ' me' : '') + '">' +
          esc(c.name) + ': <strong>' + c.val + '/' + thresh + '</strong>' + (stIcon ? ' ' + stIcon : '') +
        '</span>';
      }).join('') + '</div>';

      var actionHtml = myEntry
        ? '<div class="tn-row" style="justify-content:space-between;">' +
            '<span style="font-size:12px;color:rgba(245,234,214,0.75);">Seu ' + esc(data.counterName || 'Equilíbrio') + ': <strong>' + myEntry.val + '/' + thresh + '</strong></span>' +
            '<button type="button" class="tn-btn ok" id="tn-ph-relief-btn"' + (myEntry.val <= 0 ? ' disabled style="opacity:.45;cursor:not-allowed;"' : '') + '>🛡️ ' + esc(reliefName) + ' (−' + reliefAmt + ')</button>' +
          '</div>'
        : '';

      body.innerHTML = evHtml + chipsHtml + actionHtml;
      body.style.display = collapsed ? 'none' : 'flex';

      var rBtn = body.querySelector('#tn-ph-relief-btn');
      if (rBtn && myEntry && tensionRef) {
        rBtn.addEventListener('click', function () {
          var nextVal = applyDelta(myEntry.val, -reliefAmt);
          var now = new Date();
          var time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
          var nextHist = Array.isArray(lastData.history) ? lastData.history.slice(0, 14) : [];
          nextHist.unshift({ ts: Date.now(), time: time, text: myEntry.name + ' usou ' + reliefName + ' (−' + reliefAmt + ') → ' + nextVal });
          tensionRef.update({
            ['counters/' + myId + '/val']: nextVal,
            history: nextHist,
            updatedAt: Date.now()
          }).catch(function () {});
          if (typeof opts.onToast === 'function') {
            opts.onToast('🛡️ ' + reliefName + '! Seu ' + (data.counterName || 'Equilíbrio') + ' caiu para ' + nextVal + '.');
          }
        });
      }
    }

    function attachSession(code) {
      if (tensionRef) { tensionRef.off(); tensionRef = null; }
      var S = window.OlaRPGSession;
      if (!code || !S) { hud.classList.remove('show'); return; }
      tensionRef = S.getSessionRef(code, 'tension');
      if (!tensionRef) return;
      tensionRef.on('value', function (snap) {
        renderPlayerHud(snap.val());
      });
    }

    return {
      attachSession: attachSession,
      detach: function () { if (tensionRef) { tensionRef.off(); tensionRef = null; } hud.classList.remove('show'); }
    };
  }

  return {
    PRESETS: PRESETS,
    DEFAULT_TABLES: DEFAULT_TABLES,
    classifyLevel: classifyLevel,
    applyDelta: applyDelta,
    resolveEventRoll: resolveEventRoll,
    mountGM: mountGM,
    mountPlayer: mountPlayer
  };
});
