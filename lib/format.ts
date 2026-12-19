const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const money = (centavos: number) => brl.format(centavos / 100);

