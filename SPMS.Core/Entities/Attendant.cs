namespace SPMS.Core.Entities;

/// <summary>
/// Attendant entity with shift information
/// </summary>
public class Attendant
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string AttendantId { get; set; } = string.Empty;
    public string Shift { get; set; } = string.Empty; // e.g., "Morning", "Afternoon", "Night"
    public string? AssignedZone { get; set; }
    public DateTime HireDate { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public ApplicationUser User { get; set; } = null!;
    public ICollection<Verification> Verifications { get; set; } = new List<Verification>();
}

