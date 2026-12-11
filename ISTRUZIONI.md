# Istruzioni Complete — Referto S4Y

Questa cartella contiene tutto il codice sorgente e i file di configurazione necessari per eseguire, pubblicare su GitHub, aggiornare su Expo Cloud e utilizzare l'app **Referto S4Y** su iPhone.

---

## 1. Come funziona l'app (flusso in 3 passi)

1. **Passo 1/3 — Carica Foto o PDF**:
   - Carichi i 4 documenti: **Mod. 2**, **Distinta Casa**, **Distinta Fuori** e **Taccuino Arbitrale**.
   - Puoi scattare con la fotocamera, scegliere dalla galleria o importare un PDF/immagine dai File.
   - Le foto vengono compresse automaticamente sotto `1 MB` (`950 KB` target) per rispettare il limite di Sinfonia4You.
2. **Passo 2/3 — Estrazione AI e Revisione Dati**:
   - L'app invia i 4 documenti alla **Gemini API** (usando la tua API Key personale) ed estrae dati gara, recuperi, reti (inclusi rigori `R`), provvedimenti disciplinari, sostituzioni e soli calciatori/dirigenti coinvolti.
   - Puoi modificare qualsiasi campo e, se ci sono **espulsioni**, devi compilare manualmente la descrizione dei fatti prima di proseguire.
3. **Passo 3/3 — Compila Bozza su Sinfonia4You**:
   - L'app apre `servizi.aia-figc.it` (Sinfonia4You) nella WebView interna, effettua l'accesso (automatico se hai salvato le credenziali in *Impostazioni*, oppure manuale) e compila le schede 1–9 caricando anche i 3 allegati (escluso il taccuino).
   - Al termine salva la bozza premendo **`Salva Tutto`**.
   - **Sicurezza**: l'app **non clicca mai** `Invia al G.S.` — sei sempre tu a controllare la bozza e inviare manualmente il referto.

---

## 2. Requisiti e configurazione iniziale (su iPhone)

Per usare l'estrazione AI ti serve una **Gemini API Key** gratuita:

1. Vai su [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) e accedi con un account Google.
2. Clicca su **Create API key** e copia la chiave (inizia con `AIza...`).
3. Apri **Referto S4Y** sull'iPhone e tocca **Impostazioni** in alto a destra:
   - Incolla la **Gemini API Key**.
   - *(Opzionale)* Inserisci **Codice Meccanografico / Utente** e **Password Sinfonia4You** per l'accesso automatico.
   - Scegli i **Default Referto** (intervallo in minuti, svolgimento, misure d'ordine, ambulanza).
   - Premi **Salva Impostazioni**.

> **Nota sulla sicurezza**: la Gemini API Key e le credenziali di Sinfonia4You vengono salvate **esclusivamente nel Keychain cifrato del tuo iPhone** (`expo-secure-store`). Non vengono mai salvate nel codice, su GitHub o su server terzi.

Per tutti i passi dettagliati su iPhone (incluso il QR Code), consulta **[INSTALLAZIONE_IPHONE_QR.md](./INSTALLAZIONE_IPHONE_QR.md)** oppure apri **[INSTALLAZIONE_IPHONE_QR.html](./INSTALLAZIONE_IPHONE_QR.html)**.

---

## 3. Come caricare questa cartella su GitHub

Questa cartella è già pulita e pronta per GitHub: non contiene credenziali, chiavi private, `node_modules/`, `dist/` o `.expo/`.

### Metodo A — Da terminale (consigliato)

1. Crea un nuovo repository vuoto su [https://github.com/new](https://github.com/new) (es. `referto-s4y`), **senza** aggiungere README o `.gitignore` (sono già presenti qui).
2. Apri PowerShell (o Terminale) dentro la cartella `referto-s4y-github`:
   ```powershell
   git init
   git add .
   git status
   ```
   *(Verifica con `git status` che non siano inclusi `node_modules/`, `dist/`, `.expo/` o file `.env`.)*
3. Esegui il primo commit e invia su GitHub (sostituisci `<URL-DEL-TUO-REPO>` con l'URL HTTPS o SSH del tuo repository):
   ```powershell
   git commit -m "Initial commit: Referto S4Y"
   git branch -M main
   git remote add origin <URL-DEL-TUO-REPO>
   git push -u origin main
   ```

### Metodo B — Caricamento diretto dal sito GitHub

1. Crea un repository su GitHub e clicca su **uploading an existing file**.
2. Trascina tutti i file e la cartella `src/` contenuti dentro `referto-s4y-github` (assicurandoti di **non** trascinare mai eventuali cartelle `node_modules`, `dist` o `.expo` se le generi in futuro).
3. Conferma con **Commit changes**.

---

## 4. Come avviare l'app in locale su PC (sviluppo e test)

Se vuoi modificare il codice e provarlo in tempo reale su iPhone:

1. **Prerequisito**: installa [Node.js LTS](https://nodejs.org/) (include `npm`).
2. Apri il terminale dentro questa cartella ed esegui:
   ```powershell
   npm install
   ```
3. Verifica che non ci siano errori TypeScript:
   ```powershell
   npm run typecheck
   ```
4. Avvia il server di sviluppo Expo:
   - Se PC e iPhone sono sulla **stessa rete Wi-Fi**:
     ```powershell
     npx expo start
     ```
   - Se sono su **reti diverse** (es. PC in Wi-Fi / LAN e iPhone in 4G/5G):
     ```powershell
     npx expo start --tunnel
     ```
5. Scansiona il QR Code mostrato nel terminale con la Fotocamera dell'iPhone per aprirla in **Expo Go**.

---

## 5. Come pubblicare aggiornamenti su Expo Cloud (modalità 4G/5G a PC spento)

L'app è configurata per ricevere aggiornamenti OTA tramite **Expo EAS Update**:

- Link permanente di produzione:
  `exp://u.expo.dev/1a4d9edd-5770-4e01-9e18-79651b953919?channel-name=production&runtime-version=exposdk:58.0.0`
- Per pubblicare nuove modifiche verso la versione Cloud (con l'account Expo proprietario del progetto):
  ```powershell
  npx eas-cli login
  npm run publish
  ```
- **Se qualcun altro fa un fork e vuole usare il proprio account Expo indipendente**:
  1. Crea un account gratuito su [expo.dev](https://expo.dev/).
  2. Modifica `owner` in `app.json` e inizializza il tuo progetto EAS con:
     ```powershell
     npx eas-cli login
     npx eas-cli init
     ```
     Questo aggiornerà `extra.eas.projectId` e `updates.url` in `app.json` con il tuo nuovo ID progetto e ti permetterà di generare un nuovo QR Code personale.

---

## 6. Come compilare un'app iOS standalone senza Expo Go (opzionale)

Se preferisci installare l'app direttamente su iPhone senza usare Expo Go (richiede un account **Apple Developer** a pagamento oltre all'account gratuito **Expo**):

```powershell
npm install -g eas-cli
eas login
eas build -p ios --profile preview
```

Expo compila il progetto sui suoi server Mac nel cloud e fornisce il link/QR per l'installazione diretta su iPhone.
