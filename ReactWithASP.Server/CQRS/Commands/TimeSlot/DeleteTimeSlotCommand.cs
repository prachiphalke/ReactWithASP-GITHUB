using MediatR;
using ReactWithASP.Server.Repository.Interface;

namespace ReactWithASP.Server.CQRS.Commands.TimeSlot
{
    public class DeleteTimeSlotCommand : IRequest<bool>
    {
        public int Id { get; set; }
    }

    public class DeleteTimeSlotCommandHandler : IRequestHandler<DeleteTimeSlotCommand, bool>
    {
        private readonly ITimeSlotRepository _repository;

        public DeleteTimeSlotCommandHandler(ITimeSlotRepository repository)
        {
            _repository = repository;
        }

        public async Task<bool> Handle(DeleteTimeSlotCommand request, CancellationToken cancellationToken)
        {
            var deleted = await _repository.DeleteTimeSlotAsync(request.Id);
            return deleted;
        }
    }

}
