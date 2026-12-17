import { ApiClientError } from '@agrochord/api-client';
import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
  type ThemePreference,
} from '@agrochord/design-tokens';
import { deleteAccountInputSchema } from '@agrochord/validators';
import { useQueryClient } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Eye,
  EyeOff,
  Headphones,
  Lock,
  Monitor,
  Moon,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  Trash2,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsRow } from '@/components/settings/settings-row';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { clearAuthSession } from '@/hooks/use-auth-session';
import { agrochordApiClient } from '@/services/api-client';
import { authClient } from '@/services/auth-client';
import { useSettingsStore } from '@/stores/use-settings-store';

interface ThemeOptionItem {
  value: ThemePreference;
  label: string;
}

const THEME_OPTIONS: readonly ThemeOptionItem[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

function createSettingsScreenStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xxs,
      gap: AGROCHORD_SPACING.md,
    },
    sectionBlock: {
      gap: AGROCHORD_SPACING.xs,
    },
    sectionLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
      letterSpacing: 0.7,
      textTransform: 'uppercase' as const,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    groupCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    appearanceCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.md,
      gap: AGROCHORD_SPACING.sm,
    },
    appearanceHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    appearanceIconWrap: {
      width: 38,
      height: 38,
      borderRadius: AGROCHORD_RADII.md,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.primarySoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    appearanceTitleWrap: {
      flex: 1,
      gap: 2,
    },
    appearanceTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    appearanceSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
    },
    segmentedTrack: {
      flexDirection: 'row' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      borderRadius: AGROCHORD_RADII.pill,
      padding: 4,
      gap: 4,
    },
    segmentedPill: {
      flex: 1,
      height: 36,
      borderRadius: AGROCHORD_RADII.pill,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    segmentedPillActive: {
      backgroundColor: colors.primary,
    },
    segmentedText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 18,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
    },
    segmentedTextActive: {
      color: colors.textOnPrimary,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
    },
    logoutCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      height: 54,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    logoutText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
    },
    versionFooter: {
      textAlign: 'center' as const,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.textSecondary,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(9, 20, 14, 0.56)',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      padding: AGROCHORD_SPACING.lg,
    },
    modalCard: {
      width: '100%' as const,
      maxWidth: 360,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      gap: AGROCHORD_SPACING.md,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    modalBody: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    passwordFieldGroup: {
      gap: 6,
    },
    passwordLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    passwordInputRow: {
      height: 48,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    passwordTextInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      color: colors.textPrimary,
      paddingVertical: 0,
    },
    deleteErrorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    modalActions: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
      marginTop: AGROCHORD_SPACING.xxs,
    },
    modalCancelButton: {
      flex: 1,
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalCancelText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    modalConfirmButton: {
      flex: 1,
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.error,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modalConfirmDisabled: {
      opacity: 0.65,
    },
    modalConfirmText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
    },
  };
}

