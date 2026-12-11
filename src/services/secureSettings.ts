import * as SecureStore from 'expo-secure-store';
import { AppDefaults, SinfoniaCredentials } from '../types/referto';

const GEMINI_KEY_STORAGE = 'sinfonia_referto_gemini_api_key';
const SINFONIA_USER_STORAGE = 'sinfonia_referto_s4y_username';
const SINFONIA_PASS_STORAGE = 'sinfonia_referto_s4y_password';
const DEFAULTS_STORAGE = 'sinfonia_referto_defaults_v1';

const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainService: 'com.personale.refertos4y',
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};

export const DEFAULT_APP_PREFERENCES: AppDefaults = {
  svolgimento: '1', // Disputata Regolarmente
  misureOrdine: '2', // Adeguate senza Forza Pubblica
  ambulanza: '2', // NON Presente
  intervalloMinuti: 10,
};

async function getWithMigration(key: string): Promise<string | null> {
  try {
    const val = await SecureStore.getItemAsync(key, SECURE_OPTIONS);
    if (val !== null) return val;

    const legacy = await SecureStore.getItemAsync(key);
    if (legacy !== null) {
      try {
        await SecureStore.setItemAsync(key, legacy, SECURE_OPTIONS);
      } catch {
        // Best-effort migration
      }
      return legacy;
    }
    return null;
  } catch {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  }
}

async function setAndVerify(key: string, value: string): Promise<void> {
  if (!value) {
    try {
      await SecureStore.deleteItemAsync(key, SECURE_OPTIONS);
    } catch {
      // Ignore missing entry
    }
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Best-effort legacy cleanup
    }
    return;
  }

  await SecureStore.setItemAsync(key, value, SECURE_OPTIONS);
  const check = await SecureStore.getItemAsync(key, SECURE_OPTIONS);
  if (check !== value) {
    throw new Error('Impossibile verificare il salvataggio nel Keychain iOS.');
  }
}

export async function getGeminiApiKey(): Promise<string> {
  const val = await getWithMigration(GEMINI_KEY_STORAGE);
  return val ?? '';
}

export async function setGeminiApiKey(apiKey: string): Promise<void> {
  await setAndVerify(GEMINI_KEY_STORAGE, apiKey.trim());
}

export async function getSinfoniaCredentials(): Promise<SinfoniaCredentials> {
  const [username, password] = await Promise.all([
    getWithMigration(SINFONIA_USER_STORAGE),
    getWithMigration(SINFONIA_PASS_STORAGE),
  ]);
  return {
    username: username ?? '',
    password: password ?? '',
  };
}

export async function setSinfoniaCredentials(
  creds: SinfoniaCredentials
): Promise<void> {
  await setAndVerify(SINFONIA_USER_STORAGE, creds.username.trim());
  await setAndVerify(SINFONIA_PASS_STORAGE, creds.password.trim());
}

export async function getAppDefaults(): Promise<AppDefaults> {
  try {
    const raw = await getWithMigration(DEFAULTS_STORAGE);
    if (!raw) return DEFAULT_APP_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppDefaults>;
    return {
      svolgimento: parsed.svolgimento ?? DEFAULT_APP_PREFERENCES.svolgimento,
      misureOrdine: parsed.misureOrdine ?? DEFAULT_APP_PREFERENCES.misureOrdine,
      ambulanza: parsed.ambulanza ?? DEFAULT_APP_PREFERENCES.ambulanza,
      intervalloMinuti:
        typeof parsed.intervalloMinuti === 'number' && parsed.intervalloMinuti >= 0
          ? parsed.intervalloMinuti
          : DEFAULT_APP_PREFERENCES.intervalloMinuti,
    };
  } catch {
    return DEFAULT_APP_PREFERENCES;
  }
}

export async function setAppDefaults(defaults: AppDefaults): Promise<void> {
  await setAndVerify(DEFAULTS_STORAGE, JSON.stringify(defaults));
}
