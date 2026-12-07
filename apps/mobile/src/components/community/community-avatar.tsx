import { AGROCHORD_TYPOGRAPHY } from '@agrochord/design-tokens';
import type { CommunityMemberRole } from '@agrochord/types';
import { Text, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

interface CommunityAvatarProps {
  initials: string;
  tint: string;
  role?: CommunityMemberRole;
  size?: number;
}

export function CommunityAvatar({
  initials,
  tint,
  role = 'investor',
  size = 42,
}: CommunityAvatarProps) {
  const { colors } = useAppTheme();

  const fontSize = Math.max(12, Math.round(size * 0.36));
  const ringBorderColor =
    role === 'expert'
      ? colors.accent
      : role === 'verified_farmer'
        ? colors.success
        : colors.border;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: tint,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: role === 'investor' ? 1 : 2,
        borderColor: ringBorderColor,
      }}
    >
      <Text
        style={{
          fontSize,
          lineHeight: fontSize + 4,
          fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
          color: '#FFFFFF',
          letterSpacing: 0.4,
        }}
      >
        {initials}
      </Text>
    </View>
  );
}
