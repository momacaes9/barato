// Supplier color names (English) -> Portuguese. Unknown names keep the English text.
const PT: [RegExp, string][] = [
  [/ivory|off.?white/i, "Off-white"], [/white gray|light gray/i, "Cinza claro"], [/heather gray/i, "Cinza mescla"],
  [/dark gray|charcoal/i, "Grafite"], [/\b(gray|grey)\b/i, "Cinza"], [/white/i, "Branco"], [/black/i, "Preto"],
  [/navy/i, "Azul-marinho"], [/sky blue|light blue/i, "Azul-claro"], [/blue/i, "Azul"],
  [/army green|olive|avocado/i, "Verde-oliva"], [/dark green/i, "Verde-escuro"], [/green/i, "Verde"],
  [/burgundy|wine/i, "Vinho"], [/red/i, "Vermelho"], [/khaki/i, "Cáqui"], [/sand/i, "Areia"],
  [/apricot/i, "Damasco"], [/caramel/i, "Caramelo"], [/coffee/i, "Café"], [/brown/i, "Marrom"],
  [/yellow/i, "Amarelo"], [/pink/i, "Rosa"], [/purple/i, "Roxo"], [/beige/i, "Bege"], [/orange/i, "Laranja"],
];

export function colorPt(en: string): string {
  for (const [re, pt] of PT) if (re.test(en)) return pt;
  return en;
}

export const titleCase = (s: string) => s.replace(/^\w/, (c) => c.toUpperCase());
