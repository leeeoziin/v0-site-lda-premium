// Ranking System for LDA Lobby Premium
// Ranks from lowest to highest: Copper, Bronze, Prata, Ouro, Diamante, Champions

export type RankTier = 'copper' | 'bronze' | 'prata' | 'ouro' | 'diamante' | 'champions'

export interface RankInfo {
  tier: RankTier
  name: string
  minElo: number
  maxElo: number
  color: string
  bgColor: string
  borderColor: string
  icon: string
}

export interface RankThresholds {
  copper: number
  bronze: number
  prata: number
  ouro: number
  diamante: number
  champions: number
}

// Default thresholds
export const DEFAULT_RANK_THRESHOLDS: RankThresholds = {
  copper: 0,
  bronze: 800,
  prata: 1100,
  ouro: 1400,
  diamante: 1700,
  champions: 2000
}

// Rank visual configurations (colors, icons)
export const RANK_CONFIGS: Record<RankTier, Omit<RankInfo, 'minElo' | 'maxElo'>> = {
  copper: {
    tier: 'copper',
    name: 'Copper',
    color: 'text-orange-700',
    bgColor: 'bg-orange-700/20',
    borderColor: 'border-orange-700',
    icon: '🥉'
  },
  bronze: {
    tier: 'bronze',
    name: 'Bronze',
    color: 'text-amber-600',
    bgColor: 'bg-amber-600/20',
    borderColor: 'border-amber-600',
    icon: '🥉'
  },
  prata: {
    tier: 'prata',
    name: 'Prata',
    color: 'text-slate-400',
    bgColor: 'bg-slate-400/20',
    borderColor: 'border-slate-400',
    icon: '🥈'
  },
  ouro: {
    tier: 'ouro',
    name: 'Ouro',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/20',
    borderColor: 'border-yellow-500',
    icon: '🥇'
  },
  diamante: {
    tier: 'diamante',
    name: 'Diamante',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-400/20',
    borderColor: 'border-cyan-400',
    icon: '💎'
  },
  champions: {
    tier: 'champions',
    name: 'Champions',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/20',
    borderColor: 'border-purple-500',
    icon: '👑'
  }
}

// Build ranks array from thresholds
export function buildRanksFromThresholds(thresholds: RankThresholds): RankInfo[] {
  const tiers: RankTier[] = ['copper', 'bronze', 'prata', 'ouro', 'diamante', 'champions']
  
  return tiers.map((tier, index) => {
    const config = RANK_CONFIGS[tier]
    const minElo = thresholds[tier]
    const nextTier = tiers[index + 1]
    const maxElo = nextTier ? thresholds[nextTier] - 1 : Infinity
    
    return {
      ...config,
      minElo,
      maxElo
    }
  })
}

// Default RANKS array (for backwards compatibility)
export const RANKS: RankInfo[] = buildRanksFromThresholds(DEFAULT_RANK_THRESHOLDS)

// Get rank by ELO using custom thresholds
export function getRankByElo(elo: number, thresholds?: RankThresholds): RankInfo {
  const ranks = thresholds ? buildRanksFromThresholds(thresholds) : RANKS
  
  for (const rank of ranks) {
    if (elo >= rank.minElo && elo <= rank.maxElo) {
      return rank
    }
  }
  return ranks[0] // Default to copper
}

// Get rank by ELO using ranks array
export function getRankByEloFromRanks(elo: number, ranks: RankInfo[]): RankInfo {
  for (const rank of ranks) {
    if (elo >= rank.minElo && elo <= rank.maxElo) {
      return rank
    }
  }
  return ranks[0]
}

export function getRankTierValue(tier: RankTier): number {
  const tiers: RankTier[] = ['copper', 'bronze', 'prata', 'ouro', 'diamante', 'champions']
  const index = tiers.indexOf(tier)
  return index >= 0 ? index : 0
}

// Parse thresholds from settings value (JSON string)
export function parseThresholdsFromSettings(settingsValue: string | null | undefined): RankThresholds {
  if (!settingsValue) return DEFAULT_RANK_THRESHOLDS
  
  try {
    const parsed = JSON.parse(settingsValue)
    return {
      copper: parsed.copper ?? DEFAULT_RANK_THRESHOLDS.copper,
      bronze: parsed.bronze ?? DEFAULT_RANK_THRESHOLDS.bronze,
      prata: parsed.prata ?? DEFAULT_RANK_THRESHOLDS.prata,
      ouro: parsed.ouro ?? DEFAULT_RANK_THRESHOLDS.ouro,
      diamante: parsed.diamante ?? DEFAULT_RANK_THRESHOLDS.diamante,
      champions: parsed.champions ?? DEFAULT_RANK_THRESHOLDS.champions
    }
  } catch {
    return DEFAULT_RANK_THRESHOLDS
  }
}

// Stringify thresholds for saving to settings
export function stringifyThresholds(thresholds: RankThresholds): string {
  return JSON.stringify(thresholds)
}

// Balance teams by trying to equalize total ELO
export function balanceTeams(players: { nickname: string; platform: string; elo: number }[]): {
  teamA: typeof players
  teamB: typeof players
} {
  if (players.length !== 10) {
    throw new Error('Need exactly 10 players to balance teams')
  }

  // Sort players by ELO descending
  const sorted = [...players].sort((a, b) => b.elo - a.elo)
  
  const teamA: typeof players = []
  const teamB: typeof players = []
  let teamAElo = 0
  let teamBElo = 0

  // Snake draft: assign players alternating to balance ELO
  for (let i = 0; i < sorted.length; i++) {
    const player = sorted[i]
    
    // Assign to team with lower total ELO
    if (teamA.length < 5 && (teamAElo <= teamBElo || teamB.length >= 5)) {
      teamA.push(player)
      teamAElo += player.elo
    } else if (teamB.length < 5) {
      teamB.push(player)
      teamBElo += player.elo
    } else {
      teamA.push(player)
      teamAElo += player.elo
    }
  }

  return { teamA, teamB }
}

// Calculate average team ELO
export function getTeamAverageElo(players: { elo: number }[]): number {
  if (players.length === 0) return 0
  const total = players.reduce((sum, p) => sum + p.elo, 0)
  return Math.round(total / players.length)
}
