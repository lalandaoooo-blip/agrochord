import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import type {
  CommunityImageKey,
  CommunityLinkedAsset,
  CommunityPostKind,
} from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Check,
  ChevronDown,
  CircleHelp,
  ImagePlus,
  Leaf,
  MessageSquare,
  Tractor,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CommunityHeader } from '@/components/community/community-header';
import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_LINKABLE_ASSETS,
  COMMUNITY_SAMPLE_PHOTOS,
  resolveCommunityImage,
} from '@/data/community-seed';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';
import { useCommunityStore } from '@/stores/use-community-store';

type CreateModalKind = 'category' | 'photo' | 'asset' | null;

function createPostStyles(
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
    modeRow: {
      flexDirection: 'row' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    modeCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: AGROCHORD_RADII.lg + 2,
      borderCurve: 'continuous' as const,
      borderWidth: 1.5,
      borderColor: colors.border,
      paddingVertical: AGROCHORD_SPACING.md,
      paddingHorizontal: AGROCHORD_SPACING.sm,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: AGROCHORD_SPACING.xs + 2,
    },
    modeCardActive: {
      backgroundColor: isDark ? colors.surfaceSecondary : colors.primarySoft,
      borderColor: colors.primary,
    },
    modeIconCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: isDark ? colors.surfaceElevated : colors.background,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    modeIconCircleActive: {
      backgroundColor: colors.primary,
    },
    modeLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textSecondary,
      textAlign: 'center' as const,
    },
    modeLabelActive: {
      color: colors.textPrimary,
    },
    fieldGroup: {
      gap: 6,
    },
    fieldLabelRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 6,
    },
    fieldLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    optionalLabel: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 20,
      color: colors.textSecondary,
    },
    bodyInput: {
      minHeight: 120,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      padding: AGROCHORD_SPACING.md,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      color: colors.textPrimary,
      textAlignVertical: 'top' as const,
    },
    selectorRow: {
      height: 52,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      paddingHorizontal: AGROCHORD_SPACING.md,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    selectorLeft: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    selectorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.textPrimary,
    },
    selectorPlaceholder: {
      color: colors.textSecondary,
    },
    photoDropBox: {
      height: 92,
      borderRadius: AGROCHORD_RADII.lg,
      borderWidth: 1.5,
      borderStyle: 'dashed' as const,
      borderColor: isDark ? colors.border : '#BBD0AC',
      backgroundColor: isDark ? colors.surface : colors.surfaceElevated,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: 6,
    },
    photoDropText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm + 1,
      lineHeight: 20,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    selectedPhotoCard: {
      borderRadius: AGROCHORD_RADII.lg,
      overflow: 'hidden' as const,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    selectedPhotoImage: {
      width: '100%' as const,
      height: 168,
    },
    removePhotoButton: {
      position: 'absolute' as const,
      top: AGROCHORD_SPACING.xs,
      right: AGROCHORD_SPACING.xs,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: 'rgba(9, 20, 14, 0.72)',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs + 1,
      lineHeight: 18,
      color: colors.error,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
    },
    footerWrap: {
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingTop: AGROCHORD_SPACING.xs,
      paddingBottom: AGROCHORD_SPACING.sm,
      backgroundColor: colors.background,
    },
    publishButton: {
      height: 52,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    publishButtonText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnPrimary,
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
      gap: AGROCHORD_SPACING.sm,
    },
    modalHeader: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      marginBottom: AGROCHORD_SPACING.xxs,
    },
    modalTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.lg + 1,
      lineHeight: 26,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
    },
    optionItem: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      borderRadius: AGROCHORD_RADII.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: isDark ? colors.surfaceSecondary : colors.background,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      gap: AGROCHORD_SPACING.sm,
    },
    optionItemActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    optionLeft: {
      flex: 1,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: AGROCHORD_SPACING.sm,
    },
    optionThumb: {
      width: 38,
      height: 38,
      borderRadius: AGROCHORD_RADII.sm,
    },
    optionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 21,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textPrimary,
    },
    clearOptionText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
      lineHeight: 19,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.semibold,
      color: colors.textSecondary,
      textAlign: 'center' as const,
      paddingVertical: AGROCHORD_SPACING.xs,
    },
  };
}

