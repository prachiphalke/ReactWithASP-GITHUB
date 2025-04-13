using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MediatR;
using System.Reflection;
using ReactWithASP.Server.Data;
using ReactWithASP.Server.Models;
using ReactWithASP.Server.Repository.Implementation;
using ReactWithASP.Server.Repository.Interface;
using ReactWithASP.Server.Services;
using ReactWithASP.Server.CQRS.Queries.UserQueries;
using ReactWithASP.Server.CQRS.Commands.UserCommands;
using ReactWithASP.Server.CQRS.Commands.Admin;
using ReactWithASP.Server.Repositories.Implementation;
using ReactWithASP.Server.Repositories.Interfaces;
using ReactWithASP.Server.CQRS.Bookings;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddDbContext<ReactWithASPDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<ReactWithASPDbContext>()
.AddDefaultTokenProviders();


builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

builder.Services.AddScoped<IUserService, UserService>();

builder.Services.AddScoped<ILoginRepository, LoginRepository>();
builder.Services.AddScoped<IAdminRepository, AdminRepository>();
builder.Services.AddScoped<IShiftRepository, ShiftRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ICabBookingRepository, CabBookingRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();

builder.Services.AddScoped<IOtpService, OtpService>();

builder.Services.AddScoped<OtpService>();

builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("EmailSettings"));

builder.Services.AddTransient<IEmailSender, EmailSender>();


builder.Services.AddScoped<GetUserByIdQuery>();
builder.Services.AddScoped<ReactWithASP.Server.CQRS.Queries.UserQueries.GetAllUsersQuery>();
builder.Services.AddScoped<GetUsersByApprovalStatusQuery>();

builder.Services.AddScoped<RegisterUserCommand>();
builder.Services.AddScoped<VerifyOtpCommand>();
builder.Services.AddScoped<UpdateUserProfileCommand>();
builder.Services.AddScoped<INodalPointRepository, NodalPointRepository>();

builder.Services.AddScoped<ITimeSlotRepository, TimeSlotRepository>();
builder.Services.AddScoped<IBookingRepository, BookingRepository>();
builder.Services.AddScoped<IRequestHandler<ModifyBookingCommand, bool>, ModifyBookingCommandHandler>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAllOrigins", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});


builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


builder.Services.AddAuthentication();
builder.Services.AddAuthorization(); 
builder.Services.AddControllers();


var app = builder.Build();


using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();

    //rahul sir told to add for instant migration
    var dbContext = services.GetRequiredService<ReactWithASPDbContext>();

    var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
    var logger = services.GetRequiredService<ILoggerFactory>().CreateLogger("SeedData");

    //rahul sir told to add for instant migration
    await dbContext.Database.MigrateAsync();

    await SeedData.Initialize(services, userManager, roleManager, logger);
}

app.UseHttpsRedirection();
app.UseRouting();
app.UseCors("AllowAllOrigins");
app.UseAuthentication();
app.UseAuthorization();
app.UseStaticFiles();


if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapControllers();
app.MapFallbackToFile("/index.html");

app.Run();
