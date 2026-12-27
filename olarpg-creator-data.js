/* Auto-gerado a partir do Livro base.html para o Criador de Personagem (OlaRPG) */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OlaCreatorData = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  return {
  "version": 1,
  "startingGold": 50,
  "attrPool": [
    15,
    14,
    13,
    12,
    10,
    8
  ],
  "extraAttrPoints": 3,
  "periciaLimit": 4,
  "pericias": [
    {
      "id": "acrobacia",
      "nome": "Acrobacia",
      "attr": "des"
    },
    {
      "id": "atletismo",
      "nome": "Atletismo",
      "attr": "for"
    },
    {
      "id": "arcanismo",
      "nome": "Arcanismo",
      "attr": "int"
    },
    {
      "id": "apresentacao",
      "nome": "Apresentação",
      "attr": "car"
    },
    {
      "id": "intimidacao",
      "nome": "Intimidação",
      "attr": "car"
    },
    {
      "id": "enganacao",
      "nome": "Enganação",
      "attr": "car"
    },
    {
      "id": "persuasao",
      "nome": "Persuasão",
      "attr": "car"
    },
    {
      "id": "furtividade",
      "nome": "Furtividade",
      "attr": "des"
    },
    {
      "id": "conhecimento",
      "nome": "Conhecimento",
      "attr": "sab"
    },
    {
      "id": "religiao",
      "nome": "Religião",
      "attr": "sab"
    },
    {
      "id": "medicina",
      "nome": "Medicina",
      "attr": "int"
    },
    {
      "id": "sobrevivencia",
      "nome": "Sobrevivência",
      "attr": "sab"
    },
    {
      "id": "percepcao",
      "nome": "Percepção",
      "attr": "sab"
    },
    {
      "id": "investigacao",
      "nome": "Investigação",
      "attr": "int"
    },
    {
      "id": "tecnologia",
      "nome": "Tecnologia",
      "attr": "int"
    },
    {
      "id": "manipresto",
      "nome": "Manipresto",
      "attr": "des"
    },
    {
      "id": "intuicao",
      "nome": "Intuição",
      "attr": "sab"
    },
    {
      "id": "determinacao",
      "nome": "Determinação",
      "attr": "sab"
    }
  ],
  "archetypes": [
    {
      "id": "marcial",
      "name": "Marcial",
      "icon": "⚔️",
      "color": "#d83a3a",
      "glow": "rgba(216, 58, 58, 0.55)",
      "bgTint": "#1a0808",
      "isMagic": false,
      "profAttrs": [
        "for",
        "con"
      ],
      "profLabel": "FOR, CON",
      "hpBase": 24,
      "hpScale": "+ 1d10 + 1.5×CON por nível",
      "stBase": 8,
      "stScale": "+ 1 a cada nível par",
      "foBase": 6,
      "foScale": "+ 1 a cada nível múltiplo de 3",
      "recSt": 6,
      "recFo": 2,
      "recFoAddArc": false,
      "recLabel": "🟡 6 / 🔵 2",
      "tagline": "Linha de frente implacável, mestre das armas e da resistência física.",
      "baseSkills": [
        {
          "id": "marcial-contra-ataque",
          "name": "Contra-Ataque",
          "rawName": "⚪ Contra-Ataque",
          "costLabel": "2🟡 — Rápida",
          "custo": "2\ud83d",
          "recurso": "st",
          "tipo": "rapida",
          "kind": "tecnica",
          "desc": "Reação a receber um ataque corpo a corpo, atacando o alvo de volta."
        },
        {
          "id": "guerreiro-golpe-brutal",
          "name": "Golpe Brutal",
          "rawName": "Golpe Brutal",
          "costLabel": "5🟡 — Padrão",
          "custo": "5\ud83d",
          "recurso": "st",
          "tipo": "padrao",
          "kind": "tecnica",
          "desc": "Ataque que causa o dobro do dano da arma."
        }
      ],
      "passives": [
        {
          "name": "Veterano de Guerra",
          "desc": "Ignora o primeiro efeito de status negativo aplicado em você por combate (atordoado, lento, derrubado, etc)."
        },
        {
          "name": "Constituição de Ferro",
          "desc": "HP máximo aumenta em 2 por nível, além do normal da classe."
        },
        {
          "name": "Furia de combate",
          "desc": "Quando HP cai abaixo de 30%, ataques causam +1 dado de dano. Some ao se curar acima de 30%."
        },
        {
          "name": "Artesão de Batalha",
          "desc": "Improvisa armas do ambiente sem penalidade. Objetos causam 1d6 + propriedades extras (tocha=fogo, corrente=prender)."
        },
        {
          "name": "Recuperar folego",
          "desc": "Desbloqueia a ação padrão \"Recuperar Fôlego\" sem custo: que recupera 5🟡 e 2🔵, e 1d10 + CON de HP. Uma vez por combate."
        }
      ]
    },
    {
      "id": "arcano",
      "name": "Arcano",
      "icon": "🧙",
      "color": "#5a8be8",
      "glow": "rgba(90, 139, 232, 0.55)",
      "bgTint": "#080d1a",
      "isMagic": true,
      "profAttrs": [
        "int",
        "sab"
      ],
      "profLabel": "INT, SAB",
      "hpBase": 16,
      "hpScale": "+ 1d6 + CON por nível",
      "stBase": 5,
      "stScale": "+ 1 a cada nível múltiplo de 3",
      "foBase": 12,
      "foScale": "+ 1 a cada nível par",
      "recSt": 2,
      "recFo": 2,
      "recFoAddArc": true,
      "recLabel": "🟡 2 / 🔵 2 + mod Arcano",
      "tagline": "Manipulador das energias arcanas, alto Foco e destruição mística.",
      "baseSkills": [
        {
          "id": "arcano-escudo-arcano",
          "name": "Escudo Arcano",
          "rawName": "⚪ Escudo Arcano",
          "costLabel": "2🔵 — Rápida",
          "custo": "2\ud83d",
          "recurso": "fo",
          "tipo": "rapida",
          "kind": "magia",
          "desc": "Reduz o dano recebido em 1d6."
        },
        {
          "id": "arcano-sobrecarga",
          "name": "Sobrecarga",
          "rawName": "Sobrecarga",
          "costLabel": "4🔵 + custo da magia — Padrão",
          "custo": "4\ud83d",
          "recurso": "fo",
          "tipo": "padrao",
          "kind": "magia",
          "desc": "Duplica uma magia a sua escolha em alvo, permitindo repetir ela no mesmo turno, mas fica com status ABALADO após o conjuro. Se o resultado dos dados de dano for o valor máximo, o Arcano recupera 1 de FO pela euforia mágica."
        }
      ],
      "passives": [
        {
          "name": "Ecos Arcanos",
          "desc": "Quando uma magia sua mata um inimigo, um missel magico salta dele, e atinge um inimigo a sua escolha causando 1d4 + 1 de dano arcano. Duas vezes por turno."
        },
        {
          "name": "Memória Fotográfica",
          "desc": "Pode ter duas magias extras memorizadas além do limite baseadas no seu nível."
        },
        {
          "name": "Geomancia Dinâmica",
          "desc": "Magias de área não causam dano em aliados. Além disso, ao conjurar uma magia de área, você pode mover um UNICO aliado (incluindo você mesmo) em 1 bloco antes da magia ser resolvida."
        },
        {
          "name": "Ressonância Instável",
          "desc": "Sempre que você derrotar um inimigo com uma magia, a energia gasta nessa magia é convertida em um escudo arcano igual ao custo original da magia. Este escudo dura até o início do seu próximo turno."
        },
        {
          "name": "Especialista Elemental",
          "desc": "Escolha um elemento. Magias dele causam +1 dano fixo e custam 1🔵 a menos. Outros elementos custam 1🔵 a mais."
        }
      ]
    },
    {
      "id": "agil",
      "name": "Ágil (Astuto)",
      "icon": "🪃",
      "color": "#3ca358",
      "glow": "rgba(60, 163, 88, 0.55)",
      "bgTint": "#081208",
      "isMagic": false,
      "profAttrs": [
        "des",
        "int"
      ],
      "profLabel": "DES, INT",
      "hpBase": 20,
      "hpScale": "+ 1d8 + CON por nível",
      "stBase": 8,
      "stScale": "+ 2 a cada nível múltiplo de 3",
      "foBase": 8,
      "foScale": "+ 1 a cada nível múltiplo de 3",
      "recSt": 6,
      "recFo": 3,
      "recFoAddArc": false,
      "recLabel": "🟡 6 / 🔵 3",
      "tagline": "Velocidade letal, precisão tática e mobilidade em combate.",
      "baseSkills": [
        {
          "id": "agil-esquiva-do-astuto",
          "name": "Esquiva do Astuto",
          "rawName": "⚪ Esquiva do Astuto",
          "costLabel": "2🟡 — Rápida",
          "custo": "2\ud83d",
          "recurso": "st",
          "tipo": "rapida",
          "kind": "tecnica",
          "desc": "Reduz um dano recebido pela metade. Uma vez a cada 2 turnos."
        },
        {
          "id": "astuto-golpe-nas-costas",
          "name": "Golpe nas Costas",
          "rawName": "Golpe nas Costas",
          "costLabel": "4🟡 — Padrão",
          "custo": "4\ud83d",
          "recurso": "st",
          "tipo": "padrao",
          "kind": "tecnica",
          "desc": "Só pode ser usado se estiver atrás ou no flanco do inimigo. Causa dano da arma + 2 dados extras do mesmo tipo. Se matar, recupera 2🟡. Aumenta para + 1 dado junto com os aumentos de proeficiencia"
        }
      ],
      "passives": [
        {
          "name": "Instinto de Fuga",
          "desc": "Sempre que HP cair abaixo de 30%, pode se mover 4 blocos imediatamente como reação gratuita."
        },
        {
          "name": "Olho Clínico",
          "desc": "No início do turno, até 3x por combate, observa um inimigo gratuitamente descobrindo uma fraqueza. O mestre escolhe qual informação revelar."
        },
        {
          "name": "Rataria",
          "desc": "Pode entrar em furtividade como ação rápida gastando 1🟡, uma vez a cada 2 turnos."
        },
        {
          "name": "Veneno Natural",
          "desc": "Produz uma dose de veneno fraco por descanso longo. Causa 1d4 por turno por 2 turnos. Armazena até 3 doses."
        },
        {
          "name": "Ladrão de Oportunidade",
          "desc": "Quando inimigo adjacente usar um item, pode gastar 1🟡 como reação para roubar e interromper (teste de DEX vs DEX)."
        }
      ]
    },
    {
      "id": "semblante",
      "name": "Bom Semblante",
      "icon": "✨",
      "color": "#e8b84b",
      "glow": "rgba(232, 184, 75, 0.55)",
      "bgTint": "#181206",
      "isMagic": true,
      "profAttrs": [
        "car",
        "sab"
      ],
      "profLabel": "CAR, SAB",
      "hpBase": 20,
      "hpScale": "+ 1d8 + CON por nível",
      "stBase": 6,
      "stScale": "+ 2 a cada 4 níveis",
      "foBase": 10,
      "foScale": "+ 2 a cada nível múltiplo de 3",
      "recSt": 4,
      "recFo": 1,
      "recFoAddArc": true,
      "recLabel": "🟡 4 / 🔵 1 + mod Arcano",
      "tagline": "Presença inspiradora, suporte versátil, cura e influência social.",
      "baseSkills": [
        {
          "id": "semblante-ajudinha",
          "name": "Ajudinha",
          "rawName": "⚪ Ajudinha",
          "costLabel": "2🔵 — Rápida",
          "custo": "2\ud83d",
          "recurso": "fo",
          "tipo": "rapida",
          "kind": "magia",
          "desc": "Cura 1d6 de um aliado a até 6 blocos de distância. Uma vez por turno."
        },
        {
          "id": "semblante-romper-malha",
          "name": "Romper Malha",
          "rawName": "Romper Malha",
          "costLabel": "1🟡 — Padrão",
          "custo": "1\ud83d",
          "recurso": "st",
          "tipo": "padrao",
          "kind": "tecnica",
          "desc": "Seu próximo golpe, reduz a armadura do alvo em 2 CA. (não acumula)"
        }
      ],
      "passives": [
        {
          "name": "Frescor",
          "desc": "Adiciona o mod de arcano em magias de cura utilizadas em aliados."
        },
        {
          "name": "Peito de Ferro",
          "desc": "Aumenta em +1 as reduções de dano impostas sobre aliados."
        },
        {
          "name": "Bem Feitor",
          "desc": "Adiciona o mod de arcano em testes de carisma, exceto intimidação."
        },
        {
          "name": "Presença Heroica",
          "desc": "Concede +1 em testes de resistência para aliados a até 3 blocos."
        },
        {
          "name": "Intervenção do Herói",
          "desc": "Após curar um aliado, pode gastar 1🟡 para atacar qualquer alvo adjacente."
        }
      ]
    },
    {
      "id": "estranho",
      "name": "O Estranho (? ? ?)",
      "icon": "🎭",
      "color": "#b855f7",
      "glow": "rgba(184, 85, 247, 0.55)",
      "bgTint": "#0e0618",
      "isMagic": false,
      "profAttrs": [
        "sab",
        "car"
      ],
      "profLabel": "SAB, CAR",
      "hpBase": 20,
      "hpScale": "+ 1d8 + CON por nível",
      "stBase": 7,
      "stScale": "+ 1 a cada nível par",
      "foBase": 7,
      "foScale": "+ 2 a cada 4 níveis",
      "recSt": 5,
      "recFo": 4,
      "recFoAddArc": false,
      "recLabel": "🟡 5 / 🔵 4",
      "tagline": "Imprevisível e enigmático, equilibrando corpo, mente e forças ocultas.",
      "baseSkills": [
        {
          "id": "estranho-sem-explica-o",
          "name": "Sem Explicação",
          "rawName": "⚪ Sem Explicação",
          "costLabel": "Passiva",
          "custo": "Passiva",
          "recurso": "st",
          "tipo": "padrao",
          "kind": "tecnica",
          "desc": "Pode usar tanto 🟡 quanto 🔵 em habilidades que normalmente exigem apenas um dos dois — o custo permanece o mesmo, mas a fonte é flexível."
        },
        {
          "id": "olhar-vazio",
          "name": "Olhar Vazio",
          "rawName": "Olhar Vazio",
          "costLabel": "2🔵 — Padrão",
          "custo": "2\ud83d",
          "recurso": "fo",
          "tipo": "padrao",
          "kind": "magia",
          "desc": "Fixa os olhos num inimigo. O custo das suas habilidades é aumentado em 50% em qualquer criatura que não seja você até o final do turno dele. Não funciona contra inimigos sem mente."
        }
      ],
      "passives": [
        {
          "name": "Presença perturbadora",
          "desc": "No início do turno de um inimigo, se ele terminou o turno anterior sem realizar nenhuma ação agressiva contra você (mesmo que tenha se movido), ele deve testar conhecimento. Se falhar, fica Tonto."
        },
        {
          "name": "Eco do Outro Lado",
          "desc": "Uma vez por combate, quando você chegar a 30% HP ou menos, recupera 2🔵 automaticamente — algo dentro de você reage ao perigo."
        },
        {
          "name": "Limiar Instável",
          "desc": "Ao zerar FO, pode continuar usando habilidades de FO gastando 2🟡 por 1🔵. O custo dobra a cada uso consecutivo assim neste combate."
        },
        {
          "name": "Memória Fragmentada",
          "desc": "No início de cada combate, rola 1d4 discretamente (o mestre sabe o resultado). Naquele turno numerado, uma habilidade sua não gasta o custo — a entidade a cobre."
        },
        {
          "name": "Corpo Estranho",
          "desc": "Efeitos de veneno, medo e encantamento têm 50% de chance de falhar contra você — sua mente já está tão ocupada que intruso externo não encontra espaço."
        }
      ]
    }
  ],
  "races": [
    {
      "id": "humanos-solares",
      "group": "☀️ Filhos de Auren — Sol",
      "name": "🌟 Humanos Solares",
      "color": "#e8b84b",
      "deus": "Auren, o Eterno Radiante",
      "lore": "A raça mais comum. Criados do fogo primordial de Auren, não são os mais fortes nem os mais sábios — mas são os mais adaptáveis.",
      "traits": [
        {
          "label": "PASSIVA — Chama Interior",
          "desc": "Imune a veneno e doença. Uma vez por descanso longo, quando chegar a 0 HP, fica em 1 HP em vez de cair.",
          "kind": "passiva"
        },
        {
          "label": "ESCALA — Bênção de Auren (nível 5)",
          "desc": "Curas recebidas curam +2 HP adicionais. No nível 10, esse bônus sobe para +1d4.",
          "kind": "escala"
        }
      ]
    },
    {
      "id": "iluminados",
      "group": "☀️ Filhos de Auren — Sol",
      "name": "✨ Iluminados",
      "color": "#e8b84b",
      "deus": "Auren — linhagem abençoada",
      "lore": "Humanos nascidos com traços angélicos — olhos que brilham no escuro, cabelo branco prateado. Raros e perseguidos por cultos de Verath como heresia ambulante.",
      "traits": [
        {
          "label": "PASSIVA — Aura de Serenidade",
          "desc": "Criaturas não-hostis em 3 blocos ao redor não podem ser afetadas por medo enquanto você estiver consciente.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Toque da Luz",
          "desc": "Cura 1d6 HP em si mesmo ou em aliado adjacente.",
          "kind": "ativa"
        },
        {
          "label": "ESCALA (nível 8)",
          "desc": "Toque da Luz passa a curar 2d6 e alcança até 2 blocos.",
          "kind": "escala"
        }
      ]
    },
    {
      "id": "kattes",
      "group": "🌙 Filhos de Verath — Lua",
      "name": "🐱 Kattes",
      "color": "#c06de0",
      "deus": "Verath, o Sem Rosto",
      "lore": "Pequenos, felinos e incomensuravelmente azarentos para quem está ao redor. Vivem sobre Tibia, uma tartaruga colossal que carrega sua cidade nas costas.",
      "traits": [
        {
          "label": "PASSIVA — Gato Negro",
          "desc": "Pode forçar um alvo em até 4 blocos a rerolar qualquer teste e ficar com o pior resultado.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Sorte do Katte",
          "desc": "Rerola qualquer teste seu e fica com o melhor resultado.",
          "kind": "ativa"
        },
        {
          "label": "PASSIVA — Pequeno e Rápido",
          "desc": "+1 bloco de movimento base. Inimigos de tamanho Grande ou maior têm -1 para te acertar.",
          "kind": "passiva"
        }
      ]
    },
    {
      "id": "filhos-de-ossian",
      "group": "🌙 Filhos de Verath — Lua",
      "name": "⏳ Filhos de Ossian",
      "color": "#9aa8d8",
      "deus": "Ossian, o Contador — Saturno",
      "lore": "Humanos de pele acinzentada, nascidos de um breve momento em que o Tempo se esqueceu de contar e a Lua se deixou tocar. Carregam memórias fragmentadas de vidas passadas, ecos de um pacto entre o fim e o nada. Ossian os devolve ao mundo não por piedade, mas para que cada conta pendente seja selada sob o olhar de uma deusa que já não possui rosto para chorar.",
      "traits": [
        {
          "label": "PASSIVA — Memória de Outra Vida",
          "desc": "No nível 1, escolha uma skill BASE de qualquer arquétipo diferente do seu. Você a conhece de uma vida anterior e a usa pagando o custo normalmente.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Difícil de Matar",
          "desc": "Quando cair a 0 HP, faz um teste. Se passar, fica em 1 HP. Uma vez por combate.",
          "kind": "passiva"
        }
      ]
    },
    {
      "id": "elfos-de-sylveth",
      "group": "🌿 Elfos — Discípulos Divididos",
      "name": "🌫️ Elfos de Sylveth",
      "color": "#7bd48c",
      "deus": "Sylveth, o Mensageiro Duplo — Mercúrio",
      "lore": "Chamados de mi entre si, vivem nas fronteiras entre reinos como espiões, comerciantes e intermediários. Não têm pátria fixa e consideram isso vantagem.",
      "traits": [
        {
          "label": "PASSIVA — Língua Dupla",
          "desc": "Sempre rola com vantagem em testes sociais em primeiros encontros. Percebe automaticamente mentiras óbvias.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Desaparecer",
          "desc": "Entra em furtividade mesmo sem cobertura por 1 turno.",
          "kind": "ativa"
        }
      ]
    },
    {
      "id": "elfos-de-val-hir",
      "group": "🌿 Elfos — Discípulos Divididos",
      "name": "⚡ Elfos de Val'hir",
      "color": "#76a0ff",
      "deus": "Val'hir, o Trovejante",
      "lore": "Guerreiros-sacerdotes com marcas de nascença que lembram raios. Para eles, toda batalha é uma oração. Recuar é heresia.",
      "traits": [
        {
          "label": "PASSIVA — Oração de Batalha",
          "desc": "A cada inimigo que você derruba, recupera 1🟡 imediatamente.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Raio de Val'hir",
          "desc": "Linha reta de 6 blocos, 1d8 elétrico. Nível 5: 2d8. Nível 10: 3d8 e atinge todos na linha.",
          "kind": "ativa"
        },
        {
          "label": "ATIVA — Sem Recuo",
          "desc": "Você pode ignorar um efeito de empurrar ou derrubar involuntários uma vez por descanso longo.",
          "kind": "ativa"
        }
      ]
    },
    {
      "id": "elfos-de-sangue",
      "group": "🌿 Elfos — Discípulos Divididos",
      "name": "🌹 Elfos de Sangue",
      "color": "#e87098",
      "deus": "",
      "lore": "Deusa: Mirael, a Tecelã dos Laços — Vênus",
      "traits": [
        {
          "label": "PASSIVA — Presença Irresistível",
          "desc": "Um inimigo que te ataque deve fazer um teste ou perder a ação padrão por 1 turno, paralisado pelo seu charme.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Laço de Mirael",
          "desc": "Vínculo com alvo em 5 blocos: dano que você recebe nos próximos 2 turnos é reduzido em 2 e transferido parcialmente ao alvo.",
          "kind": "ativa"
        }
      ]
    },
    {
      "id": "anoes-de-coracao-de-ouro",
      "group": "⛏️ Anões — Filhos de Gorrath",
      "name": "💛 Anões de Coração de Ouro",
      "color": "#e2c57f",
      "deus": "Gorrath, o Pai Imóvel — Terra",
      "lore": "Construtores, comerciantes e guardiões de tumbas. Acreditam que Gorrath os criou para cuidar do que permanece: cidades, memórias e aliados caídos.",
      "traits": [
        {
          "label": "PASSIVA — Resistência de Gorrath",
          "desc": "+4 HP base. +1 HP adicional por nível além do normal do arquétipo.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Não Abandona os Seus",
          "desc": "Quando aliado adjacente chegar a 0 HP, pode estabilizá-lo como reação gratuita sem custo de ação.",
          "kind": "passiva"
        },
        {
          "label": "ESCALA (nível 6)",
          "desc": "+2 HP adicionais por nível em vez de +1.",
          "kind": "escala"
        }
      ]
    },
    {
      "id": "anoes-de-sangue-de-pedra",
      "group": "⛏️ Anões — Filhos de Gorrath",
      "name": "🪨 Anões de Sangue de Pedra",
      "color": "#b8bcc8",
      "deus": "Gorrath — linhagem ancestral",
      "lore": "A linhagem mais antiga. Mais fechados, mais lentos para confiar, mais duros para matar. Dizem descender do núcleo da terra.",
      "traits": [
        {
          "label": "PASSIVA — Pele de Pedra",
          "desc": "Redução de dano de 1 contra todo dano físico. Nível 7: sobe para 2. Nível 13: sobe para 3.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Inabalável",
          "desc": "Imune a efeitos de medo. Dano de veneno reduzido à metade.",
          "kind": "passiva"
        }
      ]
    },
    {
      "id": "orcs-de-val-hir",
      "group": "⚙️ Máquinas de Guerra",
      "name": "🪓 Orcs de Val'hir",
      "color": "#b85a5a",
      "deus": "Val'hir, o Trovejante",
      "lore": "Brutamontes puros. Os orcs se divertem com o sofrimento de qualquer um que não seja de sua raça e tratam guerra como caça, dominação e espetáculo.",
      "traits": [
        {
          "label": "PASSIVA — Crueldade de Guerra",
          "desc": "Sempre que um alvo cair abaixo de 50% HP, você recupera 1🟡 e causa +1 de dano contra ele até o fim do combate.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Brutamontes",
          "desc": "+2 em testes para arrombar, empurrar, quebrar ou derrubar. Inimigos menores têm -1 em testes do mesmo tipo contra você.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Burros",
          "desc": "Orcs tem desvantagem natural contra testes de enganação.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Riso de Sangue",
          "desc": "Um alvo em até 4 blocos faz teste de SAB ou CAR. Se falhar, fica Intimidado por 1 turno e sofre -1 dado no próximo ataque contra orcs.",
          "kind": "ativa"
        }
      ]
    },
    {
      "id": "galapians-anfibios",
      "group": "🌊 Galapians — Filhos de Thalvorn e Aethon",
      "name": "🐊 Galapians Anfíbios",
      "color": "#7fd0ec",
      "deus": "Thalvorn, o Sem Fundo — Netuno",
      "lore": "Criaturas de origem cósmica e biologia inexplicável. Vivem entre terra e água. Seus olhos não piscam nunca.",
      "traits": [
        {
          "label": "PASSIVA — Anfíbio",
          "desc": "Respira embaixo d'água. Sem penalidades em combate aquático. Natação igual à caminhada.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Sentido Lateral",
          "desc": "Detecta movimento em 6 blocos sem visão. Não pode ser surpreendido em ambientes úmidos.",
          "kind": "passiva"
        }
      ]
    },
    {
      "id": "galapians-terrestres",
      "group": "🌊 Galapians — Filhos de Thalvorn e Aethon",
      "name": "🦎 Galapians Terrestres",
      "color": "#9dd07d",
      "deus": "",
      "lore": "Origem: Renegados de Thalvorn",
      "traits": [
        {
          "label": "PASSIVA — Adaptação",
          "desc": "Uma vez por sessão, pode copiar uma passiva racial de outro personagem do grupo e usá-la até o próximo descanso longo.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Pele Grossa",
          "desc": "+2 de CA base. Não usa armadura — a pele já protege.",
          "kind": "passiva"
        }
      ]
    },
    {
      "id": "fragmentos-de-aethon",
      "group": "🌊 Galapians — Filhos de Thalvorn e Aethon",
      "name": "🌀 Fragmentos de Aethon",
      "color": "#a0a0e8",
      "deus": "Aethon, o Primeiro Vazio — Urano",
      "lore": "Nenhum se parece com outro. Cada Fragmento é fisicamente único: alguns têm quatro braços, outros parecem borrados na visão periférica.",
      "traits": [
        {
          "label": "PASSIVA — Forma Incoerente",
          "desc": "Ao ser atacado, pode jogar um d20, se tirar par o ataque erra.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Ecoar Aethon",
          "desc": "Todos os inimigos adjascentes fazem seu proxímo teste com desvantagem.",
          "kind": "ativa"
        },
        {
          "label": "PASSIVA — Além da Compreensão",
          "desc": "Imune a leitura de mente, adivinhação e magias que tentem prever suas ações.",
          "kind": "passiva"
        }
      ]
    },
    {
      "id": "elemental",
      "group": "🔥 Elementais — Sem Deus, Só Natureza",
      "name": "🌪️ Elemental",
      "color": "#f49b70",
      "deus": "",
      "lore": "Origem: forças primordiais — sem deus",
      "traits": [
        {
          "label": "🔥 FOGO — Calor Irradiante",
          "desc": "Início de cada turno: todos os inimigos adjacentes recebem 1d4 de fogo. Nível 8: 1d6. Nível 14: 1d8.",
          "kind": "passiva"
        },
        {
          "label": "💧 ÁGUA — Forma Maleável",
          "desc": "+1 CA permanente. Nível 6: +2. Nível 12: +3. Sem dano de quedas de até 6 blocos.",
          "kind": "passiva"
        },
        {
          "label": "🪨 TERRA — Corpo de Pedra",
          "desc": "Redução de dano de 2 físico. Nível 7: 3. Nível 13: 4. Em troca, -1 bloco de movimento.",
          "kind": "passiva"
        },
        {
          "label": "🌬️ AR — Passo Leve",
          "desc": "+2 blocos de movimento. Passa por inimigos sem ataques de oportunidade. Nível 5: planagem curta de 4 blocos em queda.",
          "kind": "passiva"
        }
      ],
      "chooseOneTrait": true
    },
    {
      "id": "humanos-da-tempestade",
      "group": "⚡ Linhagens Raras",
      "name": "🌩️ Humanos da Tempestade",
      "color": "#9cb8ff",
      "deus": "Val'hir, o Trovejante",
      "lore": "Linhagem humana rara com marcas de nascença que lembram raios. Surgem mais em regiões de guerra constante, como se Val'hir os plantasse no conflito.",
      "traits": [
        {
          "label": "PASSIVA — Marca do Trovão",
          "desc": "Imune a dano elétrico. Quando atingido por dano elétrico, recupera 1🟡 em vez de sofrer dano.",
          "kind": "passiva"
        },
        {
          "label": "ATIVA — Descarga",
          "desc": "Dano da arma +1d6 elétrico + Atordoado por 1 turno. Nível 6: +2d6.",
          "kind": "ativa"
        }
      ]
    },
    {
      "id": "mortos-vivos-conscientes",
      "group": "⚡ Linhagens Raras",
      "name": "💀 Mortos-Vivos Conscientes",
      "color": "#c8b8d8",
      "deus": "Ossian, o Contador — Saturno",
      "lore": "Não são criaturas de horror: são almas que Ossian permitiu retornar por dívida ou propósito incompleto. Lembram quem foram e carregam esse peso.",
      "traits": [
        {
          "label": "PASSIVA — Além da Morte",
          "desc": "Imune a veneno, doença e medo. Não precisa comer, dormir ou respirar. Curas mágicas curam metade do valor normal.",
          "kind": "passiva"
        },
        {
          "label": "PASSIVA — Propósito Incompleto",
          "desc": "Escolha um objetivo narrativo no nível 1. Enquanto o perseguir ativamente: +1 em todos os testes. Se abandonar, perde a passiva permanentemente.",
          "kind": "passiva"
        },
        {
          "label": "ESCALA (nível 10) — Concessão de Ossian",
          "desc": "Uma vez por sessão, volta com 1 HP se cair a 0. Ossian ainda tem planos para você.",
          "kind": "escala"
        }
      ]
    }
  ],
  "deities": [
    {
      "id": "auren-o-eterno-radiante",
      "name": "☀️ 🌟 Auren — O Eterno Radiante",
      "color": "#e8b84b",
      "dominios": "Luz, Cura, Pureza, Vida",
      "desc": "O mais adorado do panteão. Auren não é gentil, é inevitável como o amanhecer. Criou os humanos do próprio fogo e considera toda chama acesa um fragmento de si.",
      "extra": [
        "Adorado por clérigos, paladinos, curandeiros e agricultores que dependem da luz.",
        "Raças associadas Humanos Solares · Iluminados."
      ]
    },
    {
      "id": "sylveth-o-mensageiro-duplo",
      "name": "☿️ 🌫️ Sylveth — O Mensageiro Duplo",
      "color": "#73d2bd",
      "dominios": "Comércio, Segredos, Fronteiras, Viagens",
      "desc": "Sem templo fixo: seus altares vivem em encruzilhadas, portos e mercados noturnos. Sylveth não julga intenção, apenas registra acordos e cobra na hora mais inconveniente.",
      "extra": [
        "Adorado por mercadores, espiões, viajantes, ladrões e diplomatas.",
        "Raças associadas Elfos de Sylveth."
      ]
    },
    {
      "id": "mirael-a-tecela-dos-lacos",
      "name": "♀️ 🌹 Mirael — A Tecelã dos Laços",
      "color": "#ea7fa6",
      "dominios": "Amor, Beleza, Manipulação, Vínculos",
      "desc": "Para Mirael, amor e manipulação são ferramentas da mesma arte. Tudo existe para ser desejado por outra coisa, e essa tensão mantém o mundo coeso.",
      "extra": [
        "Adorado por bardos, sedutores, artistas e cortes reais.",
        "Raças associadas Elfos de Sangue."
      ]
    },
    {
      "id": "gorrath-o-pai-imovel",
      "name": "🌍 ⛰️ Gorrath — O Pai Imóvel",
      "color": "#d6c39a",
      "dominios": "Terra, Resistência, Mortos, Permanência",
      "desc": "Gorrath não fala, observa. Existia antes da adoração e seguirá depois dela. Mineiros e agricultores lhe pedem permissão antes de tocar o chão.",
      "extra": [
        "Adorado por anões, mineiros, agricultores e coveiros.",
        "Raças associadas Anões de Coração de Ouro · Anões de Sangue de Pedra."
      ]
    },
    {
      "id": "verath-o-sem-rosto",
      "name": "🌙 👁️ Verath — O Sem Rosto",
      "color": "#b8a0e8",
      "dominios": "Trevas, Segredos, Maldições, Inevitabilidade",
      "desc": "Verath não é puro mal, é inevitável. Representa o que existe quando a luz se apaga. Seus cultos respeitam a escuridão como estado primordial.",
      "extra": [
        "Adorado por cultistas, nekromantes, criaturas noturnas, licantrópicos e O Estranho.",
        "Raças associadas Kattes · criaturas malditas · licantrópicos."
      ]
    },
    {
      "id": "val-hir-o-trovejante",
      "name": "♂️/♃ ⚡ Val'hir — O Trovejante",
      "color": "#8fa9ff",
      "dominios": "Guerra, Tempestade, Força, Honra Marcial",
      "desc": "Val'hir não distingue justo de injusto: só forte de fraco. Para ele, toda batalha é oração e toda morte em combate é oferenda.",
      "extra": [
        "Adorado por guerreiros, mercenários, generais e combatentes devotos.",
        "Raças associadas Elfos de Val'hir · Humanos da Tempestade."
      ]
    },
    {
      "id": "ossian-o-contador",
      "name": "♄ ⏳ Ossian — O Contador",
      "color": "#c1c1df",
      "dominios": "Tempo, Morte, Memória, Inevitabilidade",
      "desc": "Não condena nem absolve, apenas registra. Em raros casos permite retorno, não por misericórdia, mas por registro incompleto.",
      "extra": [
        "Adorado por clérigos funerários, escribas, anciãos e quem teme ser esquecido.",
        "Raças associadas Filhos de Ossian · Mortos-Vivos Conscientes."
      ]
    },
    {
      "id": "aethon-o-primeiro-vazio",
      "name": "⛢ 🌀 Aethon — O Primeiro Vazio",
      "color": "#a8b0ea",
      "dominios": "Cosmos, Loucura, Incompreensível, Origem",
      "desc": "O mais antigo e menos adorado. Olhar para ele por tempo demais quebra algo na mente. É tratado por muitas teologias como o acidente primordial.",
      "extra": [
        "Adorado por ninguém de sã consciência; estudado por magos obsessivos, O Possuído e filósofos insones.",
        "Raças associadas Fragmentos de Aethon · Galapians Anfíbios."
      ]
    },
    {
      "id": "thalvorn-o-sem-fundo",
      "name": "♆ 🌊 Thalvorn — O Sem Fundo",
      "color": "#76cfe9",
      "dominios": "Mares, Profundezas, Tempestades, Segredos Submersos",
      "desc": "Se Val'hir é a tempestade no céu, Thalvorn é a que afoga em silêncio. Marinheiros fazem oferendas por medo de que o mar se lembre deles.",
      "extra": [
        "Adorado por marinheiros, pescadores, Galapians Anfíbios e viajantes do mar.",
        "Raças associadas Galapians Anfíbios · (renegados: Galapians Terrestres)."
      ]
    },
    {
      "id": "",
      "name": "❓ ??????",
      "color": "#bdbdbd",
      "dominios": "",
      "desc": "ele não existe",
      "extra": []
    }
  ],
  "spells": [
    {
      "id": "projetil-arcano",
      "name": "Projétil Arcano",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Dispara um projétil de energia pura em um alvo. Causa 1d8 de dano. Sem elemento, sem resistências — funciona em absolutamente tudo.",
      "kind": "magia"
    },
    {
      "id": "explosao",
      "name": "Explosão",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Detonação de energia em área de 3x3 blocos ao redor de um ponto. Todos os alvos recebem 2d6 de dano. Aliados inclusos se não houver cuidado com posicionamento.",
      "kind": "magia"
    },
    {
      "id": "irradiar",
      "name": "Irradiar",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Causa 1d8 de dano a um alvo a até 18 blocos de distancia.",
      "kind": "magia"
    },
    {
      "id": "esfera-elemental",
      "name": "Esfera Elemental",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Cria uma explosão de energia em um raio de 3 blocos. Escolha um elemento: o dano é 2d8 do tipo escolhido e aplica um efeito leve (ex: Fogo deixa o alvo Incendiado, Gelo deixa Lento, Elétrico reduz a esquiva).",
      "kind": "magia"
    },
    {
      "id": "infusao-elemental",
      "name": "Infusão Elemental",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Você infunde uma arma ou objeto com um elemento escolhido. Pelos próximos 2 turnos, ataques realizados com ele causam +1d6 de dano adicional do elemento.",
      "kind": "magia"
    },
    {
      "id": "lamina-elemental",
      "name": "Lâmina Elemental",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Cria uma lâmina de energia pura ao seu redor. Realiza um ataque corpo a corpo contra todos os inimigos adjacentes (1 bloco). Causa 1d8+3 de dano do elemento escolhido.",
      "kind": "magia"
    },
    {
      "id": "disparo-multi-elemental",
      "name": "Disparo Multi-Elemental",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Dispara 3 dardos de energia. Cada um pode ter um elemento diferente à sua escolha. Cada dardo causa 1d4 +1 de dano.",
      "kind": "magia"
    },
    {
      "id": "muralha-elemental",
      "name": "Muralha Elemental",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Ergue uma linha de 5 blocos de pura energia elemental. Criaturas que atravessarem ou terminarem o turno nela sofrem 2d6 de dano do elemento escolhido.",
      "kind": "magia"
    },
    {
      "id": "explosao-de-singularidade",
      "name": "Explosão de Singularidade",
      "custo": "6🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Concentra energia elemental em um único ponto. Causa 4d8 de dano elemental. Se o alvo for vulnerável a esse elemento, o dano é dobrado.",
      "kind": "magia"
    },
    {
      "id": "lanca-de-pedra",
      "name": "Lança de Pedra",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Conjura uma lança de rocha sólida e a arremessa em um alvo a até 10 blocos. Causa 1d10 de dano perfurante. Se o alvo estiver adjacente a uma parede ou obstáculo, recebe +1d4 extra pelo impacto.",
      "kind": "magia"
    },
    {
      "id": "terremoto-localizado",
      "name": "Terremoto Localizado",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "O chão em uma área 3x3 blocos treme violentamente. Todos os alvos na área recebem 2d6 de dano contundente e rolam FOR 13 ou ficam Derrubados. Estruturas frágeis na área colapsam.",
      "kind": "magia"
    },
    {
      "id": "flecha-de-gelo",
      "name": "Flecha de Gelo",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Projétil de gelo comprimido em um alvo a até 12 blocos. Causa 1d8 de dano de frio. Se o alvo já estiver com algum efeito de frio ativo, causa +1d6 extra e aplica Lento por 1 turno.",
      "kind": "magia"
    },
    {
      "id": "ventania-glacial",
      "name": "Ventania Glacial",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Cone de vento gelado de 4 blocos à sua frente. Todos os alvos recebem 2d6 de dano de frio e são empurrados 2 blocos para trás. O chão na área fica Escorregadio por 2 turnos — DES 11 ou cai ao se mover nele.",
      "kind": "magia"
    },
    {
      "id": "prisao-de-gelo",
      "name": "Prisão de Gelo",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Gelo brota do chão ao redor de um alvo a até 8 blocos. Causa 1d6 de dano de frio e Imobiliza por 2 turnos (FOR 14 para escapar como ação padrão). Enquanto preso, o alvo recebe +1 de dano de todas as fontes.",
      "kind": "magia"
    },
    {
      "id": "cuspe-acido",
      "name": "Cuspe Ácido",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Projétil de ácido concentrado em um alvo a até 8 blocos. Causa 1d6 de dano imediato e aplica Corrosão: o alvo perde 1d4 HP no início de cada turno por 2 turnos. Armaduras do alvo perdem 1 de CA enquanto Corrosão durar.",
      "kind": "magia"
    },
    {
      "id": "nuvem-toxica",
      "name": "Nuvem Tóxica",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Cria uma nuvem de gás venenoso em área 2x2 blocos por 3 turnos. Criaturas que iniciarem ou entrarem na área recebem 1d6 de veneno, ficam Envenenadas (1d4/turno por 2 turnos). CON 13 reduz o veneno à metade.",
      "kind": "magia"
    },
    {
      "id": "onda-de-choque",
      "name": "Onda de Choque",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Pulso sônico irradiando 3 blocos ao redor de você. Todos os alvos recebem 1d8 de dano sônico e rolam CON 12 ou ficam Atordoados por 1 turno. Estruturas de vidro e cristal na área são destruídas.",
      "kind": "magia"
    },
    {
      "id": "grito-dilacerante",
      "name": "Grito Dilacerante",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Cone de 5 blocos à sua frente. Todos os alvos recebem 3d6 de dano sônico. CON 14 reduz à metade. Falha: também ficam Ensurdecidos por 2 turnos — não podem ouvir ordens, canções ou habilidades que exijam som.",
      "kind": "magia"
    },
    {
      "id": "projetil-das-sombras",
      "name": "Projétil das Sombras",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Projétil de energia sombria em um alvo a até 14 blocos. Causa 1d8 de dano necrótico. Se usado de dentro de uma área de escuridão ou furtividade, causa +1d6 extra.",
      "kind": "magia"
    },
    {
      "id": "abraco-das-trevas",
      "name": "Abraço das Trevas",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Tentáculos de sombra brotam ao redor de um alvo a até 6 blocos. Causa 2d6 de dano necrótico e Imobiliza por 1 turno. Se o alvo estiver em área de escuridão, também fica Cego pelo mesmo turno.",
      "kind": "magia"
    },
    {
      "id": "ruptura-arcana",
      "name": "Ruptura Arcana",
      "custo": "8🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Concentra energia arcana bruta e a libera num único ponto a até 10 blocos. Causa 4d8 de dano arcano num raio de 1 bloco. Ignora resistências e reduções de dano de qualquer tipo — é energia pura, sem classificação elemental.",
      "kind": "magia"
    },
    {
      "id": "fragmentacao",
      "name": "Fragmentação",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Lança um projétil que explode ao atingir o alvo, espalhando fragmentos. Causa 1d6 no alvo principal e 1d4 em todos os alvos em 1 bloco ao redor dele. Útil contra grupos compactos.",
      "kind": "magia"
    },
    {
      "id": "estrondinho-de-luz",
      "name": "Estrondinho de Luz",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Causa 1d6 de dano a todos os alvos adjacentes. Atinge aliados.",
      "kind": "magia"
    },
    {
      "id": "bola-de-fogo",
      "name": "Bola de Fogo",
      "custo": "8🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Lança uma bola de fogo numa area de 5x5 que causa 6d6 de dano de fogo.",
      "kind": "magia"
    },
    {
      "id": "raio-concentrado",
      "name": "Raio Concentrado",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Feixe de energia contínuo em linha reta que atravessa tudo no caminho. Cada alvo recebe 1d6. Pode atingir múltiplos inimigos em sequência.",
      "kind": "magia"
    },
    {
      "id": "raio-tracante",
      "name": "Raio Traçante",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Um lampejo de luz se lança em direção de uma criatura, à sua escolha, dentro do alcance. Realize um ataque à distância com magia contra o alvo. Se atingir, o alvo sofre 4d6 de dano radiante e, a próxima jogada de ataque contra esse alvo, antes do final do seu próximo turno, terá vantagem, graças a penumbra mística cintilando no alvo, até então.",
      "kind": "magia"
    },
    {
      "id": "repreensao-infernal",
      "name": "Repreensão Infernal",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "rapida",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Você aponta seu dedo e a criatura que causou dano a você é, momentaneamente, envolta por chamas infernais. A criatura deve realizar um teste de resistência de Destreza. Ela sofre 2d10 de dano de fogo se falhar na resistência ou metade desse dano se obtiver sucesso.",
      "kind": "magia"
    },
    {
      "id": "raio-elemental",
      "name": "Raio elemental",
      "custo": "3🔵 (+ 2🔵)",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Você arremessa um cisco elemental em uma criatura ou objeto dentro do alcance. Faça um ataque à distância com magia contra o alvo. Se atingir, o alvo sofre 1d10 elemental. No nível 5, pode acrescentar 2🔵 para adicionar 1 dado do mesmo tipo até um máximo de 3d10 de dano.",
      "kind": "magia"
    },
    {
      "id": "misseis-magicos",
      "name": "Misseis magicos",
      "custo": "4🔵 (+ 1🔵)",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Você cria três dardos brilhantes de energia mística. Cada dardo atinge uma criatura, à sua escolha, que você possa ver, dentro do alcance. Um dardo causa 1d4 + 1 de dano de energia ao alvo. Todos os dardos atingem simultaneamente e você pode direciona-los para atingir uma criatura ou várias. Pode adicionar 1🔵 para adicionar um missel na conjuração até um maximo de +3 misseis.",
      "kind": "magia"
    },
    {
      "id": "mao-elemental",
      "name": "Mão elemental",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Splash em cone que atravessa tudo no caminho fazendo 1->3->5 nos blocos a frente. Cada alvo recebe 2d6. Pode atingir múltiplos inimigos em sequência.",
      "kind": "magia"
    },
    {
      "id": "relampago",
      "name": "Relâmpago",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Destruição",
      "scope": "geral",
      "desc": "Faz cair um feixe de luz eletrico num alvo a até 8 blocos de distancia, causando 2d8 de dano. (alvos molhados tomam +2 dados do mesmo tipo, e 1d8 de dano em todos os alvos dentro da zona de agua)",
      "kind": "magia"
    },
    {
      "id": "muralha",
      "name": "Muralha",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Cria uma parede magica que reduz o dano de projetil em nivel + mod arcano. a parede tem 3 blocos de tamanho e pode ser usado fora do turno.",
      "kind": "magia"
    },
    {
      "id": "aura-de-expurgo",
      "name": "Aura de Expurgo",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Você emana uma aura elemental. Escolha um elemento; você e aliados próximos ganham resistência a esse tipo de dano por 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "refracao-elemental",
      "name": "Refração Elemental",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Cria uma barreira cristalina que absorve o próximo ataque mágico de um elemento específico. O dano absorvido é convertido em 2🔵 para você.",
      "kind": "magia"
    },
    {
      "id": "pele-de-transmutacao",
      "name": "Pele de Transmutação",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Seu corpo assume propriedades elementais (ex: pedra, gelo ou fogo). Você ganha +2 de CA e reflete 1d4 de dano do mesmo tipo se for atingido em combate corpo a corpo. Dura 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "barreira",
      "name": "Barreira",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Cria uma parede imóvel de energia em linha de 2 blocos. Bloqueia movimento e projéteis. Dura 2 turnos ou até receber 10 de dano.",
      "kind": "magia"
    },
    {
      "id": "campo-antimagia",
      "name": "Campo Antimagia",
      "custo": "8🔵",
      "recurso": "fo",
      "tipo": "rapida",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Num espaço de 4x4, qualquer magia lançada falha, e magias lançadas em direção ao campo são anuladas. Dura 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "dissipar",
      "name": "Dissipar",
      "custo": "mesmo valor da magia conjurada🔵",
      "recurso": "fo",
      "tipo": "rapida",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Dissipa uma magia conjurada por um ser.",
      "kind": "magia"
    },
    {
      "id": "armadura-de-agathys",
      "name": "Armadura de Agathys",
      "custo": "3🔵 (+ 3🔵)",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Você recebe +5 HP temporário por 2 turnos. Enquanto estiver ativo, inimigos que te atingirem corpo-a-corpo sofrem 5 de dano de gelo. Pode gastar +3🔵 para aumentar o hp extra para 10 e 15 nos niveis 4 e 8.",
      "kind": "magia"
    },
    {
      "id": "ancora-protetora",
      "name": "Âncora Protetora",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "rapida",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Um aliado não pode ser empurrado ou deslocado por 2 turnos. Recebe -1 de movimento.",
      "kind": "magia"
    },
    {
      "id": "absorcao-parcial",
      "name": "Absorção Parcial",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Se sofrer um dano magico até seu próximo turno, converte metade do dano recebido em stamina.",
      "kind": "magia"
    },
    {
      "id": "intervencao",
      "name": "Intervenção",
      "custo": "1🔵",
      "recurso": "fo",
      "tipo": "rapida",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Você se torna o alvo do ataque no lugar de um aliado adjacente.",
      "kind": "magia"
    },
    {
      "id": "resistencia-elemental",
      "name": "Resistência Elemental",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Escolha um tipo de dano (fogo, gelo, etc). O alvo recebe -3 desse tipo de dano por 3 turnos.",
      "kind": "magia"
    },
    {
      "id": "absorcao",
      "name": "Absorção",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Proteção",
      "scope": "geral",
      "desc": "Absorve o próximo feitiço direcionado a um aliado. O dano mágico é convertido em até 4🔵 para você. O excedente ainda passa.",
      "kind": "magia"
    },
    {
      "id": "raiz-arcana",
      "name": "Raiz Arcana",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Um inimigo fica imobilizado por 1 turno — não pode se mover, mas ainda pode atacar e usar habilidades.",
      "kind": "magia"
    },
    {
      "id": "vinculo-elemental",
      "name": "Vínculo Elemental",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Conecta dois alvos com uma corrente elemental. Se um alvo sofrer dano elemental, o outro sofre 50% do mesmo dano. Dura 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "ancora-elemental",
      "name": "Âncora Elemental",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Cobre o alvo com um elemento denso (ex: lama ou gelo magnético). O alvo tem seu movimento reduzido pela metade e não pode realizar reações por 1 turno.",
      "kind": "magia"
    },
    {
      "id": "pulso-de-desorientacao",
      "name": "Pulso de Desorientação",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Um pulso elemental que não causa dano, mas cega ou silencia o alvo (dependendo do elemento escolhido: Luz cega, Som silencia) por 1 turno se falhar em um teste de resistência.",
      "kind": "magia"
    },
    {
      "id": "silencio",
      "name": "Silêncio",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Um inimigo fica Silenciado por 2 turnos — não pode usar magias ou habilidades que exijam vocalização.",
      "kind": "magia"
    },
    {
      "id": "marca-da-fraqueza",
      "name": "Marca da Fraqueza",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Um inimigo marcado sofre -2 em testes de resistência por 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "marca-da-verdade",
      "name": "Marca da Verdade",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Marca uma area de 3x3 blocos por 2 turnos ou 10 min fora de combate. Seres dentro da area não podem mentir.",
      "kind": "magia"
    },
    {
      "id": "lentidao-arcana",
      "name": "Lentidão Arcana",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Um inimigo tem suas ações reduzidas para apenas 1 ação padrão por 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "dreno-de-mana",
      "name": "Dreno de Mana",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Toca um alvo e drena 1d6 de FO do mesmo. Teste de sabedoria reduz metade.",
      "kind": "magia"
    },
    {
      "id": "corta-cura",
      "name": "Corta Cura",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Amaldiçoa um alvo a até 8 blocos com energia necrótica. O alvo faz teste de CON contra sua CD Mágica; se falhar, recebe Corta Cura por 2 turnos — qualquer cura direcionada a ele é anulada.",
      "kind": "magia"
    },
    {
      "id": "nevoa-confusa",
      "name": "Névoa Confusa",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Área 3x3 blocos por 2 turnos. Magias conjuradas dentro nevoa podem gerar efeitos aleatorios. jogue 1d6 -> 1-2 conjurador toma 1d6 de dano, 3-4 a magia cura o alvo em 1d6 5-6 a magia se volta contra o conjurador.",
      "kind": "magia"
    },
    {
      "id": "imobilizar-pessoa",
      "name": "Imobilizar Pessoa",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Imobilizar um ser humanoide impedindo movimento por 10 turnos. Teste de sabedoria anula o efeito.",
      "kind": "magia"
    },
    {
      "id": "chover",
      "name": "Chover",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Faz chover numa área de 4x4, deixando a zona molhada. Algumas habilidades tem efeitos extras em zonas assim.",
      "kind": "magia"
    },
    {
      "id": "hastear",
      "name": "Hastear",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Suporte",
      "scope": "geral",
      "desc": "Um aliado ganha uma ação rápida extra de graça no seu próximo turno. Não acumula.",
      "kind": "magia"
    },
    {
      "id": "amplificar",
      "name": "Amplificar",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Suporte",
      "scope": "geral",
      "desc": "O próximo ataque ou magia de um aliado causa +1 dado extra de dano. Deve ser usado antes da ação dele.",
      "kind": "magia"
    },
    {
      "id": "empenho",
      "name": "Empenho",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Suporte",
      "scope": "geral",
      "desc": "O aliado alvo desse buff recebe 1d4 para usar a qualquer momento que queira em testes no geral. O efeito não acumula. No nivel 5 pode gastar 2🔵 extra para aumentar o dado para 1d6. No nivel 11 essa skill pode ser considerada rápida ao gastar + 1🔵 extra.",
      "kind": "magia"
    },
    {
      "id": "canalizar-energia",
      "name": "Canalizar Energia",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Suporte",
      "scope": "geral",
      "desc": "Um aliado recupera +2 de stamina imediatamente.",
      "kind": "magia"
    },
    {
      "id": "vinculo-arcano",
      "name": "Vínculo Arcano",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Suporte",
      "scope": "geral",
      "desc": "Divide o dano entre dois aliados por 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "visao-arcana",
      "name": "Visão Arcana",
      "custo": "1🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Suporte",
      "scope": "geral",
      "desc": "Você enxerga criaturas invisíveis, armadilhas mágicas e ilusões em 5 blocos por 2 turnos ou 10 minutos fora de combate.",
      "kind": "magia"
    },
    {
      "id": "teletransporte-menor",
      "name": "Teletransporte Menor",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Suporte",
      "scope": "geral",
      "desc": "Você ou um aliado consentindo se teletransporta até 5 blocos instantaneamente. Não provoca reações.",
      "kind": "magia"
    },
    {
      "id": "cura-menor",
      "name": "Cura Menor",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Restaura 1d6+2 HP em um aliado tocado ou em até 2 blocos.",
      "kind": "magia"
    },
    {
      "id": "cura-maior",
      "name": "Cura Maior",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Restaura 3d8 HP em um aliado. Pode ser usado à distância de até 4 blocos.",
      "kind": "magia"
    },
    {
      "id": "cura-radiante",
      "name": "Cura Radiante",
      "custo": "10🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Banha um aliado em luz restauradora pura, recuperando 4d8 + 8 HP e curando inclusive feridas sérias. Pode ser usado à distância de até 4 blocos.",
      "kind": "magia"
    },
    {
      "id": "regeneracao-leve",
      "name": "Regeneração Leve",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Um aliado recupera 1d4 HP por turno durante 3 turnos.",
      "kind": "magia"
    },
    {
      "id": "renovar",
      "name": "Renovar",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Limpeza",
      "scope": "geral",
      "desc": "O alvo pode realizar imediatamente um Teste de Resistência contra um efeito que o esteja afetando (com bônus de +5).",
      "kind": "magia"
    },
    {
      "id": "purificar",
      "name": "Purificar",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Remove um status negativo não magico do alvo, como sangramento, envenenamento, etc.",
      "kind": "magia"
    },
    {
      "id": "estabilizar",
      "name": "Estabilizar",
      "custo": "1🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Um aliado com 0 HP não morre neste turno — fica estável com 1 HP. Não é cura, é prevenção de morte imediata.",
      "kind": "magia"
    },
    {
      "id": "circulo-de-cura",
      "name": "Círculo de Cura",
      "custo": "6🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Um pulso de luz curativa em área de 3x3 blocos ao redor de um ponto em até 4 blocos. Todos os aliados na área recuperam 2d6 HP. A cada 2🔵 extra gastos, a cura aumenta em 1d6 (máx 8🔵, cura de 3d6).",
      "kind": "magia"
    },
    {
      "id": "pulso-vital",
      "name": "Pulso Vital",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "rapida",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Ação rápida. Restaura 1d6+1 HP em um aliado em até 4 blocos.",
      "kind": "magia"
    },
    {
      "id": "vigor-renovado",
      "name": "Vigor Renovado",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Cura",
      "scope": "geral",
      "desc": "Um aliado em até 4 blocos recupera 1d4+1🟡.",
      "kind": "magia"
    },
    {
      "id": "cruz-da-justica",
      "name": "Cruz da Justiça",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Cruz luminosa que atravessa até 3 inimigos em linha reta. Cada um recebe 1d8 sagrado. Criaturas das trevas recebem +1d6.",
      "kind": "magia"
    },
    {
      "id": "consagrar-arma",
      "name": "Consagrar Arma",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Sua arma causa +1d6 sagrado por 3 turnos. Mortos-vivos e demônios ficam com -1 dado de dano enquanto você a segurar.",
      "kind": "magia"
    },
    {
      "id": "juizo-final",
      "name": "⭐ Juízo Final",
      "custo": "10🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "6d10 de dano sagrado num único alvo. Se ele tiver menos de 30% HP, morre instantaneamente. Se sobreviver, fica cego e -2 dados em tudo por 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "escudo-de-chamas",
      "name": "Escudo de Chamas",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Barreira elemental por 2 turnos. Redução de 2 em dano físico e inimigos que te atacarem corpo a corpo recebem 1d4 do seu elemento.",
      "kind": "magia"
    },
    {
      "id": "rajada-perfurante",
      "name": "Rajada Perfurante",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Causa 3d6 de dano a um alvo. Ignora completamente resistências e imunidades elementais. O dano é tratado como energia pura, sem tipo definido.",
      "kind": "magia"
    },
    {
      "id": "extincao",
      "name": "⭐ Extinção",
      "custo": "14🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Canaliza 1 turno inteiro. No seguinte: 10d6 do seu elemento em área de 4 blocos. Centro recebe dano cheio, bordas recebem metade. Aliados não estão imunes.",
      "kind": "magia"
    },
    {
      "id": "cambio-instantaneo",
      "name": "Câmbio Instantâneo",
      "custo": "1🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Troca o elemento ativo como ação gratuita. Pode ser feito no meio de uma sequência de ações.",
      "kind": "magia"
    },
    {
      "id": "fusao-elemental",
      "name": "Fusão Elemental",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Combina dois elementos num único projétil. Causa 1d8 de cada e aplica ambos os efeitos de Rastro Elemental simultaneamente.",
      "kind": "magia"
    },
    {
      "id": "ciclo-eterno",
      "name": "⭐ Ciclo Eterno",
      "custo": "8🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Por 3 turnos, cada magia usa automaticamente o elemento mais eficaz contra o alvo — nunca acerta resistência. Ao fim, recupera 3🔵 por elemento diferente usado.",
      "kind": "magia"
    },
    {
      "id": "eco-de-dor",
      "name": "Eco de Dor",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Replica o último ataque recebido pelo alvo de volta nele mesmo. Dano igual ao que causou no ataque anterior, ignorando armaduras físicas.",
      "kind": "magia"
    },
    {
      "id": "trocar-de-lugar",
      "name": "Trocar de Lugar",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Você e um aliado — ou dois inimigos — trocam de posição instantaneamente. Útil para colocar inimigos na linha de fogo um do outro.",
      "kind": "magia"
    },
    {
      "id": "realidade-quebrada",
      "name": "⭐ Realidade Quebrada",
      "custo": "10🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Por 2 turnos, inimigos não te veem como ameaça. Você age livremente. Ao acabar, toda dor acumulada é \"percebida\" de uma vez — pânico coletivo (Todos correm aterrorizados pra longe de você).",
      "kind": "magia"
    },
    {
      "id": "roubar-forca",
      "name": "Roubar Força",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Drena 1d6 HP de um morto-vivo e concede +1 dado na próxima magia. Drenar um servo seu o destrói mas dobra o bônus.",
      "kind": "magia"
    },
    {
      "id": "corrente-da-morte",
      "name": "Corrente da Morte",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Salta entre alvos: 2d6 no primeiro, 1d6 no segundo, 1d4 no terceiro. Máximo 3 saltos. Não salta para aliados.",
      "kind": "magia"
    },
    {
      "id": "exercito-dos-mortos",
      "name": "⭐ Exército dos Mortos",
      "custo": "12🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Reanima todos os inimigos mortos neste combate simultaneamente com 30% HP e metade do dano. Se 3+ forem reanimados, inimigos vivos podem ser forçados a fazer resistência de moral.",
      "kind": "magia"
    },
    {
      "id": "tempestade-convergente",
      "name": "Tempestade Convergente",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Combina dois elementos dominados num único golpe em área 2x2 blocos. Cada inimigo na zona recebe 1d6 de cada elemento e sofre o efeito combinado: Fogo+Água = vapor (Cego 1 turno), Raio+Vento = tempestade (Lento 2 turnos), Gelo+Terra = avalanche (Imobilizado 1 turno).",
      "kind": "magia"
    },
    {
      "id": "inversao-elemental",
      "name": "Inversão Elemental",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Inverte momentaneamente a resistência elemental de um alvo: uma imunidade vira vulnerabilidade, e uma vulnerabilidade vira resistência. Dura 1 turno. Combina perfeitamente com aliados elementalistas.",
      "kind": "magia"
    },
    {
      "id": "ciclo-perfeito",
      "name": "⭐ Ciclo Perfeito",
      "custo": "12🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Por 2 turnos, cada magia elemental que você lançar automaticamente dispara uma segunda magia com o elemento oposto no mesmo alvo, sem custo adicional. Fogo evoca Gelo, Raio evoca Terra, Vento evoca Água — e vice-versa.",
      "kind": "magia"
    },
    {
      "id": "espelho-de-almas",
      "name": "Espelho de Almas",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Cria uma ilusão perfeita de um aliado escolhido. A cópia tem HP próprio (igual ao seu FO atual) e age no seu turno executando o último ataque que o aliado original realizou. Inimigos que já foram enganados por ilusões suas veem através dela automaticamente.",
      "kind": "magia"
    },
    {
      "id": "labirinto-mental",
      "name": "Labirinto Mental",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "O alvo fica preso em um labirinto ilusório por 2 turnos: não se move, não escolhe alvos — ataca o vazio. Criaturas com Sabedoria muito alta (definido pelo mestre) resistem automaticamente. Interromper sua concentração encerra o efeito.",
      "kind": "magia"
    },
    {
      "id": "realidade-fraturada",
      "name": "⭐ Realidade Fraturada",
      "custo": "11🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Por 3 turnos, todos os inimigos no combate não conseguem distinguir você de suas cópias — cada ataque contra você ou qualquer cópia ativa tem chance igual de mirar qualquer uma das versões. Além disso, todos passivos de Toque de Paranoia passam a valer para todos os inimigos, mesmo os que nunca foram enganados.",
      "kind": "magia"
    },
    {
      "id": "bomba-saltitante",
      "name": "Bomba saltitante",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Lança uma bomba que causa 1d6 de dano base, mas que aumenta 1d6 para cada quicada no chão, a bomba sempre se distancia de 2 em dois blocos, ignorando o primeiro e batendo no chão do segundo. Se houver um inimigo no segundo bloco a bomba explode, se não pula mais dois blocos até 3x podendo causar até 4d6 de dano.",
      "kind": "magia"
    },
    {
      "id": "kaboom",
      "name": "KABOOM",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Pode explodir todos os objetos afetados por seus efeitos atuais e animações, e para cada um você causa 1d8 de dano a todos os seres adjascentes a eles.",
      "kind": "magia"
    },
    {
      "id": "bomba-fumigena-arcana",
      "name": "Bomba Fumígena Arcana",
      "custo": "2🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Nuvem 3x3 por 2 turnos. Ataques à distância falham automaticamente dentro da nuvem. Magias custam +1🔵 extra. Afeta todos igualmente.",
      "kind": "magia"
    },
    {
      "id": "desintegrar",
      "name": "⭐ Desintegrar",
      "custo": "2🔵 por dado",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Sacrificando uma das suas criações, você pode atravez dela lançar um raio desintegrador, causando 30 (+ 1d10 para cada 2 de mana gasto extra) em linha reta (10 blocos) ou metade disso se for bem sucescido num teste de DES. Uma vez por sessão.",
      "kind": "magia"
    },
    {
      "id": "raio-sagrado",
      "name": "Raio Sagrado",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "2d8 sagrado num inimigo. Criaturas das trevas recebem 3d8 e ficam Cegas por 1 turno.",
      "kind": "magia"
    },
    {
      "id": "ressurgir",
      "name": "Ressurgir",
      "custo": "6🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Aliado caído com 0 HP levanta com 50% do HP máximo. Pode ser usado até 1 turno após a queda. Uma vez por sessão.",
      "kind": "magia"
    },
    {
      "id": "milagre",
      "name": "⭐ Milagre",
      "custo": "15🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Intervenção divina direta. O efeito é decidido pelo mestre com base na narrativa — curar todos os aliados, destruir um inimigo menor, barreira intransponível por 3 turnos, ou equivalente.",
      "kind": "magia"
    },
    {
      "id": "marca-da-heresia",
      "name": "Marca da Heresia",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Grava uma marca no inimigo. Ele recebe +1d6 de dano sagrado extra de todas as fontes no próximo turno. Acumula com Julgamento.",
      "kind": "magia"
    },
    {
      "id": "sentenca",
      "name": "Sentença",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Declara a sentença de um inimigo. Se ele atacar um aliado antes do próximo turno do Inquisidor, sofre 3d6 sagrado automático como punição imediata.",
      "kind": "magia"
    },
    {
      "id": "execucao-divina",
      "name": "⭐ Execução Divina",
      "custo": "15🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Alvo com menos de 30% HP morre instantaneamente. Acima de 30%, recebe 5d10 sagrado. Em ambos os casos, aliados em 3 blocos curam HP igual à metade do dano total, dividido entre eles.",
      "kind": "magia"
    },
    {
      "id": "narrar-o-golpe",
      "name": "Narrar o Golpe",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Descreve em voz alta como o próximo ataque de um aliado vai acontecer. O ataque causa +2 dados de dano e não pode errar. Se o aliado agir de forma diferente da narração, o bônus é perdido mas o FO não é devolvido.",
      "kind": "magia"
    },
    {
      "id": "capitulo-final",
      "name": "Capítulo Final",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Declara que um inimigo chegou ao fim de sua história. Por 2 turnos, qualquer dano que ele receber causa +1d6 extra — o universo coopera com a narrativa. Se ele sobreviver ao efeito, resiste imune a qualquer magia de Contador de Histórias pelo resto do combate.",
      "kind": "magia"
    },
    {
      "id": "reescrever-o-combate",
      "name": "⭐ Reescrever o Combate",
      "custo": "12🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Desfaz os últimos 2 turnos completamente — dano, status, mortes e posições. O combate recomeça daquele ponto com o conhecimento atual de todos. Aliados mortos nesses turnos voltam.",
      "kind": "magia"
    },
    {
      "id": "melodia-de-impeto",
      "name": "Melodia de Ímpeto",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Um aliado em até 5 blocos age imediatamente fora de turno — apenas uma ação rápida. Esse aliado recupera 1🟡 antes de agir. Pode ser usado mesmo enquanto Canção de Guerra está ativa.",
      "kind": "magia"
    },
    {
      "id": "dissonancia",
      "name": "Dissonância",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Toca um acorde dissonante direcionado a um inimigo. Ele fica Tonto e Silenciado por 2 turnos — não pode conjurar magias nem usar habilidades que exijam concentração. Inimigos sem audição são imunes.",
      "kind": "magia"
    },
    {
      "id": "sinfonia-do-caos",
      "name": "⭐ Sinfonia do Caos",
      "custo": "10🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Por 1 turno completo: todos os aliados causam +2 dados, recuperam 2🟡 ou 2🔵 a cada acerto e são imunes a status negativos. Pico absoluto de performance.",
      "kind": "magia"
    },
    {
      "id": "despertar-da-floresta",
      "name": "⭐ Despertar da Floresta",
      "custo": "10🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Por 3 turnos a natureza age como aliada: raízes prendem um inimigo por turno, galhos reduzem dano à distância em 3 para aliados, e o chão cura todos os aliados em 1d6 por turno.",
      "kind": "magia"
    },
    {
      "id": "avatar-bestial",
      "name": "⭐ Avatar Bestial",
      "custo": "12🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Se metamorfoseado em: Urso: Percore 8 blocos enfurecido, atacando cada inimigo no caminho uma vez causando 2d8 de dano físico e empurrando-os 1 bloco para trás. Imune a controle de multidão. Não pode afetar o mesmo alvo duas vezes. Pantera: Durante 5 turnos, seu modificador total de Destreza é dobrado para testes ou ataques. além disso, a ação desviar passa a ter limite de 3 vezes por turno até o final do efeito. Coruja: Se metamorfoseando inteiramente em prata, passa a receber metade do dano de qualquer ataque fisico até o seu proximo turno. Além disso a qualquer momento pode cessar esse efeito, disparando uma rajada de penas prateadas causando 5d6 de dano em área a todos os inimigos a até 3 blocos.",
      "kind": "magia"
    },
    {
      "id": "ritual-da-mascara",
      "name": "Ritual da Máscara",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Com a máscara ativa, entra em postura de caçador por 2 turnos: cada ataque que matar um inimigo recupera 2🔵 (sustentando o custo da máscara) e o próximo ataque causa +1d8 extra. Empilha com Cheiro de Medo.",
      "kind": "magia"
    },
    {
      "id": "mutilacao-deliberada",
      "name": "Mutilação Deliberada",
      "custo": "4🔵 + 2🟡",
      "recurso": "misto",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Ataque lento e meticuloso — não corre, não apressa. Causa 3d6 e aplica Hemorragia: o alvo perde 1d4 HP no início de cada turno por 3 turnos. Se o alvo já estiver sangrando, a Hemorragia passa para um inimigo adjacente também.",
      "kind": "magia"
    },
    {
      "id": "estripar",
      "name": "⭐ Estripar",
      "custo": "8🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "Seus ataques nesse turno agora custam 2🟡 e não tem tempo de cooldown, além disso a cada 3 ataques que acertarem o alvo, você o deixa sangrando 1d6 de dano pelos proximos 1 turnos. Divirta-se na caça.",
      "kind": "magia"
    },
    {
      "id": "fragmento-proibido",
      "name": "Fragmento Proibido",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "A entidade empresta um fragmento de sua memória milenar. Escolhe um: ▸ Distorção — você some da percepção de todos por 1 turno (ataques erram automaticamente). ▸ Ancoragem — você e um aliado adjacente ficam imunes ao próximo efeito de controle recebido. ▸ Ecos — revela todos os inimigos ocultos ou invisíveis em 10 blocos por 2 turnos.",
      "kind": "magia"
    },
    {
      "id": "manipulacao-planar",
      "name": "Manipulação Planar",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "A entidade distorce o espaço ao redor de um inimigo. Ele é teletransportado para qualquer posição vazia em 8 blocos — você escolhe onde. Se aterrissar adjacente a um aliado seu, esse aliado pode realizar um ataque básico gratuito imediatamente como reação.",
      "kind": "magia"
    },
    {
      "id": "o-que-esta-alem",
      "name": "⭐ O Que Está Além",
      "custo": "10🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Geral",
      "scope": "exclusiva",
      "desc": "A entidade se manifesta brevemente no plano físico através de você. Por 1 turno completo, todos os inimigos no campo ficam Paralisados de pavor (eles veem o que você abriga). Você pode usar Canalizar o Antigo duas vezes neste turno sem custo adicional. Aliados em até 2 blocos também ficam Tontos por 1 turno — a manifestação não distingue amigo de inimigo.",
      "kind": "magia"
    }
  ],
  "techniques": [
    {
      "id": "golpe-carregado",
      "name": "Golpe Carregado",
      "custo": "4🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Ofensivo",
      "scope": "geral",
      "desc": "Passa um turno preparando. No próximo ataque, +2 dados de dano do mesmo tipo da arma. Se interrompido, perde o efeito mas não o custo.",
      "kind": "tecnica"
    },
    {
      "id": "ataque-duplo",
      "name": "Ataque Duplo",
      "custo": "5🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Ofensivo",
      "scope": "geral",
      "desc": "Realiza dois ataques no mesmo turno com dano normal da arma cada. Cada ataque é resolvido separadamente.",
      "kind": "tecnica"
    },
    {
      "id": "romper-defesa",
      "name": "Romper Defesa",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Ofensivo",
      "scope": "geral",
      "desc": "Metade do dano normal, mas remove toda redução de dano ativa do alvo. O próximo ataque de qualquer aliado contra ele causa +1 dado.",
      "kind": "tecnica"
    },
    {
      "id": "investida",
      "name": "Investida",
      "custo": "4🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Ofensivo",
      "scope": "geral",
      "desc": "Move-se até 5 blocos em linha reta e ataca o primeiro inimigo no caminho. Se percorreu 3+ blocos, o alvo é empurrado 2 blocos.",
      "kind": "tecnica"
    },
    {
      "id": "postura-defensiva",
      "name": "Postura Defensiva",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Defensivo",
      "scope": "geral",
      "desc": "Até o início do próximo turno, reduz o próximo dano recebido à metade. Não acumula.",
      "kind": "tecnica"
    },
    {
      "id": "desviar-aprimorado",
      "name": "Desviar aprimorado",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "rapida",
      "escola": "Defensivo",
      "scope": "geral",
      "desc": "Reação a qualquer ataque físico adjacente. Reduz o dano em 1d8 + For/Des. Pode ser usado fora do turno.",
      "kind": "tecnica"
    },
    {
      "id": "parry",
      "name": "Parry",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "rapida",
      "escola": "Defensivo",
      "scope": "geral",
      "desc": "Se obtiver um valor igual ou acima da jogada do inimigo bloqueia o dano. é considerada uma ação rapida.",
      "kind": "tecnica"
    },
    {
      "id": "recuar-tatico",
      "name": "Recuar Tático",
      "custo": "1🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Defensivo",
      "scope": "geral",
      "desc": "Move-se até 3 blocos sem provocar reações de inimigos adjacentes.",
      "kind": "tecnica"
    },
    {
      "id": "adrenalina-de-combate",
      "name": "Adrenalina de Combate",
      "custo": "2🟡",
      "recurso": "st",
      "tipo": "rapida",
      "escola": "Defensivo",
      "scope": "geral",
      "desc": "Só quando HP cair abaixo de 30%. Recupera bonus de proeficiencia + 2🟡 imediatamente como reação.",
      "kind": "tecnica"
    },
    {
      "id": "derrubar",
      "name": "Derrubar",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Derruba o alvo sem causar dano. Ele precisa gastar uma ação padrão para se levantar. Não funciona em criaturas muito grandes.",
      "kind": "tecnica"
    },
    {
      "id": "empurrao",
      "name": "Empurrão",
      "custo": "2🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Empurra inimigo adjacente até 3 blocos. Se bater em parede ou outro inimigo, recebe 1d4 de dano por colisão.",
      "kind": "tecnica"
    },
    {
      "id": "redemoinho-de-aco",
      "name": "Redemoinho de Aço",
      "custo": "8 🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Você gira em um ataque circular. Realiza um ataque básico contra todos os inimigos adjacentes. Reliquias que aumentão a área afetam essa skill",
      "kind": "tecnica"
    },
    {
      "id": "desarmar",
      "name": "Desarmar",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Ataque específico na arma do inimigo. Faz um teste de força contra o alvo, se ele perder ele solta a arma — cai a 1 bloco no chão. Sem arma, ataques básicos causam 1d4 de dano por padrão.",
      "kind": "tecnica"
    },
    {
      "id": "marcar",
      "name": "Marcar",
      "custo": "1🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Controle",
      "scope": "geral",
      "desc": "Foca em um inimigo. Todos os aliados que o atacarem nesta rodada causam +1 de dano fixo. Simples e direto.",
      "kind": "tecnica"
    },
    {
      "id": "salto-tatico",
      "name": "Salto Tático",
      "custo": "2🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Mobilidade",
      "scope": "geral",
      "desc": "Salta até 4 blocos ignorando obstáculos baixos e inimigos. Causa 1d4 de dano de impacto em área no local do impacto.",
      "kind": "tecnica"
    },
    {
      "id": "correr",
      "name": "Correr",
      "custo": "1🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Mobilidade",
      "scope": "geral",
      "desc": "Movimento adicional de 4 blocos neste turno. Simples, barato, sempre útil.",
      "kind": "tecnica"
    },
    {
      "id": "flanquear",
      "name": "Flanquear",
      "custo": "2🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Mobilidade",
      "scope": "geral",
      "desc": "Move-se para o flanco ou costas de um inimigo sem provocar reações. O próximo ataque contra ele neste turno causa +1 dado de dano.",
      "kind": "tecnica"
    },
    {
      "id": "danca-das-laminas",
      "name": "Dança das Lâminas",
      "custo": "4🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Mobilidade",
      "scope": "geral",
      "desc": "Você se move 1 bloco e realiza um ataque rápido. Pode repetir até 4 vezes no mesmo turno. A cada repetição, o dano aumenta em +2 (fixo). Se terminar o movimento acertando todos os golpes no mesmo inimigo, o último golpe consome todo sangramento causando 1d6 × nº de turnos de sangramento restantes.",
      "kind": "tecnica"
    },
    {
      "id": "lamina-de-vacuo",
      "name": "Lâmina de Vácuo",
      "custo": "6🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Híbrido",
      "scope": "geral",
      "desc": "Você corta o ar, lançando uma onda de choque que inicia longa (3x1 blocos horizontais a você) e afunila (1x3 blocos retos a sua frente). Causa 3d6 +3 de dano de corte.",
      "kind": "tecnica"
    },
    {
      "id": "sobrecarga-nervosa",
      "name": "Sobrecarga Nervosa",
      "custo": "6🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Híbrido",
      "scope": "geral",
      "desc": "Seus músculos são levados ao limite. Por 2 turnos, sua Recuperação de ST dobra, mas no 3º turno você perde 10 HP e entra em exaustão.",
      "kind": "tecnica"
    },
    {
      "id": "chuva-de-laminas",
      "name": "Chuva de laminas",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Híbrido",
      "scope": "geral",
      "desc": "Causa 2d6 de dano de corte em todos os seres em 5x5 blocos ao seu redor.",
      "kind": "tecnica"
    },
    {
      "id": "lamina-vampirica",
      "name": "Lamina vampirica",
      "custo": "5🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Híbrido",
      "scope": "geral",
      "desc": "Recupera metade do dano causado por ataques corpo a corpo como cura durante 2 turnos.",
      "kind": "tecnica"
    },
    {
      "id": "pulso-gravitacional",
      "name": "Pulso Gravitacional",
      "custo": "4🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Híbrido",
      "scope": "geral",
      "desc": "Até 3 inimigos em uma área de 3x3 a sua frente são puxados para blocos adjacentes a você. O próximo ataque de dano contra eles custa -1 ST.",
      "kind": "tecnica"
    },
    {
      "id": "cinco-cortes",
      "name": "Cinco Cortes",
      "custo": "4🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Distribui 5 cortes de 1d6 entre inimigos em alcance como quiser. 3 no mais forte, 2 no outro — ou todos num único alvo.",
      "kind": "tecnica"
    },
    {
      "id": "lamina-veloz-relampago",
      "name": "Relâmpago",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Move-se até 6 blocos em linha reta. Cada inimigo no caminho recebe 1d4 de corte. Você termina onde quiser na linha.",
      "kind": "tecnica"
    },
    {
      "id": "mil-laminas",
      "name": "⭐ Mil Lâminas",
      "custo": "10🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "8 ataques de 1d6 distribuídos entre quaisquer alvos em alcance. Cada ataque aciona passivas e relíquias individualmente. Acerto máximo no dado recupera 1🟡.",
      "kind": "tecnica"
    },
    {
      "id": "lamina-arcana",
      "name": "Lâmina Arcana",
      "custo": "5🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Por 2 turnos, cada ataque aplica seu efeito duas vezes — dois rolls de dano, dois procs de passivas, dois triggers de relíquias.",
      "kind": "tecnica"
    },
    {
      "id": "provocacao-de-sangue",
      "name": "Provocação de Sangue",
      "custo": "2🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Corte superficial proposital. Causa 1 de dano mas deixa o alvo Enraivecido — obrigado a te atacar com -1 dado por fúria cega no próximo turno.",
      "kind": "tecnica"
    },
    {
      "id": "duelo-eterno",
      "name": "⭐ Duelo Eterno",
      "custo": "8🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Duelo metafísico por 3 turnos. Nenhum externo afeta os dois. Vocês causam o dobro um no outro. O primeiro a cair perde 1d6 de HP máximo. Vencer recupera 5🟡.",
      "kind": "tecnica"
    },
    {
      "id": "grito-de-batalha",
      "name": "Grito de Batalha",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Todos os aliados que puderem te ouvir recuperam 2🟡 imediatamente.",
      "kind": "tecnica"
    },
    {
      "id": "chamado-as-armas",
      "name": "⭐ Chamado às Armas",
      "custo": "8🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Todos os aliados agem imediatamente fora de turno — cada um faz uma ação padrão completa agora, na ordem que quiserem.",
      "kind": "tecnica"
    },
    {
      "id": "banho-de-sangue",
      "name": "Banho de Sangue",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Você se fere voluntariamente perdendo 1d6 HP. O próximo ataque causa +3 dados de dano extra e ignora qualquer redução. Uma vez por turno. Não acumula.",
      "kind": "tecnica"
    },
    {
      "id": "colapso-total",
      "name": "⭐ Colapso Total",
      "custo": "—",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Ao invés de cair, entra em colapso berserk por 2 turnos: imune a dano, causa o dobro, mas não pode escolher alvos — ataca o mais próximo, aliado ou inimigo.",
      "kind": "tecnica"
    },
    {
      "id": "tempestade-absoluta",
      "name": "⭐ Tempestade Absoluta",
      "custo": "12🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "2d6 do seu elemento em TODOS os inimigos no campo, sem exceção de posição. Abaixo de 50% HP: causa 3d6 em vez de 2d6.",
      "kind": "tecnica"
    },
    {
      "id": "sombra-letal",
      "name": "Sombra Letal",
      "custo": "4🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Você some e reaparece atrás de qualquer inimigo em até 6 blocos. O ataque seguinte conta como Das Sombras automaticamente.",
      "kind": "tecnica"
    },
    {
      "id": "grande-opus",
      "name": "⭐ Grande Opus",
      "custo": "15🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Transmuta permanentemente um aspecto da realidade em raio de 5 blocos — chão vira lava, metal vira cristal frágil, ar vira vácuo. O mestre decide as consequências mecânicas completas.",
      "kind": "tecnica"
    },
    {
      "id": "posicao-tatica",
      "name": "Posição Tática",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Ordena um aliado a se mover imediatamente até 4 blocos para uma posição de sua escolha, sem gastar ação do aliado. Se o aliado terminar em posição de flanquear um inimigo, o próximo ataque contra esse inimigo causa +1 dado.",
      "kind": "tecnica"
    },
    {
      "id": "canalizar-a-furia",
      "name": "Canalizar a Fúria",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Enquanto em Fúria, libera uma onda do seu elemento em cone de 3 blocos: 1d8 a todos na área. Cada inimigo atingido prolonga a Fúria em 1 turno (máx +3 turnos por combate).",
      "kind": "tecnica"
    },
    {
      "id": "armadura-da-tempestade",
      "name": "Armadura da Tempestade",
      "custo": "4🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Envolve a si mesmo com energia elemental por 2 turnos. Qualquer inimigo que te atacar corpo a corpo recebe 1d4 do seu elemento como contra-ataque automático. Ativo mesmo fora da Fúria.",
      "kind": "tecnica"
    },
    {
      "id": "ultima-sombra",
      "name": "⭐ Última Sombra",
      "custo": "9🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Desaparece completamente por 1 turno — intocável, invisível e ignorado por todos. No turno seguinte, reaparece onde quiser em 8 blocos e executa um ataque com dano triplicado que conta automaticamente como Das Sombras. Se matar o alvo, recupera 4🟡.",
      "kind": "tecnica"
    },
    {
      "id": "carta-marcada",
      "name": "Carta Marcada",
      "custo": "3🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Escolhe um aliado e um inimigo. O próximo ataque do aliado contra esse inimigo rola os dados duas vezes e escolhe o maior resultado. Se o dado da Carta Aleatória cair em 6 neste turno, o aliado também recupera 2🟡.",
      "kind": "tecnica"
    },
    {
      "id": "jogo-do-destino",
      "name": "⭐ Jogo do Destino",
      "custo": "6🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Role 1d6 três vezes. Cada resultado ativa um efeito simultâneo: 1-2=todos os aliados recuperam 3🟡, 3-4=todos os inimigos ficam Tontos por 1 turno, 5-6=você faz um ataque em todos os inimigos no campo com dano de 2d6. Os três rolamentos acontecem — a sorte decide o que cada um traz.",
      "kind": "tecnica"
    },
    {
      "id": "teia-de-fraquezas",
      "name": "Teia de Fraquezas",
      "custo": "4🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Aplica 1 status à escolha em até 2 inimigos adjacentes entre si ao mesmo tempo. Se os dois alvos já tiverem 1+ status negativos cada, ambos recebem +1 status adicional gratuitamente. Não precisa ser o mesmo status nos dois.",
      "kind": "tecnica"
    },
    {
      "id": "correntes-do-abismo",
      "name": "⭐ Correntes do Abismo",
      "custo": "10🟡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Aplica TODOS os status negativos disponíveis (Lento, Cego, Tonto, Silenciado, Enfraquecido) em um único inimigo simultaneamente. Por 2 turnos, esse inimigo não pode se mover, atacar nem usar habilidades. O passivo Amplificar Fraqueza causa +3 dados em vez de +1 contra ele.",
      "kind": "tecnica"
    },
    {
      "id": "rugido-da-besta",
      "name": "Rugido da Besta",
      "custo": "3🟡 +2 Fúria ⚡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Solta um rugido gutural que força todos os inimigos em 4 blocos a fazer teste de resistência ou ficarem Abalados por 1 turno (-1 dado em ataques). Inimigos com Fúria já ativa no medidor falham automaticamente. A liberação agita a besta internamente.",
      "kind": "tecnica"
    },
    {
      "id": "sangue-chama-sangue",
      "name": "Sangue Chama Sangue",
      "custo": "2🟡 +1 Fúria ⚡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Ao acertar um inimigo que já está sangrando ou abaixo de 50% HP, recupera 1d6 de HP imediatamente — o cheiro do sangue desperta algo. Pode ser usado como reação a um acerto bem-sucedido, sem consumir ação. A besta fica mais presente a cada gota.",
      "kind": "tecnica"
    },
    {
      "id": "pele-de-pedra",
      "name": "Pele de Pedra",
      "custo": "3🔵",
      "recurso": "fo",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "A maldição endurece sua pele por 2 turnos: redução de 3 em todo dano recebido. Enquanto ativo, cada ataque sofrido reduz a Fúria em 1 em vez de aumentar — a dor está sendo absorvida, não acumulada. Custo em 🔵 representa o esforço de canalizar a maldição defensivamente.",
      "kind": "tecnica"
    },
    {
      "id": "faro-de-predador",
      "name": "Faro de Predador",
      "custo": "1🔵",
      "recurso": "fo",
      "tipo": "rapida",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Marca um alvo pelo cheiro. Por 3 turnos, você sempre sabe a posição exata dele — invisibilidade, escuridão e cobertura total não te enganam. O primeiro ataque contra o alvo marcado neste período causa +1d6 extra. Ação rápida.",
      "kind": "tecnica"
    },
    {
      "id": "ruptura-final",
      "name": "⭐ Ruptura Final",
      "custo": "8🟡 Fúria 7–9 ⚡",
      "recurso": "st",
      "tipo": "padrao",
      "escola": "Técnica",
      "scope": "exclusiva",
      "desc": "Só pode ser usada com Fúria entre 7 e 9. Canaliza toda a tensão acumulada num único momento devastador sem cruzar o limiar. Ataca todos os inimigos em alcance corpo a corpo simultaneamente causando dano da arma +3d8. Após o uso, Fúria cai para 0 — a descarga foi tão completa que a besta recua, saciada.",
      "kind": "tecnica"
    }
  ],
  "shopItems": [
    {
      "id": "armas-faca",
      "category": "armas",
      "subGroup": "LEVES — Corpo a Corpo",
      "name": "Faca",
      "props": "1d4 perfurante. Pode ser arremessada (alcance 4 blocos).",
      "price": 1,
      "priceLabel": "1 PO"
    },
    {
      "id": "armas-adaga",
      "category": "armas",
      "subGroup": "LEVES — Corpo a Corpo",
      "name": "Adaga",
      "props": "1d4 perfurante. Pode usar duas, atacando duas vezes por 4🟡.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "armas-bastao",
      "category": "armas",
      "subGroup": "LEVES — Corpo a Corpo",
      "name": "Bastão",
      "props": "Arcano 1d4 contundente. Pode ser usado como foco arcano para magias.",
      "price": 3,
      "priceLabel": "3 PO"
    },
    {
      "id": "armas-chicote",
      "category": "armas",
      "subGroup": "LEVES — Corpo a Corpo",
      "name": "Chicote",
      "props": "1d4 cortante. Alcance 2 blocos. Com mais 2🟡 pode derrubar ou puxar o alvo caso ele falhe em um teste de atletismo com cd 8 + mod proeficiciencia + mod de ataque.",
      "price": 6,
      "priceLabel": "6 PO"
    },
    {
      "id": "armas-soco-ingles",
      "category": "armas",
      "subGroup": "LEVES — Corpo a Corpo",
      "name": "Soco Inglês",
      "props": "1d4 contundente. aplica Tonto no crítico (1 turno). pode gastar mais 2🟡 para dar outro soco após o primeiro.",
      "price": 3,
      "priceLabel": "3 PO"
    },
    {
      "id": "armas-espada-curta",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Espada Curta",
      "props": "1d6 cortante. +1 para acertar, e Versátil — pode usar força ou destreza para combater com ela.",
      "price": 8,
      "priceLabel": "8 PO"
    },
    {
      "id": "armas-machado-de-mao",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Machado de Mão",
      "props": "1d6 cortante. Pode gastar + 1🟡 para causar lento como efeito.",
      "price": 6,
      "priceLabel": "6 PO"
    },
    {
      "id": "armas-maca",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Maça",
      "props": "1d6 contundente. Ignora 1 ponto de CA de armaduras pesadas.",
      "price": 6,
      "priceLabel": "6 PO"
    },
    {
      "id": "armas-lanca-curta",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Lança Curta",
      "props": "1d6 perfurante. Alcance 2 blocos, pode ser usada com duas mãos para causar 1d8.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "armas-martelo-de-guerra",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Martelo de Guerra",
      "props": "1d8 contundente com uma mão. Duas mãos vira 1d10. derruba o alvo no crítico.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "armas-espada-longa",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Espada Longa",
      "props": "1d8 cortante em uma mão. 1d10 em duas mãos. Se critar, da 1d4 de sangramento por 2 turnos.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "armas-katana",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Katana",
      "props": "1d8 dano cortante. O primeiro golpe dessa arma tem +3 pra acertar no combate.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "armas-rapieira",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Rapieira",
      "props": "1d8 perfurante. Usa Destreza para atacar em vez de Força. ignora 2 de redução de dano.",
      "price": 18,
      "priceLabel": "18 PO"
    },
    {
      "id": "armas-clava-reforcada",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Clava Reforçada",
      "props": "1d8 contundente. Duas mãos. Se critar causa \"Tonto\" no alvo.",
      "price": 2,
      "priceLabel": "2 PO"
    },
    {
      "id": "armas-foice-de-guerra",
      "category": "armas",
      "subGroup": "MÉDIAS — Corpo a Corpo",
      "name": "Foice de Guerra",
      "props": "1d6 cortante. Pode atingir 3 alvos adjacentes no mesmo ataque por +2🟡.",
      "price": 9,
      "priceLabel": "9 PO"
    },
    {
      "id": "armas-machado-grande",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Machado Grande",
      "props": "Pesado 2 Mãos 1d12 cortante. Pode gastar 2🟡 para puxar alvos a até 3 blocos de distancia se ganhar num teste de força vs força.",
      "price": 20,
      "priceLabel": "20 PO"
    },
    {
      "id": "armas-espadao",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Espadão",
      "props": "Pesado 2 Mãos 2d6 cortante. Duas mãos. Se critar derruba.",
      "price": 35,
      "priceLabel": "35 PO"
    },
    {
      "id": "armas-martelo-pesado",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Martelo Pesado",
      "props": "Pesado 2 Mãos 2d6 contundente. Ao saltar, caso caia adjascente a um alvo, causa 1d4 de dano.",
      "price": 30,
      "priceLabel": "30 PO"
    },
    {
      "id": "armas-alabarda",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Alabarda",
      "props": "2 Mãos 1d10 cortante. Duas mãos. Alcance 2 blocos. Permite ataque de oportunidade gratuito.",
      "price": 14,
      "priceLabel": "14 PO"
    },
    {
      "id": "armas-lanca-longa",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Lança Longa",
      "props": "2 Mãos 1d12 perfurante. Duas mãos. Alcance 2 blocos. Se um inimigo a sua frente se aproximar, pode realizar um ataque de oportunidade por 3🟡.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "armas-arco-curto",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Arco Curto",
      "props": "1d6 perfurante. Alcance 10 blocos. Por 2🟡 de stamina, pode dar um segundo tiro a até 5 blocos.",
      "price": 15,
      "priceLabel": "15 PO"
    },
    {
      "id": "armas-arco-longo",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Arco Longo",
      "props": "Medio 1d10 perfurante. Alcance 15 blocos. Pode gastar 2🟡 para aumentar em 1d6 o dano do ataque. Não funciona em espaços fechados.",
      "price": 30,
      "priceLabel": "30 PO"
    },
    {
      "id": "armas-besta-leve",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Besta Leve",
      "props": "1d8 perfurante. Alcance 12 blocos. Recarregar custa 1🟡.",
      "price": 20,
      "priceLabel": "20 PO"
    },
    {
      "id": "armas-besta-pesada",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Besta Pesada",
      "props": "Pesado 2d10 + 3 perfurante. Alcance 20 blocos. Recarregar custa 2🟡.",
      "price": 45,
      "priceLabel": "45 PO"
    },
    {
      "id": "armas-zarabatana",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Zarabatana",
      "props": "Furtivo 1d4 perfurante. Alcance 5 blocos. Causa 1d4 de dano de veneno por 1🟡 por 2 turnos.",
      "price": 7,
      "priceLabel": "7 PO"
    },
    {
      "id": "armas-funda",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Funda",
      "props": "1d4 contundente. Pode usar itens arremeçaveis usando ela como auxilio, para acertar a até 10 blocos de distancia.",
      "price": 1,
      "priceLabel": "1 PO"
    },
    {
      "id": "armas-dardos",
      "category": "armas",
      "subGroup": "PESADAS — Corpo a Corpo",
      "name": "Dardos",
      "props": "Consumível 1d4 perfurante. Alcance 4 blocos. Pode arremessar até 3 por ação padrão.",
      "price": 1,
      "priceLabel": "1 PO (por 3 dardos)"
    },
    {
      "id": "armas-tonfa",
      "category": "armas",
      "subGroup": "ARMAS ESPECIAIS",
      "name": "Tonfa",
      "props": "1d6 contundente. Permite bloquear gratuitamente 1x por turno.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "armas-garra-de-cacador",
      "category": "armas",
      "subGroup": "ARMAS ESPECIAIS",
      "name": "Garra de Caçador",
      "props": "1d6 cortante. Equipada no braço — mão livre para escudo. Aplica Sangramento no crítico (1d4/turno, 2 turnos).",
      "price": 15,
      "priceLabel": "15 PO"
    },
    {
      "id": "armas-bordao",
      "category": "armas",
      "subGroup": "ARMAS ESPECIAIS",
      "name": "Bordão",
      "props": "Arcano 1d8 contundente. Duas mãos. Pode ser usado como foco arcano. Requer Força ou Sabedoria 12+.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "armas-nunchaku",
      "category": "armas",
      "subGroup": "ARMAS ESPECIAIS",
      "name": "Nunchaku",
      "props": "1d6 contundente. Pode usar 2 nunchaku se tiver 14+ destreza. Difícil de desarmar — testes para desarmar têm desvantagem.",
      "price": 8,
      "priceLabel": "8 PO"
    },
    {
      "id": "armas-lamina-do-eco",
      "category": "armas",
      "subGroup": "ARMAS MÁGICAS — Raras, preços aproximados",
      "name": "Lâmina do Eco",
      "props": "Mágico 1d8 cortante. Mágica. Uma vez por combate, por 2🔵 repete o último ataque com metade do dano.",
      "price": 350,
      "priceLabel": "350 PO"
    },
    {
      "id": "armas-manopla-do-leao",
      "category": "armas",
      "subGroup": "ARMAS MÁGICAS — Raras, preços aproximados",
      "name": "Manopla Do Leão",
      "props": "Mágico 1d4 perfurante. Mágico. Ataques feitos de furtividade com essa arma causam +1d6 de dano adicional.",
      "price": 180,
      "priceLabel": "180 PO"
    },
    {
      "id": "armas-martelo-trovejante",
      "category": "armas",
      "subGroup": "ARMAS MÁGICAS — Raras, preços aproximados",
      "name": "Martelo Trovejante",
      "props": "Mágico 1d8 contundente. Mágico. Críticos empurram o alvo 3 blocos e aplicam Tonto por 1 turno.",
      "price": 280,
      "priceLabel": "280 PO"
    },
    {
      "id": "armas-arco-do-cacador-eterno",
      "category": "armas",
      "subGroup": "ARMAS MÁGICAS — Raras, preços aproximados",
      "name": "Arco do Caçador Eterno",
      "props": "Mágico 1d10 perfurante. Mágico. flechas de energia. +1d4 de dano de energia.",
      "price": 320,
      "priceLabel": "320 PO"
    },
    {
      "id": "armas-espada-sagrada",
      "category": "armas",
      "subGroup": "ARMAS MÁGICAS — Raras, preços aproximados",
      "name": "Espada Sagrada",
      "props": "Mágico 1d8 cortante. Causa +1d6 de dano sagrado. O dobro contra demonios e mortos vivos.",
      "price": 300,
      "priceLabel": "300 PO"
    },
    {
      "id": "armaduras-roupa-reforcada",
      "category": "armaduras",
      "subGroup": "LEVES — Des completa à CA",
      "name": "Roupa Reforçada",
      "props": "CA 11+Des RD 2 CA 11 + Des. Praticamente invisível — sem penalidades de nenhum tipo.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "armaduras-couro",
      "category": "armaduras",
      "subGroup": "LEVES — Des completa à CA",
      "name": "Couro",
      "props": "CA 11+Des RD 2 CA 11 + Des. Proteção básica, discreta. Padrão de ladrões e exploradores.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "armaduras-couro-batido",
      "category": "armaduras",
      "subGroup": "LEVES — Des completa à CA",
      "name": "Couro Batido",
      "props": "CA 12+Des RD 2 CA 12 + Des. Mais espesso, ainda silencioso.",
      "price": 25,
      "priceLabel": "25 PO"
    },
    {
      "id": "armaduras-couro-endurecido",
      "category": "armaduras",
      "subGroup": "LEVES — Des completa à CA",
      "name": "Couro Endurecido",
      "props": "CA 13+Des RD 2 CA 13 + Des. Tratado quimicamente. Sem penalidade em Furtividade.",
      "price": 50,
      "priceLabel": "50 PO"
    },
    {
      "id": "armaduras-gibao-de-peles",
      "category": "armaduras",
      "subGroup": "LEVES — Des completa à CA",
      "name": "Gibão de Peles",
      "props": "CA 11+Des CA 11 + Des. Resistente ao frio — vantagem em testes de sobrevivência no frio.",
      "price": 8,
      "priceLabel": "8 PO"
    },
    {
      "id": "armaduras-camisao-de-malha",
      "category": "armaduras",
      "subGroup": "MÉDIAS — Des limitada a +2 na CA",
      "name": "Camisão de Malha",
      "props": "CA 13+Des(+2) CA 13 + Des (máx +2). Flexível, boa cobertura.",
      "price": 30,
      "priceLabel": "30 PO"
    },
    {
      "id": "armaduras-couraca-de-escamas",
      "category": "armaduras",
      "subGroup": "MÉDIAS — Des limitada a +2 na CA",
      "name": "Couraça de Escamas",
      "props": "CA 14+Des(+2) Furtividade Dsv CA 14 + Des (máx +2). Escamas sobrepostas. Desvantagem em Furtividade.",
      "price": 30,
      "priceLabel": "30 PO"
    },
    {
      "id": "armaduras-brunea",
      "category": "armaduras",
      "subGroup": "MÉDIAS — Des limitada a +2 na CA",
      "name": "Brunea",
      "props": "CA 14+Des(+2) CA 14 + Des (máx +2). Malha sobre couro. Equilíbrio entre proteção e mobilidade.",
      "price": 45,
      "priceLabel": "45 PO"
    },
    {
      "id": "armaduras-meia-armadura",
      "category": "armaduras",
      "subGroup": "MÉDIAS — Des limitada a +2 na CA",
      "name": "Meia Armadura",
      "props": "CA 15+Des(+2) Furtividade Dsv CA 15 + Des (máx +2). Cobre tronco e braços. Desvantagem em Furtividade.",
      "price": 120,
      "priceLabel": "120 PO"
    },
    {
      "id": "armaduras-armadura-de-ossos",
      "category": "armaduras",
      "subGroup": "MÉDIAS — Des limitada a +2 na CA",
      "name": "Armadura de Ossos",
      "props": "CA 13+Des(+2) CA 13 + Des (máx +2). Macabra e intimidante. +1 em rolagens de Intimidação.",
      "price": 35,
      "priceLabel": "35 PO"
    },
    {
      "id": "armaduras-cota-de-malha",
      "category": "armaduras",
      "subGroup": "PESADAS — Sem bônus de Des, RD e penalidades significativas",
      "name": "Cota de Malha",
      "props": "CA 16 Furtividade Dsv CA 16. Desvantagem em Furtividade. Requer For 13+.",
      "price": 50,
      "priceLabel": "50 PO"
    },
    {
      "id": "armaduras-armadura-de-aneis",
      "category": "armaduras",
      "subGroup": "PESADAS — Sem bônus de Des, RD e penalidades significativas",
      "name": "Armadura de Anéis",
      "props": "CA 14 Furtividade Dsv CA 14. Desvantagem em Furtividade. Mais barata que a cota.",
      "price": 20,
      "priceLabel": "20 PO"
    },
    {
      "id": "armaduras-armadura-de-bandas",
      "category": "armaduras",
      "subGroup": "PESADAS — Sem bônus de Des, RD e penalidades significativas",
      "name": "Armadura de Bandas",
      "props": "CA 17 Furtividade Dsv CA 17. Faixas metálicas articuladas. Desvantagem em Furtividade. Requer For 15+.",
      "price": 100,
      "priceLabel": "100 PO"
    },
    {
      "id": "armaduras-meia-placa",
      "category": "armaduras",
      "subGroup": "PESADAS — Sem bônus de Des, RD e penalidades significativas",
      "name": "Meia Placa",
      "props": "CA 17 Furtividade Dsv CA 17. Desvantagem em Furtividade. Requer For 15+.",
      "price": 200,
      "priceLabel": "200 PO"
    },
    {
      "id": "armaduras-armadura-de-placa",
      "category": "armaduras",
      "subGroup": "PESADAS — Sem bônus de Des, RD e penalidades significativas",
      "name": "Armadura de Placa",
      "props": "CA 18 Furtividade Dsv CA 18. RD 1 — reduz 1 de todo dano físico recebido. Desvantagem em Furtividade. Requer For 15+.",
      "price": 1.5,
      "priceLabel": "1.500 PO"
    },
    {
      "id": "armaduras-armadura-de-placa-completa",
      "category": "armaduras",
      "subGroup": "PESADAS — Sem bônus de Des, RD e penalidades significativas",
      "name": "Armadura de Placa Completa",
      "props": "CA 18 Furtividade Dsv Pesado CA 18. RD 2 — reduz 2 de todo dano físico. Sem bônus de Des. Desvantagem em Furtividade. Velocidade -2 blocos. Requer For 17+.",
      "price": 900,
      "priceLabel": "900 PO"
    },
    {
      "id": "armaduras-armadura-de-couro-elfico",
      "category": "armaduras",
      "subGroup": "ESPECIAIS E MÁGICAS",
      "name": "Armadura de Couro Élfico",
      "props": "CA 12+Des Mágico Furtivo CA 13 + Des. Mágica. Sem penalidades. Furtividade com vantagem.",
      "price": 500,
      "priceLabel": "500 PO"
    },
    {
      "id": "armaduras-cota-de-malha-adamantina",
      "category": "armaduras",
      "subGroup": "ESPECIAIS E MÁGICAS",
      "name": "Cota de Malha Adamantina",
      "props": "CA 16 Mágico CA 16. RD 1 . Críticos contra você viram acertos normais automaticamente.",
      "price": 800,
      "priceLabel": "800 PO"
    },
    {
      "id": "armaduras-armadura-de-placas-runicas",
      "category": "armaduras",
      "subGroup": "ESPECIAIS E MÁGICAS",
      "name": "Armadura de Placas Rúnicas",
      "props": "CA 18 Mágico Furtividade Dsv CA 18. RD 2 Mágica. Desvantagem em Furtividade. Resistência a um elemento à escolha.",
      "price": 2,
      "priceLabel": "2.000 PO"
    },
    {
      "id": "armaduras-vestes-arcanas",
      "category": "armaduras",
      "subGroup": "ESPECIAIS E MÁGICAS",
      "name": "Vestes Arcanas",
      "props": "CA 11 + mod arc Mágico CA 11 + mod arc. Mágica. Sem penalidades. Recuperação de 🔵 aumentada em +1/turno.",
      "price": 500,
      "priceLabel": "500 PO"
    },
    {
      "id": "armaduras-vestes-cacador-de-almas",
      "category": "armaduras",
      "subGroup": "ESPECIAIS E MÁGICAS",
      "name": "Vestes caçador de Almas",
      "props": "CA 14+Des Mágico CA 14 + Des. Mágica. Mais 1 em margens de critico. (crita com 19-20)",
      "price": 800,
      "priceLabel": "800 PO"
    },
    {
      "id": "armaduras-vestes-cacador-de-almas",
      "category": "armaduras",
      "subGroup": "ESPECIAIS E MÁGICAS",
      "name": "Vestes caçador de Almas",
      "props": "CA 14+Des Mágico CA 14 + Des. Mágica. Mais 1 em margens de critico. (crita com 19-20)",
      "price": 500,
      "priceLabel": "500 PO"
    },
    {
      "id": "armaduras-armadura-de-escamas-de-dragao",
      "category": "armaduras",
      "subGroup": "ESPECIAIS E MÁGICAS",
      "name": "Armadura de Escamas de Dragão",
      "props": "CA 17 Mágico Furtividade Dsv CA 17. RD 2 . Imunidade ao elemento do dragão (fogo, frio, etc). Desvantagem em Furtividade.",
      "price": 3,
      "priceLabel": "3.000 PO"
    },
    {
      "id": "escudos-escudo-de-madeira",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo de Madeira",
      "props": "CA +1 Escudo +1 CA. Leve e barato. Queima se exposto a fogo por 1 turno.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "escudos-escudo-de-couro-reforcado",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo de Couro Reforçado",
      "props": "CA +1 Escudo Furtivo +1 CA. Silencioso — sem penalidade em Furtividade.",
      "price": 15,
      "priceLabel": "15 PO"
    },
    {
      "id": "escudos-escudo-de-ferro",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo de Ferro",
      "props": "CA +2 Escudo +2 CA. Padrão de mercenários e soldados.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "escudos-escudo-de-aco",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo de Aço",
      "props": "CA +2 Escudo +2 CA. Mais resistente que o de ferro. Dura mais.",
      "price": 20,
      "priceLabel": "20 PO"
    },
    {
      "id": "escudos-escudo-torre",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo Torre",
      "props": "CA +3 Escudo Pesado +3 CA. Pesado — penalidade de -1 bloco de movimento. Pode ser fincado no chão como cobertura total (ação padrão).",
      "price": 50,
      "priceLabel": "50 PO"
    },
    {
      "id": "escudos-broquel",
      "category": "escudos",
      "subGroup": "",
      "name": "Broquel",
      "props": "CA +1 Escudo +1 CA. Minúsculo — pode ser usado com armas de duas mãos. Não requer mão livre se amarrado ao braço.",
      "price": 25,
      "priceLabel": "25 PO"
    },
    {
      "id": "escudos-escudo-do-aparador",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo do aparador",
      "props": "CA +1 Escudo +1 CA. — pode ser usado para aparar um golpe por 3🟡. Um sucesso é tirar um numero até 2 acima ou 2 abaixo do valor do inimigo (considerando apenas o valor do dado). Em caso de sucesso realiza um golpe contra o inimigo como ação rápida.",
      "price": 30,
      "priceLabel": "30 PO"
    },
    {
      "id": "escudos-escudo-de-espinhos",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo de Espinhos",
      "props": "CA +2 Escudo +2 CA. Inimigos que te acertam corpo a corpo recebem 1d4 de dano de perfuração.",
      "price": 50,
      "priceLabel": "50 PO"
    },
    {
      "id": "escudos-escudo-refletivo",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo Refletivo",
      "props": "CA +2 Escudo Mágico +2 CA. Mágico. Uma vez por combate, reflete completamente um projétil físico de volta ao atirador.",
      "price": 300,
      "priceLabel": "300 PO"
    },
    {
      "id": "escudos-escudo-sagrado",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo Sagrado",
      "props": "CA +2 Escudo Mágico +2 CA. Mágico. Aliados adjacentes têm +1 CA. Causa 1d6 sagrado em mortos-vivos que te atacam corpo a corpo.",
      "price": 450,
      "priceLabel": "450 PO"
    },
    {
      "id": "escudos-escudo-runico",
      "category": "escudos",
      "subGroup": "",
      "name": "Escudo Rúnico",
      "props": "CA +2 Escudo Mágico +2 CA. Mágico. RD 1 contra dano mágico. Gasta 2🔵 automaticamente para ativar ao ser atingido por magia.",
      "price": 700,
      "priceLabel": "700 PO"
    },
    {
      "id": "consumiveis-pocao-de-cura-menor",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE CURA",
      "name": "Poção de Cura Menor",
      "props": "Consumível Cura 2d4+2 HP.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "consumiveis-pocao-de-cura",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE CURA",
      "name": "Poção de Cura",
      "props": "Consumível Cura 2d8+2 HP.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "consumiveis-pocao-de-cura-maior",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE CURA",
      "name": "Poção de Cura Maior",
      "props": "Consumível Cura 4d8+4 HP.",
      "price": 20,
      "priceLabel": "20 PO"
    },
    {
      "id": "consumiveis-pocao-de-cura-superior",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE CURA",
      "name": "Poção de Cura Superior",
      "props": "Consumível Cura 8d8+8 HP.",
      "price": 50,
      "priceLabel": "50 PO"
    },
    {
      "id": "consumiveis-elixir-da-vida",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE CURA",
      "name": "Elixir da Vida",
      "props": "Consumível Mágico Cura HP totalmente. Rarríssimo.",
      "price": 500,
      "priceLabel": "500 PO"
    },
    {
      "id": "consumiveis-pocao-de-folego",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE RECURSO",
      "name": "Poção de Fôlego",
      "props": "Consumível Recupera 1d6+2 🟡 imediatamente. Ação rápida.",
      "price": 20,
      "priceLabel": "20 PO"
    },
    {
      "id": "consumiveis-pocao-de-folego-maior",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE RECURSO",
      "name": "Poção de Fôlego Maior",
      "props": "Consumível Recupera 2d6+4 🟡. Ação rápida.",
      "price": 40,
      "priceLabel": "40 PO"
    },
    {
      "id": "consumiveis-pocao-de-foco",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE RECURSO",
      "name": "Poção de Foco",
      "props": "Consumível Recupera 1d6+2 🔵 imediatamente. Ação rápida.",
      "price": 30,
      "priceLabel": "30 PO"
    },
    {
      "id": "consumiveis-pocao-de-foco-maior",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE RECURSO",
      "name": "Poção de Foco Maior",
      "props": "Consumível Recupera 2d6+4 🔵. Ação rápida.",
      "price": 60,
      "priceLabel": "60 PO"
    },
    {
      "id": "consumiveis-elixir-da-tempestade",
      "category": "consumiveis",
      "subGroup": "POÇÕES DE RECURSO",
      "name": "Elixir da Tempestade",
      "props": "Consumível Mágico Recupera 🟡 e 🔵 totais. Rarríssimo.",
      "price": 1,
      "priceLabel": "1.000 PO"
    },
    {
      "id": "consumiveis-veneno-basico-dose",
      "category": "consumiveis",
      "subGroup": "VENENOS E ÓLEOS",
      "name": "Veneno Básico (dose)",
      "props": "Consumível Aplica na arma. Próximo acerto causa +1d4 de veneno/turno por 3 turnos.",
      "price": 30,
      "priceLabel": "30 PO"
    },
    {
      "id": "consumiveis-veneno-paralisante-dose",
      "category": "consumiveis",
      "subGroup": "VENENOS E ÓLEOS",
      "name": "Veneno Paralisante (dose)",
      "props": "Consumível Aplica na arma. Próximo acerto aplica Lento por 2 turnos. Resistência de CON anula.",
      "price": 80,
      "priceLabel": "80 PO"
    },
    {
      "id": "consumiveis-veneno-cegante-dose",
      "category": "consumiveis",
      "subGroup": "VENENOS E ÓLEOS",
      "name": "Veneno Cegante (dose)",
      "props": "Consumível Aplica na arma. Próximo acerto aplica Cego por 2 turnos. Resistência de CON anula.",
      "price": 100,
      "priceLabel": "100 PO"
    },
    {
      "id": "consumiveis-oleo-de-fogo-frasco",
      "category": "consumiveis",
      "subGroup": "VENENOS E ÓLEOS",
      "name": "Óleo de Fogo (frasco)",
      "props": "Consumível Arremesse (alcance 4 blocos). Área de 1 bloco — 1d6 de fogo. Superfícies inflamáveis pegam fogo.",
      "price": 15,
      "priceLabel": "15 PO"
    },
    {
      "id": "consumiveis-agua-benta-frasco",
      "category": "consumiveis",
      "subGroup": "VENENOS E ÓLEOS",
      "name": "Água Benta (frasco)",
      "props": "Consumível Causa 2d6 de dano radiante em mortos-vivos e demônios ao contato. Inofensivo para outros.",
      "price": 25,
      "priceLabel": "25 PO"
    },
    {
      "id": "consumiveis-pocao-de-invisibilidade",
      "category": "consumiveis",
      "subGroup": "UTILIDADES",
      "name": "Poção de Invisibilidade",
      "props": "Consumível Mágico Fica invisível por 1 hora ou até atacar/conjurar.",
      "price": 150,
      "priceLabel": "150 PO"
    },
    {
      "id": "consumiveis-pocao-de-da-pele-de-aco",
      "category": "consumiveis",
      "subGroup": "UTILIDADES",
      "name": "Poção de da pele de aço",
      "props": "Consumível Mágico Dobra todas as reduções de dano por 3 turnos.",
      "price": 100,
      "priceLabel": "100 PO"
    },
    {
      "id": "consumiveis-pocao-de-gigante",
      "category": "consumiveis",
      "subGroup": "UTILIDADES",
      "name": "Poção de Gigante",
      "props": "Consumível Mágico Aumenta de tamanho por 1 hora: +1d4 de dano, -2 blocos de movimento.",
      "price": 100,
      "priceLabel": "100 PO"
    },
    {
      "id": "consumiveis-pocao-de-velocidade",
      "category": "consumiveis",
      "subGroup": "UTILIDADES",
      "name": "Poção de Velocidade",
      "props": "Consumível Mágico Por 1 minuto: pode fazer uma ação extra por turno. No fim: Exausto por 1 turno.",
      "price": 120,
      "priceLabel": "120 PO"
    },
    {
      "id": "consumiveis-antidoto",
      "category": "consumiveis",
      "subGroup": "UTILIDADES",
      "name": "Antídoto",
      "props": "Consumível Remove todos os venenos e doenças ativas. Ação rápida.",
      "price": 15,
      "priceLabel": "15 PO"
    },
    {
      "id": "consumiveis-elixir-da-resistencia",
      "category": "consumiveis",
      "subGroup": "UTILIDADES",
      "name": "Elixir da Resistência",
      "props": "Consumível Mágico Por 1 hora: resistência a um elemento à escolha (dano reduzido à metade).",
      "price": 60,
      "priceLabel": "60 PO"
    },
    {
      "id": "consumiveis-fumaca-espessa-granada",
      "category": "consumiveis",
      "subGroup": "UTILIDADES",
      "name": "Fumaça Espessa (granada)",
      "props": "Consumível Arremesse. Área de 3x3 blocos — nuvem densa por 2 turnos. Ataques à distância na área falham automaticamente.",
      "price": 20,
      "priceLabel": "20 PO"
    },
    {
      "id": "especiais-pedra-de-luz",
      "category": "especiais",
      "subGroup": "PEDRAS MÁGICAS",
      "name": "Pedra de Luz",
      "props": "Mágico Emite luz suave num raio de 4 blocos ao toque. Dura 8 horas.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "especiais-pedra-do-alarme",
      "category": "especiais",
      "subGroup": "PEDRAS MÁGICAS",
      "name": "Pedra do Alarme",
      "props": "Mágico Ativa quando alguém passa a 3 blocos enquanto você dorme. Alerta apenas você.",
      "price": 15,
      "priceLabel": "15 PO"
    },
    {
      "id": "especiais-pedra-da-comunicacao-par",
      "category": "especiais",
      "subGroup": "PEDRAS MÁGICAS",
      "name": "Pedra da Comunicação (par)",
      "props": "Mágico Duas pedras vinculadas. Sussurre numa e a outra repete o som a até 1 km. Vendidas em par",
      "price": 200,
      "priceLabel": "200 PO"
    },
    {
      "id": "especiais-pedra-do-retorno",
      "category": "especiais",
      "subGroup": "PEDRAS MÁGICAS",
      "name": "Pedra do Retorno",
      "props": "Mágico Consumível Ativada uma vez — teleporta até um ponto previamente marcado. Item se destrói após uso.",
      "price": 150,
      "priceLabel": "150 PO"
    },
    {
      "id": "especiais-pedra-runica-de-fogo",
      "category": "especiais",
      "subGroup": "PEDRAS MÁGICAS",
      "name": "Pedra Rúnica de Fogo",
      "props": "Mágico Passiva. Sua próxima magia ou ataque causa +1d6 de fogo. Recarrega a cada amanhecer.",
      "price": 50,
      "priceLabel": "50 PO"
    },
    {
      "id": "especiais-pedra-da-absorcao",
      "category": "especiais",
      "subGroup": "PEDRAS MÁGICAS",
      "name": "Pedra da Absorção",
      "props": "Mágico Consumível Absorve o próximo feitiço direcionado a você, anulando completamente. Item se destrói após absorção.",
      "price": 250,
      "priceLabel": "250 PO"
    },
    {
      "id": "especiais-capa-de-elvenkind",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Capa de Elvenkind",
      "props": "Mágico Vantagem em testes de Furtividade em ambientes naturais (florestas, cavernas, noite).",
      "price": 200,
      "priceLabel": "200 PO"
    },
    {
      "id": "especiais-botas-de-elvenkind",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Botas de Élvenkind",
      "props": "Mágico Seus passos não fazem som. Furtividade não tem desvantagem mesmo com armaduras médias.",
      "price": 200,
      "priceLabel": "200 PO"
    },
    {
      "id": "especiais-luvas-de-forca-do-ogro",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Luvas de Força do Ogro",
      "props": "Mágico Força conta como 19 para carregar peso e quebrar objetos. Não afeta combate.",
      "price": 1,
      "priceLabel": "1.000 PO"
    },
    {
      "id": "especiais-anel-da-queda-suave",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Anel da Queda Suave",
      "props": "Mágico Você cai como uma pena — sem dano de queda, independente da altura.",
      "price": 80,
      "priceLabel": "80 PO"
    },
    {
      "id": "especiais-anel-da-protecao",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Anel da Proteção",
      "props": "Mágico CA +1 +1 CA e +1 em todos os testes de resistência enquanto equipado.",
      "price": 800,
      "priceLabel": "800 PO"
    },
    {
      "id": "especiais-amuleto-de-saude",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Amuleto de Saúde",
      "props": "Mágico HP máximo aumenta em 10 permanentemente enquanto equipado.",
      "price": 600,
      "priceLabel": "600 PO"
    },
    {
      "id": "especiais-anel-de-natacao",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Anel de Natação",
      "props": "Mágico Velocidade de natação igual à de corrida. Respira embaixo d'água.",
      "price": 60,
      "priceLabel": "60 PO"
    },
    {
      "id": "especiais-cinto-do-gigante-das-colinas",
      "category": "especiais",
      "subGroup": "ACESSÓRIOS E EQUIPAMENTOS",
      "name": "Cinto do Gigante das Colinas",
      "props": "Mágico Força aumenta em 4 (máx 21) enquanto equipado.",
      "price": 1.5,
      "priceLabel": "1.500 PO"
    },
    {
      "id": "especiais-kit-de-ladrao",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Kit de Ladrão",
      "props": "Consumível Necessário para arrombar fechaduras e desarmar armadilhas. 10 usos.",
      "price": 25,
      "priceLabel": "25 PO"
    },
    {
      "id": "especiais-kit-de-cura",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Kit de Cura",
      "props": "Consumível Estabiliza criaturas com 0 HP e recupera 1d4 HP fora de combate. 10 usos.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "especiais-kit-de-venenos",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Kit de Venenos",
      "props": "Ferramentas para criar e aplicar venenos. Requer Medicina ou Natureza.",
      "price": 50,
      "priceLabel": "50 PO"
    },
    {
      "id": "especiais-corda-de-seda-15m",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Corda de Seda (15m)",
      "props": "Resistente o suficiente para aguentar 300 kg. Mais fácil de escalar que corda comum.",
      "price": 10,
      "priceLabel": "10 PO"
    },
    {
      "id": "especiais-luneta-de-precisao",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Luneta de Precisão",
      "props": "Vantagem em Percepção à longa distância. Remove penalidade de longa distância para atiradores.",
      "price": 35,
      "priceLabel": "35 PO"
    },
    {
      "id": "especiais-espelho-de-prata",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Espelho de Prata",
      "props": "Detecta vampiros (sem reflexo) e ilusões simples. Item mundano com usos específicos.",
      "price": 5,
      "priceLabel": "5 PO"
    },
    {
      "id": "especiais-po-de-fadas-dose",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Pó de Fadas (dose)",
      "props": "Consumível Mágico Jogado em alguém — adormece a criatura por 1 hora se falhar em CON. Resistência anula.",
      "price": 60,
      "priceLabel": "60 PO"
    },
    {
      "id": "especiais-ancora-do-plano",
      "category": "especiais",
      "subGroup": "FERRAMENTAS E UTILIDADES",
      "name": "Âncora do Plano",
      "props": "Mágico Consumível Impede teleporte e viagem planar em raio de 5 blocos por 1 hora.",
      "price": 100,
      "priceLabel": "100 PO"
    },
    {
      "id": "especiais-orbe-de-cristal",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Orbe de Cristal",
      "props": "Mágico Orbe translúcido que armazena eco arcano. Permite conjurar magias somáticas sem gestos visíveis — não quebra furtividade ao conjurar.",
      "price": 80,
      "priceLabel": "80 PO"
    },
    {
      "id": "especiais-orbe-do-arcano-profundo",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Orbe do Arcano Profundo",
      "props": "Mágico Conjurar magias de custo acima de 3🔵 usando este foco reduz o custo em 1🔵. A magia emana do orbe como uma esfera de energia flutuante.",
      "price": 600,
      "priceLabel": "600 PO"
    },
    {
      "id": "especiais-orbe-sombrio",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Orbe Sombrio",
      "props": "Mágico Foco arcano escuro. Ao lançar magias de dano a partir deste foco, a magia causa +1d4 de dano necrótico no impacto.",
      "price": 450,
      "priceLabel": "450 PO"
    },
    {
      "id": "especiais-varinha-de-aprendiz",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Varinha de Aprendiz",
      "props": "Mágico Varinha simples de madeira encantada. Magias de truco conjuradas por esta varinha têm CD +1.",
      "price": 60,
      "priceLabel": "60 PO"
    },
    {
      "id": "especiais-varinha-do-canalizador",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Varinha do Canalizador",
      "props": "Mágico Uma vez por combate, pode armazenar até 2🔵 excedente para usar na próxima magia sem gastar o recurso.",
      "price": 500,
      "priceLabel": "500 PO"
    },
    {
      "id": "especiais-varinha-de-cristal-arcano",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Varinha de Cristal Arcano",
      "props": "Mágico Canaliza energia pura. Magias de dano conjuradas com este foco ignoram 1 ponto de RD mágica do alvo.",
      "price": 700,
      "priceLabel": "700 PO"
    },
    {
      "id": "especiais-cajado-do-sabio",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Cajado do Sábio",
      "props": "Mágico CA +1 +1 CA. Concede vantagem em testes de Arcanismo. Permite conjurar magias usando Sabedoria ao invés de Inteligência.",
      "price": 900,
      "priceLabel": "900 PO"
    },
    {
      "id": "especiais-cajado-da-tempestade",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Cajado da Tempestade",
      "props": "Mágico Conjurar eletricidade ou trovão com este foco adiciona raio de +1 bloco ao efeito da magia e +1d4 de dano relâmpago.",
      "price": 650,
      "priceLabel": "650 PO"
    },
    {
      "id": "especiais-grimorio-vinculado",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Grimório Vinculado",
      "props": "Mágico Livro mágico. Contém 2 magias adicionais conhecidas enquanto equipado. As magias podem ser trocadas no fim de cada descanso longo.",
      "price": 800,
      "priceLabel": "800 PO"
    },
    {
      "id": "especiais-grimorio-elementar",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Grimório Elementar",
      "props": "Mágico Escolha um elemento ao sintonizar. Magias desse elemento conjuradas com o grimório causam +1d6 de dano. Muda a cada amanhecer.",
      "price": 550,
      "priceLabel": "550 PO"
    },
    {
      "id": "especiais-tomo-do-esquecimento",
      "category": "especiais",
      "subGroup": "FOCOS ARCANOS",
      "name": "Tomo do Esquecimento",
      "props": "Mágico 1 uso Ao ser atingido por uma magia inimiga, absorve o feitiço e o anula. O grimório se desfaz em cinzas após absorver.",
      "price": 350,
      "priceLabel": "350 PO"
    }
  ]
};
});
