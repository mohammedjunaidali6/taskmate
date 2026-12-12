import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';

export default function InlineMessage({ message, type = 'error' }) {
  if (!message) return null;
  return (
    <View style={[styles.container, type === 'success' && styles.success]}>
      <Text style={[styles.text, type === 'success' && styles.successText]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: radius.sm, backgroundColor: colors.dangerLight, marginBottom: 14 },
  success: { backgroundColor: colors.successLight },
  text: { color: colors.danger, fontSize: 13, lineHeight: 18 },
  successText: { color: colors.success }
});
