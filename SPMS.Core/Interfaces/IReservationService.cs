using SPMS.Core.Entities;

namespace SPMS.Core.Interfaces;

/// <summary>
/// Service interface for reservation business logic
/// </summary>
public interface IReservationService
{
    Task<Reservation> CreateReservationAsync(int studentId, int parkingSlotId, DateTime startTime, DateTime endTime);
    Task<bool> CancelReservationAsync(int reservationId, string reason);
    Task<IEnumerable<Reservation>> GetStudentReservationsAsync(int studentId);
    Task<IEnumerable<Reservation>> GetActiveReservationsAsync();
    Task<Reservation?> GetReservationByIdAsync(int reservationId);
    Task<bool> IsSlotAvailableAsync(int parkingSlotId, DateTime startTime, DateTime endTime);
    Task<IEnumerable<ParkingSlot>> GetAvailableSlotsAsync(DateTime startTime, DateTime endTime);
    Task<bool> VerifyReservationAsync(int reservationId, int attendantId, string method);
    Task CheckAndProcessNoShowsAsync();
}

