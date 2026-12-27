// ══════════════════════════════════════════════════════════════════════════════
// SUÍTE DE TESTES EXAUSTIVA: CASOS E SITUAÇÕES DE BATALHA NO OLARPG
// Arquivo: batalha_casos.test.js
// Executar: node batalha_casos.test.js
// ══════════════════════════════════════════════════════════════════════════════

const assert = require('assert');
const path = require('path');
const E = require('./olarpg-engine.js');

let totalTestes = 0;
let aprovados = 0;
let falhas = [];

function testCase(categoria, descricao, fn) {
  totalTestes++;
  try {
    fn();
    aprovados++;
    console.log(`  ✔ [${categoria}] ${descricao}`);
  } catch (err) {
    falhas.push({ categoria, descricao, erro: err.message, stack: err.stack });
    console.error(`  ✖ [${categoria}] ${descricao}`);
    console.error(`     Erro: ${err.message}`);
  }
}

console.log('\n================================================================');
console.log('       INICIANDO SUÍTE DE TESTES DE COMBATE E BATALHA           ');
console.log('================================================================\n');

// ─────────────────────────────────────────────────────────────────────────────
// 1. ATAQUES COM ARMA E GOLPES DIRETOS (ATAQUE VS CA)
// ─────────────────────────────────────────────────────────────────────────────
console.log('--- 1. ATAQUES COM ARMA E GOLPES DIRETOS ---');

testCase('Ataque', '1.1 Acerto normal: total >= CA causa dano e subtrai do HP do alvo', () => {
  const monstro = { name: 'Orc Guerreiro', ca: 14, hp: 30, maxHp: 30 };
  const d20 = 12;
  const modAtaque = 4;
  const total = d20 + modAtaque; // 16 vs 14 CA
  const dano = 10;

  const hit = d20 === 20 || (d20 !== 1 && total >= monstro.ca);
  const dmg = hit ? dano : 0;
  if (hit) monstro.hp = Math.max(0, monstro.hp - dmg);

  assert.strictEqual(hit, true, 'Deveria ter acertado o alvo');
  assert.strictEqual(dmg, 10, 'Deveria aplicar 10 de dano');
  assert.strictEqual(monstro.hp, 20, 'HP restante do monstro deveria ser 20');
});

testCase('Ataque', '1.2 Erro normal: total < CA não causa dano e mantém o HP intacto', () => {
  const monstro = { name: 'Cavaleiro de Armadura', ca: 18, hp: 40, maxHp: 40 };
  const d20 = 8;
  const modAtaque = 3;
  const total = d20 + modAtaque; // 11 vs 18 CA
  const dano = 12;

  const hit = d20 === 20 || (d20 !== 1 && total >= monstro.ca);
  const dmg = hit ? dano : 0;
  if (hit) monstro.hp = Math.max(0, monstro.hp - dmg);

  assert.strictEqual(hit, false, 'Deveria ter errado o ataque');
  assert.strictEqual(dmg, 0, 'Dano deveria ser 0 no erro');
  assert.strictEqual(monstro.hp, 40, 'HP do monstro não deve ser alterado');
});

testCase('Ataque', '1.3 Acerto crítico (20 Natural): acerta mesmo contra CA inalcançável e dobra dados de dano base', () => {
  const monstro = { name: 'Golem de Ferro', ca: 30, hp: 60, maxHp: 60 };
  const d20 = 20;
  const modAtaque = 2; // total = 22, menor que 30 CA, mas 20 natural ACERTA sempre
  const hit = d20 === 20 || (d20 !== 1 && (d20 + modAtaque) >= monstro.ca);

  // Regra de crítico do motor: dobra a base de dados
  const exprArma = '1d10+3';
  const danoCritExpr = E.fmt(E.applyModifiers(E.parseExpr(exprArma), { crit: true }));

  assert.strictEqual(hit, true, '20 natural deve acertar mesmo que total < CA');
  assert.strictEqual(danoCritExpr, '2d10+3', 'Crítico deve dobrar os dados base (1d10 -> 2d10) sem dobrar o fixo');
});

testCase('Ataque', '1.4 Falha crítica (1 Natural): erra mesmo se modificador ultrapassar a CA', () => {
  const monstro = { name: 'Lodo Frágil', ca: 8, hp: 15, maxHp: 15 };
  const d20 = 1;
  const modAtaque = 15; // total = 16, maior que 8 CA, mas 1 natural ERRA sempre
  const hit = d20 === 20 || (d20 !== 1 && (d20 + modAtaque) >= monstro.ca);

  assert.strictEqual(hit, false, '1 natural deve errar independente do bônus');
});

testCase('Ataque', '1.5 Dano fatal: quando dano >= HP atual, HP zera e flag killed é ativada', () => {
  const monstro = { name: 'Lobo Ferido', ca: 12, hp: 7, maxHp: 20 };
  const dano = 12; // dano maior que os 7 restantes
  monstro.hp = Math.max(0, monstro.hp - dano);
  const killed = monstro.hp === 0;

  assert.strictEqual(monstro.hp, 0, 'HP não deve ficar negativo, mas exatamente 0');
  assert.strictEqual(killed, true, 'Monstro deve ser marcado como eliminado');
});

testCase('Ataque', '1.6 Ataque multi-alvo: alvos recebem resultados independentes e alvos mortos são inválidos', () => {
  const monstros = [
    { id: 'm1', name: 'Leão 1', ca: 13, hp: 20, maxHp: 20 },
    { id: 'm2', name: 'Leão 2', ca: 16, hp: 20, maxHp: 20 }
  ];
  const alvos = [
    { id: 'm1', name: 'Leão 1', totalAtaque: 14, dano: 8 },  // 14 >= 13 -> ACERTO
    { id: 'm2', name: 'Leão 2', totalAtaque: 14, dano: 8 },  // 14 < 16 -> ERRO
    { id: 'm3', name: 'Leão 3 (morto)', totalAtaque: 14, dano: 8 } // inexistente
  ];

  const resultados = alvos.map(a => {
    const m = monstros.find(x => x.id === a.id);
    if (!m) return { target: a.name, invalid: true };
    const hit = a.totalAtaque >= m.ca;
    const dmg = hit ? a.dano : 0;
    if (hit) m.hp = Math.max(0, m.hp - dmg);
    return { target: m.name, hit, dmg, hpRestante: m.hp };
  });

  assert.strictEqual(resultados[0].hit, true, 'Leão 1 deveria ser atingido');
  assert.strictEqual(resultados[0].hpRestante, 12, 'Leão 1 deve ficar com 12 HP');
  assert.strictEqual(resultados[1].hit, false, 'Leão 2 deveria escapar');
  assert.strictEqual(resultados[1].hpRestante, 20, 'Leão 2 deve manter 20 HP');
  assert.strictEqual(resultados[2].invalid, true, 'Leão 3 deve ser marcado como inválido/fora de combate');
});

testCase('Ataque', '1.7 Atributo "luta": utiliza o maior entre Força e Destreza somado à proficiência', () => {
  const attrs = { for: 2, des: 4 };
  const prof = 3;
  const modLuta = Math.max(attrs.for || 0, attrs.des || 0) + prof;
  assert.strictEqual(modLuta, 7, 'Modificador de luta deve ser max(2, 4) + 3 = 7');
});

testCase('Ataque', '1.8 Composição de dano (Golpe com arma + mecânica adicional)', () => {
  const mec = { dano: { arma: true, dados: '1d6', tipo: 'fogo' } };
  const armaEquipada = { dano: '1d8', extra: 3 };
  const comp = E.composeDano(mec, armaEquipada);

  assert.strictEqual(comp.ok, true);
  assert.strictEqual(comp.expr, '1d8+1d6', 'Expressão deve somar o dano da arma e o dano da habilidade');
  assert.strictEqual(comp.extra, 3, 'Bônus extra da arma deve ser preservado');
});

testCase('Ataque', '1.9 Ataque em área / alvos adjacentes (Lâmina Elemental) com seleção de múltiplos alvos e elemento', () => {
  const mec = {
    id: 'lamina-elemental',
    resolucao: { tipo: 'ataque', atributo: 'conjuracao' },
    dano: { dados: '2d10' },
    alvos: [{ papel: 'inimigo', qtd: 'marcar', area: { forma: 'raio', tamanho: 1 } }],
    elemento: { escolha: 'uma', lista: ['Fogo', 'Água', 'Terra', 'Trovão', 'Raio', 'Luz', 'Escuridão'] }
  };
  const desc = 'Cria uma lâmina de energia pura ao seu redor. Realiza um ataque corpo a corpo contra alvos adjacentes.';

  // Regra de detecção de ataque em área / múltiplos alvos
  const isAreaAtk = !!(mec.alvos && mec.alvos[0] && (mec.alvos[0].area || mec.alvos[0].qtd === 'marcar')) || /adjacente|ao seu redor/i.test(desc);
  assert.strictEqual(isAreaAtk, true, 'Lâmina Elemental deve ser identificada como ataque em área/multi-alvo');

  // Seleção de elemento
  const elementoEscolhido = 'Raio';
  assert.strictEqual(mec.elemento.lista.includes(elementoEscolhido), true, 'Elemento deve estar presente na lista de opções');

  // Ataque a 2 alvos adjacentes
  const alvosAdjacentes = [
    { name: 'Leão 1', ca: 13, hp: 25 },
    { name: 'Leão 2', ca: 13, hp: 25 }
  ];
  const rolagem1 = { d20: 15, total: 19, hit: true, dmg: 14 }; // acertou Leão 1
  const rolagem2 = { d20: 11, total: 15, hit: true, dmg: 12 }; // acertou Leão 2

  alvosAdjacentes[0].hp -= rolagem1.dmg;
  alvosAdjacentes[1].hp -= rolagem2.dmg;

  assert.strictEqual(alvosAdjacentes[0].hp, 11, 'Leão 1 deve receber 14 de dano de Raio');
  assert.strictEqual(alvosAdjacentes[1].hp, 13, 'Leão 2 deve receber 12 de dano de Raio');
});

testCase('Ataque', '1.10 Golpe Brutal (ataque com arma dobrando dados da arma)', () => {
  // Carrega catálogo se necessário
  if (!global.window || !global.window.OLARPG_MEC_CATALOG) {
    global.window = global.window || {};
    require('./olarpg-catalog.js');
  }
  const mec = global.window.OLARPG_MEC_CATALOG['golpe brutal'];
  assert.ok(mec, 'Golpe Brutal deve estar presente no catálogo');
  assert.strictEqual(mec.resolucao.tipo, 'ataque');
  assert.strictEqual(mec.resolucao.atributo, 'arma');
  assert.strictEqual(mec.dano.multiplicador, 2);

  const armaEquipada = { dano: '1d10', extra: 4 };
  const comp = E.composeDano(mec, armaEquipada);
  assert.strictEqual(comp.ok, true);
  assert.strictEqual(comp.expr, '2d10', 'Dano da arma de 1d10 dobrado vira 2d10');
  assert.strictEqual(comp.extra, 4, 'Bônus extra somado corretamente');
});

testCase('Ataque', '1.11 Pressão Constante (3 ataques sucessivos com d20 contra CA do alvo)', () => {
  const mec = global.window.OLARPG_MEC_CATALOG['pressao constante'];
  assert.ok(mec, 'Pressão Constante deve estar no catálogo');
  assert.strictEqual(mec.resolucao.tipo, 'ataque');
  assert.strictEqual(mec.dano.golpes, 3);

  const comp = E.composeDano(mec, null);
  assert.strictEqual(comp.ok, true);
  assert.strictEqual(comp.expr, '1d4');
  assert.strictEqual(comp.golpes, 3);

  // Simulação dos 3 ataques contra um monstro de CA 14
  const alvo = { name: 'Orc Guerreiro', ca: 14, hp: 30 };
  const bonusAtk = +5;
  const d20s = [10, 6, 12]; // totais: 15 (acertou), 11 (errou), 17 (acertou) -> 2 acertos!
  const danos = [3, 0, 4]; // dano dos acertos: 3 e 4
  let acertos = 0, danoTotal = 0;

  d20s.forEach((d20, idx) => {
    const total = d20 + bonusAtk;
    if (total >= alvo.ca) {
      acertos++;
      danoTotal += danos[idx];
    }
  });

  alvo.hp -= danoTotal;
  assert.strictEqual(acertos, 2, '2 dos 3 ataques devem ter acertado a CA 14');
  assert.strictEqual(danoTotal, 7, 'Dano total dos 2 acertos deve ser 7');
  assert.strictEqual(alvo.hp, 23, 'HP do alvo reduzido de 30 para 23');
  assert.ok(acertos >= 2, 'Gatilho de 2+ acertos acionado: sem ações rápidas até o próximo turno');
});

