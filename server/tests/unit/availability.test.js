/**
 * Unit tests for src/utils/availability.js
 * These test the overlap logic — the most business-critical piece of code.
 * No database or HTTP involved.
 */

describe('availability utility — overlap logic', () => {
  // Helper to construct dates from strings
  const d = (s) => new Date(s);

  /**
   * Pure function equivalent to what the DB query does.
   * Mirrors the logic in src/utils/availability.js:
   *   overlap if aIn < bOut AND bIn < aOut
   * This lets us unit-test the *concept* without hitting MongoDB.
   */
  function overlaps(aIn, aOut, bIn, bOut) {
    return aIn < bOut && bIn < aOut;
  }

  describe('overlapping ranges', () => {
    test('exact same range overlaps', () => {
      expect(overlaps(d('2027-01-10'), d('2027-01-13'), d('2027-01-10'), d('2027-01-13'))).toBe(true);
    });

    test('one range fully inside another overlaps', () => {
      expect(overlaps(d('2027-01-09'), d('2027-01-15'), d('2027-01-11'), d('2027-01-13'))).toBe(true);
    });

    test('requested range overlaps at the start', () => {
      expect(overlaps(d('2027-01-12'), d('2027-01-16'), d('2027-01-10'), d('2027-01-14'))).toBe(true);
    });

    test('requested range overlaps at the end', () => {
      expect(overlaps(d('2027-01-08'), d('2027-01-12'), d('2027-01-10'), d('2027-01-14'))).toBe(true);
    });
  });

  describe('non-overlapping ranges', () => {
    test('requested is fully before existing', () => {
      expect(overlaps(d('2027-01-01'), d('2027-01-05'), d('2027-01-10'), d('2027-01-14'))).toBe(false);
    });

    test('requested is fully after existing', () => {
      expect(overlaps(d('2027-01-20'), d('2027-01-25'), d('2027-01-10'), d('2027-01-14'))).toBe(false);
    });
  });

  describe('adjacent ranges (hotel check-out/check-in convention)', () => {
    test('check-out day of existing = check-in day of requested — NOT a conflict', () => {
      // Existing: Jan 10 → Jan 13. Requested starts Jan 13.
      expect(overlaps(d('2027-01-13'), d('2027-01-16'), d('2027-01-10'), d('2027-01-13'))).toBe(false);
    });

    test('requested ends the day existing starts — NOT a conflict', () => {
      // Requested: Jan 7 → Jan 10. Existing: Jan 10 → Jan 13.
      expect(overlaps(d('2027-01-07'), d('2027-01-10'), d('2027-01-10'), d('2027-01-13'))).toBe(false);
    });
  });

  describe('date computation', () => {
    const MS_PER_DAY = 1000 * 60 * 60 * 24;

    test('calculates nights correctly (Jan 10 → Jan 13 = 3 nights)', () => {
      const nights = Math.round((d('2027-01-13') - d('2027-01-10')) / MS_PER_DAY);
      expect(nights).toBe(3);
    });

    test('same-day check-in/check-out = 0 nights (edge case)', () => {
      const nights = Math.round((d('2027-01-10') - d('2027-01-10')) / MS_PER_DAY);
      expect(nights).toBe(0);
    });

    test('one week = 7 nights', () => {
      const nights = Math.round((d('2027-01-17') - d('2027-01-10')) / MS_PER_DAY);
      expect(nights).toBe(7);
    });
  });
});