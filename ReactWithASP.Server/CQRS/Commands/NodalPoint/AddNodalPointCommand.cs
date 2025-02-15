using MediatR;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.CQRS.Commands;
using ReactWithASP.Server.CQRS.Queries;

namespace ReactWithASP.Server.CQRS.Commands.NodalPoint
{
    public class AddNodalPointCommand : IRequest<string>
    {
        public string LocationName { get; set; }

        public class Handler : IRequestHandler<AddNodalPointCommand, string>
        {
            private readonly INodalPointRepository _nodalPointRepository;

            public Handler(INodalPointRepository nodalPointRepository)
            {
                _nodalPointRepository = nodalPointRepository;
            }

            public async Task<string> Handle(AddNodalPointCommand request, CancellationToken cancellationToken)
            {
                if (string.IsNullOrWhiteSpace(request.LocationName))
                    return "Invalid nodal point: Location name cannot be empty.";

                var nodalPoint = new ReactWithASP.Server.Models.NodalPoint { LocationName = request.LocationName };

                return await _nodalPointRepository.AddNodalPoint(nodalPoint);
            }
        }
    }

    public class DeleteNodalPointCommand : IRequest<string>
    {
        public int Id { get; set; }

        public class Handler : IRequestHandler<DeleteNodalPointCommand, string>
        {
            private readonly INodalPointRepository _nodalPointRepository;

            public Handler(INodalPointRepository nodalPointRepository)
            {
                _nodalPointRepository = nodalPointRepository;
            }

            public async Task<string> Handle(DeleteNodalPointCommand request, CancellationToken cancellationToken)
            {
                return await _nodalPointRepository.DeleteNodalPoint(request.Id);
            }
        }
    }
}