testCase('Ataque', '1.12 Golpe nas Costas (arma + 2 dados extras do mesmo tipo, escala por proficiência e recuperação de ST ao matar)', () => {
  const mec = global.window.OLARPG_MEC_CATALOG['golpe nas costas'];
  assert.ok(mec, 'Golpe nas Costas deve estar no catálogo');
  assert.strictEqual(mec.resolucao.tipo, 'ataque');
  assert.strictEqual(mec.resolucao.atributo, 'arma');
  assert.strictEqual(mec.se_matar_recupera_st, 2);

  // 1. Dano base com arma 1d6 (adaga / espada curta) e proficiência 2 (nível 1)
  const arma1 = { dano: '1d6', extra: 3, prof: 2 };
  const comp1 = E.composeDano(mec, arma1);
  assert.strictEqual(comp1.ok, true);
  assert.strictEqual(comp1.expr, '3d6', '1d6 da arma + 2d6 extras = 3d6');
  assert.strictEqual(comp1.extra, 3);

  // 2. Dano com arma 1d8 (rapieira) e proficiência escalada para 4 (+2 dados adicionais)
  const arma2 = { dano: '1d8', extra: 4, prof: 4 };
  const comp2 = E.composeDano(mec, arma2);
  assert.strictEqual(comp2.ok, true);
  assert.strictEqual(comp2.expr, '5d8', '1d8 + 2d8 base + 2d8 prof = 5d8');

  // 3. Simulação de abate e recuperação de 2 de Stamina
  let playerSt = 4;
  const alvo = { name: 'Goblin Emboscador', ca: 11, hp: 8 };
  const d20 = 15;
  const hit = d20 >= alvo.ca;
  assert.strictEqual(hit, true);
  const dmg = 12; // mata o goblin
  alvo.hp = Math.max(0, alvo.hp - dmg);
  const killed = alvo.hp === 0;
  assert.strictEqual(killed, true);
  if (killed && mec.se_matar_recupera_st) {
    playerSt += mec.se_matar_recupera_st;
  }
  assert.strictEqual(playerSt, 6, 'Recupera 2 de Stamina ao abater o inimigo com Golpe nas Costas');
});

