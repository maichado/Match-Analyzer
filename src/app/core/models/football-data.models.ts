export type MatchStatus =
  | 'SCHEDULED'
  | 'TIMED'
  | 'IN_PLAY'
  | 'PAUSED'
  | 'FINISHED'
  | 'POSTPONED'
  | 'CANCELLED'
  | 'SUSPENDED';

export interface Competition {
  id: number;
  name: string;
  code?: string;
  type?: string;
  emblem?: string | null;
}

export interface Team {
  id: number;
  name: string;
  shortName?: string;
  tla?: string;
  crest: string;
}

export interface ScoreSlice {
  home: number | null;
  away: number | null;
}

export interface Score {
  winner: 'HOME_TEAM' | 'AWAY_TEAM' | 'DRAW' | null;
  fullTime: ScoreSlice;
  halfTime?: ScoreSlice;
}

export interface Match {
  id: number;
  utcDate: string;
  status: MatchStatus;
  matchday: number | null;
  stage: string;
  group?: string | null;
  lastUpdated?: string;
  minute?: number | null;
  injuryTime?: number | null;
  attendance?: number | null;
  competition?: Competition;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
}

export interface MatchesResponse {
  matches: Match[];
  resultSet?: { count: number; competitions?: string; first?: string; last?: string };
}

export interface TeamMatchesResponse {
  matches: Match[];
}

export interface TeamDetail extends Team {
  website?: string | null;
  founded?: number | null;
  clubColors?: string | null;
}
