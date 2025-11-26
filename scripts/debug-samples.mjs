import { parseLeadTextLogic } from '../src/utils/logic.js';

const SAMPLES = {
  small: `Beschreibung
Leistung:
Regionaler Umzug (national, bis 50 km)
Objekte:
Bett, Schrank, Tisch
Anzahl der Umzugskartons:
10
Wer übernimmt das Packen?:
Selbst packen
Auszug aus Etage:
Erdgeschoss
Parken am Startort:
Parkmöglichkeit vorhanden
Umzug nach:
25494
Einzug in Etage:
Erdgeschoss
Parken am Zielort:
Parkmöglichkeit vorhanden
Ausführungsdatum:
Nach Rücksprache`,

  medium: `Beschreibung
Leistung:
Regionaler Umzug (national, bis 50 km)
Objekte:
Bett, Schränke, Kleiderschrank, Sofa, Tisch, Kühlschrank, Waschmaschine, Fernseher
Anzahl der Umzugskartons:
20
Wer übernimmt das Packen?:
Selbst packen
Auszug aus Etage:
Erdgeschoss
Parken am Startort:
Parkmöglichkeit vorhanden
Umzug nach:
25494
Einzug in Etage:
Erdgeschoss
Parken am Zielort:
Parkmöglichkeit vorhanden
Ausführungsdatum:
Nach Rücksprache
Auftrags-ID:
33705417
Detaillierte Beschreibung:
Hochbett Kind: BHT 200x110x100
Schlafzimmer Bett: 180x75x200`,

  large: `Beschreibung
Leistung:
Internationaler Umzug
Umzugsrichtung:
Von Deutschland ins Ausland
Objekte:
2 Betten, Schränke, Kleiderschrank, Sofa, Tisch, Kühlschrank, Waschmaschine, Trockner, Fernseher, Esstisch, Sideboard, Kommode, Nachttische, Bücherregal
Anzahl der Umzugskartons:
60
Wohnbereiche in m²:
85
Wer übernimmt das Packen?:
Wir packen
Zusätzliche Dienstleistungen:
Montage und Entfernen
Auszug aus Etage:
3. Etage oder höher
Aufzug am Startort:
Nein
Parken am Startort:
Halteverbotszone benötigt
Umzug nach:
39100, Bozen, Italien
Einzug in Etage:
2. Etage
Aufzug am Zielort:
Ja
Parken am Zielort:
Halteverbotszone benötigt
Weitere Angaben:
Geschätzt sind es ca. 35 m3.`,

  custom: `Beschreibung
Leistung:
Regionaler Umzug (national, bis 50 km)
Objekte:
Bett, Schränke, Kleiderschrank, Sofa, Tisch, Kühlschrank, Waschmaschine, Fernseher
Anzahl der Umzugskartons:
20
Wer übernimmt das Packen?:
Selbst packen
Auszug aus Etage:
Erdgeschoss
Parken am Startort:
Parkmöglichkeit vorhanden
Umzug nach:
25494
Einzug in Etage:
Erdgeschoss
Parken am Zielort:
Parkmöglichkeit vorhanden
Ausführungsdatum:
Nach Rücksprache
Auftrags-ID:
33705417
Detaillierte Beschreibung:
Hochbett Kind: BHT 200x110x100
Schlafzimmer Bett: 180x75x200`
};

function getSampleBySize(size = 'medium') {
  const sample = SAMPLES[size] || SAMPLES.medium;
  return sample;
}

function analyzeSample(size = 'medium') {
  const sample = getSampleBySize(size);
  const result = parseLeadTextLogic(sample);
  return {
    size,
    sample,
    result
  };
}

const availableSizes = Object.keys(SAMPLES);
const sizeArg = process.argv[2] || 'medium';

if (!availableSizes.includes(sizeArg)) {
  console.log(`Available sample sizes: ${availableSizes.join(', ')}`);
  console.log(`Usage: node scripts/debug-samples.mjs [${availableSizes.join('|')}]\n`);
}

const analysis = analyzeSample(sizeArg);

console.log(`\n=== Analysis for SIZE: ${analysis.size.toUpperCase()} ===\n`);
console.log('--- Sample Text ---');
console.log(analysis.sample);
console.log('\n--- Parsed Result ---');
console.dir(analysis.result, { depth: 6 });
