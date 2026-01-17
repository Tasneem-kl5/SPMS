using SPMS.Core.Enums;

namespace SPMS.Core.Entities;

/// <summary>
/// Penalty entity for tracking violations and fines
/// </summary>
public class Penalty
{
    public int Id { get; set; }
    public string PenaltyId { get; set; } = string.Empty;
    public int StudentId { get; set; }
    public string Reason { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public DateTime Date { get; set; } = DateTime.UtcNow;
    public PenaltyStatus Status { get; set; } = PenaltyStatus.Active;
    public int? ReservationId { get; set; } // Optional link to reservation
    public DateTime? PaidAt { get; set; }
    public DateTime? WaivedAt { get; set; }
    public string? WaivedBy { get; set; }
    public string? WaivedReason { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public Student Student { get; set; } = null!;
    public Reservation? Reservation { get; set; }
}

