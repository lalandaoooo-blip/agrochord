/**
 * Integer kobo amount used across JSON API contracts (database stores BigInt kobo).
 */
export type KoboAmount = number;

const KOBO_PER_NAIRA = 100;

export function formatNaira(koboAmount: KoboAmount): string {
  const safeInteger = Math.trunc(koboAmount);
  const isNegative = safeInteger < 0;
  const absoluteKobo = Math.abs(safeInteger);
  const nairaWhole = Math.floor(absoluteKobo / KOBO_PER_NAIRA);
  const koboRemainder = absoluteKobo % KOBO_PER_NAIRA;
  const formattedWhole = nairaWhole.toLocaleString('en-NG');
  const formattedKobo = String(koboRemainder).padStart(2, '0');
  const signPrefix = isNegative ? '-' : '';

  return `${signPrefix}₦${formattedWhole}.${formattedKobo}`;
}

