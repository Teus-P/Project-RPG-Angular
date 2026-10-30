import {SkirmishCharacter} from "../../core/model/skirmish/skirmish-character.model"

/**
 * The order of turns within a round is the order of the skirmish list (the backend sorts it by initiative).
 * Dead characters are skipped.
 */

export interface TurnPosition {
  position: number
  total: number
}

export function firstAliveId(characters: SkirmishCharacter[]): number | null {
  return characters.find(character => !character.isDead)?.id ?? null
}

/**
 * The next living character after the current one, or null when the current one is the last of the round.
 * Without a current character the round starts with the first living one.
 */
export function nextAliveId(characters: SkirmishCharacter[], currentId: number | null): number | null {
  const currentIndex = characters.findIndex(character => character.id === currentId)
  return characters.slice(currentIndex + 1).find(character => !character.isDead)?.id ?? null
}

/** The living character before the current one, or null on the first character of the round (a round cannot be undone). */
export function previousAliveId(characters: SkirmishCharacter[], currentId: number | null): number | null {
  const currentIndex = characters.findIndex(character => character.id === currentId)
  if (currentIndex < 0) {
    return null
  }
  return characters.slice(0, currentIndex).reverse().find(character => !character.isDead)?.id ?? null
}

/** "Character 2 of 4" counts only the living ones. Null when nobody is on turn. */
export function turnPosition(characters: SkirmishCharacter[], currentId: number | null): TurnPosition | null {
  const currentIndex = characters.findIndex(character => character.id === currentId)
  const total = characters.filter(character => !character.isDead).length
  if (currentIndex < 0 || total === 0) {
    return null
  }
  const alreadyPlayed = characters.slice(0, currentIndex + 1).filter(character => !character.isDead).length
  return {position: Math.max(alreadyPlayed, 1), total}
}
