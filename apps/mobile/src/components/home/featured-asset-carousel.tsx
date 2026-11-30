import {
  AGROCHORD_RADII,
  AGROCHORD_SPACING,
  AGROCHORD_TYPOGRAPHY,
  type AgrochordThemeColors,
} from '@agrochord/design-tokens';
import type { FeaturedSlide } from '@agrochord/types';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowRight, Star } from 'lucide-react-native';
import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { ASSET_IMAGES } from '@/constants/asset-images';
import { useAppTheme } from '@/hooks/use-app-theme';

interface FeaturedAssetCarouselProps {
  slides: readonly FeaturedSlide[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
}

const CARD_HEIGHT = 158;
const DEFAULT_CARD_WIDTH = 344;
const AUTO_SCROLL_INTERVAL_MS = 4500;

function createCarouselStyles(colors: AgrochordThemeColors, cardWidth: number) {
  return StyleSheet.create({
    wrapper: {
      position: 'relative',
    },
    scrollTrack: {
      width: cardWidth,
    },
    card: {
      width: cardWidth,
      height: CARD_HEIGHT,
      backgroundColor: colors.brandDeep,
      borderRadius: AGROCHORD_RADII.xl,
      borderCurve: 'continuous',
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      overflow: 'hidden',
      boxShadow: '0 8px 18px rgba(9, 47, 32, 0.16)',
    },
    copyColumn: {
      flex: 1,
      paddingHorizontal: AGROCHORD_SPACING.md,
      paddingVertical: AGROCHORD_SPACING.sm + 2,
      justifyContent: 'space-between',
    },
    badgePill: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.accent,
      paddingHorizontal: AGROCHORD_SPACING.sm - 2,
      paddingVertical: 3,
      borderRadius: AGROCHORD_RADII.pill,
    },
    badgeText: {
      fontSize: 11,
      lineHeight: 13,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnAccent,
    },
    textGroup: {
      gap: 2,
    },
    slideTitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.md + 1,
      lineHeight: 22,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: '#FFFFFF',
    },
    slideSubtitle: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 16,
      color: '#D5E2DA',
    },
    ctaButton: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.accent,
      paddingHorizontal: AGROCHORD_SPACING.sm + 2,
      paddingVertical: AGROCHORD_SPACING.xs - 1,
      borderRadius: AGROCHORD_RADII.pill,
    },
    ctaText: {
      fontSize: AGROCHORD_TYPOGRAPHY.sizes.xs,
      lineHeight: 15,
      fontWeight: AGROCHORD_TYPOGRAPHY.weights.bold,
      color: colors.textOnAccent,
    },
    imageFrame: {
      width: 146,
      height: CARD_HEIGHT,
      backgroundColor: colors.brandForest,
      borderLeftWidth: 3,
      borderLeftColor: colors.accent,
      borderTopLeftRadius: 82,
      borderBottomLeftRadius: 82,
      overflow: 'hidden',
    },
    slideImage: {
      width: 146,
      height: CARD_HEIGHT,
    },
    dotsOverlay: {
      position: 'absolute',
      bottom: 8,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 4,
    },
    dotPressable: {
      padding: 4,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: 'rgba(255, 255, 255, 0.4)',
    },
    dotActive: {
      width: 14,
      backgroundColor: '#FFFFFF',
    },
  });
}

export function FeaturedAssetCarousel({
  slides,
  activeIndex,
  onChangeIndex,
}: FeaturedAssetCarouselProps) {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const { colors } = useAppTheme();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [isDragging, setIsDragging] = useState(false);

  const cardWidth =
    windowWidth > 0
      ? Math.max(windowWidth - AGROCHORD_SPACING.md * 2, 280)
      : DEFAULT_CARD_WIDTH;

  const carouselStyles = useMemo(
    () => createCarouselStyles(colors, cardWidth),
    [colors, cardWidth],
  );

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1 || isDragging) {
      return;
    }

    const timerId = setTimeout(() => {
      const nextIndex = (safeIndex + 1) % slides.length;
      scrollViewRef.current?.scrollTo({
        x: nextIndex * cardWidth,
        animated: true,
      });
      onChangeIndex(nextIndex);
    }, AUTO_SCROLL_INTERVAL_MS);

    return () => {
      clearTimeout(timerId);
    };
  }, [safeIndex, slides.length, cardWidth, isDragging, onChangeIndex]);

  if (slides.length === 0) {
    return null;
  }

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    setIsDragging(false);
    const offsetX = event.nativeEvent.contentOffset.x;
    const resolvedIndex = Math.round(offsetX / cardWidth);
    const clampedIndex = Math.max(0, Math.min(resolvedIndex, slides.length - 1));
    if (clampedIndex !== safeIndex) {
      onChangeIndex(clampedIndex);
    }
  };

  const handlePressDot = (index: number) => {
    onChangeIndex(index);
    scrollViewRef.current?.scrollTo({
      x: index * cardWidth,
      animated: true,
    });
  };

  const handleNavigate = (slide: FeaturedSlide) => {
    if (slide.targetRoute === '/markets') {
      router.navigate('/markets');
      return;
    }

    router.push({
      pathname: '/hub/[feature]',
      params: { feature: 'tuesday-live' },
    });
  };

  return (
    <View style={carouselStyles.wrapper}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => setIsDragging(true)}
        onScrollEndDrag={() => setIsDragging(false)}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={carouselStyles.scrollTrack}
      >
        {slides.map((slide) => (
          <View key={slide.id} style={carouselStyles.card}>
            <View style={carouselStyles.copyColumn}>
              <View style={carouselStyles.badgePill}>
                <Star
                  color={colors.textOnAccent}
                  size={10}
                  fill={colors.textOnAccent}
                />
                <Text style={carouselStyles.badgeText}>{slide.badgeText}</Text>
              </View>

              <View style={carouselStyles.textGroup}>
                <Text style={carouselStyles.slideTitle} numberOfLines={1}>
                  {slide.title}
                </Text>
                <Text style={carouselStyles.slideSubtitle} numberOfLines={2}>
                  {slide.subtitle}
                </Text>
              </View>

              <Pressable
                onPress={() => handleNavigate(slide)}
                style={carouselStyles.ctaButton}
              >
                <Text style={carouselStyles.ctaText}>{slide.ctaLabel}</Text>
                <ArrowRight
                  color={colors.textOnAccent}
                  size={13}
                  strokeWidth={2.5}
                />
              </Pressable>
            </View>

            <View style={carouselStyles.imageFrame}>
              <Image
                source={ASSET_IMAGES[slide.imageKey]}
                style={carouselStyles.slideImage}
                contentFit="cover"
              />
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={carouselStyles.dotsOverlay}>
        {slides.map((slide, index) => {
          const isActive = index === safeIndex;
          return (
            <Pressable
              key={slide.id}
              onPress={() => handlePressDot(index)}
              style={carouselStyles.dotPressable}
              accessibilityLabel={`Show featured slide ${index + 1}`}
            >
              <View
                style={[
                  carouselStyles.dot,
                  isActive ? carouselStyles.dotActive : null,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
