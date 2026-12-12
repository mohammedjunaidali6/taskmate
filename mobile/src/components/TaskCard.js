import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

const statusLabels = { pending: 'Pending', in_progress: 'In progress', completed: 'Completed' };
const priorityColors = { low: colors.success, medium: colors.warning, high: colors.danger };

export default function TaskCard({ task, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.topRow}>
        <Text numberOfLines={2} style={[styles.title, task.status === 'completed' && styles.completed]}>{task.title}</Text>
        <View style={[styles.priority, { backgroundColor: `${priorityColors[task.priority]}18` }]}>
          <Text style={[styles.priorityText, { color: priorityColors[task.priority] }]}>{task.priority}</Text>
        </View>
      </View>
      {task.description ? <Text numberOfLines={2} style={styles.description}>{task.description}</Text> : null}
      <View style={styles.bottomRow}>
        <Text style={styles.status}>{statusLabels[task.status] || task.status}</Text>
        <Text style={styles.date}>{task.due_at ? new Date(task.due_at).toLocaleDateString() : 'No due date'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  pressed: { opacity: 0.82 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '700', lineHeight: 21 },
  completed: { color: colors.secondaryText, textDecorationLine: 'line-through' },
  priority: { borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 9 },
  priorityText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  description: { color: colors.secondaryText, fontSize: 13, lineHeight: 19, marginTop: 7 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 13 },
  status: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  date: { color: colors.secondaryText, fontSize: 12 }
});
