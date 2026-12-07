export const openingLines = {
  undead: 'Three adventurers set out from the ruins.',
  skyborne: 'Their journey began high above the clouds.',
  tauren: 'The trail began in the grasslands of Mulgore.',
  'orcs-trolls': 'They gathered by the fire before setting out.',
};

// Label positions are percentages of each finished dungeon painting.
export const encounterCaptions = {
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
    description: 'Aloy brings her fire magic into the chasm.',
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
    description: 'Lailah enters the flooded ruins in her new viper form.',
    captionSide: 'right',
    names: {
      'Classic Schmosby': [13, 17],
      'Hehehehe Hahahaha': [29, 23],
      'Lioren Aurelith': [46, 65],
      'Saar Oathwell': [49, 29],
      'Lailah Shemesh': [79, 58],
    },
  },
};

export const sceneEffects = {
  'ragefire-1': 'lava',
  'ragefire-2-varied': 'lava',
  'blackfathom-akumai': 'ripple',
  'blackfathom-akumai-dec03': 'ripple',
  'dargor-springhill-level30': 'ember',
  'lailah-viper-set': 'viper',
  'pvp-dargor-springhill': 'storm',
  'classic-schmosby-level30': 'holy-light',
  'work-chipson-bomfrey-cooking-300': 'hearth',
};

export const characterBeats = {
  'Aloy Cosem/level/10': 'The fire mage leaves the campfire behind and takes the canyon road.',
  'Chipson Bomfrey/level/10': 'In the quiet of the woods, Chipson takes a moment to inspect his blade.',
  'Chipson Bomfrey/level/20': 'He finds a path through the ruins by leaping across the broken stone.',
  'Chipson Bomfrey/level/30': 'The rooftops become the rogue’s next route.',
  'Chipson Bomfrey/level/40': 'High above the hall, he slips along the beams.',
  'Chipson Bomfrey/Cooking/300': 'Away from the rooftops, Chipson puts a feast on the table.',
  'Dargor Springhill/level/10': 'In Mulgore, a small carved totem marks his first steps as a shaman.',
  'Dargor Springhill/level/20': 'The little totem gives way to one that calls down a storm.',
  'Dargor Springhill/level/30': 'Above the spires of Thousand Needles, a fire totem lights the trail.',
  'Lailah Shemesh/pvp': 'In bear form, she stands her ground.',
  'Lailah Shemesh/level/20': 'She takes on cat form and learns to prowl.',
  'Classic Schmosby/level/10': 'By the campfire, he calls on the Light to heal himself.',
  'Classic Schmosby/level/30': 'Far from that campfire, he calls on the same Light again.',
};

// These solo paintings leave more room for their caption on the right.
export const rightCaptionScenes = new Set([
  'Aloy Cosem/level/10',
  'Chipson Bomfrey/level/10',
  'Classic Schmosby/level/10',
  'Classic Schmosby/level/20',
  'Edou Khil/level/10',
  'Graag Gogkhilghak/level/10',
  'Lailah Primali/level/10',
]);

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
