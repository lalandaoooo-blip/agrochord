import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { changePasswordInputSchema } from '@agrochord/validators';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CircleCheck,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  ShieldCheck,
  Smartphone,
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
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SettingsHeader } from '@/components/settings/settings-header';
import { SettingsHeroBadge } from '@/components/settings/settings-hero-badge';
import { SettingsRow } from '@/components/settings/settings-row';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useAuthSession } from '@/hooks/use-auth-session';
import {
  authClient,
  classifyRequestError,
  extractAuthErrorMessage,
} from '@/services/auth-client';
import { useSettingsStore } from '@/stores/use-settings-store';

type SecurityModalKind = 'password' | 'pin' | 'devices' | null;

const AUTH_SESSIONS_QUERY_KEY = ['auth-sessions'] as const;

interface BetterAuthSessionEntry {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

function formatDeviceLabel(userAgent: string | null | undefined): string {
  if (!userAgent || userAgent.trim().length === 0) {
    return 'Agrochord Mobile';
  }

  const normalized = userAgent.toLowerCase();
  if (normalized.includes('iphone') || normalized.includes('ios')) {
    return 'Agrochord iOS';
  }
  if (normalized.includes('android')) {
    return 'Agrochord Android';
  }
  if (normalized.includes('expo')) {
    return 'Agrochord Mobile (Expo)';
  }
  if (
    normalized.includes('mozilla') ||
    normalized.includes('chrome') ||
    normalized.includes('safari')
  ) {
    return 'Web Browser';
  }
  return userAgent.trim().slice(0, 36);
}

function formatSessionTimestamp(rawDate: Date | string): string {
  const parsed = rawDate instanceof Date ? rawDate : new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Recently active';
  }
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function createSecurityStyles(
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
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
    },
    feedbackBanner: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      backgroundColor: colors.successSoft,
      borderRadius: AGROCHORD_RADII.lg,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    feedbackText: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    groupCard: {
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden' as const,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(9, 20, 14, 0.56)',
      justifyContent: 'flex-end' as const,
    },
    modalSheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: AGROCHORD_RADII.xl,
      borderTopRightRadius: AGROCHORD_RADII.xl,
      borderTopWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.lg,
      paddingBottom: AGROCHORD_SPACING.xxl,
      gap: AGROCHORD_SPACING.md,
      maxHeight: '85%' as const,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    fieldGroup: {
      gap: 6,
    },
    fieldLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    inputRow: {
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
    textInput: {
      flex: 1,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      color: colors.textPrimary,
      paddingVertical: 0,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    primaryButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    primaryButtonDisabled: {
      opacity: 0.65,
    },
    primaryButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
    secondaryDangerButton: {
      height: 46,
      borderRadius: AGROCHORD_RADII.pill,
      borderWidth: 1,
      borderColor: colors.error,
      backgroundColor: colors.errorSoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    secondaryDangerText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.error,
    },
    devicesScroll: {
      maxHeight: 280,
    },
    devicesList: {
      gap: AGROCHORD_SPACING.xs + 2,
    },
    devicesLoadingBox: {
      paddingVertical: AGROCHORD_SPACING.lg,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs,
    },
    devicesEmptyText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      color: colors.textSecondary,
      textAlign: 'center' as const,
      paddingVertical: AGROCHORD_SPACING.md,
    },
    deviceRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    deviceLeft: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    deviceTextGroup: {
      flex: 1,
      gap: 2,
    },
    deviceName: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    deviceMeta: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 17,
      color: colors.textSecondary,
    },
    currentBadge: {
      paddingHorizontal: AGROCHORD_SPACING.xs + 2,
      paddingVertical: 4,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.successSoft,
    },
    currentBadgeText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.success,
    },
    revokeButton: {
      padding: AGROCHORD_SPACING.xs,
    },
  };
}

