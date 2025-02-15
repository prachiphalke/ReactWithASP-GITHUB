using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.DTO;

namespace ReactWithASP.Server.CQRS.Queries.NodalPoint
{
    public class GetNodalPointsQuery : IRequest<List<NodalPointDto>>
    {
        public class Handler : IRequestHandler<GetNodalPointsQuery, List<NodalPointDto>>
        {
            private readonly INodalPointRepository _repository;

            public Handler(INodalPointRepository repository)
            {
                _repository = repository;
            }

            public async Task<List<NodalPointDto>> Handle(GetNodalPointsQuery request, CancellationToken cancellationToken)
            {
                var nodalPoints = await _repository.GetNodalPointsAsync();
                return nodalPoints.Select(n => new NodalPointDto
                {
                    Id = n.Id,
                    LocationName = n.LocationName
                }).ToList();
            }
        }
    }
}
