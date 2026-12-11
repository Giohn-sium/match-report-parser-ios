export type DocSlotKey = 'mod2' | 'distintaCasa' | 'distintaFuori' | 'taccuino';

export interface UploadedDoc {
  slot: DocSlotKey;
  label: string;
  uri: string;
  name: string;
  mimeType: 'application/pdf' | 'image/jpeg' | 'image/png';
  sizeBytes: number;
  base64: string;
}

export type TeamSide = 'casa' | 'fuori';

export type DocTypeCode = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7';

export type CaptainRole = '' | 'C' | 'V';

export interface MatchInfo {
  campionato: string;
  girone: string;
  giornata: string;
  dataGara: string; // DD/MM/YYYY
  oraInizio: string; // HH:MM
  squadraCasa: string;
  squadraFuori: string;
  risultatoCasa: number;
  risultatoFuori: number;
  tempiRegolamentariMin: number; // default 45
}

export interface InvolvedPlayer {
  id: string;
  team: TeamSide;
  roleType: 'titolare' | 'riserva';
  shirtNumber: string;
  surname: string;
  name: string;
  birthDate: string; // DD/MM/YYYY
  captainRole: CaptainRole;
  docType: DocTypeCode; // '1' = C.I., '5' = Tessera
  docNumber: string;
  needsReview?: boolean;
  reviewNote?: string;
}

export interface InvolvedStaff {
  id: string;
  team: TeamSide;
  roleCode: string; // '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'
  roleLabel: string;
  surname: string;
  name: string;
  birthDate: string; // DD/MM/YYYY
  docType: DocTypeCode;
  docNumber: string;
  needsReview?: boolean;
  reviewNote?: string;
}

export interface GoalEntry {
  id: string;
  team: TeamSide;
  half: '1' | '2';
  minute: number;
  isPenalty: boolean;
}

export type DisciplinaryCategory =
  | 'AMMONIZIONE_CALCIATORI'
  | 'ESPULSIONE_CALCIATORI'
  | 'AMMONIZIONE_DIRIGENTI'
  | 'ESPULSIONE_DIRIGENTI';

export interface DisciplinaryEntry {
  id: string;
  category: DisciplinaryCategory;
  team: TeamSide;
  half: '1' | '2';
  minute: number;
  shirtNumber?: string;
  personFullName: string; // COGNOME NOME
  taccuinoAbbr: string;
  motivoCode: string;
  description: string; // single line, mandatory for expulsions
  needsDescription: boolean;
}

export interface SubstitutionEntry {
  id: string;
  team: TeamSide;
  half: '1' | '2';
  minute: number;
  outShirtNumber: string;
  outName: string;
  inShirtNumber: string;
  inName: string;
}

export interface MatchDuration {
  tempo1Min: number;
  recupero1Min: number;
  intervalloMin: number; // default 10
  tempo2Min: number;
  recupero2Min: number;
}

export interface AppDefaults {
  svolgimento: '1' | '2' | '3' | '4' | '5' | '6';
  misureOrdine: '1' | '2' | '3' | '4';
  ambulanza: '1' | '2';
  intervalloMinuti: number;
}

export interface SinfoniaCredentials {
  username: string;
  password: string;
}

export interface RefertoData {
  match: MatchInfo;
  defaults: AppDefaults;
  duration: MatchDuration;
  players: InvolvedPlayer[];
  staff: InvolvedStaff[];
  goals: GoalEntry[];
  disciplinary: DisciplinaryEntry[];
  substitutions: SubstitutionEntry[];
  notePubblico: string;
  noteVarie: string;
  warnings: string[];
}

export interface AutomationLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
}
