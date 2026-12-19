import type { Garment } from "@/lib/catalog";

// Simple flat illustrations so the store looks finished before real product photos exist.
const shapes: Record<Garment, string> = {
  camiseta: "M70 40l30-14h0c6 10 14 14 20 14s14-4 20-14l30 14 22 34-26 14-10-12v108H84V76L74 88 48 74z",
  moletom: "M72 42l26-16c4 14 12 22 22 22s18-8 22-22l26 16 18 92-24 6-8-60v114H86V80l-8 60-24-6z",
  calca: "M78 30h84l10 182h-34l-18-128-18 128H68z",
  bermuda: "M70 70h100l14 92h-42l-22-52-22 52H56z",
  vestido: "M100 28h40l4 36 34 150H62L96 64z",
  bone: "M60 140c0-44 26-72 60-72s60 28 60 72zM60 140h130c8 0 8 14 0 14H60z",
};

export function GarmentArt({ garment, color }: { garment: Garment; color: string }) {
  const dark = parseInt(color.slice(1, 3), 16) < 90;
  return (
    <svg viewBox="0 0 240 240" role="img" aria-label={garment} className="art">
      <rect width="240" height="240" fill={dark ? "#EFEAE4" : "#F4F1EC"} />
      <ellipse cx="120" cy="222" rx="70" ry="6" fill="rgba(0,0,0,.06)" />
      <path d={shapes[garment]} fill={color} stroke="rgba(0,0,0,.12)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
