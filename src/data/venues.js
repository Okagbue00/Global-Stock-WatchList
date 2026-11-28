/**
 * Trading venues.
 *
 * A venue belongs to a country (`cc`), and takes its time zone from that
 * country's entry in countries.js. Several venues can share one country —
 * the United States has Nasdaq and NYSE, China has Shanghai and Shenzhen,
 * India has BSE and NSE — which is why this is a list and not a map.
 *
 *   rank  position in the top 20 by domestic market cap; absent otherwise
 *   cap   approximate domestic market capitalisation, USD
 *   pre   pre-market / order-entry session opens (venue local time)
 *   open  continuous trading opens
 *   close continuous trading closes
 *   brk   [start, end] of the scheduled midday recess, if the venue has one
 *   days  weekdays the venue trades; defaults to Mon-Fri. Most Gulf markets
 *         and Cairo trade Sun-Thu.
 *
 * CAVEATS, please read before shipping:
 *   - Ranks and caps come from World Federation of Exchanges domestic market
 *     capitalisation during 2026 and move month to month. Ranks 8-10 and
 *     19-20 are close enough that a different month reorders them.
 *   - Hours are seeded from public schedules and have NOT been verified
 *     venue by venue. Check each against the exchange's own published
 *     calendar before relying on them.
 *   - Holidays are not modelled at all. See lib/marketTime.js.
 */
const SUN_THU = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'];

