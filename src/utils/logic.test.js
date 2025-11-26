import { describe, it, expect } from 'vitest';
import { parseLeadTextLogic, calculateQuoteLogic } from './logic';

describe('parseLeadTextLogic', () => {
  it('parses distance, floors, boxes and items correctly', () => {
    const text = `Objekte:\nSofa\nBett 2\nKühlschrank\nAnzahl der Umzugskartons: 5\nWir ziehen etwa 12 km entfernt.\nAuszug aus Etage: 3\nEinzug in Etage: 1`;
    const result = parseLeadTextLogic(text);
    expect(result).toBeTruthy();
    expect(result.formData.distanceKm).toBe(12);
    expect(result.formData.floorOrigin).toBe(3);
    expect(result.formData.floorDest).toBe(1);
    expect(result.inventory['sofa-l']).toBeDefined();
    expect(result.inventory['bed-l']).toBe(2);
    expect(result.inventory['appliances-l']).toBeDefined();
    expect(result.inventory['boxes-m']).toBe(5);
  });

  it('parses long MyHammer-style lead #1 (regional) correctly', () => {
    const text = `Beschreibung\nLeistung:\nRegionaler Umzug (national, bis 50 km)\nObjekte:\nBett, Schränke, Kleiderschrank, Sofa, Tisch, Kühlschrank, Waschmaschine, Fernseher\nAnzahl der Umzugskartons:\n20\nWer übernimmt das Packen?:\nSelbst packen\nAuszug aus Etage:\nErdgeschoss\nParken am Startort:\nParkmöglichkeit vorhanden\nUmzug nach:\n25494\nEinzug in Etage:\nErdgeschoss\nParken am Zielort:\nParkmöglichkeit vorhanden\nAusführungsdatum:\nNach Rücksprache\nAuftrags-ID:\n33705417\nDetaillierte Beschreibung:\nHochbett Kind: BHT 200x110x100\nSchlafzimmer Bett: 180x75x200`;

    const r = parseLeadTextLogic(text);
    expect(r).toBeTruthy();
    expect(r.formData.serviceType).toMatch(/Regionaler Umzug/i);
    expect(r.inventory['boxes-m']).toBe(20);
    expect(r.inventory['bed-l']).toBeGreaterThanOrEqual(1);
    expect(r.formData.packing).toMatch(/Selbst/i);
    expect(r.formData.startFloor).toBe('erdgeschoss');
    expect(r.formData.destZip).toBe('25494');
    // ensure dimensions parsed for the hochbett or bed
    expect(Object.keys(r.formData.parsedDimensions).length).toBeGreaterThanOrEqual(1);
  });

  it('parses long MyHammer-style lead #2 (international) correctly', () => {
    const text = `Beschreibung\nLeistung:\nInternationaler Umzug\nUmzugsrichtung:\nVon Deutschland ins Ausland\nObjekte:\nBett, Schränke, Kleiderschrank, Tisch\nAnzahl der Umzugskartons:\n60\nWohnbereiche in m²:\n75\nWer übernimmt das Packen?:\nSelbst packen\nZusätzliche Dienstleistungen:\nMontage und Entfernen\nAuszug aus Etage:\n3. Etage oder höher\nAufzug am Startort:\nNein\nParken am Startort:\nHalteverbotszone benötigt\nUmzug nach:\n39100, Bozen, Italien\nEinzug in Etage:\n2. Etage\nAufzug am Zielort:\nJa\nParken am Zielort:\nHalteverbotszone benötigt\nWeitere Angaben:\nGeschätzt sind es ca. 25 m3.`;

    const r = parseLeadTextLogic(text);
    expect(r).toBeTruthy();
    expect(r.formData.serviceType).toMatch(/Internationaler Umzug/i);
    expect(r.formData.direction).toMatch(/Deutschland/i);
    expect(r.inventory['boxes-m']).toBe(60);
    expect(r.formData.m2).toBe(75);
    expect(r.formData.packing).toMatch(/Selbst/i);
    expect(r.formData.extraServices).toEqual(expect.arrayContaining([expect.stringMatching(/Montage/i), expect.stringMatching(/Entfernen|Remove|removal/i)]));
    expect(r.formData.startFloor).toBe(3);
    expect(r.formData.startElevator).toBe(false);
    expect(r.formData.destElevator).toBe(true);
    expect(r.formData.startHVZ).toBe(true);
    expect(r.formData.destHVZ).toBe(true);
    expect(r.formData.destZip).toMatch(/39100/);
    expect(r.formData.totalVolumeM3).toBeCloseTo(25);
  });
});

