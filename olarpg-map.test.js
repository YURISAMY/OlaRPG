'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const M = require('./olarpg-map.js');

// Load real catalog for integration tests
const catSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-catalog.js'), 'utf8'), catSandbox);
const CAT = catSandbox.window.OLARPG_MEC_CATALOG;

let total = 0, passed = 0;
const failures = [];

function t(name, fn) {
  total++;
  try {
    fn();
    passed++;
    console.log('  ✔ ' + name);
  } catch (e) {
    failures.push({ name, err: e.message || String(e) });
    console.error('  ✖ ' + name + ' -> ' + (e.message || e));
  }
}

console.log('================================================================');
console.log('     SUÍTE DE TESTES DE GEOMETRIA E MAPA TÁTICO (FASE 0)        ');
console.log('================================================================');

// 1. Chebyshev & Multi-block borda-a-borda
t('1.1 Chebyshev básico (cardinal e diagonal valem 1 por bloco)', () => {
  assert.strictEqual(M.chebyshevDistance({ x: 0, y: 0 }, { x: 3, y: 0 }), 3);
  assert.strictEqual(M.chebyshevDistance({ x: 0, y: 0 }, { x: 3, y: 3 }), 3);
  assert.strictEqual(M.chebyshevDistance({ x: 2, y: 5 }, { x: 6, y: 3 }), 4);
});

t('1.2 Multi-bloco borda-a-borda (Jogador 1×1 adjacente a Dragão 4×4 = distância 1)', () => {
  const player = { id: 'p1', x: 4, y: 4, footprint: 1 };
  const dragon = { id: 'd1', x: 5, y: 5, footprint: 4 }; // cobre [5..8, 5..8]
  assert.strictEqual(M.footprintDistance(player, dragon), 1);
  // 2 blocos de distância pela direita do dragão (x=10, y=7 -> dx = 10 - 8 = 2)
  assert.strictEqual(M.footprintDistance({ x: 10, y: 7, footprint: 1 }, dragon), 2);
  // Dois tokens grandes 2×2 separados por 1 coluna vazia -> distância 2
  assert.strictEqual(M.footprintDistance({ x: 0, y: 0, footprint: 2 }, { x: 3, y: 0, footprint: 2 }), 2);
  // Sobreposição -> distância 0
  assert.strictEqual(M.footprintDistance({ x: 6, y: 6, footprint: 1 }, dragon), 0);
});

// 2. Snap por paridade (ímpar = centro do bloco; par = cruzamento)
t('2.1 Snap por paridade: 5×5 (ímpar) centra no bloco; 2×2 e 4×4 (par) centram no cruzamento', () => {
  const s5 = M.snapOrigin(7.8, 4.2, { forma: 'quadrado', tamanho: 5 });
  assert.deepStrictEqual(s5, { x: 7, y: 4, parity: 'odd' });

  const s2 = M.snapOrigin(7.8, 4.2, { forma: 'quadrado', tamanho: 2 });
  assert.deepStrictEqual(s2, { x: 8, y: 4, parity: 'even' });

  const s4 = M.snapOrigin(7.4, 4.6, { forma: 'quadrado', tamanho: 4 });
  assert.deepStrictEqual(s4, { x: 7, y: 5, parity: 'even' });
});

t('2.2 Quadrados ímpar (5×5 = 25 células) e par (2×2 = 4, 4×4 = 16 células) corretos', () => {
  const bounds = { cols: 20, rows: 20 };
  const c5 = M.getSquareCells({ x: 10, y: 10, parity: 'odd' }, 5, bounds);
  assert.strictEqual(c5.length, 25);
  assert.ok(c5.some(c => c.x === 8 && c.y === 8));
  assert.ok(c5.some(c => c.x === 12 && c.y === 12));

  const c2 = M.getSquareCells({ x: 10, y: 10, parity: 'even' }, 2, bounds);
  assert.strictEqual(c2.length, 4);
  assert.deepStrictEqual(c2, [{ x: 9, y: 9 }, { x: 10, y: 9 }, { x: 9, y: 10 }, { x: 10, y: 10 }]);

  const c4 = M.getSquareCells({ x: 10, y: 10, parity: 'even' }, 4, bounds);
  assert.strictEqual(c4.length, 16);
  assert.ok(c4.some(c => c.x === 8 && c.y === 8));
  assert.ok(c4.some(c => c.x === 11 && c.y === 11));
});

