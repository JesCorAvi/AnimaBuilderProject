export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  AI?: Ai;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  ALLOWED_EMAILS?: string;
  ENABLE_DEV_AUTH?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface CharacterSummaryRow {
  id: string;
  name: string;
  race: string;
  category: string;
  level: number;
  gnosis: number;
  portraitUrl: string;
  currentHp: number | null;
  currentFatigue: number | null;
  currentKi: number | null;
  currentZeon: number | null;
  currentCv: number | null;
  isPublic: boolean;
  shareId: string | null;
  createdAt: string;
  updatedAt: string;
}
