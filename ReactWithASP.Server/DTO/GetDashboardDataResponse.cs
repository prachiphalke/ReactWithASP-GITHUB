namespace ReactWithASP.Server.DTO
{
    public class GetDashboardDataResponse
    {
        public int TotalUsers { get; set; }
        public int PendingUsers { get; set; }
        public int ApprovedUsers { get; set; }
        public int RejectedUsers { get; set; }
    }
}
