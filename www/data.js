// Thaalam, swara and shruti data
const JAATHIS = [
  { id: 'tisra', name: 'Tisra', n: 3 },
  { id: 'chatusra', name: 'Chatusra', n: 4 },
  { id: 'khanda', name: 'Khanda', n: 5 },
  { id: 'misra', name: 'Misra', n: 7 },
  { id: 'sankeerna', name: 'Sankeerna', n: 9 },
];

// Sapta (Suladi) thaalams. L = laghu, O = drutam, U = anudrutam
const SULADI = [
  { id: 'dhruva', name: 'Dhruva', angas: 'LOLL' },
  { id: 'matya', name: 'Matya', angas: 'LOL' },
  { id: 'rupaka', name: 'Rupaka', angas: 'OL' },
  { id: 'jhampa', name: 'Jhampa', angas: 'LUO' },
  { id: 'triputa', name: 'Triputa', angas: 'LOO' },
  { id: 'ata', name: 'Ata', angas: 'LLOO' },
  { id: 'eka', name: 'Eka', angas: 'L' },
];

const NADAIS = [
  { id: 'tisra', name: 'Tisra (3)', n: 3 },
  { id: 'chatusra', name: 'Chatusra (4)', n: 4 },
  { id: 'khanda', name: 'Khanda (5)', n: 5 },
  { id: 'misra', name: 'Misra (7)', n: 7 },
  { id: 'sankeerna', name: 'Sankeerna (9)', n: 9 },
];

const FINGERS = ['Little finger', 'Ring finger', 'Middle finger', 'Index finger', 'Thumb'];

// Build angams for a suladi thaalam. Each action: {type:'clap'|'wave'|'finger'|'rest', finger?}
function buildSuladi(angas, jaathiN) {
  const out = [];
  for (const a of angas) {
    if (a === 'L') {
      const acts = [{ type: 'clap' }];
      for (let i = 0; i < jaathiN - 1; i++) acts.push({ type: 'finger', finger: i % 5 });
      out.push({ name: 'Laghu', sym: 'I' + jaathiN, acts });
    } else if (a === 'O') {
      out.push({ name: 'Drutam', sym: 'O', acts: [{ type: 'clap' }, { type: 'wave' }] });
    } else if (a === 'U') {
      out.push({ name: 'Anudrutam', sym: 'U', acts: [{ type: 'clap' }] });
    }
  }
  return out;
}

// Chapu thaalams: groups, clap at start of each group (first group starts with a wave in Misra chapu style)
function buildChapu(groups, firstWave) {
  return groups.map((g, gi) => {
    const acts = [{ type: (gi === 0 && firstWave) ? 'wave' : 'clap' }];
    for (let i = 1; i < g; i++) acts.push({ type: 'rest' });
    return { name: 'Group', sym: String(g), acts };
  });
}

const COMMON = [
  { id: 'adi', name: 'Adi (8)', suladi: 'triputa', jaathi: 4 },
  { id: 'adi2', name: 'Adi, 2 kalai (16)', suladi: 'triputa', jaathi: 4, kalai: 2 },
  { id: 'rupakam', name: 'Rupakam (6)', suladi: 'rupaka', jaathi: 4 },
  { id: 'misrachapu', name: 'Misra Chapu (7 = 3+2+2)', chapu: [3, 2, 2], firstWave: true },
  { id: 'khandachapu', name: 'Khanda Chapu (5 = 2+3)', chapu: [2, 3] },
  { id: 'tisrachapu', name: 'Tisra Chapu (3 = 1+2)', chapu: [1, 2] },
  { id: 'sankeernachapu', name: 'Sankeerna Chapu (9 = 4+5)', chapu: [4, 5] },
  { id: 'khandaata', name: 'Khanda Ata (14)', suladi: 'ata', jaathi: 5 },
  { id: 'misrajhampa', name: 'Misra Jhampa (10)', suladi: 'jhampa', jaathi: 7 },
  { id: 'tisratriputa', name: 'Tisra Triputa (7)', suladi: 'triputa', jaathi: 3 },
  { id: 'chatusraeka', name: 'Chatusra Eka (4)', suladi: 'eka', jaathi: 4 },
  { id: 'chatusradhruva', name: 'Chatusra Dhruva (14)', suladi: 'dhruva', jaathi: 4 },
  { id: 'chatusramatya', name: 'Chatusra Matya (10)', suladi: 'matya', jaathi: 4 },
  { id: 'khandatriputa', name: 'Khanda Triputa (9)', suladi: 'triputa', jaathi: 5 },
];

