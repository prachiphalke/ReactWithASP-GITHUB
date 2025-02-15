using ReactWithASP.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Collections.Generic;
using System.Reflection.Emit;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;



namespace ReactWithASP.Server.Data
{
    public class ReactWithASPDbContext : IdentityDbContext<ApplicationUser>
    {
        private readonly ILogger<ReactWithASPDbContext> _logger;

        public ReactWithASPDbContext(DbContextOptions<ReactWithASPDbContext> options, ILogger<ReactWithASPDbContext> logger)
            : base(options)
        {
            _logger = logger;
        }

        public DbSet<Shift> Shifts { get; set; }
        public DbSet<CabBooking> CabBookings { get; set; }
        public DbSet<NodalPoint> NodalPoints { get; set; }
        public DbSet<ProfileUpdateRequest> ProfileUpdateRequests { get; set; }
        public DbSet<OtpDetails> OtpDetails { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Seed shifts with logging
            modelBuilder.Entity<Shift>().HasData(
            // Adding Normal Shifts
            // Normal Shifts
            new Shift { Id = 1, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 10, 0, 0), EndTime = new DateTime(2024, 1, 1, 19, 0, 0) },
            new Shift { Id = 2, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 12, 0, 0), EndTime = new DateTime(2024, 1, 1, 21, 0, 0) },
            new Shift { Id = 3, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 16, 0, 0), EndTime = new DateTime(2024, 1, 1, 1, 0, 0) },
            new Shift { Id = 4, ShiftType = "Normal", StartTime = new DateTime(2024, 1, 1, 18, 0, 0), EndTime = new DateTime(2024, 1, 1, 3, 0, 0) },

            // IT Shifts
            new Shift { Id = 5, ShiftType = "IT", StartTime = new DateTime(2024, 1, 1, 22, 0, 0), EndTime = new DateTime(2024, 1, 1, 8, 0, 0) },
            new Shift { Id = 6, ShiftType = "IT", StartTime = new DateTime(2024, 1, 1, 0, 0, 0), EndTime = new DateTime(2024, 1, 1, 9, 0, 0) }
            );

            _logger.LogInformation("Seed data for shifts completed.");

            // Configure the User-Locality relationship

            modelBuilder.Entity<CabBooking>()
                .HasOne(cb => cb.Shift)
                .WithMany()
                .HasForeignKey(cb => cb.ShiftId)
                .OnDelete(DeleteBehavior.Restrict); // or DeleteBehavior.NoAction

            modelBuilder.Entity<CabBooking>()
                .HasOne(cb => cb.User)
                .WithMany()
                .HasForeignKey(cb => cb.UserId)
                .OnDelete(DeleteBehavior.Restrict); // or DeleteBehavior.NoAction

            modelBuilder.Entity<CabBooking>()
                .HasOne(cb => cb.NodalPoint)
                .WithMany()
                .HasForeignKey(cb => cb.NodalPointId)
                .OnDelete(DeleteBehavior.Restrict); // or DeleteBehavior.NoAction


            modelBuilder.Entity<OtpDetails>()
            .HasKey(o => o.Id);
        }
    }
}