// 3. Caso clássico: Bola de Fogo 5×5 pegando apenas a quina de um Dragão 4×4
t('3.1 Bola de Fogo 5×5 pegando apenas 1 quina do Dragão 4×4 atinge o Dragão (deduplicado)', () => {
  const bounds = { cols: 25, rows: 25 };
  const caster = { id: 'mago', name: 'Mago', x: 2, y: 10, footprint: 1, equipe: 'jogadores' };
  const dragon = { id: 'dragao', name: 'Dragão', x: 12, y: 12, footprint: 4, equipe: 'inimigos' }; // [12..15, 12..15]
  const ally = { id: 'aliado', name: 'Guerreiro', x: 9, y: 10, footprint: 1, equipe: 'jogadores' };

  // Centrada em (10, 10) -> cobre [8..12, 8..12], tocando exatamente a quina (12, 12) do Dragão e o aliado (9, 10)
  const origin = M.snapOrigin(10.3, 10.7, CAT['bola-de-fogo'].alvos[0].area);
  const rangeCheck = M.checkRange(caster, origin, M.resolveMaxRange(CAT['bola-de-fogo']));
  assert.strictEqual(rangeCheck.inRange, true);
  assert.strictEqual(rangeCheck.distance, 8);

  const cells = M.getAreaCells({
    area: CAT['bola-de-fogo'].alvos[0].area,
    origem: 'ponto',
    pointOrigin: origin,
    bounds
  });
  const affected = M.findAffectedTokens(cells, [caster, dragon, ally]);
  assert.strictEqual(affected.length, 2, 'Deve atingir Dragão (1 quina) e Aliado');
  const dHit = affected.find(a => a.token.id === 'dragao');
  assert.strictEqual(dHit.touchedCells, 1, 'Dragão tocado exatamente em 1 célula (quina)');

  // Fogo amigo: dano em área pré-marca TODOS (inclusive aliado!)
  const sug = M.suggestTargets(CAT['bola-de-fogo'], caster, affected);
  assert.strictEqual(sug.suggested.length, 2, 'Fogo amigo: dano em área pré-marca aliado e inimigo');
  assert.strictEqual(sug.optional.length, 0);
});

t('3.2 Fogo amigo inclui o próprio conjurador se ele lançar Bola de Fogo em cima de si', () => {
  const caster = { id: 'mago', x: 10, y: 10, footprint: 1, equipe: 'jogadores' };
  const cells = M.getAreaCells({ area: { forma: 'quadrado', tamanho: 5 }, origem: 'ponto', pointOrigin: { x: 10, y: 10, parity: 'odd' } });
  const affected = M.findAffectedTokens(cells, [caster]);
  const sug = M.suggestTargets(CAT['bola-de-fogo'], caster, affected);
  assert.strictEqual(sug.suggested.length, 1);
  assert.strictEqual(sug.suggested[0].id, 'mago');
});

// 4. 8 Direções + Origem na borda de conjurador multi-bloco (Linha e Cone)
t('4.1 Direção em 8 vetores mapeia todas as 8 direções e rejeita cursor no centro exato', () => {
  const tok = { id: 'p', x: 5, y: 5, footprint: 1 }; // centro (5.5, 5.5)
  assert.strictEqual(M.getDirection8(tok, 5.5, 5.5).valid, false);
  assert.strictEqual(M.getDirection8(tok, 10, 5.5).name, 'E');
  assert.strictEqual(M.getDirection8(tok, 10, 10).name, 'SE');
  assert.strictEqual(M.getDirection8(tok, 5.5, 10).name, 'S');
  assert.strictEqual(M.getDirection8(tok, 1, 10).name, 'SW');
  assert.strictEqual(M.getDirection8(tok, 1, 5.5).name, 'W');
  assert.strictEqual(M.getDirection8(tok, 1, 1).name, 'NW');
  assert.strictEqual(M.getDirection8(tok, 5.5, 1).name, 'N');
  assert.strictEqual(M.getDirection8(tok, 10, 1).name, 'NE');
});