// Swara names for the 12 swarasthanas, relative to Sa
const SWARA = {
  en: ['Sa', 'Ri₁', 'Ri₂', 'Ga₂', 'Ga₃', 'Ma₁', 'Ma₂', 'Pa', 'Da₁', 'Da₂', 'Ni₂', 'Ni₃'],
  ta: ['ஸ', 'ரி₁', 'ரி₂', 'க₂', 'க₃', 'ம₁', 'ம₂', 'ப', 'த₁', 'த₂', 'நி₂', 'நி₃'],
  te: ['స', 'రి₁', 'రి₂', 'గ₂', 'గ₃', 'మ₁', 'మ₂', 'ప', 'ద₁', 'ద₂', 'ని₂', 'ని₃'],
  kn: ['ಸ', 'ರಿ₁', 'ರಿ₂', 'ಗ₂', 'ಗ₃', 'ಮ₁', 'ಮ₂', 'ಪ', 'ದ₁', 'ದ₂', 'ನಿ₂', 'ನಿ₃'],
  ml: ['സ', 'രി₁', 'രി₂', 'ഗ₂', 'ഗ₃', 'മ₁', 'മ₂', 'പ', 'ധ₁', 'ധ₂', 'നി₂', 'നി₃'],
  hi: ['स', 'रि₁', 'रि₂', 'ग₂', 'ग₃', 'म₁', 'म₂', 'प', 'ध₁', 'ध₂', 'नि₂', 'नि₃'],
};
// Alternate names for the shared positions (shown as a subtitle)
const SWARA_ALT = { 2: 'Ga₁', 3: 'Ri₃', 9: 'Ni₁', 10: 'Da₃' };
const WESTERN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const KATTAI = ['1', '1½', '2', '2½', '3', '4', '4½', '5', '5½', '6', '6½', '7'];
const STHAYI = { '-2': 'Anumandra', '-1': 'Mandra sthayi', '0': 'Madhya sthayi', '1': 'Tara sthayi', '2': 'Athi-tara' };

// Raga scales (semitone positions from Sa) for the tuner
const RAGAS = [
  { id: 'all', name: 'All 12 swarasthanas', s: [0,1,2,3,4,5,6,7,8,9,10,11] },
  { id: 'shankarabharanam', name: 'Shankarabharanam', s: [0,2,4,5,7,9,11] },
  { id: 'kalyani', name: 'Kalyani', s: [0,2,4,6,7,9,11] },
  { id: 'kharaharapriya', name: 'Kharaharapriya', s: [0,2,3,5,7,9,10] },
  { id: 'mayamalavagowla', name: 'Mayamalavagowla', s: [0,1,4,5,7,8,11] },
  { id: 'harikambhoji', name: 'Harikambhoji', s: [0,2,4,5,7,9,10] },
  { id: 'natabhairavi', name: 'Natabhairavi', s: [0,2,3,5,7,8,10] },
  { id: 'hanumatodi', name: 'Hanumatodi', s: [0,1,3,5,7,8,10] },
  { id: 'mohanam', name: 'Mohanam', s: [0,2,4,7,9] },
  { id: 'hamsadhwani', name: 'Hamsadhwani', s: [0,2,4,7,11] },
  { id: 'hindolam', name: 'Hindolam', s: [0,3,5,8,10] },
  { id: 'shuddhasaveri', name: 'Shuddha Saveri', s: [0,2,5,7,9] },
  { id: 'abhogi', name: 'Abhogi', s: [0,2,3,5,9] },
];
