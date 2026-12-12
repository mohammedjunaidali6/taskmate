import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

export default function StatCard({ label, value, tint = 'blue' }) {
  const backgroundColor = tint === 'green' ? colors.successLight : tint === 'orange' ? colors.warningLight : colors.infoLight;
  const valueColor = tint === 'green' ? colors.success : tint === 'orange' ? colors.warning : colors.primary;
  return (
    <View style={[styles.card, { backgroundColor }]}>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 92, borderRadius: radius.md, padding: spacing.md, justifyContent: 'center' },
  value: { fontSize: 25, fontWeight: '800' },
  label: { color: colors.secondaryText, fontSize: 12, marginTop: 5, fontWeight: '600' }
});
