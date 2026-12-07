import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, {
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  COMING_SOON_PHRASES,
  STROKE_RESET_PROGRESS,
} from '@/components/hub/coming-soon-pencil-data';
import { useAppTheme } from '@/hooks/use-app-theme';

const AnimatedSvgPath = Animated.createAnimatedComponent(Path);
const AnimatedSvgGroup = Animated.createAnimatedComponent(G);
const AnimatedSvgRect = Animated.createAnimatedComponent(Rect);

export const ComingSoonPencilCanvas = memo(function ComingSoonPencilCanvas() {
  const { colors, isDark } = useAppTheme();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const timelineProgress = useRef(new Animated.Value(0)).current;

  const activePhrase =
    COMING_SOON_PHRASES[phraseIndex] ?? COMING_SOON_PHRASES[0]!;

  useEffect(() => {
    timelineProgress.setValue(0);

    const phraseAnimation = Animated.timing(timelineProgress, {
      toValue: 1,
      duration: activePhrase.durationMs,
      easing: Easing.linear,
      useNativeDriver: false,
    });

    phraseAnimation.start(({ finished }) => {
      if (finished) {
        setPhraseIndex((currentIndex) =>
          (currentIndex + 1) % COMING_SOON_PHRASES.length,
        );
      }
    });

    return () => {
      phraseAnimation.stop();
    };
  }, [activePhrase.durationMs, phraseIndex, timelineProgress]);

  const rigX = useMemo(
    () =>
      timelineProgress.interpolate({
        inputRange: [...activePhrase.timeline.inputRange],
        outputRange: [...activePhrase.timeline.rigXOutput],
        extrapolate: 'clamp',
      }),
    [activePhrase, timelineProgress],
  );

  const rigY = useMemo(
    () =>
      timelineProgress.interpolate({
        inputRange: [...activePhrase.timeline.inputRange],
        outputRange: [...activePhrase.timeline.rigYOutput],
        extrapolate: 'clamp',
      }),
    [activePhrase, timelineProgress],
  );

  const rigRotation = useMemo(
    () =>
      timelineProgress.interpolate({
        inputRange: [...activePhrase.timeline.inputRange],
        outputRange: [...activePhrase.timeline.rigRotationOutput],
        extrapolate: 'clamp',
      }),
    [activePhrase, timelineProgress],
  );

  const eraseLeftX = useMemo(
    () =>
      timelineProgress.interpolate({
        inputRange: [...activePhrase.timeline.inputRange],
        outputRange: [...activePhrase.timeline.eraseLeftXOutput],
        extrapolate: 'clamp',
      }),
    [activePhrase, timelineProgress],
  );

  const eraseFeatherX = useMemo(
    () =>
      timelineProgress.interpolate({
        inputRange: [...activePhrase.timeline.inputRange],
        outputRange: [...activePhrase.timeline.eraseFeatherXOutput],
        extrapolate: 'clamp',
      }),
    [activePhrase, timelineProgress],
  );

  const strokeDashOffsets = useMemo(
    () =>
      activePhrase.strokes.map((stroke) => {
        const dashLength = stroke.totalLength + 4;
        return timelineProgress.interpolate({
          inputRange: [
            0,
            stroke.startProgress,
            stroke.endProgress,
            STROKE_RESET_PROGRESS - 0.005,
            STROKE_RESET_PROGRESS,
            1,
          ],
          outputRange: [dashLength, dashLength, 0, 0, dashLength, dashLength],
          extrapolate: 'clamp',
        });
      }),
    [activePhrase, timelineProgress],
  );

  const strokeOpacities = useMemo(
    () =>
      activePhrase.strokes.map((stroke) =>
        timelineProgress.interpolate({
          inputRange: [
            0,
            Math.max(0.001, stroke.startProgress - 0.002),
            stroke.startProgress,
            STROKE_RESET_PROGRESS - 0.005,
            STROKE_RESET_PROGRESS,
            1,
          ],
          outputRange: [0, 0, 1, 1, 0, 0],
          extrapolate: 'clamp',
        }),
      ),
    [activePhrase, timelineProgress],
  );

  const inkColor = isDark ? colors.textPrimary : '#2B2B30';
  const cuffColor = isDark ? '#1B2420' : '#2B2B30';

  return (
    <View
      style={{
        width: '100%',
        aspectRatio: 900 / 420,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 900 420"
        accessibilityLabel={`Hand with pencil writing ${activePhrase.label} and erasing it`}
      >
        <Defs>
          <LinearGradient
            id="eraseFeatherGrad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <Stop
              offset="0%"
              stopColor={colors.background}
              stopOpacity={0}
            />
            <Stop
              offset="100%"
              stopColor={colors.background}
              stopOpacity={1}
            />
          </LinearGradient>

          <LinearGradient id="skinMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#F7CFB2" />
            <Stop offset="100%" stopColor="#EAB590" />
          </LinearGradient>

          <LinearGradient id="skinShadow" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#E3A982" />
            <Stop offset="100%" stopColor="#D29269" />
          </LinearGradient>

          <LinearGradient id="ferruleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#E2E8F0" />
            <Stop offset="45%" stopColor="#CBD5E1" />
            <Stop offset="100%" stopColor="#94A3B8" />
          </LinearGradient>

          <LinearGradient id="eraserGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#F9B4C8" />
            <Stop offset="55%" stopColor="#F28AA8" />
            <Stop offset="100%" stopColor="#DF6E90" />
          </LinearGradient>
        </Defs>

        <G key={activePhrase.id}>
          {activePhrase.strokes.map((stroke, strokeIndex) => {
            const dashLength = stroke.totalLength + 4;
            const dashOffset = strokeDashOffsets[strokeIndex]!;
            const strokeOpacity = strokeOpacities[strokeIndex]!;

            return (
              <AnimatedSvgPath
                key={stroke.id}
                d={stroke.pathData}
                fill="none"
                stroke={inkColor}
                strokeWidth={6.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${dashLength} ${dashLength}`}
                strokeDashoffset={dashOffset}
                opacity={strokeOpacity}
              />
            );
          })}
        </G>

        <AnimatedSvgRect
          x={eraseFeatherX}
          y={130}
          width={22}
          height={190}
          fill="url(#eraseFeatherGrad)"
        />
        <AnimatedSvgRect
          x={eraseLeftX}
          y={130}
          width={900}
          height={190}
          fill={colors.background}
        />

        <AnimatedSvgGroup x={rigX} y={rigY} rotation={rigRotation}>
          <G>
            <Path
              d="M 78 6 C 98 12 134 20 166 44 C 182 56 188 76 174 92 C 154 114 108 104 82 82 C 62 64 56 32 66 12 Z"
              fill="url(#skinShadow)"
            />
            <Path
              d="M 64 26 C 54 32 54 47 66 53 L 94 60 C 104 62 110 52 104 42 Z"
              fill="#DFA27B"
            />
            <Path
              d="M 74 48 C 65 54 66 68 78 72 L 106 76 C 115 77 120 68 114 59 Z"
              fill="#D4956D"
            />
            <Path
              d="M 48 6 C 42 12 46 25 58 26 L 96 24 C 106 23 110 12 102 6 Z"
              fill="url(#skinMain)"
            />
          </G>

          <G>
            <Polygon points="0,0 28,-7 28,7" fill="#E8C39E" />
            <Polygon points="0,0 28,2 28,7" fill="#D5A67A" />
            <Polygon points="0,0 10.5,-2.6 10.5,2.6" fill="#2B2B30" />

            <Rect x={28} y={-7} width={120} height={4.5} fill="#FCD34D" />
            <Rect x={28} y={-2.5} width={120} height={5} fill="#F59E0B" />
            <Rect x={28} y={2.5} width={120} height={4.5} fill="#D97706" />

            <Path
              d="M 28 -7 Q 31 -4.5 28 -2.5 Q 31 0 28 2.5 Q 31 4.5 28 7"
              fill="none"
              stroke="#D97706"
              strokeWidth={0.8}
              opacity={0.6}
            />

            <Rect
              x={148}
              y={-7.2}
              width={15}
              height={14.4}
              rx={1}
              fill="url(#ferruleGrad)"
            />
            <Line
              x1={152}
              y1={-7.2}
              x2={152}
              y2={7.2}
              stroke="#64748B"
              strokeWidth={1.1}
              opacity={0.55}
            />
            <Line
              x1={158.5}
              y1={-7.2}
              x2={158.5}
              y2={7.2}
              stroke="#64748B"
              strokeWidth={1.1}
              opacity={0.55}
            />

            <Path
              d="M 163 -6.8 L 172 -6.8 C 176 -6.8 178 -4.2 178 0 C 178 4.2 176 6.8 172 6.8 L 163 6.8 Z"
              fill="url(#eraserGrad)"
            />
            <Path
              d="M 165 -4.2 L 172 -4.2 C 174 -4.2 175 -3 175 -2"
              fill="none"
              stroke="#FFF0F5"
              strokeWidth={1.4}
              strokeLinecap="round"
              opacity={0.65}
            />
          </G>

          <G>
            <Path
              d="M 96 -14 C 122 -12 152 6 176 34 C 194 55 198 78 184 96 C 166 118 126 106 102 74 C 86 52 82 14 96 -14 Z"
              fill="url(#skinMain)"
            />
            <Path
              d="M 108 -14 C 92 -20 68 -18 50 -10 C 42 -6 44 3 54 3 C 70 3 92 -1 112 2 Z"
              fill="url(#skinMain)"
            />
            <Path
              d="M 48 -6 C 51 -8 56 -8 58 -5 C 57 -2 52 -1 48 -3 Z"
              fill="#FDE8D8"
              opacity={0.85}
            />
            <Path
              d="M 118 28 C 102 18 86 2 66 -2 C 56 -4 51 5 58 12 C 70 23 86 38 106 48 Z"
              fill="#F8D2B7"
            />
            <Path
              d="M 88 26 C 96 22 105 24 112 31"
              fill="none"
              stroke="#D69A73"
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.6}
            />
            <Path
              d="M 59 1 C 63 0 67 2 67 6 C 64 8 59 7 58 4 Z"
              fill="#FDE8D8"
              opacity={0.85}
            />
            <Path
              d="M 162 46 L 198 84 L 172 110 L 138 74 Z"
              fill={cuffColor}
              opacity={0.92}
            />
          </G>
        </AnimatedSvgGroup>
      </Svg>
    </View>
  );
});
