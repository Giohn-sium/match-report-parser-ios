import {
  AMMONIZIONE_CALCIATORI_MOTIVI,
  AMMONIZIONE_DIRIGENTI_MOTIVI,
  ESPULSIONE_CALCIATORI_MOTIVI,
  ESPULSIONE_DIRIGENTI_MOTIVI,
} from '../constants/sinfoniaSchema';
import {
  AppDefaults,
  DocSlotKey,
  RefertoData,
  UploadedDoc,
} from '../types/referto';

const INTERACTIONS_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/interactions';
const MODEL_FALLBACK_CHAIN = [
  'gemini-3.8-flash',
  'gemini-4-carbon',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
] as const;
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const REFERTO_JSON_SCHEMA = {
  type: 'object',
  properties: {
    match: {
      type: 'object',
      properties: {
        campionato: { type: 'string' },
        girone: { type: 'string' },
        giornata: { type: 'string' },
        dataGara: { type: 'string', description: 'DD/MM/YYYY' },
        oraInizio: { type: 'string', description: 'HH:MM' },
        squadraCasa: { type: 'string' },
        squadraFuori: { type: 'string' },
        risultatoCasa: { type: 'integer' },
        risultatoFuori: { type: 'integer' },
        tempiRegolamentariMin: { type: 'integer' },
      },
      required: [
        'campionato',
        'girone',
        'dataGara',
        'squadraCasa',
        'squadraFuori',
        'risultatoCasa',
        'risultatoFuori',
        'tempiRegolamentariMin',
      ],
    },
    duration: {
      type: 'object',
      properties: {
        tempo1Min: { type: 'integer' },
        recupero1Min: { type: 'integer' },
        tempo2Min: { type: 'integer' },
        recupero2Min: { type: 'integer' },
      },
      required: ['tempo1Min', 'recupero1Min', 'tempo2Min', 'recupero2Min'],
    },
    players: {
      type: 'array',
      description:
        'ONLY players who were booked, sent off, or substituted (both exiting and entering).',
      items: {
        type: 'object',
        properties: {
          team: { type: 'string', enum: ['casa', 'fuori'] },
          roleType: { type: 'string', enum: ['titolare', 'riserva'] },
          shirtNumber: { type: 'string' },
          surname: { type: 'string' },
          name: { type: 'string' },
          birthDate: { type: 'string', description: 'DD/MM/YYYY' },
          captainRole: { type: 'string', enum: ['', 'C', 'V'] },
          docType: {
            type: 'string',
            enum: ['1', '2', '3', '4', '5', '6', '7'],
            description: '1=Carta d Identita, 5=Tessera LND/FIGC',
          },
          docNumber: { type: 'string' },
          needsReview: { type: 'boolean' },
          reviewNote: { type: 'string' },
        },
        required: [
          'team',
          'roleType',
          'shirtNumber',
          'surname',
          'name',
          'birthDate',
          'captainRole',
          'docType',
          'docNumber',
        ],
      },
    },
    staff: {
      type: 'array',
      description:
        'ONLY managers/coaches/assistants/medics who were booked, sent off, or otherwise sanctioned.',
      items: {
        type: 'object',
        properties: {
          team: { type: 'string', enum: ['casa', 'fuori'] },
          roleCode: {
            type: 'string',
            enum: ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
          },
          roleLabel: { type: 'string' },
          surname: { type: 'string' },
          name: { type: 'string' },
          birthDate: { type: 'string' },
          docType: { type: 'string', enum: ['1', '2', '3', '4', '5', '6', '7'] },
          docNumber: { type: 'string' },
          needsReview: { type: 'boolean' },
          reviewNote: { type: 'string' },
        },
        required: [
          'team',
          'roleCode',
          'roleLabel',
          'surname',
          'name',
          'docType',
          'docNumber',
        ],
      },
    },
    goals: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          team: { type: 'string', enum: ['casa', 'fuori'] },
          half: { type: 'string', enum: ['1', '2'] },
          minute: { type: 'integer' },
          isPenalty: {
            type: 'boolean',
            description: 'true if R appears next to goal minute on taccuino',
          },
        },
        required: ['team', 'half', 'minute', 'isPenalty'],
      },
    },
    disciplinary: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: [
              'AMMONIZIONE_CALCIATORI',
              'ESPULSIONE_CALCIATORI',
              'AMMONIZIONE_DIRIGENTI',
              'ESPULSIONE_DIRIGENTI',
            ],
          },
          team: { type: 'string', enum: ['casa', 'fuori'] },
          half: { type: 'string', enum: ['1', '2'] },
          minute: { type: 'integer' },
          shirtNumber: { type: 'string' },
          personFullName: { type: 'string', description: 'COGNOME NOME' },
          taccuinoAbbr: { type: 'string' },
          motivoCode: { type: 'string' },
          needsDescription: { type: 'boolean' },
        },
        required: [
          'category',
          'team',
          'half',
          'minute',
          'personFullName',
          'taccuinoAbbr',
          'motivoCode',
          'needsDescription',
        ],
      },
    },
    substitutions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          team: { type: 'string', enum: ['casa', 'fuori'] },
          half: { type: 'string', enum: ['1', '2'] },
          minute: { type: 'integer' },
          outShirtNumber: { type: 'string' },
          outName: { type: 'string' },
          inShirtNumber: { type: 'string' },
          inName: { type: 'string' },
        },
        required: [
          'team',
          'half',
          'minute',
          'outShirtNumber',
          'outName',
          'inShirtNumber',
          'inName',
        ],
      },
    },
    warnings: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'match',
    'duration',
    'players',
    'staff',
    'goals',
    'disciplinary',
    'substitutions',
    'warnings',
  ],
};

