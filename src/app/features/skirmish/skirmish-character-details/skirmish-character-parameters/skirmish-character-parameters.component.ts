import {Component, inject, Input} from '@angular/core';
import {TextResourceService} from "../../../../core/services/text-resource-service/text-resource.service";
import {SkirmishCharacter} from "../../../../core/model/skirmish/skirmish-character.model";
import {
  SkirmishCharacterService
} from "../../../../core/services/skirmish-character-service/skirmish-character.service";
import {SkirmishService} from "../../../../core/services/skirmish-service/skirmish.service";
import {MatBottomSheet} from "@angular/material/bottom-sheet";
import {AdvantageModeService} from "../../../../core/services/advantage-mode-service/advantage-mode.service";

@Component({
  selector: 'app-skirmish-character-parameters',
  templateUrl: './skirmish-character-parameters.component.html',
  styleUrls: ['./skirmish-character-parameters.component.css'],
  standalone: false
})
export class SkirmishCharacterParametersComponent {
  text = TextResourceService
  @Input() skirmishCharacter!: SkirmishCharacter
  private readonly allParametersColumns = ['isAlive', 'currentWounds', 'initiative', 'advantage']

  readonly advantageModeService = inject(AdvantageModeService);

  constructor(public skirmishCharacterService: SkirmishCharacterService,
              public skirmishService: SkirmishService,
              protected bottomSheet: MatBottomSheet) {
  }

  get temporaryParametersColumns(): string[] {
    return this.advantageModeService.mode() === 'CHARACTER'
      ? this.allParametersColumns
      : this.allParametersColumns.filter(column => column != 'advantage')
  }

  async addWoundPoint() {
    if (this.skirmishCharacter.id == null) {
      throw new Error("Cannot update a character without an id.");
    }
    await this.skirmishService.addWoundPoint(this.skirmishCharacter.id)
    this.skirmishCharacter = await this.skirmishCharacterService.reloadSkirmishCharacter(this.skirmishCharacter.id)
  }

  async removeWoundPoint() {
    if (this.skirmishCharacter.id == null) {
      throw new Error("Cannot update a character without an id.");
    }
    await this.skirmishService.removeWoundPoint(this.skirmishCharacter.id)
    this.skirmishCharacter = await this.skirmishCharacterService.reloadSkirmishCharacter(this.skirmishCharacter.id)
  }

  async addAdvantagePoint() {
    if (this.skirmishCharacter.id == null) {
      throw new Error("Cannot update a character without an id.");
    }
    await this.skirmishService.addAdvantagePoint(this.skirmishCharacter.id)
    this.skirmishCharacter = await this.skirmishCharacterService.reloadSkirmishCharacter(this.skirmishCharacter.id)
  }

  async removeAdvantagePoint() {
    if (this.skirmishCharacter.id == null) {
      throw new Error("Cannot update a character without an id.");
    }
    await this.skirmishService.removeAdvantagePoint(this.skirmishCharacter.id)
    this.skirmishCharacter = await this.skirmishCharacterService.reloadSkirmishCharacter(this.skirmishCharacter.id)
  }

  async onToggleAlive(value: any) {
    if (this.skirmishCharacter.id == null) {
      throw new Error("Cannot update a character without an id.");
    }
    await this.skirmishService.changeIsDeadValue(this.skirmishCharacter.id, value)
    this.skirmishCharacter = await this.skirmishCharacterService.reloadSkirmishCharacter(this.skirmishCharacter.id)
  }
}
