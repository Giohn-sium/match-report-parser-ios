# Referto S4Y — App iOS per Referto Arbitrale AIA/FIGC

App mobile (React Native + Expo + TypeScript) progettata per velocizzare la compilazione della bozza del referto arbitrale su **Sinfonia4You**:

1. **Carica i 4 documenti della gara** (foto dalla fotocamera, immagini dalla galleria o PDF):
   - **Mod. 2** (Rapporto di Gara — allegato su Sinfonia4You)
   - **Distinta Società Ospitante (Casa)** (allegato su Sinfonia4You)
   - **Distinta Società Ospitata (Fuori)** (allegato su Sinfonia4You)
   - **Taccuino Arbitrale** (usato solo per l'estrazione dati; **non** viene allegato)
2. **Compressione automatica** delle foto sotto `1 MB` (limite di Sinfonia4You).
3. **Estrazione AI con Gemini API** (`gemini-3.8-flash` con fallback automatici): estrae gara, durate/recuperi, reti (inclusi rigori `R`), sanzioni disciplinari (con separazione 1°T / 2°T tramite riga orizzontale), sostituzioni e **solo** i calciatori/dirigenti coinvolti (con `CAP.` / `VICE-CAP.` e documenti).
4. **Revisione guidata** prima dell'invio, con campo obbligatorio per la descrizione di eventuali **espulsioni**.
5. **Compilazione automatica su Sinfonia4You** nella WebView interna: compila le schede, carica i 3 allegati e salva la **bozza** con **`Salva Tutto`**. **Non clicca mai** `Invia al G.S.` — il controllo finale e l'invio restano sempre all'arbitro.

---

## Guide e File Inclusi

- **[INSTALLAZIONE_IPHONE_QR.md](./INSTALLAZIONE_IPHONE_QR.md)** (e versione stampabile **[INSTALLAZIONE_IPHONE_QR.html](./INSTALLAZIONE_IPHONE_QR.html)**): contiene il **QR Code** e tutti i passi guidati per installare e usare l'app su iPhone con Expo Go (anche in 4G/5G a PC spento).
- **[ISTRUZIONI.md](./ISTRUZIONI.md)**: guida completa su funzionamento, configurazione Gemini API Key, caricamento su GitHub, avvio locale in sviluppo, pubblicazione su Expo Cloud (`EAS Update`) e compilazione standalone iOS.

---

## Sicurezza e Privacy

- **Nessuna credenziale è salvata nel codice o nel repository**: nessuna API Key, nessuna password di Sinfonia4You e nessun dato personale di gare è presente nei file del progetto.
- La **Gemini API Key** e le **credenziali Sinfonia4You** (opzionali) vengono inserite dall'utente direttamente dentro l'app su iPhone e salvate esclusivamente nel **Keychain cifrato iOS** tramite `expo-secure-store`.
- I file vengono inviati solo direttamente dal telefono alle API di Google Gemini (per l'estrazione) e al portale ufficiale `servizi.aia-figc.it` (Sinfonia4You) nella WebView.

---

## Avvertenze e Disclaimer

- **Progetto indipendente e non ufficiale**: questa applicazione è uno strumento personale/sperimentale, non affiliato, non sponsorizzato e non approvato da **AIA**, **FIGC** o dai gestori di **Sinfonia4You**. I marchi citati appartengono ai rispettivi proprietari e sono usati a solo scopo descrittivo.
- **Privacy e trattamento dati (GDPR)**: l'utente è l'unico responsabile dell'utilizzo dell'app e dei documenti caricati tramite la propria **Gemini API Key**. Nel piano gratuito di Google AI Studio i dati inviati possono essere utilizzati da Google per migliorare i propri modelli.
- **Nessun invio automatico**: il software compila e salva esclusivamente la **bozza** (`Salva Tutto`) e non esegue mai l'invio ufficiale (`Invia al G.S.`). La verifica dell'esattezza dei dati e l'invio finale restano sempre sotto la piena responsabilità dell'utente.
