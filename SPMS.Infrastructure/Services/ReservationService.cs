using Microsoft.EntityFrameworkCore;
using SPMS.Core.Entities;
using SPMS.Core.Enums;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;

namespace SPMS.Infrastructure.Services;

/// <summary>
/// Business logic service for reservation management
/// </summary>
public class ReservationService : IReservationService
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;

    public ReservationService(ApplicationDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<Reservation> CreateReservationAsync(int studentId, int parkingSlotId, DateTime startTime, DateTime endTime)
    {
        // Validate time range
        if (startTime >= endTime)
            throw new ArgumentException("Start time must be before end time");

        if (startTime < DateTime.UtcNow)
            throw new ArgumentException("Cannot create reservation in the past");

        // Check slot availability
        var isAvailable = await IsSlotAvailableAsync(parkingSlotId, startTime, endTime);
        if (!isAvailable)
            throw new InvalidOperationException("Parking slot is not available for the requested time");

        // Get student and slot
        var student = await _context.Students
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.Id == studentId);
        
        var slot = await _context.ParkingSlots.FindAsync(parkingSlotId);

        if (student == null)
            throw new ArgumentException("Student not found");
        
        if (slot == null)
            throw new ArgumentException("Parking slot not found");

        if (!slot.IsActive || slot.Status == ParkingSlotStatus.Maintenance)
            throw new InvalidOperationException("Parking slot is not available");

        // Create reservation
        var reservation = new Reservation
        {
            ReservationId = GenerateReservationId(),
            StudentId = studentId,
            ParkingSlotId = parkingSlotId,
            StartTime = startTime,
            EndTime = endTime,
            Status = ReservationStatus.Confirmed,
            QRCode = GenerateQRCode(studentId, parkingSlotId, startTime),
            ConfirmedAt = DateTime.UtcNow
        };

        _context.Reservations.Add(reservation);
        
        // Update slot status
        slot.Status = ParkingSlotStatus.Reserved;
        
        // Update student stats
        student.TotalReservations++;

        await _context.SaveChangesAsync();

        // Load navigation properties for notification
        await _context.Entry(reservation).Reference(r => r.Student).LoadAsync();
        await _context.Entry(reservation).Reference(r => r.ParkingSlot).LoadAsync();
        await _context.Entry(reservation.Student).Reference(s => s.User).LoadAsync();

        // Send confirmation notification
        await _notificationService.NotifyReservationConfirmedAsync(reservation);

        return reservation;
    }

    public async Task<bool> CancelReservationAsync(int reservationId, string reason)
    {
        var reservation = await _context.Reservations
            .Include(r => r.Student)
                .ThenInclude(s => s.User)
            .Include(r => r.ParkingSlot)
            .FirstOrDefaultAsync(r => r.Id == reservationId);

        if (reservation == null)
            return false;

        if (reservation.Status == ReservationStatus.Cancelled || reservation.Status == ReservationStatus.Completed)
            return false;

        // Check cancellation window (e.g., must cancel at least 1 hour before)
        var cancellationWindowMinutes = 60; // Could be from configuration
        if (reservation.StartTime.AddMinutes(-cancellationWindowMinutes) < DateTime.UtcNow)
            throw new InvalidOperationException($"Cannot cancel within {cancellationWindowMinutes} minutes of start time");

        reservation.Status = ReservationStatus.Cancelled;
        reservation.CancelledAt = DateTime.UtcNow;
        reservation.CancellationReason = reason;

        // Free up the slot
        var slot = await _context.ParkingSlots.FindAsync(reservation.ParkingSlotId);
        if (slot != null)
        {
            slot.Status = ParkingSlotStatus.Available;
        }

        await _context.SaveChangesAsync();

        // Send cancellation notification
        await _notificationService.NotifyReservationCancelledAsync(reservation);

        return true;
    }

    public async Task<IEnumerable<Reservation>> GetStudentReservationsAsync(int studentId)
    {
        return await _context.Reservations
            .Include(r => r.ParkingSlot)
                .ThenInclude(ps => ps.ParkingLot)
            .Where(r => r.StudentId == studentId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Reservation>> GetActiveReservationsAsync()
    {
        return await _context.Reservations
            .Include(r => r.Student)
                .ThenInclude(s => s.User)
            .Include(r => r.ParkingSlot)
            .Where(r => r.Status == ReservationStatus.Confirmed || r.Status == ReservationStatus.Active)
            .Where(r => r.EndTime > DateTime.UtcNow)
            .OrderBy(r => r.StartTime)
            .ToListAsync();
    }

    public async Task<Reservation?> GetReservationByIdAsync(int reservationId)
    {
        return await _context.Reservations
            .Include(r => r.Student)
                .ThenInclude(s => s.User)
            .Include(r => r.ParkingSlot)
                .ThenInclude(ps => ps.ParkingLot)
            .FirstOrDefaultAsync(r => r.Id == reservationId);
    }

    public async Task<bool> IsSlotAvailableAsync(int parkingSlotId, DateTime startTime, DateTime endTime)
    {
        var conflictingReservations = await _context.Reservations
            .Where(r => r.ParkingSlotId == parkingSlotId)
            .Where(r => r.Status != ReservationStatus.Cancelled && r.Status != ReservationStatus.Completed)
            .Where(r => 
                (startTime >= r.StartTime && startTime < r.EndTime) ||
                (endTime > r.StartTime && endTime <= r.EndTime) ||
                (startTime <= r.StartTime && endTime >= r.EndTime))
            .AnyAsync();

        return !conflictingReservations;
    }

    public async Task<IEnumerable<ParkingSlot>> GetAvailableSlotsAsync(DateTime startTime, DateTime endTime)
    {
        // Get all active slots
        var allSlots = await _context.ParkingSlots
            .Include(ps => ps.ParkingLot)
            .Where(ps => ps.IsActive && ps.Status != ParkingSlotStatus.Maintenance)
            .ToListAsync();

        // Get conflicting reservations
        var conflictingReservations = await _context.Reservations
            .Where(r => r.Status != ReservationStatus.Cancelled && r.Status != ReservationStatus.Completed)
            .Where(r => 
                (startTime >= r.StartTime && startTime < r.EndTime) ||
                (endTime > r.StartTime && endTime <= r.EndTime) ||
                (startTime <= r.StartTime && endTime >= r.EndTime))
            .Select(r => r.ParkingSlotId)
            .ToListAsync();

        // Filter out slots with conflicts
        return allSlots.Where(slot => !conflictingReservations.Contains(slot.Id));
    }

    public async Task<bool> VerifyReservationAsync(int reservationId, int attendantId, string method)
    {
        var reservation = await _context.Reservations
            .Include(r => r.Student)
            .FirstOrDefaultAsync(r => r.Id == reservationId);

        if (reservation == null)
            return false;

        // Create verification record
        var verification = new Verification
        {
            VerificationId = GenerateVerificationId(),
            ReservationId = reservationId,
            AttendantId = attendantId,
            Method = method,
            IsSuccessful = true
        };

        _context.Verifications.Add(verification);

        // Update reservation
        reservation.IsVerified = true;
        reservation.VerifiedAt = DateTime.UtcNow;
        reservation.Status = ReservationStatus.Active;

        // Update slot status
        var slot = await _context.ParkingSlots.FindAsync(reservation.ParkingSlotId);
        if (slot != null)
        {
            slot.Status = ParkingSlotStatus.Occupied;
        }

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task CheckAndProcessNoShowsAsync()
    {
        var noShowGracePeriodMinutes = 15; // Configurable grace period
        
        var noShows = await _context.Reservations
            .Include(r => r.Student)
                .ThenInclude(s => s.User)
            .Where(r => r.Status == ReservationStatus.Confirmed)
            .Where(r => r.StartTime.AddMinutes(noShowGracePeriodMinutes) < DateTime.UtcNow)
            .Where(r => !r.IsVerified)
            .ToListAsync();

        foreach (var reservation in noShows)
        {
            // Mark as no-show
            reservation.Status = ReservationStatus.NoShow;

            // Increment no-show count
            reservation.Student.NoShowCount++;

            // Create penalty
            var penaltyAmount = 10.0m; // Could be from configuration
            var penalty = new Penalty
            {
                PenaltyId = GeneratePenaltyId(),
                StudentId = reservation.StudentId,
                ReservationId = reservation.Id,
                Reason = $"No-show for reservation {reservation.ReservationId}",
                Amount = penaltyAmount,
                Status = PenaltyStatus.Active
            };

            _context.Penalties.Add(penalty);

            // Free up the slot
            var slot = await _context.ParkingSlots.FindAsync(reservation.ParkingSlotId);
            if (slot != null)
            {
                slot.Status = ParkingSlotStatus.Available;
            }

            // Send penalty notification
            await _context.Entry(penalty).Reference(p => p.Student).LoadAsync();
            await _context.Entry(penalty.Student).Reference(s => s.User).LoadAsync();
            await _notificationService.NotifyPenaltyIssuedAsync(penalty);
        }

        if (noShows.Any())
        {
            await _context.SaveChangesAsync();
        }
    }

    // Helper methods
    private string GenerateReservationId()
    {
        return $"RES{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}";
    }

    private string GenerateQRCode(int studentId, int slotId, DateTime startTime)
    {
        // In production, use a proper QR code library
        return $"QR{studentId}{slotId}{startTime:yyyyMMddHHmm}{new Random().Next(100, 999)}";
    }

    private string GenerateVerificationId()
    {
        return $"VER{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}";
    }

    private string GeneratePenaltyId()
    {
        return $"PEN{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}";
    }
}

