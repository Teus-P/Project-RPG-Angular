import {rollD100} from "./dice"

describe('rollD100', () => {
  it('gives 1 for the lowest and 100 for the highest random value', () => {
    const random = spyOn(Math, 'random')

    random.and.returnValue(0)
    expect(rollD100()).toBe(1)

    random.and.returnValue(0.999999)
    expect(rollD100()).toBe(100)
  })

  it('stays between 1 and 100', () => {
    for (let i = 0; i < 1000; i++) {
      const roll = rollD100()
      expect(roll).toBeGreaterThanOrEqual(1)
      expect(roll).toBeLessThanOrEqual(100)
    }
  })
})
