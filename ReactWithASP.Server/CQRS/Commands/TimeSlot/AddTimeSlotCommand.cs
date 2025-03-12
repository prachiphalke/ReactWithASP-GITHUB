using MediatR;
using ReactWithASP.Server.DTO;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.Models;

namespace ReactWithASP.Server.CQRS.Commands.TimeSlot
{
    public class AddTimeSlotCommand : IRequest<TimeSlotResponse>
    {
        public TimeSpan StartTime { get; set; }
        public TimeSpan EndTime { get; set; }
    }

    public class AddTimeSlotCommandHandler : IRequestHandler<AddTimeSlotCommand, TimeSlotResponse>
    {
        private readonly ITimeSlotRepository _repository;

        public AddTimeSlotCommandHandler(ITimeSlotRepository repository)
        {
            _repository = repository;
        }

        public async Task<TimeSlotResponse> Handle(AddTimeSlotCommand request, CancellationToken cancellationToken)
        {
            var timeSlot = new ReactWithASP.Server.Models.TimeSlot
            {
                StartTime = request.StartTime,  
                EndTime = request.EndTime      
            };

            var addedSlot = await _repository.AddTimeSlotAsync(timeSlot);

            return new TimeSlotResponse
            {
                Id = addedSlot.Id,              
                StartTime = addedSlot.StartTime.ToString(@"hh\:mm"), 
                EndTime = addedSlot.EndTime.ToString(@"hh\:mm"),
                Message = "Time slot added successfully!"
            };
        }
    }
}