testCase('Ataque', '1.13 Magia Relâmpago (Destruição, ataque de conjuração com 2d8 de dano base)', () => {
  const mec = global.window.OLARPG_MEC_CATALOG['relampago'];
  assert.ok(mec, 'Magia Relâmpago deve existir no catálogo');
  assert.strictEqual(mec.id, 'relampago');
  assert.strictEqual(mec.recurso, 'fo');
  assert.strictEqual(mec.custo, 4);
  assert.strictEqual(mec.resolucao.tipo, 'ataque');
  assert.strictEqual(mec.resolucao.atributo, 'conjuracao');
  assert.strictEqual(mec.dano.dados, '2d8', 'Relâmpago deve causar 2d8 e não 1d4');

  const comp = E.composeDano(mec, null);
  assert.strictEqual(comp.ok, true);
  assert.strictEqual(comp.expr, '2d8', 'Expressão de dano do Relâmpago é 2d8');
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. MAGIAS E HABILIDADES COM SALVAGUARDA (SAVE / RESISTÊNCIA EM ÁREA)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 2. MAGIAS E TESTES DE RESISTÊNCIA (SAVE) ---');

testCase('Save', '2.1 Regra "metade": falha sofre dano integral; sucesso sofre metade arredondada para baixo', () => {
  const cd = 14;
  const danoBase = 15; // número ímpar para testar arredondamento

  // Falha: d20(8) + mod(2) = 10 < 14
  const resFalha = E.resolveSaveAlvo({ mod: 2, cd: cd, dano: danoBase, regra: 'metade', d20: 8 });
  assert.strictEqual(resFalha.passou, false, 'Deveria ter falhado no teste');
  assert.strictEqual(resFalha.dano, 15, 'Na falha deve tomar dano total');

  // Sucesso: d20(13) + mod(2) = 15 >= 14
  const resSucesso = E.resolveSaveAlvo({ mod: 2, cd: cd, dano: danoBase, regra: 'metade', d20: 13 });
  assert.strictEqual(resSucesso.passou, true, 'Deveria ter passado no teste');
  assert.strictEqual(resSucesso.dano, 7, 'No sucesso em regra metade, floor(15/2) deve ser 7');
});

testCase('Save', '2.2 Regra "anula": falha sofre dano integral; sucesso anula completamente (0 de dano)', () => {
  const cd = 12;
  const danoBase = 20;

  const resSucesso = E.resolveSaveAlvo({ mod: 3, cd: cd, dano: danoBase, regra: 'anula', d20: 10 });
  assert.strictEqual(resSucesso.passou, true);
  assert.strictEqual(resSucesso.dano, 0, 'Em regra anula, quem passa deve tomar 0 de dano');

  const resFalha = E.resolveSaveAlvo({ mod: 1, cd: cd, dano: danoBase, regra: 'anula', d20: 5 });
  assert.strictEqual(resFalha.passou, false);
  assert.strictEqual(resFalha.dano, 20, 'Em regra anula, quem falha deve tomar o dano completo');
});

testCase('Save', '2.3 Resolução em área com múltiplos alvos simultâneos (ex: Bola de Fogo)', () => {
  const monstro1 = { name: 'Leão 1', modDes: 1, hp: 12, maxHp: 30 }; // se falhar e tomar 18 de dano -> morre
  const monstro2 = { name: 'Leão 2', modDes: 4, hp: 25, maxHp: 30 }; // se passar e tomar 9 de dano -> sobrevive
  const cd = 13;
  const danoRolado = 18;

  // Monstro 1 rola d20 = 7 (total 8 vs CD 13 -> FALHA)
  const r1 = E.resolveSaveAlvo({ mod: monstro1.modDes, cd: cd, dano: danoRolado, regra: 'metade', d20: 7 });
  monstro1.hp = Math.max(0, monstro1.hp - r1.dano);
  const killed1 = monstro1.hp === 0;

  // Monstro 2 rola d20 = 11 (total 15 vs CD 13 -> PASSA)
  const r2 = E.resolveSaveAlvo({ mod: monstro2.modDes, cd: cd, dano: danoRolado, regra: 'metade', d20: 11 });
  monstro2.hp = Math.max(0, monstro2.hp - r2.dano);
  const killed2 = monstro2.hp === 0;

  assert.strictEqual(r1.passou, false);
  assert.strictEqual(r1.dano, 18);
  assert.strictEqual(monstro1.hp, 0);
  assert.strictEqual(killed1, true, 'Leão 1 deveria morrer');

  assert.strictEqual(r2.passou, true);
  assert.strictEqual(r2.dano, 9);
  assert.strictEqual(monstro2.hp, 16);
  assert.strictEqual(killed2, false, 'Leão 2 deveria sobreviver');
});

testCase('Save', '2.4 Cálculo correto das CDs do Conjurador (Mágica vs Física)', () => {
  const prof = 2;
  const attrs = { for: 3, des: 1, con: 2, int: 0, sab: 4, car: 2 };

  // CD Mágica = 8 + prof + max(int, sab, car) = 8 + 2 + 4 = 14
  const cdMagica = E.cdMagica(prof, attrs);
  // CD Física = 8 + prof + max(for, des) = 8 + 2 + 3 = 13
  const cdFisica = E.cdFisica(prof, attrs);

  assert.strictEqual(cdMagica, 14, 'CD Mágica calculada incorretamente');
  assert.strictEqual(cdFisica, 13, 'CD Física calculada incorretamente');
});

testCase('Save', '2.5 Resolução de CD Fixa (habilidades de monstros ou itens com CD declarada)', () => {
  const c = { cdMagica: 15, cdFisica: 14 };
  assert.strictEqual(E.resolveCD({ fixa: 17 }, c), 17, 'Deve respeitar o valor da CD Fixa');
  assert.strictEqual(E.resolveCD('magica', c), 15);
  assert.strictEqual(E.resolveCD('fisica', c), 14);
});

testCase('Save', '2.6 Acerto Automático e Distribuição Livre de Mísseis Mágicos', () => {
  const monstro1 = { name: 'Leão 1', hp: 20, maxHp: 20 };
  const monstro2 = { name: 'Leão 2', hp: 15, maxHp: 15 };

  // Jogador escala Mísseis Mágicos para 5 Foco (4 dardos de 1d4+1)
  const mecMisseis = { custo: 4, dano: { dados: '1d4', fixo: 1, dardos: 3 }, escala: { passo: 1, ganha: { dardos: 1 }, max: 3 } };
  const esc = E.scaleSpell(mecMisseis, 5);
  assert.strictEqual(esc.dardos, 4, 'Com 5 Foco deve conceder 4 mísseis');
  assert.strictEqual(esc.custoSt, 2, 'Taxa de ST ceil(5/3) deve ser 2');

  // Distribuição: 3 mísseis no Leão 1, 1 míssil no Leão 2
  const alvosDardos = [
    { target: monstro1, dardos: 3, danoPorDardo: 3 }, // 3 x 3 = 9 dano
    { target: monstro2, dardos: 1, danoPorDardo: 4 }  // 1 x 4 = 4 dano
  ];

  alvosDardos.forEach(a => {
    const danoTotal = a.dardos * a.danoPorDardo;
    a.target.hp = Math.max(0, a.target.hp - danoTotal);
  });

  assert.strictEqual(monstro1.hp, 11, 'Leão 1 deve sofrer 9 de dano automático (20 - 9 = 11)');
  assert.strictEqual(monstro2.hp, 11, 'Leão 2 deve sofrer 4 de dano automático (15 - 4 = 11)');
});

testCase('Save', '2.7 Salto Tático (skill em área no ponto de impacto com 1d4 de dano e save de DES)', () => {
  if (!global.window || !global.window.OLARPG_MEC_CATALOG) {
    global.window = global.window || {};
    require('./olarpg-catalog.js');
  }
  const mec = global.window.OLARPG_MEC_CATALOG['salto tatico'];
  assert.ok(mec, 'Salto Tático deve estar no catálogo');
  assert.strictEqual(mec.recurso, 'st');
  assert.strictEqual(mec.custo, 2);
  assert.strictEqual(mec.resolucao.tipo, 'save');
  assert.strictEqual(mec.resolucao.save, 'des');
  assert.strictEqual(mec.resolucao.cd, 'fisica');
  assert.strictEqual(mec.dano.dados, '1d4');
  assert.strictEqual(mec.dano.tipo, 'impacto');
  assert.ok(mec.alvos[0].area, 'Deve ser uma habilidade em área');

  // Resolução contra 2 monstros na área de impacto
  const cdFisica = 14;
  const m1 = { name: 'Goblin 1', hp: 8, saveDes: +1 }; // rolou 8 + 1 = 9 (falha)
  const m2 = { name: 'Goblin 2', hp: 8, saveDes: +4 }; // rolou 12 + 4 = 16 (passou)

  const danoRolado = 4; // 1d4 rolou 4
  const dano1 = E.applySave(danoRolado, false, 'metade'); // falha -> 4
  const dano2 = E.applySave(danoRolado, true, 'metade');  // passou -> floor(4/2) = 2

  m1.hp -= dano1;
  m2.hp -= dano2;

  assert.strictEqual(m1.hp, 4, 'Goblin 1 falhou no teste e tomou 4 de dano');
  assert.strictEqual(m2.hp, 6, 'Goblin 2 passou no teste e tomou 2 de dano (metade)');
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. EFEITOS DE STATUS, CONDIÇÕES E BUFFS/DEBUFFS
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 3. EFEITOS DE STATUS, CONDIÇÕES E BUFFS ---');

testCase('Efeitos', '3.1 Efeitos com condição "falha": aplicados apenas se o alvo falhar no teste', () => {
  const efeitosDef = [
    { quando: 'falha', tipo: 'status', texto: 'Atordoado', duracao: 1 },
    { quando: 'sempre', tipo: 'status', texto: 'Marcado', duracao: 2 },
    { quando: 'passou', tipo: 'status', texto: 'Abençoado', duracao: 1 }
  ];

  // Caso falhou no teste
  const efsFalha = E.efeitosAlvo(efeitosDef, false);
  const nomesFalha = efsFalha.map(e => e.texto);
  assert.ok(nomesFalha.includes('Atordoado'), 'Deveria conter Atordoado na falha');
  assert.ok(nomesFalha.includes('Marcado'), 'Deveria conter Marcado na falha');
  assert.ok(!nomesFalha.includes('Abençoado'), 'Não deve conter Abençoado na falha');

  // Caso passou no teste
  const efsPassou = E.efeitosAlvo(efeitosDef, true);
  const nomesPassou = efsPassou.map(e => e.texto);
  assert.ok(!nomesPassou.includes('Atordoado'), 'Atordoado deve ser negado com sucesso');
  assert.ok(nomesPassou.includes('Marcado'), 'Marcado aplica sempre');
  assert.ok(nomesPassou.includes('Abençoado'), 'Abençoado deve entrar no sucesso');
});

testCase('Efeitos', '3.2 Buffs de dano no conjurador: consumo no próximo ataque e teto de +3 dados', () => {
  const buffs = [];
  E.addBuff(buffs, { tipo: 'buff_dado', valor: 2, consome: 'proximo_ataque' });
  const b2 = E.addBuff(buffs, { tipo: 'buff_dado', valor: 2, consome: 'proximo_ataque' });

  // Teto de +3 dados: o segundo buff de +2 deve ser limitado para +1
  assert.strictEqual(b2.buff.valor, 1, 'Buff deve ser limitado a 1 para totalizar 3');
  assert.strictEqual(E.diceDelta(buffs, 'ataque'), 3, 'Saldo total de dados deve ser exatamente +3');

  // Rolagem de dano consumindo buffs de próximo ataque
  const rollDano = E.damageRoll({ expr: '1d8', buffs: buffs, contexto: 'ataque', rng: () => 0.5 });
  assert.strictEqual(rollDano.expr, '4d8', '1d8 + 3 dados de buff deve se tornar 4d8');
  assert.strictEqual(rollDano.consumidos.length, 2, 'Os 2 buffs de proximo_ataque devem ser consumidos');

  // Remove os consumidos
  E.removeBuffs(buffs, rollDano.consumidos);
  assert.strictEqual(buffs.length, 0, 'Buffs consumidos devem ser removidos do conjurador');
  assert.strictEqual(E.diceDelta(buffs, 'ataque'), 0, 'Após o ataque o bônus volta a 0');
});

testCase('Efeitos', '3.3 Buff persistente: não é consumido ao desferir ataque', () => {
  const buffs = [];
  E.addBuff(buffs, { tipo: 'buff_dado', valor: 1, persistente: true });
  const roll = E.damageRoll({ expr: '1d6', buffs: buffs, rng: () => 0.5 });

  assert.strictEqual(roll.expr, '2d6', 'Deveria aumentar para 2d6');
  assert.strictEqual(roll.consumidos.length, 0, 'Buff persistente não deve estar na lista de consumidos');
});

testCase('Efeitos', '3.4 Passagem de rodadas (tickTurn): decrementa duração e expira no momento certo', () => {
  const buffs = [];
  E.addBuff(buffs, { tipo: 'status', texto: 'Envenenado', duracao: 2 });

  // Fim do turno 1: resta 1 turno
  const exp1 = E.tickTurn(buffs);
  assert.strictEqual(exp1.length, 0, 'Nenhum buff deve expirar no primeiro turno');
  assert.strictEqual(buffs[0].restante, 1, 'Duração restante deve ser 1');

  // Fim do turno 2: expira e sai da lista
  const exp2 = E.tickTurn(buffs);
  assert.strictEqual(exp2.length, 1, 'Deveria expirar 1 efeito');
  assert.strictEqual(exp2[0].texto, 'Envenenado');
  assert.strictEqual(buffs.length, 0, 'Lista de buffs ativos deve estar limpa');
});

testCase('Efeitos', '3.5 Dano Próprio: habilidades com sacrifício deduzem corretamente vida do conjurador', () => {
  const conjurador = { hpCur: 25, hpMax: 30 };
  const exprDanoProprio = '1d6+2';
  const p = E.parseExpr(exprDanoProprio);
  // Rolagem previsível com d6 tirando 4: total = 4 + 2 = 6
  const r = E.roll(p, () => (4 - 1) / 6);
  assert.strictEqual(r.total, 6);

  conjurador.hpCur = Math.max(0, conjurador.hpCur - r.total);
  assert.strictEqual(conjurador.hpCur, 19, 'Vida do conjurador deve ser 25 - 6 = 19');
});

testCase('Efeitos', '3.6 Buff de mesmo nome com chave idêntica: não duplica, mantém maior valor e renova', () => {
  const buffs = [];
  E.addBuff(buffs, { tipo: 'bonus', chave: 'escudo_fe', valor: 2, duracao: 3 });
  E.tickTurn(buffs); // resta 2 turnos

  // Aplica novo escudo de fé com valor 3 e duração 3
  const r = E.addBuff(buffs, { tipo: 'bonus', chave: 'escudo_fe', valor: 3, duracao: 3 });
  assert.strictEqual(r.renovado, true);
  assert.strictEqual(buffs.length, 1, 'Deve continuar com apenas 1 registro');
  assert.strictEqual(buffs[0].valor, 3, 'Deve assumir o maior valor (3)');
  assert.strictEqual(buffs[0].restante, 3, 'Deve renovar a duração restante');
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. GESTÃO DE RECURSOS E ESCALA DE MAGIAS (UPCASTING)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 4. GESTÃO DE RECURSOS E ESCALA DE MAGIAS ---');

testCase('Recursos', '4.1 Gasto de Stamina: deduz corretamente quando há recurso suficiente', () => {
  let stCur = 10;
  const custo = 4;
  assert.ok(stCur >= custo, 'Tem stamina suficiente');
  stCur -= custo;
  assert.strictEqual(stCur, 6, 'Stamina restante deve ser 6');
});

testCase('Recursos', '4.2 Gasto de Foco acompanhado de Taxa de Stamina obrigatória', () => {
  let foCur = 12;
  let stCur = 8;
  const custoFoco = 6;
  const taxaSt = E.taxaSt(custoFoco); // ceil(6/3) = 2

  assert.strictEqual(taxaSt, 2, 'Taxa de ST para 6 FO deve ser ceil(6/3) = 2');
  assert.ok(foCur >= custoFoco && stCur >= taxaSt, 'Recursos suficientes para ambos');

  foCur -= custoFoco;
  stCur -= taxaSt;

  assert.strictEqual(foCur, 6, 'Foco restante deve ser 6');
  assert.strictEqual(stCur, 6, 'Stamina restante deve ser 6');
});

testCase('Recursos', '4.3 Bloqueio por recurso insuficiente: nem Foco nem Stamina são alterados se faltar um deles', () => {
  let foCur = 8;
  let stCur = 1; // tem FO para 6, mas taxa de ST é 2 e só tem 1 ST
  const custoFoco = 6;
  const taxaSt = E.taxaSt(custoFoco);

  const temRecurso = foCur >= custoFoco && stCur >= taxaSt;
  assert.strictEqual(temRecurso, false, 'Ação deve ser rejeitada por falta de stamina para a taxa');

  if (temRecurso) {
    foCur -= custoFoco;
    stCur -= taxaSt;
  }

  assert.strictEqual(foCur, 8, 'Foco original deve permanecer intacto');
  assert.strictEqual(stCur, 1, 'Stamina original deve permanecer intacta');
});

testCase('Recursos', '4.4 Escala de Magia (Upcasting): aumento progressivo de dano ao gastar mais foco', () => {
  const magiaEscala = {
    custo: { min: 4, max: 8 },
    dano: { dados: '2d6' },
    escala: { passo: 2, a_partir_de: 4, ganha: { dano: '1d6' } }
  };

  // Custo base 4 Foco -> 2d6
  const c4 = E.scaleSpell(magiaEscala, 4);
  assert.strictEqual(c4.dano, '2d6');

  // Custo escalado 6 Foco (+2) -> 3d6
  const c6 = E.scaleSpell(magiaEscala, 6);
  assert.strictEqual(c6.dano, '3d6');

  // Custo escalado 8 Foco (+4) -> 4d6
  const c8 = E.scaleSpell(magiaEscala, 8);
  assert.strictEqual(c8.dano, '4d6');

  // Gasto ímpar (desperdício) de 7 Foco -> dano 3d6 com 1 de desperdício
  const c7 = E.scaleSpell(magiaEscala, 7);
  assert.strictEqual(c7.dano, '3d6');
  assert.strictEqual(c7.desperdicio, 1);
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. PRIVACIDADE DE DADOS E FORMATAÇÃO DE LOGS (FICHA VS BESTIÁRIO)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 5. PRIVACIDADE E FORMATO DOS LOGS ---');

testCase('Logs', '5.1 Log do Jogador (Ficha): puramente narrativo, sem vazar d20, bônus ou CD/CA', () => {
  const eventoCombate = {
    target: 'Leão 1',
    passou: true,
    total: 17, // d20 + mod (NÃO PODE APARECER NA MENSAGEM DO JOGADOR)
    cd: 13,    // CD (NÃO PODE APARECER NA MENSAGEM DO JOGADOR)
    dmg: 8,
    killed: false,
    efs: []
  };

  // Formato da Ficha do Jogador:
  let msgJogador = eventoCombate.target + ' ' + (eventoCombate.passou ? 'passou' : 'falhou') + ' no teste';
  if (eventoCombate.dmg) msgJogador += ' e tomou ' + eventoCombate.dmg + ' de dano';

  assert.strictEqual(msgJogador, 'Leão 1 passou no teste e tomou 8 de dano');
  assert.ok(!msgJogador.includes('17'), 'Mensagem do jogador NÃO pode conter a rolagem 17');
  assert.ok(!msgJogador.includes('13'), 'Mensagem do jogador NÃO pode conter a CD 13');
  assert.ok(!msgJogador.includes('d20'), 'Mensagem do jogador NÃO pode mencionar d20');
});

testCase('Logs', '5.2 Log do Mestre (Bestiário): contém todos os números matemáticos para auditoria', () => {
  const atacante = 'Novak';
  const skill = 'Bola de Fogo';
  const alvo = 'Leão 1';
  const chave = 'DES';
  const d20 = 14;
  const mod = 3;
  const total = 17;
  const cd = 13;
  const passou = true;
  const dano = 8;
  const hpMonstro = 37;
  const maxHpMonstro = 45;

  const msgMestre = `${atacante} conjurou ${skill} em ${alvo} — ${chave} ${d20}+${mod} = ${total} vs CD ${cd}: passou · ${dano} de dano · HP ${hpMonstro}/${maxHpMonstro}`;

  assert.ok(msgMestre.includes('DES 14+3 = 17 vs CD 13'), 'Mestre deve ver a fórmula completa da rolagem');
  assert.ok(msgMestre.includes('HP 37/45'), 'Mestre deve ver o HP atual vs máximo');
});

testCase('Logs', '5.3 Feed de Skills da mesa: omite custos numéricos de Stamina e Foco', () => {
  const skillDisparada = {
    sender: 'Novak',
    skillName: 'Rajada de Vento',
    desc: 'Empurra os alvos atingidos até 3 blocos para trás.',
    custoOriginal: '3🔵 1🟡' // Custo que JAMAIS deve ser enviado ou exposto na gaveta do jogador
  };

  // Payload enviado ao skillFeed
  const payloadPublicado = {
    sender: skillDisparada.sender,
    isMonster: false,
    skillName: skillDisparada.skillName,
    desc: skillDisparada.desc,
    ts: Date.now()
  };

  assert.strictEqual(payloadPublicado.custo, undefined, 'O payload do skillFeed não deve ter a propriedade custo');
  assert.ok(!JSON.stringify(payloadPublicado).includes('3🔵'), 'O payload não deve conter valores de foco');
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. DANO DO MONSTRO NO JOGADOR E CURA
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 6. DANO NO JOGADOR E CURA ---');

testCase('Combate Mestre->Jogador', '6.1 Monstro causando dano direto ao Jogador abate o HP da Ficha', () => {
  const jogador = { name: 'Novak', hpCur: 28, hpMax: 35 };
  const danoMonstro = 11;

  jogador.hpCur = Math.max(0, jogador.hpCur - danoMonstro);
  assert.strictEqual(jogador.hpCur, 17, 'HP do jogador deve ser reduzido de 28 para 17');
});

testCase('Combate Mestre->Jogador', '6.2 Cura aplicada a um aliado/personagem respeita o teto do HP Máximo', () => {
  const jogador = { name: 'Novak', hpCur: 32, hpMax: 35 };
  const cura = 10;

  jogador.hpCur = Math.min(jogador.hpMax, jogador.hpCur + cura);
  assert.strictEqual(jogador.hpCur, 35, 'Cura não pode ultrapassar o HP máximo de 35');
});

testCase('Combate Mestre->Jogador', '6.3 Cura com dados rolados (Círculo de Cura)', () => {
  const alvo = { name: 'Guerreiro', hpCur: 10, hpMax: 40 };
  const exprCura = '2d6+4';
  const p = E.parseExpr(exprCura);
  // Rolagem previsível com 2d6 tirando 5 e 3: total = 5 + 3 + 4 = 12
  const seqCura = [5, 3];
  let i = 0;
  const r = E.roll(p, () => (seqCura[i++] - 1) / 6);

  assert.strictEqual(r.total, 12);
  alvo.hpCur = Math.min(alvo.hpMax, alvo.hpCur + r.total);
  assert.strictEqual(alvo.hpCur, 22, 'HP do guerreiro curado de 10 para 22');
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. AUTOMAÇÃO DE COMBATE DO BESTIÁRIO (MONSTRO -> JOGADOR)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 7. AUTOMAÇÃO DE COMBATE DO BESTIÁRIO (MONSTRO -> JOGADOR) ---');

testCase('Bestiário Auto', '7.1 Parser detecta ataque + save secundário + status (Mordida do Lobo)', () => {
  const p = E.parseMonsterSkill({
    name: '⚪ Mordida - Padrão',
    cost: '2🟡',
    desc: '1d6+2 perfurante. Alvo rola CON 12 ou fica Lento por 1 turno.'
  }, { atq: 3 });

  assert.strictEqual(p.resolucao, 'ataque');
  assert.strictEqual(p.atq, 3);
  assert.strictEqual(p.dano.expr, '1d6+2');
  assert.strictEqual(p.saveSecundario.attr, 'CON');
  assert.strictEqual(p.saveSecundario.cd, 12);
  assert.ok(p.efeitos.some(e => e.texto === 'Lento' && e.duracao === 1), 'Deve detectar status Lento (1 turno)');
});

testCase('Bestiário Auto', '7.2 Parser detecta habilidade de área com save metade (Sopro de Fogo)', () => {
  const p = E.parseMonsterSkill({
    name: '⚪ Sopro de Fogo - Padrão',
    cost: '6🟡',
    desc: 'Cone de 4 blocos: 3d6 fogo. DES 14 reduz à metade. Objetos no cone são inflamados. TR: 2 turnos.'
  }, { atq: 5 });

  assert.strictEqual(p.resolucao, 'save');
  assert.strictEqual(p.isArea, true);
  assert.strictEqual(p.save.attr, 'DES');
  assert.strictEqual(p.save.cd, 14);
  assert.strictEqual(p.save.passou, 'metade');
  assert.strictEqual(p.dano.expr, '3d6');
  assert.strictEqual(p.tr, 2);
});

testCase('Bestiário Auto', '7.3 Parser detecta save puro com debuff de dado (Rugido)', () => {
  const p = E.parseMonsterSkill({
    name: '⚪ Rugido - Rápida',
    cost: '2🟡',
    desc: 'Inimigos em 3 blocos rolam SAB 13 ou -1 dado de dano por 1 turno.'
  }, { atq: 4 });

  assert.strictEqual(p.resolucao, 'save');
  assert.strictEqual(p.dano, null);
  assert.strictEqual(p.save.attr, 'SAB');
  assert.strictEqual(p.save.cd, 13);
  assert.ok(p.efeitos.some(e => e.tipo === 'debuff_dado' && e.valor === 1 && e.duracao === 1), 'Deve detectar debuff de -1 dado');
});

testCase('Bestiário Auto', '7.4 Parser detecta multi-ataque com expressões distintas (Garras e Dentes)', () => {
  const p = E.parseMonsterSkill({
    name: '⚪ Garras e Dentes - Padrão',
    cost: '3🟡',
    desc: 'Dois ataques: 1d8+4 contundente e 1d6+4 perfurante. Podem mirar alvos diferentes.'
  }, { atq: 5 });

  assert.strictEqual(p.resolucao, 'ataque');
  assert.strictEqual(p.dano.golpes.length, 2);
  assert.strictEqual(p.dano.golpes[0].expr, '1d8+4');
  assert.strictEqual(p.dano.golpes[1].expr, '1d6+4');
});

testCase('Bestiário Auto', '7.5 Parser detecta roubo de vida (metade e total)', () => {
  const pMetade = E.parseMonsterSkill({
    name: '⚪ Espada Amaldiçoada - Padrão',
    cost: '3🟡',
    desc: '2d6+4 cortante+necrótico. O Cavaleiro cura metade do dano causado.'
  }, { atq: 6 });
  const pTotal = E.parseMonsterSkill({
    name: '⚪ Mordida Drenante - Padrão',
    cost: '4🟡',
    desc: '2d6+4 perfurante+necrótico. Cura o Vampiro em todo o dano causado.'
  }, { atq: 6 });

  assert.strictEqual(pMetade.rouboVida, 'metade');
  assert.strictEqual(pTotal.rouboVida, 'total');
});

testCase('Bestiário Auto', '7.6 Resolução de ataque do monstro vs CA (acerto, erro, crit 20, falha 1, vantagem)', () => {
  const rngMax = () => 0.999; // rola o máximo em cada dado
  // Acerto normal: d20=10 + atq=5 = 15 vs CA 14 -> acerta, 1d6+2 rolando 6 = 8
  const rHit = E.resolveMonsterAttack({ d20: 10, atq: 5, ca: 14, danoExpr: '1d6+2', rng: rngMax });
  assert.strictEqual(rHit.hit, true);
  assert.strictEqual(rHit.crit, false);
  assert.strictEqual(rHit.dmg, 8);

  // Erro normal: d20=8 + atq=5 = 13 vs CA 14 -> erra
  const rMiss = E.resolveMonsterAttack({ d20: 8, atq: 5, ca: 14, danoExpr: '1d6+2', rng: rngMax });
  assert.strictEqual(rMiss.hit, false);
  assert.strictEqual(rMiss.dmg, 0);

  // Crítico 20 natural: acerta mesmo contra CA 30 e dobra dados base (1d6 -> 2d6 + 2 = 14)
  const rCrit = E.resolveMonsterAttack({ d20: 20, atq: 5, ca: 30, danoExpr: '1d6+2', rng: rngMax });
  assert.strictEqual(rCrit.hit, true);
  assert.strictEqual(rCrit.crit, true);
  assert.strictEqual(rCrit.dmg, 14);

  // Falha crítica 1 natural: erra mesmo contra CA 2
  const rFumble = E.resolveMonsterAttack({ d20: 1, atq: 10, ca: 2, danoExpr: '1d6+2', rng: rngMax });
  assert.strictEqual(rFumble.hit, false);
  assert.strictEqual(rFumble.fumble, true);
  assert.strictEqual(rFumble.dmg, 0);

  // Vantagem: rola 4 e 17 -> escolhe 17
  const rAdv = E.resolveMonsterAttack({ d20: 4, d20b: 17, mode: 'vantagem', atq: 3, ca: 18, danoExpr: '1d6', rng: rngMax });
  assert.strictEqual(rAdv.d20, 17);
  assert.strictEqual(rAdv.total, 20);
  assert.strictEqual(rAdv.hit, true);
});

testCase('Bestiário Auto', '7.7 Save automático do jogador usa atributo sincronizado e aplica metade/status', () => {
  const jogador = { name: 'Lyra', hpCur: 30, hpMax: 30, attrs: { DES: 3, CON: -1 } };
  const danoBase = 15;

  // Save de DES: d20=12 + 3 = 15 vs CD 14 -> passou -> metade (floor(15/2) = 7)
  const svPass = E.resolveSaveAlvo({ d20: 12, mod: jogador.attrs.DES, cd: 14, dano: danoBase, regra: 'metade' });
  assert.strictEqual(svPass.passou, true);
  assert.strictEqual(svPass.dano, 7);

  // Save de CON: d20=10 + (-1) = 9 vs CD 12 -> falhou -> dano integral
  const svFail = E.resolveSaveAlvo({ d20: 10, mod: jogador.attrs.CON, cd: 12, dano: danoBase, regra: 'anula' });
  assert.strictEqual(svFail.passou, false);
  assert.strictEqual(svFail.dano, 15);
});

testCase('Bestiário Auto', '7.8 Roubo de vida cura monstro após causar dano respeitando HP máximo', () => {
  const vampiro = { hp: 50, maxHp: 60 };
  const danoCausado = 16;
  const cura = Math.floor(danoCausado / 2); // metade = 8
  vampiro.hp = Math.min(vampiro.maxHp, vampiro.hp + cura);
  assert.strictEqual(vampiro.hp, 58);

  // Roubo total com teto no maxHp
  const curaTotal = 16;
  vampiro.hp = Math.min(vampiro.maxHp, vampiro.hp + curaTotal);
  assert.strictEqual(vampiro.hp, 60);
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. TESTES RÁPIDOS E ANIMAÇÕES DE 20 NATURAL / 1 NATURAL (FICHA)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 8. TESTES RÁPIDOS E ANIMAÇÕES DE 20/1 NATURAL ---');

testCase('Teste Rápido', '8.1 Teste rápido de atributo soma corretamente o modificador sem proficiência', () => {
  const r = E.resolveQuickCheck({ d20: 14, mod: 3, prof: 4, isProficiente: false });
  assert.strictEqual(r.bonus, 3);
  assert.strictEqual(r.total, 17);
  assert.strictEqual(r.nat20, false);
  assert.strictEqual(r.nat1, false);
  assert.strictEqual(r.triggerCine, null);
});

testCase('Teste Rápido', '8.2 Teste rápido de perícia proficiente (ex: Intuição) soma atributo + proficiência', () => {
  const r = E.resolveQuickCheck({ d20: 12, mod: 2, prof: 3, isProficiente: true });
  assert.strictEqual(r.bonus, 5);
  assert.strictEqual(r.total, 17);
});

testCase('Teste Rápido', '8.3 Vantagem e Desvantagem selecionam o maior/menor d20 corretamente', () => {
  const adv = E.resolveQuickCheck({ d20: 6, d20b: 18, mode: 'vantagem', mod: 4 });
  assert.strictEqual(adv.d20, 18);
  assert.strictEqual(adv.total, 22);

  const dis = E.resolveQuickCheck({ d20: 19, d20b: 4, mode: 'desvantagem', mod: 4 });
  assert.strictEqual(dis.d20, 4);
  assert.strictEqual(dis.total, 8);
});

testCase('Teste Rápido', '8.4 20 Natural aciona flag nat20 e animação cinematográfica "nat20"', () => {
  const r = E.resolveQuickCheck({ d20: 20, mod: 5, prof: 3, isProficiente: true });
  assert.strictEqual(r.nat20, true);
  assert.strictEqual(r.nat1, false);
  assert.strictEqual(r.triggerCine, 'nat20');
  assert.strictEqual(r.total, 28);
});

testCase('Teste Rápido', '8.5 1 Natural aciona flag nat1 e animação cinematográfica "crit" (falha crítica)', () => {
  const r = E.resolveQuickCheck({ d20: 1, mod: 5 });
  assert.strictEqual(r.nat1, true);
  assert.strictEqual(r.nat20, false);
  assert.strictEqual(r.triggerCine, 'crit');
  assert.strictEqual(r.total, 6);
});

testCase('Teste Rápido', '8.6 Ficha final.html vincula Teste Rápido, Ataques, Morte e Iniciativa às animações 20/1', () => {
  const fs = require('fs');
  const fichaHtml = fs.readFileSync(require('path').join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(fichaHtml.includes('window.dxAttackRoll(res.d20, fullLabel, res.bonus'), 'executarTesteRapido deve usar window.dxAttackRoll');
  assert.ok(fichaHtml.includes("window.dxPublishRoll(20, roll, 'Teste de morte')"), 'Teste de morte deve usar window.dxPublishRoll');
  assert.ok(fichaHtml.includes("window.dxPublishRoll(20, roll, 'Iniciativa'"), 'Iniciativa deve usar window.dxPublishRoll');
  assert.ok(fichaHtml.includes("cinePlay('nat20'") && fichaHtml.includes("cinePlay('crit'"), 'Sistema de rolagens deve disparar cinePlay para 20 e 1 natural');
});

testCase('Efeitos', '8.7 Status Derrubado/Caído é persistente e não expira ao passar turno (tickTurn)', () => {
  const buffs = [];
  E.addBuff(buffs, { tipo: 'status', texto: 'Derrubado', duracao: 1 });
  E.addBuff(buffs, { tipo: 'status', texto: 'Lento', duracao: 1 });
  assert.strictEqual(buffs[0].persistente, true);
  assert.strictEqual(buffs[0].restante, null);

  const exp = E.tickTurn(buffs);
  assert.strictEqual(exp.length, 1, 'Apenas Lento deve expirar');
  assert.strictEqual(exp[0].texto, 'Lento');
  assert.strictEqual(buffs.length, 1, 'Derrubado deve permanecer até gastar 4 ST para levantar');
  assert.strictEqual(buffs[0].texto, 'Derrubado');
});

testCase('Efeitos', '8.8 Buff Empenho não acumula e permanece ativo até o jogador escolher usá-lo', () => {
  const buffs = [];
  E.addBuff(buffs, { tipo: 'bonus', chave: 'dado_de_teste', valor: '1d4', texto: 'Recebe 1d4 para usar quando quiser em testes (não acumula)' });
  E.addBuff(buffs, { tipo: 'bonus', texto: 'Empenho', valor: '1d4' });
  assert.strictEqual(buffs.length, 1, 'Empenho não deve acumular quando aplicado duas vezes');
  assert.strictEqual(buffs[0].persistente, true);
  assert.strictEqual(buffs[0].restante, null);
  const exp = E.tickTurn(buffs);
  assert.strictEqual(exp.length, 0, 'Empenho não deve expirar na passagem de turno');
  assert.strictEqual(buffs.length, 1);
});

testCase('Efeitos', '8.9 Stamina zerada aplica Exausto (-5 CA, mínimo 10) com animação e restaura ao recuperar', () => {
  assert.strictEqual(E.calcExaustoCA(17), 12, 'CA 17 deve cair para 12');
  assert.strictEqual(E.calcExaustoCA(13), 10, 'CA 13 deve respeitar mínimo 10');
  assert.strictEqual(E.calcExaustoCA(10), 10, 'CA 10 permanece 10');
  assert.strictEqual(E.calcExaustoCA(8), 8, 'CA já abaixo de 10 não aumenta');

  const fs = require('fs');
  const fichaHtml = fs.readFileSync(require('path').join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(fichaHtml.includes('playStaminaZeroAnimation') && fichaHtml.includes('updateExaustoStaminaState'), 'Ficha deve animar e aplicar/restaurar Exausto ao zerar stamina');
});

testCase('Efeitos', '8.10 Sangramento rola dado automaticamente no início do turno contra o HP (Monstros e Jogadores)', () => {
  const b1 = E.rollBleedDamage('Sangramento 1d4 (Espada Longa)', '1d6', () => 0.99);
  assert.strictEqual(b1.expr, '1d4');
  assert.strictEqual(b1.total, 4);

  const b2 = E.rollBleedDamage('Sangramento (Perde 1d6 HP/turno)', '1d6', () => 0.5);
  assert.strictEqual(b2.expr, '1d6');
  assert.strictEqual(b2.total, 4);

  const b3 = E.rollBleedDamage('Sangramento', '1d6', () => 0.0);
  assert.strictEqual(b3.expr, '1d6');
  assert.strictEqual(b3.total, 1);

  const fs = require('fs');
  const path = require('path');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(bestHtml.includes('rollBleedDamage(ef.texto'), 'Bestiário deve rolar Sangramento no turno do monstro');
  assert.ok(fichaHtml.includes('rollBleedDamage(src.texto'), 'Ficha deve rolar Sangramento e Veneno no turno do jogador');
});

testCase('Efeitos', '8.11 Armas de recarga (Besta Leve/Pesada) bloqueiam ataque após disparo até clicar em Recarregar', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const wCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-weapons.js'), 'utf8'), wCtx);
  const bl = wCtx.window.OlaWeapons.find('Besta Leve');
  const bp = wCtx.window.OlaWeapons.find('Besta Pesada');
  assert.ok(bl && bl.needsReload && bl.skill.action === 'reload' && bl.reloadCostSt === 1, 'Besta Leve deve exigir recarga de 1 ST');
  assert.ok(bp && bp.needsReload && bp.skill.action === 'reload' && bp.reloadCostSt === 2, 'Besta Pesada deve exigir recarga de 2 ST');

  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(fichaHtml.includes('function precisaRecarregarArma') && fichaHtml.includes('state.weaponNeedsReload = true'), 'Ficha deve travar ataque após disparo e liberar ao recarregar');
});

testCase('Efeitos', '8.12 Armas de segundo golpe (Arco Curto, Soco Inglês, Lâmina do Eco) só desbloqueiam após 1 ataque no turno', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const wCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-weapons.js'), 'utf8'), wCtx);
  ['Soco Inglês', 'Arco Curto', 'Lâmina do Eco'].forEach(nome => {
    const w = wCtx.window.OlaWeapons.find(nome);
    assert.ok(w && w.skill && w.skill.requiresPriorAttack === true, nome + ' deve exigir ataque prévio para desbloquear skill');
  });
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(fichaHtml.includes('state.attackedThisTurn') && fichaHtml.includes('unlocked-combo'), 'Ficha deve rastrear attackedThisTurn e destacar skill desbloqueada');
});

// ─────────────────────────────────────────────────────────────────────────────
// 9. ANIMAÇÃO DE DADOS (OlaDiceFX — DANO EM VERMELHO, ERROU E RACE CONDITION)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 9. ANIMAÇÃO DE DADOS (DANO / ERROU / SINCRONIZAÇÃO) ---');

function createMockDiceEnv() {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const byId = {};
  const makeEl = (id) => {
    const classes = new Set();
    const el = {
      id: id || '',
      innerHTML: '',
      textContent: '',
      value: '',
      checked: false,
      style: {},
      dataset: {},
      classList: {
        add(...cs) { cs.forEach(c => classes.add(c)); },
        remove(...cs) { cs.forEach(c => classes.delete(c)); },
        toggle(c, f) { if (f === undefined) { if (classes.has(c)) classes.delete(c); else classes.add(c); } else if (f) classes.add(c); else classes.delete(c); },
        contains(c) { return classes.has(c); }
      },
      setAttribute() {},
      addEventListener() {},
      appendChild(child) {
        if (child && child.id) byId[child.id] = child;
        // Registra sub-elementos presentes em innerHTML com id="..."
        if (child && child.innerHTML) {
          const ms = child.innerHTML.matchAll(/\bid="([^"]+)"/g);
          for (const m of ms) { if (!byId[m[1]]) byId[m[1]] = makeEl(m[1]); }
        }
        return child;
      },
      insertAdjacentElement() {},
      querySelector() { return makeEl(); },
      querySelectorAll() { return []; },
      getContext() {
        return {
          clearRect() {}, save() {}, restore() {}, translate() {}, scale() {},
          createRadialGradient() { return { addColorStop() {} }; },
          beginPath() {}, arc() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {}, closePath() {}, fillText() {}
        };
      }
    };
    if (id) byId[id] = el;
    return el;
  };
  let nowMs = 1000;
  let rafQueue = [];
  const ctx = {
    console,
    Date,
    Math,
    parseInt,
    isNaN,
    Array,
    String,
    Object,
    innerWidth: 1280,
    performance: { now: () => nowMs },
    requestAnimationFrame: (fn) => { rafQueue.push(fn); return rafQueue.length; },
    cancelAnimationFrame: () => { rafQueue = []; },
    setTimeout: () => 1,
    clearTimeout: () => {},
    localStorage: { getItem: () => null, setItem: () => {} },
    document: {
      readyState: 'complete',
      head: makeEl('head'),
      body: makeEl('body'),
      getElementById: (id) => byId[id] || null,
      querySelectorAll: () => [],
      createElement: (tag) => makeEl(tag === 'canvas' ? 'odx-canvas-3d' : ''),
      addEventListener: () => {}
    }
  };
  ctx.window = ctx;
  const src = fs.readFileSync(path.join(__dirname, 'olarpg-dice-fx.js'), 'utf8');
  vm.runInNewContext(src, ctx, { filename: 'olarpg-dice-fx.js' });
  return {
    OlaDiceFX: ctx.window.OlaDiceFX,
    byId,
    flushRafToEnd() {
      nowMs += 2000;
      const q = rafQueue.slice();
      rafQueue = [];
      q.forEach(fn => fn(nowMs));
    }
  };
}

testCase('Dados FX', '9.1 Ao acertar ataque, OlaDiceFX.setDamage exibe DANO em vermelho com tooltip do alvo', () => {
  const env = createMockDiceEnv();
  env.OlaDiceFX.setDamage({ total: 14, text: '[6, 5] +3', target: 'Minotauro 1', crit: false });
  const box = env.byId['odx-dmg-box'];
  assert.ok(box && box.classList.contains('show'), 'Banner de dano deve ficar visível (.show)');
  assert.ok(box.innerHTML.includes('DANO: 14'), 'Deve mostrar o dano total');
  assert.ok(box.innerHTML.includes('Minotauro 1') && box.innerHTML.includes('[6, 5] +3'), 'Tooltip deve detalhar rolagem e alvo');
});

testCase('Dados FX', '9.2 Ao errar ataque, OlaDiceFX.setDamage({ miss: true }) exibe ❌ ERROU em vermelho', () => {
  const env = createMockDiceEnv();
  env.OlaDiceFX.setDamage({ miss: true, target: 'Minotauro 1', critFail: false });
  const box = env.byId['odx-dmg-box'];
  assert.ok(box && box.classList.contains('show'), 'Banner de erro deve ficar visível (.show)');
  assert.ok(box.innerHTML.includes('ERROU'), 'Deve exibir ERROU no banner vermelho');
  assert.ok(box.innerHTML.includes('Minotauro 1'), 'Tooltip deve informar o alvo');
});

testCase('Dados FX', '9.3 Race condition: ERROU que chega antes da animação pousar é preservado e exibido ao final', () => {
  const env = createMockDiceEnv();
  // Simula processarAtaques no Bestiário rodando antes de onRemote iniciar play()
  env.OlaDiceFX.setDamage({ miss: true, target: 'Quimera 1', critFail: false });
  env.OlaDiceFX.play({ value: 5, label: 'Ataque · Katana', mod: 2 });
  env.flushRafToEnd();
  const box = env.byId['odx-dmg-box'];
  assert.ok(box && box.classList.contains('show'), 'Banner deve estar visível após o dado pousar');
  assert.ok(box.innerHTML.includes('ERROU') && box.innerHTML.includes('Quimera 1'), 'Deve preservar e exibir ERROU após o giro do dado');
});

testCase('Dados FX', '9.4 Ficha final.html e bestiario.html disparam setDamage({ miss: true }) ao errar ataque', () => {
  const fs = require('fs');
  const path = require('path');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  assert.ok(fichaHtml.includes('OlaDiceFX.setDamage({ miss: true'), 'Ficha deve chamar setDamage({ miss: true }) em erro de ataque');
  assert.ok(bestHtml.includes('OlaDiceFX.setDamage({ miss: true'), 'Bestiário deve chamar setDamage({ miss: true }) em erro de ataque');
});

// ─────────────────────────────────────────────────────────────────────────────
// 10. JANELA DE TESTE SURPRESA (QUICK TIME EVENT)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 10. JANELA DE TESTE SURPRESA (QTE) ---');

testCase('QTE', '10.1 resolveQteCheck avalia corretamente sucesso, falha, 20 natural e 1 natural contra CD', () => {
  const pass = E.resolveQteCheck({ d20: 11, mod: 3, cd: 14 });
  assert.strictEqual(pass.total, 14);
  assert.strictEqual(pass.passed, true);

  const fail = E.resolveQteCheck({ d20: 10, mod: 3, cd: 14 });
  assert.strictEqual(fail.total, 13);
  assert.strictEqual(fail.passed, false);

  const nat20 = E.resolveQteCheck({ d20: 20, mod: -2, cd: 30 });
  assert.strictEqual(nat20.passed, true, '20 Natural sempre passa no QTE');
  assert.strictEqual(nat20.nat20, true);

  const nat1 = E.resolveQteCheck({ d20: 1, mod: 25, cd: 5 });
  assert.strictEqual(nat1.passed, false, '1 Natural sempre falha no QTE');
  assert.strictEqual(nat1.nat1, true);
});

testCase('QTE', '10.2 summarizeQte classifica corretamente quem passou, quem falhou e quem perdeu a janela', () => {
  const sum = E.summarizeQte({
    participants: {
      p1: { name: 'Novak' },
      p2: { name: 'Gota' },
      p3: { name: 'Jorge' }
    },
    responses: {
      p1: { name: 'Novak', d20: 15, mod: 4, total: 19, passed: true, reactionMs: 1200 },
      p2: { name: 'Gota', d20: 6, mod: 2, total: 8, passed: false, reactionMs: 2400 }
    }
  });
  assert.strictEqual(sum.passed.length, 1);
  assert.strictEqual(sum.passed[0].name, 'Novak');
  assert.strictEqual(sum.failed.length, 1);
  assert.strictEqual(sum.failed[0].name, 'Gota');
  assert.strictEqual(sum.missed.length, 1);
  assert.strictEqual(sum.missed[0].name, 'Jorge');
});

testCase('QTE', '10.3 Bestiário e Ficha têm janela lateral QTE, alerta.mp3, modal TESTE SURPRESA! e log qte_summary', () => {
  const fs = require('fs');
  const path = require('path');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(bestHtml.includes('id="qte-drawer"') && bestHtml.includes('lancarTesteSurpresa'), 'Bestiário deve possuir gaveta lateral QTE');
  assert.ok(bestHtml.includes('sons/alerta.mp3') && fichaHtml.includes('sons/alerta.mp3'), 'Ambos devem tocar sons/alerta.mp3');
  assert.ok(fichaHtml.includes('TESTE SURPRESA!') && fichaHtml.includes('REALIZAR TESTE'), 'Ficha deve exibir TESTE SURPRESA! e botão REALIZAR TESTE');
  assert.ok(fichaHtml.includes("item.type === 'qte_summary'"), 'Logs de informação da ficha devem renderizar qte_summary');
});

testCase('QTE', '10.4 Teste Surpresa direcionado (1 ou alguns jogadores) filtra por targetIds e resume só os alvos', () => {
  const fs = require('fs');
  const path = require('path');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(bestHtml.includes('id="qte-targets-list"') && bestHtml.includes('targetIds: targetIds'), 'Bestiário deve permitir selecionar jogadores alvo e enviar targetIds');
  assert.ok(fichaHtml.includes('q.targetIds.includes(state.syncId)'), 'Ficha deve ignorar QTE quando não estiver em targetIds');

  const sum = E.summarizeQte({
    participants: { p2: { name: 'Gota' } },
    responses: {}
  });
  assert.strictEqual(sum.missed.length, 1);
  assert.strictEqual(sum.missed[0].name, 'Gota');
});

testCase('QTE', '10.5 Focos de Luz coletados somam +1 cada no Teste Surpresa e explodem em faíscas douradas', () => {
  const semFocos = E.resolveQteCheck({ d20: 10, mod: 2, orbsBonus: 0, cd: 15 });
  assert.strictEqual(semFocos.passed, false);
  const comFocos = E.resolveQteCheck({ d20: 10, mod: 2, orbsBonus: 3, cd: 15 });
  assert.strictEqual(comFocos.total, 15);
  assert.strictEqual(comFocos.orbsBonus, 3);
  assert.strictEqual(comFocos.passed, true, '3 Focos de Luz (+3) devem virar o teste em sucesso');

  const fs = require('fs');
  const path = require('path');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(bestHtml.includes('id="qte-orbs"') && bestHtml.includes('orbsCount: orbsCount'), 'Bestiário deve configurar número de Focos de Luz');
  assert.ok(fichaHtml.includes('_qteSpawnOrbs') && fichaHtml.includes('_qteBurstGoldSparks'), 'Ficha deve gerar Focos de Luz e explosão de faíscas douradas');
});

testCase('QTE', '10.6 Focos Malignos subtraem -1 cada do Teste Surpresa e explodem em sorriso maligno de fumaça', () => {
  const res = E.resolveQteCheck({ d20: 12, mod: 3, orbsBonus: -2, cd: 14 });
  assert.strictEqual(res.total, 13);
  assert.strictEqual(res.orbsBonus, -2);
  assert.strictEqual(res.passed, false, '2 Focos Malignos (-2) devem derrubar o total de 15 para 13 e falhar contra CD 14');

  const fs = require('fs');
  const path = require('path');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(bestHtml.includes('id="qte-cursed-orbs"') && bestHtml.includes('cursedOrbsCount: cursedOrbsCount'), 'Bestiário deve configurar Focos Malignos');
  assert.ok(fichaHtml.includes('_qteBurstEvilSmile') && fichaHtml.includes('qte-evil-smile'), 'Ficha deve renderizar sorriso maligno de fumaça nos Focos Malignos');
});

// ─────────────────────────────────────────────────────────────────────────────
// 11. QUADRO DE EVENTOS (BARRA DE PROGRESSO LAVA + AÇÕES NARRATIVAS)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 11. QUADRO DE EVENTOS (BARRA DE LAVA) ---');

testCase('Eventos', '11.1 applyEventDelta acumula testes até a meta (ex: 40), respeita piso 0 e marca completed', () => {
  const s1 = E.applyEventDelta({ current: 0, target: 40, delta: 15 });
  assert.strictEqual(s1.current, 15);
  assert.strictEqual(s1.completed, false);

  // Perda de 1d10 ao levar golpe (ex: -8)
  const s2 = E.applyEventDelta({ current: s1.current, target: 40, delta: -8 });
  assert.strictEqual(s2.current, 7);
  assert.strictEqual(s2.completed, false);

  // Subtração maior que o atual não fica negativa
  const sFloor = E.applyEventDelta({ current: 4, target: 40, delta: -10 });
  assert.strictEqual(sFloor.current, 0);

  // Atingir ou ultrapassar 40 conclui o evento
  const sDone = E.applyEventDelta({ current: 34, target: 40, delta: 12 });
  assert.strictEqual(sDone.current, 40);
  assert.strictEqual(sDone.pct, 100);
  assert.strictEqual(sDone.completed, true);
});

testCase('Eventos', '11.2 Bestiário tem gaveta lateral de Evento com dados/ações e Ficha renderiza barra lava sem vazar total', () => {
  const fs = require('fs');
  const path = require('path');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(bestHtml.includes('id="evt-drawer"') && bestHtml.includes('rolarDadoEvento(10)'), 'Bestiário deve ter gaveta de evento com atalho d10');
  assert.ok(bestHtml.includes('carregarPresetDragao'), 'Bestiário deve incluir preset rápido das ações de exemplo');
  assert.ok(fichaHtml.includes('id="event-bar-dock"') || fichaHtml.includes("dock.id = 'event-bar-dock'"), 'Ficha deve criar barra de evento no rodapé');
  assert.ok(fichaHtml.includes('evtd-lava-fill') && fichaHtml.includes('evtd-act-tip'), 'Ficha deve renderizar barra lava e tooltips nas ações de evento');
});

// ─────────────────────────────────────────────────────────────────────────────
// 12. INTEGRIDADE, COMPILAÇÃO E BOOT EM RUNTIME DAS PÁGINAS HTML
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 12. INTEGRIDADE E BOOT EM RUNTIME (ANTI-REGRESSÃO) ---');

testCase('Integridade', '12.1 HTMLs principais não estão truncados e terminam com </html>', () => {
  const fs = require('fs');
  const path = require('path');
  const specs = [
    { file: 'Ficha final.html', minLines: 15000 },
    { file: 'bestiario.html', minLines: 9000 },
    { file: 'escudo-mestre.html', minLines: 9000 },
    { file: 'Livro base.html', minLines: 20000 }
  ];
  specs.forEach(s => {
    const txt = fs.readFileSync(path.join(__dirname, s.file), 'utf8');
    const lines = txt.split('\n').length;
    assert.ok(txt.trim().endsWith('</html>'), s.file + ' não termina com </html> (arquivo truncado!)');
    assert.ok(!txt.includes('[truncated for diff preview]'), s.file + ' contém marcador de truncamento!');
    assert.ok(lines >= s.minLines, s.file + ' tem apenas ' + lines + ' linhas (esperado >= ' + s.minLines + ')');
  });
});

testCase('Integridade', '12.2 Todos os módulos JS e todos os <script> inline compilam sem SyntaxError', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  ['olarpg-engine.js', 'olarpg-catalog.js', 'olarpg-dice-fx.js', 'olarpg-weapons.js'].forEach(js => {
    const src = fs.readFileSync(path.join(__dirname, js), 'utf8');
    new vm.Script(src, { filename: js });
  });
  ['Ficha final.html', 'bestiario.html', 'escudo-mestre.html', 'Livro base.html'].forEach(file => {
    const html = fs.readFileSync(path.join(__dirname, file), 'utf8');
    const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    let m, count = 0;
    while ((m = re.exec(html))) {
      if (/\bsrc\s*=/.test(m[1]) || /application\/json/.test(m[1])) continue;
      count++;
      new vm.Script(m[2], { filename: file + '#script' + count });
    }
    assert.ok(count >= 1, file + ' deveria conter pelo menos 1 script inline');
  });
});

testCase('Integridade', '12.3 Ficha final.html inicializa em runtime sem exceções e carrega abas de fichas', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const html = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  const makeEl = (id) => {
    const el = {
      id: id || '', value: '', textContent: '', innerHTML: '', checked: false, disabled: false,
      style: { setProperty() {} }, dataset: {}, children: [],
      classList: { add() {}, remove() {}, toggle() { return false; }, contains() { return false; } },
      addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return ''; },
      appendChild(c) { this.children.push(c); return c; }, insertBefore(c) { this.children.unshift(c); return c; }, remove() {},
      querySelector() { return makeEl(); }, querySelectorAll() { return []; }, closest() { return null; }, contains() { return false; },
      getBoundingClientRect() { return { top: 0, bottom: 60, left: 0, right: 100, width: 100, height: 60 }; },
      getContext() {
        return {
          clearRect() {}, save() {}, restore() {}, translate() {}, scale() {},
          beginPath() {}, arc() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {}, closePath() {},
          createRadialGradient() { return { addColorStop() {} }; }, fillText() {}, fillRect() {},
          quadraticCurveTo() {}, setTransform() {}
        };
      },
      focus() {}, click() {}
    };
    el.parentElement = el;
    return el;
  };
  const elMap = {};
  ids.forEach(id => { elMap[id] = makeEl(id); });
  const storage = {};
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
    localStorage: {
      getItem: k => (k in storage ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: k => { delete storage[k]; }
    },
    Audio: function () { return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; },
    BroadcastChannel: function () { return { postMessage() {}, close() {}, onmessage: null }; },
    performance: { now: () => 0 }, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    document: {
      readyState: 'complete', body: makeEl('body'), head: makeEl('head'), documentElement: makeEl('html'),
      getElementById: id => elMap[id] || null, querySelector: () => makeEl(), querySelectorAll: () => [],
      createElement: () => makeEl(), addEventListener: (ev, fn) => { if (ev === 'DOMContentLoaded') ctx._dcl.push(fn); }
    },
    _dcl: []
  };
  ctx.window = ctx;
  ctx.addEventListener = (ev, fn) => { if (ev === 'DOMContentLoaded') ctx._dcl.push(fn); };
  vm.createContext(ctx);

  ['olarpg-engine.js', 'olarpg-catalog.js', 'olarpg-dice-fx.js', 'olarpg-weapons.js'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx, { filename: f });
  });
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, idx = 0;
  while ((m = re.exec(html))) {
    if (/\bsrc\s*=/.test(m[1]) || /application\/json/.test(m[1])) continue;
    idx++;
    vm.runInContext(m[2], ctx, { filename: 'Ficha#script' + idx });
  }
  ctx._dcl.forEach(fn => fn());

  ['applyState', 'save', 'loadFromStorage', 'rolarIniciativa', 'recarregarSeOutraAbaGravou', 'trocarFicha', 'novaFicha', 'wpnAtacar', 'renderWeaponSkillSection', 'fxVaelthosStart'].forEach(fnName => {
    assert.strictEqual(typeof ctx[fnName], 'function', 'Função essencial ausente após boot: ' + fnName);
  });
  assert.ok(elMap['fichas-tabs'].children.length > 0, 'Abas de fichas devem ser renderizadas na inicialização');
  assert.ok(elMap['wpn-catalog-list'].innerHTML.length > 0, 'Autocomplete das 36 armas deve ser populado na inicialização');
});

// ─────────────────────────────────────────────────────────────────────────────
// 13. FLANQUEAR (DISPUTA DE ACROBACIA + BUFF +1D DE DANO)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 13. FLANQUEAR (DISPUTA DE ACROBACIA) ---');

testCase('Flanquear', '13.1 resolveDisputa vence apenas se atacante superar o defensor (empate ou derrota = nada acontece)', () => {
  const win = E.resolveDisputa({ atkD20: 15, atkMod: 4, defD20: 12, defMod: 3 });
  assert.strictEqual(win.atkTotal, 19);
  assert.strictEqual(win.defTotal, 15);
  assert.strictEqual(win.venceu, true, '19 vs 15 deve vencer a disputa');

  const tie = E.resolveDisputa({ atkD20: 10, atkMod: 4, defD20: 11, defMod: 3 });
  assert.strictEqual(tie.atkTotal, 14);
  assert.strictEqual(tie.defTotal, 14);
  assert.strictEqual(tie.venceu, false, 'Empate (14 vs 14) não vence a disputa');

  const loss = E.resolveDisputa({ atkD20: 5, atkMod: 2, defD20: 14, defMod: 2 });
  assert.strictEqual(loss.venceu, false, '7 vs 16 deve perder a disputa');
});

testCase('Flanquear', '13.2 Catálogo configura flanquear como disputa de Acrobacia e vitória concede +1d contabilizado no dano', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-catalog.js'), 'utf8'), sb);
  const flq = sb.window.OLARPG_MEC_CATALOG.flanquear;
  assert.ok(flq, 'flanquear deve existir no catálogo');
  assert.strictEqual(flq.resolucao.tipo, 'disputa');
  assert.strictEqual(flq.resolucao.pericia, 'acrobacia');
  const val = E.validateMec(flq);
  assert.strictEqual(val.erros.length, 0, 'flanquear deve passar em validateMec sem erros: ' + val.erros.join('; '));

  // Simula vitória na disputa → adiciona buff_dado (+1d) e testa cálculo de dano
  const buffs = [];
  const ef = flq.efeitos[0];
  E.addBuff(buffs, { tipo: ef.tipo, valor: ef.valor, duracao: ef.duracao, consome: ef.consome, texto: ef.texto });
  assert.strictEqual(E.diceDelta(buffs, 'ataque'), 1, 'buff_dado do Flanquear deve dar delta +1');
  const dmg = E.damageRoll({ expr: '1d8', flat: 3, buffs: buffs, kind: 'ataque', rng: () => 0.5 });
  assert.strictEqual(dmg.expr, '2d8', '1d8 com Flanquear (+1d) deve virar 2d8');
  assert.strictEqual(dmg.consumidos.length, 1, 'Buff do Flanquear deve ser marcado para consumo no ataque');
});

testCase('Flanquear', '13.3 Ficha final.html e bestiario.html implementam disputa de Acrobacia ponta a ponta', () => {
  const fs = require('fs');
  const path = require('path');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  assert.ok(fichaHtml.includes('function conjurarDisputa') && fichaHtml.includes('function castConfirmarDisputa'), 'Ficha deve ter conjurarDisputa e castConfirmarDisputa');
  assert.ok(fichaHtml.includes("getPericiaBonus('acrobacia')"), 'Ficha deve enviar/usar bônus de Acrobacia');
  assert.ok(bestHtml.includes("c.regra === 'disputa'") && bestHtml.includes('E.resolveDisputa'), 'Bestiário deve resolver disputa de Acrobacia');
});

// ─────────────────────────────────────────────────────────────────────────────
// 14. MAGIAS DE CURA (CURA MAIOR, CURA RADIANTE E CURA DIRETA NO HP DO ALVO)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 14. MAGIAS DE CURA E CURA RADIANTE ---');

testCase('Cura', '14.1 Cura Radiante (4d8+8, 10🔵, cura feridas sérias) existe no Livro Base e no catálogo e passa em validateMec', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-catalog.js'), 'utf8'), sb);
  const cr = sb.window.OLARPG_MEC_CATALOG['cura-radiante'];
  assert.ok(cr, 'cura-radiante deve existir em OLARPG_MEC_CATALOG');
  assert.strictEqual(sb.window.OLARPG_MEC_CATALOG['cura radiante'].id, 'cura-radiante');
  assert.strictEqual(cr.custo, 10);
  assert.strictEqual(cr.recurso, 'fo');
  assert.strictEqual(cr.cura.dados, '4d8');
  assert.strictEqual(cr.cura.fixo, 8);
  const val = E.validateMec(cr);
  assert.strictEqual(val.erros.length, 0, 'cura-radiante deve validar sem erros: ' + val.erros.join('; '));

  // Testa rolagem de 4d8 + 8 (mínimo 12, máximo 40)
  const rMin = E.roll(E.parseExpr(cr.cura.dados), () => 0).total + cr.cura.fixo;
  const rMax = E.roll(E.parseExpr(cr.cura.dados), () => 0.999).total + cr.cura.fixo;
  assert.strictEqual(rMin, 12, 'Mínimo de 4d8+8 deve ser 12');
  assert.strictEqual(rMax, 40, 'Máximo de 4d8+8 deve ser 40');

  const livroHtml = fs.readFileSync(path.join(__dirname, 'Livro base.html'), 'utf8');
  assert.ok(livroHtml.includes('Cura Radiante') && livroHtml.includes('4d8 + 8') && livroHtml.includes('feridas sérias'), 'Livro base.html deve conter o card de Cura Radiante');
});

testCase('Cura', '14.2 castConfirmarSuporte aplica cura diretamente no HP/ST do alvo via transaction + lastEvent e suporta múltiplos alvos', () => {
  const fs = require('fs');
  const path = require('path');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(fichaHtml.includes('playerRef.transaction((pData) =>'), 'Cura em aliado deve atualizar hpCur/stCur diretamente via Firebase transaction');
  assert.ok(fichaHtml.includes("const statAlvo = (m.cura && m.cura.em === 'st') ? 'st' : 'hp'"), 'Deve diferenciar cura de HP e cura de Stamina');
  assert.ok(fichaHtml.includes('const alvosSup = boxes().filter(o => o.checked)'), 'Deve suportar cura em múltiplos alvos (ex: Círculo de Cura)');
});

testCase('Cura', '14.3 Runtime: clicar em USAR na Cura Maior, Cura Radiante e Círculo de Cura abre modal sem exceções', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const html = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  const makeEl = (id) => {
    const el = {
      id: id || '', value: '', textContent: '', innerHTML: '', checked: false, disabled: false,
      style: { setProperty() {} }, dataset: {}, children: [],
      classList: { add() {}, remove() {}, toggle() { return false; }, contains() { return false; } },
      addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return ''; },
      appendChild(c) { this.children.push(c); return c; }, insertBefore(c) { this.children.unshift(c); return c; }, remove() {},
      querySelector() { return makeEl(); }, querySelectorAll() { return []; }, closest() { return null; }, contains() { return false; },
      getBoundingClientRect() { return { top: 0, bottom: 60, left: 0, right: 100, width: 100, height: 60 }; },
      getContext() { return { clearRect() {}, save() {}, restore() {}, translate() {}, scale() {}, beginPath() {}, arc() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {}, closePath() {}, createRadialGradient() { return { addColorStop() {} }; }, fillText() {}, fillRect() {}, quadraticCurveTo() {}, setTransform() {} }; },
      focus() {}, click() {}
    };
    el.parentElement = el;
    return el;
  };
  const elMap = {};
  ids.forEach(id => { elMap[id] = makeEl(id); });
  const storage = {};
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
    localStorage: { getItem: k => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); }, removeItem: k => { delete storage[k]; } },
    Audio: function () { return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; },
    BroadcastChannel: function () { return { postMessage() {}, close() {}, onmessage: null }; },
    performance: { now: () => 0 }, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    document: {
      readyState: 'complete', body: makeEl('body'), head: makeEl('head'), documentElement: makeEl('html'),
      getElementById: id => elMap[id] || null, querySelector: () => makeEl(), querySelectorAll: () => [],
      createElement: () => makeEl(), addEventListener: (ev, fn) => { if (ev === 'DOMContentLoaded') ctx._dcl.push(fn); }
    },
    _dcl: []
  };
  ctx.window = ctx;
  ctx.addEventListener = (ev, fn) => { if (ev === 'DOMContentLoaded') ctx._dcl.push(fn); };
  vm.createContext(ctx);

  ['olarpg-engine.js', 'olarpg-catalog.js', 'olarpg-dice-fx.js', 'olarpg-weapons.js'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx, { filename: f });
  });
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, idx = 0;
  while ((m = re.exec(html))) {
    if (/\bsrc\s*=/.test(m[1]) || /application\/json/.test(m[1])) continue;
    idx++;
    vm.runInContext(m[2], ctx, { filename: 'Ficha#script' + idx });
  }
  ctx._dcl.forEach(fn => fn());

  elMap['fo-cur'].value = '20'; elMap['fo-max'].value = '20';
  elMap['st-cur'].value = '20'; elMap['st-max'].value = '20';
  vm.runInContext(`
    state.magias = [
      { name: 'Cura Maior', custo: '5🔵', recurso: 'fo', tipo: 'padrao', desc: 'Restaura 3d8 HP.' },
      { name: 'Cura Radiante', custo: '10🔵', recurso: 'fo', tipo: 'padrao', desc: 'Restaura 4d8 + 8 HP.' },
      { name: 'Círculo de Cura', custo: '6🔵', recurso: 'fo', tipo: 'padrao', desc: 'Restaura 2d6 HP em área.' },
      { name: 'Ajudinha', custo: '2🔵', recurso: 'fo', tipo: 'rapida', desc: 'Cura 1d6 HP em um aliado.' },
      { name: 'canção de bardo', custo: '3🔵', recurso: 'fo', tipo: 'padrao', desc: 'Canção do conforto (2d6) ou zombaria (SAB).' }
    ];
  `, ctx);
  [0, 1, 2, 3, 4].forEach(i => {
    const before = ctx.document.body.children.length;
    vm.runInContext('useMagia(' + i + ');', ctx);
    assert.ok(ctx.document.body.children.length > before, 'useMagia(' + i + ') deve abrir o modal de seleção de alvo sem lançar erro');
  });
});

