using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SPMS.Core.Entities;
using SPMS.Core.Enums;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;
using System.Security.Claims;

namespace SPMS.API.Controllers;

/// <summary>
/// Admin controller for system management and analytics
/// </summary>
[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IReportService _reportService;
    private readonly IActivityLogService _activityLogService;

    public AdminController(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        IReportService reportService,
        IActivityLogService activityLogService)
    {
        _context = context;
        _userManager = userManager;
        _reportService = reportService;
        _activityLogService = activityLogService;
    }

    /// <summary>
    /// Get dashboard statistics
    /// </summary>
    [HttpGet("dashboard-stats")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetDashboardStats()
    {
        var stats = await _reportService.GetDashboardStatsAsync();
        return Ok(stats);
    }

    /// <summary>
    /// Get all users with filters
    /// </summary>
    [HttpGet("users")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetAllUsers(
        [FromQuery] UserRole? role = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _context.Users.AsQueryable();

        if (role.HasValue)
        {
            query = query.Where(u => u.Role == role.Value);
        }

        var totalCount = await query.CountAsync();
        var users = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var response = users.Select(u => new
        {
            u.Id,
            u.FullName,
            u.Email,
            u.Role,
            u.IsActive,
            u.CreatedAt,
            u.LastLoginAt
        });

        return Ok(new
        {
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
            Data = response
        });
    }

    /// <summary>
    /// Enable or disable a user account
    /// </summary>
    [HttpPut("users/{id}/status")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> UpdateUserStatus(string id, [FromBody] UpdateUserStatusDto model)
    {
        var user = await _userManager.FindByIdAsync(id);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        user.IsActive = model.IsActive;
        var result = await _userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            return BadRequest(new { message = "Failed to update user status", errors = result.Errors });
        }

        // Log activity
        var adminUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var adminName = User.FindFirstValue(ClaimTypes.Name) ?? "Admin";
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _activityLogService.LogActivityAsync(
            adminUserId!,
            adminName,
            model.IsActive ? "Enable User" : "Disable User",
            "User",
            null,
            $"{(model.IsActive ? "Enabled" : "Disabled")} user account: {user.Email} ({user.FullName})",
            ipAddress);

        return Ok(new { message = $"User {(model.IsActive ? "enabled" : "disabled")} successfully" });
    }

    /// <summary>
    /// Get usage statistics by parking lot
    /// </summary>
    [HttpGet("reports/usage")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetUsageStatistics(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.AddMonths(-1);
        var end = endDate ?? DateTime.UtcNow;

        var stats = await _reportService.GetUsageStatisticsByLotAsync(start, end);
        return Ok(stats);
    }

    /// <summary>
    /// Get peak hours analysis
    /// </summary>
    [HttpGet("reports/peak-hours")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetPeakHours(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.AddMonths(-1);
        var end = endDate ?? DateTime.UtcNow;

        var peakHours = await _reportService.GetPeakHoursAnalysisAsync(start, end);
        return Ok(peakHours);
    }

    /// <summary>
    /// Get violation report
    /// </summary>
    [HttpGet("reports/violations")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetViolationReport(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.AddMonths(-1);
        var end = endDate ?? DateTime.UtcNow;

        var report = await _reportService.GetViolationReportAsync(start, end);
        return Ok(report);
    }

    /// <summary>
    /// Create a new parking lot
    /// </summary>
    [HttpPost("parking-lots")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult> CreateParkingLot([FromBody] CreateParkingLotDto model)
    {
        // Check if lot ID already exists
        var exists = await _context.ParkingLots.AnyAsync(pl => pl.LotId == model.LotId);
        if (exists)
        {
            return BadRequest(new { message = "Parking lot ID already exists" });
        }

        var lot = new ParkingLot
        {
            LotId = model.LotId,
            Name = model.Name,
            Location = model.Location,
            Latitude = model.Latitude,
            Longitude = model.Longitude,
            Description = model.Description,
            TotalSlots = 0 // Will be updated as slots are added
        };

        _context.ParkingLots.Add(lot);
        await _context.SaveChangesAsync();

        // Log activity
        var adminUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var adminName = User.FindFirstValue(ClaimTypes.Name) ?? "Admin";
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _activityLogService.LogActivityAsync(
            adminUserId!,
            adminName,
            "Create Parking Lot",
            "ParkingLot",
            lot.Id,
            $"Created parking lot: {lot.Name} ({lot.LotId}) at {lot.Location}",
            ipAddress);

        return CreatedAtAction(nameof(GetParkingLotById), new { id = lot.Id }, lot);
    }

    /// <summary>
    /// Get parking lot by ID
    /// </summary>
    [HttpGet("parking-lots/{id}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> GetParkingLotById(int id)
    {
        var lot = await _context.ParkingLots
            .Include(pl => pl.ParkingSlots)
            .FirstOrDefaultAsync(pl => pl.Id == id);

        if (lot == null)
        {
            return NotFound(new { message = "Parking lot not found" });
        }

        return Ok(new
        {
            lot.Id,
            lot.LotId,
            lot.Name,
            lot.Location,
            lot.Latitude,
            lot.Longitude,
            lot.TotalSlots,
            lot.Description,
            lot.IsActive,
            lot.CreatedAt,
            AvailableSlots = lot.ParkingSlots.Count(ps => ps.Status == ParkingSlotStatus.Available),
            OccupiedSlots = lot.ParkingSlots.Count(ps => ps.Status == ParkingSlotStatus.Occupied)
        });
    }

    /// <summary>
    /// Get all parking lots
    /// </summary>
    [HttpGet("parking-lots")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetAllParkingLots()
    {
        var lots = await _context.ParkingLots
            .Include(pl => pl.ParkingSlots)
            .Where(pl => pl.IsActive)
            .ToListAsync();

        var response = lots.Select(lot => new
        {
            lot.Id,
            lot.LotId,
            lot.Name,
            lot.Location,
            lot.Latitude,
            lot.Longitude,
            lot.TotalSlots,
            lot.Description,
            lot.IsActive,
            AvailableSlots = lot.ParkingSlots.Count(ps => ps.Status == ParkingSlotStatus.Available),
            OccupiedSlots = lot.ParkingSlots.Count(ps => ps.Status == ParkingSlotStatus.Occupied)
        });

        return Ok(response);
    }

    /// <summary>
    /// Update parking lot
    /// </summary>
    [HttpPut("parking-lots/{id}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> UpdateParkingLot(int id, [FromBody] UpdateParkingLotDto model)
    {
        var lot = await _context.ParkingLots.FindAsync(id);

        if (lot == null)
        {
            return NotFound(new { message = "Parking lot not found" });
        }

        if (!string.IsNullOrEmpty(model.Name))
            lot.Name = model.Name;

        if (!string.IsNullOrEmpty(model.Location))
            lot.Location = model.Location;

        if (model.Latitude.HasValue)
            lot.Latitude = model.Latitude.Value;

        if (model.Longitude.HasValue)
            lot.Longitude = model.Longitude.Value;

        if (model.IsActive.HasValue)
            lot.IsActive = model.IsActive.Value;

        if (!string.IsNullOrEmpty(model.Description))
            lot.Description = model.Description;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Parking lot updated successfully" });
    }

    /// <summary>
    /// Create attendant account
    /// </summary>
    [HttpPost("attendants")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult> CreateAttendant([FromBody] CreateAttendantDto model)
    {
        // Check if attendant ID already exists
        var exists = await _context.Attendants.AnyAsync(a => a.AttendantId == model.AttendantId);
        if (exists)
        {
            return BadRequest(new { message = "Attendant ID already exists" });
        }

        var user = new ApplicationUser
        {
            UserName = model.Email,
            Email = model.Email,
            FullName = model.FullName,
            Role = UserRole.Attendant,
            EmailConfirmed = true
        };

        var result = await _userManager.CreateAsync(user, model.Password);

        if (!result.Succeeded)
        {
            return BadRequest(new { message = "Failed to create user", errors = result.Errors });
        }

        await _userManager.AddToRoleAsync(user, "Attendant");

        var attendant = new Attendant
        {
            UserId = user.Id,
            AttendantId = model.AttendantId,
            Shift = model.Shift,
            AssignedZone = model.AssignedZone
        };

        _context.Attendants.Add(attendant);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAllUsers), new { id = user.Id }, new
        {
            user.Id,
            user.FullName,
            user.Email,
            AttendantId = attendant.AttendantId
        });
    }

    /// <summary>
    /// Get system activity log
    /// </summary>
    [HttpGet("activity-log")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetActivityLog(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? search = null,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var (items, totalCount) = await _activityLogService.GetActivityLogsAsync(page, pageSize, search, startDate, endDate);

        var response = items.Select(a => new
        {
            a.Id,
            a.UserId,
            a.UserName,
            a.Action,
            a.EntityType,
            a.EntityId,
            a.Details,
            a.IpAddress,
            a.Timestamp
        });

        return Ok(new
        {
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
            Items = response
        });
    }
}

public class UpdateUserStatusDto
{
    public bool IsActive { get; set; }
}

public class CreateParkingLotDto
{
    public string LotId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? Description { get; set; }
}

public class UpdateParkingLotDto
{
    public string? Name { get; set; }
    public string? Location { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public bool? IsActive { get; set; }
    public string? Description { get; set; }
}

public class CreateAttendantDto
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string AttendantId { get; set; } = string.Empty;
    public string Shift { get; set; } = string.Empty;
    public string? AssignedZone { get; set; }
}

