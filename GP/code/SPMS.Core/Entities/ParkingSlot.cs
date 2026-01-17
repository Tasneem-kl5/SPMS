using SPMS.Core.Enums;

namespace SPMS.Core.Entities;

/// <summary>
/// Parking slot entity representing individual parking spaces
/// </summary>
public class ParkingSlot
{
    public int Id { get; set; }
    public string SlotId { get; set; } = string.Empty;
    public int ParkingLotId { get; set; }
    public string Location { get; set; } = string.Empty; // e.g., "A1", "B23"
    public ParkingSlotType Type { get; set; }
    public ParkingSlotStatus Status { get; set; } = ParkingSlotStatus.Available;
    public string? Floor { get; set; }
    public string? Section { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastModifiedAt { get; set; }

    // Map coordinates for visual representation
    public int MapX { get; set; } = 0;  // X position on the map
    public int MapY { get; set; } = 0;  // Y position on the map
    public int MapWidth { get; set; } = 60;  // Width of slot on map
    public int MapHeight { get; set; } = 30; // Height of slot on map
    public int MapRotation { get; set; } = 0; // Rotation angle (0, 90, 180, 270)

    // Navigation properties
    public ParkingLot ParkingLot { get; set; } = null!;
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
}

