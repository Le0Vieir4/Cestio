import type { AndroidSymbol } from 'expo-symbols';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View,
  type KeyboardTypeOptions } from 'react-native';

import { ShoppingIcon } from '@/components/shopping-icon';
import { Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Screen({ children }: { children: ReactNode }) {
  const colors = useTheme();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{ padding: Spacing.five, paddingBottom: Spacing.eight, gap: Spacing.four, flexGrow: 1 }}>
      {children}
    </ScrollView>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  const colors = useTheme();
  return <Text accessibilityRole="header" style={{ ...Typography.sectionHeading, color: colors.textPrimary }}>{children}</Text>;
}

export function Body({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  const colors = useTheme();
  return <Text style={{ ...Typography.body, color: muted ? colors.textSecondary : colors.textPrimary }}>{children}</Text>;
}

export function ActionButton({ label, onPress, disabled = false, secondary = false, busy = false,
  testID, icon }: { label: string; onPress: () => void; disabled?: boolean; secondary?: boolean; busy?: boolean; testID?: string; icon?: AndroidSymbol }) {
  const colors = useTheme();
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => ({ minHeight: 52, borderRadius: 12, borderCurve: 'continuous',
        backgroundColor: secondary ? colors.surface : colors.actionPrimary,
        borderWidth: secondary ? 1 : 0, borderColor: colors.borderStrong,
        opacity: disabled || busy ? 0.5 : pressed ? 0.8 : 1,
        alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.four })}>
      {busy ? <ActivityIndicator color={secondary ? colors.actionPrimary : colors.onActionPrimary} /> :
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
          {icon && <ShoppingIcon name={icon} color={secondary ? colors.textPrimary : colors.onActionPrimary} />}
          <Text style={{ ...Typography.body, flexShrink: 1, fontWeight: '600', textAlign: 'center',
            color: secondary ? colors.textPrimary : colors.onActionPrimary }}>{label}</Text>
        </View>}
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, multiline = false,
  testID }: { label: string; value: string; onChangeText: (value: string) => void;
  placeholder?: string; keyboardType?: KeyboardTypeOptions; multiline?: boolean; testID?: string }) {
  const colors = useTheme();
  return (
    <View style={{ gap: Spacing.two }}>
      <Text style={{ ...Typography.label, color: colors.textPrimary }}>{label}</Text>
      <TextInput testID={testID} accessibilityRole="text" accessibilityLabel={label}
        accessibilityHint={placeholder ? `Exemplo: ${placeholder}` : undefined}
        value={value} onChangeText={onChangeText}
        placeholder={placeholder} placeholderTextColor={colors.textSecondary} keyboardType={keyboardType}
        multiline={multiline} selectionColor={colors.actionPrimary}
        style={{ minHeight: 52, maxHeight: multiline ? 136 : undefined, paddingHorizontal: Spacing.four,
          paddingVertical: Spacing.three, borderWidth: 1, borderColor: colors.borderStrong,
          borderRadius: 12, borderCurve: 'continuous', backgroundColor: colors.surface,
          color: colors.textPrimary, fontSize: 16, textAlignVertical: multiline ? 'top' : 'center' }} />
    </View>
  );
}

export function Choices<T extends string>({ options, value, onChange, label, testIDPrefix }:
  { options: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void;
    label: string; testIDPrefix?: string }) {
  const colors = useTheme();
  return (
    <View style={{ gap: Spacing.two }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={{ ...Typography.label, color: colors.textPrimary }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
        {options.map((option) => (
          <Pressable key={option.value} testID={testIDPrefix ? `${testIDPrefix}-${option.value}` : undefined}
            accessibilityRole="radio" accessibilityState={{ selected: value === option.value }}
            accessibilityLabel={option.label} onPress={() => onChange(option.value)}
            style={{ minHeight: 48, minWidth: 48, paddingHorizontal: Spacing.four, justifyContent: 'center',
              borderRadius: 24, borderWidth: 1, borderColor: colors.borderStrong,
              backgroundColor: value === option.value ? colors.surfaceSubtle : colors.surface }}>
            <Text style={{ ...Typography.label, color: colors.textPrimary, fontWeight: value === option.value ? '700' : '500' }}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const colors = useTheme();
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ padding: Spacing.four, gap: Spacing.two,
      borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.error }}>
      <Text selectable style={{ ...Typography.body, color: colors.error }}>{message}</Text>
      {onRetry && <ActionButton label="Tentar novamente" secondary onPress={onRetry} />}
    </View>
  );
}

export function LoadingScreen() {
  const colors = useTheme();
  return <Screen><ActivityIndicator accessibilityLabel="Carregando" color={colors.actionPrimary} /></Screen>;
}

export function Section({ children }: { children: ReactNode }) {
  const colors = useTheme();
  return <View style={{ backgroundColor: colors.surface, borderRadius: 16, borderCurve: 'continuous',
    padding: Spacing.four, gap: Spacing.three }}>{children}</View>;
}

export function Divider() {
  const colors = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.borderSubtle }} />;
}