export default function CreateCommunityPostScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createPostStyles);

  const createPost = useCommunityStore((state) => state.createPost);

  const [postKind, setPostKind] = useState<CommunityPostKind>('update');
  const [bodyText, setBodyText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );
  const [selectedImageKey, setSelectedImageKey] = useState<
    CommunityImageKey | undefined
  >(undefined);
  const [selectedAsset, setSelectedAsset] = useState<
    CommunityLinkedAsset | undefined
  >(undefined);
  const [activeModal, setActiveModal] = useState<CreateModalKind>(null);
  const [validationError, setValidationError] = useState('');

  const handlePublish = () => {
    if (bodyText.trim().length < 6) {
      setValidationError(
        postKind === 'question'
          ? 'Please enter a clear question (at least 6 characters).'
          : 'Please write at least 6 characters for your update.',
      );
      return;
    }

    setValidationError('');
    createPost({
      kind: postKind,
      body: bodyText,
      category: selectedCategory,
      imageKey: selectedImageKey,
      linkedAsset: selectedAsset,
    });
    router.back();
  };

  return (
    <View style={styles.screenContainer}>
      <CommunityHeader title="Create Post" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.modeRow}>
            <Pressable
              onPress={() => setPostKind('update')}
              style={[
                styles.modeCard,
                postKind === 'update' ? styles.modeCardActive : null,
              ]}
            >
              <View
                style={[
                  styles.modeIconCircle,
                  postKind === 'update' ? styles.modeIconCircleActive : null,
                ]}
              >
                <MessageSquare
                  color={
                    postKind === 'update'
                      ? colors.textOnPrimary
                      : colors.textSecondary
                  }
                  size={20}
                  strokeWidth={2}
                />
              </View>
              <Text
                style={[
                  styles.modeLabel,
                  postKind === 'update' ? styles.modeLabelActive : null,
                ]}
              >
                Share an update
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setPostKind('question')}
              style={[
                styles.modeCard,
                postKind === 'question' ? styles.modeCardActive : null,
              ]}
            >
              <View
                style={[
                  styles.modeIconCircle,
                  postKind === 'question' ? styles.modeIconCircleActive : null,
                ]}
              >
                <CircleHelp
                  color={
                    postKind === 'question'
                      ? colors.textOnPrimary
                      : colors.textSecondary
                  }
                  size={20}
                  strokeWidth={2}
                />
              </View>
              <Text
                style={[
                  styles.modeLabel,
                  postKind === 'question' ? styles.modeLabelActive : null,
                ]}
              >
                Ask a question
              </Text>
            </Pressable>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
              {postKind === 'question' ? 'Your question' : 'Your update'}
            </Text>
            <TextInput
              value={bodyText}
              onChangeText={(value) => {
                setBodyText(value);
                if (validationError) {
                  setValidationError('');
                }
              }}
              multiline
              placeholder={
                postKind === 'question'
                  ? 'Ask farmers or experts about harvest timing, feed, or holdings...'
                  : 'Share your experience, tip or insight...'
              }
              placeholderTextColor={colors.textMuted}
              style={styles.bodyInput}
            />
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabelRow}>
              <Text style={styles.fieldLabel}>Category</Text>
              <Text style={styles.optionalLabel}>(Optional)</Text>
            </View>
            <Pressable
              onPress={() => setActiveModal('category')}
              style={styles.selectorRow}
            >
              <View style={styles.selectorLeft}>
                <Leaf color={colors.textPrimary} size={19} strokeWidth={2} />
                <Text
                  style={[
                    styles.selectorText,
                    !selectedCategory ? styles.selectorPlaceholder : null,
                  ]}
                >
                  {selectedCategory ?? 'Select category'}
                </Text>
              </View>
              <ChevronDown color={colors.textSecondary} size={19} />
            </Pressable>
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabelRow}>
              <Text style={styles.fieldLabel}>Attach photo</Text>
              <Text style={styles.optionalLabel}>(Optional)</Text>
            </View>
            {selectedImageKey ? (
              <View style={styles.selectedPhotoCard}>
                <Image
                  source={resolveCommunityImage(selectedImageKey)}
                  style={styles.selectedPhotoImage}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
                <Pressable
                  onPress={() => setSelectedImageKey(undefined)}
                  style={styles.removePhotoButton}
                  accessibilityLabel="Remove attached photo"
                >
                  <X color="#FFFFFF" size={16} strokeWidth={2.4} />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => setActiveModal('photo')}
                style={styles.photoDropBox}
              >
                <ImagePlus
                  color={colors.textPrimary}
                  size={24}
                  strokeWidth={2}
                />
                <Text style={styles.photoDropText}>Add photo</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabelRow}>
              <Text style={styles.fieldLabel}>Associate with an asset</Text>
              <Text style={styles.optionalLabel}>(Optional)</Text>
            </View>
            <Pressable
              onPress={() => setActiveModal('asset')}
              style={styles.selectorRow}
            >
              <View style={styles.selectorLeft}>
                <Tractor color={colors.textPrimary} size={19} strokeWidth={2} />
                <Text
                  style={[
                    styles.selectorText,
                    !selectedAsset ? styles.selectorPlaceholder : null,
                  ]}
                >
                  {selectedAsset ? selectedAsset.name : 'Select asset'}
                </Text>
              </View>
              <ChevronDown color={colors.textSecondary} size={19} />
            </Pressable>
          </View>

          {validationError ? (
            <Text style={styles.errorText}>{validationError}</Text>
          ) : null}
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.footerWrap}>
          <Pressable
            onPress={handlePublish}
            accessibilityRole="button"
            accessibilityLabel="Publish"
            style={({ pressed }) => [
              styles.publishButton,
              pressed ? { opacity: 0.88 } : null,
            ]}
          >
            <Text style={styles.publishButtonText}>Publish</Text>
          </Pressable>
        </SafeAreaView>
      </KeyboardAvoidingView>

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeModal === 'category'
                  ? 'Select Category'
                  : activeModal === 'photo'
                    ? 'Choose Farm Photo'
                    : 'Associate Market Asset'}
              </Text>
              <Pressable
                onPress={() => setActiveModal(null)}
                hitSlop={8}
                accessibilityLabel="Close selector"
              >
                <X color={colors.textSecondary} size={22} />
              </Pressable>
            </View>

            {activeModal === 'category'
              ? COMMUNITY_CATEGORIES.map((categoryName) => {
                  const selected = selectedCategory === categoryName;
                  return (
                    <Pressable
                      key={categoryName}
                      onPress={() => {
                        setSelectedCategory(categoryName);
                        setActiveModal(null);
                      }}
                      style={[
                        styles.optionItem,
                        selected ? styles.optionItemActive : null,
                      ]}
                    >
                      <Text style={styles.optionText}>{categoryName}</Text>
                      {selected ? (
                        <Check color={colors.success} size={18} strokeWidth={2.5} />
                      ) : null}
                    </Pressable>
                  );
                })
              : null}

            {activeModal === 'photo'
              ? COMMUNITY_SAMPLE_PHOTOS.map((photoOption) => {
                  const selected = selectedImageKey === photoOption.imageKey;
                  return (
                    <Pressable
                      key={photoOption.imageKey}
                      onPress={() => {
                        setSelectedImageKey(photoOption.imageKey);
                        setActiveModal(null);
                      }}
                      style={[
                        styles.optionItem,
                        selected ? styles.optionItemActive : null,
                      ]}
                    >
                      <View style={styles.optionLeft}>
                        <Image
                          source={resolveCommunityImage(photoOption.imageKey)}
                          style={styles.optionThumb}
                          contentFit="cover"
                          cachePolicy="memory-disk"
                        />
                        <Text style={styles.optionText}>
                          {photoOption.label}
                        </Text>
                      </View>
                      {selected ? (
                        <Check color={colors.success} size={18} strokeWidth={2.5} />
                      ) : null}
                    </Pressable>
                  );
                })
              : null}

            {activeModal === 'asset'
              ? COMMUNITY_LINKABLE_ASSETS.map((assetOption) => {
                  const selected =
                    selectedAsset?.assetId === assetOption.assetId;
                  return (
                    <Pressable
                      key={assetOption.assetId}
                      onPress={() => {
                        setSelectedAsset(assetOption);
                        setActiveModal(null);
                      }}
                      style={[
                        styles.optionItem,
                        selected ? styles.optionItemActive : null,
                      ]}
                    >
                      <View style={styles.optionLeft}>
                        <Image
                          source={resolveCommunityImage(assetOption.imageKey)}
                          style={styles.optionThumb}
                          contentFit="cover"
                          cachePolicy="memory-disk"
                        />
                        <Text style={styles.optionText}>{assetOption.name}</Text>
                      </View>
                      {selected ? (
                        <Check color={colors.success} size={18} strokeWidth={2.5} />
                      ) : null}
                    </Pressable>
                  );
                })
              : null}

            <Pressable
              onPress={() => {
                if (activeModal === 'category') {
                  setSelectedCategory(undefined);
                } else if (activeModal === 'photo') {
                  setSelectedImageKey(undefined);
                } else if (activeModal === 'asset') {
                  setSelectedAsset(undefined);
                }
                setActiveModal(null);
              }}
            >
              <Text style={styles.clearOptionText}>Clear selection</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
