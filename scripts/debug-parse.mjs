import { parseLeadTextLogic } from '../src/utils/logic.js';

const text = `Objekte:\nSofa\nBett 2\nKühlschrank\nAnzahl der Umzugskartons: 5\nWir ziehen etwa 12 km entfernt.\nAuszug aus Etage: 3\nEinzug in Etage: 1`;

console.log(parseLeadTextLogic(text));
