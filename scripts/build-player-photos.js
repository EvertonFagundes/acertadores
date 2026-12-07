'use strict';

/**
 * Baixa as fotos dos jogadores da Wikipédia em inglês para public/photos/.
 * Uso: npm run photos
 *
 * O jogo usa os arquivos locais (public/photos) e o mapa lib/player-photos.json.
 * Este script não roda em produção — só quando você quiser atualizar o banco.
 */

const fs = require('node:fs');
const path = require('node:path');
const { FOOTBALLERS } = require('../lib/footballers');

const API = 'https://en.wikipedia.org/w/api.php';
const USER_AGENT = 'AcertadoresGame/1.0 (projeto local de jogo de futebol)';
const PHOTO_DIR = path.join(__dirname, '..', 'public', 'photos');
const OUTPUT = path.join(__dirname, '..', 'lib', 'player-photos.json');
const THUMB_SIZE = 320;

// Títulos exatos na Wikipédia em inglês. Evita homônimos e páginas de desambiguação.
const TITLES = {
  pele: 'Pelé',
  garrincha: 'Garrincha',
  ronaldo: 'Ronaldo (Brazilian footballer)',
  ronaldinho: 'Ronaldinho',
  romario: 'Romário',
  rivaldo: 'Rivaldo',
  kaka: 'Kaká',
  neymar: 'Neymar',
  zico: 'Zico (footballer)',
  socrates: 'Sócrates (footballer)',
  falcao: 'Paulo Roberto Falcão',
  'roberto-carlos': 'Roberto Carlos',
  cafu: 'Cafu',
  rivelino: 'Rivellino',
  marcelo: 'Marcelo (footballer, born 1988)',
  'thiago-silva': 'Thiago Silva',
  casemiro: 'Casemiro',
  vinicius: 'Vinícius Júnior',
  rodrygo: 'Rodrygo',
  alisson: 'Alisson Becker',
  marta: 'Marta (footballer)',
  maradona: 'Diego Maradona',
  messi: 'Lionel Messi',
  'di-stefano': 'Alfredo Di Stéfano',
  riquelme: 'Juan Román Riquelme',
  batistuta: 'Gabriel Batistuta',
  crespo: 'Hernán Crespo',
  tevez: 'Carlos Tevez',
  aguero: 'Sergio Agüero',
  zanetti: 'Javier Zanetti',
  mascherano: 'Javier Mascherano',
  'di-maria': 'Ángel Di María',
  'dibu-martinez': 'Emiliano Martínez',
  cristiano: 'Cristiano Ronaldo',
  eusebio: 'Eusébio',
  figo: 'Luís Figo',
  'rui-costa': 'Rui Costa',
  deco: 'Deco',
  'bruno-fernandes': 'Bruno Fernandes',
  pepe: 'Pepe (footballer, born 1983)',
  zidane: 'Zinedine Zidane',
  platini: 'Michel Platini',
  henry: 'Thierry Henry',
  thuram: 'Lilian Thuram',
  makelele: 'Claude Makélélé',
  benzema: 'Karim Benzema',
  mbappe: 'Kylian Mbappé',
  griezmann: 'Antoine Griezmann',
  kante: "N'Golo Kanté",
  cantona: 'Éric Cantona',
  beckenbauer: 'Franz Beckenbauer',
  'gerd-muller': 'Gerd Müller',
  matthaus: 'Lothar Matthäus',
  kahn: 'Oliver Kahn',
  neuer: 'Manuel Neuer',
  klose: 'Miroslav Klose',
  ozil: 'Mesut Özil',
  kroos: 'Toni Kroos',
  lahm: 'Philipp Lahm',
  maldini: 'Paolo Maldini',
  'del-piero': 'Alessandro Del Piero',
  totti: 'Francesco Totti',
  pirlo: 'Andrea Pirlo',
  buffon: 'Gianluigi Buffon',
  cannavaro: 'Fabio Cannavaro',
  nesta: 'Alessandro Nesta',
  baggio: 'Roberto Baggio',
  chiellini: 'Giorgio Chiellini',
  iniesta: 'Andrés Iniesta',
  xavi: 'Xavi (footballer, born 1980)',
  casillas: 'Iker Casillas',
  ramos: 'Sergio Ramos',
  puyol: 'Carles Puyol',
  torres: 'Fernando Torres',
  villa: 'David Villa',
  raul: 'Raúl González Blanco',
  pique: 'Gerard Piqué',
  busquets: 'Sergio Busquets',
  rodri: 'Rodri (footballer, born 1996)',
  'lamine-yamal': 'Lamine Yamal',
  pedri: 'Pedri',
  'bobby-charlton': 'Bobby Charlton',
  lineker: 'Gary Lineker',
  gascoigne: 'Paul Gascoigne',
  beckham: 'David Beckham',
  gerrard: 'Steven Gerrard',
  lampard: 'Frank Lampard',
  rooney: 'Wayne Rooney',
  kane: 'Harry Kane',
  owen: 'Michael Owen',
  shearer: 'Alan Shearer',
  'bobby-moore': 'Bobby Moore',
  bellingham: 'Jude Bellingham',
  saka: 'Bukayo Saka',
  cruyff: 'Johan Cruyff',
  'van-basten': 'Marco van Basten',
  gullit: 'Ruud Gullit',
  rijkaard: 'Frank Rijkaard',
  bergkamp: 'Dennis Bergkamp',
  'van-nistelrooy': 'Ruud van Nistelrooy',
  robben: 'Arjen Robben',
  'van-persie': 'Robin van Persie',
  sneijder: 'Wesley Sneijder',
  'van-dijk': 'Virgil van Dijk',
  suarez: 'Luis Suárez (Uruguayan footballer)',
  forlan: 'Diego Forlán',
  cavani: 'Edinson Cavani',
  godin: 'Diego Godín',
  valderrama: 'Carlos Valderrama',
  asprilla: 'Faustino Asprilla',
  'falcao-garcia': 'Radamel Falcao',
  james: 'James Rodríguez',
  salas: 'Marcelo Salas',
  zamorano: 'Iván Zamorano',
  alexis: 'Alexis Sánchez',
  'hugo-sanchez': 'Hugo Sánchez',
  'jorge-campos': 'Jorge Campos',
  chicharito: 'Javier Hernández',
  milla: 'Roger Milla',
  etoo: "Samuel Eto'o",
  weah: 'George Weah',
  'abedi-pele': 'Abedi Pele',
  drogba: 'Didier Drogba',
  'yaya-toure': 'Yaya Touré',
  salah: 'Mohamed Salah',
  mahrez: 'Riyad Mahrez',
  mane: 'Sadio Mané',
  okocha: 'Jay-Jay Okocha',
  kanu: 'Nwankwo Kanu',
  hakimi: 'Achraf Hakimi',
  puskas: 'Ferenc Puskás',
  best: 'George Best',
  modric: 'Luka Modrić',
  hagi: 'Gheorghe Hagi',
  stoichkov: 'Hristo Stoichkov',
  nedved: 'Pavel Nedvěd',
  lewandowski: 'Robert Lewandowski',
  shevchenko: 'Andriy Shevchenko',
  yashin: 'Lev Yashin',
  schmeichel: 'Peter Schmeichel',
  haaland: 'Erling Haaland',
  zlatan: 'Zlatan Ibrahimović',
  bale: 'Gareth Bale',
  son: 'Son Heung-min',
  'de-bruyne': 'Kevin De Bruyne',
  hazard: 'Eden Hazard',
  lukaku: 'Romelu Lukaku',
  courtois: 'Thibaut Courtois',
  donovan: 'Landon Donovan',
  pulisic: 'Christian Pulisic',
  davies: 'Alphonso Davies',
  rapinoe: 'Megan Rapinoe',
  putellas: 'Alexia Putellas',
  aitana: 'Aitana Bonmatí',
  'sam-kerr': 'Sam Kerr',
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, { attempts = 5, as = 'json' } = {}) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'user-agent': USER_AGENT, accept: as === 'json' ? 'application/json' : 'image/*' },
        signal: AbortSignal.timeout(30_000),
      });

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get('retry-after'));
        const suggested = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 2500 * attempt;
        if (suggested > 120_000) {
          const error = new Error(`HTTP 429 (limite longo: ${Math.round(suggested / 1000)}s)`);
          error.code = 'RATE_LIMIT';
          error.retryAfter = suggested;
          throw error;
        }
        if (attempt === attempts) throw new Error('HTTP 429 (limite de requisições)');
        process.stdout.write(`    429, aguardando ${Math.round(suggested / 1000)}s…\n`);
        await sleep(suggested);
        continue;
      }

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (as === 'json') return await response.json();
      return {
        buffer: Buffer.from(await response.arrayBuffer()),
        contentType: response.headers.get('content-type') || '',
      };
    } catch (error) {
      if (error.code === 'RATE_LIMIT') throw error;
      if (attempt === attempts) throw error;
      await sleep(1200 * attempt);
    }
  }
  throw new Error('Falha na requisição');
}

