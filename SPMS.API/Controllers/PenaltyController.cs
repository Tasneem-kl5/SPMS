using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SPMS.Core.Entities;
using SPMS.Core.Enums;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;
using System.Security.Claims;

namespace SPMS.API.Controllers;

/// <summary>
/// Controller for managing penalties
/// </summary>
[Route("api/[controller]")]
[ApiController]
[Authorize]
public class PenaltyController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;
    private readonly IActivityLogService _activityLogService;

    public PenaltyController(
        ApplicationDbContext context, 
        INotificationService notificationService,
        IActivityLogService activityLogService)
    {
        _context = context;
        _notificationService = notificationService;
        _activityLogService = activityLogService;
    }

    /// <summary>
    /// Get current user's penalties (Student only)
    /// </summary>
    [HttpGet("my-penalties")]
    [Authorize(Roles = "Student")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetMyPenalties()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

        if (student == null)
        {
            return BadRequest(new { message = "Student profile not found" });
        }

        var penalties = await _context.Penalties
            .Include(p => p.Reservation)
            .Where(p => p.StudentId == student.Id)
            .OrderByDescending(p => p.Date)
            .ToListAsync();

        var response = penalties.Select(p => new
        {
            p.Id,
            p.PenaltyId,
            p.Reason,
            p.Amount,
            p.Date,
            p.Status,
            p.PaidAt,
            p.WaivedAt,
            p.WaivedReason,
            ReservationId = p.Reservation?.ReservationId
        });

        return Ok(response);
    }

    /// <summary>
    /// Get all penalties with filters (Admin only)
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetAllPenalties(
        [FromQuery] PenaltyStatus? status = null,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _context.Penalties
            .Include(p => p.Student)
                .ThenInclude(s => s.User)
            .Include(p => p.Reservation)
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(p => p.Status == status.Value);
        }

        if (startDate.HasValue)
        {
            query = query.Where(p => p.Date >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(p => p.Date <= endDate.Value);
        }

        var totalCount = await query.CountAsync();
        var penalties = await query
            .OrderByDescending(p => p.Date)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var response = penalties.Select(p => new
        {
            p.Id,
            p.PenaltyId,
            p.Reason,
            p.Amount,
            p.Date,
            p.Status,
            p.PaidAt,
            p.WaivedAt,
            p.WaivedReason,
            Student = new
            {
                p.Student.StudentId,
                Name = p.Student.User.FullName,
                Email = p.Student.User.Email
            },
            ReservationId = p.Reservation?.ReservationId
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
    /// Create a new penalty (Attendant/Admin only)
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Attendant,Admin")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult> CreatePenalty([FromBody] CreatePenaltyDto model)
    {
        var student = await _context.Students
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.StudentId == model.StudentId);

        if (student == null)
        {
            return BadRequest(new { message = "Student not found" });
        }

        var penalty = new Penalty
        {
            PenaltyId = GeneratePenaltyId(),
            StudentId = student.Id,
            ReservationId = model.ReservationId,
            Reason = model.Reason,
            Amount = model.Amount,
            Status = PenaltyStatus.Active,
            Notes = model.Notes
        };

        _context.Penalties.Add(penalty);
        await _context.SaveChangesAsync();

        // Load student user for notification
        await _context.Entry(penalty).Reference(p => p.Student).LoadAsync();
        await _context.Entry(penalty.Student).Reference(s => s.User).LoadAsync();

        // Send notification
        await _notificationService.NotifyPenaltyIssuedAsync(penalty);

        // Log activity
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Unknown";
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _activityLogService.LogActivityAsync(
            userId!,
            userName,
            "Create Penalty",
            "Penalty",
            penalty.Id,
            $"Created penalty {penalty.PenaltyId} for student {model.StudentId}. Amount: ${model.Amount}. Reason: {model.Reason}",
            ipAddress);

        return CreatedAtAction(nameof(GetPenaltyById), new { id = penalty.Id }, new
        {
            penalty.Id,
            penalty.PenaltyId,
            penalty.Reason,
            penalty.Amount,
            penalty.Date,
            penalty.Status
        });
    }

    /// <summary>
    /// Get penalty by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> GetPenaltyById(int id)
    {
        var penalty = await _context.Penalties
            .Include(p => p.Student)
                .ThenInclude(s => s.User)
            .Include(p => p.Reservation)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (penalty == null)
        {
            return NotFound(new { message = "Penalty not found" });
        }

        // Check authorization
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userRole = User.FindFirstValue("Role");

        if (userRole == "Student")
        {
            if (penalty.Student.UserId != userId)
            {
                return Forbid();
            }
        }

        return Ok(new
        {
            penalty.Id,
            penalty.PenaltyId,
            penalty.Reason,
            penalty.Amount,
            penalty.Date,
            penalty.Status,
            penalty.PaidAt,
            penalty.WaivedAt,
            penalty.WaivedReason,
            penalty.Notes,
            Student = new
            {
                penalty.Student.StudentId,
                Name = penalty.Student.User.FullName,
                Email = penalty.Student.User.Email
            },
            ReservationId = penalty.Reservation?.ReservationId
        });
    }

    /// <summary>
    /// Waive a penalty (Admin only)
    /// </summary>
    [HttpPut("{id}/waive")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> WaivePenalty(int id, [FromBody] WaivePenaltyDto model)
    {
        var penalty = await _context.Penalties
            .Include(p => p.Student)
                .ThenInclude(s => s.User)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (penalty == null)
        {
            return NotFound(new { message = "Penalty not found" });
        }

        if (penalty.Status == PenaltyStatus.Waived)
        {
            return BadRequest(new { message = "Penalty already waived" });
        }

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var admin = await _context.Admins
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.UserId == userId);

        penalty.Status = PenaltyStatus.Waived;
        penalty.WaivedAt = DateTime.UtcNow;
        penalty.WaivedBy = admin?.User.FullName ?? "Admin";
        penalty.WaivedReason = model.Reason;

        await _context.SaveChangesAsync();

        // Send notification
        await _notificationService.NotifyPenaltyWaivedAsync(penalty);

        // Log activity
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _activityLogService.LogActivityAsync(
            userId!,
            admin?.User.FullName ?? "Admin",
            "Waive Penalty",
            "Penalty",
            penalty.Id,
            $"Waived penalty {penalty.PenaltyId} for student {penalty.Student.StudentId}. Reason: {model.Reason}",
            ipAddress);

        return Ok(new { message = "Penalty waived successfully" });
    }

    /// <summary>
    /// Mark penalty as paid (Admin only)
    /// </summary>
    [HttpPut("{id}/mark-paid")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> MarkAsPaid(int id)
    {
        var penalty = await _context.Penalties.FindAsync(id);

        if (penalty == null)
        {
            return NotFound(new { message = "Penalty not found" });
        }

        if (penalty.Status == PenaltyStatus.Paid)
        {
            return BadRequest(new { message = "Penalty already marked as paid" });
        }

        penalty.Status = PenaltyStatus.Paid;
        penalty.PaidAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        // Log activity
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Unknown";
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _activityLogService.LogActivityAsync(
            userId!,
            userName,
            "Mark Penalty Paid",
            "Penalty",
            penalty.Id,
            $"Marked penalty {penalty.PenaltyId} as paid",
            ipAddress);

        return Ok(new { message = "Penalty marked as paid" });
    }

    /// <summary>
    /// Get penalty statistics (Admin only)
    /// </summary>
    [HttpGet("statistics")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetPenaltyStatistics()
    {
        var totalPenalties = await _context.Penalties.CountAsync();
        var activePenalties = await _context.Penalties.CountAsync(p => p.Status == PenaltyStatus.Active);
        var paidPenalties = await _context.Penalties.CountAsync(p => p.Status == PenaltyStatus.Paid);
        var waivedPenalties = await _context.Penalties.CountAsync(p => p.Status == PenaltyStatus.Waived);
        var totalAmount = await _context.Penalties.SumAsync(p => (double)p.Amount);
        var totalPaid = await _context.Penalties
            .Where(p => p.Status == PenaltyStatus.Paid)
            .SumAsync(p => (double)p.Amount);

        var topOffenders = await _context.Students
            .Include(s => s.User)
            .Include(s => s.Penalties)
            .Where(s => s.Penalties.Any())
            .OrderByDescending(s => s.Penalties.Count)
            .Take(10)
            .Select(s => new
            {
                s.StudentId,
                Name = s.User.FullName,
                PenaltyCount = s.Penalties.Count,
                TotalAmount = s.Penalties.Sum(p => (double)p.Amount)
            })
            .ToListAsync();

        return Ok(new
        {
            TotalPenalties = totalPenalties,
            ActivePenalties = activePenalties,
            PaidPenalties = paidPenalties,
            WaivedPenalties = waivedPenalties,
            TotalAmount = totalAmount,
            TotalPaid = totalPaid,
            TopOffenders = topOffenders
        });
    }

    private string GeneratePenaltyId()
    {
        return $"PEN{DateTime.UtcNow:yyyyMMddHHmmss}{new Random().Next(1000, 9999)}";
    }
}

public class CreatePenaltyDto
{
    public string StudentId { get; set; } = string.Empty;
    public int? ReservationId { get; set; }
    public string Reason { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string? Notes { get; set; }
}

public class WaivePenaltyDto
{
    public string Reason { get; set; } = string.Empty;
}

