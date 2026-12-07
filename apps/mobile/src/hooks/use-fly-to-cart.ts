import {
  useCallback,
  useRef,
  useState,
  type ComponentRef,
  type RefObject,
} from 'react';
import { Animated, type View } from 'react-native';

export type ShopViewRef = ComponentRef<typeof View>;

export interface FlyingCartToken {
  id: string;
  imageKey: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface TriggerFlyParams {
  originRef: RefObject<ShopViewRef | null>;
  imageKey: string;
  onLand: () => void;
}

function measureViewInWindow(
  viewNode: ShopViewRef | null,
): Promise<{
  pageX: number;
  pageY: number;
  width: number;
  height: number;
} | null> {
  return new Promise((resolve) => {
    if (!viewNode || typeof viewNode.measureInWindow !== 'function') {
      resolve(null);
      return;
    }
    viewNode.measureInWindow((pageX, pageY, width, height) => {
      if (width <= 0 || height <= 0) {
        resolve(null);
        return;
      }
      resolve({ pageX, pageY, width, height });
    });
  });
}

export function useFlyToCart() {
  const overlayRef = useRef<ShopViewRef | null>(null);
  const cartTargetRef = useRef<ShopViewRef | null>(null);
  const badgeScale = useRef(new Animated.Value(1)).current;
  const sequenceRef = useRef(0);
  const [flyingTokens, setFlyingTokens] = useState<FlyingCartToken[]>([]);

  const bounceCartBadge = useCallback(() => {
    badgeScale.stopAnimation();
    badgeScale.setValue(1);
    Animated.sequence([
      Animated.spring(badgeScale, {
        toValue: 1.32,
        speed: 28,
        bounciness: 10,
        useNativeDriver: true,
      }),
      Animated.spring(badgeScale, {
        toValue: 1,
        speed: 22,
        bounciness: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [badgeScale]);

  const handleTokenComplete = useCallback(
    (tokenId: string, onLand: () => void) => {
      setFlyingTokens((previousTokens) =>
        previousTokens.filter((token) => token.id !== tokenId),
      );
      onLand();
      bounceCartBadge();
    },
    [bounceCartBadge],
  );

  const triggerFlyToCart = useCallback(
    async ({ originRef, imageKey, onLand }: TriggerFlyParams) => {
      const [originRect, targetRect, overlayRect] = await Promise.all([
        measureViewInWindow(originRef.current),
        measureViewInWindow(cartTargetRef.current),
        measureViewInWindow(overlayRef.current),
      ]);

      if (!originRect || !targetRect) {
        onLand();
        bounceCartBadge();
        return;
      }

      const offsetOriginX = overlayRect ? overlayRect.pageX : 0;
      const offsetOriginY = overlayRect ? overlayRect.pageY : 0;

      const startX = originRect.pageX + originRect.width / 2 - offsetOriginX;
      const startY = originRect.pageY + originRect.height / 2 - offsetOriginY;
      const endX = targetRect.pageX + targetRect.width / 2 - offsetOriginX;
      const endY = targetRect.pageY + targetRect.height / 2 - offsetOriginY;

      sequenceRef.current += 1;
      const tokenId = `fly-token-${sequenceRef.current}-${Date.now()}`;

      setFlyingTokens((previousTokens) => [
        ...previousTokens,
        {
          id: tokenId,
          imageKey,
          startX,
          startY,
          endX,
          endY,
        },
      ]);

      const landCallback = () => handleTokenComplete(tokenId, onLand);
      callbackMapRef.current.set(tokenId, landCallback);
    },
    [bounceCartBadge, handleTokenComplete],
  );

  const callbackMapRef = useRef<Map<string, () => void>>(new Map());

  const consumeCompleteCallback = useCallback((tokenId: string) => {
    const callback = callbackMapRef.current.get(tokenId);
    if (callback) {
      callbackMapRef.current.delete(tokenId);
      callback();
    }
  }, []);

  return {
    overlayRef,
    cartTargetRef,
    badgeScale,
    flyingTokens,
    triggerFlyToCart,
    consumeCompleteCallback,
  };
}
