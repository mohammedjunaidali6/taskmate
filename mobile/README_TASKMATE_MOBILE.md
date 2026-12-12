# TaskMate Mobile

React Native + Expo JavaScript client for the TaskMate API.

## Install dependencies

Run these commands from the `mobile` directory:

```bash
npm install @react-navigation/native@^7 @react-navigation/native-stack@^7 @react-navigation/bottom-tabs@^7 axios zustand
npx expo install react-native-screens react-native-safe-area-context expo-secure-store @react-native-community/datetimepicker
```

React Navigation 7 is selected to keep compatibility with Expo Go. React Navigation 8 currently requires a development build.

## API configuration

Create `mobile/.env` and add:

```env
EXPO_PUBLIC_API_URL=http://192.168.10.17:5000/api/v1
```

Use the laptop's current LAN IP address. The phone and laptop must be connected to the same Wi-Fi network. Do not use `localhost` in the phone app because it refers to the phone itself.

After changing `.env`, restart Expo with:

```bash
npx expo start --clear
```

## Run

```bash
npx expo start
```

The mobile app provides registration, login, persisted JWT sessions, a dashboard, task creation/editing/deletion, task status updates, search, status filters and profile sign-out.

The access token is stored using Expo SecureStore. Passwords are never stored on the device.

## API contract

The mobile client expects the TaskMate backend routes:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /tasks`
- `GET /tasks/summary`
- `GET /tasks/:id`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`

All routes use the `/api/v1` base path. Authenticated requests send `Authorization: Bearer <token>`.


## Project setup files

This mobile project includes its Expo manifest, entry point, Babel configuration, EAS build profiles, package manifest and component/store tests.

From this directory, install JavaScript dependencies:

```powershell
npm install
```

Install native packages matched to the installed Expo SDK:

```powershell
npx expo install expo-status-bar expo-secure-store react-native-gesture-handler react-native-screens react-native-safe-area-context @react-native-community/datetimepicker
```

Check Expo dependency compatibility:

```powershell
npx expo install --check
```

Run tests:

```powershell
npm test -- --runInBand
```

Start the app:

```powershell
npx expo start --clear
```

Create an installable Android APK with EAS Build:

```powershell
npx eas-cli build --platform android --profile preview
```
