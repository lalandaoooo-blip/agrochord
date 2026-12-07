import { formatNaira, type KoboAmount } from '@agrochord/types';

export function formatShopNaira(koboAmount: KoboAmount): string {
  const formatted = formatNaira(koboAmount);
  return formatted.endsWith('.00') ? formatted.slice(0, -3) : formatted;
}
