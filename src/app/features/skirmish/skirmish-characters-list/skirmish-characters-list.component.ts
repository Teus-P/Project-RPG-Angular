import {Component, OnInit, ViewChild, DestroyRef, HostListener, inject} from '@angular/core';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {SkirmishCharacter} from "../../../core/model/skirmish/skirmish-character.model";
import {SkirmishCharacterService} from "../../../core/services/skirmish-character-service/skirmish-character.service";
import {Router} from "@angular/router";
import {RoundService} from "../../../core/services/round-service/round.service";
import {TextResourceService} from "../../../core/services/text-resource-service/text-resource.service";
import {MatDialog} from "@angular/material/dialog";
import {EndRoundConfirmDialog} from "./dialog-window/end-round-confirm-dialog/end-round-confirm-dialog.component";
import {InitiativeDialog} from "./dialog-window/initiative-dialog/initiative-dialog.component";
import {MatTable} from "@angular/material/table";
import {SkirmishService} from "../../../core/services/skirmish-service/skirmish.service";
import {SkirmishGroup} from "../../../core/model/skirmish/skirmish-group.model";
import {isNextCharacterShortcut} from "../../../shared/utils/turn-shortcut";
import {firstAliveId, nextAliveId, previousAliveId, turnPosition, TurnPosition} from "../../../shared/utils/turn-order";
import {AdvantageModeService} from "../../../core/services/advantage-mode-service/advantage-mode.service";

@Component({
  selector: 'app-skirmish-characters-list',
  templateUrl: './skirmish-characters-list.component.html',
  styleUrls: ['./skirmish-characters-list.component.css'],
  standalone: false
})
export class SkirmishCharactersListComponent implements OnInit {
  private destroyRef = inject(DestroyRef)
  skirmishCharacters!: SkirmishCharacter[];
  roundNumber!: number;
  skirmishGroups: SkirmishGroup[] = [];

  text = TextResourceService;

  readonly advantageModeService = inject(AdvantageModeService);

  @ViewChild(MatTable) table!: MatTable<String>;

  constructor(private skirmishCharacterService: SkirmishCharacterService,
              private skirmishService: SkirmishService,
              private router: Router,
              private roundService: RoundService,
              private dialog: MatDialog) {
  }

  async ngOnInit() {
    this.skirmishCharacterService.skirmishCharactersChanged.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
      (skirmishCharacters: SkirmishCharacter[]) => {
        this.skirmishCharacters = skirmishCharacters;
        this.normalizeActiveCharacter();
      }
    )

