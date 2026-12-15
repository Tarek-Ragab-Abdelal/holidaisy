// Hand-checked calendars for countries the open datasets get wrong or leave out.
// Lunar entries are [hijriMonth, hijriDay, offset, length]; civil ones are [month, day, length].
// Hijri dates come from the Umm al-Qura calendar built into Node, so they are always estimates.
//
// Sources, read 2026-12-15:
//   https://palsawa.com/en/miscellaneous/2026/12/13/2027-public-holiday-guide-dates-across-9-arab-nations
//   Palestine: Council of Ministers decision 5 of 2025, first table (days off for everyone), Official Gazette 234, 28 January 2026:
//   https://maqam.najah.edu/media/uploads/2026/01/legislations/%D8%A7%D9%84%D8%B9%D8%AF%D8%AF234%D8%B1%D8%B3%D9%85%D9%8A%D8%A9-24-28.pdf
//   https://blog.wego.com/{egypt,saudi,kuwait,oman}-public-holidays/ and /public-holidays-calendar-qatar/

const lunar = (name, m, d, length = 1, offset = 0) => ({ name, lunar: [m, d, offset], length });
const civil = (name, m, d, length = 1, extra = {}) => ({ name, civil: [m, d], length, ...extra });

const FITR = (n, off = 0) => lunar('Eid al-Fitr', 10, 1, n, off);
const ADHA = (n, off = 0) => lunar('Eid al-Adha', 12, 10, n, off);
const ARAFAT_ADHA = (n) => lunar('Arafat Day and Eid al-Adha', 12, 9, n);
const HIJRI = lunar('Islamic New Year', 1, 1);
const MAWLID = lunar("Prophet's Birthday", 3, 12);
const ISRA = lunar("Isra and Mi'raj", 7, 27, 1, 1);

export const OVERRIDES = {
  EG: {
    name: 'Egypt', weekend: [5, 6],
    // Since 2020 the cabinet usually moves midweek holidays to Thursday, by decree,
    // a few days ahead. `thu` marks the ones that can move. Eids and Coptic Christmas do not.
    holidays: [
      civil('Coptic Christmas', 1, 7),
      civil('January 25 Revolution Day', 1, 25, 1, { thu: true }),
      FITR(3),
      civil('Sinai Liberation Day', 4, 25, 1, { thu: true }),
      civil('Labour Day', 5, 1, 1, { thu: true }),
      { name: 'Sham El-Nessim', orthodoxEaster: 1, length: 1 },
      ARAFAT_ADHA(4),
      { ...HIJRI, thu: true },
      civil('June 30 Revolution Day', 6, 30, 1, { thu: true }),
      civil('July 23 Revolution Day', 7, 23, 1, { thu: true }),
      { ...MAWLID, thu: true },
      civil('Armed Forces Day', 10, 6, 1, { thu: true }),
    ],
  },
  SA: { name: 'Saudi Arabia', weekend: [5, 6], holidays: [civil('Founding Day', 2, 22), FITR(4), ARAFAT_ADHA(4), civil('National Day', 9, 23)] },
  AE: { name: 'United Arab Emirates', weekend: [6, 0], holidays: [civil("New Year's Day", 1, 1), FITR(3), ARAFAT_ADHA(4), HIJRI, MAWLID, civil('National Day', 12, 2, 2)] },
  KW: { name: 'Kuwait', weekend: [5, 6], holidays: [civil("New Year's Day", 1, 1), ISRA, civil('National and Liberation Days', 2, 25, 2), FITR(3), ARAFAT_ADHA(4), HIJRI, MAWLID] },
  QA: { name: 'Qatar', weekend: [5, 6], holidays: [civil("New Year's Day", 1, 1), { name: 'National Sports Day', nth: [2, 2, 2], length: 1 }, FITR(5), ADHA(4), civil('National Day', 12, 18)] },
  OM: { name: 'Oman', weekend: [5, 6], holidays: [ISRA, civil('Accession Day', 1, 11), FITR(4), ARAFAT_ADHA(5), HIJRI, MAWLID, civil('National Day', 11, 20, 2)] },
  JO: { name: 'Jordan', weekend: [5, 6], holidays: [civil("New Year's Day", 1, 1), FITR(4), civil('Labour Day', 5, 1), ARAFAT_ADHA(5), civil('Independence Day', 5, 25), HIJRI, MAWLID, civil('Christmas Day', 12, 25)] },
  PS: {
    name: 'Palestine', weekend: [5, 6],
    // Both Eids start with the day before.
    holidays: [
      civil("New Year's Day", 1, 1), civil('Orthodox Christmas', 1, 7), lunar("Isra and Mi'raj", 7, 27), civil("International Women's Day", 3, 8),
      FITR(4, -1), { name: 'Easter Sunday', orthodoxEaster: 0, length: 1 }, civil('Labour Day', 5, 1), ARAFAT_ADHA(5),
      HIJRI, MAWLID, civil('Independence Day', 11, 15), civil('Christmas Day', 12, 25),
    ],
  },
  MA: { name: 'Morocco', weekend: [6, 0], holidays: [civil("New Year's Day", 1, 1), civil('Independence Manifesto Day', 1, 11), civil('Amazigh New Year', 1, 14), FITR(2, 1), civil('Labour Day', 5, 1), ADHA(2, 1), HIJRI, civil('Throne Day', 7, 30), MAWLID, civil('Oued Ed-Dahab Day', 8, 14), civil('Revolution Day', 8, 20), civil('Youth Day', 8, 21), civil('Unity Day', 10, 31), civil('Green March Day', 11, 6), civil('Independence Day', 11, 18)] },
  TN: { name: 'Tunisia', weekend: [6, 0], holidays: [civil("New Year's Day", 1, 1), FITR(3), civil('Independence Day', 3, 20), civil("Martyrs' Day", 4, 9), civil('Labour Day', 5, 1), ADHA(2), HIJRI, civil('Republic Day', 7, 25), civil("Women's Day", 8, 13), MAWLID, civil('Evacuation Day', 10, 15), civil('Revolution and Youth Day', 12, 17)] },
};

// In the open dataset, but not listed on the site.
export const LEFT_OUT = new Set(['IL']);

// CLDR weekends that do not match the working week people actually have.
export const WEEKENDS = { BD: [5, 6], MV: [5, 6], BN: [5, 0] };

// Where the nationwide list alone is misleading, start on the biggest region.
export const DEFAULT_REGION = { GB: 'ENG', AU: 'NSW', CA: 'ON' };
