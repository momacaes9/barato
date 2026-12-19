import "server-only";

// Where each product is bought when an order comes in. Server-only: never sent to the browser.
// Fill in the real product links from your supplier (JD, Fansbuy, etc.) and your cost in centavos.
export const suppliers: Record<string, { url: string; cost?: number; note?: string }> = {
  "camiseta-basica-off-white": { url: "" },
  "camiseta-oversized-preta": { url: "" },
  "moletom-canguru-areia": { url: "" },
  "moletom-verde-oliva": { url: "" },
  "calca-cargo-bege": { url: "" },
  "bermuda-linho-azul": { url: "" },
  "vestido-midi-terracota": { url: "" },
  "bone-aba-curva-preto": { url: "" },
};
