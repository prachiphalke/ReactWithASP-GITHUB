using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Queries.CabBooking
{
    public class GetBookingStatusQuery
    {
        public int BookingId { get; set; }

        public async Task<string> Execute(ICabBookingRepository repository)
        {
            var booking = await repository.GetBookingByIdAsync(BookingId);
            if (booking == null)
                return null; // If not found, return null or handle as needed
            return booking.Status; // Return the status as expected
        }
    }
}
