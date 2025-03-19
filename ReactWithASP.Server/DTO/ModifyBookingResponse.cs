namespace ReactWithASP.Server.DTOs
{
    public class ModifyBookingResponse
    {
        public bool Success { get; set; } // Indicates if the modification was successful
        public string Message { get; set; } // Additional message (e.g., error message)
    }
}