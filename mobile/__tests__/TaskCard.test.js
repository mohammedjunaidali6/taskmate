import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import TaskCard from '../src/components/TaskCard';

const task = {
  id: 'task-1',
  title: 'Prepare release',
  description: 'Complete the mobile release checklist',
  priority: 'high',
  status: 'pending',
  due_at: null
};

describe('TaskCard', () => {
  it('shows task details and invokes its press handler', async () => {
    const onPress = jest.fn();
    await render(<TaskCard task={task} onPress={onPress} />);

    expect(screen.getByText('Prepare release')).toBeTruthy();
    expect(screen.getByText('high')).toBeTruthy();
    expect(screen.getByText('Pending')).toBeTruthy();
    expect(screen.getByText('No due date')).toBeTruthy();

    await fireEvent.press(screen.getByText('Prepare release'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