function buildPrompt(): string {
  const formatMotivi = (list: { value: string; label: string }[]) =>
    list.map((m) => `${m.value}: ${m.label}`).join('\n');

  return `Sei un assistente arbitrale AIA/FIGC. Analizza i 4 documenti allegati della gara (Mod. 2, Distinta Casa, Distinta Fuori, Taccuino) ed estrai il JSON strutturato per compilare Sinfonia4You.

REGOLE RIGIDE DI ESTRAZIONE:
1. MOD. 2 come riferimento principale: estrai campionato, girone, giornata, data, squadre Casa (Ospitante) e Fuori (Ospitata), risultato, ammoniti, espulsi (calciatori e tecnici/dirigenti) e sostituzioni (numeri, minuto, tempo).
2. DISTINTE (Casa e Fuori): estrai SOLO i calciatori e i dirigenti/tecnici che hanno compiuto un'azione (ammonito, espulso, oppure sostituito — sia USCENTE sia ENTRANTE, inclusi eventuali Dirigenti Accompagnatori o Assistenti di Parte sanzionati).
   - NON includere giocatori che non hanno fatto ammonizioni, espulsioni o sostituzioni.
   - Se un giocatore coinvolto è Capitano o Vice-Capitano sulla distinta, valorizza captainRole = "C" o "V".
   - docType: "1" per C.I. (Carta d'Identità), "5" per Tess. (Tessera LND/FIGC), altrimenti il codice appropriato.
   - Se una cifra del documento è sbiadita o poco leggibile, segnala needsReview=true e aggiungi un avviso in warnings.
3. TACCUINO:
   - Recuperi 1°T e 2°T (0 se non indicato).
   - Minuti dei gol: se accanto al minuto compare "R" (es. "20 R" o "20' R"), imposta isPenalty=true.
   - Riga orizzontale nelle colonne disciplinari: tutto ciò che è SOPRA la riga orizzontale è 1° Tempo (half="1"); tutto ciò che è SOTTO è 2° Tempo (half="2"). Controlla coerenza con l'ingresso dei sostituti!
   - Mappa le abbreviazioni del taccuino al motivoCode esatto tra quelli sotto (es. IMP->2, SPA->3, TRAT->4, PRO calciatore->18, PRO dirigente->57/66, DOGSO amm->42, DOGSO esp->50/49, GFG->52, CV->51, OFF->29, 2A/DA->30 o 71).
4. ESPULSIONI: per ogni riga di ESPULSIONE_CALCIATORI o ESPULSIONE_DIRIGENTI imposta needsDescription=true e aggiungi un avviso in warnings chiedendo all'arbitro di scrivere la motivazione/descrizione dei fatti.

CODICI MOTIVO AMMONIZIONE_CALCIATORI:
${formatMotivi(AMMONIZIONE_CALCIATORI_MOTIVI)}

CODICI MOTIVO ESPULSIONE_CALCIATORI:
${formatMotivi(ESPULSIONE_CALCIATORI_MOTIVI)}

CODICI MOTIVO AMMONIZIONE_DIRIGENTI:
${formatMotivi(AMMONIZIONE_DIRIGENTI_MOTIVI)}

CODICI MOTIVO ESPULSIONE_DIRIGENTI:
${formatMotivi(ESPULSIONE_DIRIGENTI_MOTIVI)}`;
}

