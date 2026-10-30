import {Component, HostListener} from '@angular/core';
import {MatDialogRef} from "@angular/material/dialog";
import {TextResourceService} from "../../../../../core/services/text-resource-service/text-resource.service";
import {isNextCharacterShortcut} from "../../../../../shared/utils/turn-shortcut";

/** A shortcut press right after the dialog opened is ignored, so a quick double press cannot confirm unread. */
export const ACCEPT_DELAY_MS = 1000;

/**
 * Asked only when the round is ended with the keyboard shortcut. The same shortcut confirms it, Escape or the
 * Cancel button close it. Enter is not bound: the focused button is Cancel.
 */
@Component({
  selector: 'app-end-round-confirm-dialog',
  templateUrl: './end-round-confirm-dialog.component.html',
  standalone: false
})
export class EndRoundConfirmDialog {
  text = TextResourceService;
  private openedAt = Date.now();

  constructor(private dialogRef: MatDialogRef<EndRoundConfirmDialog, boolean>) {
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (!isNextCharacterShortcut(event)) {
      return;
    }
    event.preventDefault();
    // a focused button would also be "clicked" by the Space key
    if (document.activeElement instanceof HTMLButtonElement) {
      document.activeElement.blur();
    }
    if (Date.now() - this.openedAt >= ACCEPT_DELAY_MS) {
      this.confirm();
    }
  }

  confirm() {
    this.dialogRef.close(true);
  }
}
