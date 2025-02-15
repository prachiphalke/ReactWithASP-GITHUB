using System;
using System.Collections.Generic;

namespace ReactWithASP.Server.Services
{
    /// <summary>
    /// Provides utility methods for booking management, including date calculations and validations.
    /// </summary>
    public static class BookingService
    {
        /// <summary>
        /// Retrieves a list of available weekdays (Monday to Friday) starting from the next Monday.
        /// </summary>
        /// <param name="today">The reference date from which the calculation begins.</param>
        /// <param name="weeks">The number of weeks to fetch available weekdays for.</param>
        /// <returns>A list of available weekdays.</returns>
        public static List<DateTime> GetAvailableWeekdays(DateTime today, int weeks = 1)
        {
            var availableDates = new List<DateTime>();
            var nextMonday = GetNextMonday(today);

            for (int week = 0; week < weeks; week++)
            {
                // Generate weekdays for each week
                for (int dayOffset = 0; dayOffset < 5; dayOffset++) // Monday to Friday
                {
                    var date = nextMonday.AddDays(week * 7 + dayOffset);

                    // Skip if current time is past Friday 5 PM
                    if (today.DayOfWeek == DayOfWeek.Friday && today.TimeOfDay > new TimeSpan(17, 0, 0) &&
                        date.DayOfWeek == DayOfWeek.Friday)
                    {
                        continue;
                    }

                    availableDates.Add(date);
                }
            }

            return availableDates;
        }

        /// <summary>
        /// Retrieves all weekdays (Monday to Friday) within a specified date range.
        /// </summary>
        /// <param name="startDate">The start date of the range.</param>
        /// <param name="endDate">The end date of the range.</param>
        /// <returns>A list of weekdays in the specified range.</returns>
        public static List<DateTime> GetWeekdaysBetween(DateTime startDate, DateTime endDate)
        {
            var weekdays = new List<DateTime>();

            for (var date = startDate.Date; date <= endDate.Date; date = date.AddDays(1))
            {
                if (IsWeekday(date))
                {
                    weekdays.Add(date);
                }
            }

            return weekdays;
        }

        /// <summary>
        /// Determines the next Monday's date starting from the given date.
        /// </summary>
        /// <param name="current">The reference date.</param>
        /// <returns>The date of the next Monday.</returns>
        private static DateTime GetNextMonday(DateTime current)
        {
            int daysToNextMonday = ((int)DayOfWeek.Monday - (int)current.DayOfWeek + 7) % 7;
            return current.Date.AddDays(daysToNextMonday == 0 ? 7 : daysToNextMonday);
        }

        /// <summary>
        /// Checks if a given date falls on a weekday (Monday to Friday).
        /// </summary>
        /// <param name="date">The date to check.</param>
        /// <returns>True if the date is a weekday, otherwise false.</returns>
        private static bool IsWeekday(DateTime date)
        {
            return date.DayOfWeek >= DayOfWeek.Monday && date.DayOfWeek <= DayOfWeek.Friday;
        }
    }
}
