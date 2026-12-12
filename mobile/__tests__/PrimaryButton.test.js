import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import PrimaryButton from '../src/components/PrimaryButton';

describe('PrimaryButton', () => {
  it('calls its handler when pressed', async () => {
    const onPress = jest.fn();
    await render(<PrimaryButton title="Create task" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Create task' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is disabled while loading', async () => {
    await render(<PrimaryButton title="Saving" onPress={jest.fn()} loading />);

    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button.props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
  });
});
