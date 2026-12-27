/* ═══════════════════════════════════════════════════════════════════════════
   OlaRPG — Interface Visual do Mapa Tático (VTT Estilo Owlbear)
   - Importação de imagem (upload local comprimido <= 350 KB ou URL HTTPS)
   - Grid configurável desenhado POR CIMA da imagem (cellPx, offsetX, offsetY, opacidade)
   - Modo de Calibração Visual 3×3 (arraste um quadrado 3×3 sobre o mapa)
   - Pan / Zoom suave + Tokens sincronizados (1×1 a 4×4, equipe, HP, oculto, movimento 6/6)
   - Assets isolados em mapAssets/{code}/{mapId} (fora de sessions/{code})
   ═══════════════════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OlaRPGMapUI = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX_ASSET_BYTES = 1536 * 1024; // 1.5 MB (alta nitidez até 3072px, seguro para Firebase Spark)
  var DEFAULT_CELL_PX = 48;

  /**
   * Calcula cellPx, offsetX, offsetY, cols e rows a partir de um retângulo 3×3
   * desenhado em coordenadas da imagem.
   */
  function calibrateFrom3x3Rect(rect, imgWidth, imgHeight) {
    var x = Math.min(rect.x1, rect.x2);
    var y = Math.min(rect.y1, rect.y2);
    var w = Math.abs(rect.x2 - rect.x1);
    var h = Math.abs(rect.y2 - rect.y1);
    var cellPx = Math.max(12, Math.round(((w / 3) + (h / 3)) / 2));
    var offsetX = Math.round(((x % cellPx) + cellPx) % cellPx);
    var offsetY = Math.round(((y % cellPx) + cellPx) % cellPx);
    var iw = Math.max(cellPx * 4, Math.round(imgWidth || (cellPx * 20)));
    var ih = Math.max(cellPx * 4, Math.round(imgHeight || (cellPx * 15)));
    var cols = Math.max(4, Math.floor((iw - offsetX) / cellPx));
    var rows = Math.max(4, Math.floor((ih - offsetY) / cellPx));
    return { cellPx: cellPx, offsetX: offsetX, offsetY: offsetY, cols: cols, rows: rows };
  }

  /**
   * Comprime uma imagem local (File/Blob) via canvas offscreen para <= 350 KB (WebP/JPEG).
   */
  function compressImageFile(file, callback) {
    var reader = new FileReader();
    reader.onerror = function () { callback(new Error('Falha ao ler arquivo de imagem.')); };
    reader.onload = function (ev) {
      var img = new Image();
      img.onerror = function () { callback(new Error('Formato de imagem inválido.')); };
      img.onload = function () {
        var maxSide = 3072;
        var w = img.naturalWidth || img.width;
        var h = img.naturalHeight || img.height;
        if (w > maxSide || h > maxSide) {
          var ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        var off = document.createElement('canvas');
        var octx = off.getContext('2d');
        var mime = 'image/webp';
        var quality = 0.90;
        var dataUrl = '';

        for (var attempt = 0; attempt < 7; attempt++) {
          off.width = w;
          off.height = h;
          octx.clearRect(0, 0, w, h);
          octx.drawImage(img, 0, 0, w, h);
          dataUrl = off.toDataURL(mime, quality);
          if (dataUrl.indexOf('data:image/webp') !== 0) {
            mime = 'image/jpeg';
            dataUrl = off.toDataURL(mime, quality);
          }
          var estBytes = Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
          if (estBytes <= MAX_ASSET_BYTES) {
            callback(null, { dataUrl: dataUrl, mime: mime, width: w, height: h, bytes: estBytes });
            return;
          }
          if (quality > 0.45) {
            quality -= 0.12;
          } else {
            w = Math.round(w * 0.8);
            h = Math.round(h * 0.8);
          }
        }
        var finalBytes = Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
        callback(null, { dataUrl: dataUrl, mime: mime, width: w, height: h, bytes: finalBytes });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  /**
   * Monta o controlador do Mapa Tático no container informado.
   * opts: {
   *   container: HTMLElement,
   *   role: 'gm' | 'player',
   *   getSessionCode: () => string,
   *   getPlayers: () => Object,
   *   getMonsters: () => Array,
   *   getActiveTurnKey: () => string | null,
   *   onToast?: (html) => void
   * }
   */
  function mount(opts) {
    opts = opts || {};
    var container = opts.container;
    if (!container) return null;

    var isGM = opts.role !== 'player';
    var S = window.OlaRPGSession;
    var M = window.OlaRPGMap;

    function getMyPlayerId() {
      return typeof opts.getPlayerId === 'function' ? String(opts.getPlayerId() || '') : '';
    }

    function canControlToken(tok) {
      if (!tok) return false;
      if (isGM) return true;
      var myId = getMyPlayerId();
      if (!myId) return false;
      return (tok.kind === 'player' && String(tok.refId) === myId) ||
             (tok.ownerId != null && String(tok.ownerId) === myId);
    }

    function getBaseMoveForToken(tok) {
      var defM = M ? M.DEFAULT_MOVE_BLOCKS : 6;
      if (!tok) return defM;
      if (tok.kind === 'player') {
        var players = (typeof opts.getPlayers === 'function' ? opts.getPlayers() : {}) || {};
        var p = players[tok.refId];
        var pMov = p && p.movimento != null ? parseInt(p.movimento, 10) : NaN;
        if (!isNaN(pMov) && pMov >= 1) return pMov;
        var myId = getMyPlayerId();
        if (myId && String(tok.refId) === String(myId) && typeof opts.getMyBaseMove === 'function') {
          var myM = parseInt(opts.getMyBaseMove(), 10);
          if (!isNaN(myM) && myM >= 1) return myM;
        }
      }
      return defM;
    }

    function notifyMoveForMyToken() {
      if (typeof opts.onMoveChange !== 'function') return;
      var myId = getMyPlayerId();
      if (!myId) return;
      var myTok = state.tokens && state.tokens['player:' + myId];
      if (myTok) {
        opts.onMoveChange(state.freeMovePlayers ? Infinity : (myTok.moveLeft != null ? myTok.moveLeft : getBaseMoveForToken(myTok)), myTok);
      } else {
        opts.onMoveChange(state.freeMovePlayers ? Infinity : null, null);
      }
    }

    var state = {
      enabled: false,
      mapId: null,
      imgWidth: 1200,
      imgHeight: 800,
      cols: 24,
      rows: 16,
      cellPx: DEFAULT_CELL_PX,
      offsetX: 0,
      offsetY: 0,
      gridVisible: true,
      gridOpacity: 0.42,
      gridColor: '#f3c358',
      fogEnabled: false,
      darknessMode: false,
      freeMovePlayers: false,
      darkvisionIds: {}, // { playerId: true }
      walls: [], // [{ id, x1, y1, x2, y2, type:'wall'|'door', open?:boolean }]
      zones: {}, // { zoneId: { id, name, casterName, color, cells:[{x,y}], createdAt } }
      tokens: {} // { tokenId: { id, kind, refId, name, x, y, footprint, equipe, moveLeft, hidden, color } }
    };

    var fogCanvas = document.createElement('canvas');
    var fogCtx = fogCanvas.getContext('2d');
    var wallDraft = null; // { startX, startY, curX, curY } em coords do mundo enquanto traça parede/porta
    var pendingNpcPlacement = null; // { name, avatar, footprint, color, previewX, previewY }
    var gmUndoStack = []; // [{ kind: 'tokenAdd', id } | { kind: 'wallAdd', id }]
    var activeLaser = null; // { x, y, color, name, trail: [{x,y,ts}] }
    var remoteLasers = {}; // { key: { x, y, color, name, ts, trail?: [] } }
    var _laserLastPush = 0;
    var _laserRafId = null;

    function getMyLaserKey() {
      return isGM ? 'gm' : ('p_' + (getMyPlayerId() || 'anon'));
    }

    function getMyLaserColor() {
      if (typeof window !== 'undefined' && window.OlaDiceFX && typeof window.OlaDiceFX.getColor === 'function') {
        return window.OlaDiceFX.getColor() || '#f3c358';
      }
      return '#f3c358';
    }

    function getMyLaserName() {
      if (isGM) return 'Mestre';
      return (typeof opts.getPlayerName === 'function' ? opts.getPlayerName() : '') || 'Jogador';
    }

    function ensureLaserAnim() {
      if (_laserRafId) return;
      function tick() {
        var now = Date.now();
        var hasAny = !!activeLaser;
        if (!hasAny) {
          var keys = Object.keys(remoteLasers || {});
          for (var i = 0; i < keys.length; i++) {
            var rl = remoteLasers[keys[i]];
            if (rl && (now - (rl.ts || 0)) < 3500) { hasAny = true; break; }
          }
        }
        if (!hasAny) {
          _laserRafId = null;
          draw();
          return;
        }
        draw();
        _laserRafId = requestAnimationFrame(tick);
      }
      _laserRafId = requestAnimationFrame(tick);
    }

    function pushLaserToFirebase(force) {
      if (!mapRef) return;
      var now = Date.now();
      if (!force && (now - _laserLastPush) < 55) return;
      _laserLastPush = now;
      var k = getMyLaserKey();
      if (!activeLaser) {
        mapRef.child('lasers/' + k).remove().catch(function () {});
        return;
      }
      mapRef.child('lasers/' + k).set({
        x: Math.round(activeLaser.x),
        y: Math.round(activeLaser.y),
        color: activeLaser.color,
        name: activeLaser.name,
        ts: now
      }).catch(function () {});
    }

    function compressTokenAvatar(blob, callback) {
      var reader = new FileReader();
      reader.onerror = function () { callback(new Error('Falha ao ler imagem colada.')); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { callback(new Error('Imagem colada inválida.')); };
        img.onload = function () {
          var size = 128;
          var off = document.createElement('canvas');
          off.width = size;
          off.height = size;
          var octx = off.getContext('2d');
          // Crop central quadrado (object-fit: cover)
          var iw = img.naturalWidth || img.width;
          var ih = img.naturalHeight || img.height;
          var side = Math.min(iw, ih);
          var sx = Math.floor((iw - side) / 2);
          var sy = Math.floor((ih - side) / 2);
          octx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          var dataUrl = off.toDataURL('image/webp', 0.80);
          if (dataUrl.indexOf('data:image/webp') !== 0) {
            dataUrl = off.toDataURL('image/jpeg', 0.80);
          }
          callback(null, dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(blob);
    }

    var assetCache = {}; // { mapId: HTMLImageElement | HTMLVideoElement }
    var avatarCache = {}; // { src: HTMLImageElement }
    var activeImage = null;
    var activeImageId = null;
    var _videoRafId = null;

    function isVideoUrlOrMime(url, mime) {
      if (mime && /^video\//i.test(mime)) return true;
      var clean = String(url || '').split('?')[0].split('#')[0];
      return /\.(mp4|webm|ogv|mov)$/i.test(clean);
    }

    function stopVideoLoop() {
      if (_videoRafId) {
        cancelAnimationFrame(_videoRafId);
        _videoRafId = null;
      }
      if (activeImage && activeImage.tagName === 'VIDEO') {
        try { activeImage.pause(); } catch (_) {}
      }
    }

    function ensureVideoLoop() {
      if (_videoRafId) return;
      function step() {
        if (!activeImage || activeImage.tagName !== 'VIDEO') {
          _videoRafId = null;
          return;
        }
        if (container.classList.contains('active') && activeImage.readyState >= 2) {
          draw();
        }
        _videoRafId = requestAnimationFrame(step);
      }
      _videoRafId = requestAnimationFrame(step);
    }

    function createMapMedia(src, mime, onReady, onError) {
      if (isVideoUrlOrMime(src, mime)) {
        var vid = document.createElement('video');
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.autoplay = true;
        vid.preload = 'auto';
        var done = false;
        vid.onloadeddata = function () {
          if (done) return;
          done = true;
          var p = vid.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
          onReady(vid, vid.videoWidth || 1280, vid.videoHeight || 720, 'video/mp4');
        };
        vid.onerror = function () {
          if (done) return;
          done = true;
          if (typeof onError === 'function') onError();
        };
        vid.src = src;
        vid.load();
        return;
      }
      var img = new Image();
      if (!/^data:/i.test(src)) img.crossOrigin = 'anonymous';
      img.onload = function () { onReady(img, img.naturalWidth || 1200, img.naturalHeight || 800, mime || 'image/webp'); };
      img.onerror = function () { if (typeof onError === 'function') onError(); };
      img.src = src;
    }

    function getAvatarImg(src) {
      if (!src) return null;
      if (avatarCache[src]) {
        return avatarCache[src]._ready ? avatarCache[src] : null;
      }
      var img = new Image();
      // Só usa crossOrigin em URLs HTTP(S) externas; em caminhos relativos / file:/// o Chrome bloqueia CORS!
      if (/^https?:\/\//i.test(src)) img.crossOrigin = 'anonymous';
      img._ready = false;
      img.onload = function () { img._ready = true; draw(); };
      img.onerror = function () {
        if (img.crossOrigin) {
          img.crossOrigin = '';
          img.removeAttribute('crossorigin');
          img.src = src;
        }
      };
      img.src = src;
      avatarCache[src] = img;
      return null;
    }

    // Camera (pan & zoom)
    var cam = { x: 24, y: 24, zoom: 1 };

    // Interaction state
    var tool = 'select'; // 'select' | 'pan' | 'calibrate3x3'
    var selectedTokenId = null;
    var draggingToken = null;
    var draggingPan = null;
    var calibRect = null; // { x1, y1, x2, y2 } em coords da imagem
    var spaceDown = false;
    var gmFreedom = false; // "Liberdade do Mestre": ignora travas de alcance/colisão para o GM
    var targeting = null; // { mode:'single'|'area', casterTokenId?, maxRange, area, origem, mec, label, onConfirm, onCancel, preview }

    // Firebase refs
    var currentCode = '';
    var mapRef = null;

    function toast(msg) {
      if (typeof opts.onToast === 'function') opts.onToast(msg);
    }

    // ── RENDER SHELL UI ──
    container.classList.remove('shield-map-stage');
    container.className = isGM ? 'vtt-root' : 'vtt-root vtt-player-mode';
    container.style.display = 'none';
    container.innerHTML =
      (isGM ? (
        '<div class="vtt-toolbar">' +
          '<label class="vtt-toggle" title="Quando ativo, os jogadores passam a ver o Mapa Tático na Ficha">' +
            '<input type="checkbox" id="vtt-enabled-chk"> <span>🗺️ Mapa ativo para mesa</span>' +
          '</label>' +
          '<label class="vtt-toggle vtt-freedom-toggle" title="Quando ativo, libera o Mestre de travas de alcance e colisão no mapa">' +
            '<input type="checkbox" id="vtt-gm-freedom-chk"> <span>🔓 Liberdade do Mestre</span>' +
          '</label>' +
          '<label class="vtt-toggle vtt-fog-toggle" title="Ativa sombras dinâmicas 2D com paredes e portas (visão individual por jogador)">' +
            '<input type="checkbox" id="vtt-fog-chk"> <span>🌫️ Sombras</span>' +
          '</label>' +
          '<label class="vtt-toggle vtt-dark-toggle" title="Quando ativo, limita a visão dos jogadores a 6 blocos (exceto os marcados com 🌙 Visão no Escuro)">' +
            '<input type="checkbox" id="vtt-dark-chk"> <span>🌑 Escuro (6b)</span>' +
          '</label>' +
          '<label class="vtt-toggle vtt-freemove-toggle" title="Libera movimento infinito para todos os jogadores (ideal para exploração fora de combate)">' +
            '<input type="checkbox" id="vtt-free-move-chk"> <span>♾️ Mov. Livre</span>' +
          '</label>' +
          '<label class="vtt-btn vtt-file-btn" title="Importar imagem (WebP/PNG/JPG) ou vídeo animado (.webm / .mp4 até 7 MB) do seu PC">' +
            '🖼️ Importar Mapa<input type="file" id="vtt-file-input" accept="image/*,video/webm,video/mp4,.webm,.mp4" style="display:none;">' +
          '</label>' +
          '<button type="button" class="vtt-btn" id="vtt-url-btn" title="Colar link HTTPS de uma imagem de mapa">🔗 URL</button>' +
          '<button type="button" class="vtt-btn" id="vtt-calib-btn" title="Arraste um quadrado cobrindo 3×3 blocos do mapa importado para alinhar o grid automaticamente">📐 Calibrar 3×3</button>' +
          '<button type="button" class="vtt-btn" id="vtt-sync-tokens-btn" title="Colocar jogadores conectados e criaturas em combate no mapa">👥 Sincronizar Tokens</button>' +
          '<button type="button" class="vtt-btn" id="vtt-add-npc-btn" title="Criar token rápido de NPC e clicar no mapa onde colocar (ou use Ctrl+V para colar uma imagem)">➕ Token NPC</button>' +
          '<button type="button" class="vtt-btn" id="vtt-reset-move-btn" title="Restaurar movimento (6/6) de todos os tokens">👣 6/6 Todos</button>' +
          '<button type="button" class="vtt-btn active" id="vtt-tool-select" title="Selecionar/arrastar tokens ou clicar em 🚪 portas para abrir/fechar">🖱️ Mover</button>' +
          '<button type="button" class="vtt-btn" id="vtt-tool-pan" title="Arrastar a câmera do mapa (ou segure Espaço)">✋ Câmera</button>' +
          '<button type="button" class="vtt-btn" id="vtt-tool-wall" title="Desenhar paredes que bloqueiam visão (clique ponto a ponto; botão direito ou ESC finaliza; Ctrl+Z desfaz)">🧱 Parede</button>' +
          '<button type="button" class="vtt-btn" id="vtt-tool-door" title="Desenhar porta clicável (clique no início e no fim; depois clique no ícone 🚪 para abrir/fechar)">🚪 Porta</button>' +
          '<button type="button" class="vtt-btn" id="vtt-tool-erase-wall" title="Apagar parede ou porta clicando sobre ela">🧹 Apagar</button>' +
          '<button type="button" class="vtt-btn" id="vtt-clear-walls-btn" title="Remover todas as paredes e portas do mapa">🗑️ Limpar</button>' +
          '<label class="vtt-btn vtt-file-btn" title="Importar arquivo de sombras (.json, .dd2vtt ou .uvtt)">' +
            '📥 Sombras<input type="file" id="vtt-import-walls-input" accept=".json,.dd2vtt,.uvtt" style="display:none;">' +
          '</label>' +
          '<button type="button" class="vtt-btn" id="vtt-export-walls-btn" title="Exportar paredes e portas atuais em .json para reutilizar depois">📤 Exportar</button>' +
          '<button type="button" class="vtt-btn" id="vtt-fit-btn" title="Centralizar e ajustar zoom">⛶ Ajustar</button>' +
        '</div>' +
        '<div class="vtt-gridbar">' +
          '<label><span>Grid</span><input type="checkbox" id="vtt-grid-vis" checked></label>' +
          '<label><span>Tam. célula (px)</span><input type="number" id="vtt-cell-px" min="12" max="240" value="48" style="width:62px;"></label>' +
          '<label><span>Offset X</span><input type="number" id="vtt-off-x" min="-200" max="200" value="0" style="width:56px;"></label>' +
          '<label><span>Offset Y</span><input type="number" id="vtt-off-y" min="-200" max="200" value="0" style="width:56px;"></label>' +
          '<label><span>Opacidade</span><input type="range" id="vtt-grid-op" min="0" max="100" value="42" style="width:74px;"></label>' +
          '<label><span>Cor</span><input type="color" id="vtt-grid-col" value="#f3c358" style="width:28px;height:22px;padding:0;border:none;"></label>' +
          '<span class="vtt-status-pill" id="vtt-status-pill">Pronto · 24×16 blocos</span>' +
        '</div>'
      ) : '') +
      '<div class="vtt-body">' +
        '<div class="vtt-canvas-host" id="vtt-canvas-host">' +
          '<canvas id="vtt-canvas"></canvas>' +
          (!isGM ? (
            '<div class="vtt-player-left-bar">' +
              '<button type="button" class="vtt-btn" id="vtt-my-token-btn" title="Colocar seu token no centro da tela ou centralizar a câmera onde ele está">📍 Colocar Token</button>' +
            '</div>' +
            '<div class="vtt-player-float-bar">' +
              '<button type="button" class="vtt-btn active" id="vtt-tool-select" title="Arrastar seu token (gasta movimento 6/6)">🖱️ Mover</button>' +
              '<button type="button" class="vtt-btn" id="vtt-tool-pan" title="Arrastar a câmera (ou botão direito / Espaço)">✋ Câmera</button>' +
              '<button type="button" class="vtt-btn" id="vtt-fit-btn" title="Enquadrar mapa">⛶</button>' +
            '</div>'
          ) : '') +
          '<div class="vtt-calib-banner" id="vtt-calib-banner" style="display:none;">' +
            '📐 <strong>Modo Calibração 3×3:</strong> clique e arraste um retângulo cobrindo exatamente <strong>3×3 quadrados</strong> do mapa importado. (ESC cancela)' +
          '</div>' +
          '<div class="vtt-target-banner" id="vtt-target-banner" style="display:none;">' +
            '<span id="vtt-target-banner-txt">🎯 Selecione o alvo no mapa</span>' +
            '<button type="button" class="vtt-mini" id="vtt-target-confirm-btn" style="display:none;background:rgba(22,163,74,0.35);border-color:#4ade80;color:#dcfce7;font-weight:700;">✓ Confirmar</button>' +
            '<button type="button" class="vtt-mini" id="vtt-target-cancel-btn">✕ Cancelar (ESC)</button>' +
          '</div>' +
        '</div>' +
        (isGM ? (
          '<aside class="vtt-side" id="vtt-side">' +
            '<div class="vtt-side-head"><span>Tokens no Mapa</span><span id="vtt-tok-count">0</span></div>' +
            '<div class="vtt-side-list" id="vtt-tok-list"></div>' +
            '<div class="vtt-inspector-wrap" id="vtt-inspector-wrap">' +
              '<div class="vtt-side-head"><span>📋 Ficha de Combate</span></div>' +
              '<div class="vtt-inspector-body" id="vtt-inspector-body">' +
                '<div style="font-size:11px;opacity:0.6;padding:8px;">Clique em um token no mapa ou na lista acima para ver HP, atributos e usar skills.</div>' +
              '</div>' +
            '</div>' +
          '</aside>'
        ) : '') +
      '</div>';

    injectStylesOnce();

    var canvasHost = container.querySelector('#vtt-canvas-host');
    var canvas = container.querySelector('#vtt-canvas');
    var ctx = canvas.getContext('2d');
    var calibBanner = container.querySelector('#vtt-calib-banner');
    var targetBanner = container.querySelector('#vtt-target-banner');
    var targetBannerTxt = container.querySelector('#vtt-target-banner-txt');
    var targetConfirmBtn = container.querySelector('#vtt-target-confirm-btn');
    var statusPill = container.querySelector('#vtt-status-pill');

    // Observa mudanças de tamanho do host (ex.: ocultar/mostrar barra inferior BG3) para nunca esticar o canvas
    if (typeof ResizeObserver !== 'undefined' && canvasHost) {
      try {
        var _vttResizeObs = new ResizeObserver(function () {
          if (typeof resizeCanvas === 'function') resizeCanvas();
        });
        _vttResizeObs.observe(canvasHost);
      } catch (_) {}
    }

    function injectStylesOnce() {
      if (document.getElementById('olarpg-vtt-styles')) return;
      var st = document.createElement('style');
      st.id = 'olarpg-vtt-styles';
      st.textContent =
        '.vtt-root{max-width:100%;width:100%;margin:4px 0;background:#0e1119;border:1px solid rgba(201,146,26,0.32);border-radius:10px;overflow:hidden;flex-direction:column;height:calc(100vh - 155px);min-height:540px;}' +
        '.vtt-root.active{display:flex !important;}' +
        '.vtt-toolbar,.vtt-gridbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px;background:#131724;border-bottom:1px solid rgba(201,146,26,0.2);font-size:12px;color:#efe5d0;}' +
        '.vtt-gridbar{background:#0f131e;padding:6px 12px;gap:12px;}' +
        '.vtt-gridbar label{display:inline-flex;align-items:center;gap:5px;color:rgba(239,229,208,0.8);}' +
        '.vtt-gridbar input[type="number"]{background:#090c12;color:#f5ead6;border:1px solid rgba(201,146,26,0.35);border-radius:5px;padding:2px 5px;font-size:12px;}' +
        '.vtt-btn{background:#1b2133;color:#f5ead6;border:1px solid rgba(201,146,26,0.35);border-radius:6px;padding:5px 10px;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;}' +
        '.vtt-btn:hover{border-color:#f3c358;background:#242c44;}' +
        '.vtt-btn.active{background:rgba(201,146,26,0.28);border-color:#f3c358;color:#fff4d2;font-weight:700;}' +
        '.vtt-toggle{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:6px;border:1px solid rgba(74,222,128,0.4);background:rgba(20,83,45,0.25);cursor:pointer;font-weight:600;color:#bbf7d0;}' +
        '.vtt-freedom-toggle{border-color:rgba(251,191,36,0.45);background:rgba(120,53,15,0.28);color:#fde68a;}' +
        '.vtt-fog-toggle{border-color:rgba(148,163,184,0.45);background:rgba(30,41,59,0.45);color:#e2e8f0;}' +
        '.vtt-dark-toggle{border-color:rgba(168,85,247,0.5);background:rgba(59,7,100,0.38);color:#e9d5ff;}' +
        '.vtt-freemove-toggle{border-color:rgba(56,189,248,0.5);background:rgba(12,74,110,0.35);color:#bae6fd;}' +
        '.vtt-mini.dv-on{background:rgba(168,85,247,0.35);border-color:#c084fc;color:#f3e8ff;}' +
        '.vtt-status-pill{margin-left:auto;font-size:11px;color:#f3c358;opacity:0.85;}' +
        '.vtt-body{display:flex;flex:1;min-height:0;position:relative;}' +
        '.vtt-canvas-host{flex:1;position:relative;overflow:hidden;background:#080a0f;}' +
        '.vtt-canvas-host canvas{display:block;width:100%;height:100%;}' +
        '.vtt-calib-banner{position:absolute;top:10px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.92);border:1px solid #f3c358;color:#fef3c7;padding:8px 14px;border-radius:8px;font-size:12px;pointer-events:none;box-shadow:0 6px 24px rgba(0,0,0,0.6);}' +
        '.vtt-side{width:315px;background:#111521;border-left:1px solid rgba(201,146,26,0.22);display:flex;flex-direction:column;min-height:0;}' +
        '.vtt-side-head{display:flex;justify-content:space-between;align-items:center;padding:7px 10px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#f3c358;border-bottom:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.2);flex-shrink:0;}' +
        '.vtt-side-list{max-height:32%;overflow-y:auto;padding:7px;display:flex;flex-direction:column;gap:5px;flex-shrink:0;}' +
        '.vtt-inspector-wrap{flex:1;min-height:0;display:flex;flex-direction:column;border-top:1px solid rgba(201,146,26,0.32);background:#0d1019;}' +
        '.vtt-inspector-body{flex:1;overflow-y:auto;padding:9px;font-size:12px;color:#efe5d0;}' +
        '.vtt-insp-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;}' +
        '.vtt-insp-name{font-family:Cinzel,serif;font-weight:700;font-size:14px;color:#f3c358;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
        '.vtt-insp-meta{display:flex;flex-wrap:wrap;gap:6px;font-size:11px;margin-bottom:8px;opacity:0.9;}' +
        '.vtt-insp-stat{margin-bottom:6px;}' +
        '.vtt-insp-stat-top{display:flex;align-items:center;justify-content:space-between;font-size:11px;margin-bottom:2px;}' +
        '.vtt-insp-stat-btns{display:flex;gap:3px;align-items:center;}' +
        '.vtt-insp-bar{height:5px;border-radius:3px;background:rgba(255,255,255,0.1);overflow:hidden;}' +
        '.vtt-insp-fill{height:100%;transition:width 0.18s ease;}' +
        '.vtt-insp-attrs{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;margin:7px 0;text-align:center;font-size:10px;}' +
        '.vtt-insp-attr{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:4px;padding:3px 2px;}' +
        '.vtt-insp-skills{display:flex;flex-direction:column;gap:5px;margin-top:8px;}' +
        '.vtt-insp-skill-btn{text-align:left;background:rgba(201,146,26,0.1);border:1px solid rgba(201,146,26,0.35);color:#f5ead6;border-radius:6px;padding:6px 8px;cursor:pointer;font-size:11px;transition:all 0.15s;}' +
        '.vtt-insp-skill-btn:hover{background:rgba(201,146,26,0.24);border-color:#f3c358;}' +
        '.vtt-tok-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);font-size:12px;cursor:pointer;}' +
        '.vtt-tok-row.sel{border-color:#f3c358;background:rgba(201,146,26,0.14);}' +
        '.vtt-tok-actions{display:flex;gap:4px;}' +
        '.vtt-mini{background:rgba(0,0,0,0.35);color:#e5dcc5;border:1px solid rgba(255,255,255,0.16);border-radius:4px;padding:2px 5px;font-size:11px;cursor:pointer;}' +
        '.vtt-mini:hover{border-color:#f3c358;}' +
        '.vtt-root.vtt-player-mode{max-width:none;margin:0;border:none;border-radius:0;height:100%;min-height:0;}' +
        '.vtt-player-left-bar{position:absolute;top:12px;left:46px;display:flex;gap:6px;background:rgba(12,15,24,0.88);border:1px solid rgba(201,146,26,0.45);padding:5px 7px;border-radius:8px;backdrop-filter:blur(6px);z-index:5;}' +
        '.vtt-player-float-bar{position:absolute;top:12px;right:44px;display:flex;gap:6px;background:rgba(12,15,24,0.86);border:1px solid rgba(201,146,26,0.4);padding:5px 7px;border-radius:8px;backdrop-filter:blur(6px);z-index:5;}' +
        '.vtt-target-banner{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:rgba(15,23,42,0.94);border:1px solid #f59e0b;color:#fef3c7;padding:7px 12px;border-radius:8px;font-size:12px;box-shadow:0 6px 24px rgba(0,0,0,0.65);z-index:6;}';
      document.head.appendChild(st);
    }

    function resizeCanvas() {
      var rect = canvasHost.getBoundingClientRect();
      var w = Math.max(320, Math.floor(rect.width));
      var h = Math.max(260, Math.floor(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      draw();
    }

    function screenToWorld(sx, sy) {
      return {
        x: (sx - cam.x) / cam.zoom,
        y: (sy - cam.y) / cam.zoom
      };
    }

    function worldToGrid(wx, wy) {
      return {
        x: (wx - state.offsetX) / state.cellPx,
        y: (wy - state.offsetY) / state.cellPx
      };
    }

    function fitToScreen() {
      var rect = canvasHost.getBoundingClientRect();
      var cw = Math.max(320, rect.width);
      var ch = Math.max(260, rect.height);
      var mapW = activeImage ? state.imgWidth : (state.cols * state.cellPx);
      var mapH = activeImage ? state.imgHeight : (state.rows * state.cellPx);
      var z = Math.min((cw - 40) / mapW, (ch - 40) / mapH);
      cam.zoom = Math.max(0.2, Math.min(2.5, z));
      cam.x = Math.round((cw - mapW * cam.zoom) / 2);
      cam.y = Math.round((ch - mapH * cam.zoom) / 2);
      draw();
    }

    function updateStatusPill() {
      if (!statusPill) return;
      var mediaTxt = !activeImage ? 'Sem imagem' : (activeImage.tagName === 'VIDEO' ? '🎬 Mapa animado' : '🖼️ Mapa carregado');
      statusPill.textContent =
        mediaTxt +
        ' · ' + state.cols + '×' + state.rows + ' blocos (' + state.cellPx + 'px)';
    }

    function syncInputsFromState() {
      var chk = container.querySelector('#vtt-enabled-chk');
      var gv = container.querySelector('#vtt-grid-vis');
      var cp = container.querySelector('#vtt-cell-px');
      var ox = container.querySelector('#vtt-off-x');
      var oy = container.querySelector('#vtt-off-y');
      var op = container.querySelector('#vtt-grid-op');
      var col = container.querySelector('#vtt-grid-col');
      var fogChk = container.querySelector('#vtt-fog-chk');
      var darkChk = container.querySelector('#vtt-dark-chk');
      var freeMoveChk = container.querySelector('#vtt-free-move-chk');
      if (chk) chk.checked = !!state.enabled;
      if (gv) gv.checked = state.gridVisible !== false;
      if (cp) cp.value = state.cellPx;
      if (ox) ox.value = state.offsetX;
      if (oy) oy.value = state.offsetY;
      if (op) op.value = Math.round((state.gridOpacity != null ? state.gridOpacity : 0.42) * 100);
      if (col) col.value = state.gridColor || '#f3c358';
      if (fogChk) fogChk.checked = !!state.fogEnabled;
      if (darkChk) darkChk.checked = !!state.darknessMode;
      if (freeMoveChk) freeMoveChk.checked = !!state.freeMovePlayers;
      updateStatusPill();
    }

    var _metaPushTimer = null;
    function pushMapMetaToFirebase(immediate) {
      if (!isGM || !mapRef) return;
      var doPush = function () {
        _metaPushTimer = null;
        if (!mapRef) return;
        var resolvedMapId = state.mapId || activeImageId || null;
        var payload = {
          enabled: !!state.enabled,
          imgWidth: state.imgWidth,
          imgHeight: state.imgHeight,
          cols: state.cols,
          rows: state.rows,
          cellPx: state.cellPx,
          offsetX: state.offsetX,
          offsetY: state.offsetY,
          gridVisible: state.gridVisible !== false,
          gridOpacity: state.gridOpacity,
          gridColor: state.gridColor,
          fogEnabled: !!state.fogEnabled,
          darknessMode: !!state.darknessMode,
          freeMovePlayers: !!state.freeMovePlayers,
          darkvisionIds: state.darkvisionIds || {},
          walls: Array.isArray(state.walls) ? state.walls : [],
          updatedAt: Date.now()
        };
        if (resolvedMapId) payload.mapId = resolvedMapId;
        mapRef.update(payload);
      };
      if (immediate) {
        if (_metaPushTimer) { clearTimeout(_metaPushTimer); _metaPushTimer = null; }
        doPush();
      } else {
        if (_metaPushTimer) clearTimeout(_metaPushTimer);
        _metaPushTimer = setTimeout(doPush, 120);
      }
    }

    function pushTokensToFirebase() {
      if (!isGM || !mapRef) return;
      mapRef.child('tokens').set(state.tokens || {});
    }

    function loadMapAsset(mapId) {
      if (!mapId) {
        stopVideoLoop();
        activeImage = null;
        activeImageId = null;
        updateStatusPill();
        draw();
        return;
      }
      if (activeImageId === mapId && activeImage) return;
      if (assetCache[mapId]) {
        stopVideoLoop();
        activeImage = assetCache[mapId];
        activeImageId = mapId;
        if (activeImage.tagName === 'VIDEO') {
          try { activeImage.play().catch(function () {}); } catch (_) {}
          ensureVideoLoop();
        }
        updateStatusPill();
        draw();
        return;
      }
      if (!S || !currentCode) return;

      function applyAssetPayload(val) {
        if (!val || !val.dataUrl) return false;
        createMapMedia(val.dataUrl, val.mime, function (media, mw, mh) {
          stopVideoLoop();
          assetCache[mapId] = media;
          activeImage = media;
          activeImageId = mapId;
          state.imgWidth = val.width || mw;
          state.imgHeight = val.height || mh;
          if (media.tagName === 'VIDEO') ensureVideoLoop();
          updateStatusPill();
          fitToScreen();
        });
        return true;
      }

      function tryFallbackRef() {
        var fbRef = S.getSessionRef(currentCode, 'mapAssetStore/' + mapId);
        if (!fbRef) return;
        fbRef.once('value', function (snap) {
          applyAssetPayload(snap.val());
        });
      }

      var assetRef = S.getMapAssetRef(currentCode, mapId);
      if (!assetRef) { tryFallbackRef(); return; }
      assetRef.once('value', function (snap) {
        if (!applyAssetPayload(snap.val())) {
          tryFallbackRef();
        }
      }, function () {
        // Se regras do Firebase só liberam sessions/*, lê do fallback isolado sessions/{code}/mapAssetStore/{mapId}
        tryFallbackRef();
      });
    }

    function applyImportedImage(dataUrl, mime, width, height, bytesLabel) {
      var prevMapId = state.mapId || activeImageId || null;
      var mapId = 'map_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      createMapMedia(dataUrl, mime, function (media, mw, mh, resolvedMime) {
        stopVideoLoop();
        var w = width || mw || 1200;
        var h = height || mh || 800;
        assetCache[mapId] = media;
        activeImage = media;
        activeImageId = mapId;
        state.mapId = mapId;
        state.imgWidth = w;
        state.imgHeight = h;
        state.offsetX = 0;
        state.offsetY = 0;
        state.cols = Math.max(4, Math.floor(w / state.cellPx));
        state.rows = Math.max(4, Math.floor(h / state.cellPx));
        if (media.tagName === 'VIDEO') ensureVideoLoop();
        syncInputsFromState();
        fitToScreen();

        // Salva asset ISOLADO em mapAssets/{code}/{mapId}; se bloqueado por regra RTDB, cai para sessions/{code}/mapAssetStore/{mapId}
        if (S && currentCode) {
          var assetPayload = {
            mime: resolvedMime || mime || 'image/webp',
            dataUrl: dataUrl,
            width: w,
            height: h,
            updatedAt: Date.now()
          };
          var cleanupOld = function () {
            if (!prevMapId || prevMapId === mapId) return;
            var oldMain = S.getMapAssetRef(currentCode, prevMapId);
            if (oldMain) oldMain.remove().catch(function () {});
            var oldFb = S.getSessionRef(currentCode, 'mapAssetStore/' + prevMapId);
            if (oldFb) oldFb.remove().catch(function () {});
          };
          var assetRef = S.getMapAssetRef(currentCode, mapId);
          var saveFallback = function () {
            var fbRef = S.getSessionRef(currentCode, 'mapAssetStore/' + mapId);
            if (fbRef) fbRef.set(assetPayload).then(function () { pushMapMetaToFirebase(true); cleanupOld(); }).catch(function () {});
          };
          if (assetRef) {
            assetRef.set(assetPayload).then(function () {
              pushMapMetaToFirebase(true);
              cleanupOld();
            }).catch(function () {
              saveFallback();
            });
          } else {
            saveFallback();
          }
        }
        var kindIcon = media.tagName === 'VIDEO' ? '🎬 Mapa animado carregado' : '🖼️ Mapa importado';
        toast(kindIcon + ' (' + w + '×' + h + (bytesLabel ? ', ' + bytesLabel : '') + '). Use <strong>📐 Calibrar 3×3</strong> para alinhar o grid!');
      }, function () {
        toast('❌ Não foi possível carregar essa mídia. Para vídeos animados, use link direto HTTPS (.mp4 ou .webm).');
      });
    }

    function setTool(nextTool) {
      tool = nextTool;
      calibRect = null;
      wallDraft = null;
      if (tool !== 'placeNpc') pendingNpcPlacement = null;
      var bSel = btnToolSelect || container.querySelector('#vtt-tool-select') || document.getElementById('vtt-tool-select');
      var bPan = btnToolPan || container.querySelector('#vtt-tool-pan') || document.getElementById('vtt-tool-pan');
      var bCal = container.querySelector('#vtt-calib-btn');
      var bWall = container.querySelector('#vtt-tool-wall');
      var bDoor = container.querySelector('#vtt-tool-door');
      var bErase = container.querySelector('#vtt-tool-erase-wall');
      if (bSel) bSel.classList.toggle('active', tool === 'select');
      if (bPan) bPan.classList.toggle('active', tool === 'pan');
      if (bCal) bCal.classList.toggle('active', tool === 'calibrate3x3');
      if (bWall) bWall.classList.toggle('active', tool === 'wall');
      if (bDoor) bDoor.classList.toggle('active', tool === 'door');
      if (bErase) bErase.classList.toggle('active', tool === 'eraseWall');
      if (calibBanner) {
        if (tool === 'calibrate3x3') {
          calibBanner.innerHTML = '📐 <strong>Modo Calibração 3×3:</strong> clique e arraste um retângulo cobrindo exatamente <strong>3×3 quadrados</strong> do mapa importado. (ESC cancela)';
          calibBanner.style.display = 'block';
        } else if (tool === 'placeNpc' && pendingNpcPlacement) {
          calibBanner.innerHTML = '📍 <strong>Colocar Token (' + pendingNpcPlacement.name + '):</strong> clique no local do mapa onde deseja posicionar o token. (ESC cancela)';
          calibBanner.style.display = 'block';
        } else if (tool === 'wall') {
          calibBanner.innerHTML = '🧱 <strong>Modo Parede:</strong> clique ponto a ponto para traçar paredes. <strong>Botão direito / ESC</strong> finaliza a linha · <strong>Ctrl+Z</strong> desfaz.';
          calibBanner.style.display = 'block';
        } else if (tool === 'door') {
          calibBanner.innerHTML = '🚪 <strong>Modo Porta:</strong> clique no início e no fim da porta. No modo <strong>Mover</strong>, clique no ícone 🚪 para abrir/fechar.';
          calibBanner.style.display = 'block';
        } else if (tool === 'eraseWall') {
          calibBanner.innerHTML = '🧹 <strong>Apagar Parede/Porta:</strong> clique em cima de qualquer linha de parede ou porta para remover. (ESC volta)';
          calibBanner.style.display = 'block';
        } else {
          calibBanner.style.display = 'none';
        }
      }
      canvas.style.cursor = tool === 'pan' ? 'grab' : ((tool === 'calibrate3x3' || tool === 'wall' || tool === 'door' || tool === 'eraseWall' || tool === 'placeNpc') ? 'crosshair' : 'default');
      draw();
    }

    function syncTokensFromEncounter() {
      var players = (typeof opts.getPlayers === 'function' ? opts.getPlayers() : {}) || {};
      var monsters = (typeof opts.getMonsters === 'function' ? opts.getMonsters() : []) || [];
      var tokens = state.tokens || {};
      var added = 0;
      var pIdx = 0;
      Object.keys(players).forEach(function (pid) {
        var p = players[pid];
        if (!p) return;
        var tid = 'player:' + pid;
        var eq = S ? S.normalizeEquipe(p.equipe, 'player') : 'jogadores';
        if (!tokens[tid]) {
          var pPrefX = 1 + (pIdx % 6);
          var pPrefY = 1 + Math.floor(pIdx / 6);
          var pSpot = M ? M.findFreeSpot(1, pPrefX, pPrefY, tokens, { cols: state.cols, rows: state.rows }) : { x: pPrefX, y: pPrefY };
          var pBaseM = (p.movimento != null && parseInt(p.movimento, 10) >= 1) ? parseInt(p.movimento, 10) : (M ? M.DEFAULT_MOVE_BLOCKS : 6);
          tokens[tid] = {
            id: tid, kind: 'player', refId: pid,
            name: p.name || 'Jogador',
            x: pSpot.x, y: pSpot.y,
            footprint: 1, equipe: eq,
            moveLeft: pBaseM, moveMax: pBaseM,
            hidden: false, color: '#38bdf8'
          };
          added++;
        } else {
          tokens[tid].name = p.name || tokens[tid].name;
          tokens[tid].equipe = eq;
        }
        pIdx++;
      });

      monsters.forEach(function (m, mIdx) {
        if (!m || !m.id) return;
        var tid = 'monster:' + m.id;
        var eq = S ? S.normalizeEquipe(m.equipe, 'monster') : 'inimigos';
        var fp = m.footprint || (S ? S.parseMonsterSize(m.size || m.subtitle || '').blocks : 1);
        var mNameStr = String(m.displayName || m.name || '');
        var mAvatar = m.avatar || (/urso\s+do\s+vazio/i.test(mNameStr) ? 'imagens/urso_do_vazio.jpg' : (/bruxas?\s+do\s+bosque/i.test(mNameStr) ? 'imagens/bruxas_do_bosque.jpg' : ''));
        if (!tokens[tid]) {
          var mPrefX = Math.max(0, Math.min(state.cols - fp, 8 + ((mIdx * 2) % Math.max(1, state.cols - 9))));
          var mPrefY = Math.max(0, Math.min(state.rows - fp, 2 + Math.floor(mIdx / 3) * 2));
          var mSpot = M ? M.findFreeSpot(fp, mPrefX, mPrefY, tokens, { cols: state.cols, rows: state.rows }) : { x: mPrefX, y: mPrefY };
          tokens[tid] = {
            id: tid, kind: 'monster', refId: String(m.id),
            name: m.displayName || m.name || 'Monstro',
            x: mSpot.x, y: mSpot.y,
            footprint: fp, equipe: eq,
            moveLeft: M ? M.DEFAULT_MOVE_BLOCKS : 6,
            hidden: false, color: '#f87171',
            avatar: mAvatar
          };
          added++;
        } else {
          tokens[tid].name = m.displayName || m.name || tokens[tid].name;
          tokens[tid].equipe = eq;
          tokens[tid].footprint = fp;
          if (mAvatar && !tokens[tid].avatar) tokens[tid].avatar = mAvatar;
        }
      });

      state.tokens = tokens;
      pushTokensToFirebase();
      renderTokenSideList();
      draw();
      toast('👥 Tokens sincronizados no mapa (' + Object.keys(tokens).length + ' no total' + (added ? ', +' + added + ' novos' : '') + ').');
    }

    function getLiveStatsForToken(tok) {
      if (tok.kind === 'player') {
        var players = (typeof opts.getPlayers === 'function' ? opts.getPlayers() : {}) || {};
        var p = players[tok.refId];
        if (p) {
          var myId = getMyPlayerId();
          var isSelf = myId && String(tok.refId) === String(myId);
          if (!isGM && !isSelf && p.showHpToOthers === false) return null;
          return { hp: p.hpCur != null ? p.hpCur : 0, maxHp: p.hpMax != null ? p.hpMax : 1 };
        }
      } else if (tok.kind === 'monster') {
        var monsters = (typeof opts.getMonsters === 'function' ? opts.getMonsters() : []) || [];
        var m = monsters.find(function (x) { return x && String(x.id) === String(tok.refId); });
        if (m) return { hp: m.hp != null ? m.hp : 0, maxHp: m.maxHp != null ? m.maxHp : 1 };
      }
      return null;
    }

    function refreshInspector() {
      if (!isGM) return;
      var body = container.querySelector('#vtt-inspector-body');
      if (!body) return;
      var tok = selectedTokenId && state.tokens ? state.tokens[selectedTokenId] : null;
      if (!tok) {
        body.innerHTML = '<div style="font-size:11px;opacity:0.6;padding:8px;">Clique em um token no mapa ou na lista acima para ver HP, atributos e usar skills.</div>';
        return;
      }
      if (typeof opts.renderInspector === 'function') {
        opts.renderInspector(tok, body);
      }
    }

    function renderTokenSideList() {
      var listEl = container.querySelector('#vtt-tok-list');
      var countEl = container.querySelector('#vtt-tok-count');
      if (!listEl) return;
      var arr = Object.keys(state.tokens || {}).map(function (k) { return state.tokens[k]; }).filter(Boolean);
      if (countEl) countEl.textContent = String(arr.length);
      var zoneArr = Object.keys(state.zones || {}).map(function (k) {
        var z = state.zones[k];
        return z ? Object.assign({ id: k }, z) : null;
      }).filter(Boolean);
      if (!arr.length && !zoneArr.length) {
        listEl.innerHTML = '<div style="font-size:11px;opacity:0.6;padding:8px;">Clique em <strong>👥 Sincronizar Tokens</strong> para colocar jogadores e criaturas no mapa.</div>';
        return;
      }
      var tokHtml = arr.map(function (t) {
        var meta = S ? S.equipeMeta(t.equipe, t.kind) : { color: '#fff', icon: '●' };
        var fpTxt = t.footprint > 1 ? ' (' + t.footprint + '×' + t.footprint + ')' : '';
        var hasDv = t.kind === 'player' && !!(state.darkvisionIds && state.darkvisionIds[t.refId]);
        return '<div class="vtt-tok-row' + (selectedTokenId === t.id ? ' sel' : '') + '" data-tid="' + t.id + '">' +
          '<div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
            '<span style="color:' + meta.color + ';">' + meta.icon + '</span> ' +
            '<strong>' + t.name + '</strong>' + fpTxt +
            '<div style="font-size:10px;opacity:0.65;">(' + t.x + ',' + t.y + ') · 👣 ' + (t.moveLeft != null ? t.moveLeft : 6) + '/' + (t.moveMax || 6) + (t.hidden ? ' · oculto' : '') + (hasDv ? ' · 🌙 visão escuro' : '') + '</div>' +
          '</div>' +
          '<div class="vtt-tok-actions">' +
            '<button type="button" class="vtt-mini" data-act="size" data-tid="' + t.id + '" title="Alterar tamanho do token (1×1 → 2×2 → 3×3 → 4×4)">' + (t.footprint || 1) + '×' + (t.footprint || 1) + '</button>' +
            (t.kind === 'player' ? '<button type="button" class="vtt-mini' + (hasDv ? ' dv-on' : '') + '" data-act="darkvision" data-tid="' + t.id + '" title="' + (hasDv ? 'Visão no Escuro ATIVA (imune ao modo Escuro 6b)' : 'Ativar Visão no Escuro para este jogador') + '">🌙</button>' : '') +
            '<button type="button" class="vtt-mini" data-act="hide" data-tid="' + t.id + '" title="Ocultar/Mostrar para jogadores">' + (t.hidden ? '🙈' : '👁️') + '</button>' +
            '<button type="button" class="vtt-mini" data-act="del" data-tid="' + t.id + '" title="Remover do mapa">✕</button>' +
          '</div>' +
        '</div>';
      }).join('');
      var zoneHtml = zoneArr.map(function (z) {
        var cList = Array.isArray(z.cells) ? z.cells : (z.cells ? Object.values(z.cells) : []);
        var tInfo = (typeof z.turnsLeft === 'number' && z.turnsLeft > 0) ? (' · ' + z.turnsLeft + 't') : '';
        return '<div class="vtt-tok-row" data-zid="' + z.id + '" style="border-left:3px solid ' + (z.color || '#f97316') + ';">' +
          '<div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
            '<span>🧱</span> <strong>' + (z.name || 'Muralha') + '</strong>' +
            '<div style="font-size:10px;opacity:0.65;">' + cList.length + ' bloco(s)' + tInfo + (z.casterName ? (' · ' + z.casterName) : '') + '</div>' +
          '</div>' +
          '<div class="vtt-tok-actions">' +
            '<button type="button" class="vtt-mini" data-act="delZone" data-zid="' + z.id + '" title="Remover zona/muralha do mapa">✕</button>' +
          '</div>' +
        '</div>';
      }).join('');
      listEl.innerHTML = tokHtml + zoneHtml;
      refreshInspector();
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(cam.x, cam.y);
      ctx.scale(cam.zoom, cam.zoom);

      var mapW = activeImage ? state.imgWidth : (state.cols * state.cellPx);
      var mapH = activeImage ? state.imgHeight : (state.rows * state.cellPx);

      // 1. Fundo / Imagem do mapa
      if (activeImage) {
        ctx.drawImage(activeImage, 0, 0, state.imgWidth, state.imgHeight);
      } else {
        ctx.fillStyle = '#111622';
        ctx.fillRect(0, 0, mapW, mapH);
      }

      // 2. Grid desenhado POR CIMA da imagem (estilo Owlbear)
      if (state.gridVisible !== false) {
        ctx.save();
        ctx.strokeStyle = state.gridColor || '#f3c358';
        ctx.globalAlpha = state.gridOpacity != null ? state.gridOpacity : 0.42;
        ctx.lineWidth = Math.max(1 / cam.zoom, 0.8);

        var startX = state.offsetX;
        var startY = state.offsetY;
        var endX = startX + state.cols * state.cellPx;
        var endY = startY + state.rows * state.cellPx;

        ctx.beginPath();
        for (var c = 0; c <= state.cols; c++) {
          var gx = startX + c * state.cellPx;
          ctx.moveTo(gx, startY);
          ctx.lineTo(gx, endY);
        }
        for (var r = 0; r <= state.rows; r++) {
          var gy = startY + r * state.cellPx;
          ctx.moveTo(startX, gy);
          ctx.lineTo(endX, gy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2.5 Zonas Persistentes (Muralha Elemental, Muralha, áreas mágicas no mapa)
      var zoneKeys = Object.keys(state.zones || {});
      for (var zi = 0; zi < zoneKeys.length; zi++) {
        var zn = state.zones[zoneKeys[zi]];
        if (!zn || !Array.isArray(zn.cells) || !zn.cells.length) continue;
        var zCol = zn.color || '#f97316';
        ctx.save();
        for (var zci = 0; zci < zn.cells.length; zci++) {
          var zc = zn.cells[zci];
          var zpx = state.offsetX + zc.x * state.cellPx;
          var zpy = state.offsetY + zc.y * state.cellPx;
          ctx.fillStyle = zCol + '55';
          ctx.strokeStyle = zCol;
          ctx.lineWidth = 2.4 / cam.zoom;
          ctx.fillRect(zpx + 1, zpy + 1, state.cellPx - 2, state.cellPx - 2);
          ctx.strokeRect(zpx + 1, zpy + 1, state.cellPx - 2, state.cellPx - 2);
        }
        // Etiqueta discreta no 1º bloco da zona
        var zFirst = zn.cells[0];
        var zLx = state.offsetX + (zFirst.x + 0.5) * state.cellPx;
        var zLy = state.offsetY + zFirst.y * state.cellPx - 6 / cam.zoom;
        ctx.font = 'bold ' + Math.max(9, Math.round(10 / cam.zoom)) + 'px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = '#fff';
        var zTag = String(zn.name || 'Zona').slice(0, 22) + (typeof zn.turnsLeft === 'number' && zn.turnsLeft > 0 ? (' (' + zn.turnsLeft + 't)') : '');
        ctx.fillText(zTag, zLx, zLy);
        ctx.restore();
      }

      // 3. Tokens
      var activeTurnKey = typeof opts.getActiveTurnKey === 'function' ? opts.getActiveTurnKey() : null;
      var visionCtx = getActiveVisionContext();
      var tokIds = Object.keys(state.tokens || {});
      for (var i = 0; i < tokIds.length; i++) {
        var t = state.tokens[tokIds[i]];
        if (!t) continue;
        if (!isGM && t.hidden) continue;
        // Para jogadores: oculta tokens fora da linha de visão / além dos 6 blocos no modo Escuro
        if (!isGM && visionCtx && visionCtx.active && visionCtx.viewerToken && t.id !== visionCtx.viewerToken.id && M && typeof M.isTokenVisible === 'function') {
          if (!M.isTokenVisible(visionCtx.origin, t, state.walls, visionCtx.maxDistPx, state.cellPx, state.offsetX, state.offsetY)) {
            continue;
          }
        }

        var meta = S ? S.equipeMeta(t.equipe, t.kind) : { color: '#fff' };
        var fp = t.footprint || 1;
        var px = state.offsetX + t.x * state.cellPx;
        var py = state.offsetY + t.y * state.cellPx;
        var sz = fp * state.cellPx;

        ctx.save();
        if (t.hidden) ctx.globalAlpha = 0.48;

        // Corpo do token (avatar personalizado ou arte de boss do bestiário ou cor sólida)
        var resolvedAv = t.avatar || (t.kind === 'monster' ? (/urso\s+do\s+vazio/i.test(t.name || '') ? 'imagens/urso_do_vazio.jpg' : (/bruxas?\s+do\s+bosque/i.test(t.name || '') ? 'imagens/bruxas_do_bosque.jpg' : '')) : '');
        var avImg = resolvedAv ? getAvatarImg(resolvedAv) : null;
        if (avImg) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(px + 2, py + 2, sz - 4, sz - 4);
          ctx.clip();
          ctx.drawImage(avImg, px + 2, py + 2, sz - 4, sz - 4);
          ctx.restore();
        } else {
          ctx.fillStyle = (t.color || meta.color) + '66';
          ctx.fillRect(px + 2, py + 2, sz - 4, sz - 4);
        }

        // Borda da equipe / cor personalizada / turno ativo
        var isTurn = activeTurnKey && activeTurnKey === t.id;
        ctx.strokeStyle = isTurn ? '#fde047' : (selectedTokenId === t.id ? '#ffffff' : (t.color || meta.color));
        ctx.lineWidth = (isTurn || selectedTokenId === t.id) ? (3 / cam.zoom) : (2.2 / cam.zoom);
        ctx.strokeRect(px + 2, py + 2, sz - 4, sz - 4);

        // Barra de HP
        var live = getLiveStatsForToken(t);
        if (live && live.maxHp > 0) {
          var pct = Math.max(0, Math.min(1, live.hp / live.maxHp));
          ctx.fillStyle = 'rgba(0,0,0,0.72)';
          ctx.fillRect(px + 4, py + sz - 9, sz - 8, 5);
          ctx.fillStyle = pct > 0.35 ? '#4ade80' : '#ef4444';
          ctx.fillRect(px + 4, py + sz - 9, (sz - 8) * pct, 5);
        }

        // Nome do token
        ctx.font = 'bold ' + Math.max(10, Math.min(14, Math.round(state.cellPx * 0.28))) + 'px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (avImg) {
          ctx.fillStyle = 'rgba(0,0,0,0.68)';
          ctx.fillRect(px + 2, py + sz - 22, sz - 4, 13);
          ctx.fillStyle = '#fff';
          ctx.fillText(t.name.slice(0, 14), px + sz / 2, py + sz - 15);
        } else {
          ctx.fillStyle = '#fff';
          ctx.fillText(t.name.slice(0, 14), px + sz / 2, py + sz / 2 - 2);
        }

        ctx.restore();
      }

      // 3.5 Preview de movimento com custo em blocos (6/6) — jogadores (exceto em Mov. Livre) e monstros (quando Liberdade do Mestre está desligada)
      var enforceDragMove = draggingToken && ((!isGM && !state.freeMovePlayers) || (isGM && !gmFreedom && draggingToken.token.kind === 'monster'));
      if (enforceDragMove && draggingToken.previewX != null) {
        var dt = draggingToken.token;
        var dfp = dt.footprint || 1;
        var okMove = draggingToken.check && draggingToken.check.allowed;
        var ppx = state.offsetX + draggingToken.previewX * state.cellPx;
        var ppy = state.offsetY + draggingToken.previewY * state.cellPx;
        var psz = dfp * state.cellPx;
        ctx.save();
        ctx.fillStyle = okMove ? 'rgba(74, 222, 128, 0.28)' : 'rgba(248, 113, 113, 0.30)';
        ctx.strokeStyle = okMove ? '#4ade80' : '#f87171';
        ctx.lineWidth = 2.5 / cam.zoom;
        ctx.fillRect(ppx + 2, ppy + 2, psz - 4, psz - 4);
        ctx.strokeRect(ppx + 2, ppy + 2, psz - 4, psz - 4);
        // Linha tracejada da origem até o destino
        var oCx = state.offsetX + (draggingToken.origX + dfp / 2) * state.cellPx;
        var oCy = state.offsetY + (draggingToken.origY + dfp / 2) * state.cellPx;
        var dCx = ppx + psz / 2;
        var dCy = ppy + psz / 2;
        ctx.setLineDash([6 / cam.zoom, 4 / cam.zoom]);
        ctx.beginPath();
        ctx.moveTo(oCx, oCy);
        ctx.lineTo(dCx, dCy);
        ctx.stroke();
        ctx.setLineDash([]);
        // Etiqueta de custo
        var lbl = okMove
          ? ('👣 -' + draggingToken.check.cost + ' (sobra ' + draggingToken.check.remaining + ')')
          : (draggingToken.check && draggingToken.check.reason === 'parede'
            ? '🧱 Parede!'
            : (draggingToken.check && draggingToken.check.reason === 'espaco_ocupado' ? '⛔ Ocupado' : '⛔ Sem mov.'));
        ctx.font = 'bold ' + Math.max(11, Math.round(12 / cam.zoom)) + 'px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#090b10';
        ctx.fillRect(dCx - 54 / cam.zoom, ppy - 22 / cam.zoom, 108 / cam.zoom, 18 / cam.zoom);
        ctx.fillStyle = okMove ? '#bbf7d0' : '#fecaca';
        ctx.fillText(lbl, dCx, ppy - 10 / cam.zoom);
        ctx.restore();
      }

      // 3.6 Preview de Mira / Alcance / Área (Fase 3)
      if (targeting) {
        var myCastTok = getMyCasterToken();
        var rangeOriginTok = (targeting.anchorTokenId && state.tokens && state.tokens[targeting.anchorTokenId])
          ? state.tokens[targeting.anchorTokenId]
          : myCastTok;
        if (rangeOriginTok && targeting.maxRange > 0 && targeting.origem !== 'conjurador' && M) {
          var rCells = M.getRadiusCells(rangeOriginTok, targeting.maxRange, { cols: state.cols, rows: state.rows }, { excludeOriginFootprint: true });
          var rngHex = (typeof window !== 'undefined' && window.OlaDiceFX && typeof window.OlaDiceFX.getColor === 'function') ? window.OlaDiceFX.getColor() : '#38bdf8';
          var mHex = /^#?([0-9a-f]{6})$/i.exec(rngHex || '');
          var rR = mHex ? parseInt(mHex[1].slice(0, 2), 16) : 56;
          var rG = mHex ? parseInt(mHex[1].slice(2, 4), 16) : 189;
          var rB = mHex ? parseInt(mHex[1].slice(4, 6), 16) : 248;
          ctx.save();
          ctx.fillStyle = 'rgba(' + rR + ',' + rG + ',' + rB + ',0.22)';
          ctx.strokeStyle = 'rgba(' + rR + ',' + rG + ',' + rB + ',0.38)';
          ctx.lineWidth = 1 / cam.zoom;
          var minRx = Infinity, minRy = Infinity, maxRx = -Infinity, maxRy = -Infinity;
          for (var ri = 0; ri < rCells.length; ri++) {
            var rcx = rCells[ri].x, rcy = rCells[ri].y;
            if (rcx < minRx) minRx = rcx;
            if (rcy < minRy) minRy = rcy;
            if (rcx > maxRx) maxRx = rcx;
            if (rcy > maxRy) maxRy = rcy;
            ctx.fillRect(state.offsetX + rcx * state.cellPx, state.offsetY + rcy * state.cellPx, state.cellPx, state.cellPx);
            ctx.strokeRect(state.offsetX + rcx * state.cellPx + 0.5, state.offsetY + rcy * state.cellPx + 0.5, state.cellPx - 1, state.cellPx - 1);
          }
          // Contorno externo nítido do limite de alcance
          if (rCells.length > 0 && isFinite(minRx)) {
            ctx.strokeStyle = 'rgba(' + rR + ',' + rG + ',' + rB + ',0.92)';
            ctx.lineWidth = 2.6 / cam.zoom;
            ctx.setLineDash([7 / cam.zoom, 4 / cam.zoom]);
            ctx.strokeRect(
              state.offsetX + minRx * state.cellPx + 1,
              state.offsetY + minRy * state.cellPx + 1,
              (maxRx - minRx + 1) * state.cellPx - 2,
              (maxRy - minRy + 1) * state.cellPx - 2
            );
            ctx.setLineDash([]);
          }
          ctx.restore();
        }
        if (targeting.mode === 'paintCells' && Array.isArray(targeting.selectedCells) && targeting.selectedCells.length) {
          var pCol = targeting.color || '#f97316';
          ctx.save();
          ctx.fillStyle = pCol + '77';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.4 / cam.zoom;
          for (var pci = 0; pci < targeting.selectedCells.length; pci++) {
            var pcc = targeting.selectedCells[pci];
            ctx.fillRect(state.offsetX + pcc.x * state.cellPx + 1, state.offsetY + pcc.y * state.cellPx + 1, state.cellPx - 2, state.cellPx - 2);
            ctx.strokeRect(state.offsetX + pcc.x * state.cellPx + 1, state.offsetY + pcc.y * state.cellPx + 1, state.cellPx - 2, state.cellPx - 2);
          }
          ctx.restore();
        }
        if (targeting.preview && targeting.preview.cells && targeting.preview.cells.length) {
          var tOk = targeting.preview.rangeCheck ? targeting.preview.rangeCheck.inRange : true;
          ctx.save();
          ctx.fillStyle = tOk ? 'rgba(245, 158, 11, 0.34)' : 'rgba(239, 68, 68, 0.35)';
          ctx.strokeStyle = tOk ? '#fbbf24' : '#ef4444';
          ctx.lineWidth = 2 / cam.zoom;
          for (var ci = 0; ci < targeting.preview.cells.length; ci++) {
            var cc = targeting.preview.cells[ci];
            ctx.fillRect(state.offsetX + cc.x * state.cellPx + 1, state.offsetY + cc.y * state.cellPx + 1, state.cellPx - 2, state.cellPx - 2);
            ctx.strokeRect(state.offsetX + cc.x * state.cellPx + 1, state.offsetY + cc.y * state.cellPx + 1, state.cellPx - 2, state.cellPx - 2);
          }
          if (targeting.preview.originPt) {
            var opx = state.offsetX + (targeting.preview.originPt.parity === 'even' ? targeting.preview.originPt.x : (targeting.preview.originPt.x + 0.5)) * state.cellPx;
            var opy = state.offsetY + (targeting.preview.originPt.parity === 'even' ? targeting.preview.originPt.y : (targeting.preview.originPt.y + 0.5)) * state.cellPx;
            ctx.beginPath();
            ctx.arc(opx, opy, 5 / cam.zoom, 0, Math.PI * 2);
            ctx.fillStyle = tOk ? '#fef08a' : '#fca5a5';
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // 3.7 Preview de posicionamento de Token NPC (clique no mapa para colocar)
      if (isGM && tool === 'placeNpc' && pendingNpcPlacement && pendingNpcPlacement.previewX != null) {
        var npFp = pendingNpcPlacement.footprint || 1;
        var npx = state.offsetX + pendingNpcPlacement.previewX * state.cellPx;
        var npy = state.offsetY + pendingNpcPlacement.previewY * state.cellPx;
        var nsz = npFp * state.cellPx;
        ctx.save();
        ctx.globalAlpha = 0.78;
        var npImg = pendingNpcPlacement.avatar ? getAvatarImg(pendingNpcPlacement.avatar) : null;
        if (npImg) {
          ctx.drawImage(npImg, npx + 2, npy + 2, nsz - 4, nsz - 4);
        } else {
          ctx.fillStyle = (pendingNpcPlacement.color || '#facc15') + '66';
          ctx.fillRect(npx + 2, npy + 2, nsz - 4, nsz - 4);
        }
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5 / cam.zoom;
        ctx.setLineDash([5 / cam.zoom, 3 / cam.zoom]);
        ctx.strokeRect(npx + 2, npy + 2, nsz - 4, nsz - 4);
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 4. Retângulo de calibração 3×3
      if (tool === 'calibrate3x3' && calibRect) {
        var rx = Math.min(calibRect.x1, calibRect.x2);
        var ry = Math.min(calibRect.y1, calibRect.y2);
        var rw = Math.abs(calibRect.x2 - calibRect.x1);
        var rh = Math.abs(calibRect.y2 - calibRect.y1);
        ctx.save();
        ctx.fillStyle = 'rgba(243, 195, 88, 0.20)';
        ctx.strokeStyle = '#f3c358';
        ctx.lineWidth = 2 / cam.zoom;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeRect(rx, ry, rw, rh);
        // Subdivisões 3×3
        ctx.beginPath();
        for (var s = 1; s < 3; s++) {
          ctx.moveTo(rx + (rw * s) / 3, ry); ctx.lineTo(rx + (rw * s) / 3, ry + rh);
          ctx.moveTo(rx, ry + (rh * s) / 3); ctx.lineTo(rx + rw, ry + (rh * s) / 3);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // 4.5 Camada de Sombras 2D (Raycasting estilo Owlbear Rodeo)
      if (visionCtx && visionCtx.active && M && typeof M.computeVisibilityPolygon === 'function') {
        if (fogCanvas.width !== canvas.width || fogCanvas.height !== canvas.height) {
          fogCanvas.width = canvas.width;
          fogCanvas.height = canvas.height;
        }
        fogCtx.clearRect(0, 0, fogCanvas.width, fogCanvas.height);
        fogCtx.save();
        // Mestre vê sombra semitransparente (50%); Jogador vê escuridão total (98.5%)
        fogCtx.fillStyle = isGM ? 'rgba(5, 7, 14, 0.50)' : 'rgba(4, 5, 10, 0.985)';
        fogCtx.fillRect(0, 0, fogCanvas.width, fogCanvas.height);

        if (visionCtx.origin) {
          fogCtx.translate(cam.x, cam.y);
          fogCtx.scale(cam.zoom, cam.zoom);

          var pad = Math.max(mapW, mapH) + 800;
          var boundsRect = { x: -pad, y: -pad, w: mapW + pad * 2, h: mapH + pad * 2 };
          var poly = M.computeVisibilityPolygon(visionCtx.origin, state.walls, boundsRect);

          if (poly && poly.length >= 3) {
            fogCtx.globalCompositeOperation = 'destination-out';
            fogCtx.beginPath();
            fogCtx.moveTo(poly[0].x, poly[0].y);
            for (var pi = 1; pi < poly.length; pi++) {
              fogCtx.lineTo(poly[pi].x, poly[pi].y);
            }
            fogCtx.closePath();

            if (visionCtx.maxDistPx > 0) {
              // Modo Escuro (6 blocos): recorta pelo polígono de paredes + gradiente radial suave
              fogCtx.save();
              fogCtx.clip();
              var rad = visionCtx.maxDistPx;
              var grad = fogCtx.createRadialGradient(
                visionCtx.origin.x, visionCtx.origin.y, rad * 0.78,
                visionCtx.origin.x, visionCtx.origin.y, rad
              );
              grad.addColorStop(0, 'rgba(0,0,0,1)');
              grad.addColorStop(1, 'rgba(0,0,0,0)');
              fogCtx.fillStyle = grad;
              fogCtx.beginPath();
              fogCtx.arc(visionCtx.origin.x, visionCtx.origin.y, rad, 0, Math.PI * 2);
              fogCtx.fill();
              fogCtx.restore();
            } else {
              // Alcance infinito (bloqueado só por paredes/portas)
              fogCtx.fillStyle = 'rgba(0,0,0,1)';
              fogCtx.fill();
            }
          }
        }
        fogCtx.restore();
        ctx.drawImage(fogCanvas, 0, 0);
      }

      // 5. Paredes e Portas (sempre visíveis para o Mestre acima das sombras)
      if (isGM && ((state.walls && state.walls.length) || wallDraft)) {
        ctx.save();
        ctx.translate(cam.x, cam.y);
        ctx.scale(cam.zoom, cam.zoom);

        var wallsArr = state.walls || [];
        for (var wi = 0; wi < wallsArr.length; wi++) {
          var wl = wallsArr[wi];
          if (!wl) continue;
          var isDoor = wl.type === 'door';
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(wl.x1, wl.y1);
          ctx.lineTo(wl.x2, wl.y2);
          if (isDoor) {
            ctx.strokeStyle = wl.open ? '#facc15' : '#4ade80';
            ctx.lineWidth = 4 / cam.zoom;
            if (wl.open) ctx.setLineDash([7 / cam.zoom, 5 / cam.zoom]);
          } else {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3.2 / cam.zoom;
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Pontos de extremidade
          ctx.fillStyle = isDoor ? (wl.open ? '#fde047' : '#86efac') : '#bae6fd';
          ctx.beginPath();
          ctx.arc(wl.x1, wl.y1, 3.5 / cam.zoom, 0, Math.PI * 2);
          ctx.arc(wl.x2, wl.y2, 3.5 / cam.zoom, 0, Math.PI * 2);
          ctx.fill();

          // Ícone clicável no meio da porta
          if (isDoor) {
            var mx = (wl.x1 + wl.x2) / 2;
            var my = (wl.y1 + wl.y2) / 2;
            var badgeR = 11 / cam.zoom;
            ctx.fillStyle = wl.open ? 'rgba(113, 63, 18, 0.92)' : 'rgba(20, 83, 45, 0.92)';
            ctx.strokeStyle = wl.open ? '#facc15' : '#4ade80';
            ctx.lineWidth = 1.6 / cam.zoom;
            ctx.beginPath();
            ctx.arc(mx, my, badgeR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.font = Math.round(12 / cam.zoom) + 'px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fff';
            ctx.fillText(wl.open ? '🔓' : '🚪', mx, my + 0.5 / cam.zoom);
          }
          ctx.restore();
        }

        // Preview da linha sendo desenhada agora
        if (wallDraft) {
          ctx.save();
          ctx.strokeStyle = tool === 'door' ? '#4ade80' : '#f3c358';
          ctx.lineWidth = 2.8 / cam.zoom;
          ctx.setLineDash([6 / cam.zoom, 4 / cam.zoom]);
          ctx.beginPath();
          ctx.moveTo(wallDraft.startX, wallDraft.startY);
          ctx.lineTo(wallDraft.curX, wallDraft.curY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(wallDraft.startX, wallDraft.startY, 4 / cam.zoom, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // 6. Laser Pointers (local e remotos — visíveis acima de tudo para toda a mesa!)
      var nowL = Date.now();
      var lasersToDraw = [];
      if (activeLaser) lasersToDraw.push(activeLaser);
      var myLKey = getMyLaserKey();
      Object.keys(remoteLasers || {}).forEach(function (k) {
        if (k === myLKey) return;
        var rl = remoteLasers[k];
        if (rl && (nowL - (rl.ts || 0)) < 3500) lasersToDraw.push(rl);
      });
      if (lasersToDraw.length) {
        ctx.save();
        ctx.translate(cam.x, cam.y);
        ctx.scale(cam.zoom, cam.zoom);
        var pulse = 0.5 + 0.5 * Math.sin(nowL / 110);
        for (var li = 0; li < lasersToDraw.length; li++) {
          var lz = lasersToDraw[li];
          var lCol = lz.color || '#f3c358';
          // Rastro suave
          if (Array.isArray(lz.trail) && lz.trail.length > 1) {
            for (var ti = 1; ti < lz.trail.length; ti++) {
              var a = lz.trail[ti - 1], b = lz.trail[ti];
              var age = (nowL - b.ts) / 420;
              if (age >= 1) continue;
              ctx.save();
              ctx.strokeStyle = lCol;
              ctx.globalAlpha = Math.max(0, (1 - age) * 0.65);
              ctx.lineWidth = Math.max(1.5, (5 * (1 - age))) / cam.zoom;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
              ctx.restore();
            }
          }
          // Halo externo pulsante
          ctx.save();
          var rHalo = (14 + pulse * 8) / cam.zoom;
          var rCore = 5.5 / cam.zoom;
          var gradL = ctx.createRadialGradient(lz.x, lz.y, rCore * 0.3, lz.x, lz.y, rHalo);
          gradL.addColorStop(0, '#ffffff');
          gradL.addColorStop(0.32, lCol);
          gradL.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gradL;
          ctx.beginPath();
          ctx.arc(lz.x, lz.y, rHalo, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = lCol;
          ctx.globalAlpha = 0.85 - pulse * 0.35;
          ctx.lineWidth = 2 / cam.zoom;
          ctx.beginPath();
          ctx.arc(lz.x, lz.y, (10 + pulse * 7) / cam.zoom, 0, Math.PI * 2);
          ctx.stroke();

          // Núcleo branco brilhante
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(lz.x, lz.y, rCore * 0.55, 0, Math.PI * 2);
          ctx.fill();

          // Nome de quem está apontando
          if (lz.name) {
            ctx.font = 'bold ' + Math.max(10, Math.round(11 / cam.zoom)) + 'px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'rgba(6,8,14,0.78)';
            var tw = ctx.measureText(lz.name).width + 10 / cam.zoom;
            ctx.fillRect(lz.x + 12 / cam.zoom, lz.y - 9 / cam.zoom, tw, 18 / cam.zoom);
            ctx.fillStyle = lCol;
            ctx.fillText(lz.name, lz.x + 17 / cam.zoom, lz.y);
          }
          ctx.restore();
        }
        ctx.restore();
      }
    }

    function getTokenWorldCenter(tok) {
      var fp = tok.footprint || 1;
      return {
        x: state.offsetX + (tok.x + fp / 2) * state.cellPx,
        y: state.offsetY + (tok.y + fp / 2) * state.cellPx
      };
    }

    function moveCrossesWall(fp, fromX, fromY, toX, toY) {
      if (!M || typeof M.isMovementBlockedByWalls !== 'function') return false;
      if (!state.walls || !state.walls.length) return false;
      var p1 = { x: state.offsetX + (fromX + fp / 2) * state.cellPx, y: state.offsetY + (fromY + fp / 2) * state.cellPx };
      var p2 = { x: state.offsetX + (toX + fp / 2) * state.cellPx, y: state.offsetY + (toY + fp / 2) * state.cellPx };
      return M.isMovementBlockedByWalls(p1, p2, state.walls);
    }

    function getActiveVisionContext() {
      var fogOn = !!state.fogEnabled || !!state.darknessMode;
      if (!fogOn) return { active: false };
      var viewer = null;
      if (!isGM) {
        var myId = getMyPlayerId();
        viewer = (myId && state.tokens) ? state.tokens['player:' + myId] : null;
      } else {
        // Mestre pré-visualiza a visão do jogador selecionado (ou do 1º jogador no mapa)
        var sel = selectedTokenId && state.tokens ? state.tokens[selectedTokenId] : null;
        if (sel && sel.kind === 'player') {
          viewer = sel;
        } else {
          var keys = Object.keys(state.tokens || {});
          for (var i = 0; i < keys.length; i++) {
            var tk = state.tokens[keys[i]];
            if (tk && tk.kind === 'player') { viewer = tk; break; }
          }
        }
      }
      if (!viewer) {
        return { active: !isGM, viewerToken: null, origin: null, maxDistPx: 0 };
      }
      var hasDarkvision = !!(state.darkvisionIds && state.darkvisionIds[viewer.refId]);
      var maxDistPx = (state.darknessMode && !hasDarkvision) ? (6 * state.cellPx) : 0;
      return {
        active: true,
        viewerToken: viewer,
        origin: getTokenWorldCenter(viewer),
        maxDistPx: maxDistPx
      };
    }

    function pushWallsToFirebase() {
      if (!isGM || !mapRef) return;
      mapRef.child('walls').set(state.walls || []);
    }

    function findDoorNear(wx, wy) {
      var wallsArr = state.walls || [];
      var maxR = 16 / cam.zoom;
      for (var i = wallsArr.length - 1; i >= 0; i--) {
        var wl = wallsArr[i];
        if (!wl || wl.type !== 'door') continue;
        var mx = (wl.x1 + wl.x2) / 2;
        var my = (wl.y1 + wl.y2) / 2;
        if (Math.hypot(wx - mx, wy - my) <= maxR) return i;
      }
      return -1;
    }

    function findWallNear(wx, wy) {
      if (!M || typeof M.distPointToSegment !== 'function') return -1;
      var wallsArr = state.walls || [];
      var tol = 10 / cam.zoom;
      var bestIdx = -1, bestD = tol;
      for (var i = 0; i < wallsArr.length; i++) {
        var wl = wallsArr[i];
        if (!wl) continue;
        var d = M.distPointToSegment(wx, wy, wl.x1, wl.y1, wl.x2, wl.y2);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      return bestIdx;
    }

    function snapWallPoint(wx, wy, snapEnabled) {
      if (!snapEnabled) return { x: Math.round(wx), y: Math.round(wy) };
      var half = state.cellPx / 2;
      var sx = state.offsetX + Math.round((wx - state.offsetX) / half) * half;
      var sy = state.offsetY + Math.round((wy - state.offsetY) / half) * half;
      return { x: Math.round(sx), y: Math.round(sy) };
    }

    function hitTestToken(gx, gy) {
      var ids = Object.keys(state.tokens || {});
      var visionCtxHit = !isGM ? getActiveVisionContext() : null;
      for (var i = ids.length - 1; i >= 0; i--) {
        var t = state.tokens[ids[i]];
        if (!t) continue;
        if (!isGM && t.hidden) continue;
        if (!isGM && visionCtxHit && visionCtxHit.active && visionCtxHit.viewerToken && t.id !== visionCtxHit.viewerToken.id && M && typeof M.isTokenVisible === 'function') {
          if (!M.isTokenVisible(visionCtxHit.origin, t, state.walls, visionCtxHit.maxDistPx, state.cellPx, state.offsetX, state.offsetY)) continue;
        }
        var fp = t.footprint || 1;
        if (gx >= t.x && gx < t.x + fp && gy >= t.y && gy < t.y + fp) {
          return t;
        }
      }
      return null;
    }

    // ── EVENTOS DE CANVAS ──
    canvas.addEventListener('mousedown', function (ev) {
      var rect = canvas.getBoundingClientRect();
      var sx = ev.clientX - rect.left;
      var sy = ev.clientY - rect.top;
      var w = screenToWorld(sx, sy);

      // Botão direito finaliza linha contínua de parede/porta em vez de dar pan
      if (ev.button === 2 && isGM && (tool === 'wall' || tool === 'door') && wallDraft) {
        ev.preventDefault();
        wallDraft = null;
        draw();
        return;
      }

      // Pan com botão do meio, botão direito, Espaço ou ferramenta Câmera
      if (ev.button === 1 || ev.button === 2 || spaceDown || tool === 'pan') {
        ev.preventDefault();
        draggingPan = { startX: sx, startY: sy, origCamX: cam.x, origCamY: cam.y };
        canvas.style.cursor = 'grabbing';
        return;
      }

      if (tool === 'calibrate3x3' && isGM) {
        calibRect = { x1: w.x, y1: w.y, x2: w.x, y2: w.y };
        draw();
        return;
      }

      // Posicionar Token NPC clicando no local desejado do mapa
      if (isGM && tool === 'placeNpc' && pendingNpcPlacement) {
        ev.preventDefault();
        var pg = worldToGrid(w.x, w.y);
        var pfp = pendingNpcPlacement.footprint || 1;
        var pxCell = Math.max(0, Math.min(state.cols - pfp, Math.floor(pg.x)));
        var pyCell = Math.max(0, Math.min(state.rows - pfp, Math.floor(pg.y)));
        var npcId = 'npc:' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
        var newTok = {
          id: npcId,
          kind: 'npc',
          refId: npcId,
          name: pendingNpcPlacement.name || 'NPC',
          x: pxCell,
          y: pyCell,
          footprint: pfp,
          equipe: 'neutro',
          moveLeft: 6,
          moveMax: 6,
          hidden: false,
          color: pendingNpcPlacement.color || '#facc15'
        };
        if (pendingNpcPlacement.avatar) newTok.avatar = pendingNpcPlacement.avatar;
        if (!state.tokens) state.tokens = {};
        state.tokens[npcId] = newTok;
        selectedTokenId = npcId;
        gmUndoStack.push({ kind: 'tokenAdd', id: npcId });
        if (mapRef) mapRef.child('tokens/' + npcId).set(newTok);
        pendingNpcPlacement = null;
        setTool('select');
        renderTokenSideList();
        draw();
        toast('📍 Token <strong>' + newTok.name + '</strong> colocado! (<b>Ctrl+Z</b> desfaz · <b>Delete</b> remove selecionado)');
        return;
      }

      // Ferramentas de Parede / Porta / Apagar (Mestre)
      if (isGM && (tool === 'wall' || tool === 'door')) {
        ev.preventDefault();
        var pt = snapWallPoint(w.x, w.y, ev.shiftKey);
        if (!wallDraft) {
          wallDraft = { startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y };
        } else {
          if (Math.hypot(pt.x - wallDraft.startX, pt.y - wallDraft.startY) >= 6) {
            if (!Array.isArray(state.walls)) state.walls = [];
            var newWId = 'w_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
            state.walls.push({
              id: newWId,
              x1: wallDraft.startX, y1: wallDraft.startY,
              x2: pt.x, y2: pt.y,
              type: tool === 'door' ? 'door' : 'wall',
              open: false
            });
            gmUndoStack.push({ kind: 'wallAdd', id: newWId });
            pushWallsToFirebase();
            if (tool === 'door') {
              wallDraft = null;
              toast('🚪 Porta criada! Clique no ícone 🚪 no modo Mover para abrir/fechar.');
            } else {
              wallDraft = { startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y };
            }
          }
        }
        draw();
        return;
      }

      if (isGM && tool === 'eraseWall') {
        ev.preventDefault();
        var eIdx = findWallNear(w.x, w.y);
        if (eIdx >= 0) {
          state.walls.splice(eIdx, 1);
          pushWallsToFirebase();
          draw();
          toast('🧹 Parede/porta removida.');
          return;
        }
        // Também permite apagar zonas/muralhas mágicas clicando em um dos seus blocos
        var eg = worldToGrid(w.x, w.y);
        var egx = Math.floor(eg.x), egy = Math.floor(eg.y);
        var zKeysE = Object.keys(state.zones || {});
        for (var zki = 0; zki < zKeysE.length; zki++) {
          var zObj = state.zones[zKeysE[zki]];
          var zCells = zObj && (Array.isArray(zObj.cells) ? zObj.cells : (zObj.cells ? Object.values(zObj.cells) : []));
          if (zObj && zCells.some(function (c) { return c && Number(c.x) === egx && Number(c.y) === egy; })) {
            removeZone(zKeysE[zki]);
            toast('🧹 Zona <strong>' + (zObj.name || 'Muralha') + '</strong> removida do mapa.');
            return;
          }
        }
        return;
      }

      // No modo Mover, Mestre pode clicar diretamente no ícone 🚪 de uma porta para abrir/fechar
      if (isGM && tool === 'select' && !targeting) {
        var dIdx = findDoorNear(w.x, w.y);
        if (dIdx >= 0) {
          ev.preventDefault();
          state.walls[dIdx].open = !state.walls[dIdx].open;
          pushWallsToFirebase();
          draw();
          toast(state.walls[dIdx].open ? '🔓 Porta <strong>aberta</strong>!' : '🚪 Porta <strong>fechada</strong>!');
          return;
        }
      }

      var g = worldToGrid(w.x, w.y);

      // Modo Mira (Fase 3): clicar confirma alvo ou área se dentro do alcance
      if (targeting) {
        ev.preventDefault();
        if (targeting.mode === 'paintCells') {
          var pcx = Math.floor(g.x), pcy = Math.floor(g.y);
          if (pcx < 0 || pcy < 0 || pcx >= state.cols || pcy >= state.rows) return;
          var casterPc = getMyCasterToken();
          if (casterPc && targeting.maxRange > 0 && M) {
            var rcPc = M.checkRange(casterPc, { x: pcx, y: pcy, footprint: 1 }, targeting.maxRange);
            if (!rcPc.inRange) {
              toast('⛔ <strong>Fora de alcance!</strong> Distância: ' + rcPc.distance + ' / ' + targeting.maxRange + ' blocos.');
              return;
            }
          }
          if (!Array.isArray(targeting.selectedCells)) targeting.selectedCells = [];
          var existIdx = targeting.selectedCells.findIndex(function (c) { return c.x === pcx && c.y === pcy; });
          if (existIdx >= 0) {
            targeting.selectedCells.splice(existIdx, 1);
          } else {
            var maxC = targeting.maxCells || 5;
            if (targeting.selectedCells.length >= maxC) {
              toast('⚠️ Máximo de <strong>' + maxC + ' blocos</strong> atingido! Clique em um bloco marcado para remover ou clique em <b>✓ Confirmar</b>.');
              return;
            }
            targeting.selectedCells.push({ x: pcx, y: pcy });
          }
          updatePaintBanner();
          draw();
          return;
        }
        var pv = computeTargetingPreview(g.x, g.y);
        if (!pv) return;
        if (targeting.mode === 'teleport') {
          if (!pv.valid) {
            var tErr = pv.reason === 'espaco_ocupado'
              ? '⛔ <strong>Espaço ocupado!</strong> Escolha outra posição livre para o teletransporte.'
              : (pv.reason === 'fora_mapa'
                ? '⛔ <strong>Fora do mapa!</strong> A formação inteira precisa caber dentro do grid.'
                : '⛔ <strong>Fora de alcance!</strong> Distância: ' + (pv.rangeCheck ? pv.rangeCheck.distance : '?') + ' / ' + (targeting.maxRange || 5) + ' blocos.');
            toast(tErr);
            return;
          }
          var cbTel = targeting.onConfirm;
          var casterNow = getMyCasterToken();
          if (casterNow) {
            teleportTokens(
              casterNow.id, pv.destCaster.x, pv.destCaster.y,
              pv.companion ? pv.companion.id : null,
              pv.destComp ? pv.destComp.x : null,
              pv.destComp ? pv.destComp.y : null
            );
          }
          stopTargeting(false);
          if (typeof cbTel === 'function') cbTel(pv);
          return;
        }
        if (pv.rangeCheck && !pv.rangeCheck.inRange) {
          toast('⛔ <strong>Fora de alcance!</strong> Distância: ' + pv.rangeCheck.distance + ' / ' + pv.rangeCheck.maxRange + ' blocos.');
          return;
        }
        if (targeting.mode === 'paintCells') {
        var hx = Math.floor(gx), hy = Math.floor(gy);
        var rcH = caster && targeting.maxRange > 0 ? M.checkRange(caster, { x: hx, y: hy, footprint: 1 }, targeting.maxRange) : { inRange: true, distance: 0, maxRange: targeting.maxRange };
        return { mode: 'paintCells', cells: [{ x: hx, y: hy }], rangeCheck: rcH };
      }

      if (targeting.mode === 'single') {
          if (!pv.targetToken) {
            toast('🎯 Clique diretamente em um token no mapa dentro do alcance.');
            return;
          }
          var cbSingle = targeting.onConfirm;
          stopTargeting(false);
          if (typeof cbSingle === 'function') cbSingle({ targetToken: pv.targetToken, targets: [pv.targetToken], rangeCheck: pv.rangeCheck });
          return;
        } else {
          var cbArea = targeting.onConfirm;
          stopTargeting(false);
          if (typeof cbArea === 'function') cbArea(pv);
          return;
        }
      }

      var hit = hitTestToken(g.x, g.y);
      if (hit && canControlToken(hit)) {
        selectedTokenId = hit.id;
        draggingToken = {
          token: hit,
          origX: hit.x,
          origY: hit.y,
          previewX: hit.x,
          previewY: hit.y,
          check: null,
          grabOffsetX: Math.floor(g.x) - Math.floor(hit.x),
          grabOffsetY: Math.floor(g.y) - Math.floor(hit.y),
          grabFracX: g.x - hit.x,
          grabFracY: g.y - hit.y
        };
        renderTokenSideList();
        draw();
      } else {
        selectedTokenId = null;
        renderTokenSideList();
        // No modo Mover, clicar e segurar botão esquerdo fora de qualquer token ativa o Laser Pointer na cor do dado!
        if (ev.button === 0 && tool === 'select' && !targeting) {
          ev.preventDefault();
          var nowStart = Date.now();
          activeLaser = {
            x: w.x, y: w.y,
            color: getMyLaserColor(),
            name: getMyLaserName(),
            trail: [{ x: w.x, y: w.y, ts: nowStart }]
          };
          canvas.style.cursor = 'none';
          pushLaserToFirebase(true);
          ensureLaserAnim();
        } else {
          draw();
        }
      }
    });

    window.addEventListener('mousemove', function (ev) {
      if (!draggingPan && !draggingToken && !calibRect && !targeting && !wallDraft && !pendingNpcPlacement && !activeLaser) return;
      var rect = canvas.getBoundingClientRect();
      var sx = ev.clientX - rect.left;
      var sy = ev.clientY - rect.top;

      if (draggingPan) {
        cam.x = draggingPan.origCamX + (sx - draggingPan.startX);
        cam.y = draggingPan.origCamY + (sy - draggingPan.startY);
        draw();
        return;
      }

      var w = screenToWorld(sx, sy);
      if (activeLaser) {
        var nowM = Date.now();
        activeLaser.x = w.x;
        activeLaser.y = w.y;
        activeLaser.trail.push({ x: w.x, y: w.y, ts: nowM });
        if (activeLaser.trail.length > 18) activeLaser.trail.shift();
        pushLaserToFirebase(false);
        draw();
        return;
      }
      if (pendingNpcPlacement && tool === 'placeNpc' && !draggingToken) {
        var ng = worldToGrid(w.x, w.y);
        var nfp = pendingNpcPlacement.footprint || 1;
        pendingNpcPlacement.previewX = Math.max(0, Math.min(state.cols - nfp, Math.floor(ng.x)));
        pendingNpcPlacement.previewY = Math.max(0, Math.min(state.rows - nfp, Math.floor(ng.y)));
        draw();
        return;
      }
      if (wallDraft && !draggingToken) {
        var wp = snapWallPoint(w.x, w.y, ev.shiftKey);
        wallDraft.curX = wp.x;
        wallDraft.curY = wp.y;
        draw();
        return;
      }
      if (targeting && !draggingToken) {
        var tg = worldToGrid(w.x, w.y);
        targeting.preview = computeTargetingPreview(tg.x, tg.y);
        if (targetBannerTxt && targeting.preview) {
          var rc = targeting.preview.rangeCheck;
          var distTxt = rc ? (' · Dist: ' + rc.distance + '/' + rc.maxRange + 'b') : '';
          var hitCount = targeting.preview.suggestion ? targeting.preview.suggestion.suggested.length : (targeting.preview.targetToken ? 1 : 0);
          targetBannerTxt.innerHTML = (rc && !rc.inRange ? '⛔ <strong>Fora de alcance</strong>' : '🎯 <strong>' + (targeting.label || 'Mirando') + '</strong>') + distTxt + (targeting.mode === 'area' ? (' · ' + hitCount + ' alvo(s)') : '');
        }
        draw();
        return;
      }
      if (calibRect) {
        calibRect.x2 = w.x;
        calibRect.y2 = w.y;
        draw();
        return;
      }

      if (draggingToken) {
        var g = worldToGrid(w.x, w.y);
        var fp = draggingToken.token.footprint || 1;
        var useStepRules = (!isGM && !state.freeMovePlayers) || (isGM && !gmFreedom && draggingToken.token.kind === 'monster');
        var allowFreeSnap = !useStepRules && !!ev.ctrlKey;
        var nx = allowFreeSnap
          ? Math.max(0, Math.min(state.cols - fp, +(g.x - draggingToken.grabFracX).toFixed(2)))
          : Math.max(0, Math.min(state.cols - fp, Math.floor(g.x) - draggingToken.grabOffsetX));
        var ny = allowFreeSnap
          ? Math.max(0, Math.min(state.rows - fp, +(g.y - draggingToken.grabFracY).toFixed(2)))
          : Math.max(0, Math.min(state.rows - fp, Math.floor(g.y) - draggingToken.grabOffsetY));
        if (!useStepRules) {
          if (nx !== draggingToken.token.x || ny !== draggingToken.token.y) {
            var collides = !gmFreedom && !allowFreeSnap && M && M.hasTokenCollision({ id: draggingToken.token.id, x: nx, y: ny, footprint: fp }, state.tokens, draggingToken.token.id);
            var enforceWalls = !isGM || !gmFreedom;
            var hitWall = enforceWalls && moveCrossesWall(fp, draggingToken.token.x, draggingToken.token.y, nx, ny);
            if (!collides && !hitWall) {
              draggingToken.token.x = nx;
              draggingToken.token.y = ny;
              draw();
            }
          }
        } else {
          if (nx !== draggingToken.previewX || ny !== draggingToken.previewY) {
            draggingToken.previewX = nx;
            draggingToken.previewY = ny;
            var availMove = draggingToken.token.moveLeft != null ? draggingToken.token.moveLeft : (M ? M.DEFAULT_MOVE_BLOCKS : 6);
            var chkMove = M ? M.canMoveToken(
              { id: draggingToken.token.id, x: draggingToken.origX, y: draggingToken.origY, footprint: fp },
              nx, ny, availMove, { cols: state.cols, rows: state.rows }, state.tokens
            ) : { allowed: true, cost: 1, remaining: Math.max(0, availMove - 1), reason: 'ok' };
            if (chkMove.allowed && (!isGM || !gmFreedom) && moveCrossesWall(fp, draggingToken.origX, draggingToken.origY, nx, ny)) {
              chkMove = { allowed: false, cost: chkMove.cost, remaining: availMove, reason: 'parede' };
            }
            draggingToken.check = chkMove;
            draw();
          }
        }
      }
    });

    window.addEventListener('mouseup', function () {
      if (activeLaser) {
        activeLaser = null;
        canvas.style.cursor = tool === 'pan' ? 'grab' : 'default';
        pushLaserToFirebase(true);
        draw();
      }
      if (draggingPan) {
        draggingPan = null;
        canvas.style.cursor = tool === 'pan' ? 'grab' : 'default';
      }
      if (calibRect) {
        var rw = Math.abs(calibRect.x2 - calibRect.x1);
        var rh = Math.abs(calibRect.y2 - calibRect.y1);
        if (rw >= 24 && rh >= 24) {
          var res = calibrateFrom3x3Rect(calibRect, state.imgWidth, state.imgHeight);
          state.cellPx = res.cellPx;
          state.offsetX = res.offsetX;
          state.offsetY = res.offsetY;
          state.cols = res.cols;
          state.rows = res.rows;
          syncInputsFromState();
          pushMapMetaToFirebase();
          toast('📐 Grid calibrado! Célula: <strong>' + res.cellPx + 'px</strong> · Offset (' + res.offsetX + ', ' + res.offsetY + ') · ' + res.cols + '×' + res.rows + ' blocos.');
        }
        calibRect = null;
        setTool('select');
      }
      if (draggingToken) {
        var dt = draggingToken;
        var tok = dt.token;
        draggingToken = null;
        var useStepRulesUp = (!isGM && !state.freeMovePlayers) || (isGM && !gmFreedom && tok.kind === 'monster');
        if (!useStepRulesUp) {
          if (mapRef) {
            mapRef.child('tokens/' + tok.id).update({ x: tok.x, y: tok.y });
          }
          if (tok.x !== dt.origX || tok.y !== dt.origY) {
            checkCrossedHazardZones(tok, dt.origX, dt.origY, tok.x, tok.y);
          }
        } else if (dt.previewX !== dt.origX || dt.previewY !== dt.origY) {
          if (dt.check && dt.check.allowed) {
            tok.x = dt.previewX;
            tok.y = dt.previewY;
            tok.moveLeft = dt.check.remaining;
            if (mapRef) {
              mapRef.child('tokens/' + tok.id).update({ x: tok.x, y: tok.y, moveLeft: tok.moveLeft });
            }
            notifyMoveForMyToken();
            toast('👣 <strong>' + tok.name + '</strong> moveu <strong>' + dt.check.cost + '</strong> bloco(s) · restam <strong>' + tok.moveLeft + '/' + (tok.moveMax || 6) + '</strong>.');
            checkCrossedHazardZones(tok, dt.origX, dt.origY, tok.x, tok.y);
          } else if (dt.check) {
            var msg = dt.check.reason === 'parede'
              ? '🧱 Movimento bloqueado por parede ou porta fechada!'
              : (dt.check.reason === 'espaco_ocupado'
                ? '⛔ Espaço ocupado! Dois tokens não podem ocupar o mesmo bloco.'
                : (dt.check.reason === 'sem_movimento'
                  ? '⛔ ' + tok.name + ' sem movimento restante neste turno (0/6).'
                  : '⛔ Movimento insuficiente (' + dt.check.cost + ' blocos necessários, ' + (tok.moveLeft != null ? tok.moveLeft : 6) + ' disponíveis).'));
            toast(msg);
          }
        }
        renderTokenSideList();
        draw();
      }
    });

    canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    canvas.addEventListener('auxclick', function (ev) { if (ev.button === 1) ev.preventDefault(); });

    canvas.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var rect = canvas.getBoundingClientRect();
      var sx = ev.clientX - rect.left;
      var sy = ev.clientY - rect.top;
      var factor = ev.deltaY < 0 ? 1.12 : 0.89;
      var nextZoom = Math.max(0.2, Math.min(3.5, cam.zoom * factor));
      cam.x = sx - ((sx - cam.x) / cam.zoom) * nextZoom;
      cam.y = sy - ((sy - cam.y) / cam.zoom) * nextZoom;
      cam.zoom = nextZoom;
      draw();
    }, { passive: false });

    window.addEventListener('keydown', function (ev) {
      if (ev.code === 'Space' && container.classList.contains('active') && document.activeElement.tagName !== 'INPUT') {
        spaceDown = true;
      }
      if (ev.key === 'Escape' && (tool === 'calibrate3x3' || tool === 'wall' || tool === 'door' || tool === 'eraseWall' || tool === 'placeNpc')) {
        if (wallDraft) { wallDraft = null; draw(); }
        else { pendingNpcPlacement = null; setTool('select'); }
      }
      // Tecla Delete remove o token selecionado (Mestre)
      if (isGM && ev.key === 'Delete' && selectedTokenId && container.classList.contains('active')) {
        var aeDel = document.activeElement;
        var inInputDel = aeDel && (aeDel.tagName === 'INPUT' || aeDel.tagName === 'TEXTAREA' || aeDel.tagName === 'SELECT' || aeDel.isContentEditable);
        if (!inInputDel && state.tokens && state.tokens[selectedTokenId]) {
          ev.preventDefault();
          var delName = state.tokens[selectedTokenId].name || 'Token';
          var delTid = selectedTokenId;
          delete state.tokens[delTid];
          selectedTokenId = null;
          if (mapRef) mapRef.child('tokens/' + delTid).remove();
          renderTokenSideList();
          draw();
          toast('🗑️ Token <strong>' + delName + '</strong> removido do mapa.');
          return;
        }
      }
      // Ctrl+Z desfaz último token adicionado/colado ou última parede/porta
      if (isGM && (ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && container.classList.contains('active')) {
        var aeZ = document.activeElement;
        var inInputZ = aeZ && (aeZ.tagName === 'INPUT' || aeZ.tagName === 'TEXTAREA' || aeZ.isContentEditable);
        if (!inInputZ && gmUndoStack.length > 0) {
          ev.preventDefault();
          var lastAct = gmUndoStack.pop();
          if (lastAct.kind === 'tokenAdd' && state.tokens && state.tokens[lastAct.id]) {
            var uName = state.tokens[lastAct.id].name || 'Token';
            delete state.tokens[lastAct.id];
            if (selectedTokenId === lastAct.id) selectedTokenId = null;
            if (mapRef) mapRef.child('tokens/' + lastAct.id).remove();
            renderTokenSideList();
            draw();
            toast('↩️ Token <strong>' + uName + '</strong> desfeito.');
          } else if (lastAct.kind === 'wallAdd' && Array.isArray(state.walls)) {
            var wIdx = state.walls.findIndex(function (x) { return x && x.id === lastAct.id; });
            if (wIdx >= 0) state.walls.splice(wIdx, 1);
            else if (state.walls.length) state.walls.pop();
            pushWallsToFirebase();
            draw();
            toast('↩️ Última parede/porta desfeita.');
          }
        }
      }
      if (ev.key === 'Escape' && targeting) {
        stopTargeting(true);
      }
    });
    window.addEventListener('keyup', function (ev) {
      if (ev.code === 'Space') spaceDown = false;
    });
    window.addEventListener('resize', function () {
      if (container.classList.contains('active')) resizeCanvas();
    });

    // ── BIND CONTROLES DA TOOLBAR ──
    function bind(sel, evt, fn) {
      var el = container.querySelector(sel);
      if (el) el.addEventListener(evt, fn);
    }

    var btnToolSelect = container.querySelector('#vtt-tool-select');
    var btnToolPan = container.querySelector('#vtt-tool-pan');
    bind('#vtt-tool-select', 'click', function () { setTool('select'); });
    bind('#vtt-tool-pan', 'click', function () { setTool('pan'); });
    bind('#vtt-fit-btn', 'click', fitToScreen);
    bind('#vtt-my-token-btn', 'click', placeOrCenterMyToken);
    bind('#vtt-target-cancel-btn', 'click', function () { stopTargeting(true); });
    bind('#vtt-target-confirm-btn', 'click', function () {
      if (!targeting || targeting.mode !== 'paintCells') return;
      var sel = Array.isArray(targeting.selectedCells) ? targeting.selectedCells.slice() : [];
      if (!sel.length) {
        toast('🎯 Clique em pelo menos 1 bloco no mapa antes de confirmar.');
        return;
      }
      var cbPaint = targeting.onConfirm;
      stopTargeting(false);
      if (typeof cbPaint === 'function') cbPaint({ cells: sel });
    });

    if (isGM) {
      bind('#vtt-enabled-chk', 'change', function (ev) {
        state.enabled = !!ev.target.checked;
        pushMapMetaToFirebase();
        toast(state.enabled ? '🗺️ Mapa Tático ATIVADO para a mesa!' : '🗺️ Mapa Tático ocultado (modo manual).');
      });

      bind('#vtt-fog-chk', 'change', function (ev) {
        state.fogEnabled = !!ev.target.checked;
        pushMapMetaToFirebase(true);
        draw();
        toast(state.fogEnabled ? '🌫️ <strong>Sombras ativadas!</strong> Use 🧱 Parede e 🚪 Porta para bloquear a visão.' : '🌫️ Sombras desativadas.');
      });

      bind('#vtt-dark-chk', 'change', function (ev) {
        state.darknessMode = !!ev.target.checked;
        if (state.darknessMode && !state.fogEnabled) {
          state.fogEnabled = true;
          syncInputsFromState();
        }
        pushMapMetaToFirebase(true);
        draw();
        toast(state.darknessMode ? '🌑 <strong>Modo Escuro (6 blocos) ativado!</strong> Clique em 🌙 na lista de tokens para jogadores com Visão no Escuro.' : '☀️ Modo Escuro desativado (alcance de visão infinito).');
      });

      bind('#vtt-free-move-chk', 'change', function (ev) {
        state.freeMovePlayers = !!ev.target.checked;
        // Ao desligar Movimento Livre (volta para combate), encaixa no grid qualquer token em posição fracionária
        if (!state.freeMovePlayers && state.tokens) {
          var snappedAny = false;
          Object.keys(state.tokens).forEach(function (tid) {
            var t = state.tokens[tid];
            if (!t) return;
            if (!Number.isInteger(t.x) || !Number.isInteger(t.y)) {
              var fp = t.footprint || 1;
              var rx = Math.max(0, Math.min(state.cols - fp, Math.round(t.x)));
              var ry = Math.max(0, Math.min(state.rows - fp, Math.round(t.y)));
              if (M && M.hasTokenCollision({ id: t.id, x: rx, y: ry, footprint: fp }, state.tokens, t.id)) {
                var spot = M.findFreeSpot(fp, rx, ry, state.tokens, { cols: state.cols, rows: state.rows });
                rx = spot.x; ry = spot.y;
              }
              t.x = rx; t.y = ry;
              snappedAny = true;
            }
          });
          if (snappedAny) {
            pushTokensToFirebase();
            renderTokenSideList();
            draw();
          }
        }
        pushMapMetaToFirebase(true);
        toast(state.freeMovePlayers ? '♾️ <strong>Movimento Livre ATIVADO!</strong> Jogadores podem andar livremente (segure <b>Ctrl</b> ao arrastar para mover fora do grid).' : '👣 Movimento Livre desativado (tokens encaixados no grid e limite por turno restaurado).');
      });

      bind('#vtt-tool-wall', 'click', function () { setTool(tool === 'wall' ? 'select' : 'wall'); });
      bind('#vtt-tool-door', 'click', function () { setTool(tool === 'door' ? 'select' : 'door'); });
      bind('#vtt-tool-erase-wall', 'click', function () { setTool(tool === 'eraseWall' ? 'select' : 'eraseWall'); });
      bind('#vtt-clear-walls-btn', 'click', function () {
        if (!state.walls || !state.walls.length) { toast('Não há paredes para limpar.'); return; }
        if (!confirm('Remover todas as ' + state.walls.length + ' paredes e portas deste mapa?')) return;
        state.walls = [];
        wallDraft = null;
        pushWallsToFirebase();
        draw();
        toast('🗑️ Todas as paredes e portas foram removidas.');
      });

      bind('#vtt-import-walls-input', 'change', function (ev) {
        var file = ev.target.files && ev.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (re) {
          try {
            var data = JSON.parse(re.target.result);
            var mapW = activeImage ? state.imgWidth : (state.cols * state.cellPx);
            var mapH = activeImage ? state.imgHeight : (state.rows * state.cellPx);
            var imported = [];

            // Formato 1: OlaRPG Sombras JSON (normalized: true ou coordenadas 0..1 / px)
            if (Array.isArray(data.walls)) {
              var isNorm = !!data.normalized;
              data.walls.forEach(function (w, idx) {
                if (!w) return;
                var x1, y1, x2, y2, type = 'wall', open = false;
                if (Array.isArray(w)) {
                  x1 = +w[0]; y1 = +w[1]; x2 = +w[2]; y2 = +w[3];
                  type = w[4] === 'door' ? 'door' : 'wall';
                  open = !!w[5];
                } else {
                  x1 = +w.x1; y1 = +w.y1; x2 = +w.x2; y2 = +w.y2;
                  type = w.type === 'door' ? 'door' : 'wall';
                  open = !!w.open;
                }
                if (isNorm) {
                  x1 = Math.round(x1 * mapW);
                  y1 = Math.round(y1 * mapH);
                  x2 = Math.round(x2 * mapW);
                  y2 = Math.round(y2 * mapH);
                }
                if (Math.hypot(x2 - x1, y2 - y1) >= 2) {
                  imported.push({ id: 'wi_' + Date.now() + '_' + idx, x1: x1, y1: y1, x2: x2, y2: y2, type: type, open: open });
                }
              });
            }
            // Formato 2: Universal VTT (.dd2vtt / .uvtt) — line_of_sight + portals
            else if (Array.isArray(data.line_of_sight) || Array.isArray(data.portals)) {
              var res = data.resolution || {};
              var ppg = (res.pixels_per_grid || 70);
              var msx = (res.map_size && res.map_size.x) ? (res.map_size.x * ppg) : mapW;
              var msy = (res.map_size && res.map_size.y) ? (res.map_size.y * ppg) : mapH;
              var ox = (res.map_origin && res.map_origin.x) ? res.map_origin.x : 0;
              var oy = (res.map_origin && res.map_origin.y) ? res.map_origin.y : 0;
              var scaleX = mapW / msx;
              var scaleY = mapH / msy;
              var idxC = 0;
              (data.line_of_sight || []).forEach(function (poly) {
                if (!Array.isArray(poly) || poly.length < 2) return;
                for (var pi = 0; pi < poly.length - 1; pi++) {
                  var a = poly[pi], b = poly[pi + 1];
                  var x1 = Math.round((a.x - ox) * ppg * scaleX);
                  var y1 = Math.round((a.y - oy) * ppg * scaleY);
                  var x2 = Math.round((b.x - ox) * ppg * scaleX);
                  var y2 = Math.round((b.y - oy) * ppg * scaleY);
                  if (Math.hypot(x2 - x1, y2 - y1) >= 2) {
                    imported.push({ id: 'uv_' + Date.now() + '_' + (idxC++), x1: x1, y1: y1, x2: x2, y2: y2, type: 'wall', open: false });
                  }
                }
              });
              (data.portals || []).forEach(function (pt) {
                if (!pt || !Array.isArray(pt.bounds) || pt.bounds.length < 2) return;
                var a = pt.bounds[0], b = pt.bounds[1];
                var x1 = Math.round((a.x - ox) * ppg * scaleX);
                var y1 = Math.round((a.y - oy) * ppg * scaleY);
                var x2 = Math.round((b.x - ox) * ppg * scaleX);
                var y2 = Math.round((b.y - oy) * ppg * scaleY);
                imported.push({ id: 'ud_' + Date.now() + '_' + (idxC++), x1: x1, y1: y1, x2: x2, y2: y2, type: 'door', open: !pt.closed });
              });
            }

            if (!imported.length) {
              toast('⚠️ Nenhuma parede ou porta encontrada nesse arquivo.');
              return;
            }
            state.walls = imported;
            state.fogEnabled = true;
            syncInputsFromState();
            pushMapMetaToFirebase(true);
            draw();
            var nDoors = imported.filter(function (x) { return x.type === 'door'; }).length;
            toast('📥 <strong>Sombras importadas!</strong> ' + (imported.length - nDoors) + ' paredes e ' + nDoors + ' portas carregadas.');
          } catch (err) {
            toast('❌ Arquivo de sombras inválido: ' + err.message);
          }
        };
        reader.readAsText(file);
        ev.target.value = '';
      });

      bind('#vtt-export-walls-btn', 'click', function () {
        if (!state.walls || !state.walls.length) {
          toast('Não há paredes/portas para exportar.');
          return;
        }
        var mapW = activeImage ? state.imgWidth : (state.cols * state.cellPx);
        var mapH = activeImage ? state.imgHeight : (state.rows * state.cellPx);
        var payload = {
          format: 'olarpg-shadows-v1',
          normalized: true,
          walls: state.walls.map(function (w) {
            return [
              +(w.x1 / mapW).toFixed(5),
              +(w.y1 / mapH).toFixed(5),
              +(w.x2 / mapW).toFixed(5),
              +(w.y2 / mapH).toFixed(5),
              w.type === 'door' ? 'door' : 'wall'
            ];
          })
        };
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sombras-mapa-' + (currentCode || 'olarpg') + '.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        toast('📤 Arquivo de sombras exportado (' + state.walls.length + ' segmentos).');
      });

      bind('#vtt-gm-freedom-chk', 'change', function (ev) {
        gmFreedom = !!ev.target.checked;
        toast(gmFreedom ? '🔓 <strong>Liberdade do Mestre ATIVA</strong> — travas de alcance e colisão liberadas para você.' : '🔒 Liberdade do Mestre desativada — alcance real aplicado às criaturas.');
      });

      bind('#vtt-file-input', 'change', function (ev) {
        var file = ev.target.files && ev.target.files[0];
        if (!file) return;
        var isVid = isVideoUrlOrMime(file.name, file.type);
        if (isVid) {
          var MAX_VIDEO_BYTES = 7 * 1024 * 1024; // ~9.3 MB em Base64 (dentro do limite de 10 MB/nó do Firebase RTDB)
          if (file.size > MAX_VIDEO_BYTES) {
            toast('⚠️ Vídeo muito grande (' + (file.size / 1048576).toFixed(1) + ' MB). O limite para upload direto no Firebase é <strong>7 MB</strong> — para vídeos maiores, use o botão <strong>🔗 URL</strong>.');
            ev.target.value = '';
            return;
          }
          toast('🎬 Carregando vídeo animado (' + (file.size / 1048576).toFixed(2) + ' MB)...');
          var vReader = new FileReader();
          vReader.onerror = function () { toast('❌ Falha ao ler o arquivo de vídeo.'); };
          vReader.onload = function (re) {
            var mimeV = file.type || (/\.webm$/i.test(file.name) ? 'video/webm' : 'video/mp4');
            applyImportedImage(re.target.result, mimeV, 0, 0, (file.size / 1048576).toFixed(2) + ' MB');
          };
          vReader.readAsDataURL(file);
          ev.target.value = '';
          return;
        }
        compressImageFile(file, function (err, res) {
          if (err) { toast('❌ ' + err.message); return; }
          var kb = Math.round(res.bytes / 1024) + ' KB';
          applyImportedImage(res.dataUrl, res.mime, res.width, res.height, kb);
        });
        ev.target.value = '';
      });

      bind('#vtt-url-btn', 'click', function () {
        var url = prompt('Cole a URL HTTPS (ou caminho relativo, ex: mapas/mapa.webm) da imagem ou vídeo animado:');
        if (!url || !url.trim()) return;
        var cleanUrl = url.trim();
        var mime = isVideoUrlOrMime(cleanUrl, '') ? (/\.webm/i.test(cleanUrl) ? 'video/webm' : 'video/mp4') : 'url';
        applyImportedImage(cleanUrl, mime, 0, 0, mime.indexOf('video/') === 0 ? 'Vídeo URL' : 'URL');
      });

      bind('#vtt-calib-btn', 'click', function () {
        setTool(tool === 'calibrate3x3' ? 'select' : 'calibrate3x3');
      });

      bind('#vtt-sync-tokens-btn', 'click', syncTokensFromEncounter);

      function startPlaceNpcFlow(avatarDataUrl) {
        var rawName = prompt('Nome do Token/NPC (dica: termine com "2x2" ou "3x3" para mudar tamanho):', 'NPC');
        if (rawName === null) return;
        var clean = rawName.trim() || 'NPC';
        var fp = 1;
        var szM = clean.match(/\b([1-4])\s*[x×]\s*[1-4]\b/i);
        if (szM) {
          fp = Math.max(1, Math.min(4, parseInt(szM[1], 10) || 1));
          clean = clean.replace(szM[0], '').trim() || 'NPC';
        }
        pendingNpcPlacement = {
          name: clean,
          avatar: avatarDataUrl || '',
          footprint: fp,
          color: '#facc15',
          previewX: null,
          previewY: null
        };
        setTool('placeNpc');
        toast('📍 Agora <strong>clique no mapa</strong> onde deseja colocar <strong>' + clean + '</strong>.');
      }

      bind('#vtt-add-npc-btn', 'click', function () {
        startPlaceNpcFlow('');
      });

      // Ctrl+V no Mapa Tático do Mestre: cola qualquer imagem da área de transferência como token leve (128x128 WebP)
      window.addEventListener('paste', function (ev) {
        if (!container.classList.contains('active')) return;
        var ae = document.activeElement;
        if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable)) return;
        var items = (ev.clipboardData && ev.clipboardData.items) || [];
        var imgFile = null;
        for (var i = 0; i < items.length; i++) {
          if (items[i] && items[i].type && items[i].type.indexOf('image/') === 0) {
            imgFile = items[i].getAsFile();
            break;
          }
        }
        if (!imgFile) return;
        ev.preventDefault();
        compressTokenAvatar(imgFile, function (err, dataUrl) {
          if (err) { toast('❌ ' + err.message); return; }
          startPlaceNpcFlow(dataUrl);
        });
      });

      bind('#vtt-reset-move-btn', 'click', function () {
        Object.keys(state.tokens || {}).forEach(function (k) {
          if (state.tokens[k]) {
            var baseM = getBaseMoveForToken(state.tokens[k]);
            state.tokens[k].moveLeft = baseM;
            state.tokens[k].moveMax = baseM;
            state.tokens[k].moveExtended = false;
          }
        });
        pushTokensToFirebase();
        renderTokenSideList();
        toast('👣 Movimento de todos os tokens restaurado para o valor base de cada combatente.');
      });

      bind('#vtt-grid-vis', 'change', function (ev) {
        state.gridVisible = !!ev.target.checked;
        pushMapMetaToFirebase();
        draw();
      });

      bind('#vtt-cell-px', 'input', function (ev) {
        var v = parseInt(ev.target.value, 10);
        if (!isNaN(v) && v >= 12 && v <= 240) {
          state.cellPx = v;
          state.cols = Math.max(4, Math.floor((state.imgWidth - state.offsetX) / state.cellPx));
          state.rows = Math.max(4, Math.floor((state.imgHeight - state.offsetY) / state.cellPx));
          updateStatusPill();
          pushMapMetaToFirebase();
          draw();
        }
      });

      bind('#vtt-off-x', 'input', function (ev) {
        var v = parseInt(ev.target.value, 10);
        if (!isNaN(v)) { state.offsetX = v; pushMapMetaToFirebase(); draw(); }
      });

      bind('#vtt-off-y', 'input', function (ev) {
        var v = parseInt(ev.target.value, 10);
        if (!isNaN(v)) { state.offsetY = v; pushMapMetaToFirebase(); draw(); }
      });

      bind('#vtt-grid-op', 'input', function (ev) {
        state.gridOpacity = Math.max(0, Math.min(1, parseInt(ev.target.value, 10) / 100));
        pushMapMetaToFirebase();
        draw();
      });

      bind('#vtt-grid-col', 'input', function (ev) {
        state.gridColor = ev.target.value || '#f3c358';
        pushMapMetaToFirebase();
        draw();
      });

      bind('#vtt-tok-list', 'click', function (ev) {
        var btn = ev.target.closest('button[data-act]');
        if (btn) {
          var tid = btn.getAttribute('data-tid');
          var act = btn.getAttribute('data-act');
          if (act === 'size' && state.tokens[tid]) {
            var curFp = state.tokens[tid].footprint || 1;
            var nextFp = curFp >= 4 ? 1 : (curFp + 1);
            state.tokens[tid].footprint = nextFp;
            state.tokens[tid].x = Math.max(0, Math.min(state.cols - nextFp, state.tokens[tid].x));
            state.tokens[tid].y = Math.max(0, Math.min(state.rows - nextFp, state.tokens[tid].y));
            if (mapRef) mapRef.child('tokens/' + tid).update({ footprint: nextFp, x: state.tokens[tid].x, y: state.tokens[tid].y });
            renderTokenSideList();
            draw();
            toast('📐 Tamanho de <strong>' + state.tokens[tid].name + '</strong> alterado para <strong>' + nextFp + '×' + nextFp + '</strong>.');
          } else if (act === 'darkvision' && state.tokens[tid] && state.tokens[tid].kind === 'player') {
            var pidDv = state.tokens[tid].refId;
            if (!state.darkvisionIds) state.darkvisionIds = {};
            if (state.darkvisionIds[pidDv]) {
              delete state.darkvisionIds[pidDv];
              toast('☀️ Visão no Escuro removida de <strong>' + state.tokens[tid].name + '</strong>.');
            } else {
              state.darkvisionIds[pidDv] = true;
              toast('🌙 <strong>' + state.tokens[tid].name + '</strong> agora tem <strong>Visão no Escuro</strong> (imune ao limite de 6 blocos).');
            }
            if (mapRef) mapRef.child('darkvisionIds').set(state.darkvisionIds || {});
            renderTokenSideList();
            draw();
          } else if (act === 'hide' && state.tokens[tid]) {
            state.tokens[tid].hidden = !state.tokens[tid].hidden;
            if (mapRef) mapRef.child('tokens/' + tid + '/hidden').set(state.tokens[tid].hidden);
            renderTokenSideList();
            draw();
          } else if (act === 'del' && state.tokens[tid]) {
            delete state.tokens[tid];
            if (mapRef) mapRef.child('tokens/' + tid).remove();
            renderTokenSideList();
            draw();
          } else if (act === 'delZone') {
            var zid = btn.getAttribute('data-zid');
            var zRem = zid && state.zones && state.zones[zid];
            if (zRem) {
              removeZone(zid);
              toast('🧹 Zona <strong>' + (zRem.name || 'Muralha') + '</strong> removida do mapa.');
            }
          }
          return;
        }
        var row = ev.target.closest('.vtt-tok-row');
        if (row) {
          selectedTokenId = row.getAttribute('data-tid');
          renderTokenSideList();
          draw();
        }
      });
    }

    // ── CONEXÃO FIREBASE ──
    function attachSession(code) {
      if (mapRef) { mapRef.off(); mapRef = null; }
      currentCode = S ? S.sanitizeCode(code) : String(code || '').trim().toUpperCase();
      if (!currentCode || !S) return;
      mapRef = S.getSessionRef(currentCode, 'map');
      if (!mapRef) return;
      mapRef.on('value', function (snap) {
        var val = snap.val();
        if (!val) return;
        state.enabled = !!val.enabled;
        if (val.mapId !== undefined) state.mapId = val.mapId || null;
        if (val.imgWidth) state.imgWidth = val.imgWidth;
        if (val.imgHeight) state.imgHeight = val.imgHeight;
        if (val.cols) state.cols = val.cols;
        if (val.rows) state.rows = val.rows;
        if (val.cellPx) state.cellPx = val.cellPx;
        if (val.offsetX != null) state.offsetX = val.offsetX;
        if (val.offsetY != null) state.offsetY = val.offsetY;
        if (val.gridVisible != null) state.gridVisible = !!val.gridVisible;
        if (val.gridOpacity != null) state.gridOpacity = val.gridOpacity;
        if (val.gridColor) state.gridColor = val.gridColor;
        state.fogEnabled = !!val.fogEnabled;
        state.darknessMode = !!val.darknessMode;
        state.freeMovePlayers = !!val.freeMovePlayers;
        state.darkvisionIds = val.darkvisionIds || {};
        state.walls = Array.isArray(val.walls) ? val.walls : (val.walls ? Object.values(val.walls) : []);
        state.zones = val.zones || {};
        state.tokens = val.tokens || {};
        // Atualiza lasers remotos (preservando rastro curto para suavidade)
        var nextLasers = val.lasers || {};
        var nowRL = Date.now();
        var updatedRemote = {};
        Object.keys(nextLasers).forEach(function (k) {
          var nl = nextLasers[k];
          if (!nl || (nowRL - (nl.ts || 0)) >= 3500) return;
          var prev = remoteLasers[k];
          var tr = (prev && Array.isArray(prev.trail)) ? prev.trail.slice(-14) : [];
          tr.push({ x: nl.x, y: nl.y, ts: nowRL });
          updatedRemote[k] = { x: nl.x, y: nl.y, color: nl.color || '#f3c358', name: nl.name || '', ts: nl.ts || nowRL, trail: tr };
        });
        remoteLasers = updatedRemote;
        if (Object.keys(remoteLasers).length) ensureLaserAnim();
        syncInputsFromState();
        renderTokenSideList();
        updateMyTokenBtnLabel();
        notifyMoveForMyToken();
        if (typeof opts.onMapStateChange === 'function') opts.onMapStateChange(state);
        if (val.mapId !== activeImageId) {
          loadMapAsset(val.mapId);
        } else {
          draw();
        }
      });
    }

    function getMyCasterToken() {
      if (targeting && targeting.casterTokenId && state.tokens && state.tokens[targeting.casterTokenId]) {
        return state.tokens[targeting.casterTokenId];
      }
      var myId = getMyPlayerId();
      if (!myId || !state.tokens) return null;
      return state.tokens['player:' + myId] || null;
    }

    function findTokenByRefId(refId) {
      if (!refId || !state.tokens) return null;
      var rid = String(refId);
      if (state.tokens[rid]) return state.tokens[rid];
      if (state.tokens['monster:' + rid]) return state.tokens['monster:' + rid];
      if (state.tokens['player:' + rid]) return state.tokens['player:' + rid];
      var keys = Object.keys(state.tokens);
      for (var i = 0; i < keys.length; i++) {
        var t = state.tokens[keys[i]];
        if (t && String(t.refId) === rid) return t;
      }
      return null;
    }

    function checkTargetInRange(targetRefId, maxRange) {
      if (!state.enabled || !M) return { inRange: true, enforced: false };
      var caster = getMyCasterToken();
      var target = findTokenByRefId(targetRefId);
      if (!caster || !target) return { inRange: true, enforced: false };
      var res = M.checkRange(caster, target, maxRange);
      res.enforced = true;
      return res;
    }

    function checkBetweenTokens(casterKey, targetKey, maxRange) {
      if (!M || !state.tokens || !state.enabled) return { inRange: true, enforced: false };
      var caster = findTokenByRefId(casterKey);
      var target = findTokenByRefId(targetKey);
      if (!caster) return { inRange: true, enforced: false };
      if (!target) return { inRange: false, enforced: !gmFreedom, freedom: gmFreedom, missingTarget: true };
      var res = M.checkRange(caster, target, maxRange);
      res.enforced = !gmFreedom;
      res.freedom = gmFreedom;
      return res;
    }

    function computeTargetingPreview(gx, gy) {
      if (!targeting || !M) return null;
      var caster = getMyCasterToken();
      var bounds = { cols: state.cols, rows: state.rows };
      var tokList = Object.keys(state.tokens || {}).map(function (k) { return state.tokens[k]; }).filter(function (t) { return t && (isGM || !t.hidden); });

      if (targeting.mode === 'teleport') {
        if (!caster) return null;
        var tx = Math.floor(gx), ty = Math.floor(gy);
        var cFp = caster.footprint || 1;
        var comp = (targeting.companionTokenId && state.tokens) ? state.tokens[targeting.companionTokenId] : null;
        var dx = comp ? (comp.x - caster.x) : 0;
        var dy = comp ? (comp.y - caster.y) : 0;
        var compFp = comp ? (comp.footprint || 1) : 1;
        var destCaster = { x: tx, y: ty, footprint: cFp };
        var destComp = comp ? { x: tx + dx, y: ty + dy, footprint: compFp } : null;
        var maxR = targeting.maxRange || 5;
        var anchorTok = (targeting.anchorTokenId && state.tokens && state.tokens[targeting.anchorTokenId])
          ? state.tokens[targeting.anchorTokenId]
          : caster;
        var rcTel = M.checkRange(anchorTok, destCaster, maxR);
        var inB = function (b) { return b.x >= 0 && b.y >= 0 && (b.x + b.footprint) <= state.cols && (b.y + b.footprint) <= state.rows; };
        var boundsOk = inB(destCaster) && (!destComp || inB(destComp));
        var others = {};
        Object.keys(state.tokens || {}).forEach(function (k) {
          if (k === caster.id || (comp && k === comp.id)) return;
          if (state.tokens[k]) others[k] = state.tokens[k];
        });
        var casterCol = M.hasTokenCollision(destCaster, others);
        var compCol = destComp ? M.hasTokenCollision(destComp, others) : false;
        var valid = !!(rcTel.inRange && boundsOk && !casterCol && !compCol);
        var reason = !rcTel.inRange ? 'fora_alcance' : (!boundsOk ? 'fora_mapa' : ((casterCol || compCol) ? 'espaco_ocupado' : 'ok'));
        var telCells = M.getFootprintCells(destCaster).concat(destComp ? M.getFootprintCells(destComp) : []);
        return {
          mode: 'teleport',
          valid: valid,
          reason: reason,
          destCaster: destCaster,
          destComp: destComp,
          companion: comp,
          cells: telCells,
          rangeCheck: { inRange: valid, distance: rcTel.distance, maxRange: maxR }
        };
      }

      if (targeting.mode === 'paintCells') {
        var hx = Math.floor(gx), hy = Math.floor(gy);
        var rcH = caster && targeting.maxRange > 0 ? M.checkRange(caster, { x: hx, y: hy, footprint: 1 }, targeting.maxRange) : { inRange: true, distance: 0, maxRange: targeting.maxRange };
        return { mode: 'paintCells', cells: [{ x: hx, y: hy }], rangeCheck: rcH };
      }

      if (targeting.mode === 'single') {
        var cx = Math.floor(gx), cy = Math.floor(gy);
        var hovered = hitTestToken(gx, gy);
        var refTarget = hovered || { x: cx, y: cy, footprint: 1 };
        var rc = caster ? M.checkRange(caster, refTarget, targeting.maxRange) : { inRange: true, distance: 0, maxRange: targeting.maxRange };
        return {
          mode: 'single',
          targetToken: hovered,
          cells: hovered ? M.getFootprintCells(hovered) : [{ x: cx, y: cy }],
          rangeCheck: rc
        };
      }

      var area = targeting.area || { forma: 'quadrado', tamanho: 3 };
      var origem = targeting.origem || 'ponto';
      var cells = [];
      var originPt = null;
      var dir = null;
      var rangeCheck = { inRange: true, distance: 0, maxRange: targeting.maxRange };

      if (origem === 'conjurador' && caster) {
        if (area.forma === 'linha' || area.forma === 'cone') {
          dir = M.getDirection8(caster, gx, gy);
          if (dir.valid) {
            cells = M.getAreaCells({ area: area, origem: origem, casterToken: caster, dir: dir, mouseGridX: gx, mouseGridY: gy, bounds: bounds });
          }
        } else {
          cells = M.getAreaCells({ area: area, origem: origem, casterToken: caster, bounds: bounds });
        }
      } else {
        originPt = M.snapOrigin(gx, gy, area);
        if (caster) rangeCheck = M.checkRange(caster, originPt, targeting.maxRange, { origem: origem });
        cells = M.getAreaCells({ area: area, origem: origem, casterToken: caster, pointOrigin: originPt, mouseGridX: gx, mouseGridY: gy, bounds: bounds });
      }

      var affected = M.findAffectedTokens(cells, tokList);
      var suggestion = caster ? M.suggestTargets(targeting.mec, caster, affected) : { all: [], suggested: [], optional: [] };
      return { mode: 'area', cells: cells, originPt: originPt, dir: dir, rangeCheck: rangeCheck, affected: affected, suggestion: suggestion };
    }

    function updatePaintBanner() {
      if (!targeting || targeting.mode !== 'paintCells') return;
      var cnt = (targeting.selectedCells || []).length;
      var maxC = targeting.maxCells || 5;
      if (targetBannerTxt) {
        targetBannerTxt.innerHTML = '🧱 <strong>' + (targeting.label || 'Muralha') + '</strong> · Clique nos blocos: <strong>' + cnt + '/' + maxC + '</strong>';
      }
      if (targetConfirmBtn) {
        targetConfirmBtn.style.display = 'inline-flex';
        targetConfirmBtn.disabled = cnt === 0;
        targetConfirmBtn.textContent = '✓ Confirmar (' + cnt + '/' + maxC + ')';
      }
    }

    function addZone(zone) {
      if (!zone || !Array.isArray(zone.cells) || !zone.cells.length) return null;
      var zid = zone.id || ('z_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5));
      var clean = {
        id: zid,
        name: zone.name || 'Muralha',
        casterName: zone.casterName || '',
        casterKey: zone.casterKey || '',
        turnsLeft: (typeof zone.turnsLeft === 'number' && zone.turnsLeft > 0) ? Math.floor(zone.turnsLeft) : null,
        dmgExpr: zone.dmgExpr || '',
        elemNome: zone.elemNome || '',
        color: zone.color || '#f97316',
        cells: zone.cells.map(function (c) { return { x: Math.floor(c.x), y: Math.floor(c.y) }; }),
        createdAt: Date.now()
      };
      if (!state.zones) state.zones = {};
      state.zones[zid] = clean;
      if (mapRef) mapRef.child('zones/' + zid).set(clean);
      renderTokenSideList();
      draw();
      return clean;
    }

    function removeZone(zoneId) {
      if (!zoneId || !state.zones || !state.zones[zoneId]) return;
      delete state.zones[zoneId];
      if (mapRef) mapRef.child('zones/' + zoneId).remove();
      renderTokenSideList();
      draw();
    }

    function tickZonesForCaster(casterKey) {
      if (!casterKey || !state.zones) return [];
      var expired = [];
      var changed = false;
      Object.keys(state.zones).forEach(function (zid) {
        var zn = state.zones[zid];
        if (!zn || zn.casterKey !== casterKey) return;
        if (typeof zn.turnsLeft !== 'number' || zn.turnsLeft <= 0) return;
        zn.turnsLeft -= 1;
        changed = true;
        if (zn.turnsLeft <= 0) {
          expired.push(zn.name || 'Muralha');
          delete state.zones[zid];
          if (mapRef) mapRef.child('zones/' + zid).remove();
        } else {
          if (mapRef) mapRef.child('zones/' + zid + '/turnsLeft').set(zn.turnsLeft);
        }
      });
      if (changed) draw();
      return expired;
    }

    function checkCrossedHazardZones(tok, fromX, fromY, toX, toY) {
      if (!tok || !state.zones) return;
      var zKeys = Object.keys(state.zones);
      if (!zKeys.length) return;
      var fp = tok.footprint || 1;
      var steps = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toY - fromY) * 4));
      var visited = {};
      for (var s = 1; s <= steps; s++) {
        var frac = s / steps;
        var gx = Math.round(fromX + (toX - fromX) * frac);
        var gy = Math.round(fromY + (toY - fromY) * frac);
        for (var dx = 0; dx < fp; dx++) {
          for (var dy = 0; dy < fp; dy++) {
            visited[(gx + dx) + ',' + (gy + dy)] = true;
          }
        }
      }
      var hits = [];
      for (var zi = 0; zi < zKeys.length; zi++) {
        var zn = state.zones[zKeys[zi]];
        if (!zn || !Array.isArray(zn.cells) || !zn.cells.length) continue;
        var dmgExpr = zn.dmgExpr || (/muralha\s+elemental/i.test(zn.name || '') ? '2d6' : '');
        if (!dmgExpr) continue;
        var touched = false;
        for (var ci = 0; ci < zn.cells.length; ci++) {
          if (visited[zn.cells[ci].x + ',' + zn.cells[ci].y]) {
            touched = true;
            break;
          }
        }
        if (touched) hits.push({ zone: zn, dmgExpr: dmgExpr });
      }
      if (hits.length && typeof opts.onZoneHazard === 'function') {
        opts.onZoneHazard({ token: tok, hits: hits });
      }
    }

    function startTargeting(spec) {
      targeting = Object.assign({ mode: 'single', maxRange: 1, origem: 'ponto', label: 'Alvo', preview: null, selectedCells: [] }, spec || {});
      if (targetBanner) targetBanner.style.display = 'flex';
      if (targetConfirmBtn) targetConfirmBtn.style.display = targeting.mode === 'paintCells' ? 'inline-flex' : 'none';
      if (targeting.mode === 'paintCells') {
        updatePaintBanner();
      } else if (targetBannerTxt) {
        targetBannerTxt.innerHTML = '🎯 <strong>' + targeting.label + '</strong> (alcance: ' + (targeting.origem === 'conjurador' ? 'a partir de você' : (targeting.maxRange + ' bloco' + (targeting.maxRange > 1 ? 's' : ''))) + ')';
      }
      canvas.style.cursor = 'crosshair';
      draw();
    }

    function stopTargeting(wasCancelled) {
      var prev = targeting;
      targeting = null;
      if (targetConfirmBtn) targetConfirmBtn.style.display = 'none';
      if (targetBanner) targetBanner.style.display = 'none';
      canvas.style.cursor = tool === 'pan' ? 'grab' : 'default';
      draw();
      if (wasCancelled && prev && typeof prev.onCancel === 'function') prev.onCancel();
    }

    function updateMyTokenBtnLabel() {
      var btn = container.querySelector('#vtt-my-token-btn');
      if (!btn) return;
      var exists = !!getMyCasterToken();
      btn.textContent = exists ? '🎯 Ir ao Meu Token' : '📍 Colocar Token';
    }

    function placeOrCenterMyToken() {
      var myId = getMyPlayerId();
      if (!myId) { toast('⚠️ Conecte-se a uma mesa primeiro.'); return; }
      var tid = 'player:' + myId;
      var existing = state.tokens && state.tokens[tid];
      var rect = canvasHost.getBoundingClientRect();
      var cw = Math.max(320, rect.width);
      var ch = Math.max(260, rect.height);

      if (existing) {
        var fp = existing.footprint || 1;
        var worldCx = state.offsetX + (existing.x + fp / 2) * state.cellPx;
        var worldCy = state.offsetY + (existing.y + fp / 2) * state.cellPx;
        cam.x = Math.round(cw / 2 - worldCx * cam.zoom);
        cam.y = Math.round(ch / 2 - worldCy * cam.zoom);
        selectedTokenId = tid;
        draw();
        toast('🎯 Câmera centralizada em <strong>' + existing.name + '</strong>.');
        return;
      }

      var wCenter = screenToWorld(cw / 2, ch / 2);
      var gCenter = worldToGrid(wCenter.x, wCenter.y);
      var style = (typeof opts.getTokenStyle === 'function' ? opts.getTokenStyle() : null) || {};
      var pFp = Math.max(1, Math.min(4, parseInt(style.footprint, 10) || 1));
      var prefX = Math.max(0, Math.min(state.cols - pFp, Math.floor(gCenter.x)));
      var prefY = Math.max(0, Math.min(state.rows - pFp, Math.floor(gCenter.y)));
      var spot = M ? M.findFreeSpot(pFp, prefX, prefY, state.tokens || {}, { cols: state.cols, rows: state.rows }) : { x: prefX, y: prefY };
      var pName = (typeof opts.getPlayerName === 'function' ? opts.getPlayerName() : '') || 'Jogador';

      var myBaseM = (typeof opts.getMyBaseMove === 'function' && parseInt(opts.getMyBaseMove(), 10) >= 1)
        ? parseInt(opts.getMyBaseMove(), 10)
        : (M ? M.DEFAULT_MOVE_BLOCKS : 6);
      var newTok = {
        id: tid, kind: 'player', refId: myId,
        name: pName,
        x: spot.x, y: spot.y,
        footprint: pFp, equipe: 'jogadores',
        moveLeft: myBaseM, moveMax: myBaseM,
        hidden: false,
        color: style.color || '#38bdf8',
        avatar: style.avatar || null
      };
      if (!state.tokens) state.tokens = {};
      state.tokens[tid] = newTok;
      if (mapRef) mapRef.child('tokens/' + tid).set(newTok);
      selectedTokenId = tid;
      updateMyTokenBtnLabel();
      notifyMoveForMyToken();
      draw();
      toast('📍 Token de <strong>' + pName + '</strong> colocado no mapa!');
    }

    function updateMyTokenStyle(style) {
      if (!style) return;
      var myId = getMyPlayerId();
      if (!myId) return;
      var tid = 'player:' + myId;
      var tok = state.tokens && state.tokens[tid];
      if (!tok) return;
      if (style.color) tok.color = style.color;
      tok.avatar = style.avatar || null;
      var upd = { color: tok.color, avatar: tok.avatar || null };
      if (style.footprint != null) {
        var nfp = Math.max(1, Math.min(4, parseInt(style.footprint, 10) || 1));
        tok.footprint = nfp;
        tok.x = Math.max(0, Math.min(state.cols - nfp, tok.x));
        tok.y = Math.max(0, Math.min(state.rows - nfp, tok.y));
        upd.footprint = nfp;
        upd.x = tok.x;
        upd.y = tok.y;
      }
      if (mapRef) {
        mapRef.child('tokens/' + tid).update(upd);
      }
      draw();
    }

    function resolveSelfRadius(mec, radius) {
      if (!state.enabled || !M) return null;
      var caster = getMyCasterToken();
      if (!caster) return null;
      var bounds = { cols: state.cols, rows: state.rows };
      var tokList = Object.keys(state.tokens || {}).map(function (k) { return state.tokens[k]; }).filter(function (t) { return t && (isGM || !t.hidden); });
      var cells = M.getRadiusCells(caster, radius || 1, bounds, { excludeOriginFootprint: true });
      var affected = M.findAffectedTokens(cells, tokList);
      var suggestion = M.suggestTargets(mec, caster, affected);
      return { cells: cells, affected: affected, suggestion: suggestion };
    }

    function resetTurnMoveFor(combatantKey) {
      if (!combatantKey || !state.tokens || !state.tokens[combatantKey]) return;
      var defMove = getBaseMoveForToken(state.tokens[combatantKey]);
      state.tokens[combatantKey].moveLeft = defMove;
      state.tokens[combatantKey].moveMax = defMove;
      state.tokens[combatantKey].moveExtended = false;
      if (mapRef) mapRef.child('tokens/' + combatantKey).update({ moveLeft: defMove, moveMax: defMove, moveExtended: false });
      renderTokenSideList();
    }

    function syncMyBaseMove(newBase) {
      var base = parseInt(newBase, 10);
      if (isNaN(base) || base < 1) base = M ? M.DEFAULT_MOVE_BLOCKS : 6;
      var myId = getMyPlayerId();
      if (!myId || !state.tokens) { notifyMoveForMyToken(); return; }
      var myTok = state.tokens['player:' + myId];
      if (!myTok) { notifyMoveForMyToken(); return; }
      var oldMax = myTok.moveMax || (M ? M.DEFAULT_MOVE_BLOCKS : 6);
      var nextMax = myTok.moveExtended ? (base * 2) : base;
      var wasFull = myTok.moveLeft == null || myTok.moveLeft >= oldMax;
      var delta = nextMax - oldMax;
      myTok.moveMax = nextMax;
      myTok.moveLeft = wasFull ? nextMax : Math.max(0, Math.min(nextMax, (myTok.moveLeft || 0) + delta));
      if (mapRef) {
        mapRef.child('tokens/' + myTok.id).update({ moveLeft: myTok.moveLeft, moveMax: myTok.moveMax });
      }
      notifyMoveForMyToken();
      renderTokenSideList();
      draw();
    }

    function extendMyMovement() {
      var myId = getMyPlayerId();
      if (!myId || !state.tokens) return { ok: false, reason: 'no_token' };
      var myTok = state.tokens['player:' + myId];
      if (!myTok) return { ok: false, reason: 'no_token' };
      var baseMove = getBaseMoveForToken(myTok);
      if (myTok.moveExtended) return { ok: false, reason: 'already_extended', moveLeft: myTok.moveLeft, moveMax: myTok.moveMax || (baseMove * 2) };
      var curLeft = myTok.moveLeft != null ? myTok.moveLeft : baseMove;
      myTok.moveLeft = curLeft + baseMove;
      myTok.moveMax = baseMove * 2;
      myTok.moveExtended = true;
      if (mapRef) {
        mapRef.child('tokens/' + myTok.id).update({ moveLeft: myTok.moveLeft, moveMax: myTok.moveMax, moveExtended: true });
      }
      notifyMoveForMyToken();
      renderTokenSideList();
      draw();
      return { ok: true, moveLeft: myTok.moveLeft, moveMax: myTok.moveMax, added: baseMove };
    }

    function getAdjacentTokensForMyToken() {
      var caster = getMyCasterToken();
      if (!caster || !M || !state.tokens) return [];
      var list = [];
      Object.keys(state.tokens).forEach(function (k) {
        var t = state.tokens[k];
        if (!t || t.id === caster.id) return;
        if (!isGM && t.hidden) return;
        if (M.footprintDistance(caster, t) <= 1) {
          list.push({ id: t.id, refId: t.refId, kind: t.kind, name: t.name, x: t.x, y: t.y, footprint: t.footprint || 1 });
        }
      });
      return list;
    }

    function teleportTokens(casterTokId, cx, cy, compTokId, compX, compY) {
      if (!state.tokens || !state.tokens[casterTokId]) return false;
      state.tokens[casterTokId].x = cx;
      state.tokens[casterTokId].y = cy;
      if (mapRef) mapRef.child('tokens/' + casterTokId).update({ x: cx, y: cy });
      if (compTokId && state.tokens[compTokId] && compX != null && compY != null) {
        state.tokens[compTokId].x = compX;
        state.tokens[compTokId].y = compY;
        if (mapRef) mapRef.child('tokens/' + compTokId).update({ x: compX, y: compY });
      }
      renderTokenSideList();
      draw();
      return true;
    }

    syncInputsFromState();
    renderTokenSideList();

    return {
      attachSession: attachSession,
      resize: resizeCanvas,
      fitToScreen: fitToScreen,
      redraw: draw,
      syncTokens: syncTokensFromEncounter,
      resetTurnMoveFor: resetTurnMoveFor,
      syncMyBaseMove: syncMyBaseMove,
      extendMyMovement: extendMyMovement,
      getAdjacentTokensForMyToken: getAdjacentTokensForMyToken,
      getMyCasterToken: getMyCasterToken,
      getTokenById: function (tokId) { return (state.tokens && tokId) ? state.tokens[tokId] : null; },
      teleportTokens: teleportTokens,
      addZone: addZone,
      removeZone: removeZone,
      tickZonesForCaster: tickZonesForCaster,
      refreshInspector: refreshInspector,
      startTargeting: startTargeting,
      stopTargeting: stopTargeting,
      checkTargetInRange: checkTargetInRange,
      checkBetweenTokens: checkBetweenTokens,
      resolveSelfRadius: resolveSelfRadius,
      placeOrCenterMyToken: placeOrCenterMyToken,
      updateMyTokenStyle: updateMyTokenStyle,
      isGmFreedom: function () { return gmFreedom; },
      getState: function () { return state; }
    };
  }

  return {
    MAX_ASSET_BYTES: MAX_ASSET_BYTES,
    calibrateFrom3x3Rect: calibrateFrom3x3Rect,
    compressImageFile: compressImageFile,
    mount: mount
  };
});
