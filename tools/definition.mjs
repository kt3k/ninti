/**
 * A definition sentence must be a main clause, not only a "which" clause.
 * The relative clause is removed; a verb has to remain.
 */
export function hasMainVerb(text) {
  const verb = /\b(says|states|is|are|equals|turns|returns|takes|gives|maps|sends|means|defines|shows)\b/i;
  let rest = text;
  let previous;
  do {
    previous = rest;
    rest = rest.replace(/,\s*which\b[^,]*,/i, ",");
  } while (rest !== previous);
  rest = rest.replace(/,\s*which\b[^.]*/i, "");
  return verb.test(rest);
}
