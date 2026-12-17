import {
  AGROCHORD_PALETTE,
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
  type ResolvedTheme,
} from '@agrochord/design-tokens';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { ArrowRight } from 'lucide-react-native';
import { useCallback, useEffect, useRef } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthPrimaryButton } from '@/components/auth/auth-primary-button';
import { AgrochordLogoSvg } from '@/components/shared/agrochord-logo-svg';
import { useAppTheme, useThemedStyles } from '@/hooks/use-app-theme';

const WELCOME_VIDEO_SOURCE = require('../../assets/videos/welcome-bg.mp4');
const WELCOME_POSTER_IMAGE = require('../../assets/images/welcome-poster.jpg');

function createWelcomeStyles(
  colors: AgrochordThemeColors,
  mode: ResolvedTheme,
) {
  const isDark = mode === 'dark';

  return {
    screenContainer: {
      flex: 1,
      backgroundColor: '#0F3B26',
    },
    mediaLayer: {
      position: 'absolute' as const,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    fullBleedMedia: {
      width: '100%' as const,
      height: '100%' as const,
    },
    contentOverlay: {
      flex: 1,
      justifyContent: 'space-between' as const,
      paddingHorizontal: AGROCHORD_SPACING.lg,
    },
    brandLockup: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 10,
    },
    brandWordmark: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
      letterSpacing: -0.3,
    },
    heroBlock: {
      gap: AGROCHORD_SPACING.md,
      marginTop: AGROCHORD_SPACING.xl,
    },
    headlineGroup: {
      gap: 2,
    },
    headlineWhite: {
      fontSize: 48,
      lineHeight: 52,
      fontWeight: '800' as const,
      color: AGROCHORD_PALETTE.white,
      letterSpacing: -1.1,
    },
    headlineGold: {
      fontSize: 48,
      lineHeight: 52,
      fontWeight: '800' as const,
      color: colors.accent,
      letterSpacing: -1.1,
    },
    subtitle: {
      maxWidth: 270,
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 24,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.medium,
      color: 'rgba(246, 248, 241, 0.9)',
    },
    actionsGroup: {
      gap: AGROCHORD_SPACING.sm + 4,
    },
    loginButton: {
      height: 54,
      borderRadius: AGROCHORD_RADII.pill,
      backgroundColor: isDark
        ? 'rgba(11, 15, 13, 0.48)'
        : 'rgba(9, 47, 32, 0.34)',
      borderWidth: 1.4,
      borderColor: 'rgba(255, 255, 255, 0.75)',
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    loginText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: AGROCHORD_PALETTE.white,
    },
  };
}

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useThemedStyles(createWelcomeStyles);
  const isFocusedRef = useRef(true);

  const videoPlayer = useVideoPlayer(WELCOME_VIDEO_SOURCE, (player) => {
    player.loop = true;
    player.muted = true;
    player.audioMixingMode = 'mixWithOthers';
    player.play();
  });

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      try {
        videoPlayer.play();
      } catch {
        // Ignore if native player is releasing during unmount
      }

      return () => {
        isFocusedRef.current = false;
        try {
          videoPlayer.pause();
        } catch {
          // Ignore if native player is releasing during unmount
        }
      };
    }, [videoPlayer]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && isFocusedRef.current) {
        try {
          videoPlayer.play();
        } catch {
          // Ignore if native player is releasing
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [videoPlayer]);

  return (
    <View style={styles.screenContainer}>
      <StatusBar style="light" />

      <View style={styles.mediaLayer} pointerEvents="none">
        <Image
          source={WELCOME_POSTER_IMAGE}
          style={styles.fullBleedMedia}
          contentFit="cover"
        />

        <VideoView
          player={videoPlayer}
          style={[styles.mediaLayer, styles.fullBleedMedia]}
          contentFit="cover"
          nativeControls={false}
          allowsPictureInPicture={false}
        />

        <LinearGradient
          colors={[
            'rgba(9, 32, 21, 0.62)',
            'rgba(9, 32, 21, 0.28)',
            'rgba(9, 32, 21, 0.42)',
            'rgba(7, 24, 15, 0.86)',
          ]}
          locations={[0, 0.32, 0.62, 1]}
          style={styles.mediaLayer}
        />
      </View>

      <View
        style={[
          styles.contentOverlay,
          {
            paddingTop: Math.max(insets.top + 18, 36),
            paddingBottom: Math.max(insets.bottom + 24, 34),
          },
        ]}
      >
        <View style={styles.brandLockup}>
          <AgrochordLogoSvg size={36} />
          <Text style={styles.brandWordmark}>Agrochord</Text>
        </View>

        <View style={styles.heroBlock}>
          <View style={styles.headlineGroup}>
            <Text style={styles.headlineWhite}>Invest.</Text>
            <Text style={styles.headlineWhite}>Trade.</Text>
            <Text style={styles.headlineGold}>Grow.</Text>
          </View>

          <Text style={styles.subtitle}>
            Invest in agriculture, trade with ease, and grow your wealth.
          </Text>
        </View>

        <View style={styles.actionsGroup}>
          <AuthPrimaryButton
            label="Get Started"
            onPress={() => router.push('/(auth)/sign-up')}
            trailingIcon={
              <ArrowRight
                color={colors.textOnPrimary}
                size={19}
                strokeWidth={2.4}
              />
            }
          />

          <Pressable
            onPress={() => router.push('/(auth)/sign-in')}
            accessibilityRole="button"
            accessibilityLabel="Log In"
            style={({ pressed }) => [
              styles.loginButton,
              pressed ? { opacity: 0.82 } : null,
            ]}
          >
            <Text style={styles.loginText}>Log In</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
