import {
  AGROCHORD_RADII,
  AGROCHORD_TYPOGRAPHY,
} from '@agrochord/design-tokens';
import { memo, type ReactNode, useId, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  type StyleProp,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { useAppTheme } from '@/hooks/use-app-theme';

interface Play3dLevelPillProps {
  level: number;
}

export const Play3dLevelPill = memo(function Play3dLevelPill({
  level,
}: Play3dLevelPillProps) {
  const { colors } = useAppTheme();
  const gradientId = useId();

  return (
    <View
      style={{
        borderRadius: AGROCHORD_RADII.pill,
        backgroundColor: '#AE7208',
        paddingBottom: 3,
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.22)',
      }}
    >
      <View
        style={{
          borderRadius: AGROCHORD_RADII.pill,
          overflow: 'hidden',
          paddingHorizontal: 14,
          paddingVertical: 5,
          position: 'relative',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 120 40"
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#FFE57A" />
                <Stop offset="55%" stopColor="#F5BD33" />
                <Stop offset="100%" stopColor="#DE970F" />
              </LinearGradient>
            </Defs>
            <Rect width={120} height={40} fill={`url(#${gradientId})`} />
            <Rect
              x={8}
              y={2}
              width={104}
              height={11}
              rx={5.5}
              fill="#FFFFFF"
              opacity={0.34}
            />
          </Svg>
        </View>

        <Text
          style={{
            fontSize: AGROCHORD_TYPOGRAPHY.sizes.sm,
            lineHeight: 18,
            fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
            color: colors.textOnAccent,
            fontVariant: [...AGROCHORD_TYPOGRAPHY.tabularNums],
          }}
        >
          Lv.{level}
        </Text>
      </View>
    </View>
  );
});

interface Play3dButtonProps {
  onPress: () => void;
  children: ReactNode;
  variant?: 'green' | 'forest';
  height?: number;
  accessibilityLabel?: string;
}

export const Play3dButton = memo(function Play3dButton({
  onPress,
  children,
  variant = 'green',
  height = 60,
  accessibilityLabel,
}: Play3dButtonProps) {
  const { isDark } = useAppTheme();
  const faceGradientId = useId();
  const pressOffsetY = useRef(new Animated.Value(0)).current;
  const [buttonSize, setButtonSize] = useState<{ width: number; height: number }>(
    {
      width: 320,
      height,
    },
  );

  const isGreen = variant === 'green';
  const topColor = isDark
    ? '#FFE27A'
    : isGreen
      ? '#63C23E'
      : '#1B5E42';
  const midColor = isDark
    ? '#F2B932'
    : isGreen
      ? '#2F8A2B'
      : '#103D2B';
  const bottomColor = isDark
    ? '#D4920E'
    : isGreen
      ? '#1C5E1E'
      : '#092B1E';
  const lipColor = isDark ? '#9A6304' : isGreen ? '#124215' : '#061D14';

  const handlePressIn = () => {
    Animated.timing(pressOffsetY, {
      toValue: 3.5,
      duration: 65,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressOffsetY, {
      toValue: 0,
      speed: 28,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={{
        borderRadius: AGROCHORD_RADII.pill,
        backgroundColor: lipColor,
        paddingBottom: 5,
        boxShadow: isDark
          ? '0 6px 14px rgba(0, 0, 0, 0.45)'
          : '0 6px 14px rgba(16, 61, 43, 0.25)',
      }}
    >
      <Animated.View
        onLayout={(layoutEvent) => {
          const { width, height: measuredHeight } = layoutEvent.nativeEvent.layout;
          if (width > 0 && measuredHeight > 0) {
            setButtonSize({ width, height: measuredHeight });
          }
        }}
        style={{
          height,
          borderRadius: AGROCHORD_RADII.pill,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          transform: [{ translateY: pressOffsetY }],
        }}
      >
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
        >
          <Svg
            width={buttonSize.width}
            height={buttonSize.height}
            viewBox={`0 0 ${buttonSize.width} ${buttonSize.height}`}
          >
            <Defs>
              <LinearGradient
                id={faceGradientId}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={topColor} />
                <Stop offset="55%" stopColor={midColor} />
                <Stop offset="100%" stopColor={bottomColor} />
              </LinearGradient>
            </Defs>
            <Rect
              width={buttonSize.width}
              height={buttonSize.height}
              rx={buttonSize.height / 2}
              fill={`url(#${faceGradientId})`}
            />
            <Ellipse
              cx={buttonSize.width / 2}
              cy={buttonSize.height * 0.22}
              rx={buttonSize.width * 0.44}
              ry={buttonSize.height * 0.16}
              fill="#FFFFFF"
              opacity={isDark ? 0.32 : 0.22}
            />
          </Svg>
        </View>

        {children}
      </Animated.View>
    </Pressable>
  );
});

interface Play3dCardProps {
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  faceBackgroundColor?: string;
}

export const Play3dCard = memo(function Play3dCard({
  onPress,
  children,
  style,
  contentStyle,
  faceBackgroundColor,
}: Play3dCardProps) {
  const { colors, isDark } = useAppTheme();
  const pressOffsetY = useRef(new Animated.Value(0)).current;

  const lipColor = isDark ? '#060A08' : '#CBD8BE';
  const topBevelColor = isDark
    ? 'rgba(255, 255, 255, 0.12)'
    : 'rgba(255, 255, 255, 0.96)';

  const handlePressIn = () => {
    Animated.timing(pressOffsetY, {
      toValue: 3,
      duration: 60,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressOffsetY, {
      toValue: 0,
      speed: 28,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  };

  const cardFace = (
    <Animated.View
      style={[
        {
          flex: 1,
          backgroundColor: faceBackgroundColor ?? colors.surface,
          borderRadius: AGROCHORD_RADII.xl - 2,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: colors.border,
          borderTopWidth: 1.5,
          borderTopColor: topBevelColor,
          transform: [{ translateY: pressOffsetY }],
        },
        contentStyle,
      ]}
    >
      {children}
    </Animated.View>
  );

  const shellStyle: ViewStyle = {
    borderRadius: AGROCHORD_RADII.xl,
    borderCurve: 'continuous',
    backgroundColor: lipColor,
    paddingBottom: 5,
    boxShadow: isDark
      ? '0 6px 16px rgba(0, 0, 0, 0.36)'
      : '0 6px 16px rgba(16, 61, 43, 0.11)',
  };

  if (!onPress) {
    return <View style={[shellStyle, style]}>{cardFace}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[shellStyle, style]}
    >
      {cardFace}
    </Pressable>
  );
});

interface Play3dAvatarRingProps {
  active: boolean;
  size?: number;
  children: ReactNode;
}

export const Play3dAvatarRing = memo(function Play3dAvatarRing({
  active,
  size = 68,
  children,
}: Play3dAvatarRingProps) {
  const { colors, isDark } = useAppTheme();
  const ringGradientId = useId();
  const innerSize = size - 10;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <LinearGradient
              id={ringGradientId}
              x1="15%"
              y1="0%"
              x2="85%"
              y2="100%"
            >
              <Stop
                offset="0%"
                stopColor={active ? '#FFE678' : isDark ? '#32413B' : '#FFFFFF'}
              />
              <Stop
                offset="48%"
                stopColor={active ? '#7ED957' : isDark ? '#24302B' : '#DFE6DA'}
              />
              <Stop
                offset="100%"
                stopColor={active ? '#1E6B27' : isDark ? '#141B18' : '#BDC8B5'}
              />
            </LinearGradient>
          </Defs>

          <Circle
            cx={50}
            cy={52}
            r={47}
            fill={active ? '#144B1A' : isDark ? '#0B0F0D' : '#AEBAA4'}
            opacity={0.7}
          />
          <Circle cx={50} cy={49} r={47} fill={`url(#${ringGradientId})`} />
          {active ? (
            <Path
              d="M17 38 A 37 37 0 0 1 76 20"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.62}
            />
          ) : null}
          <Circle
            cx={50}
            cy={49}
            r={39}
            fill={colors.surface}
            stroke={active ? '#D9F99D' : colors.border}
            strokeWidth={1.8}
          />
        </Svg>
      </View>

      <View
        style={{
          width: innerSize,
          height: innerSize,
          borderRadius: innerSize / 2,
          overflow: 'hidden',
          backgroundColor: colors.surface,
        }}
      >
        {children}
      </View>
    </View>
  );
});
