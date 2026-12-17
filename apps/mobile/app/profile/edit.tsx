import { ApiClientError } from '@agrochord/api-client';
import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { updateProfileInputSchema } from '@agrochord/validators';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Camera, ChevronLeft } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import {
  persistAuthSession,
  useAuthSession,
} from '@/hooks/use-auth-session';
import {
  CURRENT_USER_QUERY_KEY,
  useCurrentUser,
} from '@/hooks/use-current-user';
import { agrochordApiClient } from '@/services/api-client';
import { useSettingsStore } from '@/stores/use-settings-store';

const AVATAR_TINTS: readonly string[] = [
  '#D2E2C7',
  '#F5DFA6',
  '#C7E4D8',
  '#DCE6F2',
];

function buildInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'AG';
  }
  const first = parts[0]?.[0] ?? 'A';
  const second = parts[1]?.[0] ?? parts[0]?.[1] ?? 'G';
  return `${first}${second}`.toUpperCase();
}

function createEditProfileStyles(colors: AgrochordThemeColors) {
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
    avatarSection: {
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
      marginBottom: AGROCHORD_SPACING.xs,
    },
    avatarWrap: {
      position: 'relative' as const,
    },
    avatarCircle: {
      width: 96,
      height: 96,
      borderRadius: 48,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 2,
      borderColor: colors.border,
    },
    avatarInitials: {
      fontSize: 34,
      lineHeight: 40,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.forestGreen,
    },
    cameraBadge: {
      position: 'absolute' as const,
      right: 0,
      bottom: 0,
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    changePhotoText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    fieldGroup: {
      gap: 6,
    },
    fieldLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    textInput: {
      height: 52,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      paddingHorizontal: AGROCHORD_SPACING.md,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    readOnlyInput: {
      backgroundColor: colors.surfaceSecondary,
      color: colors.textSecondary,
    },
    helperText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: colors.textSecondary,
      paddingHorizontal: AGROCHORD_SPACING.xxs,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    saveButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      marginTop: AGROCHORD_SPACING.sm,
    },
    saveButtonDisabled: {
      opacity: 0.65,
    },
    saveButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
    },
  };
}

export default function EditProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  const { data: sessionData } = useAuthSession();
  const { colors, isDark } = useAppTheme();
  const styles = useThemedStyles(createEditProfileStyles);

  const userProfile = useSettingsStore((state) => state.userProfile);
  const updateUserProfile = useSettingsStore(
    (state) => state.updateUserProfile,
  );

  const hasHydratedFormRef = useRef(false);

  const [fullName, setFullName] = useState(
    () =>
      currentUser?.name?.trim() ||
      sessionData?.user?.name?.trim() ||
      userProfile.fullName,
  );
  const [phoneNumber, setPhoneNumber] = useState(
    () => currentUser?.phoneNumber ?? '',
  );
  const [email, setEmail] = useState(
    () =>
      currentUser?.email?.trim() ||
      sessionData?.user?.email?.trim() ||
      userProfile.email,
  );
  const [avatarTint, setAvatarTint] = useState(userProfile.avatarTint);
  const [validationError, setValidationError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (hasHydratedFormRef.current) {
      return;
    }

    if (currentUser) {
      hasHydratedFormRef.current = true;
      setFullName(currentUser.name);
      setPhoneNumber(currentUser.phoneNumber ?? '');
      setEmail(currentUser.email);
      return;
    }

    if (sessionData?.user) {
      setFullName(sessionData.user.name);
      setEmail(sessionData.user.email);
    }
  }, [currentUser, sessionData]);

  const handleCycleAvatarTint = () => {
    const currentIndex = AVATAR_TINTS.indexOf(avatarTint);
    const nextIndex =
      currentIndex >= 0 ? (currentIndex + 1) % AVATAR_TINTS.length : 0;
    setAvatarTint(AVATAR_TINTS[nextIndex] ?? AVATAR_TINTS[0]!);
  };

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    const parsed = updateProfileInputSchema.safeParse({
      fullName,
      phoneNumber,
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? 'Please check your profile details.',
      );
      return;
    }

    setValidationError('');
    setIsSaving(true);

    try {
      const updatedProfile = await agrochordApiClient.updateCurrentUser({
        fullName: parsed.data.fullName,
        phoneNumber: parsed.data.phoneNumber ?? null,
      });

      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, updatedProfile);
      updateUserProfile({
        fullName: updatedProfile.name,
        phoneNumber: updatedProfile.phoneNumber ?? '',
        email: updatedProfile.email,
        avatarTint,
      });

      if (sessionData) {
        await persistAuthSession(queryClient, {
          user: {
            ...sessionData.user,
            name: updatedProfile.name,
          },
          session: sessionData.session,
        });
      }

      router.back();
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        setValidationError(error.message);
      } else {
        setValidationError('Could not save your changes. Please try again.');
      }
    } finally {
      setIsSaving(false);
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
            accessibilityLabel="Back from Edit Profile"
            style={({ pressed }) => [
              styles.backButton,
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <ChevronLeft color={colors.textPrimary} size={24} strokeWidth={2.2} />
          </Pressable>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.headerSpacer} />
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.avatarSection}>
            <Pressable
              onPress={handleCycleAvatarTint}
              style={styles.avatarWrap}
              accessibilityRole="button"
              accessibilityLabel="Change avatar color"
            >
              <View
                style={[styles.avatarCircle, { backgroundColor: avatarTint }]}
              >
                <Text style={styles.avatarInitials}>
                  {buildInitials(fullName)}
                </Text>
              </View>
              <View style={styles.cameraBadge}>
                <Camera color={colors.textPrimary} size={15} strokeWidth={2} />
              </View>
            </Pressable>
            <Pressable onPress={handleCycleAvatarTint}>
              <Text style={styles.changePhotoText}>Change Avatar Accent</Text>
            </Pressable>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Your full name"
              placeholderTextColor={colors.textMuted}
              style={styles.textInput}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <TextInput
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              placeholder="e.g. +2348034567890"
              placeholderTextColor={colors.textMuted}
              style={styles.textInput}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              value={email}
              editable={false}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="name@example.com"
              placeholderTextColor={colors.textMuted}
              style={[styles.textInput, styles.readOnlyInput]}
            />
            <Text style={styles.helperText}>Verified account email</Text>
          </View>

          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}

          <Pressable
            onPress={() => void handleSave()}
            disabled={isSaving}
            accessibilityRole="button"
            accessibilityLabel="Save Changes"
            accessibilityState={{ busy: isSaving, disabled: isSaving }}
            style={({ pressed }) => [
              styles.saveButton,
              isSaving ? styles.saveButtonDisabled : null,
              pressed && !isSaving ? { opacity: 0.88 } : null,
            ]}
          >
            {isSaving ? (
              <ActivityIndicator color={colors.textOnPrimary} size="small" />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
