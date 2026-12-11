/** Presentation-only normalization; authored source metadata remains intact. */
export function learnerReference(value: string) {
  const parts = value.split(";").map(part => part.trim()).filter(part => part && !/class deck/i.test(part));
  const normalized = parts.map(part => part.replace(/chapter (one|two|three|four|five|six)/gi, (_, word: string) => "Chapter " + ({one:1,two:2,three:3,four:4,five:5,six:6} as Record<string, number>)[word.toLowerCase()]).replace(/workbook Chapter \d+, pages/i, "Workbook pages").replace(/^book\s*/i, "Book, ").replace(/^workbook\s*/i, "Workbook, ").replace(/\bp\.?\s*(\d+)\s*-\s*p?\.?\s*(\d+)/gi, "pages $1–$2").replace(/\bp\.?\s*(\d+)/gi, "page $1").replace(/(\d)-(\d)/g, "$1–$2"));
  return normalized.sort((a,b) => Number(!a.startsWith("Book,")) - Number(!b.startsWith("Book,"))).join(" · ");
}
