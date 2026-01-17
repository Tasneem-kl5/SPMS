using Microsoft.EntityFrameworkCore;
using SPMS.Core.Entities;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;

namespace SPMS.Infrastructure.Services;

public class ActivityLogService : IActivityLogService
{
    private readonly ApplicationDbContext _context;

    public ActivityLogService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task LogActivityAsync(string userId, string userName, string action, string entityType, int? entityId = null, string? details = null, string? ipAddress = null)
    {
        var activityLog = new ActivityLog
        {
            UserId = userId,
            UserName = userName,
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            Details = details ?? string.Empty,
            IpAddress = ipAddress,
            Timestamp = DateTime.UtcNow
        };

        _context.ActivityLogs.Add(activityLog);
        await _context.SaveChangesAsync();
    }

    public async Task<(IEnumerable<ActivityLog> Items, int TotalCount)> GetActivityLogsAsync(int page = 1, int pageSize = 50, string? search = null, DateTime? startDate = null, DateTime? endDate = null)
    {
        var query = _context.ActivityLogs.AsQueryable();

        // Apply date filters
        if (startDate.HasValue)
        {
            query = query.Where(a => a.Timestamp >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(a => a.Timestamp <= endDate.Value);
        }

        // Apply search filter
        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(a =>
                a.UserName.ToLower().Contains(searchLower) ||
                a.Action.ToLower().Contains(searchLower) ||
                a.EntityType.ToLower().Contains(searchLower) ||
                a.Details.ToLower().Contains(searchLower));
        }

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(a => a.Timestamp)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }
}

