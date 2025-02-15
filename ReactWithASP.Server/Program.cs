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

var builder = WebApplication.CreateBuilder(args);

// Configure Entity Framework & Database
builder.Services.AddDbContext<ReactWithASPDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Configure Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<ReactWithASPDbContext>()
.AddDefaultTokenProviders();

// Register MediatR for CQRS
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));

// Register Repositories
builder.Services.AddScoped<ILoginRepository, LoginRepository>();
builder.Services.AddScoped<IAdminRepository, AdminRepository>();
builder.Services.AddScoped<IShiftRepository, ShiftRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ICabBookingRepository, CabBookingRepository>();

// Register Services
builder.Services.AddScoped<OtpService>();
builder.Services.AddTransient<IEmailSender, EmailSender>();

// Register Commands & Queries
builder.Services.AddScoped<GetUserByIdQuery>();
builder.Services.AddScoped<ReactWithASP.Server.CQRS.Queries.UserQueries.GetAllUsersQuery>();
builder.Services.AddScoped<GetUsersByApprovalStatusQuery>();

builder.Services.AddScoped<RegisterUserCommand>();
builder.Services.AddScoped<VerifyOtpCommand>();
builder.Services.AddScoped<UpdateUserProfileCommand>();
builder.Services.AddScoped<INodalPointRepository, NodalPointRepository>();


// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAllOrigins", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});

// Configure Swagger for API documentation
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add Authentication & Authorization
builder.Services.AddAuthentication();
builder.Services.AddAuthorization(); //Move this above builder.Build()
builder.Services.AddControllers();


var app = builder.Build();

// Seed database with roles & admin user
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
    var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
    var logger = services.GetRequiredService<ILoggerFactory>().CreateLogger("SeedData");

    await SeedData.Initialize(services, userManager, roleManager, logger);
}

// Middleware setup
app.UseHttpsRedirection();
app.UseRouting();
app.UseCors("AllowAllOrigins");
app.UseAuthentication();
app.UseAuthorization();
app.UseStaticFiles();

//Configure Swagger UI
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapControllers();
app.MapFallbackToFile("/index.html");

app.Run();
