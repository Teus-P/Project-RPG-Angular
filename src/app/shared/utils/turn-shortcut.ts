/**
 * Ctrl+Space passes the turn to the next character. A held key (repeat) and any other modifier are ignored,
 * so the shortcut cannot skip through the list or clash with browser and system shortcuts.
 */
export function isNextCharacterShortcut(event: KeyboardEvent): boolean {
  return event.ctrlKey && event.code === 'Space'
    && !event.metaKey && !event.altKey && !event.shiftKey && !event.repeat
}
