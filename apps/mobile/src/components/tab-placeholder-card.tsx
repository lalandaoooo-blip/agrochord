import { Text, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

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
  const { styles } = useAppTheme();

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{phaseLabel}</Text>
        </View>
      </View>
      <Text selectable style={styles.bodyText}>
        {description}
      </Text>
    </View>
  );
}
