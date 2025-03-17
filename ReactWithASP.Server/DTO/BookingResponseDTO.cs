using System;

namespace ReactWithASP.Server.DTOs
{
    public class BookingResponseDTO
    {
        public int Id { get; set; }
        public string UserId { get; set; }

        public List<int> SlotIds { get; set; }

        public Guid NodalPointId { get; set; }


        public DateOnly From { get; set; }
        public DateOnly To { get; set; }
        public int? MondaySlotId { get; set; }
        public int? TuesdaySlotId { get; set; }
        public int? WednesdaySlotId { get; set; }
        public int? ThursdaySlotId { get; set; }
        public int? FridaySlotId { get; set; }
    }
}
