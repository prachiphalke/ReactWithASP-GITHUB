using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Queries.CabBooking
{
    public class GetBookingsQuery
    {
        public int BookingId { get; set; }

        public async Task<string> Execute(ICabBookingRepository repository)
        {
            // Retrieve the booking from the repository using the BookingId
            var booking = await repository.GetBookingByIdAsync(BookingId);

            // If the booking is not found, return a meaningful result or throw an exception
            if (booking == null)
                return "Booking not found"; // You could also throw an exception here if you prefer

            // Return the status of the booking (Booked, Pending, etc.)
            return booking.Status; // Assuming 'Status' is a property of the CabBooking entity
        }
    }
}
