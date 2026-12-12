import React, { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import PrimaryButton from '../../components/PrimaryButton';
import StatCard from '../../components/StatCard';
import TaskCard from '../../components/TaskCard';
import InlineMessage from '../../components/InlineMessage';
import { useAuthStore } from '../../store/authStore';
import { useTaskStore } from '../../store/taskStore';
import { colors, spacing } from '../../theme';

export default function DashboardScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const summary = useTaskStore((state) => state.summary);
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const fetchSummary = useTaskStore((state) => state.fetchSummary);

  const loadDashboard = useCallback(() => {
    fetchSummary();
    fetchTasks({ limit: 5 });
  }, [fetchSummary, fetchTasks]);

  useFocusEffect(useCallback(() => {
    loadDashboard();
  }, [loadDashboard]));

  const openTasks = () => navigation.navigate('Tasks', { screen: 'TaskList' });
  const openCreateTask = () => navigation.navigate('Tasks', { screen: 'TaskForm', params: { mode: 'create' } });

  return (
    <ScreenContainer>
      <FlatList
        data={tasks.slice(0, 5)}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskCard task={item} onPress={() => navigation.navigate('Tasks', { screen: 'TaskDetails', params: { taskId: item.id } })} />}
        ListHeaderComponent={(
          <View>
            <View style={styles.header}>
              <View>
                <Text style={styles.eyebrow}>YOUR WORKSPACE</Text>
                <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'there'}</Text>
                <Text style={styles.subtitle}>Make today count.</Text>
              </View>
              <View style={styles.avatar}><Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</Text></View>
            </View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your progress</Text>
            </View>
            <View style={styles.statsRow}>
              <StatCard label="Total tasks" value={summary.total} />
              <StatCard label="Pending" value={summary.pending} tint="orange" />
              <StatCard label="Completed" value={summary.completed} tint="green" />
            </View>
            <View style={styles.progressCard}>
              <View style={styles.progressHeading}>
                <Text style={styles.progressTitle}>In progress</Text>
                <Text style={styles.progressValue}>{summary.in_progress}</Text>
              </View>
              <Text style={styles.progressHint}>Keep moving forward, one task at a time.</Text>
            </View>
            <PrimaryButton title="+  Add a task" onPress={openCreateTask} />
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent tasks</Text>
              <Pressable onPress={openTasks}><Text style={styles.viewAll}>View all</Text></Pressable>
            </View>
            {error ? <InlineMessage message={error} /> : null}
            {isLoading && tasks.length === 0 ? <ActivityIndicator style={styles.loader} color={colors.primary} /> : null}
          </View>
        )}
        ListEmptyComponent={!isLoading ? <Text style={styles.empty}>No tasks yet. Add your first task to get started.</Text> : null}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadDashboard} tintColor={colors.primary} />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: spacing.xl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.4, fontWeight: '800' },
  greeting: { color: colors.text, fontSize: 27, fontWeight: '800', marginTop: 5 },
  subtitle: { color: colors.secondaryText, marginTop: 4, fontSize: 14 },
  avatar: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.infoLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primary, fontSize: 20, fontWeight: '800' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  progressCard: { padding: spacing.lg, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginTop: spacing.md, marginBottom: spacing.lg },
  progressHeading: { flexDirection: 'row', justifyContent: 'space-between' },
  progressTitle: { color: colors.text, fontWeight: '700', fontSize: 14 },
  progressValue: { color: colors.primary, fontWeight: '800', fontSize: 16 },
  progressHint: { color: colors.secondaryText, marginTop: 5, fontSize: 12 },
  viewAll: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  loader: { marginVertical: 24 },
  empty: { color: colors.secondaryText, textAlign: 'center', paddingVertical: 24, lineHeight: 20 }
});
