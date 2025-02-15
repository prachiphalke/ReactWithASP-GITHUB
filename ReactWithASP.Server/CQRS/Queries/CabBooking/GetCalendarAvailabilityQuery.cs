namespace ReactWithASP.Server.CQRS.Queries.CabBooking
{
    public class GetCalendarAvailabilityQuery
    {
        public int ShiftId { get; set; }

        public object Execute()
        {
            // Logic to return calendar availability
            return new { StartDate = DateTime.UtcNow, EndDate = DateTime.UtcNow.AddDays(5), IsDisabled = false };
        }
    }
}
