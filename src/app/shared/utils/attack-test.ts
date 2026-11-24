import {AttackTestResult, DefenderOption, TestSide} from "../../core/model/receive-damage/attack-test.model";
import {TextResourceService} from "../../core/services/text-resource-service/text-resource.service";

const signed = (value: number) => value > 0 ? `+${value}` : `${value}`

export function formatSuccessLevel(side: Pick<TestSide, 'successLevel' | 'success'>): string {
  if (side.successLevel === 0) {
    return side.success ? '+0' : '-0'
  }
  return signed(side.successLevel)
}

export function testSkillName(skillType: string | null, characteristicType: string | null): string {
  if (skillType) {
    return TextResourceService.getTranslation('skills', skillType).nameTranslation
  }
  return characteristicType ? TextResourceService.getTranslation('characteristics', characteristicType).nameTranslation : ''
}

export function describeDefenderOption(option: DefenderOption): string {
  return `${TextResourceService.getTranslation('skills', option.skillType).nameTranslation} ${option.value}`
}

export function describeTestSide(side: TestSide): string {
  const text = TextResourceService.getText()
  const parts: string[] = [`${side.skillValue}`]
  if (side.advantageBonus !== 0) {
    parts.push(`${signed(side.advantageBonus)} ${text.advantageLabel}`)
  }
  if (side.modifier !== 0) {
    parts.push(signed(side.modifier))
  }
  const target = parts.length > 1 ? `${side.target} (${parts.join(' ')})` : `${side.target}`
  const mark = side.success ? '✓' : '✗'
  return `${testSkillName(side.skillType, side.characteristicType)} ${target}: ${text.testRollLabel} ${side.roll}, ` +
    `${text.successPointsShortLabel} ${formatSuccessLevel(side)} ${mark}`
}

export function describeTestOutcome(result: AttackTestResult): string {
  const text = TextResourceService.getText()
  switch (result.outcome) {
    case 'HIT':
      return `${text.testHitLabel}: ${text.damageSuccessPointsLabel} ${result.damageSuccessLevel}`
    case 'DEFENDED':
      return text.testDefendedLabel
    case 'TIE':
      return text.testTieLabel
    default:
      return text.testMissLabel
  }
}

export function describeTestRepeats(result: AttackTestResult): string {
  return result.repeatedTimes > 0 ? `${TextResourceService.getText().testRepeatedLabel}: ${result.repeatedTimes}` : ''
}
