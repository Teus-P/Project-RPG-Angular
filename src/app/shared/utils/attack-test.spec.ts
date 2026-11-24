import {AttackTestResult, TestSide} from "../../core/model/receive-damage/attack-test.model"
import {TextResourceService} from "../../core/services/text-resource-service/text-resource.service"
import {describeDefenderOption, describeTestOutcome, describeTestRepeats, describeTestSide, formatSuccessLevel, testSkillName} from "./attack-test"

describe('attack test descriptions', () => {
  const text = TextResourceService.getText()

  const side = (init: Partial<TestSide> = {}): TestSide => ({
    skillType: 'MELEE_FENCING', characteristicType: null, skillValue: 55, advantageBonus: 0, modifier: 0,
    target: 55, roll: 30, rolledAutomatically: false, successLevel: 2, success: true, ...init
  })

  describe('formatSuccessLevel', () => {
    it('signs the Success Levels and tells +0 from -0', () => {
      expect(formatSuccessLevel({successLevel: 3, success: true})).toBe('+3')
      expect(formatSuccessLevel({successLevel: -2, success: false})).toBe('-2')
      expect(formatSuccessLevel({successLevel: 0, success: true})).toBe('+0')
      expect(formatSuccessLevel({successLevel: 0, success: false})).toBe('-0')
    })
  })

  describe('testSkillName', () => {
    it('names the skill, or the characteristic that stands in for it', () => {
      expect(testSkillName('DODGE', null)).toBe(TextResourceService.getTranslation('skills', 'DODGE').nameTranslation)
      expect(testSkillName(null, 'AGILITY')).toBe(TextResourceService.getTranslation('characteristics', 'AGILITY').nameTranslation)
      expect(testSkillName(null, null)).toBe('')
    })
  })

  describe('describeTestSide', () => {
    it('shows the target, the roll and the Success Levels', () => {
      expect(describeTestSide(side())).toBe(
        `${testSkillName('MELEE_FENCING', null)} 55: ${text.testRollLabel} 30, ${text.successPointsShortLabel} +2 ✓`)
    })

    it('breaks the target down when there is an advantage or a modifier', () => {
      const description = describeTestSide(side({advantageBonus: 10, modifier: -5, skillValue: 50, target: 55}))

      expect(description).toContain(`55 (50 +10 ${text.advantageLabel} -5)`)
    })

    it('marks a failure', () => {
      const description = describeTestSide(side({success: false, successLevel: -1, roll: 80}))

      expect(description).toContain(`${text.successPointsShortLabel} -1 ✗`)
    })
  })

  it('describeDefenderOption names the skill with its value', () => {
    expect(describeDefenderOption({skillType: 'DODGE', characteristicType: 'AGILITY', value: 40}))
      .toBe(`${testSkillName('DODGE', null)} 40`)
  })

  describe('describeTestOutcome', () => {
    const result = (outcome: AttackTestResult['outcome'], damageSuccessLevel = 0): AttackTestResult => ({
      opposed: true, attacker: side(), defender: side(), defenderOptions: [], outcome, damageSuccessLevel,
      bodyLocalization: 'BODY', repeatedTimes: 0
    })

    it('tells a hit with the Success Levels that go to the damage, and the two kinds of a miss', () => {
      expect(describeTestOutcome(result('HIT', 3))).toBe(`${text.testHitLabel}: ${text.damageSuccessPointsLabel} 3`)
      expect(describeTestOutcome(result('DEFENDED'))).toBe(text.testDefendedLabel)
      expect(describeTestOutcome(result('ATTACKER_FAILED'))).toBe(text.testMissLabel)
    })

    it('tells a tie that has to be rolled again', () => {
      expect(describeTestOutcome(result('TIE'))).toBe(text.testTieLabel)
    })

    it('mentions repeated rolls only when there were some', () => {
      expect(describeTestRepeats({...result('HIT'), repeatedTimes: 0})).toBe('')
      expect(describeTestRepeats({...result('HIT'), repeatedTimes: 2})).toBe(`${text.testRepeatedLabel}: 2`)
    })
  })
})
