const VERSES = [
  'JOH.3.16', 'PSA.23.1', 'PHI.4.13', 'JER.29.11', 'ROM.8.28', 'PRO.3.5', 'ISA.41.10', 'MAT.11.28', 'PSA.46.10',
  'JOS.1.9', 'PHI.4.6', '1CO.13.4', 'PSA.119.105', 'ISA.40.31', 'MAT.6.33', 'ROM.12.2', '2TI.1.7', 'HEB.11.1',
  'LAM.3.22', 'PSA.34.8', '1PE.5.7', 'GAL.5.22', 'JOH.14.27', 'PSA.27.1', 'ZEP.3.17', 'EPH.2.8', '1JO.4.19',
  'NUM.6.24', 'PSA.139.14', 'MIC.6.8', 'MAT.5.14',
];

export function verseOfDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return VERSES[day % VERSES.length];
}
