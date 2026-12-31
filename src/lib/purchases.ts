/** Compras inventadas para la red de Rikuy. Los datos van en crudo; `encode` los pasa a la escala que lee la red. */
export type Purchase = {
  amount: number; // soles
  hour: number; // 0 a 24
  km: number; // distancia a casa
  recent: number; // compras en la última hora
  gap: number; // horas desde la compra anterior
  ratio: number; // monto frente al gasto habitual en ese tipo de comercio
  device: number; // días usando ese dispositivo
  visits: number; // compras anteriores en ese comercio
};

/** Una entrada por neurona de la primera capa. El motivo es lo que se lee cuando esa neurona falla. */
export const features = [
  { es: "Monto muy alto", en: "Very high amount" },
  { es: "Hora inusual", en: "Unusual time" },
  { es: "Muy lejos de casa", en: "Very far from home" },
  { es: "Demasiadas compras seguidas", en: "Too many purchases in a row" },
  { es: "Pausa inusual entre compras", en: "Unusual gap between purchases" },
  { es: "Gasta más de lo habitual", en: "Spends more than usual" },
  { es: "Dispositivo nuevo", en: "New device" },
  { es: "Comercio desconocido", en: "Unknown shop" },
];

export const encode = (p: Purchase) => [
  Math.log(p.amount),
  Math.abs(p.hour - 15),
  Math.log1p(p.km),
  p.recent,
  Math.log1p(p.gap),
  Math.log(p.ratio),
  Math.log1p(p.device),
  Math.log1p(p.visits),
];

export const purchases: { es: string; en: string; data: Purchase }[] = [
  { es: "S/ 24 en una bodega, 6 p. m.", en: "S/ 24 at a corner shop, 6 p.m.", data: { amount: 24, hour: 18, km: 0.6, recent: 0, gap: 7, ratio: 1, device: 400, visits: 45 } },
  { es: "S/ 9,800 en Tokio, 4 p. m.", en: "S/ 9,800 in Tokyo, 4 p.m.", data: { amount: 9800, hour: 16, km: 15500, recent: 0, gap: 9, ratio: 9, device: 380, visits: 1 } },
  { es: "S/ 62 en un restaurante, 1 p. m.", en: "S/ 62 at a restaurant, 1 p.m.", data: { amount: 62, hour: 13, km: 4, recent: 0, gap: 14, ratio: 1.1, device: 410, visits: 12 } },
  { es: "S/ 85 desde otro celular, 3 a. m.", en: "S/ 85 from another phone, 3 a.m.", data: { amount: 85, hour: 3, km: 6, recent: 0, gap: 8, ratio: 1.1, device: 0, visits: 10 } },
  { es: "S/ 140 en el supermercado, 7 p. m.", en: "S/ 140 at the supermarket, 7 p.m.", data: { amount: 140, hour: 19, km: 7, recent: 0, gap: 22, ratio: 1.05, device: 400, visits: 7 } },
  { es: "Novena compra en una hora, S/ 30", en: "Ninth purchase in an hour, S/ 30", data: { amount: 30, hour: 17, km: 1.5, recent: 9, gap: 5, ratio: 1, device: 420, visits: 30 } },
];