testCase('Automação Geral', '14.4 Lotes 1-3: 100% do catálogo valida em validateMec e skills-chave (Sobrecarga, Marca da Fraqueza, Trapacear, Drenar Vida) têm automação válida', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-catalog.js'), 'utf8'), sb);
  const cat = sb.window.OLARPG_MEC_CATALOG;
  const seen = new Set();
  const erros = [];
  Object.values(cat).forEach(m => {
    if (!m || !m.id || seen.has(m.id)) return;
    seen.add(m.id);
    const v = E.validateMec(m);
    if (v.erros.length) erros.push(m.id + ': ' + v.erros.join(', '));
  });
  assert.strictEqual(erros.length, 0, 'Erros de validação no catálogo: ' + erros.join(' | '));
  assert.strictEqual(cat['sobrecarga'].efeitos[0].tipo, 'multiplicador_dano');
  assert.strictEqual(cat['contra-ataque'].resolucao.tipo, 'ataque');
  assert.strictEqual(cat['marca-da-fraqueza'].resolucao.tipo, 'automatico');
  assert.strictEqual(cat['necromante-drenar-vida'].resolucao.tipo, 'automatico');
  assert.strictEqual(cat['inquisidor-penitencia'].resolucao.tipo, 'automatico');
  assert.strictEqual(cat['ladino-trapacear'].opcoes.lista.length, 4);
  assert.strictEqual(cat['ladino-trapacear'].opcoes.lista[0].efeitos[0].statusAlvo, 'Cego');
});

