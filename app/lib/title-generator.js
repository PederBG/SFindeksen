function hashPick(items, seed, salt) {
  let value = (seed ^ Math.imul(salt, 0x9e3779b9)) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x21f0aaad) >>> 0;
  value = (value ^ (value >>> 15)) >>> 0;
  return items[value % items.length];
}

function sentenceCase(value) {
  const clean = value
    .replace(/[«»“”"]/g, "")
    .replace(/\s+([,.:?!])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
  return clean ? `${clean[0].toLocaleUpperCase("nb-NO")}${clean.slice(1)}` : clean;
}

function pickDifferent(items, first, seed, salt) {
  const alternatives = items.filter((item) => item.label !== first.label);
  return hashPick(alternatives.length ? alternatives : items, seed, salt);
}

/**
 * Lager en deterministisk, men språklig kuratert tittel fra programdata.
 * @param {number} seed
 * @param {{
 *   natural_concepts: Array<{label:string, definite:string}>,
 *   natural_topics: string[],
 *   acronyms: string[],
 *   outcomes: string[],
 *   conditions: string[],
 *   incidents: string[]
 * }} generator
 */
export function generatedTitle(seed, generator) {
  const concept = hashPick(generator.natural_concepts, seed, 1);
  const other = pickDifferent(generator.natural_concepts, concept, seed, 2);
  const topic = hashPick(generator.natural_topics, seed, 3);
  const acronym = hashPick(generator.acronyms, seed, 4);
  const outcome = hashPick(generator.outcomes, seed, 5);
  const condition = hashPick(generator.conditions, seed, 6);
  const incident = hashPick(generator.incidents, seed, 7);

  const templates = [
    `${topic}: ${outcome}`,
    `${concept.label} uten tåkeprat: ${outcome}`,
    `Når ${concept.definite} møter ${other.definite}: ${outcome}`,
    `Hvem eier ${concept.definite} når ${condition}?`,
    `${acronym} i praksis: ${outcome}`,
    `Fra ${concept.label} til ${other.label}: ${outcome}`,
    `Er ${acronym} svaret, eller bare enda en forkortelse?`,
    `${concept.label}, ${other.label} og den ubehagelige samtalen med ledergruppen`,
    `Slik bygger du ${concept.label} som faktisk virker`,
    `Det ingen fortalte deg om ${concept.label} før ${condition}`,
    `${topic} for voksne: ${outcome}`,
    `Vi trodde vi hadde kontroll på ${concept.label}. Så ${incident}.`,
    `${acronym}, ${concept.label} og jakten på én ansvarlig voksen`,
    `Kan ${concept.label} redde ${other.definite}, eller trenger vi bare færre møter?`,
    `Den ærlige guiden til ${concept.label}: ${outcome}`,
    `Hva gjør du når ${condition}, men styringsdokumentet fortsatt er grønt?`,
  ];

  return sentenceCase(hashPick(templates, seed, 8));
}
