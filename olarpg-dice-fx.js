/*!
 * OlaRPG Dice FX — Animação de d20 (2D SVG e 3D Canvas) compartilhada entre Ficha e Bestiário.
 * Inclui: engrenagem de configurações, escolha de cor, 2D/3D, exibir jogada dos companheiros,
 * manter rolagem até clicar, breakdown com tooltips por componente e banner de dano em vermelho.
 */
(function (root) {
  'use strict';

  var K_ANIM = 'rpg-d20-anim';
  var K_MODE = 'rpg-d20-mode';
  var K_COLOR = 'rpg-d20-color';
  var K_PEERS = 'rpg-d20-peers';
  var K_PIN = 'rpg-d20-pin';
  var K_REACT = 'rpg-reaction-windows';
  var K_MANUAL = 'olarpg-manual-mode';
  var K_SHOW_HP = 'olarpg-show-hp-others';
  var K_TOKEN = 'olarpg_my_token_style_v1';

  function getActiveTokenKey() {
    try {
      var fid = localStorage.getItem('rpg-ficha-ativa');
      if (fid) return K_TOKEN + '_' + fid;
    } catch (e) {}
    return K_TOKEN;
  }

  function clampFp(v) {
    var n = parseInt(v, 10);
    return (isNaN(n) || n < 1) ? 1 : (n > 4 ? 4 : n);
  }

  function getTokenStyle() {
    try {
      var key = getActiveTokenKey();
      var raw = localStorage.getItem(key);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return { color: parsed.color || '#38bdf8', avatar: parsed.avatar || null, footprint: clampFp(parsed.footprint) };
        }
      }
      // Se não há chave específica desta ficha, não herda imagem de outra ficha
      if (key === K_TOKEN) {
        var leg = localStorage.getItem(K_TOKEN);
        if (leg) {
          var lp = JSON.parse(leg);
          if (lp && typeof lp === 'object') return { color: lp.color || '#38bdf8', avatar: lp.avatar || null, footprint: clampFp(lp.footprint) };
        }
      }
    } catch (e) {}
    return { color: '#38bdf8', avatar: null, footprint: 1 };
  }

  function saveTokenStyle(style) {
    var clean = { color: (style && style.color) || '#38bdf8', avatar: (style && style.avatar) || null, footprint: clampFp(style && style.footprint) };
    try { localStorage.setItem(getActiveTokenKey(), JSON.stringify(clean)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('olarpg-token-style-changed', { detail: clean })); } catch (e) {}
    return clean;
  }

  function compressTokenAvatar(file, cb) {
    var reader = new FileReader();
    reader.onerror = function () { cb(null); };
    reader.onload = function (ev) {
      var img = new Image();
      img.onerror = function () { cb(null); };
      img.onload = function () {
        var size = 128;
        var off = document.createElement('canvas');
        off.width = size; off.height = size;
        var octx = off.getContext('2d');
        var minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
        var sx = Math.floor(((img.naturalWidth || img.width) - minSide) / 2);
        var sy = Math.floor(((img.naturalHeight || img.height) - minSide) / 2);
        octx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        var url = off.toDataURL('image/webp', 0.82);
        if (url.indexOf('data:image/webp') !== 0) url = off.toDataURL('image/jpeg', 0.82);
        cb(url);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function getBool(k, def) {
    try {
      var v = localStorage.getItem(k);
      if (v === null) return def;
      return v !== 'false';
    } catch (e) { return def; }
  }
  function setVal(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { } }

  function isEnabled() { return getBool(K_ANIM, true); }
  function isPeersEnabled() { return getBool(K_PEERS, true); }
  function isPinned() { return getBool(K_PIN, false); }
  function isReactionsEnabled() { return getBool(K_REACT, true); }
  function isManualMode() { return getBool(K_MANUAL, false); }
  function isShowHpToOthers() { return getBool(K_SHOW_HP, true); }
  function getMode() { try { return localStorage.getItem(K_MODE) === '2d' ? '2d' : '3d'; } catch (e) { return '3d'; } }
  function getColor() { try { return localStorage.getItem(K_COLOR) || '#c9921a'; } catch (e) { return '#c9921a'; } }

  function _esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function _hexToRgb(hex) {
    hex = String(hex || '#c9921a').replace('#', '');
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    var n = parseInt(hex, 16);
    if (isNaN(n)) return { r: 201, g: 146, b: 26 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function _mixRgb(c, t, target) {
    return 'rgb(' + Math.round(c.r + (target - c.r) * t) + ',' + Math.round(c.g + (target - c.g) * t) + ',' + Math.round(c.b + (target - c.b) * t) + ')';
  }

  /* ── CSS INJETADO UMA VEZ ── */
  function injectStyles() {
    if (document.getElementById('ola-dice-fx-style')) return;
    var st = document.createElement('style');
    st.id = 'ola-dice-fx-style';
    st.textContent = `
      .odx-cfg-wrap{position:relative;display:inline-flex;align-items:center;margin-left:6px}
      .odx-gear-btn{width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.05);border:1px solid rgba(201,146,26,.38);color:#f3c358;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:all .2s ease}
      .odx-gear-btn:hover,.odx-gear-btn.active{background:rgba(201,146,26,.24);border-color:#ffd978;transform:rotate(30deg);color:#fff}
      .odx-popover{display:none;position:absolute;top:calc(100% + 10px);right:0;width:300px;background:linear-gradient(180deg,#161321 0%,#0d0b14 100%);border:1px solid #c9921a;border-radius:9px;padding:14px;box-shadow:0 14px 44px rgba(0,0,0,.9),0 0 22px rgba(201,146,26,.18);z-index:2200;color:#f5ead6}
      .odx-popover.open{display:block}
      .odx-pop-title{font-family:'Cinzel',serif;font-size:13px;font-weight:700;letter-spacing:.08em;color:#f3c358;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid rgba(201,146,26,.28)}
      .odx-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:5px 0;padding:5px 8px;border-radius:5px;background:rgba(255,255,255,.035);border:1px solid rgba(201,146,26,.24);font-family:'Share Tech Mono',monospace;font-size:10.5px;color:#d6c5a3;cursor:pointer}
      .odx-toggle input{accent-color:#c9921a;cursor:pointer}
      .odx-sec{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#9e9588;margin:10px 0 6px}
      .odx-switch{display:grid;grid-template-columns:1fr 1fr;gap:6px}
      .odx-mode-btn{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.14);border-radius:5px;color:#cfc5b4;font-family:'Share Tech Mono',monospace;font-size:11px;padding:6px 8px;cursor:pointer;transition:all .15s}
      .odx-mode-btn.active{background:rgba(201,146,26,.26);border-color:#f3c358;color:#ffe394;font-weight:700}
      .odx-colors{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
      .odx-swatch{width:24px;height:24px;border-radius:50%;border:2px solid rgba(255,255,255,.22);cursor:pointer;transition:transform .15s,border-color .15s;padding:0}
      .odx-swatch:hover,.odx-swatch.active{transform:scale(1.12);border-color:#fff;box-shadow:0 0 10px rgba(255,255,255,.5)}
      .odx-color-inp{width:28px;height:26px;border:1px solid rgba(201,146,26,.5);border-radius:5px;background:#0b0a12;padding:1px;cursor:pointer}
      .odx-test-btn{width:100%;margin-top:11px;background:linear-gradient(180deg,rgba(201,146,26,.28),rgba(120,80,14,.45));border:1px solid rgba(243,195,88,.65);border-radius:5px;color:#ffe394;font-family:'Cinzel',serif;font-size:11.5px;font-weight:700;letter-spacing:.08em;padding:7px 10px;cursor:pointer}
      .odx-test-btn:hover{background:linear-gradient(180deg,rgba(201,146,26,.42),rgba(145,96,18,.62));color:#fff}

      #odx-overlay{position:fixed;inset:0;z-index:99985;display:none;align-items:center;justify-content:center;background:radial-gradient(circle at center,rgba(10,8,16,.34) 0%,rgba(5,4,9,.64) 100%);cursor:pointer;user-select:none;opacity:1;transition:opacity .7s ease-out}
      #odx-overlay.active{display:flex}
      #odx-overlay.fading-out{opacity:0 !important;pointer-events:none}
      .odx-stage{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;max-width:94vw}
      .odx-shadow{position:absolute;top:150px;width:108px;height:22px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.72) 0%,rgba(0,0,0,0) 72%);pointer-events:none}
      .odx-die-2d{position:relative;width:136px;height:136px;will-change:transform;pointer-events:none}
      .odx-die-svg{width:100%;height:100%;display:block}
      .odx-die-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Cinzel',serif;font-size:38px;font-weight:900;color:#fff6d6;text-shadow:0 2px 8px rgba(0,0,0,.95),0 0 14px rgba(243,195,88,.6);padding-top:4px}
      #odx-canvas-3d{width:236px;height:236px;display:none;pointer-events:none}

      .odx-card{margin-top:10px;padding:10px 18px;border-radius:8px;background:linear-gradient(180deg,rgba(20,16,28,.97) 0%,rgba(11,9,16,.99) 100%);border:1px solid rgba(243,195,88,.68);box-shadow:0 10px 30px rgba(0,0,0,.88),0 0 20px rgba(201,146,26,.24);text-align:center;opacity:0;transform:translateY(8px);transition:opacity .22s ease,transform .22s ease;pointer-events:auto;cursor:default}
      .odx-card.show{opacity:1;transform:translateY(0)}
      .odx-actor{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#f3c358;margin-bottom:2px}
      .odx-label{font-family:'Cinzel',serif;font-size:13px;font-weight:700;letter-spacing:.08em;color:#f5ead6;margin-bottom:6px}
      .odx-parts{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;font-family:'Share Tech Mono',monospace;font-size:14px}
      .odx-part{position:relative;display:inline-flex;align-items:center;padding:2px 8px;border-radius:4px;background:rgba(255,255,255,.07);border:1px solid rgba(201,146,26,.35);color:#f5ead6;cursor:help;transition:border-color .15s,background .15s}
      .odx-part:hover{border-color:#ffd978;background:rgba(201,146,26,.25);color:#fff}
      .odx-part.total{background:rgba(201,146,26,.28);border-color:#f3c358;color:#ffe394;font-family:'Cinzel',serif;font-size:18px;font-weight:800;padding:2px 11px}
      .odx-op{color:#9e9588;font-size:13px}
      .odx-tip{display:none;position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);white-space:nowrap;padding:4px 9px;border-radius:4px;background:#09080e;border:1px solid #f3c358;color:#ffe394;font-family:'Share Tech Mono',monospace;font-size:10.5px;box-shadow:0 4px 14px rgba(0,0,0,.9);z-index:20;pointer-events:none}
      .odx-part:hover .odx-tip,.odx-dmg-box:hover .odx-tip{display:block}
      .odx-dmg-box{position:relative;display:none;margin-top:8px;padding:6px 14px;border-radius:6px;background:linear-gradient(180deg,rgba(165,24,24,.38) 0%,rgba(95,12,12,.58) 100%);border:1.5px solid #ff5c5c;color:#ff8a80;font-family:'Cinzel',serif;font-size:16px;font-weight:800;letter-spacing:.08em;box-shadow:0 0 18px rgba(231,76,60,.35);cursor:help}
      .odx-dmg-box.show{display:inline-flex;align-items:center;gap:6px}
      .odx-hint{position:fixed;bottom:22px;font-family:'Share Tech Mono',monospace;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:rgba(245,234,214,.52);pointer-events:none}
    `;
    document.head.appendChild(st);
  }

  /* ── DOM DO OVERLAY E ENGRENAGEM ── */
  function ensureOverlay() {
    if (document.getElementById('odx-overlay')) return;
    var div = document.createElement('div');
    div.id = 'odx-overlay';
    div.innerHTML =
      '<div class="odx-stage">' +
        '<canvas id="odx-canvas-3d" width="472" height="472"></canvas>' +
        '<div class="odx-shadow" id="odx-shadow"></div>' +
        '<div class="odx-die-2d" id="odx-die-2d">' +
          '<svg class="odx-die-svg" viewBox="0 0 200 200" aria-hidden="true">' +
            '<defs>' +
              '<radialGradient id="odxBody" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#3c2b10"/><stop offset="62%" stop-color="#191208"/><stop offset="100%" stop-color="#0b0804"/></radialGradient>' +
              '<linearGradient id="odxEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1c4"/><stop offset="50%" stop-color="#f3c358"/><stop offset="100%" stop-color="#b4760e"/></linearGradient>' +
            '</defs>' +
            '<polygon points="100,10 177.9,55 177.9,145 100,190 22.1,145 22.1,55" fill="url(#odxBody)"/>' +
            '<g fill="rgba(255,214,120,0.16)"><polygon points="100,47 100,10 177.9,55"/><polygon points="150.2,129 177.9,145 100,190"/><polygon points="49.8,129 22.1,145 22.1,55"/></g>' +
            '<polygon points="100,47 150.2,129 49.8,129" fill="rgba(255,226,150,0.14)"/>' +
            '<g stroke="url(#odxEdge)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">' +
              '<polygon points="100,10 177.9,55 177.9,145 100,190 22.1,145 22.1,55" stroke-width="5"/>' +
              '<polygon points="100,47 150.2,129 49.8,129"/>' +
              '<path d="M100 47V10M100 47 22.1 55M100 47l77.9 8M150.2 129l27.7 16M150.2 129l-50.2 61M150.2 129l27.7-74M49.8 129l-27.7 16M49.8 129l50.2 61M49.8 129 22.1 55"/>' +
            '</g>' +
          '</svg>' +
          '<div class="odx-die-num" id="odx-die-num">20</div>' +
        '</div>' +
        '<div class="odx-card" id="odx-card" onclick="event.stopPropagation()">' +
          '<div class="odx-actor" id="odx-actor"></div>' +
          '<div class="odx-label" id="odx-label">TESTE</div>' +
          '<div class="odx-parts" id="odx-parts"></div>' +
          '<div class="odx-dmg-box" id="odx-dmg-box"></div>' +
        '</div>' +
      '</div>' +
      '<div class="odx-hint" id="odx-hint">clique fora para fechar</div>';
    document.body.appendChild(div);
  }

  function mountGearWidget() {
    if (document.getElementById('odx-cfg-wrap')) return;
    // Remove engrenagem antiga se existir
    var oldCfg = document.getElementById('cfg-wrap');
    if (oldCfg && oldCfg.parentElement) oldCfg.parentElement.removeChild(oldCfg);
    var vol = document.getElementById('rpgVolumeWidget');
    if (!vol || !vol.parentElement) return;
    var wrap = document.createElement('div');
    wrap.className = 'odx-cfg-wrap';
    wrap.id = 'odx-cfg-wrap';
    wrap.innerHTML =
      '<button type="button" class="odx-gear-btn" id="odx-gear-btn" title="Configurações da animação de dados">⚙️</button>' +
      '<div class="odx-popover" id="odx-popover">' +
        '<div class="odx-pop-title">⚙️ Configurações de Dados</div>' +
        '<label class="odx-toggle"><span>🎬 Animação d20 na tela</span><input type="checkbox" id="odx-chk-anim"></label>' +
        '<label class="odx-toggle"><span>👥 Exibir jogada dos companheiros</span><input type="checkbox" id="odx-chk-peers"></label>' +
        '<label class="odx-toggle"><span>📌 Manter na tela até clicar</span><input type="checkbox" id="odx-chk-pin"></label>' +
        '<label class="odx-toggle"><span>⚡ Janelas de reação (5s)</span><input type="checkbox" id="odx-chk-react"></label>' +
        '<label class="odx-toggle" title="Ao clicar em Usar ou Atacar, apenas desconta Foco e Stamina (sem rolagens automáticas ou mira)"><span>✍️ Modo Manual (só desconta recursos)</span><input type="checkbox" id="odx-chk-manual"></label>' +
        '<label class="odx-toggle" title="Permite que outros jogadores vejam sua barra de HP no Mapa Tático (o Mestre sempre vê)"><span>❤️ Mostrar meu HP no mapa</span><input type="checkbox" id="odx-chk-show-hp"></label>' +
        '<div class="odx-sec">Modo da Animação</div>' +
        '<div class="odx-switch">' +
          '<button type="button" class="odx-mode-btn" id="odx-btn-2d">🎨 2D Clássico</button>' +
          '<button type="button" class="odx-mode-btn" id="odx-btn-3d">🧊 3D Real</button>' +
        '</div>' +
        '<div class="odx-sec">Cor do Dado</div>' +
        '<div class="odx-colors">' +
          '<button type="button" class="odx-swatch" data-col="#c9921a" style="background:#c9921a;" title="Dourado Real"></button>' +
          '<button type="button" class="odx-swatch" data-col="#b82525" style="background:#b82525;" title="Rubi Sangue"></button>' +
          '<button type="button" class="odx-swatch" data-col="#2563c9" style="background:#2563c9;" title="Safira Arcana"></button>' +
          '<button type="button" class="odx-swatch" data-col="#1e8a4c" style="background:#1e8a4c;" title="Esmeralda"></button>' +
          '<button type="button" class="odx-swatch" data-col="#7e3cc9" style="background:#7e3cc9;" title="Ametista Sombria"></button>' +
          '<button type="button" class="odx-swatch" data-col="#5c6678" style="background:#5c6678;" title="Obsidiana Prata"></button>' +
          '<input type="color" class="odx-color-inp" id="odx-col-inp" value="#c9921a" title="Cor personalizada">' +
        '</div>' +
        '<button type="button" class="odx-test-btn" id="odx-test-btn">🎲 Testar Animação</button>' +
        '<div class="odx-sec" style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(201,146,26,0.22);">🎭 Meu Token no Mapa</div>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:6px;">' +
          '<div id="odx-tok-preview" style="width:42px;height:42px;border-radius:6px;border:2px solid #38bdf8;background:#38bdf844;background-size:cover;background-position:center;flex-shrink:0;"></div>' +
          '<div style="display:flex;flex-direction:column;gap:5px;flex:1;">' +
            '<div style="display:flex;align-items:center;gap:6px;">' +
              '<input type="color" class="odx-color-inp" id="odx-tok-col" value="#38bdf8" title="Cor da borda/fundo do token">' +
              '<label class="odx-mode-btn" style="flex:1;text-align:center;cursor:pointer;padding:4px 6px;font-size:11px;">🖼️ Foto<input type="file" id="odx-tok-file" accept="image/*" style="display:none;"></label>' +
              '<button type="button" class="odx-mode-btn" id="odx-tok-clear" style="padding:4px 7px;font-size:11px;" title="Remover foto do token">✕</button>' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
              '<span style="font-size:11px;color:rgba(245,234,214,0.72);">Tamanho</span>' +
              '<select id="odx-tok-size" style="background:#090b12;color:#f5ead6;border:1px solid rgba(201,146,26,0.4);border-radius:5px;padding:3px 6px;font-size:11px;cursor:pointer;">' +
                '<option value="1">1×1 (Médio)</option>' +
                '<option value="2">2×2 (Grande)</option>' +
                '<option value="3">3×3 (Enorme)</option>' +
                '<option value="4">4×4 (Colossal)</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    vol.parentElement.insertBefore(wrap, vol.nextSibling);

    var btn = wrap.querySelector('#odx-gear-btn');
    var pop = wrap.querySelector('#odx-popover');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = pop.classList.toggle('open');
      btn.classList.toggle('active', open);
      if (open) syncUI();
    });
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) { pop.classList.remove('open'); btn.classList.remove('active'); }
    });

    wrap.querySelector('#odx-chk-anim').addEventListener('change', function () { setVal(K_ANIM, this.checked); syncUI(); });
    wrap.querySelector('#odx-chk-peers').addEventListener('change', function () { setVal(K_PEERS, this.checked); syncUI(); });
    wrap.querySelector('#odx-chk-pin').addEventListener('change', function () { setVal(K_PIN, this.checked); syncUI(); });
    wrap.querySelector('#odx-chk-react').addEventListener('change', function () { setVal(K_REACT, this.checked); syncUI(); });
    wrap.querySelector('#odx-chk-manual').addEventListener('change', function () {
      setVal(K_MANUAL, this.checked);
      syncUI();
      try { window.dispatchEvent(new CustomEvent('olarpg-manual-mode-changed', { detail: { enabled: this.checked } })); } catch (e) {}
    });
    wrap.querySelector('#odx-chk-show-hp').addEventListener('change', function () {
      setVal(K_SHOW_HP, this.checked);
      syncUI();
      try { window.dispatchEvent(new CustomEvent('olarpg-show-hp-changed', { detail: { enabled: this.checked } })); } catch (e) {}
    });
    wrap.querySelector('#odx-btn-2d').addEventListener('click', function () { setVal(K_MODE, '2d'); syncUI(); });
    wrap.querySelector('#odx-btn-3d').addEventListener('click', function () { setVal(K_MODE, '3d'); syncUI(); });
    wrap.querySelectorAll('.odx-swatch').forEach(function (sw) {
      sw.addEventListener('click', function () { setVal(K_COLOR, sw.dataset.col); syncUI(); });
    });
    wrap.querySelector('#odx-col-inp').addEventListener('input', function () { setVal(K_COLOR, this.value); syncUI(); });
    wrap.querySelector('#odx-tok-col').addEventListener('input', function () {
      var cur = getTokenStyle();
      cur.color = this.value;
      saveTokenStyle(cur);
      syncUI();
    });
    wrap.querySelector('#odx-tok-file').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      compressTokenAvatar(f, function (dataUrl) {
        if (!dataUrl) return;
        var cur = getTokenStyle();
        cur.avatar = dataUrl;
        saveTokenStyle(cur);
        syncUI();
      });
      this.value = '';
    });
    wrap.querySelector('#odx-tok-clear').addEventListener('click', function () {
      var cur = getTokenStyle();
      cur.avatar = null;
      saveTokenStyle(cur);
      syncUI();
    });
    wrap.querySelector('#odx-tok-size').addEventListener('change', function () {
      var cur = getTokenStyle();
      cur.footprint = clampFp(this.value);
      saveTokenStyle(cur);
      syncUI();
    });
    wrap.querySelector('#odx-test-btn').addEventListener('click', function () {
      pop.classList.remove('open'); btn.classList.remove('active');
      var sample = 2 + Math.floor(Math.random() * 18);
      play({
        value: sample,
        actor: 'Prévia',
        label: 'Ataque · Espada Longa',
        mod: 5,
        parts: [
          { label: 'Rolagem natural do d20', val: sample, isDie: true },
          { label: 'Atributo + Arma', val: 3 },
          { label: 'Empenho (1d4)', val: 2 }
        ],
        dmg: { total: 13, text: '1d8 [8] + 3 FOR + 2', target: 'Alvo de Treino' }
      });
    });
    syncUI();
  }

  function applySvgColor(hex) {
    var c = _hexToRgb(hex);
    var bStops = document.querySelectorAll('#odxBody stop');
    if (bStops.length >= 3) {
      bStops[0].setAttribute('stop-color', _mixRgb(c, 0.55, 0));
      bStops[1].setAttribute('stop-color', _mixRgb(c, 0.78, 0));
      bStops[2].setAttribute('stop-color', _mixRgb(c, 0.9, 0));
    }
    var eStops = document.querySelectorAll('#odxEdge stop');
    if (eStops.length >= 3) {
      eStops[0].setAttribute('stop-color', _mixRgb(c, 0.72, 255));
      eStops[1].setAttribute('stop-color', 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')');
      eStops[2].setAttribute('stop-color', _mixRgb(c, 0.45, 0));
    }
    var die2d = document.getElementById('odx-die-2d');
    if (die2d) die2d.style.filter = 'drop-shadow(0 10px 24px rgba(0,0,0,0.85)) drop-shadow(0 0 22px rgba(' + c.r + ',' + c.g + ',' + c.b + ',0.45))';
  }

  function syncUI() {
    var on = isEnabled(), peers = isPeersEnabled(), pin = isPinned(), mode = getMode(), col = getColor();
    var c1 = document.getElementById('odx-chk-anim'); if (c1) c1.checked = on;
    var cOld = document.getElementById('dx-d20-anim-chk'); if (cOld) cOld.checked = on;
    var c2 = document.getElementById('odx-chk-peers'); if (c2) c2.checked = peers;
    var c3 = document.getElementById('odx-chk-pin'); if (c3) c3.checked = pin;
    var c4 = document.getElementById('odx-chk-react'); if (c4) c4.checked = isReactionsEnabled();
    var c5 = document.getElementById('odx-chk-manual'); if (c5) c5.checked = isManualMode();
    var c6 = document.getElementById('odx-chk-show-hp'); if (c6) c6.checked = isShowHpToOthers();
    var ts = getTokenStyle();
    var tc = document.getElementById('odx-tok-col'); if (tc) tc.value = ts.color;
    var tsz = document.getElementById('odx-tok-size'); if (tsz) tsz.value = String(ts.footprint || 1);
    var tp = document.getElementById('odx-tok-preview');
    if (tp) {
      tp.style.borderColor = ts.color;
      tp.style.backgroundColor = ts.color + '44';
      tp.style.backgroundImage = ts.avatar ? ('url(' + ts.avatar + ')') : 'none';
    }
    var b2 = document.getElementById('odx-btn-2d'); if (b2) b2.classList.toggle('active', mode === '2d');
    var b3 = document.getElementById('odx-btn-3d'); if (b3) b3.classList.toggle('active', mode === '3d');
    var ci = document.getElementById('odx-col-inp'); if (ci) ci.value = col;
    document.querySelectorAll('.odx-swatch').forEach(function (sw) {
      sw.classList.toggle('active', (sw.dataset.col || '').toLowerCase() === col.toLowerCase());
    });
    applySvgColor(col);
  }

  /* ── SOM SINTETIZADO DO DADO ── */
  function playClack(volScale) {
    try {
      var master = (typeof root.getMasterVolume === 'function') ? root.getMasterVolume() : 0.35;
      if (master <= 0) return;
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!root._odxClackCtx) root._odxClackCtx = new AC();
      var ctx = root._odxClackCtx;
      if (ctx.state === 'suspended') ctx.resume();
      var now = ctx.currentTime;
      var osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240 + Math.random() * 140, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.055);
      var g = Math.min(0.42, 0.3 * master * (volScale || 1));
      gain.gain.setValueAtTime(g, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.065);
    } catch (e) { }
  }

  /* ── MOTOR 3D DE ICOSAEDRO ── */
  var _ICO = (function () {
    var phi = (1 + Math.sqrt(5)) / 2;
    var raw = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map(function (v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0]/l, v[1]/l, v[2]/l]; });
    var faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];
    var f0 = faces[0], v0 = raw[f0[0]], v1 = raw[f0[1]], v2 = raw[f0[2]];
    var c0 = [(v0[0]+v1[0]+v2[0])/3, (v0[1]+v1[1]+v2[1])/3, (v0[2]+v1[2]+v2[2])/3];
    var cl = Math.hypot(c0[0], c0[1], c0[2]);
    var zAx = [c0[0]/cl, c0[1]/cl, c0[2]/cl];
    var uRaw = [v0[0]-c0[0], v0[1]-c0[1], v0[2]-c0[2]];
    var dotUZ = uRaw[0]*zAx[0] + uRaw[1]*zAx[1] + uRaw[2]*zAx[2];
    var yAx = [uRaw[0]-dotUZ*zAx[0], uRaw[1]-dotUZ*zAx[1], uRaw[2]-dotUZ*zAx[2]];
    var yl = Math.hypot(yAx[0], yAx[1], yAx[2]);
    yAx = [-yAx[0]/yl, -yAx[1]/yl, -yAx[2]/yl];
    var xAx = [yAx[1]*zAx[2]-yAx[2]*zAx[1], yAx[2]*zAx[0]-yAx[0]*zAx[2], yAx[0]*zAx[1]-yAx[1]*zAx[0]];
    var verts = raw.map(function (v) {
      return [
        v[0]*xAx[0]+v[1]*xAx[1]+v[2]*xAx[2],
        v[0]*yAx[0]+v[1]*yAx[1]+v[2]*yAx[2],
        v[0]*zAx[0]+v[1]*zAx[1]+v[2]*zAx[2]
      ];
    });
    return { verts: verts, faces: faces };
  })();

  function renderIco3D(canvas, rx, ry, rz, offsetX, offsetY, scaleFactor, face0Text, otherNums, hexColor) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2 + offsetX, cy = H / 2 + offsetY;
    var c = _hexToRgb(hexColor);

    var shY = H * 0.78, shScale = Math.max(0.38, 1 + offsetY / 260);
    ctx.save();
    ctx.translate(cx, shY);
    ctx.scale(shScale, shScale * 0.24);
    var shGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 110);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.68)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath(); ctx.arc(0, 0, 110, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    var cosX = Math.cos(rx), sinX = Math.sin(rx);
    var cosY = Math.cos(ry), sinY = Math.sin(ry);
    var cosZ = Math.cos(rz), sinZ = Math.sin(rz);
    var rotV = _ICO.verts.map(function (v) {
      var x = v[0], y = v[1], z = v[2];
      var y1 = y*cosX - z*sinX, z1 = y*sinX + z*cosX;
      var x2 = x*cosY + z1*sinY, z2 = -x*sinY + z1*cosY;
      return [x2*cosZ - y1*sinZ, x2*sinZ + y1*cosZ, z2];
    });

    var R = 122 * scaleFactor, fov = 4.2;
    var proj = rotV.map(function (v) {
      var k = fov / (fov - v[2]);
      return [cx + v[0]*R*k, cy + v[1]*R*k, v[2], k];
    });

    var L = [-0.36, -0.52, 0.77], drawList = [];
    for (var i = 0; i < _ICO.faces.length; i++) {
      var f = _ICO.faces[i], a = rotV[f[0]], b = rotV[f[1]], d = rotV[f[2]];
      var ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
      var vx = d[0]-a[0], vy = d[1]-a[1], vz = d[2]-a[2];
      var nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx;
      var nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      var mx = (a[0]+b[0]+d[0])/3, my = (a[1]+b[1]+d[1])/3, mz = (a[2]+b[2]+d[2])/3;
      if (nx*mx + ny*my + nz*mz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      if (nz <= 0.02) continue;
      var diff = Math.max(0, nx*L[0] + ny*L[1] + nz*L[2]);
      var spec = Math.pow(Math.max(0, 2*diff*nz - L[2]), 14);
      drawList.push({ i: i, f: f, z: mz, nz: nz, diff: diff, spec: spec });
    }
    drawList.sort(function (a, b) { return a.z - b.z; });

    var edgeCol = _mixRgb(c, 0.65, 255);
    drawList.forEach(function (item) {
      var p0 = proj[item.f[0]], p1 = proj[item.f[1]], p2 = proj[item.f[2]];
      var shade = 0.24 + item.diff * 0.72, sp = item.spec * 115;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
      ctx.closePath();
      ctx.fillStyle = 'rgb(' + Math.min(255, Math.round(c.r*shade+sp)) + ',' + Math.min(255, Math.round(c.g*shade+sp)) + ',' + Math.min(255, Math.round(c.b*shade+sp)) + ')';
      ctx.fill();
      ctx.strokeStyle = edgeCol; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();

      if (item.nz > 0.38) {
        var gx = (p0[0]+p1[0]+p2[0])/3, gy = (p0[1]+p1[1]+p2[1])/3;
        var txt = item.i === 0 ? String(face0Text) : String(otherNums[item.i % otherNums.length]);
        var alpha = Math.min(1, (item.nz - 0.35) * 1.85);
        var fs = Math.round(34 * scaleFactor * (0.62 + 0.38 * item.nz));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '900 ' + fs + 'px Cinzel, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(txt, gx + 1.5, gy + 2);
        ctx.fillStyle = '#fff9e6'; ctx.fillText(txt, gx, gy);
        ctx.restore();
      }
    });
  }

  /* ── RENDERIZAÇÃO DO BREAKDOWN COM TOOLTIPS E DANO EM VERMELHO ── */
  function renderPartsHtml(value, mod, parts) {
    var list = Array.isArray(parts) && parts.length ? parts.slice() : null;
    if (!list) {
      list = [{ label: 'Rolagem natural do d20', val: value, isDie: true }];
      if (mod) list.push({ label: 'Modificador / Bônus do teste', val: mod });
    }
    var total = 0;
    var html = [];
    list.forEach(function (p, idx) {
      var v = parseInt(p.val, 10) || 0;
      total += v;
      if (idx > 0) html.push('<span class="odx-op">' + (v >= 0 ? '+' : '−') + '</span>');
      var disp = p.isDie ? ('d20: ' + v) : (idx === 0 ? String(v) : String(Math.abs(v)));
      html.push('<span class="odx-part">' + _esc(disp) + '<span class="odx-tip">' + _esc(p.label || 'Bônus') + ': ' + (v >= 0 && !p.isDie ? '+' : '') + v + '</span></span>');
    });
    html.push('<span class="odx-op">=</span>');
    html.push('<span class="odx-part total">' + total + '<span class="odx-tip">Total final do teste</span></span>');
    return html.join('');
  }

  /* ── ENGINE DE REPRODUÇÃO ── */
  var _raf = null, _holdTimer = null, _fadeTimer = null, _activeStartFade = null, _activePin = false;
  var _pendingDmg = null, _pendingDmgTs = 0;

  function isActive() {
    var ov = document.getElementById('odx-overlay');
    return !!(ov && ov.classList.contains('active'));
  }

  function _applyDmgDom(box, dmgInfo) {
    if (!box) return;
    if (!dmgInfo || (!dmgInfo.miss && !(dmgInfo.total > 0))) {
      box.classList.remove('show');
      box.innerHTML = '';
      return;
    }
    if (dmgInfo.miss) {
      var missTip = (dmgInfo.critFail ? 'Falha crítica no ataque' : 'O ataque não superou a CA do alvo') + (dmgInfo.target ? ' · Alvo: ' + dmgInfo.target : '');
      box.innerHTML = '❌ ERROU' + '<span class="odx-tip">' + _esc(missTip) + '</span>';
    } else {
      var tip = (dmgInfo.text ? 'Rolagem de dano: ' + dmgInfo.text : 'Dano total causado') + (dmgInfo.target ? ' · Alvo: ' + dmgInfo.target : '');
      box.innerHTML = '🩸 ' + (dmgInfo.crit ? 'DANO CRÍTICO: ' : 'DANO: ') + dmgInfo.total +
        '<span class="odx-tip">' + _esc(tip) + '</span>';
    }
    box.classList.add('show');
  }

  function setDamage(dmgInfo) {
    ensureOverlay();
    var box = document.getElementById('odx-dmg-box');
    if (!dmgInfo || (!dmgInfo.miss && !(dmgInfo.total > 0))) {
      _pendingDmg = null;
      _pendingDmgTs = 0;
      _applyDmgDom(box, null);
      return;
    }
    _pendingDmg = dmgInfo;
    _pendingDmgTs = Date.now();
    _applyDmgDom(box, dmgInfo);
    // Se o card está visível em modo temporizado, dá tempo extra para ler o resultado em vermelho
    if (isActive() && !_activePin && _activeStartFade) {
      var ov = document.getElementById('odx-overlay');
      if (ov) ov.classList.remove('fading-out');
      if (_holdTimer) clearTimeout(_holdTimer);
      if (_fadeTimer) clearTimeout(_fadeTimer);
      _holdTimer = setTimeout(_activeStartFade, 1650);
    }
  }

  function play(opts) {
    opts = opts || {};
    injectStyles();
    ensureOverlay();

    var value = parseInt(opts.value, 10) || 1;
    var mod = parseInt(opts.mod, 10) || 0;
    var isSpecial = !!opts.isSpecial;
    var colHex = opts.color || getColor();
    var mode3d = getMode() === '3d';
    var pinMode = isPinned() && !isSpecial;

    var ov = document.getElementById('odx-overlay');
    var die2d = document.getElementById('odx-die-2d');
    var shadow = document.getElementById('odx-shadow');
    var numEl = document.getElementById('odx-die-num');
    var canvas3d = document.getElementById('odx-canvas-3d');
    var card = document.getElementById('odx-card');
    var actorEl = document.getElementById('odx-actor');
    var labelEl = document.getElementById('odx-label');
    var partsEl = document.getElementById('odx-parts');
    var hintEl = document.getElementById('odx-hint');

    if (_raf) cancelAnimationFrame(_raf);
    if (_holdTimer) clearTimeout(_holdTimer);
    if (_fadeTimer) clearTimeout(_fadeTimer);

    applySvgColor(colHex);
    die2d.style.display = mode3d ? 'none' : '';
    shadow.style.display = mode3d ? 'none' : '';
    canvas3d.style.display = mode3d ? 'block' : 'none';
    // Preserva dano/erro recém-chegado (< 2.5s) para evitar race condition entre atk e rolls no Firebase
    var carryDmg = opts.dmg || ((_pendingDmg && (Date.now() - _pendingDmgTs) < 2500) ? _pendingDmg : null);
    _pendingDmg = null;
    _pendingDmgTs = 0;
    _applyDmgDom(document.getElementById('odx-dmg-box'), null);

    var callbackCalled = false;
    var callOnFinish = function () {
      if (callbackCalled) return;
      callbackCalled = true;
      if (typeof opts.onFinish === 'function') opts.onFinish();
    };

    var closed = false;
    var closeImmediate = function () {
      if (closed) return;
      closed = true;
      if (_raf) cancelAnimationFrame(_raf);
      if (_holdTimer) clearTimeout(_holdTimer);
      if (_fadeTimer) clearTimeout(_fadeTimer);
      ov.classList.remove('active', 'fading-out');
      ov.onclick = null;
      callOnFinish();
    };
    var startSlowFade = function () {
      if (closed) return;
      ov.classList.add('fading-out');
      _fadeTimer = setTimeout(closeImmediate, 720);
    };
    _activeStartFade = startSlowFade;
    _activePin = pinMode;

    ov.onclick = closeImmediate;
    card.classList.remove('show');
    ov.classList.remove('fading-out');
    ov.classList.add('active');
    if (hintEl) hintEl.textContent = pinMode ? 'clique fora do card para fechar · passe o mouse nos números para ver detalhes' : 'clique para pular';

    var dir = Math.random() < 0.5 ? -1 : 1;
    var startX = dir * Math.min(300, window.innerWidth * 0.30);
    var startRot = dir * -540;
    var startRx = Math.PI * (3.2 + Math.random() * 1.4) * (Math.random() < 0.5 ? 1 : -1);
    var startRy = Math.PI * (3.6 + Math.random() * 1.4) * dir;
    var startRz = Math.PI * (2.0 + Math.random() * 1.0) * -dir;
    var otherNums = [2, 18, 7, 14, 11, 5, 19, 3, 16, 9, 13, 6, 17, 4, 15, 8, 12, 10, 1, 20];
    var dur = 820, t0 = performance.now(), lastTick = 0, b1 = false, b2 = false;
    playClack(0.9);

    function frame(now) {
      if (closed) return;
      var p = Math.min(1, (now - t0) / dur);
      var ease = 1 - Math.pow(1 - p, 3);
      var x = startX * (1 - ease), y = 0;
      if (p < 0.48) { y = -Math.sin((p / 0.48) * Math.PI) * 135; }
      else if (p < 0.78) { if (!b1) { b1 = true; playClack(0.7); } y = -Math.sin(((p - 0.48) / 0.30) * Math.PI) * 48; }
      else { if (!b2) { b2 = true; playClack(0.45); } y = -Math.sin(((p - 0.78) / 0.22) * Math.PI) * 14; }
      var sc = 0.74 + 0.26 * ease;

      if (mode3d) {
        var ft = p < 0.88 ? String(1 + Math.floor((now / 45) % 20)) : (isSpecial ? '?' : String(value));
        renderIco3D(canvas3d, startRx*(1-ease), startRy*(1-ease), startRz*(1-ease), x*0.42, y*0.65, sc, ft, otherNums, colHex);
      } else {
        die2d.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (startRot*(1-ease)).toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
        var shSc = Math.max(0.42, 1 + y / 220);
        shadow.style.transform = 'translateX(' + x.toFixed(1) + 'px) scale(' + shSc.toFixed(3) + ')';
        shadow.style.opacity = String(Math.max(0.2, 0.85 + y / 210));
        if (p < 0.92 && now - lastTick > 48) { lastTick = now; numEl.textContent = String(1 + Math.floor(Math.random() * 20)); }
      }

      if (p < 1) {
        _raf = requestAnimationFrame(frame);
      } else {
        if (mode3d) {
          renderIco3D(canvas3d, 0, 0, 0, 0, 0, 1.04, isSpecial ? '?' : String(value), otherNums, colHex);
          setTimeout(function () { if (!closed) renderIco3D(canvas3d, 0, 0, 0, 0, 0, 1.0, isSpecial ? '?' : String(value), otherNums, colHex); }, 110);
        } else {
          die2d.style.transform = 'translate(0px,0px) rotate(0deg) scale(1.06)';
          setTimeout(function () { if (!closed) die2d.style.transform = 'translate(0px,0px) rotate(0deg) scale(1)'; }, 110);
          numEl.textContent = isSpecial ? '?' : String(value);
        }
        if (actorEl) {
          actorEl.textContent = opts.actor ? opts.actor : '';
          actorEl.style.display = opts.actor ? '' : 'none';
        }
        if (labelEl) labelEl.textContent = opts.label || 'TESTE D20';
        if (partsEl) {
          partsEl.innerHTML = isSpecial
            ? '<span class="odx-part total">?<span class="odx-tip">20 ou 1 Natural!</span></span>'
            : renderPartsHtml(value, mod, opts.parts);
        }
        var finalDmg = carryDmg || ((_pendingDmg && (Date.now() - _pendingDmgTs) < 4000) ? _pendingDmg : null);
        if (finalDmg) _applyDmgDom(document.getElementById('odx-dmg-box'), finalDmg);
        card.classList.add('show');

        // Dispara o envio/resolução assim que o dado pousa (assim o dano chega e já aparece em vermelho!)
        callOnFinish();

        if (isSpecial) {
          _holdTimer = setTimeout(closeImmediate, 380);
        } else if (!pinMode) {
          _holdTimer = setTimeout(startSlowFade, 1150);
        }
      }
    }
    _raf = requestAnimationFrame(frame);
  }

  function init() {
    injectStyles();
    ensureOverlay();
    mountGearWidget();
  }

  function makeSideTabDraggable(drawerEl, handleEls, storageKey, opts) {
    if (!drawerEl || !handleEls || !handleEls.length) return;
    if (drawerEl.dataset.odxDragBound === '1') return;
    drawerEl.dataset.odxDragBound = '1';
    opts = opts || {};
    var cssVar = opts.cssVar || null;
    var minTop = opts.minTop != null ? opts.minTop : 48;
    var minBottomGap = opts.minBottomGap != null ? opts.minBottomGap : 72;

    function clampY(y) {
      var maxY = Math.max(minTop, (root.innerHeight || 720) - minBottomGap);
      return Math.round(Math.max(minTop, Math.min(maxY, y)));
    }
    function applyY(y) {
      var cy = clampY(y);
      if (cssVar) drawerEl.style.setProperty(cssVar, cy + 'px');
      drawerEl.style.top = cy + 'px';
      return cy;
    }

    try {
      var saved = localStorage.getItem(storageKey);
      if (saved !== null && saved !== '' && !isNaN(parseFloat(saved))) {
        applyY(parseFloat(saved));
        drawerEl.dataset.odxCustomTop = '1';
      }
    } catch (e) {}

    var suppressClickUntil = 0;
    handleEls.forEach(function (h) {
      if (!h) return;
      if (h.title && h.title.indexOf('arraste') === -1) {
        h.title = h.title + ' (arraste para cima/baixo para reposicionar)';
      }
      h.addEventListener('click', function (ev) {
        if (Date.now() < suppressClickUntil) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
        }
      }, true);

      h.addEventListener('pointerdown', function (ev) {
        if (ev.button !== 0) return;
        var startY = ev.clientY;
        var rect = drawerEl.getBoundingClientRect();
        var origTop = rect.top;
        var moved = false;

        function onMove(mv) {
          var dy = mv.clientY - startY;
          if (!moved && Math.abs(dy) < 6) return;
          moved = true;
          mv.preventDefault();
          applyY(origTop + dy);
        }
        function onUp() {
          root.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerup', onUp);
          root.removeEventListener('pointercancel', onUp);
          if (moved) {
            suppressClickUntil = Date.now() + 260;
            drawerEl.dataset.odxCustomTop = '1';
            var finalTop = clampY(drawerEl.getBoundingClientRect().top);
            try { localStorage.setItem(storageKey, String(finalTop)); } catch (e) {}
          }
        }
        root.addEventListener('pointermove', onMove, { passive: false });
        root.addEventListener('pointerup', onUp);
        root.addEventListener('pointercancel', onUp);
      });
    });

    root.addEventListener('resize', function () {
      if (drawerEl.dataset.odxCustomTop === '1') {
        try {
          var s = localStorage.getItem(storageKey);
          if (s !== null && !isNaN(parseFloat(s))) applyY(parseFloat(s));
        } catch (e) {}
      }
    });
  }

  function autoBindSideTabs() {
    var pageKey = (root.location && root.location.pathname) ? root.location.pathname.split('/').pop().replace(/[^a-z0-9]/gi, '_').toLowerCase() : 'page';
    var lx = document.getElementById('lx-drawer');
    if (lx) {
      var lxHandles = [document.getElementById('lx-handle-skills'), document.getElementById('lx-handle-combat')].filter(Boolean);
      makeSideTabDraggable(lx, lxHandles, 'olarpg_edge_pos_' + pageKey + '_lx', { minTop: 52, minBottomGap: 160 });
    }
    var dx = document.getElementById('dx-drawer');
    if (dx) {
      var dxh = document.getElementById('dx-handle');
      if (dxh) makeSideTabDraggable(dx, [dxh], 'olarpg_edge_pos_' + pageKey + '_dx', { cssVar: '--dx-top', minTop: 52, minBottomGap: 80 });
    }
    var qte = document.getElementById('qte-drawer');
    if (qte) {
      var qteh = document.getElementById('qte-handle');
      if (qteh) makeSideTabDraggable(qte, [qteh], 'olarpg_edge_pos_' + pageKey + '_qte', { minTop: 52, minBottomGap: 100 });
    }
    var evt = document.getElementById('evt-drawer');
    if (evt) {
      var evth = document.getElementById('evt-handle') || evt.querySelector('.evt-handle');
      if (evth) makeSideTabDraggable(evt, [evth], 'olarpg_edge_pos_' + pageKey + '_evt', { minTop: 52, minBottomGap: 100 });
    }
  }

  function initAll() {
    init();
    setTimeout(autoBindSideTabs, 80);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();

  root.OlaDiceFX = {
    makeSideTabDraggable: makeSideTabDraggable,
    isEnabled: isEnabled,
    isPeersEnabled: isPeersEnabled,
    isPinned: isPinned,
    isReactionsEnabled: isReactionsEnabled,
    isManualMode: isManualMode,
    isShowHpToOthers: isShowHpToOthers,
    getTokenStyle: getTokenStyle,
    saveTokenStyle: saveTokenStyle,
    refreshTokenUI: syncUI,
    openSettings: function () {
      var pop = document.getElementById('odx-popover');
      var btn = document.getElementById('odx-gear-btn');
      if (pop) {
        var open = pop.classList.toggle('open');
        if (btn) btn.classList.toggle('active', open);
        if (open) syncUI();
      }
    },
    getMode: getMode,
    getColor: getColor,
    play: play,
    setDamage: setDamage,
    isActive: isActive,
    syncUI: syncUI
  };
})(typeof window !== 'undefined' ? window : this);
