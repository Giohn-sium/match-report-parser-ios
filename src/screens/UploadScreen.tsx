import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  pickFromCamera,
  pickFromGallery,
  pickPdfDocument,
} from '../services/fileProcessor';
import { DocSlotKey, UploadedDoc } from '../types/referto';

interface SlotConfig {
  key: DocSlotKey;
  title: string;
  subtitle: string;
  willAttach: boolean;
}

const SLOTS: SlotConfig[] = [
  {
    key: 'mod2',
    title: '1. Mod. 2 (Rapporto Gara)',
    subtitle: 'Riferimento principale • Allegato su Sinfonia4You',
    willAttach: true,
  },
  {
    key: 'distintaCasa',
    title: '2. Distinta Società Ospitante (Casa)',
    subtitle: 'Documenti e ruoli • Allegato su Sinfonia4You',
    willAttach: true,
  },
  {
    key: 'distintaFuori',
    title: '3. Distinta Società Ospitata (Fuori)',
    subtitle: 'Documenti e ruoli • Allegato su Sinfonia4You',
    willAttach: true,
  },
  {
    key: 'taccuino',
    title: '4. Taccuino Arbitrale',
    subtitle: 'Solo per estrazione (minuti, rigori R, recuperi) • NON allegato',
    willAttach: false,
  },
];

interface Props {
  docs: Record<DocSlotKey, UploadedDoc | null>;
  onChangeDoc: (slot: DocSlotKey, doc: UploadedDoc | null) => void;
  onExtract: () => void;
  isExtracting: boolean;
  hasApiKey: boolean;
  onOpenSettings: () => void;
}

export const UploadScreen: React.FC<Props> = ({
  docs,
  onChangeDoc,
  onExtract,
  isExtracting,
  hasApiKey,
  onOpenSettings,
}) => {
  const allReady = SLOTS.every((s) => Boolean(docs[s.key]));

  const handlePick = async (
    slot: SlotConfig,
    mode: 'camera' | 'gallery' | 'pdf'
  ) => {
    try {
      const result =
        mode === 'camera'
          ? await pickFromCamera(slot.key, slot.title)
          : mode === 'gallery'
          ? await pickFromGallery(slot.key, slot.title)
          : await pickPdfDocument(slot.key, slot.title);
      if (result) {
        onChangeDoc(slot.key, result);
      }
    } catch (err: any) {
      Alert.alert('Errore caricamento', err?.message ?? 'Impossibile leggere il file.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!hasApiKey && (
        <Pressable style={styles.apiBanner} onPress={onOpenSettings}>
          <Text style={styles.apiBannerTitle}>Configura la Gemini API Key</Text>
          <Text style={styles.apiBannerText}>
            Tocca qui per inserire la tua chiave API gratuita di Google AI Studio.
          </Text>
        </Pressable>
      )}

      <Text style={styles.intro}>
        Scatta una foto o carica il PDF dei 4 documenti della partita. Le foto
        vengono compresse automaticamente sotto 1 MB per Sinfonia4You.
      </Text>

      {SLOTS.map((slot) => {
        const doc = docs[slot.key];
        const sizeKb = doc ? Math.round(doc.sizeBytes / 1024) : 0;

        return (
          <View key={slot.key} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{slot.title}</Text>
                <Text style={styles.cardSub}>{slot.subtitle}</Text>
              </View>
              {doc ? (
                <View style={styles.badgeOk}>
                  <Text style={styles.badgeOkText}>{sizeKb} KB</Text>
                </View>
              ) : (
                <View style={styles.badgePending}>
                  <Text style={styles.badgePendingText}>Mancante</Text>
                </View>
              )}
            </View>

            {doc && doc.mimeType !== 'application/pdf' && (
              <Image source={{ uri: doc.uri }} style={styles.previewImg} />
            )}

            {doc && doc.mimeType === 'application/pdf' && (
              <View style={styles.pdfBox}>
                <Text style={styles.pdfName}>PDF caricato: {doc.name}</Text>
              </View>
            )}

            <View style={styles.btnRow}>
              <Pressable
                style={styles.actionBtn}
                onPress={() => handlePick(slot, 'camera')}
              >
                <Text style={styles.actionBtnText}>Fotocamera</Text>
              </Pressable>
              <Pressable
                style={styles.actionBtn}
                onPress={() => handlePick(slot, 'gallery')}
              >
                <Text style={styles.actionBtnText}>Foto</Text>
              </Pressable>
              <Pressable
                style={styles.actionBtn}
                onPress={() => handlePick(slot, 'pdf')}
              >
                <Text style={styles.actionBtnText}>File/PDF</Text>
              </Pressable>
              {doc && (
                <Pressable
                  style={styles.clearBtn}
                  onPress={() => onChangeDoc(slot.key, null)}
                >
                  <Text style={styles.clearBtnText}>✕</Text>
                </Pressable>
              )}
            </View>
          </View>
        );
      })}

      <Pressable
        style={[
          styles.primaryBtn,
          (!allReady || isExtracting) && styles.primaryBtnDisabled,
        ]}
        disabled={!allReady || isExtracting}
        onPress={onExtract}
      >
        {isExtracting ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Elaborazione AI in corso...</Text>
          </View>
        ) : (
          <Text style={styles.primaryBtnText}>Estrai ed Elabora Dati</Text>
        )}
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 36 },
  apiBanner: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  apiBannerTitle: { fontWeight: '700', color: '#92400E', fontSize: 14 },
  apiBannerText: { color: '#78350F', fontSize: 13, marginTop: 2 },
  intro: { fontSize: 13, color: '#4B5563', lineHeight: 18 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  cardSub: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  badgeOk: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeOkText: { color: '#166534', fontWeight: '700', fontSize: 12 },
  badgePending: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgePendingText: { color: '#6B7280', fontWeight: '600', fontSize: 12 },
  previewImg: {
    width: '100%',
    height: 110,
    borderRadius: 8,
    resizeMode: 'cover',
    backgroundColor: '#F3F4F6',
  },
  pdfBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 10,
  },
  pdfName: { color: '#1E40AF', fontSize: 13, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  actionBtnText: { color: '#1D4ED8', fontWeight: '700', fontSize: 13 },
  clearBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  clearBtnText: { color: '#B91C1C', fontWeight: '700', fontSize: 14 },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: '#1D4ED8',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnDisabled: { backgroundColor: '#93C5FD' },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
