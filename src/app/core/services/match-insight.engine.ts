import { Match } from '../models/football-data.models';

export type FormLetter = 'W' | 'D' | 'L';

export interface TeamForm {
  sequence: FormLetter[];
  played: number;
  points: number;
  unbeatenRun: number;
  goalsForAvg: number;
  goalsAgainstAvg: number;
}

export interface WinProbability {
  home: number;
  draw: number;
  away: number;
}

export type InsightTone = 'accent' | 'danger' | 'info' | 'neutral';

export interface Insight {
  id: string;
  title: string;
  body: string;
  tone: InsightTone;
}

export interface MomentumPoint {
  label: string;
  value: number;
}

function mulberry32(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function resultForTeam(match: Match, teamId: number): FormLetter | null {
  if (match.status !== 'FINISHED') return null;
  const { fullTime } = match.score;
  const gh = fullTime.home ?? 0;
  const ga = fullTime.away ?? 0;
  const isHome = match.homeTeam.id === teamId;
  const gf = isHome ? gh : ga;
  const gc = isHome ? ga : gh;
  if (gf > gc) return 'W';
  if (gf === gc) return 'D';
  return 'L';
}

export function pickFinishedMatchesForTeam(matches: Match[], teamId: number, take = 8): Match[] {
  const filtered = matches
    .filter((m) => m.homeTeam.id === teamId || m.awayTeam.id === teamId)
    .filter((m) => m.status === 'FINISHED')
    .sort((a, b) => Date.parse(b.utcDate) - Date.parse(a.utcDate));
  return filtered.slice(0, take);
}

export function deriveTeamForm(matches: Match[], teamId: number): TeamForm {
  const recent = pickFinishedMatchesForTeam(matches, teamId, 8);
  const letters = recent
    .map((m) => resultForTeam(m, teamId))
    .filter((x): x is FormLetter => x !== null);

  let points = 0;
  let gfs = 0;
  let gcs = 0;
  for (const m of recent) {
    const letter = resultForTeam(m, teamId);
    if (!letter) continue;
    const isHome = m.homeTeam.id === teamId;
    const gh = m.score.fullTime.home ?? 0;
    const ga = m.score.fullTime.away ?? 0;
    gfs += isHome ? gh : ga;
    gcs += isHome ? ga : gh;
    points += letter === 'W' ? 3 : letter === 'D' ? 1 : 0;
  }

  let unbeatenRun = 0;
  for (const letter of letters) {
    if (letter === 'L') break;
    unbeatenRun += 1;
  }

  const played = letters.length;
  const goalsForAvg = played ? gfs / played : 0;
  const goalsAgainstAvg = played ? gcs / played : 0;

  return {
    sequence: letters.slice(0, 5),
    played,
    points,
    unbeatenRun,
    goalsForAvg,
    goalsAgainstAvg,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function estimateWinProbability(
  match: Match,
  homeForm: TeamForm,
  awayForm: TeamForm,
): WinProbability {
  let home = 0.36;
  let draw = 0.27;
  let away = 0.37;

  const hf = homeForm.played > 0 ? homeForm.points / (homeForm.played * 3) : 0.45;
  const af = awayForm.played > 0 ? awayForm.points / (awayForm.played * 3) : 0.45;

  home += (hf - af) * 0.22;

  const gdEdge =
    (homeForm.goalsForAvg - homeForm.goalsAgainstAvg) / 3 -
    (awayForm.goalsForAvg - awayForm.goalsAgainstAvg) / 3;
  home += gdEdge * 0.08;

  away -= (hf - af) * 0.22;
  away -= gdEdge * 0.08;

  if (match.status === 'FINISHED') {
    const gh = match.score.fullTime.home ?? 0;
    const ga = match.score.fullTime.away ?? 0;
    if (gh > ga) {
      home = 0.92;
      draw = 0.05;
      away = 0.03;
    } else if (ga > gh) {
      away = 0.92;
      draw = 0.05;
      home = 0.03;
    } else {
      draw = 0.92;
      home = 0.04;
      away = 0.04;
    }
  }

  if (match.status === 'IN_PLAY' || match.status === 'PAUSED') {
    const gh = match.score.fullTime.home ?? 0;
    const ga = match.score.fullTime.away ?? 0;
    const minute = clamp(match.minute ?? 55, 1, 95);
    const progress = minute / 95;
    const leader = gh === ga ? 'draw' : gh > ga ? 'home' : 'away';
    const boost = 0.08 + progress * 0.18;
    if (leader === 'home') {
      home += boost;
      away -= boost * 0.55;
      draw -= boost * 0.45;
    } else if (leader === 'away') {
      away += boost;
      home -= boost * 0.55;
      draw -= boost * 0.45;
    } else {
      draw += boost * 0.35;
      home -= boost * 0.18;
      away -= boost * 0.17;
    }
  }

  home = clamp(home, 0.05, 0.9);
  away = clamp(away, 0.05, 0.9);
  draw = clamp(draw, 0.05, 0.55);

  const sum = home + draw + away;
  return {
    home: Math.round((home / sum) * 1000) / 10,
    draw: Math.round((draw / sum) * 1000) / 10,
    away: Math.round((away / sum) * 1000) / 10,
  };
}

export function buildMatchInsights(
  match: Match,
  homeForm: TeamForm,
  awayForm: TeamForm,
  probability: WinProbability,
): Insight[] {
  const insights: Insight[] = [];

  insights.push({
    id: 'prob-split',
    title: 'Modelo heuristico',
    body: `Vitoria casa ${probability.home}% • empate ${probability.draw}% • vitoria fora ${probability.away}%.`,
    tone: 'info',
  });

  const drawBias =
    probability.draw >= probability.home && probability.draw >= probability.away;
  if (drawBias && match.status !== 'FINISHED') {
    insights.push({
      id: 'draw-heavy',
      title: 'Equilibrio projetado',
      body: 'Alta probabilidade relativa de empate frente ao cenario medio.',
      tone: 'accent',
    });
  }

  if (homeForm.unbeatenRun >= 5) {
    insights.push({
      id: 'home-unbeaten',
      title: 'Solidez da casa',
      body: `Mandante invicto ha ${homeForm.unbeatenRun} jogos na amostra recente.`,
      tone: 'accent',
    });
  }

  if (awayForm.unbeatenRun >= 5) {
    insights.push({
      id: 'away-unbeaten',
      title: 'Visitante embalado',
      body: `Visitante sem derrota ha ${awayForm.unbeatenRun} jogos na amostra recente.`,
      tone: 'accent',
    });
  }

  const awayConcedeAway = awayForm.goalsAgainstAvg >= 1.65 && awayForm.played >= 4;
  if (awayConcedeAway) {
    insights.push({
      id: 'away-leaky',
      title: 'Fragilidade defensiva',
      body: 'Visitante costuma sofrer volume relevante de gols na amostra recente.',
      tone: 'danger',
    });
  }

  const homeAttack = homeForm.goalsForAvg >= 2 && homeForm.played >= 4;
  if (homeAttack) {
    insights.push({
      id: 'home-finishing',
      title: 'Volume ofensivo',
      body: 'Mandante apresenta media de gols pro elevada nos ultimos jogos.',
      tone: 'info',
    });
  }

  if (match.status === 'IN_PLAY' || match.status === 'PAUSED') {
    insights.push({
      id: 'live-context',
      title: 'Contexto ao vivo',
      body: `Minuto ~${match.minute ?? '?'} — momentum visual e simulado.`,
      tone: 'neutral',
    });
  }

  insights.push({
    id: 'simulated-momentum',
    title: 'Momentum simulado',
    body: 'Curva de pressao e deterministica por partida para UX premium.',
    tone: 'neutral',
  });

  return insights.slice(0, 8);
}

export function buildSyntheticMomentumSeries(match: Match, slices = 18): MomentumPoint[] {
  const rnd = mulberry32(match.id * 9973);
  const totalMinutes = match.status === 'FINISHED' ? 95 : clamp(match.minute ?? 55, 12, 95);
  const gh = match.score.fullTime.home ?? 0;
  const ga = match.score.fullTime.away ?? 0;
  const bias = clamp((gh - ga) / 6, -0.35, 0.35);

  const points: MomentumPoint[] = [];
  let carry = rnd() * 0.4 - 0.2 + bias;

  for (let i = 0; i < slices; i++) {
    const minute = Math.round((totalMinutes / slices) * (i + 1));
    const noise = rnd() * 1.1 - 0.55;
    carry = clamp(carry * 0.82 + noise + bias * 0.08, -1, 1);
    points.push({
      label: `${minute}'`,
      value: Math.round(carry * 100) / 100,
    });
  }

  return points;
}
