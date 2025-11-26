export const PRICING = {
  hourlyRate2Men: 115,
  hourlyRate3Men: 155,
  hourlyRate4Men: 200,
  kmRate: 1.5,
  floorFee: 20,
  minHours: 3
};

export const FURNITURE_CATALOG = [
  { id: 'sofa', name: 'Sofa / Couch', iconName: 'Sofa', sizes: { m: 1.5, l: 2.5, xl: 3.5 }, labels: { m: '2-Sit', l: '3-Sit', xl: 'L-Shape' } },
  { id: 'bed', name: 'Bett / Bed', iconName: 'Bed', sizes: { m: 1.2, l: 2.0, xl: 3.0 }, labels: { m: 'Single', l: 'Double', xl: 'King' } },
  { id: 'wardrobe', name: 'Schrank', iconName: 'Refrigerator', sizes: { m: 1.0, l: 2.0, xl: 3.0 }, labels: { m: '1m', l: '2m', xl: '3m+' } },
  { id: 'table', name: 'Tisch / Table', iconName: 'Table', sizes: { m: 0.5, l: 1.0, xl: 1.5 }, labels: { m: 'Klein', l: 'Esstisch', xl: 'Groß' } },
  { id: 'appliances', name: 'Geräte', iconName: 'WashingMachine', sizes: { m: 0.5, l: 0.8, xl: 1.2 }, labels: { m: 'Std', l: 'Groß', xl: 'XXL' } },
  { id: 'electronics', name: 'TV / PC', iconName: 'Tv', sizes: { m: 0.2, l: 0.5, xl: 0.8 }, labels: { m: 'Monitor', l: 'TV 55"', xl: 'TV 75"' } },
  { id: 'boxes', name: 'Kartons', iconName: 'Box', sizes: { m: 0.1 }, labels: { m: 'Std' }, singleSize: true }
];

// Keywords mapping for text parser (german)
export const KEYWORD_MAPPING = {
  'ecksofa': { id: 'sofa', size: 'xl' },
  'kleiderschrank': { id: 'wardrobe', size: 'l' },
  'kühlschrank': { id: 'appliances', size: 'l' },
  'waschmaschine': { id: 'appliances', size: 'm' },
  'spülmaschine': { id: 'appliances', size: 'm' },
  'trockner': { id: 'appliances', size: 'm' },
  'fernseher': { id: 'electronics', size: 'l' },
  'couch': { id: 'sofa', size: 'l' },
  'sofa': { id: 'sofa', size: 'l' },
  'bett': { id: 'bed', size: 'l' },
  'matratze': { id: 'bed', size: 'm' },
  'schrank': { id: 'wardrobe', size: 'm' },
  'kommode': { id: 'wardrobe', size: 'm' },
  'regal': { id: 'wardrobe', size: 'm' },
  'esstisch': { id: 'table', size: 'l' },
  'tisch': { id: 'table', size: 'l' },
  'schreibtisch': { id: 'table', size: 'm' },
  'fernseher': { id: 'electronics', size: 'l' },
  'tv': { id: 'electronics', size: 'l' },
  'karton': { id: 'boxes', size: 'm' },
  'umzugskarton': { id: 'boxes', size: 'm' }
};

export default { PRICING, FURNITURE_CATALOG, KEYWORD_MAPPING };
