import { AGROCHORD_RADII, type AgrochordThemeColors } from '@agrochord/design-tokens';
import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Animated, Easing, View } from 'react-native';
import { resolveShopImage } from '@/data/shop-catalog';
import type { FlyingCartToken, ShopViewRef } from '@/hooks/use-fly-to-cart';
import { useThemedStyles } from '@/hooks/use-app-theme';

interface FlyToCartOverlayProps {
  overlayRef: RefObject<ShopViewRef | null>;
  tokens: readonly FlyingCartToken[];
  onTokenFinish: (tokenId: string) => void;
}

const TOKEN_SIZE = 62;
const PROGRESS_STEPS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

function createOverlayStyles(colors: AgrochordThemeColors) {
  return {
    layer: {
      position: 'absolute' as const,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 60,
      elevation: 60,
    },
    tokenWrap: {
      position: 'absolute' as const,
      width: TOKEN_SIZE,
      height: TOKEN_SIZE,
      borderRadius: AGROCHORD_RADII.md,
      overflow: 'hidden' as const,
      borderWidth: 2,
      borderColor: colors.accent,
      backgroundColor: colors.surface,
      boxShadow: '0 8px 18px rgba(9, 47, 32, 0.28)',
    },
    tokenImage: {
      width: TOKEN_SIZE,
      height: TOKEN_SIZE,
    },
  };
}

interface AnimatedTokenItemProps {
  token: FlyingCartToken;
  onFinish: (tokenId: string) => void;
}

function AnimatedFlyingToken({ token, onFinish }: AnimatedTokenItemProps) {
  const styles = useThemedStyles(createOverlayStyles);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 850,
      easing: Easing.bezier(0.22, 0.72, 0.25, 1),
      useNativeDriver: true,
    }).start(() => {
      onFinish(token.id);
    });
  }, [onFinish, progress, token.id]);

  const { translateXOutput, translateYOutput } = useMemo(() => {
    const deltaX = token.endX - token.startX;
    const deltaY = token.endY - token.startY;
    const arcLift = 105;

    return {
      translateXOutput: PROGRESS_STEPS.map((stepValue) => deltaX * stepValue),
      translateYOutput: PROGRESS_STEPS.map(
        (stepValue) =>
          deltaY * stepValue - Math.sin(stepValue * Math.PI) * arcLift,
      ),
    };
  }, [token.endX, token.endY, token.startX, token.startY]);

  const translateX = progress.interpolate({
    inputRange: PROGRESS_STEPS,
    outputRange: translateXOutput,
  });

  const translateY = progress.interpolate({
    inputRange: PROGRESS_STEPS,
    outputRange: translateYOutput,
  });

  const tokenScale = progress.interpolate({
    inputRange: [0, 0.22, 0.72, 1],
    outputRange: [1.04, 1.18, 0.76, 0.3],
  });

  const tokenOpacity = progress.interpolate({
    inputRange: [0, 0.78, 0.94, 1],
    outputRange: [1, 1, 0.85, 0.15],
  });

  return (
    <Animated.View
      style={[
        styles.tokenWrap,
        {
          left: token.startX - TOKEN_SIZE / 2,
          top: token.startY - TOKEN_SIZE / 2,
          opacity: tokenOpacity,
          transform: [
            { translateX },
            { translateY },
            { scale: tokenScale },
          ],
        },
      ]}
    >
      <Image
        source={resolveShopImage(token.imageKey)}
        style={styles.tokenImage}
        contentFit="cover"
      />
    </Animated.View>
  );
}

export function FlyToCartOverlay({
  overlayRef,
  tokens,
  onTokenFinish,
}: FlyToCartOverlayProps) {
  const styles = useThemedStyles(createOverlayStyles);

  return (
    <View
      ref={overlayRef}
      collapsable={false}
      pointerEvents="none"
      style={styles.layer}
    >
      {tokens.map((token) => (
        <AnimatedFlyingToken
          key={token.id}
          token={token}
          onFinish={onTokenFinish}
        />
      ))}
    </View>
  );
}