    this.skirmishService.skirmishGroupsChanged.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
      (skirmishGroups: SkirmishGroup[]) => {
        this.skirmishGroups = skirmishGroups;
      }
    )

    this.roundNumber = this.roundService.roundNumber;
    this.skirmishCharacters = this.skirmishCharacterService.getSkirmishCharacters();
    this.skirmishGroups = this.skirmishService.skirmishGroupsList;
    this.normalizeActiveCharacter();
  }

  /**
   * The list is fetched anew after every round, so without this every tile would be recreated. Keeping the tiles
   * lets the one that gets the turn scroll into view, also when a new round goes back to the first character.
   */
  trackByCharacterId(index: number, skirmishCharacter: SkirmishCharacter): number | null {
    return skirmishCharacter.id;
  }

  get activeCharacterId(): number | null {
    return this.roundService.activeCharacterId ?? null;
  }

  get turnPosition(): TurnPosition | null {
    return turnPosition(this.skirmishCharacters ?? [], this.activeCharacterId);
  }

  get activeCharacterName(): string {
    const active = this.skirmishCharacters?.find(character => character.id === this.activeCharacterId);
    if (!active) {
      return '';
    }
    return active.sequenceNumber > 1 ? `${active.character.name} ${active.sequenceNumber}` : active.character.name;
  }

  /** Characters before the one on turn have already played in this round. */
  isDone(index: number): boolean {
    const activeIndex = this.skirmishCharacters.findIndex(character => character.id === this.activeCharacterId);
    return activeIndex >= 0 && index < activeIndex;
  }

  get canGoBack(): boolean {
    return previousAliveId(this.skirmishCharacters ?? [], this.activeCharacterId) !== null;
  }

  /** Undoes a mistaken click within the round. The end of a round has side effects on the server, so it cannot be undone. */
  previousCharacter() {
    const previous = previousAliveId(this.skirmishCharacters, this.activeCharacterId);
    if (previous !== null) {
      this.roundService.activeCharacterId = previous;
    }
  }

  /**
   * Ctrl+Space. It does not react while a dialog or a menu is open. On the last character it does not end the round
   * by itself: the end of a round cannot be undone, so it asks first, and the same shortcut confirms.
   */
  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (!isNextCharacterShortcut(event) || document.querySelector('.cdk-overlay-container .cdk-overlay-pane')) {
      return;
    }
    event.preventDefault();
    // a button kept focus after a click would also be "clicked" by the Space key
    if (document.activeElement instanceof HTMLButtonElement) {
      document.activeElement.blur();
    }
    const next = nextAliveId(this.skirmishCharacters, this.activeCharacterId);
    if (next !== null) {
      this.roundService.activeCharacterId = next;
    } else if (this.skirmishCharacters.some(character => !character.isDead)) {
      this.confirmEndRound();
    }
  }

  private confirmEndRound() {
    this.dialog.open(EndRoundConfirmDialog, {width: '420px', maxWidth: '95vw'}).afterClosed()
      .subscribe(async confirmed => {
        if (confirmed) {
          await this.endTurn();
        }
      });
  }

  async nextCharacter() {
    if (!this.skirmishCharacters.some(character => !character.isDead)) {
      return;
    }
    const next = nextAliveId(this.skirmishCharacters, this.activeCharacterId);
    if (next !== null) {
      this.roundService.activeCharacterId = next;
      return;
    }
    // the last character has played, so the round is over
    await this.endTurn();
  }

  async endTurn() {
    await this.roundService.nextRound();
    this.roundNumber = this.roundService.roundNumber;

    await this.reloadSkirmishCharacters();
    this.roundService.activeCharacterId = firstAliveId(this.skirmishCharacters);
  }

  /** Keeps the character on turn valid: it must exist in the list, otherwise the round starts from the first living one. */
  private normalizeActiveCharacter() {
    const activeId = this.roundService.activeCharacterId ?? null;
    if (this.skirmishCharacters.length === 0) {
      this.roundService.activeCharacterId = null;
    } else if (activeId === null || !this.skirmishCharacters.some(character => character.id === activeId)) {
      this.roundService.activeCharacterId = firstAliveId(this.skirmishCharacters);
    }
  }

  async reloadSkirmishCharacters() {
    await this.skirmishCharacterService.fetchSkirmishCharacter();
    this.skirmishCharacters = this.skirmishCharacterService.getSkirmishCharacters();
  }

  initiativeRolls() {
    const dialogRef = this.dialog.open(InitiativeDialog, {
      width: '20%',
      data: this.skirmishCharacters.slice(),
    });

    dialogRef.afterClosed().subscribe(async skirmishCharacters => {
      await this.skirmishCharacterService.updateSkirmishCharacters(skirmishCharacters)
      // new initiative means a new order, so the round starts over
      this.roundService.activeCharacterId = firstAliveId(this.skirmishCharacters)
    })
  }

  addGroupAdvantage(groupId: number) {
    this.skirmishService.addGroupAdvantagePoint(groupId)
  }

  removeGroupAdvantage(groupId: number) {
    this.skirmishService.removeGroupAdvantagePoint(groupId)
  }

  async clearData() {
    await this.skirmishCharacterService.removeAllSkirmishCharacters().then();
    await this.skirmishService.deleteAllSkirmishGroups().then();
    this.roundService.clearData();
    this.roundNumber = this.roundService.roundNumber;
    this.router.navigate(['skirmish']);
  }
}