function buildInputItem(doc: UploadedDoc) {
  const labelPart = {
    type: 'text',
    text: `--- DOCUMENTO: ${doc.label} (${doc.slot}) ---`,
  };
  const mediaPart =
    doc.mimeType === 'application/pdf'
      ? {
          type: 'document',
          data: doc.base64,
          mime_type: 'application/pdf',
        }
      : {
          type: 'image',
          data: doc.base64,
          mime_type: doc.mimeType,
        };
  return [labelPart, mediaPart];
}

function extractJsonText(interactionResponse: any): string {
  if (typeof interactionResponse?.output_text === 'string' && interactionResponse.output_text.trim()) {
    return interactionResponse.output_text;
  }
  const steps = Array.isArray(interactionResponse?.steps)
    ? interactionResponse.steps
    : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step?.type === 'model_output' && Array.isArray(step.content)) {
      const texts = step.content
        .filter((c: any) => c?.type === 'text' && typeof c.text === 'string')
        .map((c: any) => c.text);
      if (texts.length > 0) return texts.join('\n');
    }
  }
  const outputs = Array.isArray(interactionResponse?.outputs)
    ? interactionResponse.outputs
    : [];
  for (let i = outputs.length - 1; i >= 0; i--) {
    const out = outputs[i];
    if (typeof out?.text === 'string' && out.text.trim()) {
      return out.text;
    }
  }
  throw new Error('Risposta Gemini vuota o formato non riconosciuto.');
}

async function callGeminiWithRetry(apiKey: string, inputItems: any[]): Promise<any> {
  let lastError = 'Errore sconosciuto nella chiamata a Gemini API.';

  for (const model of MODEL_FALLBACK_CHAIN) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const response = await fetch(INTERACTIONS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim(),
        },
        body: JSON.stringify({
          model,
          store: false,
          input: inputItems,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: REFERTO_JSON_SCHEMA,
          },
        }),
      });

      if (response.ok) {
        return await response.json();
      }

      const errBody = await response.text();
      lastError = `Errore Gemini API (${model}, HTTP ${response.status}): ${errBody.slice(0, 260)}`;

      if (response.status === 404) {
        break;
      }

      if (!RETRYABLE_STATUSES.has(response.status)) {
        throw new Error(lastError);
      }

      if (attempt === 1) {
        await sleep(1800);
      }
    }
  }

  throw new Error(
    `I modelli Gemini sono momentaneamente sovraccarichi. Riprova tra qualche secondo.\n\nDettaglio: ${lastError}`
  );
}

