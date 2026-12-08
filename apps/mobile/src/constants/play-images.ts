import type { PlayImageKey } from '@agrochord/types';
import type { ImageRequireSource } from 'react-native';

export const PLAY_IMAGES: Record<PlayImageKey, ImageRequireSource> = {
  'play-chicken-hero': require('../../assets/images/play/play-chicken-hero.jpg'),
  'play-goat-hero': require('../../assets/images/play/play-goat-hero.jpg'),
  'play-maize-hero': require('../../assets/images/play/play-maize-hero.jpg'),
  'play-tomato-hero': require('../../assets/images/play/play-tomato-hero.jpg'),
  'play-cattle-hero': require('../../assets/images/play/play-cattle-hero.jpg'),
  'play-farm-yard': require('../../assets/images/play/play-farm-yard.jpg'),
  'play-iso-maize': require('../../assets/images/play/play-iso-maize.jpg'),
  'play-iso-vegetables': require('../../assets/images/play/play-iso-vegetables.jpg'),
  'play-iso-cattle': require('../../assets/images/play/play-iso-cattle.jpg'),
  'play-cutout-chicken': require('../../assets/images/play/play-cutout-chicken.png'),
  'play-cutout-cattle': require('../../assets/images/play/play-cutout-cattle.png'),
  'play-cutout-maize': require('../../assets/images/play/play-cutout-maize.png'),
};
