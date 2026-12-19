// Reads a Fansbuy product page (fansbuy.com/item-<platform>-<id>.html, rendered) into plain data.
// The page is untrusted: we keep text only, and photos only from Alibaba's image CDN.

export type FansbuyItem = {
  platform: string;
  id: string;
  url: string;
  title: string;
  priceCny: number;
  images: string[];
  sizes: string[];
  colors: string[];
};

const IMG = /^https:\/\/[a-z0-9.-]*alicdn\.com\/[^\s"'<>]+\.(?:jpe?g|png|webp)$/i;

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");

const text = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function between(html: string, start: string, end: string): string {
  const i = html.indexOf(start);
  if (i < 0) return "";
  const j = html.indexOf(end, i + start.length);
  return html.slice(i, j < 0 ? undefined : j);
}

function imgs(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) {
    const url = decode(m[1]).replace(/^\/\//, "https://").replace(/^http:/, "https:");
    if (IMG.test(url) && !out.includes(url)) out.push(url);
  }
  return out;
}

const clean = (s: string) => decode(s).replace(/[[【(（].*?[\]】)）]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
const uniq = (xs: string[], max: number) => [...new Set(xs.filter(Boolean))].slice(0, max);

/** "Xl [recommended 70-80kg]" -> "XL", "2xl" -> "2XL", "36" -> "36"; anything else is dropped. */
export function normalizeSize(s: string): string | null {
  const m = s.trim().match(/^(\d?x{0,4}[sml]|\d?xl|\d{2,3})(?![a-z])/i);
  const v = m?.[1].toUpperCase();
  return v && !/^X{3,}S$/.test(v) ? v : null; // drop odd kids' sizes like XXXXS
}

/** Colors are swatch images (title = color name); sizes are <b class="sxk"> labels. */
function options(html: string): { colors: string[]; sizes: string[] } {
  const colors = [...html.matchAll(/<img[^>]*class="sxk"[^>]*title="([^"]*)"/g)].map((m) => clean(m[1]));
  const sizes = [...html.matchAll(/<b[^>]*class="sxk"[^>]*>([^<]*)<\/b>/g)].map((m) => clean(m[1]));
  return {
    colors: uniq(colors.map((c) => c.replace(/^[A-Z]{1,3}\.\s*/, "")), 12),
    sizes: uniq(sizes.map((s) => normalizeSize(s) ?? ""), 10),
  };
}

export function parseFansbuy(html: string, url: string): FansbuyItem | null {
  const idm = url.match(/item-([a-z0-9]+)-(\d{5,20})\.html/i);
  if (!idm) return null;
  const body = text(html);
  const title = (body.match(/Enter Shop (.+?) \$\d/) ?? [])[1]?.trim() ?? "";
  const priceCny = Number((body.match(/￥\s*([\d.]+)/) ?? [])[1] ?? 0);
  // Main gallery = the thumbnail strip at the top; falls back to the first big image.
  const gallery = imgs(between(html, 'class="thumblist"', 'class="sxk"'));
  const images = gallery.length ? gallery : imgs(between(html, 'class="thcon flex"', "</div>"));
  const { colors, sizes } = options(html);
  if (!title || !(priceCny > 0) || !images.length) return null;
  return {
    platform: idm[1].toLowerCase(),
    id: idm[2],
    url: `https://fansbuy.com/item-${idm[1].toLowerCase()}-${idm[2]}.html`,
    title: title.slice(0, 300),
    priceCny,
    images: images.slice(0, 6),
    sizes,
    colors,
  };
}
