import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useAppLockStore } from '../src/store/appLockStore';

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  authenticateAsync: jest.fn(async () => ({ success: true })),
  AuthenticationType: {
    FINGERPRINT: 1,
    FACIAL_RECOGNITION: 2,
  },
}));

describe('useAppLockStore', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await SecureStore.deleteItemAsync('pocketpay_app_lock').catch(() => {});
    useAppLockStore.setState({
      isLockInitialized: false,
      isLockEnabled: false,
      isAuthenticated: false,
      isAuthenticating: false,
      hasBiometrics: false,
      availableTypes: [],
      authError: null,
    });
  });

  it('persists enableLock and disableLock under a valid SecureStore key', async () => {
    await useAppLockStore.getState().enableLock();

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'pocketpay_app_lock',
      'true',
      expect.objectContaining({ keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
    );
    expect(useAppLockStore.getState().isLockEnabled).toBe(true);

    // Cold start reload
    useAppLockStore.setState({ isLockInitialized: false, isLockEnabled: false, isAuthenticated: false });
    await useAppLockStore.getState().initializeLock();

    expect(useAppLockStore.getState().isLockInitialized).toBe(true);
    expect(useAppLockStore.getState().isLockEnabled).toBe(true);
    expect(useAppLockStore.getState().isAuthenticated).toBe(false);

    await useAppLockStore.getState().disableLock();
    expect(useAppLockStore.getState().isLockEnabled).toBe(false);
    expect(useAppLockStore.getState().isAuthenticated).toBe(true);
  });

  it('migrates legacy AsyncStorage lock state and removes legacy key only when SecureStore write succeeds', async () => {
    await AsyncStorage.setItem('@pocketpay_app_lock', 'true');

    await useAppLockStore.getState().initializeLock();

    expect(useAppLockStore.getState().isLockEnabled).toBe(true);
    expect(await SecureStore.getItemAsync('pocketpay_app_lock')).toBe('true');
    expect(await AsyncStorage.getItem('@pocketpay_app_lock')).toBeNull();
  });

  it('preserves legacy AsyncStorage lock key if SecureStore migration write fails', async () => {
    await AsyncStorage.setItem('@pocketpay_app_lock', 'true');
    (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(new Error('Keychain unavailable'));

    await useAppLockStore.getState().initializeLock();

    expect(useAppLockStore.getState().isLockEnabled).toBe(true);
    expect(await AsyncStorage.getItem('@pocketpay_app_lock')).toBe('true');
  });

  it('does not enable lock in memory if SecureStore persistence fails', async () => {
    (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(new Error('Keychain locked'));

    await useAppLockStore.getState().enableLock();

    expect(useAppLockStore.getState().isLockEnabled).toBe(false);
    expect(useAppLockStore.getState().authError).toBe('Keychain locked');
  });
});
