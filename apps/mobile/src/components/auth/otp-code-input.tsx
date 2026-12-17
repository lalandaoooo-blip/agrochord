import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, TextInput, View } from 'react-native';
import { useThemedStyles } from '@/hooks/use-app-theme';

interface OtpCodeInputProps {
  value: string;
  onChangeValue: (nextValue: string) => void;
  length?: number;
  errorMessage?: string;
}

const DIGIT_SLOTS = [0, 1, 2, 3, 4, 5] as const;

function createOtpStyles(colors: AgrochordThemeColors) {
  return {
    wrapper: {
      gap: AGROCHORD_SPACING.xs,
    },
    rowPressable: {
      position: 'relative' as const,
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      gap: 8,
    },
    hiddenInput: {
      position: 'absolute' as const,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      opacity: 0.01,
    },
    digitBox: {
      flex: 1,
      height: 58,
      borderRadius: AGROCHORD_RADII.md + 2,
      borderCurve: 'continuous' as const,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    digitBoxFocused: {
      borderWidth: 2,
      borderColor: colors.primary,
    },
    digitBoxFilled: {
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    digitBoxError: {
      borderColor: colors.error,
    },
    digitText: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textPrimary,
      fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
    },
    blinkingCursor: {
      width: 2,
      height: 24,
      borderRadius: 1,
      backgroundColor: colors.primary,
    },
    errorText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: colors.error,
      paddingHorizontal: 4,
    },
  };
}

export function OtpCodeInput({
  value,
  onChangeValue,
  length = 6,
  errorMessage,
}: OtpCodeInputProps) {
  const styles = useThemedStyles(createOtpStyles);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [isFocused, setIsFocused] = useState(false);
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  const sanitizedValue = value.replace(/\D/g, '').slice(0, length);
  const shouldShowCursor = isFocused && sanitizedValue.length < length;

  useEffect(() => {
    if (!shouldShowCursor) {
      cursorOpacity.setValue(0);
      return;
    }

    cursorOpacity.setValue(1);
    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(cursorOpacity, {
          toValue: 0,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.delay(380),
        Animated.timing(cursorOpacity, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]),
    );

    blinkLoop.start();

    return () => {
      blinkLoop.stop();
    };
  }, [cursorOpacity, shouldShowCursor]);

  const handleChangeText = (rawText: string) => {
    const digitsOnly = rawText.replace(/\D/g, '').slice(0, length);
    onChangeValue(digitsOnly);
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={styles.rowPressable}
        accessibilityRole="button"
        accessibilityLabel="Enter 6-digit verification code"
      >
        {DIGIT_SLOTS.slice(0, length).map((slotIndex) => {
          const digitChar = sanitizedValue[slotIndex] ?? '';
          const isCurrentSlot =
            isFocused &&
            (slotIndex === sanitizedValue.length ||
              (sanitizedValue.length === length && slotIndex === length - 1));
          const showSlotCursor = isCurrentSlot && digitChar.length === 0;

          return (
            <View
              key={slotIndex}
              style={[
                styles.digitBox,
                digitChar.length > 0 ? styles.digitBoxFilled : null,
                isCurrentSlot ? styles.digitBoxFocused : null,
                errorMessage ? styles.digitBoxError : null,
              ]}
            >
              {showSlotCursor ? (
                <Animated.View
                  style={[styles.blinkingCursor, { opacity: cursorOpacity }]}
                />
              ) : (
                <Text style={styles.digitText}>{digitChar}</Text>
              )}
            </View>
          );
        })}

        <TextInput
          ref={inputRef}
          value={sanitizedValue}
          onChangeText={handleChangeText}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          maxLength={length}
          caretHidden
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={styles.hiddenInput}
        />
      </Pressable>

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}
