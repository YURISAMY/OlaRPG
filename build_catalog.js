const fs = require('fs');
const path = require('path');

const dir = __dirname;
const html = fs.readFileSync(path.join(dir, 'Livro base.html'), 'utf8');

const scriptRegex = /<script\b[^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/gi;
let match;
const parsedItems = [];
const nameOccurrences = {};

while ((match = scriptRegex.exec(html)) !== null) {
  const jsonStr = match[1].trim();
  const scriptIndex = match.index;
  try {
    const data = JSON.parse(jsonStr);
    if (!data.id) continue;
    const preHtml = html.slice(Math.max(0, scriptIndex - 1200), scriptIndex);
    let name = null;
    const nameRegex = /class=["'](?:spell-name|skname|skill-name)["'][^>]*>([\s\S]*?)<\/(?:span|div|h3|h4)>/gi;
    let nm, lastMatch;
    while ((nm = nameRegex.exec(preHtml)) !== null) {
      lastMatch = nm[1];
    }
    if (lastMatch) {
      name = lastMatch.replace(/<[^>]+>/g, '').trim();
    }
    if (!name && data.id) {
      name = data.id.replace(/-/g, ' ');
    }
    let desc = '';
    const descRegex = /class=["'](?:spell-desc|skdesc|skill-desc)["'][^>]*>([\s\S]*?)<\/div>/gi;
    let dm, lastDesc;
    while ((dm = descRegex.exec(preHtml)) !== null) {
      lastDesc = dm[1];
    }
    if (lastDesc) {
      desc = lastDesc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    } else if (data.manual) {
      desc = String(data.manual).trim();
    }
    const norm = name ? name.toLowerCase().trim() : '';
    const noAcc = norm ? norm.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : '';
    const baseKey = noAcc || norm;

    parsedItems.push({ data, name, desc, norm, noAcc, baseKey, id: data.id });
    if (baseKey) {
      nameOccurrences[baseKey] = (nameOccurrences[baseKey] || 0) + 1;
    }
  } catch (e) {
    console.error('Error parsing JSON:', e.message);
  }
}

const catalog = {};
let count = 0;
const ambiguous = {};

parsedItems.forEach(item => {
  const { data, id, norm, noAcc, baseKey } = item;
  count++;

  // 1. Sempre indexa pelo ID único e imutável
  catalog[id] = data;
  const idNorm = id.toLowerCase().trim();
  catalog[idNorm] = data;
  const idNoAcc = idNorm.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (idNoAcc !== idNorm) catalog[idNoAcc] = data;

  // 2. Se o ID tiver prefixo de classe (ex: guerreiro-golpe-brutal), também mapeia classe:nome
  const idParts = idNorm.split('-');
  if (idParts.length > 1 && norm) {
    const classPrefix = idParts[0];
    catalog[`${classPrefix}:${norm}`] = data;
    if (noAcc) catalog[`${classPrefix}:${noAcc}`] = data;
  }

  // 3. Para busca por nome: só mapeia o nome simples global se NÃO houver colisão de nomes
  if (baseKey) {
    if (nameOccurrences[baseKey] === 1) {
      catalog[baseKey] = data;
      if (norm && norm !== baseKey) catalog[norm] = data;
    } else {
      if (!ambiguous[baseKey]) ambiguous[baseKey] = [];
      ambiguous[baseKey].push(id);
    }
  }
});

if (catalog['astuto-golpe-nas-costas']) {
  const gnc = catalog['astuto-golpe-nas-costas'];
  catalog['ladino:golpe nas costas'] = gnc;
  catalog['ladino-golpe-nas-costas'] = gnc;
  catalog['golpe-nas-costas'] = gnc;
}

// A magia geral de Destruição 'Relâmpago' (4🔵, 2d8) é a magia canônica global
if (catalog['relampago']) {
  const rel = catalog['relampago'];
  catalog['relampago'] = rel;
  catalog['relâmpago'] = rel;
}
if (catalog['lamina-veloz-relampago']) {
  const tec = catalog['lamina-veloz-relampago'];
  catalog['relampago-2'] = tec;
  catalog['lamina-veloz:relampago'] = tec;
  catalog['lamina-veloz:relâmpago'] = tec;
}

catalog['_ambiguous'] = ambiguous;

const npcPool = parsedItems.map(it => {
  const d = it.data || {};
  let custoStr = '';
  if (typeof d.custo === 'number') {
    custoStr = d.custo + (d.recurso === 'fo' ? '🔵' : '🟡');
  } else if (d.custo && typeof d.custo === 'object' && d.custo.min != null) {
    custoStr = d.custo.min + (d.recurso === 'fo' ? '🔵' : '🟡');
  } else if (typeof d.custo === 'string') {
    custoStr = d.custo;
  }
  return {
    id: it.id,
    nome: (it.name || it.id).replace(/^⚪\s*/, '').replace(/\s*-\s*(Padrão|Rápida|Livre|Passiva|Assinatura)$/i, '').trim(),
    desc: it.desc || '',
    custo: custoStr,
    recurso: d.recurso || (custoStr.includes('🔵') ? 'fo' : custoStr.includes('🟡') ? 'st' : ''),
    acao: d.acao || 'padrao',
    origem: d.origem || ''
  };
});

const outContent = 'window.OLARPG_MEC_CATALOG = ' + JSON.stringify(catalog) + ';\n' +
  'window.OLARPG_NPC_POOL = ' + JSON.stringify(npcPool) + ';\n';
fs.writeFileSync(path.join(dir, 'olarpg-catalog.js'), outContent, 'utf8');

console.log('Successfully generated olarpg-catalog.js with', count, 'mechanics.');
console.log('Ambiguous names avoided from global collision:', Object.keys(ambiguous));
console.log('Sample verified: guerreiro-golpe-brutal:', !!catalog['guerreiro-golpe-brutal']);
console.log('Sample verified: raio-tracante:', !!catalog['raio-tracante']);
