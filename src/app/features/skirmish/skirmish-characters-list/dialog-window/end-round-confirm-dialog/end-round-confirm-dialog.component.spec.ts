import {ComponentFixture, TestBed} from '@angular/core/testing'
import {MatDialogModule, MatDialogRef} from '@angular/material/dialog'
import {ACCEPT_DELAY_MS, EndRoundConfirmDialog} from './end-round-confirm-dialog.component'

describe('EndRoundConfirmDialog', () => {
  let fixture: ComponentFixture<EndRoundConfirmDialog>
  let dialogRef: { close: jasmine.Spy }
  let now: number

  const press = (init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {code: 'Space', ctrlKey: true, cancelable: true, ...init})
    document.dispatchEvent(event)
    return event
  }

  beforeEach(() => {
    now = 1000
    spyOn(Date, 'now').and.callFake(() => now)
    dialogRef = {close: jasmine.createSpy('close')}
    TestBed.configureTestingModule({
      declarations: [EndRoundConfirmDialog],
      imports: [MatDialogModule],
      providers: [{provide: MatDialogRef, useValue: dialogRef}]
    })
    fixture = TestBed.createComponent(EndRoundConfirmDialog)
    fixture.detectChanges()
  })

  afterEach(() => fixture.destroy())

  it('ignores the shortcut right after it opened', () => {
    now += ACCEPT_DELAY_MS - 1

    press()

    expect(dialogRef.close).not.toHaveBeenCalled()
  })

  it('confirms with the shortcut once the delay has passed', () => {
    now += ACCEPT_DELAY_MS

    const event = press()

    expect(dialogRef.close).toHaveBeenCalledOnceWith(true)
    expect(event.defaultPrevented).toBeTrue()
  })

  it('does not react to other keys, a held key or Enter', () => {
    now += ACCEPT_DELAY_MS

    press({code: 'Enter', ctrlKey: false})
    press({ctrlKey: false})
    press({repeat: true})

    expect(dialogRef.close).not.toHaveBeenCalled()
  })

  it('confirms with the button', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button')

    buttons[buttons.length - 1].click()

    expect(dialogRef.close).toHaveBeenCalledOnceWith(true)
  })
})
