import artwork from './artwork.json';

export const formations = [
  { art: 'undead', race: 'Undead', members: ['Allison Burgerrs', 'Chipson Bomfrey', 'Classic Schmosby'] },
  { art: 'skyborne', race: 'Windshaper Skyborne', members: ['Lailah Shemesh', 'Lioren Aurelith'] },
  { art: 'tauren', race: 'Tauren', members: ['Dargor Springhill'] },
  { art: 'orcs-trolls', race: 'Orcs and trolls', members: ['Aloy Cosem', 'Edou Khil', 'Graag Gogkhilghak'] },
];

const dungeonPaintings = {
  '15027/2026-11-12T22:38:55.000Z': 'ragefire-1',
  '63570/2026-11-16T21:22:07.000Z': 'deadmines',
  '15027/2026-11-19T20:00:56.000Z': 'ragefire-2-varied',
  '63571/2026-11-19T21:37:11.000Z': 'lordaeron-1',
  '15028/2026-11-20T22:42:26.000Z': 'wailing-caverns',
  '63571/2026-11-20T23:45:52.000Z': 'lordaeron-2-varied',
  '1092/2026-11-23T20:09:17.000Z': 'shadowfang',
  '15028/2026-11-26T23:22:38.000Z': 'wailing-caverns-mutanus-nov26',
  '6137/2026-11-30T20:59:18.000Z': 'blackfathom-akumai',
  '6137/2026-12-03T21:52:16.000Z': 'blackfathom-akumai-dec03',
  '15028/2026-12-09T21:42:54.000Z': 'wailing-caverns-mutanus-dec09',
  '1092/2026-12-10T21:33:53.000Z': 'shadowfang-arugal-dec10',
  '1092/2026-12-12T23:37:43.000Z': 'shadowfang-arugal-dec13',
  '6137/2026-12-17T21:21:36.000Z': 'blackfathom-akumai-dec17',
  '63572/2026-12-21T20:46:32.000Z': 'dalaran-shade-of-the-archmage',
};

const legacyPaintings = {
  'legacy/Chipson Bomfrey/62382/2026-12-24T10:05:00.000Z': 'chipson-bomfrey-explorer',
  'legacy/Lioren Aurelith/62007/2026-12-28T18:40:00.000Z': 'lioren-aurelith-level45',
};

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function painting(key, panel = 0) {
  const source = artwork[key];
  if (!source) return;
  return { ...source, key, panel };
}

export function heroPainting(name, level = 10) {
  const key = slug(name);
  const journeyKey = 'journey-' + key;
  const journeyPanel = artwork[journeyKey]?.levels?.indexOf(level) ?? -1;
  const artLevel = journeyPanel >= 0 ? level : Math.floor(level / 10) * 10;
  const standalone = painting(key + '-level' + artLevel);
  if (standalone) return standalone;
  if (journeyPanel >= 0) return painting(journeyKey, journeyPanel);

  if (key === 'chipson-bomfrey' && level >= 30 && level < 40) {
    const intermediate = painting('chipson-level30');
    if (intermediate) return intermediate;
  }
  const panel = level >= 30 ? 2 : level >= 20 ? 1 : 0;
  return painting(key, panel);
}

function professionPainting(hero, skill, cap) {
  const key = 'work-' + slug(hero.name);
  const standalone = painting(key + '-' + slug(skill) + '-' + cap);
  if (standalone) return standalone;

  for (const rankKey of [key + '-varied', key + '-progression']) {
    const panel = artwork[rankKey]?.ranks?.findIndex((rank) => rank.skill === skill && rank.cap === cap) ?? -1;
    if (panel >= 0) return painting(rankKey, panel);
  }
  const panel = artwork[key]?.skills?.indexOf(skill) ?? -1;
  return panel < 0 ? undefined : painting(key, panel);
}

export function eventPainting(event, roster) {
  if (event.kind === 'equipment') {
    return painting(event.art) ?? { ...event.screenshot, columns: 1, rows: 1, panel: 0 };
  }
  if (event.kind === 'boss') {
    if (event.art) return painting(event.art);
    const timestamp = new Date(event.at).toISOString();
    return painting(dungeonPaintings[event.id + '/' + timestamp]);
  }
  if (event.kind === 'pvp') return painting('pvp-' + slug(event.hero.name));
  if (event.kind === 'level') return heroPainting(event.hero.name, event.level);
  if (event.kind === 'profession') return professionPainting(event.hero, event.skill, event.cap);
  const legacyArt = painting(legacyPaintings[event.key]);
  if (legacyArt) return legacyArt;
  const heroes = event.members.map((name) => roster.get(name)).filter(Boolean);
  if (event.skill) return heroes.map((hero) => professionPainting(hero, event.skill, event.cap)).find(Boolean);
  const hero = heroes.find(({ className }) => className === event.className) ?? heroes[0];
  return hero && heroPainting(hero.name, event.level ?? 20);
}
