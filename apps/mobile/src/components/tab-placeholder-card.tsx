import { Text, View } from 'react-native';
import { themeStyles } from '@/styles/theme-styles';

interface TabPlaceholderCardProps {
  title: string;
  description: string;
  phaseLabel: string;
}

export function TabPlaceholderCard({
  title,
  description,
  phaseLabel,
}: TabPlaceholderCardProps) {
  return (
    <View style={themeStyles.card}>
      <View style={themeStyles.headerRow}>
        <Text style={themeStyles.sectionTitle}>{title}</Text>
        <View style={themeStyles.pill}>
          <Text style={themeStyles.pillText}>{phaseLabel}</Text>
        </View>
      </View>
      <Text selectable style={themeStyles.bodyText}>
        {description}
      </Text>
    </View>
  );
}

