using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Queries.CabBooking
{
    public class GetBookingsQuery
    {
        public int BookingId { get; set; }

        public async Task<string> Execute(ICabBookingRepository repository)
        {
           
            var booking = await repository.GetBookingByIdAsync(BookingId);

            
            if (booking == null)
                return "Booking not found"; 

            
            return booking.Status;
        }
    }
}
