using SPMS.Core.Enums;

namespace SPMS.Core.DTOs;

public class ReservationResponseDto
{
    public int Id { get; set; }
    public string ReservationId { get; set; } = string.Empty;
    public int ParkingSlotId { get; set; }
    public string SlotLocation { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public ReservationStatus Status { get; set; }
    public string? QRCode { get; set; }
    public bool IsVerified { get; set; }
    public DateTime CreatedAt { get; set; }
}

