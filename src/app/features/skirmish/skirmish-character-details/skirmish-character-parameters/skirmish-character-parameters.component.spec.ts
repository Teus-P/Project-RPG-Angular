import {TestBed} from '@angular/core/testing'
import {MatBottomSheet} from '@angular/material/bottom-sheet'
import {SkirmishCharacterParametersComponent} from './skirmish-character-parameters.component'
import {AdvantageModeService} from '../../../../core/services/advantage-mode-service/advantage-mode.service'
import {AdvantageMode} from '../../../../core/model/skirmish/advantage-mode.model'
import {SkirmishCharacterService} from '../../../../core/services/skirmish-character-service/skirmish-character.service'
import {SkirmishService} from '../../../../core/services/skirmish-service/skirmish.service'

describe('SkirmishCharacterParametersComponent columns', () => {
  const create = (mode: AdvantageMode) => {
    TestBed.configureTestingModule({
      providers: [{provide: AdvantageModeService, useValue: {mode: () => mode}}]
    })
    return TestBed.runInInjectionContext(() => new SkirmishCharacterParametersComponent(
      {} as SkirmishCharacterService, {} as SkirmishService, {} as MatBottomSheet))
  }

  it('shows the advantage column in the character mode', () => {
    expect(create('CHARACTER').temporaryParametersColumns).toContain('advantage')
  })

  it('hides the advantage column in the group mode and keeps the others', () => {
    expect(create('GROUP').temporaryParametersColumns).toEqual(['isAlive', 'currentWounds', 'initiative'])
  })
})