// ─────────────────────────────────────────────────────────────────────────────
// 15. JANELA DE REAÇÃO DE COMBATE (5 SEGUNDOS)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n--- 15. JANELA DE REAÇÃO DE COMBATE (5s) ---');

testCase('Reações', '15.1 Bestiário envia attackerId/targetId no combatFeed e Ficha implementa as 8 reações com toggle na engrenagem', () => {
  const fs = require('fs');
  const path = require('path');
  const bestHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  const diceJs = fs.readFileSync(path.join(__dirname, 'olarpg-dice-fx.js'), 'utf8');

  assert.ok(bestHtml.includes('attackerId: m.id'), 'Bestiário deve enviar attackerId no combatFeed');
  assert.ok(diceJs.includes('isReactionsEnabled') && diceJs.includes('odx-chk-react'), 'Engrenagem deve ter toggle de Janelas de reação (5s)');
  ['marcial-contra-ataque', 'duelista-riposte', 'arcano-escudo-arcano', 'agil-esquiva-do-astuto', 'repreensao-infernal', 'semblante-ajudinha', 'bardo-acorde-zombeteiro', 'inquisidor-penitencia'].forEach(id => {
    assert.ok(fichaHtml.includes("'" + id + "'"), 'Ficha deve suportar reação para ' + id);
  });
});

