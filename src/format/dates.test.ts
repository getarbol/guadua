/// <reference types="bun" />

/**
 * What a day's heading says, and when it says the year. Every date is invented, and every case passes its own `now`,
 * so the answers do not change with the day the tests run or the machine's time zone.
 */
import { describe, expect, it } from 'bun:test';

import { dayHeading, greeting, listDay, longDay, whenShort } from './dates';
import { groupByDay } from './groups';

/** Saturday, December 12, 2026, 10:00 in Bogotá. */
const NOW = new Date('2026-12-12T15:00:00Z');

const ENGLISH = { locale: 'en-US', now: NOW };

describe('dayHeading', () => {
  it('says today and yesterday in words', () => {
    expect(dayHeading('2026-12-12T13:00:00Z', { now: NOW })).toBe('Hoy');
    expect(dayHeading('2026-12-11T13:00:00Z', { now: NOW })).toBe('Ayer');
    expect(dayHeading('2026-12-12T13:00:00Z', ENGLISH)).toBe('Today');
    expect(dayHeading('2026-12-11T13:00:00Z', ENGLISH)).toBe('Yesterday');
  });

  it('leaves the year out of a day of this year', () => {
    expect(dayHeading('2026-06-05T15:00:00Z', { now: NOW })).toBe('Viernes 5 de junio');
    expect(dayHeading('2026-06-05T15:00:00Z', ENGLISH)).toBe('Friday June 5');
  });

  it('says the year of a day of a past year', () => {
    expect(dayHeading('2025-06-05T15:00:00Z', { now: NOW })).toBe('Jueves 5 de junio de 2025');
    expect(dayHeading('2025-06-05T15:00:00Z', ENGLISH)).toBe('Thursday June 5, 2025');
  });

  it('says the year of a day of a future year', () => {
    expect(dayHeading('2027-01-08T15:00:00Z', { now: NOW })).toBe('Viernes 8 de enero de 2027');
    expect(dayHeading('2027-01-08T15:00:00Z', ENGLISH)).toBe('Friday January 8, 2027');
  });

  it('keeps «Ayer» for December 31 read on January 1', () => {
    const newYear = new Date('2026-01-01T15:00:00Z');
    expect(dayHeading('2025-12-31T15:00:00Z', { now: newYear })).toBe('Ayer');
    expect(dayHeading('2025-12-30T15:00:00Z', { now: newYear })).toBe('Martes 30 de diciembre de 2025');
  });

  it("reads the day's year on Bogotá's calendar, not on UTC's", () => {
    // 22:00 on December 31, 2025 in Bogotá, already 2026 in UTC.
    const lastNight = '2026-01-01T03:00:00Z';
    expect(dayHeading(lastNight, { now: NOW })).toBe('Miércoles 31 de diciembre de 2025');
    expect(dayHeading(lastNight, { now: NOW, timeZone: 'UTC' })).toBe('Jueves 1 de enero');
  });

  it("reads the current year on Bogotá's calendar, not on UTC's", () => {
    // 23:00 on December 31, 2025 in Bogotá, already 2026 in UTC.
    const now = new Date('2026-01-01T04:00:00Z');
    expect(dayHeading('2025-12-05T15:00:00Z', { now })).toBe('Viernes 5 de diciembre');
    expect(dayHeading('2025-12-05T15:00:00Z', { now, timeZone: 'UTC' })).toBe(
      'Viernes 5 de diciembre de 2025'
    );
  });

  it('takes `now` in milliseconds', () => {
    expect(dayHeading('2025-06-05T15:00:00Z', { now: NOW.getTime() })).toBe('Jueves 5 de junio de 2025');
  });
});

describe('groupByDay', () => {
  it('tells apart the same day of two years', () => {
    const events = [
      '2026-12-12T13:00:00Z',
      '2026-06-05T15:00:00Z',
      '2025-06-05T16:00:00Z',
      '2025-06-05T15:00:00Z',
    ];
    const days = groupByDay(events, (at) => at, { now: NOW });
    expect(days.map((day) => day.heading)).toEqual([
      'Hoy',
      'Viernes 5 de junio',
      'Jueves 5 de junio de 2025',
    ]);
    expect(days.map((day) => day.items.length)).toEqual([1, 1, 2]);
  });
});

describe('the functions beside it', () => {
  it('longDay never says the year', () => {
    expect(longDay('2025-06-05T15:00:00Z')).toBe('Jueves 5 de junio');
    expect(longDay('2025-06-05T15:00:00Z', { locale: 'en-US' })).toBe('Thursday June 5');
  });

  it('listDay says the year by the same rule', () => {
    expect(listDay('2026-06-05T15:00:00Z', { now: NOW })).not.toContain('2026');
    expect(listDay('2025-06-05T15:00:00Z', { now: NOW })).toContain('2025');
  });

  it('greeting follows the hour of the time zone', () => {
    expect(
      ['04:59', '05:00', '11:59', '12:00', '18:59', '19:00'].map((hour) =>
        greeting('Ana', { now: new Date(`2026-12-12T${hour}:00-05:00`) })
      )
    ).toStrictEqual([
      'Buenas noches, Ana',
      'Buenos días, Ana',
      'Buenos días, Ana',
      'Buenas tardes, Ana',
      'Buenas tardes, Ana',
      'Buenas noches, Ana',
    ]);
    expect(greeting('Ana', { now: NOW, locale: 'en-US' })).toBe('Good morning, Ana');
    expect(greeting(undefined, { now: NOW })).not.toContain(',');
  });

  it('whenShort keeps its short date', () => {
    expect(whenShort('2026-12-11T21:35:00Z', { now: NOW })).toBe('Ayer, 16:35');
    expect(whenShort('2025-06-05T15:00:00Z', { now: NOW })).toBe('5 jun 2025');
  });
});
