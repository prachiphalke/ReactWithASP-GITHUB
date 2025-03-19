using MediatR;
using ReactWithASP.Server.DTOs;
using System.Collections.Generic;

namespace ReactWithASP.Server.CQRS
{
    public class GetAllBookingsQuery : IRequest<List<BookingResponseDTO>> { }
}