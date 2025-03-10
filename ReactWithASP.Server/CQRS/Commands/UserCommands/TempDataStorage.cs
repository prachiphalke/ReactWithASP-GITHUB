using ReactWithASP.Server.DTO;
using System.Collections.Generic;

namespace ReactWithASP.Server.CQRS.Commands.UserCommands
{
    public static class TempDataStorage
    {
        public static Dictionary<string, UserRegistrationDTO> TempRegistrationData = new Dictionary<string, UserRegistrationDTO>();
    }
}