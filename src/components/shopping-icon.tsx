import { SymbolView, type AndroidSymbol } from 'expo-symbols';

export function ShoppingIcon({ name, color, size = 22 }: { name: AndroidSymbol; color: string; size?: number }) {
  return <SymbolView name={{ android: name }} tintColor={color} size={size}
    accessible={false} importantForAccessibility="no-hide-descendants" />;
}
