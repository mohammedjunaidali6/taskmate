import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import PrimaryButton from '../../components/PrimaryButton';
import { useAuthStore } from '../../store/authStore';
import { colors, radius, spacing } from '../../theme';

export default function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const confirmLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out of TaskMate?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: logout }
    ]);
  };

  return (
    <ScreenContainer>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.subtitle}>Your account information</Text>
      <View style={styles.profileCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</Text></View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.divider} />
        <Text style={styles.label}>Account created</Text>
        <Text style={styles.value}>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</Text>
      </View>
      <PrimaryButton title="Sign out" onPress={confirmLogout} variant="danger" />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 27, fontWeight: '800' },
  subtitle: { color: colors.secondaryText, marginTop: 5, fontSize: 14 },
  profileCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, alignItems: 'center', padding: spacing.xl, marginTop: spacing.xl, marginBottom: spacing.xl },
  avatar: { width: 72, height: 72, borderRadius: 24, backgroundColor: colors.infoLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 29, color: colors.primary, fontWeight: '800' },
  name: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: spacing.md },
  email: { color: colors.secondaryText, fontSize: 13, marginTop: 5 },
  divider: { height: 1, backgroundColor: colors.border, width: '100%', marginVertical: spacing.lg },
  label: { color: colors.secondaryText, fontSize: 12, alignSelf: 'flex-start' },
  value: { color: colors.text, fontWeight: '600', fontSize: 14, alignSelf: 'flex-start', marginTop: 5 }
});
