import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'taskmate.access-token';
const USER_KEY = 'taskmate.cached-user';

export const tokenStorage = {
  getToken() {
    return SecureStore.getItemAsync(TOKEN_KEY);
  },
  getUser() {
    return SecureStore.getItemAsync(USER_KEY);
  },
  async saveSession(token, user) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  },
  async clearSession() {
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY)
    ]);
  }
};
