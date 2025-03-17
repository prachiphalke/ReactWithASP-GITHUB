using MediatR;
using ReactWithASP.Server.DTOs;
using ReactWithASP.Server.Repositories.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

public class GetBookingByUserIdQuery : IRequest<BookingResponseDTO>
{
    public Guid UserId { get; }

    public GetBookingByUserIdQuery(Guid userId)
    {
        UserId = userId;
    }
}

public class GetBookingByUserIdHandler : IRequestHandler<GetBookingByUserIdQuery, BookingResponseDTO>
{
    private readonly IBookingRepository _bookingRepository;

    public GetBookingByUserIdHandler(IBookingRepository bookingRepository)
    {
        _bookingRepository = bookingRepository;
    }

    public async Task<BookingResponseDTO> Handle(GetBookingByUserIdQuery request, CancellationToken cancellationToken)
    {
        return await _bookingRepository.GetBookingByUserId(request.UserId);
    }
}
