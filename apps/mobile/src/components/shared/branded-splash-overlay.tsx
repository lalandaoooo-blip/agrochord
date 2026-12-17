import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Defs, Path, Pattern, Rect, Svg } from 'react-native-svg';
import { AgrochordLogoSvg } from '@/components/shared/agrochord-logo-svg';

interface BrandedSplashOverlayProps {
  isAppReady?: boolean;
  onFinish: () => void;
}

const splashStyles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    backgroundColor: '#0F3B26',
  },
  patternLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  centerLockup: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 48,
    paddingHorizontal: 24,
  },
  brandWordmark: {
    color: '#F6F8F1',
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 22,
  },
  tagline: {
    color: '#F5B731',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginTop: 8,
  },
  footerContainer: {
    width: '100%',
  },
  sageFooter: {
    backgroundColor: '#F1F5EC',
    marginTop: -1,
    paddingTop: 2,
    alignItems: 'center',
  },
  footerCaption: {
    color: '#4A6354',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
});

export function BrandedSplashOverlay({
  isAppReady = true,
  onFinish,
}: BrandedSplashOverlayProps) {
  const insets = useSafeAreaInsets();
  const hasHiddenNativeSplash = useRef(false);
  const hasStartedFadeOutRef = useRef(false);
  const hasFinishedRef = useRef(false);
  const fadeOutAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const fadeOutFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const [isMinimumDurationElapsed, setIsMinimumDurationElapsed] =
    useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentScale = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    if (!hasHiddenNativeSplash.current) {
      hasHiddenNativeSplash.current = true;
      void SplashScreen.hideAsync().catch(() => undefined);
    }

    return () => {
      fadeOutAnimationRef.current?.stop();
      if (fadeOutFallbackTimerRef.current !== null) {
        clearTimeout(fadeOutFallbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    let holdTimeout: ReturnType<typeof setTimeout> | undefined;

    const entranceAnimation = Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
      Animated.timing(contentScale, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
    ]);

    entranceAnimation.start(() => {
      if (!isMounted) {
        return;
      }

      holdTimeout = setTimeout(() => {
        if (isMounted) {
          setIsMinimumDurationElapsed(true);
        }
      }, 950);
    });

    return () => {
      isMounted = false;
      entranceAnimation.stop();
      if (holdTimeout !== undefined) {
        clearTimeout(holdTimeout);
      }
    };
  }, [contentOpacity, contentScale]);

  useEffect(() => {
    const failsafeTimer = setTimeout(() => {
      setIsMinimumDurationElapsed(true);
    }, 1500);

    return () => {
      clearTimeout(failsafeTimer);
    };
  }, []);

  useEffect(() => {
    if (
      !isMinimumDurationElapsed ||
      !isAppReady ||
      hasStartedFadeOutRef.current
    ) {
      return;
    }

    hasStartedFadeOutRef.current = true;
    setIsFadingOut(true);

    const completeSplash = () => {
      if (hasFinishedRef.current) {
        return;
      }
      hasFinishedRef.current = true;
      if (fadeOutFallbackTimerRef.current !== null) {
        clearTimeout(fadeOutFallbackTimerRef.current);
        fadeOutFallbackTimerRef.current = null;
      }
      onFinishRef.current();
    };

    const fadeOutAnimation = Animated.timing(overlayOpacity, {
      toValue: 0,
      duration: 360,
      useNativeDriver: true,
    });
    fadeOutAnimationRef.current = fadeOutAnimation;

    fadeOutFallbackTimerRef.current = setTimeout(completeSplash, 500);

    fadeOutAnimation.start(() => {
      completeSplash();
    });
  }, [isAppReady, isMinimumDurationElapsed, overlayOpacity]);

  function handleContainerLayout() {
    if (hasHiddenNativeSplash.current) {
      return;
    }
    hasHiddenNativeSplash.current = true;
    void SplashScreen.hideAsync().catch(() => undefined);
  }

  return (
    <Animated.View
      onLayout={handleContainerLayout}
      pointerEvents={isFadingOut ? 'none' : 'auto'}
      style={[splashStyles.overlay, { opacity: overlayOpacity }]}
    >
      <StatusBar style="light" />

      <View style={splashStyles.patternLayer} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern
              id="agrochordSplashPattern"
              patternUnits="userSpaceOnUse"
              width={48}
              height={48}
            >
              <Path
                d="M 20 8 L 28 8 M 24 4 L 24 12"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={0.075}
                strokeWidth={1.3}
                strokeLinecap="round"
              />
              <Path
                d="M 5 5 L 11 11 M 11 5 L 5 11"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={0.075}
                strokeWidth={1.2}
                strokeLinecap="round"
              />
              <Circle
                cx={12}
                cy={32}
                r={2.2}
                fill="#FFFFFF"
                fillOpacity={0.075}
              />
              <Path
                d="M 32 28 A 8 8 0 0 1 40 36"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={0.075}
                strokeWidth={1.3}
                strokeLinecap="round"
              />
            </Pattern>
          </Defs>
          <Rect
            width="100%"
            height="100%"
            fill="url(#agrochordSplashPattern)"
          />
        </Svg>
      </View>

      <Animated.View
        style={[
          splashStyles.centerLockup,
          {
            opacity: contentOpacity,
            transform: [{ scale: contentScale }],
          },
        ]}
      >
        <AgrochordLogoSvg size={86} />
        <Text style={splashStyles.brandWordmark}>Agrochord</Text>
        <Text style={splashStyles.tagline}>Grow. Trade. Prosper.</Text>
      </Animated.View>

      <View style={splashStyles.footerContainer} pointerEvents="none">
        <Svg
          width="100%"
          height={148}
          viewBox="0 0 390 160"
          preserveAspectRatio="none"
        >
          <Path
            d="M 0 40 C 80 0 200 70 390 10 L 390 160 L 0 160 Z"
            fill="#17583A"
          />
          <Path
            d="M 0 80 C 100 40 220 110 390 60 L 390 160 L 0 160 Z"
            fill="#1E6B40"
          />
          <Path
            d="M 0 120 C 120 90 250 145 390 105 L 390 160 L 0 160 Z"
            fill="#F1F5EC"
          />
        </Svg>
        <View
          style={[
            splashStyles.sageFooter,
            { paddingBottom: Math.max(insets.bottom + 14, 24) },
          ]}
        >
          <Text style={splashStyles.footerCaption}>Real farms. Real returns.</Text>
        </View>
      </View>
    </Animated.View>
  );
}
