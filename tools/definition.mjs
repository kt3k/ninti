/**
 * A definition sentence must be a main clause, not only a "which" clause.
 * The relative clause is removed; a verb has to remain.
 * The same remainder must say, in ordinary words, what the result is.
 * A formula plus "returns F(omega)" or "turns evidence into the cause" does not.
 */
function mainClause(text) {
  let rest = text;
  let previous;
  do {
    previous = rest;
    rest = rest.replace(/,\s*which\b[^,]*,/i, ",");
  } while (rest !== previous);
  return rest.replace(/,\s*which\b[^.]*/i, "");
}

export function hasMainVerb(text) {
  const verb = /\b(says|states|is|are|equals|turns|returns|takes|gives|maps|sends|means|defines|shows)\b/i;
  return verb.test(mainClause(text));
}

const PURPOSE = /\b(how much|how likely|how fast|how wide|the probability|the slope|the rate|only scales|only scaled|only stretches|only stretched|approximately normal)\b/i;

export function statesPurpose(text) {
  return PURPOSE.test(mainClause(text));
}
