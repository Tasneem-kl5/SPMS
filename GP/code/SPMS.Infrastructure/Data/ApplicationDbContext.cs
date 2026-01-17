using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SPMS.Core.Entities;

namespace SPMS.Infrastructure.Data;

/// <summary>
/// Main database context for SPMS
/// </summary>
public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    // DbSets for entities
    public DbSet<Student> Students { get; set; }
    public DbSet<Attendant> Attendants { get; set; }
    public DbSet<Admin> Admins { get; set; }
    public DbSet<ParkingLot> ParkingLots { get; set; }
    public DbSet<ParkingSlot> ParkingSlots { get; set; }
    public DbSet<Reservation> Reservations { get; set; }
    public DbSet<Penalty> Penalties { get; set; }
    public DbSet<Verification> Verifications { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<ActivityLog> ActivityLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure ApplicationUser
        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.FullName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Role).HasConversion<string>();
        });

        // Configure Student
        modelBuilder.Entity<Student>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.StudentId).IsUnique();
            entity.HasIndex(e => e.VehicleNumber);
            entity.Property(e => e.StudentId).IsRequired().HasMaxLength(20);
            entity.Property(e => e.VehicleNumber).IsRequired().HasMaxLength(20);
            
            entity.HasOne(s => s.User)
                .WithOne(u => u.Student)
                .HasForeignKey<Student>(s => s.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(s => s.Reservations)
                .WithOne(r => r.Student)
                .HasForeignKey(r => r.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(s => s.Penalties)
                .WithOne(p => p.Student)
                .HasForeignKey(p => p.StudentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure Attendant
        modelBuilder.Entity<Attendant>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.AttendantId).IsUnique();
            entity.Property(e => e.AttendantId).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Shift).IsRequired().HasMaxLength(50);

            entity.HasOne(a => a.User)
                .WithOne(u => u.Attendant)
                .HasForeignKey<Attendant>(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(a => a.Verifications)
                .WithOne(v => v.Attendant)
                .HasForeignKey(v => v.AttendantId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure Admin
        modelBuilder.Entity<Admin>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.AdminId).IsUnique();
            entity.Property(e => e.AdminId).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Department).IsRequired().HasMaxLength(50);

            entity.HasOne(a => a.User)
                .WithOne(u => u.Admin)
                .HasForeignKey<Admin>(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ParkingLot
        modelBuilder.Entity<ParkingLot>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.LotId).IsUnique();
            entity.Property(e => e.LotId).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Location).IsRequired().HasMaxLength(200);

            entity.HasMany(pl => pl.ParkingSlots)
                .WithOne(ps => ps.ParkingLot)
                .HasForeignKey(ps => ps.ParkingLotId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ParkingSlot
        modelBuilder.Entity<ParkingSlot>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.SlotId).IsUnique();
            entity.HasIndex(e => new { e.ParkingLotId, e.Location });
            entity.Property(e => e.SlotId).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Location).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Type).HasConversion<string>();
            entity.Property(e => e.Status).HasConversion<string>();

            entity.HasMany(ps => ps.Reservations)
                .WithOne(r => r.ParkingSlot)
                .HasForeignKey(r => r.ParkingSlotId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure Reservation
        modelBuilder.Entity<Reservation>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.ReservationId).IsUnique();
            entity.HasIndex(e => new { e.ParkingSlotId, e.StartTime, e.EndTime });
            entity.HasIndex(e => e.Status);
            entity.Property(e => e.ReservationId).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Status).HasConversion<string>();

            entity.HasMany(r => r.Verifications)
                .WithOne(v => v.Reservation)
                .HasForeignKey(v => v.ReservationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure Penalty
        modelBuilder.Entity<Penalty>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.PenaltyId).IsUnique();
            entity.HasIndex(e => e.StudentId);
            entity.HasIndex(e => e.Status);
            entity.Property(e => e.PenaltyId).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Reason).IsRequired().HasMaxLength(500);
            entity.Property(e => e.Amount).HasPrecision(10, 2);
            entity.Property(e => e.Status).HasConversion<string>();

            entity.HasOne(p => p.Reservation)
                .WithMany()
                .HasForeignKey(p => p.ReservationId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Configure Verification
        modelBuilder.Entity<Verification>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.VerificationId).IsUnique();
            entity.HasIndex(e => e.Timestamp);
            entity.Property(e => e.VerificationId).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Method).IsRequired().HasMaxLength(20);
        });

        // Configure Notification
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.UserId, e.IsRead });
            entity.HasIndex(e => e.CreatedAt);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Message).IsRequired().HasMaxLength(1000);
            entity.Property(e => e.Type).HasConversion<string>();
            entity.Property(e => e.RelatedEntityType).HasMaxLength(50);

            entity.HasOne(n => n.User)
                .WithMany(u => u.Notifications)
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ActivityLog
        modelBuilder.Entity<ActivityLog>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Timestamp);
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.EntityType);
            entity.Property(e => e.Action).IsRequired().HasMaxLength(100);
            entity.Property(e => e.EntityType).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Details).HasMaxLength(1000);
            entity.Property(e => e.IpAddress).HasMaxLength(50);
            entity.Property(e => e.UserName).HasMaxLength(100);

            entity.HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}

