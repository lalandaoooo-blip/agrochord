import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { themeStyles } from '@/styles/theme-styles';

interface ScreenShellProps {
  children: ReactNode;
  header?: ReactNode;
}

export function ScreenShell({ children, header }: ScreenShellProps) {
  return (
    <SafeAreaView style={themeStyles.safeArea} edges={['top']}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={themeStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {header ? <View>{header}</View> : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

