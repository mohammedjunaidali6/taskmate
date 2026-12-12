import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import TaskCard from '../../components/TaskCard';
import InlineMessage from '../../components/InlineMessage';
import { useTaskStore } from '../../store/taskStore';
import { colors, radius, spacing } from '../../theme';

const filters = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' }
];

export default function TaskListScreen({ navigation }) {
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const loadTasks = useCallback(() => {
    const query = { limit: 100 };
    if (status) query.status = status;
    if (search) query.q = search;
    fetchTasks(query);
  }, [fetchTasks, status, search]);

  useFocusEffect(useCallback(() => {
    loadTasks();
  }, [loadTasks]));

  const selectFilter = (value) => setStatus(value);
  const submitSearch = () => setSearch(searchInput.trim());

  return (
    <ScreenContainer>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskCard task={item} onPress={() => navigation.navigate('TaskDetails', { taskId: item.id })} />}
        ListHeaderComponent={(
          <View>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.title}>My tasks</Text>
                <Text style={styles.subtitle}>Plan it. Prioritize it. Complete it.</Text>
              </View>
              <Pressable style={styles.addIcon} onPress={() => navigation.navigate('TaskForm', { mode: 'create' })}>
                <Text style={styles.addIconText}>+</Text>
              </Pressable>
            </View>
            <View style={styles.searchRow}>
              <TextInput value={searchInput} onChangeText={setSearchInput} onSubmitEditing={submitSearch} returnKeyType="search" placeholder="Search tasks" placeholderTextColor={colors.secondaryText} style={styles.searchInput} />
              <Pressable onPress={submitSearch} style={styles.searchButton}><Text style={styles.searchButtonText}>Search</Text></Pressable>
            </View>
            <View style={styles.filterRow}>
              {filters.map((filter) => (
                <Pressable key={filter.value || 'all'} onPress={() => selectFilter(filter.value)} style={[styles.filter, status === filter.value && styles.activeFilter]}>
                  <Text style={[styles.filterText, status === filter.value && styles.activeFilterText]}>{filter.label}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.resultsRow}><Text style={styles.resultsLabel}>{tasks.length} tasks</Text><Text style={styles.resultsHint}>Tap a task to view details</Text></View>
            {error ? <InlineMessage message={error} /> : null}
            {isLoading && tasks.length === 0 ? <ActivityIndicator style={styles.loader} color={colors.primary} /> : null}
          </View>
        )}
        ListEmptyComponent={!isLoading ? <Text style={styles.empty}>No tasks found. Try another filter or create a task.</Text> : null}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadTasks} tintColor={colors.primary} />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  title: { color: colors.text, fontSize: 27, fontWeight: '800' },
  subtitle: { color: colors.secondaryText, fontSize: 13, marginTop: 5 },
  addIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  addIconText: { color: colors.surface, fontSize: 28, lineHeight: 31, fontWeight: '400' },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  searchInput: { flex: 1, minHeight: 46, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 13, color: colors.text },
  searchButton: { minWidth: 76, borderRadius: radius.md, backgroundColor: colors.infoLight, alignItems: 'center', justifyContent: 'center' },
  searchButtonText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  filter: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  activeFilter: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.secondaryText, fontSize: 12, fontWeight: '600' },
  activeFilterText: { color: colors.surface },
  resultsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: spacing.md },
  resultsLabel: { color: colors.text, fontSize: 13, fontWeight: '700' },
  resultsHint: { color: colors.secondaryText, fontSize: 11 },
  loader: { marginVertical: 24 },
  empty: { color: colors.secondaryText, textAlign: 'center', paddingVertical: 30, lineHeight: 21 }
});
