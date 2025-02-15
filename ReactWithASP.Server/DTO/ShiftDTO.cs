namespace ReactWithASP.Server.DTO
{
    public class ShiftDTO
    {
        public int Id { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public string ShiftType { get; set; } // 0 = Non-IT, 1 = IT
    }
}
