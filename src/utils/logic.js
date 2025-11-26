// Extracted logic functions for unit testing
import { PRICING, KEYWORD_MAPPING } from '../data/constants.js';
import MARKET_STANDARD from '../data/market_standard_2025.json' with { type: 'json' };

export function parseLeadTextLogic(text) {
  if (!text || !text.trim()) return null;

  const newInventory = {};
  const infoFound = [];
  let detectedDist = 0;
  let detectedFloorOrigin = 0;
  let detectedFloorDest = 0;

  const distMatch = text.match(/bis\s*(\d+)\s*km/i) || text.match(/(\d+)\s*(?:km|kilometer)/i);
  if (distMatch) {
    detectedDist = parseInt(distMatch[1]);
    infoFound.push(`distance: ${detectedDist} km`);
  } else {
    detectedDist = 15;
  }

  const floorMap = { 'erdgeschoss': 0, 'eg': 0, 'parterre': 0, 'keller': -1, 'dachgeschoss': 4 };
  const extractFloor = (regex) => {
    const match = text.match(regex);
    if (match) {
      const val = match[1].toLowerCase().trim();
      if (floorMap[val] !== undefined) return floorMap[val];
      const num = parseInt(val);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  detectedFloorOrigin = extractFloor(/Auszug aus Etage:\s*(.*)/i);
  detectedFloorDest = extractFloor(/Einzug in Etage:\s*(.*)/i);

  if (detectedFloorOrigin === 0 && detectedFloorDest === 0) {
    const genericFloors = Array.from(text.matchAll(/(\d+)\.?\s*(?:og|etage|stock)/gi));
    if (genericFloors.length > 0) detectedFloorOrigin = parseInt(genericFloors[0][1]);
    if (genericFloors.length > 1) detectedFloorDest = parseInt(genericFloors[1][1]);
  }

  // delay logging floors until we also check the textual 'Auszug aus Etage' / 'Einzug in Etage' values

  const boxMatch = text.match(/Anzahl der Umzugskartons:\s*(\d+)/i);
  if (boxMatch) {
    const boxCount = parseInt(boxMatch[1]);
    newInventory['boxes-m'] = boxCount;
    infoFound.push(`boxes: ${boxCount}`);
  }

  // additional fields we want to extract for richer parsing
  const resultMeta = {
    serviceType: null,
    direction: null,
    m2: null,
    packing: null,
    extraServices: [],
    startElevator: undefined,
    destElevator: undefined,
    startParking: null,
    destParking: null,
    startHVZ: false,
    destHVZ: false,
    destZip: null,
    executionDate: null,
    totalVolumeM3: null,
    parsedDimensions: {}
  };

  // Capture the block under "Objekte:" robustly: collect following lines until a line with ':' (next section) or EOF
  let textToScan = text;
  const lc = text.toLowerCase();
  const objIdx = lc.indexOf('objekte:');
  if (objIdx !== -1) {
    const lines = text.split(/\r?\n/);
    const itemsLines = [];
    let collecting = false;
    for (let line of lines) {
      if (!collecting) {
        if (/objekte:/i.test(line)) {
          collecting = true;
          const after = line.replace(/.*objekte:\s*/i, '').trim();
          if (after) itemsLines.push(after);
        }
      } else {
        if (line.includes(':')) break; // next section
        if (line.trim()) itemsLines.push(line.trim());
      }
    }
      if (itemsLines.length > 0) {
        textToScan = itemsLines.join('\n');
      }
  }
    // split into per-item tokens (we want to preserve full lines to capture dimensions)
    const itemLines = textToScan.split(/\r?\n|,|;/).map(l => l.trim()).filter(Boolean);

  // Walk tokens so we can detect numeric counts after an item e.g. "bett 2"
  // iterate keywords by longest-first so specific terms (e.g. 'kühlschrank') match before substrings ('schrank')
  const sortedKeywords = Object.keys(KEYWORD_MAPPING).sort((a, b) => b.length - a.length);

  // helper to add inventory entries
  const incInv = (map, count = 1) => {
    const key = `${map.id}-${map.size}`;
    if (!newInventory[key]) newInventory[key] = 0;
    newInventory[key] += count;
  };

  // Walk tokens/lines and find quantities and dimensions
  for (let li = 0; li < itemLines.length; li++) {
    const line = itemLines[li];
    const word = line.toLowerCase();
    // detect explicit dimension patterns e.g. "BHT 200x110x100" or "200x110x100"
    const dimMatch = line.match(/(\d{2,4})\s*[x×]\s*(\d{2,4})\s*[x×]\s*(\d{2,4})/i);
    let explicitCount = null;
    let matched = false;
    for (const keyword of sortedKeywords) {
      const map = KEYWORD_MAPPING[keyword];
      if (word.includes(keyword)) {
        matched = true;
        // look for a leading number or trailing number like "Bett 2" or "2 Betten"
        const leadNum = line.match(/^\s*(\d+)\b/);
        const trailNum = line.match(/\b(\d+)\s*$/);
        if (leadNum) explicitCount = parseInt(leadNum[1], 10);
        else if (trailNum) explicitCount = parseInt(trailNum[1], 10);

        const count = explicitCount || 1;
        incInv(map, count);

        // if dimensions were found, attach to parsedDimensions by item id
        if (dimMatch) {
          resultMeta.parsedDimensions[`${map.id}-${map.size}`] = { w: parseInt(dimMatch[1], 10), h: parseInt(dimMatch[2], 10), d: parseInt(dimMatch[3], 10), raw: dimMatch[0] };
        }
        break; // matched
      }
    }
    // if the line started with a number and wasn't matched yet, check next tokens for an item
    if (!matched) {
      const startsNum = line.match(/^\s*(\d+)\s+(.*)/);
      if (startsNum) {
        const n = parseInt(startsNum[1], 10);
        const tail = startsNum[2].toLowerCase();
        for (const keyword of sortedKeywords) {
          const map = KEYWORD_MAPPING[keyword];
          if (tail.includes(keyword)) {
            incInv(map, n);
            matched = true;
            break;
          }
        }
      }
    }
  }

  // parse many other fields anywhere in text
  // service type
  // allow the value either on same line or the next non-empty line after 'Leistung:'
  const serviceMatch = text.match(/Leistung:\s*(?:\r?\n\s*)?([^\n\r]+)/i);
  if (serviceMatch) resultMeta.serviceType = serviceMatch[1].trim();
  // Umzugsrichtung / International
  const dirMatch = text.match(/Umzugsrichtung:\s*(?:\r?\n\s*)?([^\n\r]+)/i) || text.match(/Von\s+Deutschland\s+ins\s+Ausland/i);
  if (dirMatch) resultMeta.direction = (dirMatch[1] || 'Von Deutschland ins Ausland').toString();
  // Wohnbereiche in m2
  const m2Match = text.match(/Wohnbereiche\s*(?:in\s*m\^?2|in\s*m²)?:?\s*(\d+)/i);
  if (m2Match) resultMeta.m2 = parseInt(m2Match[1], 10);
  // total volume m3
  const m3Match = text.match(/(?:ca\.|geschätzt|approx(?:\.|imately)?)\s*(\d+(?:\.\d+)?)\s*m\s*3/i) || text.match(/(\d+(?:\.\d+)?)\s*m3/i);
  if (m3Match) resultMeta.totalVolumeM3 = parseFloat(m3Match[1]);
  // packing responsibility
  const packingMatch = text.match(/Wer übernimmt das Packen\?:\s*([^\n\r]+)/i);
  if (packingMatch) resultMeta.packing = packingMatch[1].trim();
  // extra services
  const extrasMatch = text.match(/Zusätzliche Dienstleistungen:\s*([^\n\r]+)/i);
  if (extrasMatch) {
    resultMeta.extraServices = extrasMatch[1].split(/,|und|&/i).map(s => s.trim()).filter(Boolean);
  }
  // floors - may be '3. Etage oder höher'
  const startFloorMatch = text.match(/Auszug aus Etage:\s*([^\n\r]+)/i);
  if (startFloorMatch) {
    const v = startFloorMatch[1].toLowerCase().trim();
    const num = parseInt(v);
    resultMeta.startFloor = isNaN(num) ? v : num;
  }
  const destFloorMatch = text.match(/Einzug in Etage:\s*([^\n\r]+)/i);
  if (destFloorMatch) {
    const v = destFloorMatch[1].toLowerCase().trim();
    const num = parseInt(v);
    resultMeta.destFloor = isNaN(num) ? v : num;
  }
  // now we've resolved both numeric detected values and any textual values stored in startFloor/destFloor
  // prefer textual/parsed values when reporting infoFound
  const showFrom = resultMeta.startFloor !== undefined ? resultMeta.startFloor : detectedFloorOrigin;
  const showTo = resultMeta.destFloor !== undefined ? resultMeta.destFloor : detectedFloorDest;
  infoFound.push(`floors: ${showFrom} -> ${showTo}`);
  // elevator flags
  const startElev = text.match(/Aufzug am Startort:\s*(Ja|Nein)/i);
  if (startElev) resultMeta.startElevator = startElev[1].toLowerCase() === 'ja';
  const destElev = text.match(/Aufzug am Zielort:\s*(Ja|Nein)/i);
  if (destElev) resultMeta.destElevator = destElev[1].toLowerCase() === 'ja';
  // parking/HVZ
  const parkStart = text.match(/Parken am Startort:\s*([^\n\r]+)/i);
  if (parkStart) resultMeta.startParking = parkStart[1].trim();
  const parkDest = text.match(/Parken am Zielort:\s*([^\n\r]+)/i);
  if (parkDest) resultMeta.destParking = parkDest[1].trim();
  if (/Halteverbotszone/i.test(text)) {
    if (/Parken am Startort:[\s\S]*?Halteverbotszone/i.test(text)) resultMeta.startHVZ = true;
    if (/Parken am Zielort:[\s\S]*?Halteverbotszone/i.test(text)) resultMeta.destHVZ = true;
  }
  // destination zip or city
  const destMatch = text.match(/Umzug nach:\s*([^\n\r]+)/i);
  if (destMatch) resultMeta.destZip = destMatch[1].trim();
  // execution date
  const execMatch = text.match(/Ausführungsdatum:\s*([^\n\r]+)/i);
  if (execMatch) resultMeta.executionDate = execMatch[1].trim();

  if (resultMeta.totalVolumeM3) infoFound.push(`approxVolumeM3: ${resultMeta.totalVolumeM3}`);
  if (resultMeta.packing) infoFound.push(`packing: ${resultMeta.packing}`);

  // scan entire text for dimension lines (outside 'Objekte' block) and attach
  const textLines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  for (const line of textLines) {
    const dim = line.match(/(\d{2,4})\s*[x×]\s*(\d{2,4})\s*[x×]\s*(\d{2,4})/i);
    if (dim) {
      const lwr = line.toLowerCase();
      for (const keyword of sortedKeywords) {
        const map = KEYWORD_MAPPING[keyword];
        if (lwr.includes(keyword)) {
          const key = `${map.id}-${map.size}`;
          resultMeta.parsedDimensions[key] = { w: parseInt(dim[1], 10), h: parseInt(dim[2], 10), d: parseInt(dim[3], 10), raw: dim[0], sourceLine: line };
          break;
        }
      }
    }
  }

  return {
    inventory: newInventory,
    formData: { distanceKm: detectedDist, floorOrigin: detectedFloorOrigin, floorDest: detectedFloorDest, ...resultMeta },
    infoLog: infoFound
  };
}

export function calculateQuoteLogic(formData, totalVolume = 0, m2Override = 0, options = {}) {
  // options: { pricingOverrides: { teamRates, kmRate, floorFee, minHours }, pricingConfig: { kmRate, groundFloorCost, perFloorIncrease } }
  let { distanceKm, floorOrigin, floorDest } = formData || {};
  if (!distanceKm) distanceKm = 10;

  const metric = totalVolume > 0 ? totalVolume : (m2Override / 2.5 || 0);

  // allow overriding PRICING values via options.pricingOverrides (e.g. market standard)
  let pricing = Object.assign({}, PRICING, options.pricingOverrides || {});
  
  // apply admin pricing config if provided
  if (options.pricingConfig) {
    pricing.kmRate = options.pricingConfig.kmRate || pricing.kmRate;
    pricing.floorFee = options.pricingConfig.groundFloorCost || pricing.floorFee;
    pricing.perFloorIncrease = options.pricingConfig.perFloorIncrease || pricing.perFloorIncrease;
  }
  let hours = 0, team = 2, rate = pricing.hourlyRate2Men || PRICING.hourlyRate2Men;
  // allow explicit team override (S/M/L or numeric team size): options.teamOverride
  if (options && options.teamOverride) {
    const t = options.teamOverride;
    if (typeof t === 'string') {
      // convert S/M/L to team size and rate
      if (t.toUpperCase() === 'S') { team = 2; rate = pricing.teamRates ? pricing.teamRates.S : PRICING.hourlyRate2Men; }
      else if (t.toUpperCase() === 'M') { team = 3; rate = pricing.teamRates ? pricing.teamRates.M : PRICING.hourlyRate3Men; }
      else if (t.toUpperCase() === 'L') { team = 4; rate = pricing.teamRates ? pricing.teamRates.L : PRICING.hourlyRate4Men; }
    } else if (typeof t === 'number') {
      team = t; // user-specified team size
      // set a reasonable rate if team size maps to known rates
      if (team === 2) rate = pricing.teamRates ? pricing.teamRates.S : PRICING.hourlyRate2Men;
      if (team === 3) rate = pricing.teamRates ? pricing.teamRates.M : PRICING.hourlyRate3Men;
      if (team === 4) rate = pricing.teamRates ? pricing.teamRates.L : PRICING.hourlyRate4Men;
    }
  }
  if (metric <= 15) { hours = 4; if (!options.teamOverride) { team = 2; rate = pricing.hourlyRate2Men || PRICING.hourlyRate2Men; } }
  else if (metric <= 25) { hours = 6; if (!options.teamOverride) { team = 3; rate = pricing.hourlyRate3Men || PRICING.hourlyRate3Men; } }
  else if (metric <= 40) { hours = 8; if (!options.teamOverride) { team = 3; rate = pricing.hourlyRate3Men || PRICING.hourlyRate3Men; } }
  else { hours = 10; if (!options.teamOverride) { team = 4; rate = pricing.hourlyRate4Men || PRICING.hourlyRate4Men; } }

  const roundTrip = distanceKm * 2;
  const driveHours = roundTrip / 80;
  let totalHours = hours + driveHours;
  // Apply narrow stairs penalty if requested
  const smart = options.smartOptions || {};
  const defaults = (MARKET_STANDARD && MARKET_STANDARD.defaults) ? MARKET_STANDARD.defaults : {};
  const narrowPenalty = smart.stairsStatus === 'narrow' ? (defaults.narrowStairsPenaltyPercent || 20) : 0;

  if (narrowPenalty > 0) {
    totalHours = totalHours * (1 + (narrowPenalty / 100));
  }

  // if smart option specifies explicit number of workers, override team
  if (smart.numWorkers && typeof smart.numWorkers === 'number') {
    team = smart.numWorkers;
    // if explicit hourlyRate provided use it
    if (smart.hourlyRate) rate = smart.hourlyRate;
  }
  if (totalHours < pricing.minHours) totalHours = pricing.minHours;

  const laborCost = totalHours * rate;
  // add drive/dist cost
  const distCost = distanceKm > 50 ? roundTrip * (pricing.kmRate || PRICING.kmRate) : 50;
  // walking surcharge based on smart option
  let walkingSurcharge = 0;
  if (smart.walkingDistance && defaults.walkingSurcharges) {
    if (smart.walkingDistance === '50') walkingSurcharge = defaults.walkingSurcharges['>50'] || 50;
    else if (smart.walkingDistance === '100') walkingSurcharge = defaults.walkingSurcharges['>100'] || 100;
    else if (smart.walkingDistance === 'very') walkingSurcharge = defaults.walkingSurcharges['veryFar'] || 200;
  }
  let floorCost = 0;
  if (options.pricingConfig && options.pricingConfig.groundFloorCost) {
    const groundCost = options.pricingConfig.groundFloorCost;
    const perFloorIncrease = options.pricingConfig.perFloorIncrease || 0;
    const originFloor = Math.abs(floorOrigin || 0);
    const destFloor = Math.abs(floorDest || 0);
    const originCost = groundCost + Math.max(0, originFloor - 1) * perFloorIncrease;
    const destCost = groundCost + Math.max(0, destFloor - 1) * perFloorIncrease;
    floorCost = (originCost + destCost) * team;
  } else {
    floorCost = (Math.abs(floorOrigin || 0) + Math.abs(floorDest || 0)) * (pricing.floorFee || PRICING.floorFee) * team;
  }

  // packing cost
  let packingCost = 0;
  const boxes = (smart.numBoxes !== undefined) ? smart.numBoxes : 0;
  if (smart.packingProvider === 'vendor' && boxes > 0) {
    packingCost = boxes * (defaults.packingPerBox || 6);
  }

  // demontage/assembly flat fees (basic handling) — can be replaced by itemized later
  let demontageCost = 0, assemblyCost = 0;
  if (smart.demontage) demontageCost = 100;
  if (smart.assembly) assemblyCost = 120;

  let totalNet = laborCost + distCost + floorCost + walkingSurcharge + packingCost + demontageCost + assemblyCost;

  // apply price tier multiplier
  const tier = smart.priceTier || 'mittel';
  const tierMult = (defaults.priceTiers && defaults.priceTiers[tier]) ? defaults.priceTiers[tier] : 1.0;
  totalNet = totalNet * tierMult;

  // apply markup
  const markup = (smart.markupPercent !== undefined) ? Number(smart.markupPercent) : 0;
  if (markup > 0) totalNet = totalNet * (1 + markup / 100);

  return {
    min: Math.round(totalNet),
    max: Math.round(totalNet * 1.15),
    details: { team, hours: totalHours.toFixed(1), volume: Number(totalVolume).toFixed(1), labor: Math.round(laborCost), dist: Math.round(distCost), floor: Math.round(floorCost) }
  };
}

export default { parseLeadTextLogic, calculateQuoteLogic };