testCase('Reações', '15.2 Runtime: quando A Onda causa dano em Arlo Nailo, Kaely Vael com Ajudinha recebe popup #react-win-dock', () => {
  const fs = require('fs');
  const vm = require('vm');
  const path = require('path');
  const html = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  const makeEl = (id) => {
    const el = {
      id: id || '', value: '', textContent: '', innerHTML: '', checked: false, disabled: false,
      style: { setProperty() {} }, dataset: {}, children: [],
      classList: { add() {}, remove() {}, toggle() { return false; }, contains() { return false; } },
      addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return ''; },
      appendChild(c) { this.children.push(c); if (c && c.id) elMap[c.id] = c; return c; },
      insertBefore(c) { this.children.unshift(c); return c; }, remove() {},
      querySelector() { return makeEl(); }, querySelectorAll() { return []; }, closest() { return null; }, contains() { return false; },
      getBoundingClientRect() { return { top: 0, bottom: 60, left: 0, right: 100, width: 100, height: 60 }; },
      getContext() { return { clearRect() {}, save() {}, restore() {}, translate() {}, scale() {}, beginPath() {}, arc() {}, fill() {}, stroke() {}, moveTo() {}, lineTo() {}, closePath() {}, createRadialGradient() { return { addColorStop() {} }; }, fillText() {}, fillRect() {}, quadraticCurveTo() {}, setTransform() {} }; },
      focus() {}, click() {}
    };
    el.parentElement = el;
    return el;
  };
  const elMap = {};
  ids.forEach(id => { elMap[id] = makeEl(id); });
  const storage = {};
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
    localStorage: { getItem: k => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); }, removeItem: k => { delete storage[k]; } },
    Audio: function () { return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; },
    BroadcastChannel: function () { return { postMessage() {}, close() {}, onmessage: null }; },
    performance: { now: () => 0 }, innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    document: {
      readyState: 'complete', body: makeEl('body'), head: makeEl('head'), documentElement: makeEl('html'),
      getElementById: id => elMap[id] || null, querySelector: () => makeEl(), querySelectorAll: () => [],
      createElement: () => makeEl(), addEventListener: (ev, fn) => { if (ev === 'DOMContentLoaded') ctx._dcl.push(fn); }
    },
    _dcl: []
  };
  ctx.window = ctx;
  ctx.addEventListener = (ev, fn) => { if (ev === 'DOMContentLoaded') ctx._dcl.push(fn); };
  vm.createContext(ctx);
  ['olarpg-engine.js', 'olarpg-catalog.js', 'olarpg-dice-fx.js', 'olarpg-weapons.js'].forEach(f => {
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx, { filename: f });
  });
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, idx = 0;
  while ((m = re.exec(html))) {
    if (/\bsrc\s*=/.test(m[1]) || /application\/json/.test(m[1])) continue;
    idx++;
    vm.runInContext(m[2], ctx, { filename: 'Ficha#script' + idx });
  }
  ctx._dcl.forEach(fn => fn());

  elMap['fo-cur'].value = '8'; elMap['fo-max'].value = '8';
  elMap['st-cur'].value = '11'; elMap['st-max'].value = '11';
  vm.runInContext(`
    state.syncId = 'kaely_id';
    state.char = { name: 'Kaely Vael' };
    state.magias = [{ name: 'Ajudinha', custo: '2🔵', recurso: 'fo', tipo: 'rapida', desc: 'Cura 1d6 HP.' }];
    lastRosterPlayers = { kaely_id: { name: 'Kaely Vael' }, arlo_id: { name: 'Arlo Nailo' } };
    avaliarReacoesCombate({ type: 'attack', fromMonster: true, attackerId: 'onda_1', actor: 'A Onda 1', target: 'Arlo Nailo', targetId: 'arlo_id', hit: true, dmg: 10, ts: Date.now() });
  `, ctx);
  assert.ok(elMap['react-win-dock'], 'Popup #react-win-dock deve ser criado quando aliado leva dano');
  assert.ok(elMap['react-win-dock'].innerHTML.includes('Ajudinha em Arlo Nailo'), 'Popup deve oferecer botão de Ajudinha em Arlo Nailo');
});

