import React, { useCallback } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import PrimaryButton from '../../components/PrimaryButton';
import InlineMessage from '../../components/InlineMessage';
import { useTaskStore } from '../../store/taskStore';
import { colors, radius, spacing } from '../../theme';

const statusLabels = { pending: 'Pending', in_progress: 'In progress', completed: 'Completed' };

export default function TaskDetailsScreen({ route, navigation }) {
  const taskId = route.params?.taskId;
  const task = useTaskStore((state) => state.selectedTask);
  const isLoading = useTaskStore((state) => state.isLoading);
  const isSaving = useTaskStore((state) => state.isSaving);
  const error = useTaskStore((state) => state.error);
  const fetchTask = useTaskStore((state) => state.fetchTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);

  useFocusEffect(useCallback(() => {
    fetchTask(taskId);
  }, [fetchTask, taskId]));

  const confirmDelete = () => {
    Alert.alert('Delete task', 'This task will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await deleteTask(taskId);
          navigation.goBack();
        } catch (requestError) {
          Alert.alert('Unable to delete task', requestError.userMessage || 'Please try again.');
        }
      } }
    ]);
  };

  const changeStatus = async (status) => {
    try {
      await updateTask(taskId, { status });
    } catch (requestError) {
      Alert.alert('Unable to update task', requestError.userMessage || 'Please try again.');
    }
  };

  if (isLoading && !task) {
    return <ScreenContainer><ActivityIndicator style={styles.loader} size="large" color={colors.primary} /></ScreenContainer>;
  }

  if (!task || task.id !== taskId) {
    return <ScreenContainer><InlineMessage message={error || 'This task is no longer available.'} /><PrimaryButton title="Back to tasks" onPress={() => navigation.goBack()} variant="secondary" /></ScreenContainer>;
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>TASK DETAILS</Text>
        <Text style={styles.title}>{task.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.status}>{statusLabels[task.status]}</Text>
          <Text style={styles.priority}>{task.priority.toUpperCase()} PRIORITY</Text>
        </View>
        <View style={styles.detailCard}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{task.description || 'No description provided.'}</Text>
          <View style={styles.divider} />
          <Text style={styles.metaLabel}>Due date</Text>
          <Text style={styles.metaValue}>{task.due_at ? new Date(task.due_at).toLocaleString() : 'No due date'}</Text>
          <Text style={styles.metaLabel}>Created</Text>
          <Text style={styles.metaValue}>{new Date(task.created_at).toLocaleDateString()}</Text>
        </View>
        <Text style={styles.sectionTitle}>Update status</Text>
        <View style={styles.statusButtons}>
          {[
            { value: 'pending', label: 'Pending' },
            { value: 'in_progress', label: 'In progress' },
            { value: 'completed', label: 'Completed' }
          ].map((item) => (
            <Pressable key={item.value} accessibilityRole="button" onPress={() => changeStatus(item.value)} style={[styles.statusButton, task.status === item.value && styles.selectedStatus]}>
              <Text style={[styles.statusButtonText, task.status === item.value && styles.selectedStatusText]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
        <PrimaryButton title="Edit task" onPress={() => navigation.navigate('TaskForm', { mode: 'edit', task })} />
        <View style={styles.deleteButton}><PrimaryButton title="Delete task" onPress={confirmDelete} loading={isSaving} variant="danger" /></View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  loader: { marginTop: 80 },
  eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.3, fontWeight: '800', marginTop: spacing.sm },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 9, lineHeight: 35 },
  metaRow: { flexDirection: 'row', gap: 10, marginTop: spacing.md, marginBottom: spacing.xl },
  status: { color: colors.primary, fontSize: 12, fontWeight: '700', backgroundColor: colors.infoLight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  priority: { color: colors.warning, fontSize: 12, fontWeight: '700', backgroundColor: colors.warningLight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  detailCard: { padding: spacing.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, marginBottom: spacing.xl },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: spacing.md },
  description: { color: colors.secondaryText, fontSize: 14, lineHeight: 22 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.lg },
  metaLabel: { color: colors.secondaryText, fontSize: 11, fontWeight: '600', marginTop: 8 },
  metaValue: { color: colors.text, fontSize: 13, marginTop: 4 },
  statusButtons: { flexDirection: 'row', gap: 7, marginBottom: spacing.xl },
  statusButton: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, minHeight: 44, paddingHorizontal: 3 },
  statusButtonText: { color: colors.secondaryText, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  selectedStatus: { backgroundColor: colors.infoLight, borderColor: colors.primary },
  selectedStatusText: { color: colors.primary },
  deleteButton: { marginTop: spacing.md }
});
