import type { ResolvedTheme } from '@agrochord/design-tokens';
import { memo } from 'react';
import { B2bBulkOrbIcon } from '@/components/hub/icons/b2b-bulk-orb-icon';
import { BreedingOrbIcon } from '@/components/hub/icons/breeding-orb-icon';
import { LandPlansOrbIcon } from '@/components/hub/icons/land-plans-orb-icon';
import { LiveFeedOrbIcon } from '@/components/hub/icons/live-feed-orb-icon';
import { MiniFarmOrbIcon } from '@/components/hub/icons/mini-farm-orb-icon';
import { MyFarmOrbIcon } from '@/components/hub/icons/my-farm-orb-icon';
import { PriceAlertsOrbIcon } from '@/components/hub/icons/price-alerts-orb-icon';
import { SettingsOrbIcon } from '@/components/hub/icons/settings-orb-icon';
import { ShopOrbIcon } from '@/components/hub/icons/shop-orb-icon';
import { WalletOrbIcon } from '@/components/hub/icons/wallet-orb-icon';

export type HubSvgIconKey =
  | 'my-farm'
  | 'shop'
  | 'wallet'
  | 'land-plans'
  | 'mini-farm'
  | 'settings'
  | 'live-feed'
  | 'breeding'
  | 'price-alerts'
  | 'b2b-bulk';

interface HubOrbSvgProps {
  kind: HubSvgIconKey;
  size: number;
  mode: ResolvedTheme;
}

export const HubOrbSvg = memo(function HubOrbSvg({
  kind,
  size,
  mode,
}: HubOrbSvgProps) {
  switch (kind) {
    case 'my-farm':
      return <MyFarmOrbIcon size={size} mode={mode} />;
    case 'shop':
      return <ShopOrbIcon size={size} mode={mode} />;
    case 'wallet':
      return <WalletOrbIcon size={size} mode={mode} />;
    case 'land-plans':
      return <LandPlansOrbIcon size={size} mode={mode} />;
    case 'mini-farm':
      return <MiniFarmOrbIcon size={size} mode={mode} />;
    case 'settings':
      return <SettingsOrbIcon size={size} mode={mode} />;
    case 'live-feed':
      return <LiveFeedOrbIcon size={size} mode={mode} />;
    case 'breeding':
      return <BreedingOrbIcon size={size} mode={mode} />;
    case 'price-alerts':
      return <PriceAlertsOrbIcon size={size} mode={mode} />;
    case 'b2b-bulk':
      return <B2bBulkOrbIcon size={size} mode={mode} />;
  }
});
