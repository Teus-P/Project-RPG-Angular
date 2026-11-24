export type AttackTestOutcome = 'HIT' | 'ATTACKER_FAILED' | 'DEFENDED' | 'TIE'

export interface AttackTestRequest {
  attackerId: number
  targetId: number
  weaponId: number
  attackerRoll: number | null
  defenderRoll: number | null
  attackerModifier: number
  defenderModifier: number
  defenderSkill: string | null
}

export interface TestSide {
  skillType: string | null
  characteristicType: string | null
  skillValue: number
  advantageBonus: number
  modifier: number
  target: number
  roll: number
  rolledAutomatically: boolean
  successLevel: number
  success: boolean
}

export interface DefenderOption {
  skillType: string
  characteristicType: string | null
  value: number
}

export interface AttackTestResult {
  opposed: boolean
  attacker: TestSide
  defender: TestSide | null
  defenderOptions: DefenderOption[]
  outcome: AttackTestOutcome
  repeatedTimes: number
  damageSuccessLevel: number
  bodyLocalization: string
}
