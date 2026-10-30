import {isNextCharacterShortcut} from "./turn-shortcut"

describe('isNextCharacterShortcut', () => {
  const press = (init: KeyboardEventInit) => new KeyboardEvent('keydown', {code: 'Space', ctrlKey: true, ...init})

  it('accepts Ctrl+Space', () => {
    expect(isNextCharacterShortcut(press({}))).toBeTrue()
  })

  it('ignores Space without Ctrl and other keys with Ctrl', () => {
    expect(isNextCharacterShortcut(press({ctrlKey: false}))).toBeFalse()
    expect(isNextCharacterShortcut(press({code: 'KeyN'}))).toBeFalse()
  })

  it('ignores combinations with other modifiers', () => {
    expect(isNextCharacterShortcut(press({metaKey: true}))).toBeFalse()
    expect(isNextCharacterShortcut(press({altKey: true}))).toBeFalse()
    expect(isNextCharacterShortcut(press({shiftKey: true}))).toBeFalse()
  })

  it('ignores a held key', () => {
    expect(isNextCharacterShortcut(press({repeat: true}))).toBeFalse()
  })
})
