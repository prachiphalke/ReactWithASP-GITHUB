using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Queries.CabBooking
{
    public class GetBookingsByUserIdQuery
    {
        public string UserId { get; set; }

        public async Task<IEnumerable<object>> Execute(ICabBookingRepository repository)
        {
            // Fetch bookings for a specific user
            return await repository.GetBookingsByUserIdAsync(UserId);
        }
    }
}
