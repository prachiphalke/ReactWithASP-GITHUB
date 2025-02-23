namespace ReactWithASP.Server.CQRS.Commands.CabBooking
{
    public class BookCabCommand
    {
        public string UserId { get; set; }
        public int ShiftId { get; set; }
        public DateOnly[] BookingDates { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string LeaveDay { get; set; }
        public int ShiftType { get; set; }
    
    }
}
