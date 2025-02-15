namespace ReactWithASP.Server.DTO
{
    public class CabBookingDTO
    {
        public string UserId { get; set; }
        public int ShiftId { get; set; }
        public List<DateOnly> BookingDates { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string? LeaveDay { get; set; }  // Nullable leave day
    }
}
