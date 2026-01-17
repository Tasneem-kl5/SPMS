using SPMS.Core.Enums;

namespace SPMS.Core.DTOs;

public class ParkingSlotDto
{
    public int Id { get; set; }
    public string SlotId { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public ParkingSlotType Type { get; set; }
    public ParkingSlotStatus Status { get; set; }
    public string? Floor { get; set; }
    public string? Section { get; set; }
    public int ParkingLotId { get; set; }
    public string ParkingLotName { get; set; } = string.Empty;
    
    // Map coordinates for visual representation
    public int MapX { get; set; }
    public int MapY { get; set; }
    public int MapWidth { get; set; }
    public int MapHeight { get; set; }
    public int MapRotation { get; set; }
}