t('4.2 Conjurador 3×3 dispara linha e cone a partir do bloco da borda mais próximo do mouse (sem se atingir)', () => {
  const boss = { id: 'boss', x: 5, y: 5, footprint: 3, equipe: 'inimigos' }; // cobre [5..7, 5..7]
  // Cursor à direita na linha superior do boss (x=12, y=5.2) -> borda leste superior (7, 5)
  const dir = M.getDirection8(boss, 12, 5.2);
  assert.strictEqual(dir.name, 'E');
  const border = M.getBorderOriginCell(boss, dir, 12, 5.2);
  assert.deepStrictEqual(border, { x: 7, y: 5 });

  const line = M.getAreaCells({
    area: { forma: 'linha', tamanho: 6 },
    origem: 'conjurador',
    casterToken: boss,
    dir,
    mouseGridX: 12,
    mouseGridY: 5.2,
    bounds: { cols: 25, rows: 25 }
  });
  assert.strictEqual(line.length, 6);
  assert.deepStrictEqual(line[0], { x: 8, y: 5 });
  assert.deepStrictEqual(line[5], { x: 13, y: 5 });
  // Nunca atinge o próprio conjurador
  assert.strictEqual(M.findAffectedTokens(line, [boss]).length, 0);
});

t('4.3 Cone cardinal (1->3->5) e cone diagonal simétrico de tamanho 3 têm 9 células cada', () => {
  const caster = { id: 'p', x: 10, y: 10, footprint: 1 };
  const coneE = M.getConeCells({ x: 10, y: 10 }, { dx: 1, dy: 0 }, 3, { cols: 25, rows: 25 }, caster);
  assert.strictEqual(coneE.length, 9, 'Cone cardinal L=3 deve cobrir 1+3+5 = 9 células');
  assert.ok(coneE.some(c => c.x === 11 && c.y === 10)); // d=1 (1 célula)
  assert.ok(coneE.some(c => c.x === 13 && c.y === 8) && coneE.some(c => c.x === 13 && c.y === 12)); // d=3 (5 células)

  const coneSE = M.getConeCells({ x: 10, y: 10 }, { dx: 1, dy: 1 }, 3, { cols: 25, rows: 25 }, caster);
  assert.strictEqual(coneSE.length, 9, 'Cone diagonal L=3 deve cobrir 9 células');
  assert.strictEqual(M.findAffectedTokens(coneSE, [caster]).length, 0);
});

// 5. Alcance (bloqueio fora de alcance + dreno de mana alcance 1)
t('5.1 Alcance bloqueia lançamento além de 12 blocos e permite em exatamente 12', () => {
  const caster = { id: 'p', x: 2, y: 2, footprint: 1 };
  const ok = M.checkRange(caster, { x: 14, y: 2, parity: 'odd' }, 12);
  assert.strictEqual(ok.inRange, true);
  assert.strictEqual(ok.distance, 12);

  const far = M.checkRange(caster, { x: 15, y: 2, parity: 'odd' }, 12);
  assert.strictEqual(far.inRange, false);
  assert.strictEqual(far.distance, 13);
});

t('5.2 Dreno de Mana (alcance 1 no catálogo) exige alvo adjacente borda-a-borda', () => {
  const caster = { id: 'p', x: 5, y: 5, footprint: 1 };
  const maxR = M.resolveMaxRange(CAT['dreno-de-mana']);
  assert.strictEqual(maxR, 1);
  assert.strictEqual(M.checkRange(caster, { x: 6, y: 6, footprint: 1 }, maxR).inRange, true);
  assert.strictEqual(M.checkRange(caster, { x: 7, y: 5, footprint: 1 }, maxR).inRange, false);
});

// 6. Equipe (sugestão sem trava em cura/buff/debuff sem dano)
t('6.1 Círculo de Cura (sem dano, papel aliado) pré-marca aliados e deixa inimigos/neutros opcionais', () => {
  const cleric = { id: 'c', x: 5, y: 5, footprint: 1, equipe: 'jogadores' };
  const ally = { id: 'a', x: 6, y: 5, footprint: 1, equipe: 'jogadores' };
  const enemy = { id: 'e', x: 6, y: 6, footprint: 1, equipe: 'inimigos' };
  const neutral = { id: 'n', x: 5, y: 6, footprint: 1, equipe: 'neutro' };

  const cells = M.getAreaCells({
    area: CAT['circulo-de-cura'].alvos[0].area,
    origem: 'ponto',
    pointOrigin: { x: 5, y: 5, parity: 'odd' }
  });
  const affected = M.findAffectedTokens(cells, [cleric, ally, enemy, neutral]);
  const sug = M.suggestTargets(CAT['circulo-de-cura'], cleric, affected);
  assert.deepStrictEqual(sug.suggested.map(x => x.id).sort(), ['a', 'c']);
  assert.deepStrictEqual(sug.optional.map(x => x.id).sort(), ['e', 'n']);
});

