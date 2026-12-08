const store: Record<string, string> = {};
const VALID_SECURE_STORE_KEY = /^[\w.-]+$/;

function assertValidKey(key: string): void {
  if (typeof key !== 'string' || !VALID_SECURE_STORE_KEY.test(key)) {
    throw new Error('Invalid key provided to SecureStore');
  }
}

export const WHEN_UNLOCKED_THIS_DEVICE_ONLY = 2;

export const getItemAsync = jest.fn(async (key: string) => {
  assertValidKey(key);
  return store[key] ?? null;
});

export const setItemAsync = jest.fn(async (key: string, value: string) => {
  assertValidKey(key);
  store[key] = value;
});

export const deleteItemAsync = jest.fn(async (key: string) => {
  assertValidKey(key);
  delete store[key];
});

export const isAvailableAsync = jest.fn(async () => true);

export default {
  WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  getItemAsync,
  setItemAsync,
  deleteItemAsync,
  isAvailableAsync,
};
