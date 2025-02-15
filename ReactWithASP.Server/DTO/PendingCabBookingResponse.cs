namespace ReactWithASP.Server.DTO
{
    public class PendingCabBookingResponse
    {
        public int Id { get; set; }
        public string UserId { get; set; }
        public string BookingDate { get; set; } // Change type to string
        public string ShiftType { get; set; }
    }
}
