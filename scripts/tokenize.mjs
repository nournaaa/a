const text = `Objekte:\nSofa\nBett 2\nKühlschrank\nAnzahl der Umzugskartons: 5\nWir ziehen etwa 12 km entfernt.\nAuszug aus Etage: 3\nEinzug in Etage: 1`;
// mimic logic.js extraction for debugging
let textToScan = text;
const lc = text.toLowerCase();
const objIdx = lc.indexOf('objekte:');
console.log('objIdx', objIdx);
if (objIdx !== -1) {
	const lines = text.split(/\r?\n/);
	console.log('lines:', lines);
	const itemsLines = [];
	let collecting = false;
	for (let line of lines) {
		if (!collecting) {
			if (/objekte:/i.test(line)) {
				collecting = true;
				const after = line.replace(/.*objekte:\s*/i, '').trim();
				console.log('after header:', JSON.stringify(after));
				if (after) itemsLines.push(after);
			}
		} else {
			if (line.includes(':')) break; // next section
			if (line.trim()) itemsLines.push(line.trim());
		}
	}
	console.log('itemsLines ->', itemsLines);
	if (itemsLines.length > 0) {
		textToScan = itemsLines.join(' ');
	}
}
const items = textToScan.split(/,|\n|\s/).map(s=>s.trim().toLowerCase()).filter(Boolean);
console.log('textToScan =>', JSON.stringify(textToScan));
console.log('tokens =>', items);
