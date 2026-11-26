import { addMinutes, addHours } from "date-fns";

/**
 * A helper function that calculates a date relative to the current time.
 *
 * Adds the specified number of hours and minutes to the current date.
 * Negative values produce a date in the past.
 *
 * @param minutes - The number of minutes to add.
 * @param hours - The number of hours to add. Defaults to 0.
 *
 * @returns The calculated Date object.
 *
 * @example
 * const now = getDate(0);
 * const futureDate = getDate(5); // Five minutes from now.
 * const pastDate = getDate(0, -5); // Five hours ago.
 */
export const getDate = (minutes: number, hours: number = 0) => {
  let date = new Date();

  date = addHours(date, hours);
  date = addMinutes(date, minutes);

  return date;
};
