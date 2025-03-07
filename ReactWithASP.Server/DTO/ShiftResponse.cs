namespace ReactWithASP.Server.DTO
{
    public class ShiftResponse
    {
        public string ShiftType { get; set; } 
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public string Message { get; set; }
        public bool Success { get; set; }
    }
}
