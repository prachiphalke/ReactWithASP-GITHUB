using MediatR;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Queries.TimeSlot
{
    public class GetAllTimeSlotsQuery : IRequest<IEnumerable<TimeSlotResponse>> { }

    public class GetAllTimeSlotsQueryHandler : IRequestHandler<GetAllTimeSlotsQuery, IEnumerable<TimeSlotResponse>>
    {
        private readonly ITimeSlotRepository _repository;

        public GetAllTimeSlotsQueryHandler(ITimeSlotRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<TimeSlotResponse>> Handle(GetAllTimeSlotsQuery request, CancellationToken cancellationToken)
        {
            var slots = await _repository.GetAllTimeSlotsAsync();
            return slots.Select(slot => new TimeSlotResponse
            {
                Id = slot.Id,
                StartTime = DateTime.Today.Add(slot.StartTime).ToString("hh:mm tt"), 
                EndTime = DateTime.Today.Add(slot.EndTime).ToString("hh:mm tt")     
            });
        }
    }

}