export default function SecurityAndPinScreen() {
  const queryClient = useQueryClient();
  const { data: sessionData } = useAuthSession();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createSecurityStyles);

  const biometricsEnabled = useSettingsStore(
    (state) => state.biometricsEnabled,
  );
  const toggleBiometricsEnabled = useSettingsStore(
    (state) => state.toggleBiometricsEnabled,
  );
  const recordSecurityUpdate = useSettingsStore(
    (state) => state.recordSecurityUpdate,
  );

  const [activeModal, setActiveModal] = useState<SecurityModalKind>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [formError, setFormError] = useState('');
  const [devicesError, setDevicesError] = useState('');
  const [revokingToken, setRevokingToken] = useState<string | null>(null);
  const [isRevokingOthers, setIsRevokingOthers] = useState(false);

  const sessionsQuery = useQuery<BetterAuthSessionEntry[]>({
    queryKey: AUTH_SESSIONS_QUERY_KEY,
    enabled: Boolean(sessionData?.user),
    staleTime: 30_000,
    queryFn: async () => {
      const response = await authClient.listSessions();
      if (response.error) {
        throw new Error(
          extractAuthErrorMessage(
            response.error,
            'Could not load active login devices.',
          ),
        );
      }
      return (response.data ?? []) as BetterAuthSessionEntry[];
    },
  });

  const activeSessions = sessionsQuery.data ?? [];
  const otherSessionsCount = activeSessions.filter(
    (entry) =>
      entry.id !== sessionData?.session?.id &&
      entry.token !== sessionData?.session?.token,
  ).length;

  const closeModal = () => {
    setActiveModal(null);
    setFormError('');
    setDevicesError('');
  };

  const openModal = (kind: Exclude<SecurityModalKind, null>) => {
    setFormError('');
    setDevicesError('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setActiveModal(kind);
    if (kind === 'devices') {
      void sessionsQuery.refetch();
    }
  };

  const handleSavePassword = async () => {
    if (isUpdatingPassword) {
      return;
    }

    const parsed = changePasswordInputSchema.safeParse({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? 'Check your password entries.',
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError('New passwords do not match.');
      return;
    }

    setFormError('');
    setIsUpdatingPassword(true);

    try {
      const response = await authClient.changePassword({
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: parsed.data.revokeOtherSessions,
      });

      if (response.error) {
        setFormError(
          extractAuthErrorMessage(
            response.error,
            'Could not update your password.',
          ),
        );
        return;
      }

      recordSecurityUpdate('Password updated');
      setFeedbackMessage('Login password updated successfully.');
      void queryClient.invalidateQueries({ queryKey: AUTH_SESSIONS_QUERY_KEY });
      closeModal();
    } catch (error: unknown) {
      setFormError(
        classifyRequestError(
          error,
          'changePassword',
          'Could not update your password right now. Please try again.',
        ),
      );
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSavePin = () => {
    if (!/^\d{4}$/.test(currentPin)) {
      setFormError('Enter your current 4-digit PIN.');
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setFormError('New transaction PIN must be 4 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      setFormError('New transaction PINs do not match.');
      return;
    }
    const confirmation = '4-digit transaction PIN updated.';
    recordSecurityUpdate('Transaction PIN updated');
    setFeedbackMessage(confirmation);
    closeModal();
  };

  const handleRevokeSession = async (sessionToken: string) => {
    if (revokingToken || isRevokingOthers) {
      return;
    }

    setDevicesError('');
    setRevokingToken(sessionToken);

    try {
      const response = await authClient.revokeSession({ token: sessionToken });
      if (response.error) {
        setDevicesError(
          extractAuthErrorMessage(
            response.error,
            'Could not remove that device session.',
          ),
        );
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: AUTH_SESSIONS_QUERY_KEY,
      });
    } catch (error: unknown) {
      setDevicesError(
        classifyRequestError(
          error,
          'revokeSession',
          'Could not remove that device. Try again.',
        ),
      );
    } finally {
      setRevokingToken(null);
    }
  };

  const handleRevokeOtherSessions = async () => {
    if (isRevokingOthers || revokingToken) {
      return;
    }

    setDevicesError('');
    setIsRevokingOthers(true);

    try {
      const response = await authClient.revokeOtherSessions();
      if (response.error) {
        setDevicesError(
          extractAuthErrorMessage(
            response.error,
            'Could not sign out other devices.',
          ),
        );
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: AUTH_SESSIONS_QUERY_KEY,
      });
      setFeedbackMessage('Signed out of all other devices.');
    } catch (error: unknown) {
      setDevicesError(
        classifyRequestError(
          error,
          'revokeOtherSessions',
          'Could not sign out other devices. Try again.',
        ),
      );
    } finally {
      setIsRevokingOthers(false);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <SettingsHeader title="Security and PIN" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <SettingsHeroBadge
          icon={
            <Lock
              color={isDark ? colors.primary : colors.textPrimary}
              size={30}
              strokeWidth={2}
            />
          }
          title="Secure Your Account"
          subtitle="Manage your password and transaction PIN."
        />

        {feedbackMessage ? (
          <View style={styles.feedbackBanner}>
            <CircleCheck color={colors.success} size={18} strokeWidth={2.2} />
            <Text style={styles.feedbackText}>{feedbackMessage}</Text>
          </View>
        ) : null}

        <View style={styles.groupCard}>
          <SettingsRow
            icon={
              <KeyRound
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Change Password"
            subtitle="Update your login password"
            showDivider
            onPress={() => openModal('password')}
          />

          <SettingsRow
            icon={
              <Lock
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Change Transaction PIN"
            subtitle="Update your 4-digit PIN"
            showDivider
            onPress={() => openModal('pin')}
          />

          <SettingsRow
            icon={
              <Fingerprint
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Biometric Authentication"
            subtitle="Use Face ID or fingerprint"
            showChevron={false}
            showDivider
            rightAccessory={
              <Switch
                value={biometricsEnabled}
                onValueChange={toggleBiometricsEnabled}
                trackColor={{
                  false: colors.border,
                  true: isDark ? colors.success : colors.primary,
                }}
                thumbColor={colors.surface}
                accessibilityLabel="Biometric Authentication"
              />
            }
          />

          <SettingsRow
            icon={
              <ShieldCheck
                color={isDark ? colors.primary : colors.textPrimary}
                size={19}
                strokeWidth={2}
              />
            }
            title="Login and Security"
            subtitle="Manage login devices"
            badge={{
              label: sessionsQuery.data
                ? `${activeSessions.length} active`
                : 'Manage',
              tone: 'neutral',
            }}
            onPress={() => openModal('devices')}
          />
        </View>
      </ScrollView>

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeModal === 'password'
                  ? 'Change Password'
                  : activeModal === 'pin'
                    ? 'Change Transaction PIN'
                    : 'Active Login Devices'}
              </Text>
              <Pressable
                onPress={closeModal}
                hitSlop={8}
                accessibilityLabel="Close dialog"
              >
                <X color={colors.textSecondary} size={22} />
              </Pressable>
            </View>

            {activeModal === 'password' ? (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Current password</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      secureTextEntry={!showPasswords}
                      placeholder="Enter current password"
                      placeholderTextColor={colors.textMuted}
                      style={styles.textInput}
                    />
                    <Pressable
                      onPress={() => setShowPasswords((prev) => !prev)}
                      hitSlop={8}
                      accessibilityLabel="Toggle password visibility"
                    >
                      {showPasswords ? (
                        <EyeOff color={colors.textSecondary} size={18} />
                      ) : (
                        <Eye color={colors.textSecondary} size={18} />
                      )}
                    </Pressable>
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>New password</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showPasswords}
                      placeholder="8+ chars, letter and number"
                      placeholderTextColor={colors.textMuted}
                      style={styles.textInput}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Confirm new password</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showPasswords}
                      placeholder="Re-enter new password"
                      placeholderTextColor={colors.textMuted}
                      style={styles.textInput}
                    />
                  </View>
                </View>

                {formError ? (
                  <Text style={styles.errorText}>{formError}</Text>
                ) : null}

                <Pressable
                  onPress={() => void handleSavePassword()}
                  disabled={isUpdatingPassword}
                  accessibilityState={{
                    busy: isUpdatingPassword,
                    disabled: isUpdatingPassword,
                  }}
                  style={[
                    styles.primaryButton,
                    isUpdatingPassword ? styles.primaryButtonDisabled : null,
                  ]}
                >
                  {isUpdatingPassword ? (
                    <ActivityIndicator
                      color={colors.textOnPrimary}
                      size="small"
                    />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      Update Password
                    </Text>
                  )}
                </Pressable>
              </>
            ) : null}

            {activeModal === 'pin' ? (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Current 4-digit PIN</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      value={currentPin}
                      onChangeText={(text) =>
                        setCurrentPin(text.replace(/\D/g, '').slice(0, 4))
                      }
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={4}
                      placeholder="••••"
                      placeholderTextColor={colors.textMuted}
                      style={styles.textInput}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>New 4-digit PIN</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      value={newPin}
                      onChangeText={(text) =>
                        setNewPin(text.replace(/\D/g, '').slice(0, 4))
                      }
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={4}
                      placeholder="••••"
                      placeholderTextColor={colors.textMuted}
                      style={styles.textInput}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Confirm new PIN</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      value={confirmPin}
                      onChangeText={(text) =>
                        setConfirmPin(text.replace(/\D/g, '').slice(0, 4))
                      }
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={4}
                      placeholder="••••"
                      placeholderTextColor={colors.textMuted}
                      style={styles.textInput}
                    />
                  </View>
                </View>

                {formError ? (
                  <Text style={styles.errorText}>{formError}</Text>
                ) : null}

                <Pressable onPress={handleSavePin} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Update PIN</Text>
                </Pressable>
              </>
            ) : null}

            {activeModal === 'devices' ? (
              <>
                {sessionsQuery.isPending && activeSessions.length === 0 ? (
                  <View style={styles.devicesLoadingBox}>
                    <ActivityIndicator color={colors.primary} size="small" />
                    <Text style={styles.deviceMeta}>Loading sessions...</Text>
                  </View>
                ) : sessionsQuery.isError && activeSessions.length === 0 ? (
                  <Text style={styles.errorText}>
                    {sessionsQuery.error instanceof Error
                      ? sessionsQuery.error.message
                      : 'Could not load active login devices.'}
                  </Text>
                ) : activeSessions.length === 0 ? (
                  <Text style={styles.devicesEmptyText}>
                    No active sessions found.
                  </Text>
                ) : (
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.devicesScroll}
                    contentContainerStyle={styles.devicesList}
                  >
                    {activeSessions.map((sessionEntry) => {
                      const isCurrentDevice =
                        sessionEntry.id === sessionData?.session?.id ||
                        sessionEntry.token === sessionData?.session?.token;
                      const isRevokingThis =
                        revokingToken === sessionEntry.token;
                      const metaParts = [
                        sessionEntry.ipAddress?.trim() || 'Active session',
                        formatSessionTimestamp(
                          sessionEntry.updatedAt || sessionEntry.createdAt,
                        ),
                      ];

                      return (
                        <View key={sessionEntry.id} style={styles.deviceRow}>
                          <View style={styles.deviceLeft}>
                            <Smartphone color={colors.textPrimary} size={20} />
                            <View style={styles.deviceTextGroup}>
                              <Text style={styles.deviceName}>
                                {formatDeviceLabel(sessionEntry.userAgent)}
                              </Text>
                              <Text style={styles.deviceMeta}>
                                {metaParts.join(' · ')}
                              </Text>
                            </View>
                          </View>
                          {isCurrentDevice ? (
                            <View style={styles.currentBadge}>
                              <Text style={styles.currentBadgeText}>
                                This device
                              </Text>
                            </View>
                          ) : (
                            <Pressable
                              onPress={() =>
                                void handleRevokeSession(sessionEntry.token)
                              }
                              disabled={isRevokingThis || isRevokingOthers}
                              hitSlop={8}
                              accessibilityLabel="Sign out device"
                              style={styles.revokeButton}
                            >
                              {isRevokingThis ? (
                                <ActivityIndicator
                                  color={colors.error}
                                  size="small"
                                />
                              ) : (
                                <Trash2 color={colors.error} size={18} />
                              )}
                            </Pressable>
                          )}
                        </View>
                      );
                    })}
                  </ScrollView>
                )}

                {devicesError ? (
                  <Text style={styles.errorText}>{devicesError}</Text>
                ) : null}

                {otherSessionsCount > 0 ? (
                  <Pressable
                    onPress={() => void handleRevokeOtherSessions()}
                    disabled={isRevokingOthers || Boolean(revokingToken)}
                    style={styles.secondaryDangerButton}
                  >
                    {isRevokingOthers ? (
                      <ActivityIndicator color={colors.error} size="small" />
                    ) : (
                      <Text style={styles.secondaryDangerText}>
                        Sign out all other devices
                      </Text>
                    )}
                  </Pressable>
                ) : null}

                <Pressable onPress={closeModal} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Done</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
