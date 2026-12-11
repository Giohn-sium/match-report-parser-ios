# Installazione su iPhone tramite QR Code — Referto S4Y

Questa guida spiega passo dopo passo come avere **Referto S4Y** sul tuo iPhone e usarla ovunque (in Wi-Fi, 4G o 5G, anche a PC spento).

---

## QR Code dell'app (Expo Cloud — Produzione)

Inquadra questo QR Code con la **Fotocamera** dell'iPhone dopo aver completato il **Passo 1**:

![QR Code Referto S4Y](./expo-cloud-qr.png)

**Link diretto permanente** *(utile se stai leggendo questa guida direttamente da iPhone)*:
```text
exp://u.expo.dev/1a4d9edd-5770-4e01-9e18-79651b953919?channel-name=production&runtime-version=exposdk:58.0.0
```

---

## Tutti i passi da seguire con l'iPhone

### Passo 1 — Scarica **Expo Go** dall'App Store
1. Apri l'**App Store** sul tuo iPhone.
2. Cerca **`Expo Go`** (sviluppatore: *650 Industries, Inc.*).
3. Scarica e installa l'app (è **gratuita** e non richiede registrazione).
4. Assicurati che Expo Go sia aggiornata all'ultima versione disponibile (compatibile con **Expo SDK 58**).

---

### Passo 2 — Apri Referto S4Y con il QR Code
1. Apri l'app **Fotocamera** dell'iPhone.
2. Inquadra il **QR Code** qui sopra.
3. Tocca il banner giallo/blu **"Apri in Expo Go"** che compare sullo schermo.
4. Attendi qualche secondo il primo scaricamento dell'app.
   - *Se stai leggendo questa guida direttamente su iPhone*: copia il link `exp://u.expo.dev/...` qui sopra, incollalo nella barra indirizzi di **Safari**, premi **Vai** e conferma **"Apri in Expo Go"**.

---

### Passo 3 — (Consigliato) Crea l'icona sulla schermata Home dell'iPhone
In questo modo aprirai **Referto S4Y** con un solo tocco, come una normale app, senza dover più scansionare il QR Code:

1. Apri l'app Apple **Comandi Rapidi** (*Shortcuts*, già installata su iPhone).
2. Tocca il pulsante **`+`** in alto a destra per creare un nuovo comando rapido.
3. Tocca **Aggiungi azione**, cerca **`Apri URL`** (oppure *Open URLs*) e selezionala.
4. Tocca il campo azzurro **`URL`** e incolla esattamente questo indirizzo:
   ```text
   exp://u.expo.dev/1a4d9edd-5770-4e01-9e18-79651b953919?channel-name=production&runtime-version=exposdk:58.0.0
   ```
5. Tocca l'icona di condivisione (o il menu con la freccia in basso/alto vicino al titolo) e scegli **"Aggiungi alla schermata Home"**.
6. Rinomina il collegamento in **`Referto S4Y`** (puoi anche scegliere icona e colore) e tocca **Aggiungi**.

Da questo momento troverai l'icona **Referto S4Y** sulla tua Home e funzionerà sia in Wi-Fi che in 4G/5G a PC spento.

---

### Passo 4 — Crea la tua Gemini API Key gratuita (solo la prima volta)
L'app utilizza l'intelligenza artificiale di Google Gemini per leggere Mod. 2, distinte e taccuino. Ognuno usa la propria chiave gratuita personale:

1. Su iPhone (o PC), apri Safari e vai su: [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Accedi con il tuo **account Google**.
3. Tocca **Create API key** e conferma la creazione.
4. Copia la chiave generata (inizia con `AIza...`).

---

### Passo 5 — Configura le Impostazioni dentro l'app
1. Apri **Referto S4Y** su iPhone.
2. Tocca **Impostazioni** in alto a destra.
3. Incolla la tua **Gemini API Key** nel primo campo.
4. *(Consigliato ma facoltativo)* Inserisci il tuo **Codice Meccanografico / Utente** e la **Password** di **Sinfonia4You** per far sì che l'app esegua il login automaticamente.
   - Se preferisci non salvarli, puoi comunque fare il login a mano nella pagina web dentro l'app.
5. Imposta i **Default Referto** (es. intervallo `10` minuti, svolgimento, misure d'ordine, ambulanza).
6. Premi **Salva Impostazioni**: vedrai il messaggio di conferma e i badge verdi **`Salvata ✓`**.

> **Privacy**: chiave API e credenziali restano memorizzate **solo nel Keychain cifrato del tuo iPhone**. Nessun altro può leggerle.

---

### Passo 6 — Primo utilizzo sul campo (permessi e flusso gara)
1. Alla prima foto o selezione dalla galleria, iOS chiederà il permesso per **Fotocamera** e **Libreria Foto**: tocca **Consenti**.
2. Carica i 4 documenti:
   - **1. Mod. 2**
   - **2. Distinta Casa**
   - **3. Distinta Fuori**
   - **4. Taccuino Arbitrale** *(usato solo per l'estrazione, non viene allegato)*
3. Tocca **Estrai ed Elabora Dati** e attendi l'elaborazione AI.
4. Controlla i dati nella schermata **Verifica Dati** (e scrivi la descrizione dei fatti se ci sono espulsioni).
5. Tocca **Vai a Sinfonia4You →**: l'app apre il portale, compila tutte le schede, carica i 3 allegati e salva la bozza premendo **`Salva Tutto`**.
6. Verifica tutto nella pagina di Sinfonia4You e premi tu manualmente **`Invia al G.S.`** quando sei pronto.

---

## Risoluzione problemi comuni

- **La fotocamera non apre il link**: verifica che **Expo Go** sia già installata; in alternativa incolla il link `exp://u.expo.dev/...` direttamente in Safari.
- **Avviso di versione SDK non compatibile**: aggiorna l'app **Expo Go** dall'App Store (serve il supporto a **SDK 58**).
- **Errore temporaneo durante l'estrazione AI**: controlla la connessione internet e che la Gemini API Key in *Impostazioni* sia stata copiata senza spazi; se i server Google sono momentaneamente occupati, riprova dopo qualche secondo.
- **Accesso Sinfonia4You interrotto o con codice di sicurezza**: completa il login manualmente nella finestra web dell'app e poi premi **`Avvia Automatico`** / **`Compila Bozza`**.