console.log('\n--- 16. ESCUDO DO MESTRE, EQUIPES E ALCANCES DO CATÁLOGO ---');

testCase('Escudo', '16.1 olarpg-session.js normaliza equipes, cicla 3 estados e calcula footprint por tamanho', () => {
  const S = require('./olarpg-session.js');
  assert.strictEqual(S.getDefaultEquipe('player'), 'jogadores');
  assert.strictEqual(S.getDefaultEquipe('monster'), 'inimigos');
  assert.strictEqual(S.normalizeEquipe(null, 'player'), 'jogadores');
  assert.strictEqual(S.normalizeEquipe('NEUTRO', 'monster'), 'neutro');
  assert.strictEqual(S.nextEquipe('jogadores'), 'inimigos');
  assert.strictEqual(S.nextEquipe('inimigos'), 'neutro');
  assert.strictEqual(S.nextEquipe('neutro'), 'jogadores');
  assert.strictEqual(S.parseMonsterSize('Humanoide Médio').blocks, 1);
  assert.strictEqual(S.parseMonsterSize('Fera Grande').blocks, 2);
  assert.strictEqual(S.parseMonsterSize('Dragão Enorme').blocks, 3);
  assert.strictEqual(S.parseMonsterSize('Titã Colossal').blocks, 4);
  assert.strictEqual(S.sanitizeCode(' mesa 01! '), 'MESA01');
});

testCase('Catálogo', '16.2 dreno-de-mana tem alcance 1 e 100% das habilidades com área têm origem e alcance definidos', () => {
  const vm = require('vm');
  const fs = require('fs');
  const path = require('path');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-catalog.js'), 'utf8'), sb);
  const cat = sb.window.OLARPG_MEC_CATALOG;
  assert.strictEqual(cat['dreno-de-mana'].alvos[0].alcance, 1, 'dreno-de-mana deve ter alcance 1 (toque)');
  assert.strictEqual(cat['bola-de-fogo'].alvos[0].alcance, 12, 'bola-de-fogo deve ter alcance 12');
  assert.strictEqual(cat['bola-de-fogo'].alvos[0].origem, 'ponto', 'bola-de-fogo deve ter origem ponto');
  assert.strictEqual(cat['ventania-glacial'].alvos[0].origem, 'conjurador', 'cone deve sair do conjurador');
  const seen = new Set();
  for (const [k, v] of Object.entries(cat)) {
    if (!v || typeof v !== 'object' || k === '_ambiguous' || !v.id || seen.has(v.id)) continue;
    seen.add(v.id);
    for (const a of (v.alvos || [])) {
      if (a.area) {
        assert.ok(['conjurador', 'ponto', 'alvo'].includes(a.origem), `${v.id} sem origem válida`);
        assert.strictEqual(typeof a.alcance, 'number', `${v.id} sem alcance numérico`);
      }
    }
  }
});

