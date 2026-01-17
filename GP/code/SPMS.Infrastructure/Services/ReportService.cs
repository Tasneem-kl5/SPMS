using Microsoft.EntityFrameworkCore;
using SPMS.Core.Enums;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;

namespace SPMS.Infrastructure.Services;

/// <summary>
/// Service for generating reports and analytics
/// </summary>
public class ReportService : IReportService
{
    private readonly ApplicationDbContext _context;

    public ReportService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Dictionary<string, object>> GetDashboardStatsAsync()
    {
        var stats = new Dictionary<string, object>();

        // User Statistics
        stats["totalUsers"] = await _context.Users.CountAsync();
        stats["totalStudents"] = await _context.Students.CountAsync();
        stats["totalAttendants"] = await _context.Attendants.CountAsync();
        stats["totalAdmins"] = await _context.Users.CountAsync(u => u.Role == UserRole.Admin);

        // Parking Statistics
        stats["totalParkingLots"] = await _context.ParkingLots.CountAsync();
        stats["totalParkingSlots"] = await _context.ParkingSlots.CountAsync();
        stats["availableSlots"] = await _context.ParkingSlots
            .CountAsync(ps => ps.Status == ParkingSlotStatus.Available);
        stats["occupiedSlots"] = await _context.ParkingSlots
            .CountAsync(ps => ps.Status == ParkingSlotStatus.Occupied);
        stats["reservedSlots"] = await _context.ParkingSlots
            .CountAsync(ps => ps.Status == ParkingSlotStatus.Reserved);

        // Reservation Statistics
        stats["totalReservations"] = await _context.Reservations.CountAsync();
        stats["activeReservations"] = await _context.Reservations
            .CountAsync(r => r.Status == ReservationStatus.Active || r.Status == ReservationStatus.Confirmed);
        stats["pendingReservations"] = await _context.Reservations
            .CountAsync(r => r.Status == ReservationStatus.Pending);
        stats["cancelledReservations"] = await _context.Reservations
            .CountAsync(r => r.Status == ReservationStatus.Cancelled);
        stats["completedReservations"] = await _context.Reservations
            .CountAsync(r => r.Status == ReservationStatus.Completed);

        // Penalty/Financial Statistics
        stats["totalPenalties"] = await _context.Penalties.CountAsync();
        stats["activePenalties"] = await _context.Penalties
            .CountAsync(p => p.Status == PenaltyStatus.Active);
        stats["totalRevenue"] = await _context.Penalties
            .Where(p => p.Status == PenaltyStatus.Paid)
            .SumAsync(p => (double)p.Amount);

        // Additional stats
        stats["reservationsToday"] = await _context.Reservations
            .CountAsync(r => r.CreatedAt.Date == DateTime.UtcNow.Date);
        
        var firstDayOfMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
        stats["noShowsThisMonth"] = await _context.Reservations
            .CountAsync(r => r.Status == ReservationStatus.NoShow && r.CreatedAt >= firstDayOfMonth);

        return stats;
    }

    public async Task<Dictionary<string, int>> GetUsageStatisticsByLotAsync(DateTime startDate, DateTime endDate)
    {
        var usageByLot = await _context.Reservations
            .Include(r => r.ParkingSlot)
                .ThenInclude(ps => ps.ParkingLot)
            .Where(r => r.CreatedAt >= startDate && r.CreatedAt <= endDate)
            .GroupBy(r => r.ParkingSlot.ParkingLot.Name)
            .Select(g => new { LotName = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.LotName, x => x.Count);

        return usageByLot;
    }

    public async Task<Dictionary<int, int>> GetPeakHoursAnalysisAsync(DateTime startDate, DateTime endDate)
    {
        var peakHours = await _context.Reservations
            .Where(r => r.CreatedAt >= startDate && r.CreatedAt <= endDate)
            .GroupBy(r => r.StartTime.Hour)
            .Select(g => new { Hour = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Hour, x => x.Count);

        return peakHours;
    }

    public async Task<Dictionary<string, object>> GetViolationReportAsync(DateTime startDate, DateTime endDate)
    {
        var report = new Dictionary<string, object>();

        // Total penalties
        var penalties = await _context.Penalties
            .Where(p => p.Date >= startDate && p.Date <= endDate)
            .ToListAsync();

        report["TotalPenalties"] = penalties.Count;
        report["TotalAmount"] = penalties.Sum(p => (double)p.Amount);
        report["PaidPenalties"] = penalties.Count(p => p.Status == PenaltyStatus.Paid);
        report["ActivePenalties"] = penalties.Count(p => p.Status == PenaltyStatus.Active);
        report["WaivedPenalties"] = penalties.Count(p => p.Status == PenaltyStatus.Waived);

        // Group by reason
        var penaltiesByReason = penalties
            .GroupBy(p => p.Reason)
            .Select(g => new { Reason = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(5)
            .ToDictionary(x => x.Reason, x => x.Count);

        report["TopReasons"] = penaltiesByReason;

        // Top violators
        var topViolators = await _context.Students
            .Include(s => s.User)
            .Include(s => s.Penalties)
            .Where(s => s.Penalties.Any(p => p.Date >= startDate && p.Date <= endDate))
            .OrderByDescending(s => s.Penalties.Count(p => p.Date >= startDate && p.Date <= endDate))
            .Take(10)
            .Select(s => new
            {
                StudentId = s.StudentId,
                StudentName = s.User.FullName,
                ViolationCount = s.Penalties.Count(p => p.Date >= startDate && p.Date <= endDate),
                TotalAmount = s.Penalties.Where(p => p.Date >= startDate && p.Date <= endDate).Sum(p => (double)p.Amount)
            })
            .ToListAsync();

        report["TopViolators"] = topViolators;

        return report;
    }

    public async Task<byte[]> ExportReservationsToExcelAsync(DateTime startDate, DateTime endDate)
    {
        // Placeholder - in production, use EPPlus or ClosedXML
        var reservations = await _context.Reservations
            .Include(r => r.Student)
                .ThenInclude(s => s.User)
            .Include(r => r.ParkingSlot)
            .Where(r => r.CreatedAt >= startDate && r.CreatedAt <= endDate)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        // This would generate an Excel file in production
        // For now, return empty byte array
        return Array.Empty<byte>();
    }

    public async Task<byte[]> ExportPenaltiesToExcelAsync(DateTime startDate, DateTime endDate)
    {
        // Placeholder - in production, use EPPlus or ClosedXML
        var penalties = await _context.Penalties
            .Include(p => p.Student)
                .ThenInclude(s => s.User)
            .Where(p => p.Date >= startDate && p.Date <= endDate)
            .OrderByDescending(p => p.Date)
            .ToListAsync();

        // This would generate an Excel file in production
        // For now, return empty byte array
        return Array.Empty<byte>();
    }
}

