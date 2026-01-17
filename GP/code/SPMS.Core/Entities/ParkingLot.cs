namespace SPMS.Core.Entities;

/// <summary>
/// Parking lot entity representing a parking area/zone
/// </summary>
public class ParkingLot
{
    public int Id { get; set; }
    public string LotId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public int TotalSlots { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public bool IsActive { get; set; } = true;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Map dimensions for visual representation
    public int MapWidth { get; set; } = 800;  // Total width of the parking lot map
    public int MapHeight { get; set; } = 600; // Total height of the parking lot map
    public string? MapBackgroundColor { get; set; } = "#e8e8e8"; // Background color for the map

    // Navigation properties
    public ICollection<ParkingSlot> ParkingSlots { get; set; } = new List<ParkingSlot>();
}

