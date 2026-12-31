/**
 * Reglas de respaldo de ReclamaYa, llevadas de Java a TypeScript.
 * Origen: IAServiceImplement.java en github.com/andresklve/report-and-be-hear
 */
const RULES = {
  roads: /bache|hueco|forado|pista|vereda|asfalto|pavimento/g,
  light: /poste|luminaria|foco|alumbrado|oscur|apagad|luz/g,
  waste: /basura|desmonte|residuo|recolector|camión|camion|desperdicio|olor/g,
  safety: /robo|asalt|delincu|insegur|pandill|ladr|droga|serenazgo/g,
  water: /agua|desagüe|desague|fuga|tubería|tuberia|alcantarill|aniego|buzón|buzon/g,
};
export type Category = keyof typeof RULES;

const ADDRESS =
  /(?:[Aa][Vv]\.?|[Aa]venida|[Jj][Rr]\.?|[Jj]ir[oó]n|[Cc]alle|[Cc]a\.|[Pp]sje\.?|[Pp]asaje|[Mm]z\.?|[Uu]rb\.?|[Pp]rolongaci[oó]n|[Cc]arretera)(?:\s+(?:\p{Lu}[\p{L}.'-]*|de|del|la|las|los|el|\d{1,5}))+(?:,\s*\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)*)?/u;

export function classify(text: string) {
  const lower = text.toLowerCase();
  const found = (Object.keys(RULES) as Category[])
    .map((category) => {
      const matches = [...lower.matchAll(RULES[category])].map((m) => ({ start: m.index, end: m.index + m[0].length, category }));
      const confidence = matches.length ? Math.min(0.8, 0.4 + 0.15 * (matches.length - 1)) : 0;
      return { category, matches, confidence };
    })
    .sort((a, b) => b.matches.length - a.matches.length);
  return {
    scores: found,
    matches: found.flatMap((f) => f.matches).sort((a, b) => a.start - b.start),
    address: text.match(ADDRESS)?.[0] ?? null,
  };
}
