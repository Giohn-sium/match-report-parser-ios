import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AMBULANZA_OPTIONS,
  ORDINE_OPTIONS,
  SVOLGIMENTO_OPTIONS,
} from '../constants/sinfoniaSchema';
import {
  DEFAULT_APP_PREFERENCES,
  getAppDefaults,
  getGeminiApiKey,
  getSinfoniaCredentials,
  setAppDefaults,
  setGeminiApiKey,
  setSinfoniaCredentials,
} from '../services/secureSettings';
import { AppDefaults } from '../types/referto';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSaved: (
    defaults: AppDefaults,
    hasKey: boolean,
    hasSinfoniaCreds: boolean
  ) => void;
}

export const SettingsModal: React.FC<Props> = ({ visible, onClose, onSaved }) => {
  const [apiKey, setApiKey] = useState('');
  const [s4yUser, setS4yUser] = useState('');
  const [s4yPass, setS4yPass] = useState('');
  const [defaults, setDefaults] = useState<AppDefaults>(DEFAULT_APP_PREFERENCES);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [savedHasKey, setSavedHasKey] = useState(false);
  const [savedHasCreds, setSavedHasCreds] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    setIsLoading(true);

    (async () => {
      try {
        const [k, creds, d] = await Promise.all([
          getGeminiApiKey(),
          getSinfoniaCredentials(),
          getAppDefaults(),
        ]);
        if (cancelled) return;
        setApiKey(k);
        setS4yUser(creds.username);
        setS4yPass(creds.password);
        setDefaults(d);
        setSavedHasKey(Boolean(k.trim()));
        setSavedHasCreds(Boolean(creds.username.trim() && creds.password.trim()));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visible]);

  const handleSave = async () => {
    if (isLoading || isSaving) return;

    const u = s4yUser.trim();
    const p = s4yPass.trim();
    if ((u && !p) || (!u && p)) {
      Alert.alert(
        'Credenziali incomplete',
        'Inserisci sia Utente che Password Sinfonia4You (oppure lascia entrambi vuoti).'
      );
      return;
    }

    if (p && !/^[A-Za-z0-9._-]+$/.test(p)) {
      Alert.alert(
        'Formato Password',
        'La password Sinfonia4You accetta solo lettere, numeri, punti (.), trattini (-) e underscore (_).'
      );
      return;
    }

    try {
      setIsSaving(true);
      await setGeminiApiKey(apiKey);
      await setSinfoniaCredentials({ username: u, password: p });
      await setAppDefaults(defaults);

      const [verifiedKey, verifiedCreds] = await Promise.all([
        getGeminiApiKey(),
        getSinfoniaCredentials(),
      ]);

      const keyOk = Boolean(verifiedKey.trim());
      const credsOk = Boolean(
        verifiedCreds.username.trim() && verifiedCreds.password.trim()
      );
      setSavedHasKey(keyOk);
      setSavedHasCreds(credsOk);

      onSaved(defaults, keyOk, credsOk);
      Alert.alert(
        'Salvato e verificato',
        'Chiave API, credenziali Sinfonia4You e preferenze salvate nel Keychain iOS.'
      );
      onClose();
    } catch (err: any) {
      Alert.alert(
        'Errore salvataggio',
        err?.message ?? 'Impossibile salvare nel Keychain iOS.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Impostazioni</Text>
          <Pressable onPress={onClose}>
            <Text style={styles.closeBtn}>Chiudi</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gemini API Key (AI Estrazione)</Text>
            {savedHasKey && (
              <View style={styles.savedBadge}>
                <Text style={styles.savedBadgeText}>Salvata ✓</Text>
              </View>
            )}
          </View>
          <Text style={styles.hint}>
            Salvata localmente nel Keychain iOS. Puoi crearla gratuitamente su
            aistudio.google.com.
          </Text>
          <View style={styles.secretRow}>
            <TextInput
              style={styles.secretInput}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="AIza..."
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry={!showApiKey}
            />
            <Pressable
              style={styles.toggleBtn}
              onPress={() => setShowApiKey((v) => !v)}
            >
              <Text style={styles.toggleBtnText}>
                {showApiKey ? 'Nascondi' : 'Mostra'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Credenziali Sinfonia4You (Accesso Automatico)
            </Text>
            {savedHasCreds && (
              <View style={styles.savedBadge}>
                <Text style={styles.savedBadgeText}>Salvate ✓</Text>
              </View>
            )}
          </View>
          <Text style={styles.hint}>
            Permettono all&apos;app di accedere a Sinfonia4You, aprire Gestione
            Referti e compilare la bozza in automatico. Salvate solo nel Keychain
            cifrato del tuo iPhone.
          </Text>

          <Text style={styles.label}>Codice Meccanografico / Utente</Text>
          <TextInput
            style={styles.input}
            value={s4yUser}
            onChangeText={setS4yUser}
            placeholder="Es. 12345678"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="username"
          />

          <Text style={styles.label}>Password Sinfonia4You</Text>
          <View style={styles.secretRow}>
            <TextInput
              style={styles.secretInput}
              value={s4yPass}
              onChangeText={setS4yPass}
              placeholder="Password Sinfonia4You"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry={!showPass}
              textContentType="password"
            />
            <Pressable
              style={styles.toggleBtn}
              onPress={() => setShowPass((v) => !v)}
            >
              <Text style={styles.toggleBtnText}>
                {showPass ? 'Nascondi' : 'Mostra'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.sectionTitle}>Default Referto</Text>

          <Text style={styles.label}>Intervallo predefinito (minuti)</Text>
          <TextInput
            style={styles.input}
            value={String(defaults.intervalloMinuti)}
            onChangeText={(t) =>
              setDefaults((prev) => ({
                ...prev,
                intervalloMinuti: parseInt(t.replace(/[^0-9]/g, ''), 10) || 0,
              }))
            }
            keyboardType="number-pad"
          />

          <Text style={styles.label}>Svolgimento</Text>
          <View style={styles.chipWrap}>
            {SVOLGIMENTO_OPTIONS.slice(0, 2).map((opt) => (
              <Pressable
                key={opt.value}
                style={[
                  styles.chip,
                  defaults.svolgimento === opt.value && styles.chipActive,
                ]}
                onPress={() =>
                  setDefaults((p) => ({ ...p, svolgimento: opt.value as any }))
                }
              >
                <Text
                  style={[
                    styles.chipText,
                    defaults.svolgimento === opt.value && styles.chipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Misure d&apos;Ordine</Text>
          <View style={styles.chipWrap}>
            {ORDINE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                style={[
                  styles.chip,
                  defaults.misureOrdine === opt.value && styles.chipActive,
                ]}
                onPress={() =>
                  setDefaults((p) => ({ ...p, misureOrdine: opt.value as any }))
                }
              >
                <Text
                  style={[
                    styles.chipText,
                    defaults.misureOrdine === opt.value && styles.chipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Ambulanza</Text>
          <View style={styles.chipWrap}>
            {AMBULANZA_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                style={[
                  styles.chip,
                  defaults.ambulanza === opt.value && styles.chipActive,
                ]}
                onPress={() =>
                  setDefaults((p) => ({ ...p, ambulanza: opt.value as any }))
                }
              >
                <Text
                  style={[
                    styles.chipText,
                    defaults.ambulanza === opt.value && styles.chipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.securityNote}>
            Chiave API e credenziali Sinfonia4You restano salvate esclusivamente
            nel Keychain cifrato del tuo iPhone e non vengono mai inviate a server
            terzi. L&apos;app salva solo la bozza e non clicca mai &quot;Invia al
            G.S.&quot;.
          </Text>

          <Pressable
            style={[
              styles.saveBtn,
              (isLoading || isSaving) && styles.saveBtnDisabled,
            ]}
            disabled={isLoading || isSaving}
            onPress={handleSave}
          >
            <Text style={styles.saveBtnText}>
              {isLoading
                ? 'Caricamento...'
                : isSaving
                ? 'Salvataggio...'
                : 'Salva Impostazioni'}
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#111827' },
  closeBtn: { fontSize: 16, color: '#1D4ED8', fontWeight: '600' },
  body: { padding: 16, gap: 10, paddingBottom: 32 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  savedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  savedBadgeText: { color: '#166534', fontSize: 12, fontWeight: '700' },
  hint: { fontSize: 13, color: '#6B7280' },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginTop: 8 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  secretRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secretInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  toggleBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  toggleBtnText: { color: '#1D4ED8', fontSize: 13, fontWeight: '700' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  chipActive: { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8' },
  chipText: { fontSize: 13, color: '#374151', fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF' },
  securityNote: {
    marginTop: 14,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    color: '#1E40AF',
    fontSize: 13,
  },
  saveBtn: {
    marginTop: 16,
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnDisabled: { backgroundColor: '#93C5FD' },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