// 7. Movimento por turno (6 blocos padrão em Chebyshev)
t('7.1 Movimento de 6 blocos/turno gasta corretamente e bloqueia ao zerar', () => {
  const tok = { id: 'p', x: 2, y: 2, footprint: 1 };
  const bounds = { cols: 20, rows: 20 };

  // Move 4 blocos na diagonal -> custa 4, sobra 2
  const m1 = M.canMoveToken(tok, 6, 6, M.DEFAULT_MOVE_BLOCKS, bounds);
  assert.strictEqual(m1.allowed, true);
  assert.strictEqual(m1.cost, 4);
  assert.strictEqual(m1.remaining, 2);

  // Tenta mover mais 3 blocos com apenas 2 restantes -> bloqueado
  tok.x = 6; tok.y = 6;
  const m2 = M.canMoveToken(tok, 9, 6, m1.remaining, bounds);
  assert.strictEqual(m2.allowed, false);
  assert.strictEqual(m2.reason, 'movimento_insuficiente');

  // Move 2 blocos -> zera
  const m3 = M.canMoveToken(tok, 8, 6, m1.remaining, bounds);
  assert.strictEqual(m3.allowed, true);
  assert.strictEqual(m3.remaining, 0);

  // Zerado -> bloqueia qualquer passo adicional
  tok.x = 8; tok.y = 6;
  const m4 = M.canMoveToken(tok, 9, 6, 0, bounds);
  assert.strictEqual(m4.allowed, false);
  assert.strictEqual(m4.reason, 'sem_movimento');

  // Multi-bloco 2×2 não pode sair da borda do mapa
  const big = { id: 'g', x: 18, y: 18, footprint: 2 };
  const mOut = M.canMoveToken(big, 19, 18, 6, bounds);
  assert.strictEqual(mOut.allowed, false);
  assert.strictEqual(mOut.reason, 'fora_do_mapa');
});

t('7.2 Colisão: dois tokens não podem ocupar o mesmo espaço (1×1 e multi-bloco) e findFreeSpot evita sobreposição', () => {
  const bounds = { cols: 20, rows: 20 };
  const player = { id: 'p1', x: 10, y: 10, footprint: 1 };
  const dragon = { id: 'd1', x: 12, y: 10, footprint: 4 }; // [12..15, 10..13]
  const mino = { id: 'm1', x: 8, y: 8, footprint: 2 };     // [8..9, 8..9]
  const all = [player, dragon, mino];

  // Jogador tenta entrar na célula (12, 10) do Dragão -> bloqueado
  const hitDragon = M.canMoveToken(player, 12, 10, 6, bounds, all);
  assert.strictEqual(hitDragon.allowed, false);
  assert.strictEqual(hitDragon.reason, 'espaco_ocupado');

  // Minotauro 2×2 tenta mover para (9, 9), pegando a quina (10, 10) do Jogador -> bloqueado
  const hitPlayer = M.canMoveToken(mino, 9, 9, 6, bounds, all);
  assert.strictEqual(hitPlayer.allowed, false);
  assert.strictEqual(hitPlayer.reason, 'espaco_ocupado');

  // Jogador move para espaço adjacente livre (11, 10) -> permitido
  const okMove = M.canMoveToken(player, 11, 10, 6, bounds, all);
  assert.strictEqual(okMove.allowed, true);

  // findFreeSpot encontra célula livre sem sobrepor o Dragão
  const spot = M.findFreeSpot(2, 12, 10, all, bounds);
  assert.strictEqual(M.hasTokenCollision({ x: spot.x, y: spot.y, footprint: 2 }, all), false);
});

