using SPMS.Core.Entities;

namespace SPMS.Core.Interfaces;

/// <summary>
/// Service interface for in-app notifications
/// </summary>
public interface INotificationService
{
    // Create notifications
    Task<Notification> CreateNotificationAsync(string userId, string title, string message, NotificationType type, string? relatedEntityType = null, int? relatedEntityId = null);
    
    // Reservation notifications
    Task NotifyReservationConfirmedAsync(Reservation reservation);
    Task NotifyReservationCancelledAsync(Reservation reservation);
    Task NotifyReservationReminderAsync(Reservation reservation);
    
    // Penalty notifications
    Task NotifyPenaltyIssuedAsync(Penalty penalty);
    Task NotifyPenaltyWaivedAsync(Penalty penalty);
    Task NotifyPenaltyPaidAsync(Penalty penalty);
    
    // Read notifications
    Task<List<Notification>> GetUserNotificationsAsync(string userId, int page = 1, int pageSize = 20);
    Task<int> GetUnreadCountAsync(string userId);
    
    // Update notifications
    Task MarkAsReadAsync(int notificationId, string userId);
    Task MarkAllAsReadAsync(string userId);
    
    // Delete notifications
    Task DeleteNotificationAsync(int notificationId, string userId);
}