function pageUrl(title) {
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
}

// Consulta vários títulos de uma vez (a API aceita até 50 por requisição).
async function fetchInfoBatch(titles) {
  const url = new URL(API);
  url.searchParams.set('action', 'query');
  url.searchParams.set('format', 'json');
  url.searchParams.set('formatversion', '2');
  url.searchParams.set('redirects', '1');
  url.searchParams.set('titles', titles.join('|'));
  url.searchParams.set('prop', 'pageimages');
  url.searchParams.set('piprop', 'thumbnail|name');
  url.searchParams.set('pithumbsize', String(THUMB_SIZE));

  const data = await request(url);
  const query = data?.query || {};

  const aliases = new Map();
  for (const item of query.normalized || []) aliases.set(item.from, item.to);
  for (const item of query.redirects || []) aliases.set(item.from, item.to);

  const pagesByTitle = new Map();
  for (const page of query.pages || []) pagesByTitle.set(page.title, page);

  const resolve = (title) => {
    let current = title;
    const seen = new Set();
    while (aliases.has(current) && !seen.has(current)) {
      seen.add(current);
      current = aliases.get(current);
    }
    return current;
  };

  const info = new Map();
  for (const title of titles) {
    const page = pagesByTitle.get(resolve(title));
    if (!page || page.missing) {
      info.set(title, null);
    } else if (!page.thumbnail?.source) {
      info.set(title, { title: page.title, image: null });
    } else {
      info.set(title, { title: page.title, image: page.thumbnail.source });
    }
  }
  return info;
}