t('8.1 parseMonsterSkillRange detecta Cone de 4 (1+3+5+7 = 16 células), Alcance 2, Raio 3, Flecha (12) e Mordida (1)', () => {
  const sopro = M.parseMonsterSkillRange('Sopro de Fogo - Padrão', 'Cone de 4 blocos: 3d6 fogo. DES 14 reduz à metade.');
  assert.strictEqual(sopro.mode, 'area');
  assert.deepStrictEqual(sopro.area, { forma: 'cone', tamanho: 4 });
  const cone4 = M.getConeCells({ x: 10, y: 10 }, { dx: 1, dy: 0 }, 4, { cols: 25, rows: 25 });
  assert.strictEqual(cone4.length, 16, 'Cone de 4 cardinal deve cobrir 1+3+5+7 = 16 células');

  const lanca = M.parseMonsterSkillRange('Lança e Escudo', '1d6+2 perfurante. Alcance 2 blocos.');
  assert.strictEqual(lanca.mode, 'single');
  assert.strictEqual(lanca.range, 2);

  const rugido = M.parseMonsterSkillRange('Rugido', 'Inimigos em 3 blocos rolam SAB 13.');
  assert.strictEqual(rugido.mode, 'area');
  assert.deepStrictEqual(rugido.area, { forma: 'raio', tamanho: 3 });

  const flecha = M.parseMonsterSkillRange('Flecha Sibilante', '1d10+4 e aplica Silenciado.');
  assert.strictEqual(flecha.range, 12);

  const mordida = M.parseMonsterSkillRange('Mordida do Leão', '2d6+5 perfurante.');
  assert.strictEqual(mordida.mode, 'single');
  assert.strictEqual(mordida.range, 1);

  const coro = M.parseMonsterSkillRange('Coro Silenciado (Única) - Padrão', 'Área 3×3 (alcance 10 blocos): todos rolam SAB 15.');
  assert.strictEqual(coro.mode, 'area');
  assert.deepStrictEqual(coro.area, { forma: 'quadrado', tamanho: 3 });
  assert.strictEqual(coro.origem, 'ponto');
  assert.strictEqual(coro.range, 10);
});

// 9. Sombras 2D, Paredes, Portas e Modo Escuro (6 blocos)
t('9.1 Sombras 2D: parede bloqueia visão, porta fechada bloqueia e porta aberta libera', () => {
  const origin = { x: 100, y: 100 };
  const behind = { x: 300, y: 100 };
  const wall = { x1: 200, y1: 0, x2: 200, y2: 200, type: 'wall' };
  const closedDoor = { x1: 200, y1: 0, x2: 200, y2: 200, type: 'door', open: false };
  const openDoor = { x1: 200, y1: 0, x2: 200, y2: 200, type: 'door', open: true };

  assert.strictEqual(M.hasLineOfSight(origin, behind, [wall], 0), false);
  assert.strictEqual(M.hasLineOfSight(origin, behind, [closedDoor], 0), false);
  assert.strictEqual(M.hasLineOfSight(origin, behind, [openDoor], 0), true);

  const poly = M.computeVisibilityPolygon(origin, [wall], { x: 0, y: 0, w: 400, h: 400 });
  assert.ok(poly.length >= 6, 'Polígono de visibilidade deve ter vértices válidos');
});

t('9.2 Modo Escuro (6 blocos) oculta inimigos distantes, mas alcance infinito / Visão no Escuro enxerga', () => {
  const cellPx = 48;
  const origin = { x: 2 * cellPx + 24, y: 2 * cellPx + 24 };
  const nearEnemy = { id: 'e1', x: 6, y: 2, footprint: 1 };  // 4 blocos -> visível no escuro
  const farEnemy = { id: 'e2', x: 12, y: 2, footprint: 1 };  // 10 blocos -> oculto no escuro (6b)

  assert.strictEqual(M.isTokenVisible(origin, nearEnemy, [], 6 * cellPx, cellPx, 0, 0), true);
  assert.strictEqual(M.isTokenVisible(origin, farEnemy, [], 6 * cellPx, cellPx, 0, 0), false);
  assert.strictEqual(M.isTokenVisible(origin, farEnemy, [], 0, cellPx, 0, 0), true);
});

t('9.3 Colisão com paredes: parede e porta fechada bloqueiam movimento, porta aberta libera passagem', () => {
  const from = { x: 100, y: 100 };
  const to = { x: 250, y: 100 };
  const wall = { x1: 180, y1: 0, x2: 180, y2: 200, type: 'wall' };
  const closedDoor = { x1: 180, y1: 0, x2: 180, y2: 200, type: 'door', open: false };
  const openDoor = { x1: 180, y1: 0, x2: 180, y2: 200, type: 'door', open: true };

  assert.strictEqual(M.isMovementBlockedByWalls(from, to, [wall]), true);
  assert.strictEqual(M.isMovementBlockedByWalls(from, to, [closedDoor]), true);
  assert.strictEqual(M.isMovementBlockedByWalls(from, to, [openDoor]), false);
});

console.log('================================================================');
console.log(`RESULTADO FASE 0: ${passed} de ${total} testes aprovados.`);
if (failures.length) {
  process.exit(1);
}
console.log('STATUS: GEOMETRIA DO MAPA TÁTICO 100% VALIDADA! 🗺️⚔️');
console.log('================================================================');
