namespace SPMS.Core.Entities;

/// <summary>
/// In-app notification entity for user notifications
/// </summary>
public class Notification
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; }
    public bool IsRead { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Optional: Link to related entity (reservation, penalty, etc.)
    public string? RelatedEntityType { get; set; }
    public int? RelatedEntityId { get; set; }

    // Navigation property
    public ApplicationUser User { get; set; } = null!;
}

/// <summary>
/// Types of notifications
/// </summary>
public enum NotificationType
{
    ReservationConfirmed = 0,
    ReservationCancelled = 1,
    ReservationReminder = 2,
    PenaltyIssued = 3,
    PenaltyWaived = 4,
    PenaltyPaid = 5,
    General = 6
}

