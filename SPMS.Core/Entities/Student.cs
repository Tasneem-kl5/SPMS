namespace SPMS.Core.Entities;

/// <summary>
/// Student entity with vehicle information
/// </summary>
public class Student
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string StudentId { get; set; } = string.Empty;
    public string VehicleNumber { get; set; } = string.Empty;
    public string? VehicleModel { get; set; }
    public string? VehicleColor { get; set; }
    public int TotalReservations { get; set; } = 0;
    public int NoShowCount { get; set; } = 0;

    // Navigation properties
    public ApplicationUser User { get; set; } = null!;
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
    public ICollection<Penalty> Penalties { get; set; } = new List<Penalty>();
}