export const VENUES = [
  // Top 20 by domestic market capitalisation
  { rank: 1, cap: '45.1T', cc: 'US', name: 'Nasdaq', city: 'New York', pre: '04:00', open: '09:30', close: '16:00' },
  { rank: 2, cap: '33.6T', cc: 'US', name: 'NYSE', city: 'New York', pre: '04:00', open: '09:30', close: '16:00' },
  { rank: 3, cap: '10.2T', cc: 'CN', name: 'Shanghai SSE', city: 'Shanghai', pre: '09:15', open: '09:30', close: '15:00', brk: ['11:30', '13:00'] },
  { rank: 4, cap: '7.9T', cc: 'JP', name: 'Japan Exchange', city: 'Tokyo', pre: '08:00', open: '09:00', close: '15:30', brk: ['11:30', '12:30'] },
  { rank: 5, cap: '7.5T', cc: 'NL', name: 'Euronext', city: 'Amsterdam', pre: '07:15', open: '09:00', close: '17:30' },
  { rank: 6, cap: '7.1T', cc: 'CN', name: 'Shenzhen SZSE', city: 'Shenzhen', pre: '09:15', open: '09:30', close: '15:00', brk: ['11:30', '13:00'] },
  { rank: 7, cap: '5.9T', cc: 'HK', name: 'HKEX', city: 'Hong Kong', pre: '09:00', open: '09:30', close: '16:00', brk: ['12:00', '13:00'] },
  { rank: 8, cap: '5.0T', cc: 'IN', name: 'BSE', city: 'Mumbai', pre: '09:00', open: '09:15', close: '15:30' },
  { rank: 9, cap: '5.0T', cc: 'IN', name: 'NSE India', city: 'Mumbai', pre: '09:00', open: '09:15', close: '15:30' },
  { rank: 10, cap: '5.0T', cc: 'TW', name: 'Taiwan TWSE', city: 'Taipei', pre: '08:30', open: '09:00', close: '13:30' },
  { rank: 11, cap: '4.7T', cc: 'CA', name: 'TMX Group', city: 'Toronto', pre: '07:00', open: '09:30', close: '16:00' },
  { rank: 12, cap: '3.4T', cc: 'KR', name: 'Korea Exchange', city: 'Seoul', pre: '08:30', open: '09:00', close: '15:30' },
  { rank: 13, cap: '3.4T', cc: 'GB', name: 'London LSE', city: 'London', pre: '07:00', open: '08:00', close: '16:30' },
  { rank: 14, cap: '2.6T', cc: 'SA', name: 'Saudi Tadawul', city: 'Riyadh', pre: '09:30', open: '10:00', close: '15:00', days: SUN_THU },
  { rank: 15, cap: '2.6T', cc: 'DE', name: 'Deutsche Börse', city: 'Frankfurt', pre: '08:00', open: '09:00', close: '17:30' },
  { rank: 16, cap: '2.4T', cc: 'CH', name: 'SIX Swiss', city: 'Zurich', pre: '08:00', open: '09:00', close: '17:20' },
  { rank: 17, cap: '2.3T', cc: 'AU', name: 'ASX', city: 'Sydney', pre: '07:00', open: '10:00', close: '16:00' },
  { rank: 18, cap: '1.5T', cc: 'SE', name: 'Nasdaq Nordic', city: 'Stockholm', pre: '08:00', open: '09:00', close: '17:30' },
  { rank: 19, cap: '1.2T', cc: 'ES', name: 'BME Madrid', city: 'Madrid', pre: '08:30', open: '09:00', close: '17:30' },
  { rank: 20, cap: '1.1T', cc: 'BR', name: 'B3', city: 'São Paulo', pre: '09:00', open: '10:00', close: '17:55' },

  // Americas
  { cc: 'MX', name: 'BMV', city: 'Mexico City', pre: '07:30', open: '08:30', close: '15:00' },
  { cc: 'AR', name: 'BYMA', city: 'Buenos Aires', pre: '10:00', open: '11:00', close: '17:00' },
  { cc: 'CL', name: 'Bolsa de Santiago', city: 'Santiago', pre: '09:00', open: '09:30', close: '16:00' },
  { cc: 'CO', name: 'BVC', city: 'Bogotá', pre: '09:00', open: '09:30', close: '15:55' },
  { cc: 'PE', name: 'BVL', city: 'Lima', pre: '08:30', open: '09:00', close: '13:30' },

  // Europe
  { cc: 'FR', name: 'Euronext Paris', city: 'Paris', pre: '07:15', open: '09:00', close: '17:30' },
  { cc: 'BE', name: 'Euronext Brussels', city: 'Brussels', pre: '07:15', open: '09:00', close: '17:30' },
  { cc: 'PT', name: 'Euronext Lisbon', city: 'Lisbon', pre: '07:00', open: '08:00', close: '16:30' },
  { cc: 'IE', name: 'Euronext Dublin', city: 'Dublin', pre: '07:00', open: '08:00', close: '16:28' },
  { cc: 'IT', name: 'Euronext Milan', city: 'Milan', pre: '08:00', open: '09:00', close: '17:30' },
  { cc: 'NO', name: 'Euronext Oslo', city: 'Oslo', pre: '08:15', open: '09:00', close: '16:20' },
  { cc: 'AT', name: 'Wiener Börse', city: 'Vienna', pre: '08:00', open: '09:00', close: '17:30' },
  { cc: 'DK', name: 'Nasdaq Copenhagen', city: 'Copenhagen', pre: '08:00', open: '09:00', close: '16:55' },
  { cc: 'FI', name: 'Nasdaq Helsinki', city: 'Helsinki', pre: '09:00', open: '10:00', close: '18:30' },
  { cc: 'PL', name: 'GPW', city: 'Warsaw', pre: '08:30', open: '09:00', close: '17:00' },
  { cc: 'CZ', name: 'Prague PSE', city: 'Prague', pre: '08:30', open: '09:00', close: '16:20' },
  { cc: 'HU', name: 'Budapest BET', city: 'Budapest', pre: '08:30', open: '09:00', close: '17:00' },
  { cc: 'GR', name: 'ATHEX', city: 'Athens', pre: '10:00', open: '10:15', close: '17:20' },
  { cc: 'TR', name: 'Borsa Istanbul', city: 'Istanbul', pre: '09:40', open: '10:00', close: '18:00' },
  { cc: 'RU', name: 'MOEX', city: 'Moscow', pre: '09:50', open: '10:00', close: '18:40' },

  // Asia-Pacific
  { cc: 'SG', name: 'SGX', city: 'Singapore', pre: '08:30', open: '09:00', close: '17:00', brk: ['12:00', '13:00'] },
  { cc: 'MY', name: 'Bursa Malaysia', city: 'Kuala Lumpur', pre: '08:30', open: '09:00', close: '17:00', brk: ['12:30', '14:30'] },
  { cc: 'TH', name: 'SET', city: 'Bangkok', pre: '09:30', open: '10:00', close: '16:30', brk: ['12:30', '14:30'] },
  { cc: 'ID', name: 'IDX', city: 'Jakarta', pre: '08:45', open: '09:00', close: '15:50', brk: ['12:00', '13:30'] },
  { cc: 'PH', name: 'Philippine PSE', city: 'Manila', pre: '09:00', open: '09:30', close: '15:30', brk: ['12:00', '13:30'] },
  { cc: 'VN', name: 'HOSE', city: 'Ho Chi Minh City', pre: '08:45', open: '09:00', close: '15:00', brk: ['11:30', '13:00'] },
  { cc: 'PK', name: 'PSX', city: 'Karachi', pre: '09:15', open: '09:32', close: '15:30' },
  { cc: 'BD', name: 'Dhaka DSE', city: 'Dhaka', pre: '09:45', open: '10:00', close: '14:20' },
  { cc: 'LK', name: 'Colombo CSE', city: 'Colombo', pre: '09:15', open: '09:30', close: '14:30' },
  { cc: 'NZ', name: 'NZX', city: 'Auckland', pre: '09:00', open: '10:00', close: '16:45' },

  // Middle East
  { cc: 'IL', name: 'TASE', city: 'Tel Aviv', pre: '09:45', open: '09:59', close: '17:14' },
  { cc: 'AE', name: 'DFM', city: 'Dubai', pre: '09:30', open: '10:00', close: '15:00' },
  { cc: 'QA', name: 'QSE', city: 'Doha', pre: '09:00', open: '09:30', close: '13:15', days: SUN_THU },
  { cc: 'KW', name: 'Boursa Kuwait', city: 'Kuwait City', pre: '08:30', open: '09:00', close: '12:30', days: SUN_THU },
  { cc: 'BH', name: 'Bahrain Bourse', city: 'Manama', pre: '09:00', open: '09:30', close: '13:00', days: SUN_THU },
  { cc: 'OM', name: 'MSX', city: 'Muscat', pre: '09:30', open: '10:00', close: '13:00', days: SUN_THU },

  // Africa
  { cc: 'ZA', name: 'JSE', city: 'Johannesburg', pre: '08:30', open: '09:00', close: '17:00' },
  { cc: 'NG', name: 'NGX', city: 'Lagos', pre: '09:30', open: '10:00', close: '14:30' },
  { cc: 'EG', name: 'EGX', city: 'Cairo', pre: '09:45', open: '10:00', close: '14:30', days: SUN_THU },
  { cc: 'KE', name: 'Nairobi NSE', city: 'Nairobi', pre: '09:00', open: '09:30', close: '15:00' },
  { cc: 'MA', name: 'Casablanca CSE', city: 'Casablanca', pre: '09:00', open: '09:30', close: '15:30' },
  { cc: 'GH', name: 'GSE', city: 'Accra', pre: '09:30', open: '10:00', close: '15:00' },
  { cc: 'TN', name: 'BVMT', city: 'Tunis', pre: '08:30', open: '09:00', close: '14:10' },
  { cc: 'MU', name: 'SEM', city: 'Port Louis', pre: '08:30', open: '09:00', close: '13:30' },
];

/** The default board: top 20, in rank order. */
export const TOP_20 = VENUES
  .filter((v) => v.rank)
  .sort((a, b) => a.rank - b.rank);

/** country code -> name of its first listed venue, for the picker's right column. */
export const VENUE_LABEL_BY_COUNTRY = VENUES.reduce((acc, v) => {
  if (!acc[v.cc]) acc[v.cc] = v.name;
  return acc;
}, {});