describe('calculateQuoteLogic', () => {
  it('returns quote details appropriate for inputs', () => {
    const formData = { distanceKm: 12, floorOrigin: 3, floorDest: 1 };
    const totalVolume = 20; // m3

    const quote = calculateQuoteLogic(formData, totalVolume, 0);
    expect(quote).toBeTruthy();
    // expect team to be 3 for this volume
    expect(quote.details.team).toBe(3);
    // hours should be a string with one decimal digit
    expect(typeof quote.details.hours).toBe('string');
    expect(parseFloat(quote.details.hours)).toBeGreaterThanOrEqual(6);
    // min and max should be numbers and max > min
    expect(typeof quote.min).toBe('number');
    expect(typeof quote.max).toBe('number');
    expect(quote.max).toBeGreaterThanOrEqual(quote.min);
  });

  it('respects team override (force Team L)', () => {
    const formData = { distanceKm: 10, floorOrigin: 0, floorDest: 0 };
    const totalVolume = 10;
    const quoteAuto = calculateQuoteLogic(formData, totalVolume, 0);
    // default for small volume should pick team 2
    expect(quoteAuto.details.team).toBe(2);

    const quoteForced = calculateQuoteLogic(formData, totalVolume, 0, { teamOverride: 'L' });
    expect(quoteForced.details.team).toBe(4);
    expect(quoteForced.min).toBeGreaterThanOrEqual(quoteAuto.min);
  });

  it('applies pricing overrides when provided', () => {
    const formData = { distanceKm: 120, floorOrigin: 1, floorDest: 2 };
    const totalVolume = 25;
    // apply very high overrides to verify the number increases
    const overrides = { pricingOverrides: { hourlyRate2Men: 200, hourlyRate3Men: 400, hourlyRate4Men: 700, kmRate: 2, floorFee: 50, minHours: 3 } };

    const base = calculateQuoteLogic(formData, totalVolume, 0);
    const changed = calculateQuoteLogic(formData, totalVolume, 0, overrides);
    expect(changed.min).toBeGreaterThanOrEqual(base.min);
  });

  it('applies walking surcharge and narrow stairs penalty', () => {
    const formData = { distanceKm: 10, floorOrigin: 0, floorDest: 0 };
    const totalVolume = 20;
    const base = calculateQuoteLogic(formData, totalVolume, 0);

    const changed = calculateQuoteLogic(formData, totalVolume, 0, { smartOptions: { walkingDistance: '50' } });
    expect(changed.min).toBeGreaterThanOrEqual(base.min + 50); // at least walking surcharge added

    const narrow = calculateQuoteLogic(formData, totalVolume, 0, { smartOptions: { stairsStatus: 'narrow' } });
    expect(narrow.min).toBeGreaterThanOrEqual(base.min);
  });

  it('applies packing vendor cost and markup and numWorkers override', () => {
    const formData = { distanceKm: 20, floorOrigin: 0, floorDest: 0 };
    const totalVolume = 10;
    const base = calculateQuoteLogic(formData, totalVolume, 0);

    const changed = calculateQuoteLogic(formData, totalVolume, 0, { smartOptions: { packingProvider: 'vendor', numBoxes: 20 } });
    expect(changed.min).toBeGreaterThan(base.min);

    const marked = calculateQuoteLogic(formData, totalVolume, 0, { smartOptions: { markupPercent: 30 } });
    expect(marked.min).toBeGreaterThanOrEqual(base.min * 1.29); // approx 30% increase (rounded)

    const overrideWorkers = calculateQuoteLogic(formData, totalVolume, 0, { smartOptions: { numWorkers: 4, hourlyRate: 80 } });
    expect(overrideWorkers.details.team).toBe(4);
  });

  it('accepts manual-text parsed inventory and uses it for quoting', () => {
    const manual = `Objekte:\nBett 1\nSofa 2\nAnzahl der Umzugskartons:\n10\nWeitere Angaben:\ngeschätzt ca. 8 m3`;
    const parsed = parseLeadTextLogic(manual);
    expect(parsed).toBeTruthy();
    const q = calculateQuoteLogic(parsed.formData, parsed.formData.totalVolumeM3 || 8, 0);
    expect(q).toBeTruthy();
    expect(q.details.volume).toBeDefined();
  });

  it('parses quick-insert lines with dimensions and maps sizes correctly', () => {
    const sample1 = 'sofa 2 (BHT 200x90x100)';
    const p1 = parseLeadTextLogic(sample1);
    expect(p1.inventory['sofa-l']).toBe(2);
    expect(Object.keys(p1.formData.parsedDimensions).length).toBeGreaterThanOrEqual(1);

    const sample2 = 'ecksofa 1'; // keyword maps to sofa-xl in KEYWORD_MAPPING
    const p2 = parseLeadTextLogic(sample2);
    expect(p2.inventory['sofa-xl']).toBe(1);
  });
});
