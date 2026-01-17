using SPMS.Core.Enums;
using Microsoft.AspNetCore.Identity;

namespace SPMS.Core.Entities;

/// <summary>
/// Base user entity inheriting from IdentityUser for ASP.NET Core Identity integration
/// </summary>
public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastLoginAt { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation properties for derived types
    public Student? Student { get; set; }
    public Attendant? Attendant { get; set; }
    public Admin? Admin { get; set; }
    
    // Notifications
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}

