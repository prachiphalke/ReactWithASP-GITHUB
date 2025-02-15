namespace ReactWithASP.Server.DTO
{
    public class CabBookingResponseDTO
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string UserId { get; set; }
        public List<string> BookingDates { get; set; } // Store as formatted strings
        public int ShiftId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string? LeaveDay { get; set; }
        public int ShiftType { get; set; }
        public string Status { get; set; }
    }
}
