namespace SPMS.Core.Entities;

/// <summary>
/// Verification entity for logging parking verification by attendants
/// </summary>
public class Verification
{
    public int Id { get; set; }
    public string VerificationId { get; set; } = string.Empty;
    public int ReservationId { get; set; }
    public int AttendantId { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public string Method { get; set; } = "QR"; // "QR", "ID", "Manual"
    public bool IsSuccessful { get; set; } = true;
    public string? Notes { get; set; }
    public string? StudentIdScanned { get; set; }
    public string? QRCodeScanned { get; set; }

    // Navigation properties
    public Reservation Reservation { get; set; } = null!;
    public Attendant Attendant { get; set; } = null!;
}

