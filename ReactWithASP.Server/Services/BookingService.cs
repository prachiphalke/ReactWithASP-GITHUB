using System;
using System.Collections.Generic;

namespace ReactWithASP.Server.Services
{
    
    public static class BookingService
    {
      
        /// <param name="today">The reference date from which the calculation begins.</param>
        /// <param name="weeks">The number of weeks to fetch available weekdays for.</param>
        
        public static List<DateTime> GetAvailableWeekdays(DateTime today, int weeks = 1)
        {
            var availableDates = new List<DateTime>();
            var nextMonday = GetNextMonday(today);

            for (int week = 0; week < weeks; week++)
            {
                
                for (int dayOffset = 0; dayOffset < 5; dayOffset++) 
                {
                    var date = nextMonday.AddDays(week * 7 + dayOffset);

                    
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

       
        /// <param name="startDate">The start date of the range.</param>
        /// <param name="endDate">The end date of the range.</param>
        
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

        
        /// <param name="current">The reference date.</param>
       
        private static DateTime GetNextMonday(DateTime current)
        {
            int daysToNextMonday = ((int)DayOfWeek.Monday - (int)current.DayOfWeek + 7) % 7;
            return current.Date.AddDays(daysToNextMonday == 0 ? 7 : daysToNextMonday);
        }

        
        /// <param name="date">The date to check.</param>
        
        private static bool IsWeekday(DateTime date)
        {
            return date.DayOfWeek >= DayOfWeek.Monday && date.DayOfWeek <= DayOfWeek.Friday;
        }
    }
}
