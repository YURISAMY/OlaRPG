/* ═══════════════════════════════════════════════════════════════════════════
   OlaRPG — Motor Puro de Geometria, Alcance, Áreas e Movimento Tático (VTT)
   Sem DOM / sem Firebase. Compatível com Browser (window.OlaRPGMap) e Node.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OlaRPGMap = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_RANGE_BLOCKS = 12;
  var DEFAULT_MOVE_BLOCKS = 6;

  var DIRS_8 = [
    { dx:  1, dy:  0, name: 'E'  },
    { dx:  1, dy:  1, name: 'SE' },
    { dx:  0, dy:  1, name: 'S'  },
    { dx: -1, dy:  1, name: 'SW' },
    { dx: -1, dy:  0, name: 'W'  },
    { dx: -1, dy: -1, name: 'NW' },
    { dx:  0, dy: -1, name: 'N'  },
    { dx:  1, dy: -1, name: 'NE' }
  ];

  function toInt(v, fallback) {
    var n = parseInt(v, 10);
    return isNaN(n) ? (fallback || 0) : n;
  }

  function getFootprintSize(token) {
    var s = token && token.footprint != null ? toInt(token.footprint, 1) : 1;
    if (s < 1) s = 1;
    if (s > 4) s = 4;
    return s;
  }

  function inBounds(x, y, bounds) {
    if (!bounds) return true;
    var cols = toInt(bounds.cols, 0);
    var rows = toInt(bounds.rows, 0);
    if (cols <= 0 || rows <= 0) return true;
    return x >= 0 && y >= 0 && x < cols && y < rows;
  }

  function cellKey(x, y) {
    return x + ',' + y;
  }

  /* ── 1. DISTÂNCIA CHEBYSHEV & FOOTPRINTS (BORDA A BORDA) ── */

  function chebyshevDistance(a, b) {
    return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  }

  function getFootprintCells(token) {
    var x0 = toInt(token.x, 0);
    var y0 = toInt(token.y, 0);
    var s = getFootprintSize(token);
    var cells = [];
    for (var dy = 0; dy < s; dy++) {
      for (var dx = 0; dx < s; dx++) {
        cells.push({ x: x0 + dx, y: y0 + dy });
      }
    }
    return cells;
  }

  /**
   * Distância Chebyshev borda-a-borda em O(1) entre dois tokens (ou token e célula 1x1).
   */
  function footprintDistance(a, b) {
    var sa = getFootprintSize(a);
    var sb = getFootprintSize(b);
    var ax1 = toInt(a.x, 0), ay1 = toInt(a.y, 0);
    var ax2 = ax1 + sa - 1,  ay2 = ay1 + sa - 1;
    var bx1 = toInt(b.x, 0), by1 = toInt(b.y, 0);
    var bx2 = bx1 + sb - 1,  by2 = by1 + sb - 1;

    var dx = Math.max(0, ax1 - bx2, bx1 - ax2);
    var dy = Math.max(0, ay1 - by2, by1 - ay2);
    return Math.max(dx, dy);
  }

  /* ── 2. SNAP POR PARIDADE (ÍMPAR = CENTRO DO BLOCO | PAR = CRUZAMENTO) ── */

  function snapOrigin(mouseGridX, mouseGridY, area) {
    var forma = (area && area.forma) || 'quadrado';
    var tamanho = toInt(area && area.tamanho, 1);
    if (forma === 'quadrado' && tamanho % 2 === 0) {
      return {
        x: Math.round(mouseGridX),
        y: Math.round(mouseGridY),
        parity: 'even'
      };
    }
    return {
      x: Math.floor(mouseGridX),
      y: Math.floor(mouseGridY),
      parity: 'odd'
    };
  }

  /* ── 3. DIREÇÃO EM 8 VETORES & BORDA DE CONJURADOR MULTI-BLOCO ── */

  function getDirection8(originToken, mouseGridX, mouseGridY) {
    var s = getFootprintSize(originToken);
    var cx = toInt(originToken.x, 0) + s / 2;
    var cy = toInt(originToken.y, 0) + s / 2;
    var vx = mouseGridX - cx;
    var vy = mouseGridY - cy;
    if (Math.hypot(vx, vy) < 0.001) {
      return { dx: 0, dy: 0, name: null, valid: false };
    }
    var angle = Math.atan2(vy, vx); // -PI..PI, 0 = East
    var octant = Math.round(angle / (Math.PI / 4));
    var idx = ((octant % 8) + 8) % 8;
    var d = DIRS_8[idx];
    return { dx: d.dx, dy: d.dy, name: d.name, valid: true };
  }

  /**
   * Escolhe o bloco da borda do footprint do conjurador voltado para `dir`
   * mais próximo do cursor do mouse (para linhas e cones de tokens multi-bloco).
   */
  function getBorderOriginCell(originToken, dir, mouseGridX, mouseGridY) {
    var s = getFootprintSize(originToken);
    var x0 = toInt(originToken.x, 0);
    var y0 = toInt(originToken.y, 0);
    if (s === 1 || !dir || (!dir.dx && !dir.dy)) {
      return { x: x0, y: y0 };
    }

    var xMax = x0 + s - 1;
    var yMax = y0 + s - 1;
    var candidates = [];
    var cells = getFootprintCells(originToken);
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var nx = c.x + dir.dx;
      var ny = c.y + dir.dy;
      var leavesFootprint = (nx < x0 || nx > xMax || ny < y0 || ny > yMax);
      if (leavesFootprint) {
        candidates.push(c);
      }
    }
    if (!candidates.length) return { x: x0, y: y0 };

    var hasMouse = typeof mouseGridX === 'number' && typeof mouseGridY === 'number' && !isNaN(mouseGridX) && !isNaN(mouseGridY);
    var targetX = hasMouse ? mouseGridX : (x0 + s / 2 + dir.dx * s);
    var targetY = hasMouse ? mouseGridY : (y0 + s / 2 + dir.dy * s);

    var best = candidates[0];
    var bestDist = Infinity;
    for (var j = 0; j < candidates.length; j++) {
      var cand = candidates[j];
      var d2 = Math.pow((cand.x + 0.5) - targetX, 2) + Math.pow((cand.y + 0.5) - targetY, 2);
      if (d2 < bestDist) {
        bestDist = d2;
        best = cand;
      }
    }
    return best;
  }

  /* ── 4. CÁLCULO DE CÉLULAS POR FORMA DE ÁREA ── */

  function getSquareCells(origin, tamanho, bounds) {
    var N = Math.max(1, toInt(tamanho, 1));
    var cells = [];
    var startX, endX, startY, endY;
    if (N % 2 === 0) {
      var halfE = N / 2;
      startX = origin.x - halfE;
      endX = origin.x + halfE - 1;
      startY = origin.y - halfE;
      endY = origin.y + halfE - 1;
    } else {
      var halfO = (N - 1) / 2;
      startX = origin.x - halfO;
      endX = origin.x + halfO;
      startY = origin.y - halfO;
      endY = origin.y + halfO;
    }
    for (var y = startY; y <= endY; y++) {
      for (var x = startX; x <= endX; x++) {
        if (inBounds(x, y, bounds)) cells.push({ x: x, y: y });
      }
    }
    return cells;
  }

  function getRadiusCells(originOrToken, raio, bounds, opts) {
    opts = opts || {};
    var r = Math.max(0, toInt(raio, 1));
    var s = originOrToken && originOrToken.footprint ? getFootprintSize(originOrToken) : 1;
    var x0 = toInt(originOrToken.x, 0);
    var y0 = toInt(originOrToken.y, 0);
    var xMax = x0 + s - 1;
    var yMax = y0 + s - 1;
    var excludeOriginFootprint = !!opts.excludeOriginFootprint;

    var cells = [];
    for (var y = y0 - r; y <= yMax + r; y++) {
      for (var x = x0 - r; x <= xMax + r; x++) {
        if (!inBounds(x, y, bounds)) continue;
        if (excludeOriginFootprint && x >= x0 && x <= xMax && y >= y0 && y <= yMax) continue;
        cells.push({ x: x, y: y });
      }
    }
    return cells;
  }

  function getLineCells(borderCell, dir, comprimento, bounds, excludeToken) {
    var L = Math.max(1, toInt(comprimento, 1));
    if (!dir || (!dir.dx && !dir.dy)) return [];
    var excludeSet = {};
    if (excludeToken) {
      getFootprintCells(excludeToken).forEach(function (c) { excludeSet[cellKey(c.x, c.y)] = true; });
    }
    var cells = [];
    for (var step = 1; step <= L; step++) {
      var x = borderCell.x + dir.dx * step;
      var y = borderCell.y + dir.dy * step;
      if (!inBounds(x, y, bounds)) break;
      if (excludeSet[cellKey(x, y)]) continue;
      cells.push({ x: x, y: y });
    }
    return cells;
  }

  function getConeCells(borderCell, dir, comprimento, bounds, excludeToken) {
    var L = Math.max(1, toInt(comprimento, 1));
    if (!dir || (!dir.dx && !dir.dy)) return [];

    var excludeSet = {};
    if (excludeToken) {
      getFootprintCells(excludeToken).forEach(function (c) { excludeSet[cellKey(c.x, c.y)] = true; });
    }

    var cells = [];
    var seen = {};
    function pushCell(x, y) {
      var k = cellKey(x, y);
      if (seen[k] || excludeSet[k] || !inBounds(x, y, bounds)) return;
      seen[k] = true;
      cells.push({ x: x, y: y });
    }

    if (dir.dx === 0 || dir.dy === 0) {
      // Cone cardinal: 1 -> 3 -> 5 -> ... (largura 2d - 1 na distância d)
      var px = -dir.dy;
      var py = dir.dx;
      for (var d = 1; d <= L; d++) {
        var spread = d - 1;
        for (var k = -spread; k <= spread; k++) {
          pushCell(borderCell.x + dir.dx * d + px * k, borderCell.y + dir.dy * d + py * k);
        }
      }
    } else {
      // Cone diagonal em 8 direções: triângulo simétrico no quadrante (dx, dy) com 1 <= u+v <= L
      for (var u = 0; u <= L; u++) {
        for (var v = 0; v <= L; v++) {
          if (u + v < 1 || u + v > L) continue;
          pushCell(borderCell.x + dir.dx * u, borderCell.y + dir.dy * v);
        }
      }
    }
    return cells;
  }

  /**
   * Função unificada para obter as células cobertas por uma especificação de área.
   * spec: {
   *   area: { forma: 'quadrado'|'raio'|'linha'|'cone', tamanho: number },
   *   origem: 'conjurador'|'ponto'|'alvo',
   *   casterToken?: Token,
   *   pointOrigin?: { x, y, parity? }, // já snapped via snapOrigin
   *   dir?: { dx, dy },
   *   mouseGridX?: number,
   *   mouseGridY?: number,
   *   bounds?: { cols, rows }
   * }
   */
  function getAreaCells(spec) {
    spec = spec || {};
    var area = spec.area || {};
    var forma = area.forma || 'quadrado';
    var tamanho = toInt(area.tamanho, 1);
    var origem = spec.origem || 'ponto';
    var bounds = spec.bounds || null;

    if (forma === 'quadrado') {
      var pt = spec.pointOrigin || (spec.mouseGridX != null ? snapOrigin(spec.mouseGridX, spec.mouseGridY, area) : { x: 0, y: 0 });
      return getSquareCells(pt, tamanho, bounds);
    }

    if (forma === 'raio') {
      if (origem === 'conjurador' && spec.casterToken) {
        return getRadiusCells(spec.casterToken, tamanho, bounds, { excludeOriginFootprint: true });
      }
      var rOrigin = spec.pointOrigin || (spec.mouseGridX != null ? snapOrigin(spec.mouseGridX, spec.mouseGridY, area) : { x: 0, y: 0 });
      return getRadiusCells(rOrigin, tamanho, bounds, { excludeOriginFootprint: false });
    }

    if (forma === 'linha' || forma === 'cone') {
      var dir = spec.dir;
      if (!dir && spec.casterToken && spec.mouseGridX != null) {
        dir = getDirection8(spec.casterToken, spec.mouseGridX, spec.mouseGridY);
      }
      if (!dir || (!dir.dx && !dir.dy)) return [];

      var borderCell;
      var excludeToken = null;
      if (origem === 'conjurador' && spec.casterToken) {
        borderCell = getBorderOriginCell(spec.casterToken, dir, spec.mouseGridX, spec.mouseGridY);
        excludeToken = spec.casterToken;
      } else {
        borderCell = spec.pointOrigin || { x: Math.floor(spec.mouseGridX || 0), y: Math.floor(spec.mouseGridY || 0) };
      }

      if (forma === 'linha') {
        if (origem !== 'conjurador') {
          // Muralha/barreira posicionada num ponto: inclui a célula inicial + (L-1) passos na direção
          var wallCells = [];
          for (var w = 0; w < tamanho; w++) {
            var wx = borderCell.x + dir.dx * w;
            var wy = borderCell.y + dir.dy * w;
            if (inBounds(wx, wy, bounds)) wallCells.push({ x: wx, y: wy });
          }
          return wallCells;
        }
        return getLineCells(borderCell, dir, tamanho, bounds, excludeToken);
      }
      return getConeCells(borderCell, dir, tamanho, bounds, excludeToken);
    }

    return [];
  }

  /* ── 5. VALIDAÇÃO DE ALCANCE (BORDA A BORDA) ── */

  function resolveMaxRange(mec, weaponRange) {
    if (mec && Array.isArray(mec.alvos) && mec.alvos.length) {
      var a0 = mec.alvos[0];
      if (a0.origem === 'conjurador') return 0;
      if (a0.alcance != null) return toInt(a0.alcance, DEFAULT_RANGE_BLOCKS);
    }
    if (weaponRange != null) return toInt(weaponRange, 1);
    return DEFAULT_RANGE_BLOCKS;
  }

  /**
   * Valida se o alvo (Token) ou ponto de origem (snapped) está dentro do alcance.
   * Para áreas pares (parity === 'even'), mede borda-a-borda até o bloco central 2×2 do cruzamento.
   */
  function checkRange(casterToken, targetOrOrigin, maxRange, opts) {
    opts = opts || {};
    if (opts.origem === 'conjurador') {
      return { inRange: true, distance: 0, maxRange: 0 };
    }
    var limit = (maxRange != null) ? toInt(maxRange, DEFAULT_RANGE_BLOCKS) : DEFAULT_RANGE_BLOCKS;
    var refBox;
    if (targetOrOrigin && targetOrOrigin.parity === 'even') {
      refBox = { x: targetOrOrigin.x - 1, y: targetOrOrigin.y - 1, footprint: 2 };
    } else if (targetOrOrigin && targetOrOrigin.footprint != null) {
      refBox = targetOrOrigin;
    } else {
      refBox = { x: toInt(targetOrOrigin && targetOrOrigin.x, 0), y: toInt(targetOrOrigin && targetOrOrigin.y, 0), footprint: 1 };
    }
    var dist = footprintDistance(casterToken, refBox);
    return {
      inRange: dist <= limit,
      distance: dist,
      maxRange: limit
    };
  }

  /* ── 6. INTERSEÇÃO DE TOKENS (BASTA 1 BLOCO TOCAR A ÁREA, DEDUPLICADO) ── */

  function findAffectedTokens(areaCells, tokens) {
    var cellSet = {};
    (areaCells || []).forEach(function (c) { cellSet[cellKey(c.x, c.y)] = true; });

    var result = [];
    var seenIds = {};
    (tokens || []).forEach(function (tok) {
      if (!tok || tok.id == null || seenIds[String(tok.id)]) return;
      var fp = getFootprintCells(tok);
      var touched = 0;
      for (var i = 0; i < fp.length; i++) {
        if (cellSet[cellKey(fp[i].x, fp[i].y)]) touched++;
      }
      if (touched > 0) {
        seenIds[String(tok.id)] = true;
        result.push({ token: tok, touchedCells: touched });
      }
    });
    return result;
  }

  /* ── 7. SUGESTÃO DE ALVOS POR EQUIPE E FOGO AMIGO (NUNCA TRAVA) ── */

  function hasDamageEffect(mec) {
    if (!mec) return false;
    if (mec.dano) return true;
    if (Array.isArray(mec.efeitos)) {
      for (var i = 0; i < mec.efeitos.length; i++) {
        if (mec.efeitos[i] && (mec.efeitos[i].tipo === 'dano' || mec.efeitos[i].dano)) return true;
      }
    }
    return false;
  }

  /**
   * Retorna lista de alvos com `selected` pré-marcado (sistema sugere, jogador decide).
   * - Dano em área: pré-marca TODOS os tokens atingidos (inclusive aliados e conjurador se estiver na área).
   * - Área sem dano (cura/buff/debuff/controle): pré-marca conforme equipe + papel do catálogo.
   */
  function suggestTargets(mec, casterToken, affectedEntries) {
    var alvo0 = (mec && Array.isArray(mec.alvos) && mec.alvos[0]) ? mec.alvos[0] : {};
    var isArea = Boolean(alvo0.area);
    var isDamage = hasDamageEffect(mec);
    var papel = alvo0.papel || 'qualquer';
    var casterEquipe = (casterToken && casterToken.equipe) || 'jogadores';
    var casterId = casterToken && casterToken.id != null ? String(casterToken.id) : null;

    var all = (affectedEntries || []).map(function (entry) {
      var tok = entry.token || entry;
      var tokEquipe = tok.equipe || 'inimigos';
      var isSelf = casterId !== null && String(tok.id) === casterId;
      var selected = true;
      var reason = 'area';

      if (isArea && isDamage && !alvo0.apenasInimigos) {
        // Decisão #5: dano em área atinge TODOS dentro da área (inclusive conjurador e aliados)
        selected = true;
        reason = isSelf ? 'fogo_amigo_conjurador' : (tokEquipe === casterEquipe ? 'fogo_amigo_aliado' : 'inimigo');
      } else if (papel === 'aliado' || papel === 'si_ou_aliado') {
        selected = (tokEquipe === casterEquipe) && (papel === 'si_ou_aliado' || !isSelf || alvo0.area != null);
        reason = selected ? 'mesma_equipe' : 'outra_equipe';
      } else if (papel === 'inimigo') {
        selected = (tokEquipe !== casterEquipe && tokEquipe !== 'neutro');
        reason = tokEquipe === 'neutro' ? 'neutro_opcional' : (selected ? 'equipe_oposta' : 'mesma_equipe');
      } else {
        selected = true;
        reason = 'qualquer';
      }

      return {
        token: tok,
        touchedCells: entry.touchedCells || 1,
        selected: selected,
        reason: reason
      };
    });

    return {
      all: all,
      suggested: all.filter(function (x) { return x.selected; }).map(function (x) { return x.token; }),
      optional: all.filter(function (x) { return !x.selected; }).map(function (x) { return x.token; })
    };
  }

  /* ── 8. COLISÃO E MOVIMENTO POR TURNO (PADRÃO 6 BLOCOS EM CHEBYSHEV) ── */

  function footprintsOverlap(a, b) {
    var sa = getFootprintSize(a);
    var sb = getFootprintSize(b);
    var ax1 = toInt(a.x, 0), ay1 = toInt(a.y, 0);
    var ax2 = ax1 + sa - 1,  ay2 = ay1 + sa - 1;
    var bx1 = toInt(b.x, 0), by1 = toInt(b.y, 0);
    var bx2 = bx1 + sb - 1,  by2 = by1 + sb - 1;
    return !(ax2 < bx1 || bx2 < ax1 || ay2 < by1 || by2 < ay1);
  }

  function hasTokenCollision(candidate, allTokens, ignoreId) {
    var skip = ignoreId != null ? String(ignoreId) : (candidate && candidate.id != null ? String(candidate.id) : null);
    var list = Array.isArray(allTokens)
      ? allTokens
      : (allTokens && typeof allTokens === 'object' ? Object.keys(allTokens).map(function (k) { return allTokens[k]; }) : []);
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (!t) continue;
      if (skip !== null && t.id != null && String(t.id) === skip) continue;
      if (footprintsOverlap(candidate, t)) return true;
    }
    return false;
  }

  function findFreeSpot(footprint, prefX, prefY, allTokens, bounds, ignoreId) {
    var s = Math.max(1, Math.min(4, toInt(footprint, 1)));
    var cols = bounds && bounds.cols > 0 ? toInt(bounds.cols, 20) : 20;
    var rows = bounds && bounds.rows > 0 ? toInt(bounds.rows, 15) : 15;
    var px = Math.max(0, Math.min(cols - s, toInt(prefX, 0)));
    var py = Math.max(0, Math.min(rows - s, toInt(prefY, 0)));
    var maxR = Math.max(cols, rows);
    for (var r = 0; r <= maxR; r++) {
      for (var dy = -r; dy <= r; dy++) {
        for (var dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          var cx = px + dx, cy = py + dy;
          if (cx < 0 || cy < 0 || cx + s > cols || cy + s > rows) continue;
          if (!hasTokenCollision({ x: cx, y: cy, footprint: s }, allTokens, ignoreId)) {
            return { x: cx, y: cy };
          }
        }
      }
    }
    return { x: px, y: py };
  }

  function computeMoveCost(token, destX, destY) {
    return Math.max(Math.abs(toInt(destX, 0) - toInt(token.x, 0)), Math.abs(toInt(destY, 0) - toInt(token.y, 0)));
  }

  function canMoveToken(token, destX, destY, moveLeft, bounds, otherTokens) {
    var s = getFootprintSize(token);
    var dx = toInt(destX, 0);
    var dy = toInt(destY, 0);
    var avail = Math.max(0, toInt(moveLeft != null ? moveLeft : DEFAULT_MOVE_BLOCKS, 0));

    if (bounds && bounds.cols > 0 && bounds.rows > 0) {
      if (dx < 0 || dy < 0 || dx + s > bounds.cols || dy + s > bounds.rows) {
        return { allowed: false, cost: 0, remaining: avail, reason: 'fora_do_mapa' };
      }
    }

    var cost = computeMoveCost(token, dx, dy);
    if (cost === 0) {
      return { allowed: false, cost: 0, remaining: avail, reason: 'mesma_posicao' };
    }
    if (otherTokens && hasTokenCollision({ id: token.id, x: dx, y: dy, footprint: s }, otherTokens, token.id)) {
      return { allowed: false, cost: cost, remaining: avail, reason: 'espaco_ocupado' };
    }
    if (avail <= 0) {
      return { allowed: false, cost: cost, remaining: 0, reason: 'sem_movimento' };
    }
    if (cost > avail) {
      return { allowed: false, cost: cost, remaining: avail, reason: 'movimento_insuficiente' };
    }
    return {
      allowed: true,
      cost: cost,
      remaining: avail - cost,
      reason: 'ok'
    };
  }

  /* ── 9. PARSER DE ALCANCE E ÁREA PARA SKILLS DE MONSTROS (BESTIÁRIO) ── */

  function parseMonsterSkillRange(skillName, skillDesc) {
    var name = String(skillName || '');
    var desc = String(skillDesc || '');
    var full = (name + ' ' + desc).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // 1. Cone explícito (ex: "Cone de 4 blocos")
    var mCone = full.match(/cone\s+(?:de\s+)?(\d+)\s*blocos?/);
    if (mCone) {
      var cSize = Math.max(1, parseInt(mCone[1], 10));
      return { mode: 'area', area: { forma: 'cone', tamanho: cSize }, origem: 'conjurador', range: cSize };
    }

    // 2. Linha explícita (ex: "linha reta de 6 blocos" / "linha de 10 blocos")
    var mLinha = full.match(/linha\s+(?:reta\s+)?(?:de\s+)?(\d+)\s*blocos?/);
    if (mLinha && !/move\s+ate\s+\d+\s*blocos?\s+em\s+linha/.test(full)) {
      var lSize = Math.max(1, parseInt(mLinha[1], 10));
      return { mode: 'area', area: { forma: 'linha', tamanho: lSize }, origem: 'conjurador', range: lSize };
    }

    // 3. Quadrado explícito (ex: "área de 3x3 blocos", "Área 3×3 (alcance 10 blocos)")
    var mQuad = full.match(/(?:area\s*(?:de\s*)?)?(\d+)\s*[x×]\s*(\d+)/);
    if (mQuad) {
      var qSize = Math.max(1, parseInt(mQuad[1], 10));
      var mQuadAlc = full.match(/alcance\s*(?:de\s*)?(\d+)\s*blocos?/);
      var qRange = mQuadAlc ? Math.max(1, parseInt(mQuadAlc[1], 10)) : DEFAULT_RANGE_BLOCKS;
      return { mode: 'area', area: { forma: 'quadrado', tamanho: qSize }, origem: 'ponto', range: qRange };
    }

    // 4. Raio / aura ao redor do monstro (ex: "raio de 6 blocos", "Inimigos em 3 blocos")
    var mRaio = full.match(/(?:raio\s+(?:de\s+)?|inimigos?\s+em\s+|alvos?\s+em\s+|todos?\s+em\s+|ao\s+redor\s+(?:de\s+)?(?:ate\s+)?)(\d+)\s*blocos?/);
    if (mRaio) {
      var rSize = Math.max(1, parseInt(mRaio[1], 10));
      return { mode: 'area', area: { forma: 'raio', tamanho: rSize }, origem: 'conjurador', range: rSize };
    }

    // 5. Alcance explícito de alvo único (evitando "empurra X blocos" / "move até X blocos")
    var mAlc = full.match(/alcance\s*(?:de\s*)?(\d+)\s*blocos?/);
    if (mAlc) {
      return { mode: 'single', range: Math.max(1, parseInt(mAlc[1], 10)) };
    }
    var mAte = full.match(/(?:alvo|inimigo|criatura)\s+a\s+ate\s+(\d+)\s*blocos?/);
    if (mAte) {
      return { mode: 'single', range: Math.max(1, parseInt(mAte[1], 10)) };
    }

    // 6. Metros (ex: "Arco de 4m")
    var mMeters = full.match(/(\d+)\s*m\b/);
    if (mMeters) {
      var blk = Math.max(1, Math.round(parseInt(mMeters[1], 10) / 1.5));
      if (/arco|todos/.test(full)) {
        return { mode: 'area', area: { forma: 'raio', tamanho: blk }, origem: 'conjurador', range: blk };
      }
      return { mode: 'single', range: blk };
    }

    // 7. Palavras-chave de ataque à distância / olhar sem número -> padrão 12 blocos
    if (/\b(flecha|disparo|arco|besta|projetil|arremess|cusp|jato|olhar|relampago|esfera|bola\s+de|raio\s+de)\b/.test(full)) {
      return { mode: 'single', range: DEFAULT_RANGE_BLOCKS };
    }

    // 8. Padrão corpo a corpo: 1 bloco (adjacente borda-a-borda)
    return { mode: 'single', range: 1 };
  }

  /* ── 9. MOTOR DE SOMBRAS 2D (RAYCASTING / POLÍGONO DE VISIBILIDADE) ── */

  function distPointToSegment(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var len2 = dx * dx + dy * dy;
    if (len2 <= 1e-9) return Math.hypot(px - x1, py - y1);
    var t = ((px - x1) * dx + (py - y1) * dy) / len2;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function raySegmentIntersection(ox, oy, rdx, rdy, x1, y1, x2, y2) {
    var sdx = x2 - x1;
    var sdy = y2 - y1;
    var denom = rdx * sdy - rdy * sdx;
    if (Math.abs(denom) < 1e-9) return null;
    var qpx = x1 - ox;
    var qpy = y1 - oy;
    var t = (qpx * sdy - qpy * sdx) / denom;
    var u = (qpx * rdy - qpy * rdx) / denom;
    if (t >= 0 && u >= -1e-6 && u <= 1 + 1e-6) {
      return { x: ox + t * rdx, y: oy + t * rdy, dist: t };
    }
    return null;
  }

  function segmentsIntersectProper(ax, ay, bx, by, cx, cy, dx, dy) {
    var rdx = bx - ax, rdy = by - ay;
    var sdx = dx - cx, sdy = dy - cy;
    var denom = rdx * sdy - rdy * sdx;
    if (Math.abs(denom) < 1e-9) return false;
    var qpx = cx - ax, qpy = cy - ay;
    var t = (qpx * sdy - qpy * sdx) / denom;
    var u = (qpx * rdy - qpy * rdx) / denom;
    return t > 1e-4 && t < 1 - 1e-4 && u >= -1e-5 && u <= 1 + 1e-5;
  }

  /**
   * Filtra apenas paredes ativas e portas fechadas.
   * walls: Array<{ x1, y1, x2, y2, type?: 'wall'|'door', open?: boolean }>
   */
  function getBlockingSegments(walls) {
    var out = [];
    if (!Array.isArray(walls)) return out;
    for (var i = 0; i < walls.length; i++) {
      var w = walls[i];
      if (!w) continue;
      if (w.type === 'door' && w.open) continue;
      if (Math.hypot((w.x2 || 0) - (w.x1 || 0), (w.y2 || 0) - (w.y1 || 0)) < 1e-4) continue;
      out.push({ x1: +w.x1, y1: +w.y1, x2: +w.x2, y2: +w.y2 });
    }
    return out;
  }

  /**
   * Calcula o polígono de visibilidade 2D a partir de origin { x, y } dentro de
   * boundsRect { x, y, w, h } considerando os segmentos bloqueadores.
   */
  function computeVisibilityPolygon(origin, walls, boundsRect) {
    if (!origin || !boundsRect) return [];
    var bx1 = boundsRect.x, by1 = boundsRect.y;
    var bx2 = bx1 + boundsRect.w, by2 = by1 + boundsRect.h;

    var segs = getBlockingSegments(walls);
    // Adiciona as 4 bordas do retângulo de visão para fechar todos os raios
    segs.push({ x1: bx1, y1: by1, x2: bx2, y2: by1 });
    segs.push({ x1: bx2, y1: by1, x2: bx2, y2: by2 });
    segs.push({ x1: bx2, y1: by2, x2: bx1, y2: by2 });
    segs.push({ x1: bx1, y1: by2, x2: bx1, y2: by1 });

    // Coleta vértices únicos
    var pts = [];
    var seen = Object.create(null);
    function addPt(px, py) {
      var k = Math.round(px * 10) + ',' + Math.round(py * 10);
      if (!seen[k]) {
        seen[k] = true;
        pts.push({ x: px, y: py });
      }
    }
    for (var i = 0; i < segs.length; i++) {
      addPt(segs[i].x1, segs[i].y1);
      addPt(segs[i].x2, segs[i].y2);
    }

    var ox = origin.x, oy = origin.y;
    var angles = [];
    var EPS = 0.00018;
    for (var p = 0; p < pts.length; p++) {
      var baseAngle = Math.atan2(pts[p].y - oy, pts[p].x - ox);
      angles.push(baseAngle - EPS, baseAngle, baseAngle + EPS);
    }

    var hits = [];
    for (var a = 0; a < angles.length; a++) {
      var ang = angles[a];
      var rdx = Math.cos(ang), rdy = Math.sin(ang);
      var closest = null;
      for (var s = 0; s < segs.length; s++) {
        var seg = segs[s];
        var inter = raySegmentIntersection(ox, oy, rdx, rdy, seg.x1, seg.y1, seg.x2, seg.y2);
        if (inter && (!closest || inter.dist < closest.dist)) {
          closest = inter;
        }
      }
      if (closest) {
        hits.push({ x: closest.x, y: closest.y, angle: ang });
      }
    }

    hits.sort(function (u, v) { return u.angle - v.angle; });
    return hits;
  }

  /**
   * Verifica linha de visão direta entre dois pontos (coordenadas de mundo/imagem).
   * maxDistPx <= 0 ou null significa alcance infinito.
   */
  function hasLineOfSight(origin, targetPt, walls, maxDistPx) {
    if (!origin || !targetPt) return true;
    var dist = Math.hypot(targetPt.x - origin.x, targetPt.y - origin.y);
    if (maxDistPx && maxDistPx > 0 && dist > maxDistPx) return false;
    var segs = getBlockingSegments(walls);
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (segmentsIntersectProper(origin.x, origin.y, targetPt.x, targetPt.y, s.x1, s.y1, s.x2, s.y2)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Verifica se qualquer ponto (centro ou 4 cantos internos) do token alvo está visível
   * a partir do ponto de origem do observador.
   */
  function isTokenVisible(viewerOrigin, targetToken, walls, maxDistPx, cellPx, offsetX, offsetY) {
    if (!viewerOrigin || !targetToken) return true;
    var c = cellPx || 48;
    var ox = offsetX || 0;
    var oy = offsetY || 0;
    var sz = getFootprintSize(targetToken);
    var x0 = ox + toInt(targetToken.x, 0) * c;
    var y0 = oy + toInt(targetToken.y, 0) * c;
    var w = sz * c;
    var inset = Math.max(4, c * 0.18);
    var samplePts = [
      { x: x0 + w / 2, y: y0 + w / 2 },
      { x: x0 + inset, y: y0 + inset },
      { x: x0 + w - inset, y: y0 + inset },
      { x: x0 + inset, y: y0 + w - inset },
      { x: x0 + w - inset, y: y0 + w - inset }
    ];
    for (var i = 0; i < samplePts.length; i++) {
      if (hasLineOfSight(viewerOrigin, samplePts[i], walls, maxDistPx)) return true;
    }
    return false;
  }

  /**
   * Verifica se o trajeto em linha reta entre fromPt e toPt cruza alguma parede
   * ou porta fechada (portas abertas permitem passagem livre).
   */
  function isMovementBlockedByWalls(fromPt, toPt, walls) {
    if (!fromPt || !toPt || !Array.isArray(walls) || !walls.length) return false;
    if (Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y) < 0.5) return false;
    var segs = getBlockingSegments(walls);
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (segmentsIntersectProper(fromPt.x, fromPt.y, toPt.x, toPt.y, s.x1, s.y1, s.x2, s.y2)) {
        return true;
      }
    }
    return false;
  }

  return {
    DEFAULT_RANGE_BLOCKS: DEFAULT_RANGE_BLOCKS,
    DEFAULT_MOVE_BLOCKS: DEFAULT_MOVE_BLOCKS,
    DIRS_8: DIRS_8,
    chebyshevDistance: chebyshevDistance,
    getFootprintSize: getFootprintSize,
    getFootprintCells: getFootprintCells,
    footprintDistance: footprintDistance,
    footprintsOverlap: footprintsOverlap,
    hasTokenCollision: hasTokenCollision,
    findFreeSpot: findFreeSpot,
    snapOrigin: snapOrigin,
    getDirection8: getDirection8,
    getBorderOriginCell: getBorderOriginCell,
    getSquareCells: getSquareCells,
    getRadiusCells: getRadiusCells,
    getLineCells: getLineCells,
    getConeCells: getConeCells,
    getAreaCells: getAreaCells,
    resolveMaxRange: resolveMaxRange,
    checkRange: checkRange,
    findAffectedTokens: findAffectedTokens,
    hasDamageEffect: hasDamageEffect,
    suggestTargets: suggestTargets,
    computeMoveCost: computeMoveCost,
    canMoveToken: canMoveToken,
    parseMonsterSkillRange: parseMonsterSkillRange,
    distPointToSegment: distPointToSegment,
    getBlockingSegments: getBlockingSegments,
    computeVisibilityPolygon: computeVisibilityPolygon,
    hasLineOfSight: hasLineOfSight,
    isTokenVisible: isTokenVisible,
    isMovementBlockedByWalls: isMovementBlockedByWalls
  };
});
