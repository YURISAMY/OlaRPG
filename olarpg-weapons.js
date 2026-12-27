/* ═══════════════════════════════════════════════════════════════════════════
   OLARPG · CATÁLOGO E AUTOMAÇÃO DAS 36 ARMAS DO LIVRO BASE
   Compartilhado entre Livro base.html e Ficha final.html (zero dependências).
   ═══════════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  function normName(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\(.*?\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /*
   * Estrutura de cada arma:
   * - id: identificador único
   * - name: nome oficial do Livro Base
   * - dano: expressão de dano base (ex: '1d8', '2d10+3', '1d10+1d4')
   * - dano2m: (opcional) expressão de dano quando usada em duas mãos
   * - attr: atributo padrão ('for' | 'des' | 'versatil')
   * - bAtk: bônus fixo de acerto da arma (ex: Espada Curta = 1)
   * - skillLabel: resumo curto para o campo "Skill Atrelada"
   * - critEffect: (opcional) texto do efeito aplicado automaticamente em crítico (20 natural)
   * - onInitiativeBuff: (opcional) buff adicionado automaticamente às Condições ao rolar Iniciativa (ex: Katana)
   * - attackPrompt: (opcional) pergunta ao atacar (ex: Punhal Sombrio, Espada Sagrada)
   * - skill: (opcional) Skill de Arma usável exibida na seção "Skill de Arma" em Magias/Habilidades/Passivas:
   *     {
   *       name, custoText, custoVal, recurso ('st'|'fo'|''), tipo ('padrao'|'rapida'|'reacao'|'especial'),
   *       desc,
   *       action: 'toggle_2m' | 'attack_custom' | 'buff' | 'check' | 'cd_check' | 'roll_dmg' | 'utility'
   *       ...parâmetros específicos da ação
   *     }
   */
  var WEAPONS = [
    {
      id: 'faca',
      name: 'Faca',
      dano: '1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Arremessável (4 blocos)',
      skill: {
        name: 'Arremessar Faca',
        custoText: '4🟡',
        custoVal: 4,
        recurso: 'st',
        tipo: 'padrao',
        desc: 'Arremessa a faca em um alvo a até 4 blocos de distância (1d4 perfurante).',
        action: 'attack_custom',
        attackCostSt: 4,
        attackTag: 'Arremesso (4b)'
      }
    },
    {
      id: 'adaga',
      name: 'Adaga',
      dano: '1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Duas Adagas (2 ataques por 4🟡)',
      skill: {
        name: 'Golpe Duplo (2 Adagas)',
        custoText: '4🟡',
        custoVal: 4,
        recurso: 'st',
        tipo: 'padrao',
        desc: 'Empunhando duas adagas, realiza 2 ataques consecutivos no alvo gastando 4🟡 no total.',
        action: 'attack_custom',
        attackCostSt: 4,
        hits: 2,
        attackTag: '2 Adagas'
      }
    },
    {
      id: 'bastao',
      name: 'Bastão',
      dano: '1d4',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Foco Arcano para magias'
    },
    {
      id: 'chicote',
      name: 'Chicote',
      dano: '1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Alcance 2b · Derrubar/Puxar (+2🟡)',
      skill: {
        name: 'Derrubar ou Puxar (Chicote)',
        custoText: '2🟡',
        custoVal: 2,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Gasta 2🟡 para derrubar ou puxar o alvo (alcance 2 blocos) caso falhe em Atletismo vs CD 8 + Prof + Mod de Ataque.',
        action: 'cd_check',
        saveLabel: 'Atletismo',
        effectText: 'Derrubado ou Puxado'
      }
    },
    {
      id: 'soco-ingles',
      name: 'Soco Inglês',
      dano: '1d4',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Crítico: Tonto (1t) · 2º Soco (2🟡)',
      critEffect: 'Alvo fica Tonto por 1 turno',
      critStatus: { texto: 'Tonto (Soco Inglês)', duracao: 1 },
      skill: {
        name: 'Segundo Soco',
        custoText: '2🟡',
        custoVal: 2,
        recurso: 'st',
        tipo: 'rapida',
        requiresPriorAttack: true,
        desc: 'Após o primeiro soco, gasta 2🟡 para desferir um segundo ataque rápido com o Soco Inglês.',
        action: 'attack_custom',
        attackCostSt: 2,
        attackTag: '2º Soco'
      }
    },
    {
      id: 'manoplas',
      name: 'Manoplas',
      dano: '1d6',
      attr: 'versatil',
      bAtk: 0,
      skillLabel: 'FOR ou DES · 2º Soco (2🟡)',
      skill: {
        name: 'Segundo Soco (Manoplas)',
        custoText: '2🟡',
        custoVal: 2,
        recurso: 'st',
        tipo: 'rapida',
        requiresPriorAttack: true,
        desc: 'Após realizar um ataque neste turno, gasta 2🟡 para desferir um segundo soco com as Manoplas (1d6 contundente).',
        action: 'attack_custom',
        attackCostSt: 2,
        attackTag: '2º Soco'
      }
    },
    {
      id: 'espada-curta',
      name: 'Espada Curta',
      dano: '1d6',
      attr: 'versatil',
      bAtk: 1,
      skillLabel: '+1 para acertar · Versátil (FOR/DES)'
    },
    {
      id: 'machado-de-mao',
      name: 'Machado de Mão',
      dano: '1d6',
      attr: 'for',
      bAtk: 0,
      skillLabel: '+1🟡 para causar Lento',
      skill: {
        name: 'Golpe Debilitante (Lento)',
        custoText: '1🟡',
        custoVal: 1,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Gasta +1🟡 para carregar o próximo golpe com o Machado de Mão, aplicando Lento no alvo ao acertar.',
        action: 'buff',
        buff: {
          id: 'machado-mao-lento',
          skillName: 'Machado de Mão · Lento',
          tipo: 'efeito_proximo_golpe',
          statusAlvo: 'Lento',
          duracao: 1,
          consome: 'proximo_ataque',
          texto: 'Próximo golpe aplica Lento no alvo (Machado de Mão)'
        }
      }
    },
    {
      id: 'maca',
      name: 'Maça',
      dano: '1d6',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Ignora 1 de CA de armaduras pesadas'
    },
    {
      id: 'lanca-curta',
      name: 'Lança Curta',
      dano: '1d6',
      dano2m: '1d8',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Alcance 2b · 2 Mãos: 1d8',
      skill: {
        name: 'Alternar Empunhadura (1M / 2M)',
        custoText: 'Livre',
        custoVal: 0,
        recurso: '',
        tipo: 'rapida',
        desc: 'Alterna o dano da Lança Curta entre 1 mão (1d6) e 2 mãos (1d8).',
        action: 'toggle_2m'
      }
    },
    {
      id: 'martelo-de-guerra',
      name: 'Martelo de Guerra',
      dano: '1d8',
      dano2m: '1d10',
      attr: 'for',
      bAtk: 0,
      skillLabel: '2 Mãos: 1d10 · Crítico: Derruba',
      critEffect: 'Alvo é Derrubado no chão',
      critStatus: { texto: 'Derrubado (Martelo de Guerra)', duracao: 1 },
      skill: {
        name: 'Alternar Empunhadura (1M / 2M)',
        custoText: 'Livre',
        custoVal: 0,
        recurso: '',
        tipo: 'rapida',
        desc: 'Alterna o dano do Martelo de Guerra entre 1 mão (1d8) e 2 mãos (1d10).',
        action: 'toggle_2m'
      }
    },
    {
      id: 'espada-longa',
      name: 'Espada Longa',
      dano: '1d8',
      dano2m: '1d10',
      attr: 'for',
      bAtk: 0,
      skillLabel: '2 Mãos: 1d10 · Crítico: Sangramento 1d4 (2t)',
      critEffect: 'Sangramento (1d4 de dano por 2 turnos)',
      critStatus: { texto: 'Sangramento 1d4 (Espada Longa)', duracao: 2 },
      skill: {
        name: 'Alternar Empunhadura (1M / 2M)',
        custoText: 'Livre',
        custoVal: 0,
        recurso: '',
        tipo: 'rapida',
        desc: 'Alterna o dano da Espada Longa entre 1 mão (1d8) e 2 mãos (1d10).',
        action: 'toggle_2m'
      }
    },
    {
      id: 'katana',
      name: 'Katana',
      dano: '1d8',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Primeiro golpe do combate: +3 no acerto',
      onInitiativeBuff: {
        id: 'katana-primeiro-golpe',
        skillName: 'Katana · Primeiro Golpe',
        tipo: 'bonus',
        chave: 'bonus_acerto',
        valor: 3,
        consome: 'proximo_acerto',
        texto: '+3 no acerto no primeiro golpe do combate (Katana)'
      }
    },
    {
      id: 'rapieira',
      name: 'Rapieira',
      dano: '1d8',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Usa Destreza · Ignora 2 de redução de dano'
    },
    {
      id: 'clava-reforcada',
      name: 'Clava Reforçada',
      dano: '1d8',
      attr: 'for',
      bAtk: 0,
      skillLabel: '2 Mãos · Crítico: Tonto',
      critEffect: 'Alvo fica Tonto',
      critStatus: { texto: 'Tonto (Clava Reforçada)', duracao: 1 }
    },
    {
      id: 'foice-de-guerra',
      name: 'Foice de Guerra',
      dano: '1d6',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Atinge 3 alvos adjacentes por +2🟡',
      skill: {
        name: 'Varredura (3 Alvos)',
        custoText: '6🟡',
        custoVal: 6,
        recurso: 'st',
        tipo: 'padrao',
        desc: 'Ataque padrão (4🟡) + 2🟡 para atingir até 3 alvos adjacentes com a Foice de Guerra.',
        action: 'attack_custom',
        attackCostSt: 6,
        attackTag: 'Varredura (até 3 alvos)'
      }
    },
    {
      id: 'machado-grande',
      name: 'Machado Grande',
      dano: '1d12',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Pesado 2M · Puxar alvo 3b (2🟡, FOR vs FOR)',
      skill: {
        name: 'Apreender / Puxar (FOR vs FOR)',
        custoText: '2🟡',
        custoVal: 2,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Gasta 2🟡 para puxar alvos a até 3 blocos de distância se vencer um teste resistido de Força vs Força.',
        action: 'check',
        checkAttr: 'for',
        checkLabel: 'Apreender · Machado Grande (FOR vs FOR)'
      }
    },
    {
      id: 'espadao',
      name: 'Espadão',
      dano: '2d6',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Pesado 2M · Crítico: Derruba',
      critEffect: 'Alvo é Derrubado no chão',
      critStatus: { texto: 'Derrubado (Espadão)', duracao: 1 }
    },
    {
      id: 'martelo-pesado',
      name: 'Martelo Pesado',
      dano: '2d6',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Pesado 2M · Salto adjacente: +1d4 dano',
      skill: {
        name: 'Impacto do Salto',
        custoText: 'Livre',
        custoVal: 0,
        recurso: '',
        tipo: 'especial',
        desc: 'Ao saltar e cair adjacente a um alvo com o Martelo Pesado, causa 1d4 de dano contundente.',
        action: 'roll_dmg',
        dmgExpr: '1d4',
        dmgLabel: 'Impacto do Salto · Martelo Pesado'
      }
    },
    {
      id: 'alabarda',
      name: 'Alabarda',
      dano: '1d10',
      attr: 'for',
      bAtk: 0,
      skillLabel: '2M · Alcance 2b · Ataque de Oportunidade grátis',
      skill: {
        name: 'Ataque de Oportunidade',
        custoText: 'Grátis',
        custoVal: 0,
        recurso: '',
        tipo: 'rapida',
        desc: 'Realiza um ataque de oportunidade gratuito com a Alabarda (alcance 2 blocos).',
        action: 'attack_custom',
        attackCostSt: 0,
        attackTag: 'Oportunidade'
      }
    },
    {
      id: 'lanca-longa',
      name: 'Lança Longa',
      dano: '1d12',
      attr: 'for',
      bAtk: 0,
      skillLabel: '2M · Alcance 2b · Oportunidade ao aproximar (3🟡)',
      skill: {
        name: 'Interceptar Aproximação',
        custoText: '3🟡',
        custoVal: 3,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Quando um inimigo à sua frente se aproximar, realiza um ataque de oportunidade por 3🟡 (alcance 2 blocos).',
        action: 'attack_custom',
        attackCostSt: 3,
        attackTag: 'Oportunidade'
      }
    },
    {
      id: 'arco-curto',
      name: 'Arco Curto',
      dano: '1d6',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Alcance 10b · 2º Tiro a até 5b (2🟡)',
      skill: {
        name: 'Segundo Tiro (até 5 blocos)',
        custoText: '2🟡',
        custoVal: 2,
        recurso: 'st',
        tipo: 'rapida',
        requiresPriorAttack: true,
        desc: 'Gasta 2🟡 de stamina para disparar um segundo tiro a até 5 blocos de distância.',
        action: 'attack_custom',
        attackCostSt: 2,
        range: 5,
        attackTag: '2º Tiro'
      }
    },
    {
      id: 'arco-longo',
      name: 'Arco Longo',
      dano: '1d10',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Alcance 15b · +1d6 dano por 2🟡 (espaço aberto)',
      skill: {
        name: 'Tiro Carregado (+1d6)',
        custoText: '2🟡',
        custoVal: 2,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Gasta 2🟡 para aumentar em +1d6 o dano do seu próximo ataque com o Arco Longo (não funciona em espaços fechados).',
        action: 'buff',
        buff: {
          id: 'arco-longo-tiro-carregado',
          skillName: 'Arco Longo · Tiro Carregado',
          tipo: 'dano_extra',
          dados: '1d6',
          consome: 'proximo_ataque',
          texto: '+1d6 de dano no próximo ataque (Arco Longo)'
        }
      }
    },
    {
      id: 'besta-leve',
      name: 'Besta Leve',
      dano: '1d8',
      attr: 'des',
      bAtk: 0,
      needsReload: true,
      reloadCostSt: 1,
      skillLabel: 'Alcance 12b · Recarregar custa 1🟡',
      skill: {
        name: 'Recarregar Besta Leve',
        custoText: '1🟡',
        custoVal: 1,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Gasta 1🟡 de stamina para recarregar a Besta Leve e liberar o próximo disparo.',
        action: 'reload',
        toastMsg: '🏹 Besta Leve recarregada (−1🟡)! Pronta para atirar.'
      }
    },
    {
      id: 'besta-pesada',
      name: 'Besta Pesada',
      dano: '2d10+3',
      attr: 'des',
      bAtk: 0,
      needsReload: true,
      reloadCostSt: 2,
      skillLabel: 'Pesado · Alcance 20b · Recarregar custa 2🟡',
      skill: {
        name: 'Recarregar Besta Pesada',
        custoText: '2🟡',
        custoVal: 2,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Gasta 2🟡 de stamina para recarregar a Besta Pesada e liberar o próximo disparo.',
        action: 'reload',
        toastMsg: '🏹 Besta Pesada recarregada (−2🟡)! Pronta para atirar.'
      }
    },
    {
      id: 'zarabatana',
      name: 'Zarabatana',
      dano: '1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Furtivo · Alcance 5b · Veneno 1d4/2t (1🟡)',
      skill: {
        name: 'Dardo Envenenado (1d4 · 2t)',
        custoText: '1🟡',
        custoVal: 1,
        recurso: 'st',
        tipo: 'rapida',
        desc: 'Gasta 1🟡 para envenenar o próximo dardo: aplica Veneno (1d4 de dano por 2 turnos) no alvo ao acertar.',
        action: 'buff',
        buff: {
          id: 'zarabatana-veneno',
          skillName: 'Zarabatana · Veneno',
          tipo: 'efeito_proximo_golpe',
          statusAlvo: 'Envenenado 1d4',
          duracao: 2,
          consome: 'proximo_ataque',
          texto: 'Próximo golpe aplica Veneno 1d4 por 2 turnos (Zarabatana)'
        }
      }
    },
    {
      id: 'funda',
      name: 'Funda',
      dano: '1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Arremessa itens até 10 blocos',
      skill: {
        name: 'Lançar Item (10 blocos)',
        custoText: '4🟡',
        custoVal: 4,
        recurso: 'st',
        tipo: 'padrao',
        desc: 'Usa a Funda para lançar um item arremessável a até 10 blocos de distância.',
        action: 'attack_custom',
        attackCostSt: 4,
        attackTag: 'Item Arremessável (10b)'
      }
    },
    {
      id: 'dardos',
      name: 'Dardos',
      dano: '1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Consumível · 4b · Até 3 por ação padrão',
      skill: {
        name: 'Rajada de 3 Dardos',
        custoText: '4🟡',
        custoVal: 4,
        recurso: 'st',
        tipo: 'padrao',
        desc: 'Arremessa até 3 dardos em uma única ação padrão (4🟡, alcance 4 blocos).',
        action: 'attack_custom',
        attackCostSt: 4,
        hits: 3,
        attackTag: '3 Dardos'
      }
    },
    {
      id: 'tonfa',
      name: 'Tonfa',
      dano: '1d6',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Bloqueio gratuito 1x por turno',
      skill: {
        name: 'Bloquear (Tonfa · 1x/turno)',
        custoText: 'Grátis',
        custoVal: 0,
        recurso: '',
        tipo: 'rapida',
        desc: 'Permite bloquear gratuitamente 1 vez por turno usando a Tonfa.',
        action: 'utility',
        toastMsg: '🛡️ Bloqueio gratuito ativado com a Tonfa (1x por turno)!'
      }
    },
    {
      id: 'garra-de-cacador',
      name: 'Garra de Caçador',
      dano: '1d6',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Mão livre p/ escudo · Crítico: Sangramento 1d4 (2t)',
      critEffect: 'Sangramento (1d4/turno por 2 turnos)',
      critStatus: { texto: 'Sangramento 1d4 (Garra de Caçador)', duracao: 2 }
    },
    {
      id: 'bordao',
      name: 'Bordão',
      dano: '1d8',
      attr: 'for',
      bAtk: 0,
      skillLabel: '2M · Foco Arcano · Req. FOR ou SAB 12+'
    },
    {
      id: 'nunchaku',
      name: 'Nunchaku',
      dano: '1d6',
      attr: 'des',
      bAtk: 0,
      skillLabel: '2 Nunchakus (DES 14+) · Difícil de desarmar'
    },
    {
      id: 'lamina-do-eco',
      name: 'Lâmina do Eco',
      dano: '1d8',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Mágica · 1x/combate: repete ataque (2🔵, ½ dano)',
      skill: {
        name: 'Eco do Último Ataque (½ dano)',
        custoText: '2🔵',
        custoVal: 2,
        recurso: 'fo',
        tipo: 'rapida',
        requiresPriorAttack: true,
        desc: 'Uma vez por combate, gasta 2🔵 para repetir o último ataque gratuitamente com metade do dano.',
        action: 'attack_custom',
        attackCostSt: 0,
        attackCostFo: 2,
        halfDmg: true,
        attackTag: 'Eco (½ dano)'
      }
    },
    {
      id: 'punhal-sombrio',
      name: 'Punhal Sombrio',
      dano: '1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Mágico · Furtividade: +1d6 de dano',
      attackPrompt: {
        title: '🗡️ Punhal Sombrio',
        question: 'Este ataque está sendo feito de <strong>furtividade</strong>? (+<strong>1d6</strong> de dano adicional)',
        yesLabel: '🌑 Sim, de furtividade (+1d6)',
        noLabel: 'Não (normal)',
        bonusDice: '1d6',
        tag: '[Furtivo]'
      }
    },
    {
      id: 'martelo-trovejante',
      name: 'Martelo Trovejante',
      dano: '1d8',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Mágico · Crítico: empurra 3b + Tonto (1t)',
      critEffect: 'Empurra o alvo 3 blocos e aplica Tonto por 1 turno',
      critStatus: { texto: 'Tonto (Martelo Trovejante)', duracao: 1 }
    },
    {
      id: 'arco-do-cacador-eterno',
      name: 'Arco do Caçador Eterno',
      dano: '1d10+1d4',
      attr: 'des',
      bAtk: 0,
      skillLabel: 'Mágico · Flechas de energia (+1d4 incluído)'
    },
    {
      id: 'espada-sagrada',
      name: 'Espada Sagrada',
      dano: '1d8+1d6',
      attr: 'for',
      bAtk: 0,
      skillLabel: 'Mágica · +1d6 sagrado (dobro vs Demônios/Mortos-Vivos)',
      attackPrompt: {
        title: '✨ Espada Sagrada',
        question: 'O alvo é um <strong>Demônio ou Morto-Vivo</strong>? (Dobra o dano sagrado: +<strong>1d6</strong> extra!)',
        yesLabel: '✨ Sim, Demônio/Morto-Vivo (+1d6 extra)',
        noLabel: 'Não (dano sagrado normal)',
        bonusDice: '1d6',
        tag: '[Sagrado ×2]'
      }
    }
  ];

  var BY_NORM = {};
  WEAPONS.forEach(function (w) {
    BY_NORM[normName(w.name)] = w;
    BY_NORM[w.id] = w;
  });

  function findWeapon(nameOrId) {
    if (!nameOrId) return null;
    var key = normName(nameOrId);
    if (BY_NORM[key]) return BY_NORM[key];
    // Tenta correspondência parcial (ex: "Katana +1" ou "Katana [Das Sombras]")
    for (var i = 0; i < WEAPONS.length; i++) {
      var wn = normName(WEAPONS[i].name);
      if (key === wn || key.indexOf(wn + ' ') === 0) return WEAPONS[i];
    }
    return null;
  }

  function getWeaponRange(weaponDef, customSk) {
    if (customSk && customSk.attackRange != null) return customSk.attackRange;
    if (customSk && customSk.attackTag) {
      var mTag = String(customSk.attackTag).match(/(\d+)\s*b/i);
      if (mTag) return parseInt(mTag[1], 10);
    }
    if (customSk && customSk.desc) {
      var mSk = String(customSk.desc).match(/(\d+)\s*blocos?/i);
      if (mSk) return parseInt(mSk[1], 10);
    }
    if (!weaponDef) return 1;
    if (weaponDef.range != null) return weaponDef.range;
    if (weaponDef.id === 'arco-do-cacador-eterno') return 15;
    var lbl = String(weaponDef.skillLabel || '');
    // Evita confundir "Arremessável (4 blocos)" da Faca (corpo-a-corpo = 1) ou "Puxar alvo 3b" do Machado Grande
    if (/^alcance\s+(\d+)\s*b/i.test(lbl) || /·\s*alcance\s+(\d+)\s*b/i.test(lbl)) {
      var mLbl = lbl.match(/alcance\s+(\d+)\s*b/i);
      if (mLbl) return parseInt(mLbl[1], 10);
    }
    if (/funda/i.test(weaponDef.id || '')) return 10;
    if (/dardos/i.test(weaponDef.id || '')) return 4;
    return 1;
  }

  root.OLARPG_WEAPONS = WEAPONS;
  root.OlaWeapons = {
    list: WEAPONS,
    find: findWeapon,
    getRange: getWeaponRange,
    normName: normName
  };
})(typeof window !== 'undefined' ? window : this);