function extensionFor(contentType, sourceUrl) {
  if (contentType.includes('png')) return '.png';
  if (contentType.includes('webp')) return '.webp';
  if (contentType.includes('gif')) return '.gif';
  if (contentType.includes('svg')) return '.svg';
  if (contentType.includes('jpeg') || contentType.includes('jpg')) return '.jpg';

  const match = sourceUrl.match(/\.(jpe?g|png|webp|gif|svg)(?:\?|$)/i);
  if (match) return `.${match[1].toLowerCase().replace('jpeg', 'jpg')}`;
  return '.jpg';
}

async function downloadImage(source, id) {
  // thumb.wikimedia.org redireciona para o mesmo arquivo; upload.wikimedia.org costuma ser mais estável.
  // Quando a imagem original tem menos de THUMB_SIZE px, a API devolve o próprio original — é pequena.
  const url = source.replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/');
  const { buffer, contentType } = await request(url, { as: 'image' });
  if (!buffer.length) throw new Error('imagem vazia');

  const ext = extensionFor(contentType, source);
  const file = path.join(PHOTO_DIR, `${id}${ext}`);
  fs.writeFileSync(file, buffer);
  return { file, ext, bytes: buffer.length };
}

async function main() {
  fs.mkdirSync(PHOTO_DIR, { recursive: true });

  const result = {};
  const missing = [];
  const failed = [];
  const startedAt = Date.now();
  let stopped = false;

  const save = () => {
    fs.writeFileSync(OUTPUT, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  };

  const findExistingFile = (id) => {
    for (const ext of ['.jpg', '.png', '.webp', '.gif', '.svg']) {
      const file = path.join(PHOTO_DIR, `${id}${ext}`);
      if (fs.existsSync(file)) return { file, ext, bytes: fs.statSync(file).size };
    }
    return null;
  };

  const entries = FOOTBALLERS.map((footballer) => ({
    footballer,
    title: TITLES[footballer.id] || null,
  }));

  const mapped = entries.filter((entry) => entry.title);
  const infoByTitle = new Map();

  for (let index = 0; index < mapped.length; index += 40) {
    const batch = mapped.slice(index, index + 40);
    const batchTitles = [...new Set(batch.map((entry) => entry.title))];
    process.stdout.write(`Consultando títulos ${index + 1}-${Math.min(index + 40, mapped.length)}…\n`);

    const info = await fetchInfoBatch(batchTitles);
    for (const [title, value] of info) infoByTitle.set(title, value);
    await sleep(600);
  }

  for (const [index, { footballer, title }] of entries.entries()) {
    const label = `${String(index + 1).padStart(3, ' ')}/${entries.length} ${footballer.name}`;

    if (!title) {
      missing.push(`${footballer.name} (sem título mapeado)`);
      process.stdout.write(`FALTA ${label} — sem título mapeado\n`);
      continue;
    }

    const info = infoByTitle.get(title);
    if (!info) {
      missing.push(footballer.name);
      process.stdout.write(`FALTA ${label} — página não encontrada\n`);
      continue;
    }

    const pageTitle = info.title || title;

    const existing = findExistingFile(footballer.id);
    if (existing) {
      result[footballer.id] = {
        name: footballer.name,
        title: pageTitle,
        photo: `/photos/${footballer.id}${existing.ext}`,
        page: pageUrl(pageTitle),
      };
      save();
      process.stdout.write(`PULA  ${label} — já baixada (${Math.round(existing.bytes / 1024)} KB)\n`);
      continue;
    }

    if (!info.image) {
      missing.push(footballer.name);
      process.stdout.write(`FALTA ${label} — página sem foto\n`);
      continue;
    }

    try {
      const downloaded = await downloadImage(info.image, footballer.id);
      result[footballer.id] = {
        name: footballer.name,
        title: pageTitle,
        photo: `/photos/${footballer.id}${downloaded.ext}`,
        page: pageUrl(pageTitle),
      };
      save();
      process.stdout.write(
        `OK    ${label} -> ${pageTitle} (${Math.round(downloaded.bytes / 1024)} KB)\n`,
      );
    } catch (error) {
      if (error.code === 'RATE_LIMIT') {
        stopped = true;
        process.stdout.write(`\n429 longo (${Math.round(error.retryAfter / 1000)}s). Progresso salvo; rode de novo mais tarde.\n`);
        break;
      }
      failed.push(`${footballer.name}: ${error.message}`);
      process.stdout.write(`ERRO  ${label} -> ${error.message}\n`);
    }

    await sleep(1200);
  }

  fs.writeFileSync(OUTPUT, `${JSON.stringify(result, null, 2)}\n`, 'utf8');

  const seconds = Math.round((Date.now() - startedAt) / 1000);
  console.log('');
  console.log(`Fotos salvas: ${Object.keys(result).length}/${FOOTBALLERS.length} em ${seconds}s`);
  if (missing.length) console.log(`Sem foto: ${missing.join(', ')}`);
  if (failed.length) console.log(`Falhas: ${failed.join(' | ')}`);
  if (stopped) console.log('A execução parou por limite de requisições. Rode "npm run photos" novamente para completar.');
  console.log(`Pasta: ${PHOTO_DIR}`);
  console.log(`Mapa:  ${OUTPUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
