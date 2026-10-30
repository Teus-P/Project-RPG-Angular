import {SkirmishCharacter} from "../../core/model/skirmish/skirmish-character.model"
import {firstAliveId, nextAliveId, previousAliveId, turnPosition} from "./turn-order"

describe('turn order', () => {
  const character = (id: number, isDead = false) => {
    const skirmishCharacter = new SkirmishCharacter()
    skirmishCharacter.id = id
    skirmishCharacter.isDead = isDead
    return skirmishCharacter
  }

  describe('firstAliveId', () => {
    it('skips dead characters at the start of the list', () => {
      expect(firstAliveId([character(1, true), character(2), character(3)])).toBe(2)
    })

    it('is null for an empty list or when everybody is dead', () => {
      expect(firstAliveId([])).toBeNull()
      expect(firstAliveId([character(1, true)])).toBeNull()
    })
  })

  describe('nextAliveId', () => {
    const characters = [character(1), character(2, true), character(3), character(4)]

    it('moves to the next character and skips the dead ones', () => {
      expect(nextAliveId(characters, 1)).toBe(3)
      expect(nextAliveId(characters, 3)).toBe(4)
    })

    it('is null after the last character, which means the round is over', () => {
      expect(nextAliveId(characters, 4)).toBeNull()
    })

    it('starts the round with the first living character when nobody is on turn', () => {
      expect(nextAliveId(characters, null)).toBe(1)
    })

    it('goes on after a character that died during its own turn', () => {
      const withDeadCurrent = [character(1), character(2, true), character(3)]
      expect(nextAliveId(withDeadCurrent, 2)).toBe(3)
    })
  })

  describe('previousAliveId', () => {
    const characters = [character(1), character(2, true), character(3), character(4)]

    it('moves to the previous character and skips the dead ones', () => {
      expect(previousAliveId(characters, 4)).toBe(3)
      expect(previousAliveId(characters, 3)).toBe(1)
    })

    it('is null on the first living character, as the round cannot be undone', () => {
      expect(previousAliveId(characters, 1)).toBeNull()
      expect(previousAliveId([character(1, true), character(2)], 2)).toBeNull()
    })

    it('is null when nobody is on turn', () => {
      expect(previousAliveId(characters, null)).toBeNull()
      expect(previousAliveId(characters, 99)).toBeNull()
    })
  })

  describe('turnPosition', () => {
    const characters = [character(1), character(2, true), character(3), character(4)]

    it('counts only living characters', () => {
      expect(turnPosition(characters, 1)).toEqual({position: 1, total: 3})
      expect(turnPosition(characters, 3)).toEqual({position: 2, total: 3})
      expect(turnPosition(characters, 4)).toEqual({position: 3, total: 3})
    })

    it('never goes below 1 when the character on turn is dead and first in the list', () => {
      expect(turnPosition([character(1, true), character(2)], 1)).toEqual({position: 1, total: 1})
    })

    it('is null when nobody is on turn or nobody is alive', () => {
      expect(turnPosition(characters, null)).toBeNull()
      expect(turnPosition(characters, 99)).toBeNull()
      expect(turnPosition([character(1, true)], 1)).toBeNull()
    })
  })
})
