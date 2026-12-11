import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SettingsModal } from './src/components/SettingsModal';
import { ReviewScreen } from './src/screens/ReviewScreen';
import { SinfoniaWebViewScreen } from './src/screens/SinfoniaWebViewScreen';
import { UploadScreen } from './src/screens/UploadScreen';
import { extractRefertoFromDocs } from './src/services/geminiExtractor';
import {
  DEFAULT_APP_PREFERENCES,
  getAppDefaults,
  getGeminiApiKey,
  getSinfoniaCredentials,
} from './src/services/secureSettings';
import {
  AppDefaults,
  DocSlotKey,
  RefertoData,
  UploadedDoc,
} from './src/types/referto';

type Step = 'upload' | 'review' | 'sinfonia';

export default function App() {
  const [step, setStep] = useState<Step>('upload');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [hasSinfoniaCreds, setHasSinfoniaCreds] = useState(false);
  const [settingsVersion, setSettingsVersion] = useState(0);
  const [defaults, setDefaults] = useState<AppDefaults>(DEFAULT_APP_PREFERENCES);
  const [isExtracting, setIsExtracting] = useState(false);

  const [docs, setDocs] = useState<Record<DocSlotKey, UploadedDoc | null>>({
    mod2: null,
    distintaCasa: null,
    distintaFuori: null,
    taccuino: null,
  });

  const [refertoData, setRefertoData] = useState<RefertoData | null>(null);

  useEffect(() => {
    (async () => {
      const [key, creds, defs] = await Promise.all([
        getGeminiApiKey(),
        getSinfoniaCredentials(),
        getAppDefaults(),
      ]);
      setHasApiKey(Boolean(key.trim()));
      setHasSinfoniaCreds(
        Boolean(creds.username.trim() && creds.password.trim())
      );
      setDefaults(defs);
    })();
  }, []);

  const handleExtract = async () => {
    try {
      setIsExtracting(true);
      const key = await getGeminiApiKey();
      const extracted = await extractRefertoFromDocs(key, docs, defaults);
      setRefertoData(extracted);
      setStep('review');
    } catch (err: any) {
      Alert.alert(
        'Errore estrazione',
        err?.message ?? 'Impossibile elaborare i documenti.'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <View style={styles.topBar}>
          <View>
            <Text style={styles.appTitle}>Referto S4Y</Text>
            <Text style={styles.stepSubtitle}>
              {step === 'upload'
                ? 'Passo 1/3 • Carica Foto o PDF'
                : step === 'review'
                ? 'Passo 2/3 • Verifica Dati'
                : 'Passo 3/3 • Compila Bozza su Sinfonia4You'}
            </Text>
          </View>
          <Pressable
            style={styles.settingsBtn}
            onPress={() => setSettingsOpen(true)}
          >
            <Text style={styles.settingsBtnText}>Impostazioni</Text>
          </Pressable>
        </View>

        {step === 'upload' && (
          <UploadScreen
            docs={docs}
            onChangeDoc={(slot, doc) =>
              setDocs((prev) => ({ ...prev, [slot]: doc }))
            }
            onExtract={handleExtract}
            isExtracting={isExtracting}
            hasApiKey={hasApiKey}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {step === 'review' && refertoData && (
          <ReviewScreen
            data={refertoData}
            onChange={setRefertoData}
            onBack={() => setStep('upload')}
            onProceedToSinfonia={() => setStep('sinfonia')}
          />
        )}

        {step === 'sinfonia' && refertoData && (
          <SinfoniaWebViewScreen
            data={refertoData}
            docs={docs}
            settingsVersion={settingsVersion}
            onBack={() => setStep('review')}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        <SettingsModal
          visible={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          onSaved={(newDefaults, keyPresent, credsPresent) => {
            setDefaults(newDefaults);
            setHasApiKey(keyPresent);
            setHasSinfoniaCreds(credsPresent);
            setSettingsVersion((v) => v + 1);
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F6F7FB' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  appTitle: { fontSize: 19, fontWeight: '800', color: '#1E3A8A' },
  stepSubtitle: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  settingsBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
  },
  settingsBtnText: { color: '#1D4ED8', fontWeight: '700', fontSize: 13 },
});