export async function extractRefertoFromDocs(
  apiKey: string,
  docs: Record<DocSlotKey, UploadedDoc | null>,
  defaults: AppDefaults
): Promise<RefertoData> {
  if (!apiKey.trim()) {
    throw new Error('Inserisci la tua Gemini API Key nelle Impostazioni prima di procedere.');
  }

  const orderedSlots: DocSlotKey[] = [
    'mod2',
    'distintaCasa',
    'distintaFuori',
    'taccuino',
  ];
  const presentDocs = orderedSlots
    .map((k) => docs[k])
    .filter((d): d is UploadedDoc => Boolean(d));

  if (presentDocs.length < 4) {
    throw new Error('Carica tutti e 4 i file (Mod. 2, Distinta Casa, Distinta Fuori, Taccuino).');
  }

  const inputItems: any[] = [{ type: 'text', text: buildPrompt() }];
  for (const doc of presentDocs) {
    inputItems.push(...buildInputItem(doc));
  }

  const payload = await callGeminiWithRetry(apiKey, inputItems);
  const rawJson = extractJsonText(payload);
  const parsed = JSON.parse(rawJson);

  const uid = (prefix: string, idx: number) => `${prefix}_${idx}_${Date.now()}`;

  const disciplinary = (parsed.disciplinary ?? []).map((d: any, i: number) => {
    const isExpulsion =
      d.category === 'ESPULSIONE_CALCIATORI' ||
      d.category === 'ESPULSIONE_DIRIGENTI';
    return {
      id: uid('disc', i),
      category: d.category,
      team: d.team,
      half: d.half === '1' ? '1' : '2',
      minute: Number(d.minute) || 1,
      shirtNumber: d.shirtNumber ?? '',
      personFullName: String(d.personFullName ?? '').toUpperCase().trim(),
      taccuinoAbbr: String(d.taccuinoAbbr ?? '').toUpperCase().trim(),
      motivoCode: String(d.motivoCode ?? ''),
      description: '',
      needsDescription: Boolean(d.needsDescription || isExpulsion),
    };
  });

  const warnings: string[] = Array.isArray(parsed.warnings)
    ? [...parsed.warnings]
    : [];

  const hasExpulsions = disciplinary.some((d: any) => d.needsDescription);
  if (
    hasExpulsions &&
    !warnings.some((w) => w.toLowerCase().includes('espulsion'))
  ) {
    warnings.unshift(
      'Rilevata almeno una espulsione: scrivi la descrizione dei fatti prima di compilare Sinfonia4You.'
    );
  }

  return {
    match: {
      campionato: parsed.match?.campionato ?? '',
      girone: parsed.match?.girone ?? '',
      giornata: parsed.match?.giornata ?? '',
      dataGara: parsed.match?.dataGara ?? '',
      oraInizio: parsed.match?.oraInizio ?? '14:30',
      squadraCasa: parsed.match?.squadraCasa ?? '',
      squadraFuori: parsed.match?.squadraFuori ?? '',
      risultatoCasa: Number(parsed.match?.risultatoCasa ?? 0),
      risultatoFuori: Number(parsed.match?.risultatoFuori ?? 0),
      tempiRegolamentariMin: Number(parsed.match?.tempiRegolamentariMin ?? 45),
    },
    defaults: { ...defaults },
    duration: {
      tempo1Min: Number(parsed.duration?.tempo1Min ?? parsed.match?.tempiRegolamentariMin ?? 45),
      recupero1Min: Number(parsed.duration?.recupero1Min ?? 0),
      intervalloMin: defaults.intervalloMinuti,
      tempo2Min: Number(parsed.duration?.tempo2Min ?? parsed.match?.tempiRegolamentariMin ?? 45),
      recupero2Min: Number(parsed.duration?.recupero2Min ?? 0),
    },
    players: (parsed.players ?? []).map((p: any, i: number) => ({
      id: uid('ply', i),
      team: p.team === 'fuori' ? 'fuori' : 'casa',
      roleType: p.roleType === 'riserva' ? 'riserva' : 'titolare',
      shirtNumber: String(p.shirtNumber ?? ''),
      surname: String(p.surname ?? '').toUpperCase().trim(),
      name: String(p.name ?? '').toUpperCase().trim(),
      birthDate: String(p.birthDate ?? ''),
      captainRole: p.captainRole === 'C' || p.captainRole === 'V' ? p.captainRole : '',
      docType: p.docType ?? '1',
      docNumber: String(p.docNumber ?? '').toUpperCase().trim(),
      needsReview: Boolean(p.needsReview),
      reviewNote: p.reviewNote ?? '',
    })),
    staff: (parsed.staff ?? []).map((s: any, i: number) => ({
      id: uid('stf', i),
      team: s.team === 'fuori' ? 'fuori' : 'casa',
      roleCode: String(s.roleCode ?? '3'),
      roleLabel: String(s.roleLabel ?? 'Dirigente Responsabile'),
      surname: String(s.surname ?? '').toUpperCase().trim(),
      name: String(s.name ?? '').toUpperCase().trim(),
      birthDate: String(s.birthDate ?? ''),
      docType: s.docType ?? '5',
      docNumber: String(s.docNumber ?? '').toUpperCase().trim(),
      needsReview: Boolean(s.needsReview),
      reviewNote: s.reviewNote ?? '',
    })),
    goals: (parsed.goals ?? []).map((g: any, i: number) => ({
      id: uid('gol', i),
      team: g.team === 'fuori' ? 'fuori' : 'casa',
      half: g.half === '1' ? '1' : '2',
      minute: Number(g.minute) || 1,
      isPenalty: Boolean(g.isPenalty),
    })),
    disciplinary,
    substitutions: (parsed.substitutions ?? []).map((sub: any, i: number) => ({
      id: uid('sub', i),
      team: sub.team === 'fuori' ? 'fuori' : 'casa',
      half: sub.half === '1' ? '1' : '2',
      minute: Number(sub.minute) || 1,
      outShirtNumber: String(sub.outShirtNumber ?? ''),
      outName: String(sub.outName ?? '').toUpperCase().trim(),
      inShirtNumber: String(sub.inShirtNumber ?? ''),
      inName: String(sub.inName ?? '').toUpperCase().trim(),
    })),
    notePubblico: '',
    noteVarie: '',
    warnings,
  };
}
