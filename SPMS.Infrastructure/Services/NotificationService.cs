using SPMS.Core.Entities;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace SPMS.Infrastructure.Services;

/// <summary>
/// In-app notification service implementation - stores notifications in database
/// </summary>
public class NotificationService : INotificationService
{
    private readonly ApplicationDbContext _context;

    public NotificationService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Notification> CreateNotificationAsync(
        string userId, 
        string title, 
        string message, 
        NotificationType type, 
        string? relatedEntityType = null, 
        int? relatedEntityId = null)
    {
        var notification = new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            Type = type,
            RelatedEntityType = relatedEntityType,
            RelatedEntityId = relatedEntityId,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        return notification;
    }

    public async Task NotifyReservationConfirmedAsync(Reservation reservation)
    {
        var student = reservation.Student;
        var slot = reservation.ParkingSlot;

        string title = "Reservation Confirmed";
        string message = $"Your parking reservation has been confirmed.\n\n" +
                        $"Reservation ID: {reservation.ReservationId}\n" +
                        $"Slot: {slot.Location}\n" +
                        $"Parking Lot: {slot.ParkingLot?.Name ?? "N/A"}\n" +
                        $"Start Time: {reservation.StartTime:yyyy-MM-dd HH:mm}\n" +
                        $"End Time: {reservation.EndTime:yyyy-MM-dd HH:mm}\n\n" +
                        $"Please arrive on time to avoid penalties.";

        await CreateNotificationAsync(
            student.UserId,
            title,
            message,
            NotificationType.ReservationConfirmed,
            "Reservation",
            reservation.Id
        );
    }

    public async Task NotifyReservationCancelledAsync(Reservation reservation)
    {
        var student = reservation.Student;

        string title = "Reservation Cancelled";
        string message = $"Your parking reservation has been cancelled.\n\n" +
                        $"Reservation ID: {reservation.ReservationId}\n" +
                        $"Reason: {reservation.CancellationReason ?? "Not specified"}\n\n" +
                        $"You can make a new reservation at any time.";

        await CreateNotificationAsync(
            student.UserId,
            title,
            message,
            NotificationType.ReservationCancelled,
            "Reservation",
            reservation.Id
        );
    }

    public async Task NotifyReservationReminderAsync(Reservation reservation)
    {
        var student = reservation.Student;
        var slot = reservation.ParkingSlot;

        string title = "Reservation Reminder";
        string message = $"This is a reminder for your upcoming parking reservation.\n\n" +
                        $"Slot: {slot.Location}\n" +
                        $"Parking Lot: {slot.ParkingLot?.Name ?? "N/A"}\n" +
                        $"Start Time: {reservation.StartTime:yyyy-MM-dd HH:mm}\n\n" +
                        $"Please arrive on time to avoid no-show penalties.";

        await CreateNotificationAsync(
            student.UserId,
            title,
            message,
            NotificationType.ReservationReminder,
            "Reservation",
            reservation.Id
        );
    }

    public async Task NotifyPenaltyIssuedAsync(Penalty penalty)
    {
        var student = penalty.Student;

        string title = "Penalty Issued";
        string message = $"A penalty has been issued to your account.\n\n" +
                        $"Penalty ID: {penalty.PenaltyId}\n" +
                        $"Reason: {penalty.Reason}\n" +
                        $"Amount: ${penalty.Amount:F2}\n" +
                        $"Date: {penalty.Date:yyyy-MM-dd}\n\n" +
                        $"Please contact the parking office if you have any questions.";

        await CreateNotificationAsync(
            student.UserId,
            title,
            message,
            NotificationType.PenaltyIssued,
            "Penalty",
            penalty.Id
        );
    }

    public async Task NotifyPenaltyWaivedAsync(Penalty penalty)
    {
        var student = penalty.Student;

        string title = "Penalty Waived";
        string message = $"Good news! Your penalty has been waived.\n\n" +
                        $"Penalty ID: {penalty.PenaltyId}\n" +
                        $"Original Reason: {penalty.Reason}\n" +
                        $"Waived Reason: {penalty.WaivedReason ?? "Administrative decision"}";

        await CreateNotificationAsync(
            student.UserId,
            title,
            message,
            NotificationType.PenaltyWaived,
            "Penalty",
            penalty.Id
        );
    }

    public async Task NotifyPenaltyPaidAsync(Penalty penalty)
    {
        var student = penalty.Student;

        string title = "Penalty Payment Confirmed";
        string message = $"Your penalty payment has been confirmed.\n\n" +
                        $"Penalty ID: {penalty.PenaltyId}\n" +
                        $"Amount Paid: ${penalty.Amount:F2}\n" +
                        $"Payment Date: {penalty.PaidAt:yyyy-MM-dd HH:mm}\n\n" +
                        $"Thank you for your payment.";

        await CreateNotificationAsync(
            student.UserId,
            title,
            message,
            NotificationType.PenaltyPaid,
            "Penalty",
            penalty.Id
        );
    }

    public async Task<List<Notification>> GetUserNotificationsAsync(string userId, int page = 1, int pageSize = 20)
    {
        return await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
    }

    public async Task<int> GetUnreadCountAsync(string userId)
    {
        return await _context.Notifications
            .CountAsync(n => n.UserId == userId && !n.IsRead);
    }

    public async Task MarkAsReadAsync(int notificationId, string userId)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId);

        if (notification != null)
        {
            notification.IsRead = true;
            await _context.SaveChangesAsync();
        }
    }

    public async Task MarkAllAsReadAsync(string userId)
    {
        await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true));
    }

    public async Task DeleteNotificationAsync(int notificationId, string userId)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId);

        if (notification != null)
        {
            _context.Notifications.Remove(notification);
            await _context.SaveChangesAsync();
        }
    }
}
