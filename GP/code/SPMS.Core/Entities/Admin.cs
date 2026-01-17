namespace SPMS.Core.Entities;

/// <summary>
/// Admin entity with access level information
/// </summary>
public class Admin
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string AdminId { get; set; } = string.Empty;
    public int AccessLevel { get; set; } = 1; // 1=Standard, 2=Manager, 3=SuperAdmin
    public string Department { get; set; } = "IT";
    public bool CanManageUsers { get; set; } = true;
    public bool CanManageSlots { get; set; } = true;
    public bool CanViewReports { get; set; } = true;
    public bool CanWaivePenalties { get; set; } = false;

    // Navigation properties
    public ApplicationUser User { get; set; } = null!;
}

