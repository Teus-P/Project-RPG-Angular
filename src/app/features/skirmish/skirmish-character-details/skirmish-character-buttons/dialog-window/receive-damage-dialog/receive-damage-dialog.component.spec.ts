import {fakeAsync, TestBed, tick} from '@angular/core/testing'
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog'
import {ReceiveDamageDialog} from './receive-damage-dialog.component'
import {SkirmishService} from '../../../../../../core/services/skirmish-service/skirmish.service'
import {SkirmishCharacter} from '../../../../../../core/model/skirmish/skirmish-character.model'
import {AttackWeapon} from '../../../../../../core/model/receive-damage/attack-result.model'
import {AttackTestResult, DefenderOption, TestSide} from '../../../../../../core/model/receive-damage/attack-test.model'

describe('ReceiveDamageDialog attack test', () => {
  const target = <SkirmishCharacter><unknown>{id: 2, character: {name: 'Target', weapons: []}}
  const attacker = <SkirmishCharacter><unknown>{id: 1, character: {name: 'Attacker', weapons: []}}
  const melee: AttackWeapon = {id: 10, nameTranslation: 'Sword', weaponType: {name: 'MELEE'}}
  const ranged: AttackWeapon = {id: 11, nameTranslation: 'Bow', weaponType: {name: 'RANGED'}}
  const options: DefenderOption[] = [
    {skillType: 'MELEE_PARRY', characteristicType: null, value: 62},
    {skillType: 'DODGE', characteristicType: 'AGILITY', value: 35}
  ]
  let skirmishService: jasmine.SpyObj<SkirmishService>
  let dialogRef: jasmine.SpyObj<MatDialogRef<ReceiveDamageDialog>>
  let dialog: ReceiveDamageDialog

  const side = (init: Partial<TestSide> = {}): TestSide => ({
    skillType: 'MELEE_BASIC', characteristicType: null, skillValue: 50, advantageBonus: 0, modifier: 0,
    target: 50, roll: 30, rolledAutomatically: false, successLevel: 2, success: true, ...init
  })

  const result = (init: Partial<AttackTestResult> = {}): AttackTestResult => ({
    opposed: true, attacker: side({roll: 34}), defender: side({roll: 80, successLevel: -3, success: false}),
    defenderOptions: options, outcome: 'HIT', repeatedTimes: 0, damageSuccessLevel: 5, bodyLocalization: 'RIGHT_ARM',
    ...init
  })

  const open = async (weapons: AttackWeapon[] = [melee]) => {
    skirmishService.getAttackWeapons.and.resolveTo(weapons)
    dialog = TestBed.runInInjectionContext(() =>
      new ReceiveDamageDialog({target, attacker}, dialogRef, skirmishService))
    dialog.ngOnInit()
    await Promise.resolve()
    await Promise.resolve()
  }

  beforeEach(() => {
    skirmishService = jasmine.createSpyObj<SkirmishService>('SkirmishService',
      ['getAttackWeapons', 'getDefenderOptions', 'resolveAttackTest', 'previewDamage'])
    skirmishService.getDefenderOptions.and.resolveTo(options)
    skirmishService.resolveAttackTest.and.resolveTo(result())
    skirmishService.previewDamage.and.resolveTo(null as never)
    dialogRef = jasmine.createSpyObj<MatDialogRef<ReceiveDamageDialog>>('MatDialogRef', ['close'])
    TestBed.configureTestingModule({
      providers: [{provide: MAT_DIALOG_DATA, useValue: {target, attacker}}]
    })
  })

  it('loads the defender options and picks the best one', async () => {
    await open()

    expect(skirmishService.getDefenderOptions).toHaveBeenCalledWith(2)
    expect(dialog.defenderOptions).toEqual(options)
    expect(dialog.defenceChoice).toBe('MELEE_PARRY')
  })

  it('keeps the automatic defence when the options cannot be loaded', async () => {
    skirmishService.getDefenderOptions.and.rejectWith(new Error('offline'))

    await open()

    expect(dialog.defenderOptions).toEqual([])
    expect(dialog.defenceChoice).toBe('auto')
  })

  it('treats only a melee weapon as a melee attack', async () => {
    await open([melee, ranged])
    expect(dialog.isMeleeAttack).toBeTrue()

    dialog.selectedWeaponId = ranged.id
    expect(dialog.isMeleeAttack).toBeFalse()
  })

  it('rollAll sends empty rolls and the chosen defence, then uses the result', async () => {
    await open()
    dialog.attackRoll = 12
    dialog.defenderRoll = 40
    dialog.attackerModifier = 10
    dialog.defenderModifier = -10

    await dialog.rollAll()

    expect(skirmishService.resolveAttackTest).toHaveBeenCalledWith({
      attackerId: 1, targetId: 2, weaponId: 10, attackerRoll: null, defenderRoll: null,
      attackerModifier: 10, defenderModifier: -10, defenderSkill: 'MELEE_PARRY'
    })
    expect(dialog.attackRoll).toBe(34)
    expect(dialog.defenderRoll).toBe(80)
    expect(dialog.successPoints).toBe(5)
    expect(dialog.receivedDamage.bodyLocalization).toBe('RIGHT_ARM')
    expect(dialog.isMiss).toBeFalse()
    expect(dialog.isTie).toBeFalse()
  })

  it('does not send a defender roll or skill choice for a ranged attack', async () => {
    skirmishService.getDefenderOptions.and.resolveTo([])
    await open([ranged])
    dialog.defenderRoll = 40

    await dialog.rollAll()

    const request = skirmishService.resolveAttackTest.calls.mostRecent().args[0]
    expect(request.defenderRoll).toBeNull()
    expect(request.defenderSkill).toBeNull()
  })

  it('keeps a hit location chosen by hand while the same attacker roll is resolved again', async () => {
    await open()
    await dialog.rollAll()
    dialog.onLocationSelected('LEFT_LEG')

    await dialog.resolveTest()

    expect(dialog.receivedDamage.bodyLocalization).toBe('LEFT_LEG')
  })

  it('takes the location from the roll again when the attacker roll changes', async () => {
    await open()
    await dialog.rollAll()
    dialog.onLocationSelected('LEFT_LEG')
    skirmishService.resolveAttackTest.and.resolveTo(result({attacker: side({roll: 77}), bodyLocalization: 'BODY'}))

    await dialog.resolveTest()

    expect(dialog.receivedDamage.bodyLocalization).toBe('BODY')
  })

  it('a defended attack and a failed ranged attack are misses that close the dialog without damage', async () => {
    await open()

    skirmishService.resolveAttackTest.and.resolveTo(result({outcome: 'DEFENDED', damageSuccessLevel: 0}))
    await dialog.resolveTest()
    expect(dialog.isMiss).toBeTrue()

    skirmishService.resolveAttackTest.and.resolveTo(result({outcome: 'ATTACKER_FAILED', damageSuccessLevel: 0}))
    await dialog.resolveTest()
    expect(dialog.isMiss).toBeTrue()

    dialog.saveAndCloseDialog()
    expect(dialogRef.close).toHaveBeenCalledWith()
  })

  it('a tie empties the rolls, blocks saving and keeps the tied result visible', async () => {
    await open()
    skirmishService.resolveAttackTest.and.resolveTo(result({outcome: 'TIE', damageSuccessLevel: 0}))

    await dialog.resolveTest()

    expect(dialog.isTie).toBeTrue()
    expect(dialog.isMiss).toBeFalse()
    expect(dialog.attackRoll).toBeNull()
    expect(dialog.defenderRoll).toBeNull()
    expect(dialog.successPoints).toBe(0)
    expect(dialog.testResult?.outcome).toBe('TIE')
  })

  it('leaves the dialog as it was when the test cannot be resolved', async () => {
    await open()
    dialog.attackRoll = 20
    skirmishService.resolveAttackTest.and.rejectWith(new Error('offline'))

    await dialog.resolveTest()

    expect(dialog.testResult).toBeNull()
    expect(dialog.attackRoll).toBe(20)
    expect(dialog.resolvingTest).toBeFalse()
  })

  it('resolves the test once after the typed rolls settle', fakeAsync(() => {
    open().then(() => {
      dialog.attackRoll = 20
      dialog.defenderRoll = 40
      dialog.onTestInputChanged()
      dialog.onTestInputChanged()
    })
    tick(10)
    skirmishService.resolveAttackTest.calls.reset()

    tick(500)

    expect(skirmishService.resolveAttackTest).toHaveBeenCalledTimes(1)
  }))

  it('does not resolve while a roll that melee needs is still empty', fakeAsync(() => {
    open().then(() => {
      dialog.attackRoll = 20
      dialog.defenderRoll = null
      dialog.onTestInputChanged()
    })
    tick(10)
    skirmishService.resolveAttackTest.calls.reset()

    tick(500)

    expect(skirmishService.resolveAttackTest).not.toHaveBeenCalled()
  }))

  it('changing the weapon drops the previous test result', async () => {
    await open([melee, ranged])
    await dialog.rollAll()
    expect(dialog.testResult).not.toBeNull()

    dialog.onWeaponChanged()

    expect(dialog.testResult).toBeNull()
  })
})
