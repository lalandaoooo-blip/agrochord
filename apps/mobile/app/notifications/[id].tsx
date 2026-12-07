import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type { AgrochordIconKind, NotificationIconType } from '@agrochord/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, Clock } from 'lucide-react-native';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AgrochordIcon } from '@/components/shared/icons';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useNotificationsStore } from '@/stores/use-notifications-store';

function resolveNotificationIconKind(
  iconType: NotificationIconType,
): AgrochordIconKind {
  switch (iconType) {
    case 'price_alert':
      return 'price_alert';
    case 'farm_update':
      return 'farm_update';
    case 'capital_protection':
      return 'capital_protection';
    case 'sale_update':
      return 'shop_order';
    case 'plot_payment':
      return 'land_plot';
  }
}

function createNotificationDetailStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topSafeArea: {
      backgroundColor: colors.background,
    },
    headerBar: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.xs + 2,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    headerTitle: {
      flex: 1,
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    headerSpacer: {
      width: 38,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    heroBlock: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    heroOuterHalo: {
      width: 84,
      height: 84,
      borderRadius: 42,
      backgroundColor: isDark ? colors.surface : '#E6EFE0',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    heroInnerDisc: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: isDark ? colors.surfaceSecondary : '#D5E4CA',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    heroInnerDiscWarm: {
      backgroundColor: colors.accentSoft,
    },
    categoryPill: {
      paddingHorizontal: AGROCHORD_SPACING.sm,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.successSoft,
      marginTop: 2,
    },
    categoryPillText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.success,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xl + 1,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      textAlign: 'center' as const,
    },
    timestampRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    timestampText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    messageCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.xs,
    },
    messageSummary: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    messageBody: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 22,
      color: colors.textSecondary,
    },
    detailsCard: {
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      backgroundColor: isDark ? colors.surface : colors.surfaceElevated,
      borderWidth: 1,
      borderColor: isDark ? colors.border : '#CEE0C1',
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    metaRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    metaLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    metaValue: {
      flex: 1,
      textAlign: 'right' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: isDark ? colors.border : '#C2D5B3',
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
    },
    ctaButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    ctaButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function NotificationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createNotificationDetailStyles);

  const notifications = useNotificationsStore((state) => state.notifications);
  const markAsRead = useNotificationsStore((state) => state.markAsRead);

  const notification = useMemo(
    () => notifications.find((entry) => entry.id === id) ?? notifications[0]!,
    [id, notifications],
  );

  useEffect(() => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  }, [markAsRead, notification.id, notification.isRead]);

  const isWarmIcon =
    notification.iconType === 'farm_update' ||
    notification.iconType === 'plot_payment';

  const handleOpenDestination = () => {
    if (notification.targetRoute === 'cattle_asset') {
      router.push({ pathname: '/asset/[id]', params: { id: 'cattle' } });
    } else if (notification.targetRoute === 'layer_holding') {
      router.push({
        pathname: '/holding/[id]',
        params: { id: 'holding-layer-hens' },
      });
    } else if (notification.targetRoute === 'land_manage') {
      router.push('/land/manage');
    } else {
      router.push('/wallet');
    }
  };

  return (
    <View style={styles.screenContainer}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.headerBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Back from Notification details"
            style={({ pressed }) => [
              styles.backButton,
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <ChevronLeft color={colors.textPrimary} size={24} strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.headerTitle}>Notification details</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroBlock}>
          <View style={styles.heroOuterHalo}>
            <View
              style={[
                styles.heroInnerDisc,
                isWarmIcon ? styles.heroInnerDiscWarm : null,
              ]}
            >
              <AgrochordIcon
                kind={resolveNotificationIconKind(notification.iconType)}
                size={28}
              />
            </View>
          </View>

          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>
              {notification.category === 'alerts' ? 'Alert' : 'Farm Update'}
            </Text>
          </View>

          <Text style={styles.title}>{notification.title}</Text>

          <View style={styles.timestampRow}>
            <Clock color={colors.textSecondary} size={14} strokeWidth={2} />
            <Text style={styles.timestampText}>
              {notification.fullTimestampLabel}
            </Text>
          </View>
        </View>

        <View style={styles.messageCard}>
          <Text style={styles.messageSummary}>{notification.message}</Text>
          <Text style={styles.messageBody}>{notification.detailBody}</Text>
        </View>

        <View style={styles.detailsCard}>
          {notification.metadataRows.map((row, rowIndex) => (
            <View key={row.label} style={{ gap: AGROCHORD_SPACING.sm + 2 }}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>{row.label}</Text>
                <Text style={styles.metaValue}>{row.value}</Text>
              </View>
              {rowIndex < notification.metadataRows.length - 1 ? (
                <View style={styles.divider} />
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
        <Pressable
          onPress={handleOpenDestination}
          accessibilityRole="button"
          accessibilityLabel={notification.ctaLabel}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed ? { opacity: 0.88 } : null,
          ]}
        >
          <Text style={styles.ctaButtonText}>{notification.ctaLabel}</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}
