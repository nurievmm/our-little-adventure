// Label positions are percentages of each finished dungeon painting.
export const encounterCaptions = {
  'ragefire-1': {
    title: 'The party brings down Bazzalan',
    names: {
      'Graag Gogkhilghak': [16, 11],
      'Classic Schmosby': [27, 35],
      'Edou Khil': [12, 72],
      'Allison Burgerrs': [47, 42],
      'Lailah Shemesh': [53, 73],
    },
  },
  deadmines: {
    title: 'The party defeats Edwin VanCleef',
    names: {
      'Allison Burgerrs': [16, 62],
      'Classic Schmosby': [37, 17],
      'Chipson Bomfrey': [44, 71],
      'Lioren Aurelith': [71, 22],
    },
  },
  'ragefire-2-varied': {
    title: 'Bazzalan falls again',
    names: {
      'Aloy Cosem': [14, 24],
      'Hehehehe Hahahaha': [53, 45],
      'Lior Shadowlord': [29, 66],
    },
  },
  'lordaeron-1': {
    title: 'The party brings down Rath’mael',
    names: {
      'Classic Schmosby': [20, 17],
      'Hehehehe Hahahaha': [22, 56],
      'Saar Oathwell': [54, 46],
      'Lailah Shemesh': [42, 72],
    },
  },
  'wailing-caverns': {
    title: 'The party defeats Mutanus the Devourer',
    names: {
      'Classic Schmosby': [22, 24],
      'Allison Burgerrs': [20, 63],
      'Dargor Springhill': [73, 72],
      'Lioren Aurelith': [82, 27],
    },
  },
  'lordaeron-2-varied': {
    title: 'Rath’mael falls again',
    names: {
      'Graag Gogkhilghak': [83, 16],
      'Edou Khil': [57, 34],
      'Allison Burgerrs': [78, 71],
    },
  },
  shadowfang: {
    title: 'The party brings down Archmage Arugal',
    names: {
      'Classic Schmosby': [15, 23],
      'Allison Burgerrs': [17, 68],
      'Dargor Springhill': [47, 43],
      'Lioren Aurelith': [70, 72],
    },
  },
  'wailing-caverns-mutanus-nov26': {
    title: 'Mutanus the Devourer falls again',
    names: {
      'Aloy Cosem': [24, 16],
      'Graag Gogkhilghak': [14, 33],
      'Edou Khil': [37, 47],
      'Saar Oathwell': [16, 70],
      'Lailah Shemesh': [48, 71],
    },
  },
  'blackfathom-akumai': {
    title: 'The party defeats Aku’mai',
    names: {
      'Allison Burgerrs': [18, 68],
      'Classic Schmosby': [50, 67],
      'Dargor Springhill': [82, 70],
    },
  },
  'blackfathom-akumai-dec03': {
    title: 'Aku’mai falls a second time',
    names: {
      'Classic Schmosby': [13, 20],
      'Hehehehe Hahahaha': [26, 40],
      'Lioren Aurelith': [28, 72],
      'Saar Oathwell': [52, 48],
      'Lailah Shemesh': [71, 59],
    },
  },
};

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
