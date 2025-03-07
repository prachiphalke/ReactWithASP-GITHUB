using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Queries.CabBooking
{
    public class GetBookingsByUserIdQuery
    {
        public string UserId { get; set; }

        public async Task<IEnumerable<object>> Execute(ICabBookingRepository repository)
        {
          
            return await repository.GetBookingsByUserIdAsync(UserId);
        }
    }
}
