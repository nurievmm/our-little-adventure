// Label positions are percentages of each finished dungeon painting.
export const encounterCaptions = {
  'ragefire-bazzalan-nov12-early': {
    title: 'Bazzalan falls in the chasm',
    captionSide: 'right',
    names: { 'Dargor Springhill': [20, 15], 'Lioren Aurelith': [41, 32] },
  },
  'lordaeron-rathmael-nov15': {
    title: 'Rath’mael falls in the graveyard',
    names: { 'Dargor Springhill': [57, 78], 'Lioren Aurelith': [80, 87] },
  },
  'razorfen-kraul-charlga-dec19': {
    title: 'The party defeats Charlga Razorflank',
    captionSide: 'right',
    names: { 'Chipson Bomfrey': [16, 89], 'Lioren Aurelith': [34, 84] },
  },
  'excavation-relic-guardian-before-dec21': {
    title: 'An earlier Relic Guardian clear',
    names: {
      'Allison Burgerrs': [75, 92],
      'Classic Schmosby': [90, 65],
      'Dargor Springhill': [64, 46],
    },
  },
  'excavation-relic-guardian-dec25': {
    title: 'The party defeats Relic Guardian',
    captionSide: 'right',
    names: {
      'Edou Khil': [29, 29],
      'Graag Gogkhilghak': [14, 28],
      'Hehehehe Hahahaha': [11, 86],
      'Saar Oathwell': [42, 84],
    },
  },
  'ragefire-1': {
    title: 'Bazzalan falls in the chasm',
    names: {
      'Graag Gogkhilghak': [29, 11],
      'Classic Schmosby': [30, 33],
      'Edou Khil': [27, 47],
      'Allison Burgerrs': [49, 31],
      'Lailah Shemesh': [67, 78],
    },
  },
  deadmines: {
    title: 'Edwin VanCleef falls aboard his ship',
    names: {
      'Allison Burgerrs': [15, 75],
      'Classic Schmosby': [34, 13],
      'Chipson Bomfrey': [40, 80],
      'Lioren Aurelith': [70, 14],
    },
  },
  'ragefire-2-varied': {
    title: 'A new party brings down Bazzalan',
    captionSide: 'right',
    names: {
      'Aloy Cosem': [16, 20],
      'Hehehehe Hahahaha': [49, 34],
      'Lior Shadowlord': [25, 53],
    },
  },
  'lordaeron-1': {
    title: 'Rath’mael falls on the ruined steps',
    captionSide: 'right',
    names: {
      'Classic Schmosby': [22, 12],
      'Hehehehe Hahahaha': [30, 30],
      'Saar Oathwell': [47, 28],
      'Lailah Shemesh': [59, 78],
    },
  },
  'wailing-caverns': {
    title: 'Mutanus the Devourer falls in the cavern pool',
    names: {
      'Classic Schmosby': [17, 15],
      'Allison Burgerrs': [33, 72],
      'Dargor Springhill': [47, 70],
      'Lioren Aurelith': [81, 10],
    },
  },
  'lordaeron-2-varied': {
    title: 'Rath’mael falls again',
    names: {
      'Graag Gogkhilghak': [83, 14],
      'Edou Khil': [51, 31],
      'Allison Burgerrs': [57, 62],
    },
  },
  shadowfang: {
    title: 'Archmage Arugal falls in his own keep',
    captionSide: 'right',
    names: {
      'Classic Schmosby': [17, 13],
      'Allison Burgerrs': [30, 78],
      'Dargor Springhill': [45, 23],
      'Lioren Aurelith': [78, 77],
    },
  },
  'wailing-caverns-mutanus-nov26': {
    title: 'Mutanus the Devourer falls again',
    captionSide: 'right',
    names: {
      'Aloy Cosem': [31, 11],
      'Graag Gogkhilghak': [13, 19],
      'Edou Khil': [44, 30],
      'Saar Oathwell': [17, 76],
      'Lailah Shemesh': [67, 69],
    },
  },
  'blackfathom-akumai': {
    title: 'The party brings down Aku’mai in the flooded ruins',
    names: {
      'Allison Burgerrs': [16, 25],
      'Classic Schmosby': [40, 77],
      'Dargor Springhill': [78, 32],
    },
  },
  'blackfathom-akumai-dec03': {
    title: 'Aku’mai falls a second time',
    captionSide: 'right',
    names: {
      'Classic Schmosby': [13, 17],
      'Hehehehe Hahahaha': [29, 23],
      'Lioren Aurelith': [46, 65],
      'Saar Oathwell': [49, 29],
      'Lailah Shemesh': [79, 58],
    },
  },
  'dalaran-shade-of-the-archmage': {
    title: 'The party defeats the Shade of the Archmage',
    captionSide: 'right',
    names: {
      'Classic Schmosby': [13, 12],
      'Allison Burgerrs': [18, 83],
      'Dargor Springhill': [35, 18],
      'Lioren Aurelith': [52, 80],
    },
  },
};

export const rightCaptionScenes = new Set([
  'boss/1092/2026-12-10T21:33:53.000Z',
  'Saar Oathwell/level/30',
  'Hehehehe Hahahaha/level/30',
  'legacy/Lioren Aurelith/62007/2026-12-28T18:40:00.000Z',
  'Aloy Cosem/level/10',
  'Chipson Bomfrey/level/10',
  'Classic Schmosby/level/10',
  'Classic Schmosby/level/20',
  'Edou Khil/level/10',
  'Graag Gogkhilghak/level/10',
  'Lailah Primali/level/10',
]);

export function legacyCaption(event) {
  if (event.kind !== 'legacy' || event.members?.length !== 1) return;
  const [name] = event.members;
  if (event.title === 'Explorer') return name + ' charts every corner of Azeroth';
  if (event.id === 62005 && event.level === 60 && name === 'Chipson Bomfrey') {
    return 'Chipson Bomfrey reaches level 60';
  }
}

export function milestoneCaption(event, encounter) {
  if (encounter) return encounter.title;
  const name = event.hero?.name;
  switch (event.kind) {
    case 'boss': return 'The party defeats ' + event.title;
    case 'level': return name + ' reaches level ' + event.level;
    case 'profession': return name + ' reaches ' + event.cap + ' in ' + event.skill;
    case 'pvp': return name + ' earns a first honorable kill';
    case 'reputation': return name + ' reaches maximum reputation with ' + event.title.replace(/^Max reputation with /, '');
    default: return event.title;
  }
}