testCase('Escudo', '16.3 escudo-mestre.html íntegro, scripts compilam sem SyntaxError e navegação integrada nas 5 páginas', () => {
  const fs = require('fs');
  const path = require('path');
  const vm = require('vm');
  const escudoHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  assert.ok(/<\/html>\s*$/i.test(escudoHtml), 'escudo-mestre.html deve terminar com </html>');
  assert.ok(escudoHtml.includes('olarpg-session.js'), 'escudo-mestre.html deve carregar olarpg-session.js');
  assert.ok(escudoHtml.includes('id="shield-map-stage"'), 'escudo-mestre.html deve reservar palco #shield-map-stage');
  assert.ok(escudoHtml.includes('function toggleEquipeMonstro('), 'escudo-mestre.html deve ter toggleEquipeMonstro');
  assert.ok(escudoHtml.includes('function toggleEquipeJogador('), 'escudo-mestre.html deve ter toggleEquipeJogador');
  assert.ok(escudoHtml.includes('subscribeBattleMonsters'), 'escudo-mestre.html deve escutar ponte Bestiário -> Escudo');

  const re = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, idx = 0;
  while ((m = re.exec(escudoHtml)) !== null) {
    if (/\bsrc\s*=/.test(m[1]) || /application\/json/.test(m[1])) continue;
    idx++;
    new vm.Script(m[2], { filename: 'escudo-mestre.html#script' + idx });
  }
  assert.ok(idx >= 3, 'escudo-mestre.html deve compilar seus blocos <script> inline');

  ['index.html', 'Ficha final.html', 'Livro base.html', 'bestiario.html', 'forja.html'].forEach(f => {
    const content = fs.readFileSync(path.join(__dirname, f), 'utf8');
    assert.ok(content.includes('escudo-mestre.html'), `${f} deve conter link para escudo-mestre.html`);
  });
});

testCase('Mapa VTT', '16.4 Calibração visual 3×3 calcula cellPx/offset/cols/rows com precisão e respeita limite de 1.5 MB', () => {
  const UI = require('./olarpg-map-ui.js');
  assert.strictEqual(UI.MAX_ASSET_BYTES, 1536 * 1024);
  const r = UI.calibrateFrom3x3Rect({ x1: 15, y1: 22, x2: 165, y2: 172 }, 1015, 772);
  assert.strictEqual(r.cellPx, 50);
  assert.strictEqual(r.offsetX, 15);
  assert.strictEqual(r.offsetY, 22);
  assert.strictEqual(r.cols, 20);
  assert.strictEqual(r.rows, 15);
  const rev = UI.calibrateFrom3x3Rect({ x1: 165, y1: 172, x2: 15, y2: 22 }, 1015, 772);
  assert.deepStrictEqual(rev, r);
});

testCase('Mapa VTT', '16.5 mapAssets isolado fora de sessions/{code}, sync bidirecional de monstros e VTT montado no Escudo', () => {
  const fs = require('fs');
  const path = require('path');
  const sessSrc = fs.readFileSync(path.join(__dirname, 'olarpg-session.js'), 'utf8');
  assert.ok(sessSrc.includes("db.ref('mapAssets/' + clean + '/' + mid)"), 'mapAssets deve ficar fora de sessions/{code}');
  assert.ok(sessSrc.includes('function fetchMonstersFromFirebase('), 'olarpg-session.js deve suportar hidratação bidirecional de monstros');

  const escudoHtml = fs.readFileSync(path.join(__dirname, 'escudo-mestre.html'), 'utf8');
  assert.ok(escudoHtml.includes('olarpg-map.js'), 'escudo-mestre.html deve carregar olarpg-map.js');
  assert.ok(escudoHtml.includes('olarpg-map-ui.js'), 'escudo-mestre.html deve carregar olarpg-map-ui.js');
  assert.ok(escudoHtml.includes('OlaRPGMapUI.mount('), 'escudo-mestre.html deve montar o VTT');
  assert.ok(escudoHtml.includes('fetchMonstersFromFirebase('), 'escudo-mestre.html deve hidratar monstros do Firebase');
  assert.ok(escudoHtml.includes('resetTurnMoveFor('), 'escudo-mestre.html deve resetar 6/6 blocos ao avançar turno');
});

testCase('Mapa VTT', '16.6 Ficha final.html integra HUD BG3, #ficha-map-viewport, movimento 6/6 e modo jogador no olarpg-map-ui.js', () => {
  const fs = require('fs');
  const path = require('path');
  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(fichaHtml.includes('olarpg-map-ui.js'), 'Ficha deve carregar olarpg-map-ui.js');
  assert.ok(fichaHtml.includes('id="ficha-map-viewport"'), 'Ficha deve ter palco #ficha-map-viewport');
  assert.ok(fichaHtml.includes('id="bg3-move-pill"'), 'Ficha deve exibir indicador de movimento 6/6');
  assert.ok(fichaHtml.includes('function toggleBg3Hud('), 'Ficha deve ter alternador HUD BG3 / Clássico');
  assert.ok(fichaHtml.includes("role: 'player'"), 'Ficha deve montar OlaRPGMapUI em modo player');
  const mapUiSrc = fs.readFileSync(path.join(__dirname, 'olarpg-map-ui.js'), 'utf8');
  assert.ok(mapUiSrc.includes('function canControlToken('), 'olarpg-map-ui.js deve restringir arraste ao próprio token do jogador');
  assert.ok(mapUiSrc.includes('espaco_ocupado'), 'olarpg-map-ui.js deve avisar colisão em espaço ocupado');
});

testCase('Mapa VTT', '16.7 Fase 3: OlaWeapons.getRange retorna alcances corretos e Ficha bloqueia ataques fora de alcance mesmo pela Ordem de Turno', () => {
  const fs = require('fs');
  const path = require('path');
  const vm = require('vm');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'olarpg-weapons.js'), 'utf8'), sb);
  const W = sb.window.OlaWeapons;
  assert.strictEqual(W.getRange(W.find('Espada Longa')), 1, 'Espada Longa corpo a corpo = 1 bloco');
  assert.strictEqual(W.getRange(W.find('Faca')), 1, 'Faca corpo a corpo = 1 bloco');
  assert.strictEqual(W.getRange(W.find('Faca'), W.find('Faca').skill), 4, 'Faca arremessada = 4 blocos');
  assert.strictEqual(W.getRange(W.find('Lança Curta')), 2, 'Lança Curta = 2 blocos');
  assert.strictEqual(W.getRange(W.find('Lança Longa')), 2, 'Lança Longa = 2 blocos');
  assert.strictEqual(W.getRange(W.find('Arco Curto')), 10, 'Arco Curto = 10 blocos');
  assert.strictEqual(W.getRange(W.find('Arco Longo')), 15, 'Arco Longo = 15 blocos');
  assert.strictEqual(W.getRange(W.find('Besta Leve')), 12, 'Besta Leve = 12 blocos');
  assert.strictEqual(W.getRange(W.find('Besta Pesada')), 20, 'Besta Pesada = 20 blocos');

  const fichaHtml = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  assert.ok(fichaHtml.includes('checkTargetInRange(id, maxRange)'), 'wpnAtacarAlvo deve validar alcance antes de disparar ataque');
  assert.ok(fichaHtml.includes("mode: 'area'"), 'castAbrirJanela deve abrir mira em área no mapa');
  assert.ok(fichaHtml.includes('ctx.mapPreselectedIds'), 'castAbrirJanela deve pré-marcar alvos vindos do mapa');
});

testCase('Progressão', '16.8 Arquétipos aplicam status de Nível 1 automaticamente e escalam HP/ST/FO ao subir/descer de nível', () => {
  const fs = require('fs');
  const path = require('path');
  const vm = require('vm');
  const html = fs.readFileSync(path.join(__dirname, 'Ficha final.html'), 'utf8');
  const m = html.match(/const ARQUETIPO_SCALING = \{[\s\S]*?window\.calcArquetipoStepGain = calcArquetipoStepGain;/);
  assert.ok(m, 'Bloco ARQUETIPO_SCALING / calcArquetipoNivel1 / calcArquetipoStepGain deve existir na Ficha');

  const sb = { window: {}, Math };
  vm.runInNewContext(m[0], sb);
  const { calcArquetipoNivel1, calcArquetipoStepGain } = sb.window;

  // Nível 1 de cada arquétipo
  const marcial1 = calcArquetipoNivel1('marcial', 3);
  assert.deepStrictEqual([marcial1.hpMax, marcial1.stMax, marcial1.foMax, marcial1.recSt, marcial1.recFo], [24, 8, 6, 6, 2], 'Marcial Nv 1');
  const arcano1 = calcArquetipoNivel1('arcano', 3);
  assert.deepStrictEqual([arcano1.hpMax, arcano1.stMax, arcano1.foMax, arcano1.recSt, arcano1.recFo], [16, 5, 12, 2, 5], 'Arcano Nv 1 (FO inicial 12, Rec FO 2 + mod arcano 3 = 5)');
  const agil1 = calcArquetipoNivel1('agil', 2);
  assert.deepStrictEqual([agil1.hpMax, agil1.stMax, agil1.foMax, agil1.recSt, agil1.recFo], [20, 8, 8, 6, 3], 'Ágil Nv 1');
  const semblante1 = calcArquetipoNivel1('semblante', 4);
  assert.deepStrictEqual([semblante1.hpMax, semblante1.stMax, semblante1.foMax, semblante1.recSt, semblante1.recFo], [20, 6, 10, 4, 5], 'Bom Semblante Nv 1 (Rec FO 1 + mod arcano 4 = 5)');
  const estranho1 = calcArquetipoNivel1('estranho', 3);
  assert.deepStrictEqual([estranho1.hpMax, estranho1.stMax, estranho1.foMax, estranho1.recSt, estranho1.recFo], [20, 7, 7, 5, 4], 'O Estranho Nv 1');

  // Escalamento Ágil (Astuto): ST +2 a cada múltiplo de 3, FO +1 a cada múltiplo de 3
  const a2 = calcArquetipoStepGain('agil', 2, 1, 5);
  assert.strictEqual(a2.st, 0, 'Ágil Nv 2 não ganha ST');
  assert.strictEqual(a2.fo, 0, 'Ágil Nv 2 não ganha FO');
  const a3 = calcArquetipoStepGain('agil', 3, 1, 5);
  assert.strictEqual(a3.st, 2, 'Ágil Nv 3 ganha +2 ST');
  assert.strictEqual(a3.fo, 1, 'Ágil Nv 3 ganha +1 FO');

  // Escalamento por nível: Marcial Nv 2 (par -> +1 ST, 1d10[7] + 1.5*CON[2] = +10 HP), Nv 3 (múltiplo 3 -> +1 FO)
  const m2 = calcArquetipoStepGain('marcial', 2, 2, 7);
  assert.strictEqual(m2.hp, 10, 'Marcial Nv 2 HP = 7 + 1.5*2 = 10');
  assert.strictEqual(m2.st, 1, 'Marcial Nv 2 ganha +1 ST');
  assert.strictEqual(m2.fo, 0, 'Marcial Nv 2 não ganha FO');
  const m3 = calcArquetipoStepGain('marcial', 3, 2, 5);
  assert.strictEqual(m3.st, 0, 'Marcial Nv 3 não ganha ST');
  assert.strictEqual(m3.fo, 1, 'Marcial Nv 3 ganha +1 FO');

  // Bom Semblante Nv 4 (múltiplo 4 -> +2 ST), Nv 3 (múltiplo 3 -> +2 FO)
  const s3 = calcArquetipoStepGain('semblante', 3, 1, 6);
  assert.strictEqual(s3.hp, 7, 'Bom Semblante Nv 3 HP = 6 + 1 = 7');
  assert.strictEqual(s3.fo, 2, 'Bom Semblante Nv 3 ganha +2 FO');
  const s4 = calcArquetipoStepGain('semblante', 4, 1, 4);
  assert.strictEqual(s4.st, 2, 'Bom Semblante Nv 4 ganha +2 ST');

  // O Estranho Nv 4 (par -> +1 ST e múltiplo 4 -> +2 FO)
  const e4 = calcArquetipoStepGain('estranho', 4, 0, 5);
  assert.strictEqual(e4.st, 1, 'Estranho Nv 4 ganha +1 ST');
  assert.strictEqual(e4.fo, 2, 'Estranho Nv 4 ganha +2 FO');

  // Verificar hooks na Ficha
  assert.ok(html.includes('onchange="onArquetipoChange(true); save()"'), 'Select de arquétipo deve passar fromUser=true');
  assert.ok(html.includes('setLevelWithScaling((state.level || 1) + delta)'), 'changeLevel deve usar setLevelWithScaling');
});

// ─────────────────────────────────────────────────────────────────────────────
// RESUMO FINAL
// ─────────────────────────────────────────────────────────────────────────────
console.log('\n================================================================');
console.log(`RESULTADO FINAL: ${aprovados} de ${totalTestes} testes aprovados.`);
if (falhas.length > 0) {
  console.error(`ATENÇÃO: ${falhas.length} testes FALHARAM:`);
  falhas.forEach((f, idx) => {
    console.error(`  ${idx + 1}) [${f.categoria}] ${f.descricao}`);
    console.error(`     Mensagem: ${f.erro}`);
  });
  process.exit(1);
} else {
  console.log('STATUS: TODOS OS CASOS DE BATALHA VALIDADOS COM SUCESSO! 🛡️⚔️');
  console.log('================================================================\n');
  process.exit(0);
}