export default function SettingsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { colors, isDark, preference, setPreference } = useAppTheme();
  const styles = useThemedStyles(createSettingsScreenStyles);

  const joinBulkOrders = useSettingsStore((state) => state.joinBulkOrders);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const activeThemeIcon =
    preference === 'light' ? (
      <Sun color={colors.textPrimary} size={19} strokeWidth={2} />
    ) : preference === 'dark' ? (
      <Moon color={colors.textPrimary} size={19} strokeWidth={2} />
    ) : (
      <Monitor color={colors.textPrimary} size={19} strokeWidth={2} />
    );

  const handleOpenDeleteModal = () => {
    setDeletePassword('');
    setShowDeletePassword(false);
    setDeleteError('');
    setDeleteModalVisible(true);
  };

  const handleCloseDeleteModal = () => {
    if (isDeletingAccount) {
      return;
    }
    setDeleteModalVisible(false);
    setDeleteError('');
  };

  const handleConfirmDeleteAccount = async () => {
    if (isDeletingAccount) {
      return;
    }

    const parsed = deleteAccountInputSchema.safeParse({
      password: deletePassword,
    });
    if (!parsed.success) {
      setDeleteError(
        parsed.error.issues[0]?.message ??
          'Enter your current password to confirm.',
      );
      return;
    }

    setDeleteError('');
    setIsDeletingAccount(true);

    try {
      await agrochordApiClient.deleteCurrentUser({
        password: parsed.data.password,
      });

      await authClient.signOut().catch(() => undefined);
      queryClient.clear();
      await clearAuthSession(queryClient);
      setDeleteModalVisible(false);
      router.replace('/(auth)/welcome');
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        setDeleteError(error.message);
      } else {
        setDeleteError('Could not close your account right now. Try again.');
      }
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <SettingsHeader title="Settings" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + AGROCHORD_SPACING.xl },
        ]}
      >
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Selling</Text>
          <View style={styles.groupCard}>
            <SettingsRow
              icon={
                <ShoppingBag
                  color={isDark ? colors.primary : colors.textPrimary}
                  size={19}
                  strokeWidth={2}
                />
              }
              title="Join bulk orders"
              subtitle="Automatic bulk matching at 8% fee"
              badge={{
                label: joinBulkOrders ? 'On' : 'Off',
                tone: joinBulkOrders ? 'success' : 'neutral',
              }}
              onPress={() => router.push('/settings/bulk-orders')}
            />
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Alerts</Text>
          <View style={styles.groupCard}>
            <SettingsRow
              icon={
                <SlidersHorizontal
                  color={isDark ? colors.primary : colors.textPrimary}
                  size={19}
                  strokeWidth={2}
                />
              }
              title="Notification preferences"
              subtitle="Farm updates and payment reminders"
              onPress={() => router.push('/settings/notifications')}
            />
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Appearance</Text>
          <View style={styles.appearanceCard}>
            <View style={styles.appearanceHeader}>
              <View style={styles.appearanceIconWrap}>{activeThemeIcon}</View>
              <View style={styles.appearanceTitleWrap}>
                <Text style={styles.appearanceTitle}>Theme</Text>
                <Text style={styles.appearanceSubtitle}>
                  Switch between Light Sage and Dark mode
                </Text>
              </View>
            </View>

            <View style={styles.segmentedTrack}>
              {THEME_OPTIONS.map((option) => {
                const isActive = option.value === preference;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setPreference(option.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    style={[
                      styles.segmentedPill,
                      isActive ? styles.segmentedPillActive : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentedText,
                        isActive ? styles.segmentedTextActive : null,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Account</Text>
          <View style={styles.groupCard}>
            <SettingsRow
              icon={
                <Lock
                  color={isDark ? colors.primary : colors.textPrimary}
                  size={19}
                  strokeWidth={2}
                />
              }
              title="Security and PIN"
              subtitle="Manage password, PIN & biometric"
              showDivider
              onPress={() => router.push('/settings/security')}
            />
            <SettingsRow
              icon={
                <Headphones
                  color={isDark ? colors.primary : colors.textPrimary}
                  size={19}
                  strokeWidth={2}
                />
              }
              title="Help and support"
              subtitle="Get help or contact us"
              onPress={() => router.push('/settings/help')}
            />
          </View>
        </View>

        <Pressable
          onPress={handleOpenDeleteModal}
          accessibilityRole="button"
          accessibilityLabel="Delete account"
          style={({ pressed }) => [
            styles.logoutCard,
            pressed ? { opacity: 0.78 } : null,
          ]}
        >
          <Trash2 color={colors.error} size={19} strokeWidth={2} />
          <Text style={styles.logoutText}>Delete account</Text>
        </Pressable>

        <Text style={styles.versionFooter}>Agrochord · Version 1.0.0</Text>
      </ScrollView>

      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseDeleteModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Delete your account?</Text>
              <Pressable
                onPress={handleCloseDeleteModal}
                disabled={isDeletingAccount}
                hitSlop={8}
                accessibilityLabel="Close dialog"
              >
                <X color={colors.textSecondary} size={20} />
              </Pressable>
            </View>
            <Text style={styles.modalBody}>
              This deactivates your Agrochord profile and closes all active
              sessions. All wallet balances and active farm holdings must be
              settled first.
            </Text>

            <View style={styles.passwordFieldGroup}>
              <Text style={styles.passwordLabel}>Confirm password</Text>
              <View style={styles.passwordInputRow}>
                <TextInput
                  value={deletePassword}
                  onChangeText={setDeletePassword}
                  secureTextEntry={!showDeletePassword}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.textMuted}
                  style={styles.passwordTextInput}
                />
                <Pressable
                  onPress={() => setShowDeletePassword((previous) => !previous)}
                  hitSlop={8}
                  accessibilityLabel="Toggle password visibility"
                >
                  {showDeletePassword ? (
                    <EyeOff color={colors.textSecondary} size={18} />
                  ) : (
                    <Eye color={colors.textSecondary} size={18} />
                  )}
                </Pressable>
              </View>
            </View>

            {deleteError ? (
              <Text style={styles.deleteErrorText}>{deleteError}</Text>
            ) : null}

            <View style={styles.modalActions}>
              <Pressable
                onPress={handleCloseDeleteModal}
                disabled={isDeletingAccount}
                style={styles.modalCancelButton}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => void handleConfirmDeleteAccount()}
                disabled={isDeletingAccount}
                style={[
                  styles.modalConfirmButton,
                  isDeletingAccount ? styles.modalConfirmDisabled : null,
                ]}
              >
                {isDeletingAccount ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.modalConfirmText}>Delete</Text>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
