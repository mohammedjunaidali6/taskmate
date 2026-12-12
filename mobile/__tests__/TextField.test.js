import React, { useState } from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';
import TextField from '../src/components/TextField';

function ControlledTextField({ onChangeText }) {
  const [value, setValue] = useState('');

  const handleChangeText = (nextValue) => {
    setValue(nextValue);
    onChangeText(nextValue);
  };

  return (
    <TextField
      label="Task title"
      placeholder="Enter a task"
      value={value}
      onChangeText={handleChangeText}
    />
  );
}

describe('TextField', () => {
  it('forwards the complete typed value to its change handler', async () => {
    const onChangeText = jest.fn();
    const user = userEvent.setup({ delay: 0 });

    await render(<ControlledTextField onChangeText={onChangeText} />);
    await user.type(screen.getByPlaceholderText('Enter a task'), 'Prepare release');

    expect(onChangeText).toHaveBeenLastCalledWith('Prepare release');
    expect(screen.getByDisplayValue('Prepare release')).toBeTruthy();
  });
});
