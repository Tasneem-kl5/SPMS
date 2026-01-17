using SPMS.Core.Entities;

namespace SPMS.Core.Interfaces;

public interface IActivityLogService
{
    Task LogActivityAsync(string userId, string userName, string action, string entityType, int? entityId = null, string? details = null, string? ipAddress = null);
    Task<(IEnumerable<ActivityLog> Items, int TotalCount)> GetActivityLogsAsync(int page = 1, int pageSize = 50, string? search = null, DateTime? startDate = null, DateTime? endDate = null);
}

