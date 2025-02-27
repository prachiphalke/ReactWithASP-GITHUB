namespace ReactWithASP.Server.CQRS.Commands.CabBooking
{
    public class BookDateRangeCommand
    {
        public string UserId { get; set; }
        public int ShiftId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string LeaveDay { get; set; }
        public int ShiftType { get; set; }
        public string BookingId { get; set; }  // Add BookingId

    }
}
