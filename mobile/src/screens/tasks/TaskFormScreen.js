import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, Pressable, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import ScreenContainer from '../../components/ScreenContainer';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import InlineMessage from '../../components/InlineMessage';
import { useTaskStore } from '../../store/taskStore';
import { colors, radius, spacing } from '../../theme';

const priorities = ['low', 'medium', 'high'];

export default function TaskFormScreen({ route, navigation }) {
  const mode = route.params?.mode || 'create';
  const task = route.params?.task;
  const createTask = useTaskStore((state) => state.createTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const isSaving = useTaskStore((state) => state.isSaving);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.due_at ? new Date(task.due_at) : null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setError('');
    const cleanTitle = title.trim();
    if (!cleanTitle) return setError('Enter a task title.');
    if (cleanTitle.length > 120) return setError('Task title cannot exceed 120 characters.');
    if (description.trim().length > 1000) return setError('Description cannot exceed 1000 characters.');

    const payload = {
      title: cleanTitle,
      description: description.trim(),
      priority,
      dueAt: dueDate ? dueDate.toISOString() : null
    };
    try {
      if (mode === 'edit' && task?.id) {
        await updateTask(task.id, payload);
      } else {
        await createTask(payload);
      }
      navigation.goBack();
    } catch (requestError) {
      setError(requestError.userMessage || 'Unable to save this task. Please try again.');
    }
  };

  return (
    <ScreenContainer style={styles.screen}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{mode === 'edit' ? 'Update task' : 'Create a task'}</Text>
          <Text style={styles.subtitle}>Keep the details clear and easy to act on.</Text>
          <View style={styles.form}>
            <InlineMessage message={error} />
            <TextField label="Task title" value={title} onChangeText={setTitle} placeholder="What needs to get done?" maxLength={120} autoCapitalize="sentences" />
            <TextField label="Description" value={description} onChangeText={setDescription} placeholder="Add useful details (optional)" multiline maxLength={1000} autoCapitalize="sentences" />
            <Text style={styles.label}>Due date</Text>
            <View style={styles.dateRow}>
              <Pressable onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
                <Text style={styles.dateButtonText}>{dueDate ? dueDate.toLocaleDateString() : 'Choose a due date'}</Text>
              </Pressable>
              {dueDate ? <Pressable onPress={() => setDueDate(null)}><Text style={styles.clearDate}>Clear</Text></Pressable> : null}
            </View>
            {showDatePicker ? (
              <DateTimePicker
                value={dueDate || new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'compact' : 'default'}
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (event.type === 'set' && selectedDate) setDueDate(selectedDate);
                }}
              />
            ) : null}
            <Text style={styles.label}>Priority</Text>
            <View style={styles.priorityRow}>
              {priorities.map((value) => (
                <Pressable key={value} onPress={() => setPriority(value)} style={[styles.priorityOption, priority === value && styles.prioritySelected]}>
                  <Text style={[styles.priorityText, priority === value && styles.prioritySelectedText]}>{value.charAt(0).toUpperCase() + value.slice(1)}</Text>
                </Pressable>
              ))}
            </View>
            <PrimaryButton title={mode === 'edit' ? 'Save changes' : 'Create task'} onPress={handleSave} loading={isSaving} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: spacing.xl },
  flex: { flex: 1 },
  content: { paddingBottom: spacing.xxl },
  title: { color: colors.text, fontSize: 27, fontWeight: '800' },
  subtitle: { color: colors.secondaryText, fontSize: 14, marginTop: 6 },
  form: { marginTop: spacing.xl },
  label: { color: colors.text, fontSize: 13, fontWeight: '700', marginBottom: 9 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  dateButton: { flex: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  dateButtonText: { color: colors.text, fontSize: 14 },
  clearDate: { color: colors.danger, fontSize: 13, fontWeight: '700' },
  priorityRow: { flexDirection: 'row', gap: 9, marginBottom: spacing.xl },
  priorityOption: { flex: 1, paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  prioritySelected: { backgroundColor: colors.infoLight, borderColor: colors.primary },
  priorityText: { color: colors.secondaryText, fontSize: 13, fontWeight: '600' },
  prioritySelectedText: { color: colors.primary, fontWeight: '800' }
});
