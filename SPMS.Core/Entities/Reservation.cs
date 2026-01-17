using SPMS.Core.Enums;

namespace SPMS.Core.Entities;

/// <summary>
/// Reservation entity for parking slot bookings
/// </summary>
public class Reservation
{
    public int Id { get; set; }
    public string ReservationId { get; set; } = string.Empty;
    public int StudentId { get; set; }
    public int ParkingSlotId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public ReservationStatus Status { get; set; } = ReservationStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ConfirmedAt { get; set; }
    public DateTime? CancelledAt { get; set; }
    public string? CancellationReason { get; set; }
    public string? QRCode { get; set; } // QR code string for verification
    public bool IsVerified { get; set; } = false;
    public DateTime? VerifiedAt { get; set; }

    // Navigation properties
    public Student Student { get; set; } = null!;
    public ParkingSlot ParkingSlot { get; set; } = null!;
    public ICollection<Verification> Verifications { get; set; } = new List<Verification>();
}

