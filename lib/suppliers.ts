import "server-only";
import synced from "@/data/suppliers.json";
import fansbuy from "@/data/suppliers-fansbuy.json";


// Where each product is bought when an order comes in. Server-only: never sent to the browser.
// Fill in the real product links from your supplier (JD, Fansbuy, etc.) and your cost in centavos.
const curated: Record<string, { url: string; cost?: number; note?: string }> = {
  "cropped-canelado-branco": { url: "" },
  "shorts-cargo-verde": { url: "" },
  "calca-pantalona-linho-off": { url: "" },
  "saida-de-praia-tule": { url: "" },
  "camiseta-basica-off-white": { url: "" },
  "camiseta-oversized-preta": { url: "" },
  "moletom-canguru-areia": { url: "" },
  "moletom-verde-oliva": { url: "" },
  "calca-cargo-bege": { url: "" },
  "bermuda-linho-azul": { url: "" },
  "vestido-midi-terracota": { url: "" },
  "bone-aba-curva-preto": { url: "" },
};

// JD products synced by scripts/sync-jd.ts
export const suppliers: Record<string, { url: string; cost?: number; costCny?: number; sku?: string; note?: string }> = { ...curated, ...synced, ...fansbuy };
