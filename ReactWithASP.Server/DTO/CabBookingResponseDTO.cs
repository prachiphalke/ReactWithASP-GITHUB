namespace ReactWithASP.Server.DTO
{
    public class CabBookingResponseDTO
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string UserId { get; set; }
        public string UserName { get; set; }
        public List<string> BookingDates { get; set; } // Store as formatted strings
        public int ShiftId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string? LeaveDay { get; set; }
        public int ShiftType { get; set; }
        public string Status { get; set; }
        public string ShiftTime { get; set; }
        public string Address { get; set; }  // Add Address
        public string MobileNumber { get; set; }  // Add MobileNumber
        public string BookingId { get; set; }  // Add BookingId
    }
}
