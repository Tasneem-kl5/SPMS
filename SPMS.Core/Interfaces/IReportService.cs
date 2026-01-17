namespace SPMS.Core.Interfaces;

/// <summary>
/// Service interface for generating reports and analytics
/// </summary>
public interface IReportService
{
    Task<Dictionary<string, object>> GetDashboardStatsAsync();
    Task<Dictionary<string, int>> GetUsageStatisticsByLotAsync(DateTime startDate, DateTime endDate);
    Task<Dictionary<int, int>> GetPeakHoursAnalysisAsync(DateTime startDate, DateTime endDate);
    Task<Dictionary<string, object>> GetViolationReportAsync(DateTime startDate, DateTime endDate);
    Task<byte[]> ExportReservationsToExcelAsync(DateTime startDate, DateTime endDate);
    Task<byte[]> ExportPenaltiesToExcelAsync(DateTime startDate, DateTime endDate);
}

