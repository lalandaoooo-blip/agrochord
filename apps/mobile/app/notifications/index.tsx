import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type {
  AppNotificationItem,
  NotificationFilterTab,
} from '@agrochord/types';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  SlidersHorizontal,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AgrochordIcon } from '@/components/shared/icons';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useNotificationsStore } from '@/stores/use-notifications-store';

interface FilterTabOption {
  key: NotificationFilterTab;
  label: string;
}

const NOTIFICATION_TABS: readonly FilterTabOption[] = [
  { key: 'all', label: 'All' },
  { key: 'alerts', label: 'Alerts' },
  { key: 'farm', label: 'Farm' },
];

function createNotificationsInboxStyles(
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
    headerIconButton: {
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
    tabsRow: {
      flexDirection: 'row' as const,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xxs,
      paddingBottom: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.xs,
    },
    tabPill: {
      flex: 1,
      height: 38,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    tabPillActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    tabText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    tabTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    listContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingBottom: AGROCHORD_SPACING.lg,
    },
    itemSeparator: {
      height: AGROCHORD_SPACING.sm,
    },
    notificationCard: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm + 2,
    },
    iconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.primarySoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    iconCircleWarm: {
      backgroundColor: colors.accentSoft,
    },
    textGroup: {
      flex: 1,
      gap: 3,
    },
    title: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    message: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      color: colors.textSecondary,
    },
    timestamp: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textMuted,
      marginTop: 2,
    },
    rightMeta: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.success,
    },
    footerSafeArea: {
      backgroundColor: colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
    },
    markReadButton: {
      height: 48,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: isDark ? colors.surface : colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    markReadButtonDisabled: {
      opacity: 0.5,
    },
    markReadText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
  };
}

export default function NotificationsInboxScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createNotificationsInboxStyles);

  const notifications = useNotificationsStore((state) => state.notifications);
  const markAsRead = useNotificationsStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationsStore((state) => state.markAllAsRead);

  const [activeTab, setActiveTab] = useState<NotificationFilterTab>('all');

  const filteredItems = useMemo(() => {
    if (activeTab === 'all') {
      return [...notifications];
    }
    return notifications.filter((entry) => entry.category === activeTab);
  }, [activeTab, notifications]);

  const hasUnread = notifications.some((entry) => !entry.isRead);

  const handleOpenNotification = (item: AppNotificationItem) => {
    markAsRead(item.id);
    router.push({
      pathname: '/notifications/[id]',
      params: { id: item.id },
    });
  };

  const renderIcon = (item: AppNotificationItem) => {
    switch (item.iconType) {
      case 'price_alert':
        return (
          <View style={styles.iconCircle}>
            <AgrochordIcon kind="price_alert" size={22} />
          </View>
        );
      case 'farm_update':
        return (
          <View style={[styles.iconCircle, styles.iconCircleWarm]}>
            <AgrochordIcon kind="farm_update" size={22} />
          </View>
        );
      case 'capital_protection':
        return (
          <View style={styles.iconCircle}>
            <AgrochordIcon kind="capital_protection" size={22} />
          </View>
        );
      case 'sale_update':
        return (
          <View style={styles.iconCircle}>
            <AgrochordIcon kind="shop_order" size={22} />
          </View>
        );
      case 'plot_payment':
        return (
          <View style={[styles.iconCircle, styles.iconCircleWarm]}>
            <AgrochordIcon kind="land_plot" size={22} />
          </View>
        );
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
            accessibilityLabel="Back from Notifications"
            style={({ pressed }) => [
              styles.headerIconButton,
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <ChevronLeft color={colors.textPrimary} size={24} strokeWidth={2.2} />
          </Pressable>

          <Text style={styles.headerTitle}>Notifications</Text>

          <Pressable
            onPress={() => router.push('/settings/notifications')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Notification preferences"
            style={({ pressed }) => [
              styles.headerIconButton,
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <SlidersHorizontal
              color={colors.textPrimary}
              size={20}
              strokeWidth={2}
            />
          </Pressable>
        </View>
      </SafeAreaView>

      <View style={styles.tabsRow}>
        {NOTIFICATION_TABS.map((tab) => {
          const isSelected = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.tabPill,
                isSelected ? styles.tabPillActive : null,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  isSelected ? styles.tabTextActive : null,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlashList
        data={filteredItems}
        keyExtractor={(item: AppNotificationItem) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        renderItem={({ item }: { item: AppNotificationItem }) => (
          <Pressable
            onPress={() => handleOpenNotification(item)}
            style={({ pressed }) => [
              styles.notificationCard,
              pressed ? { opacity: 0.84 } : null,
            ]}
          >
            {renderIcon(item)}
            <View style={styles.textGroup}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.timestamp}>{item.relativeTimeLabel}</Text>
            </View>
            <View style={styles.rightMeta}>
              {!item.isRead ? <View style={styles.unreadDot} /> : null}
              <ChevronRight color={colors.textSecondary} size={17} />
            </View>
          </Pressable>
        )}
      />

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
        <Pressable
          onPress={markAllAsRead}
          disabled={!hasUnread}
          accessibilityRole="button"
          accessibilityLabel="Mark all as read"
          style={({ pressed }) => [
            styles.markReadButton,
            !hasUnread ? styles.markReadButtonDisabled : null,
            pressed && hasUnread ? { opacity: 0.82 } : null,
          ]}
        >
          <CircleCheck color={colors.textPrimary} size={18} strokeWidth={2} />
          <Text style={styles.markReadText}>
            {hasUnread ? 'Mark all as read' : 'All caught up'}
          </Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}
