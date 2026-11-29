import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/hooks/use-app-theme';

interface ScreenShellProps {
  children: ReactNode;
  header?: ReactNode;
}

export function ScreenShell({ children, header }: ScreenShellProps) {
  const { styles } = useAppTheme();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {header ? <View>{header}</View> : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
