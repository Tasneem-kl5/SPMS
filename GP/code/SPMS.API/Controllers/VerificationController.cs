using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;
using System.Security.Claims;

namespace SPMS.API.Controllers;

/// <summary>
/// Controller for attendant verification operations
/// </summary>
[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Attendant,Admin")]
public class VerificationController : ControllerBase
{
    private readonly IReservationService _reservationService;
    private readonly ApplicationDbContext _context;

    public VerificationController(IReservationService reservationService, ApplicationDbContext context)
    {
        _reservationService = reservationService;
        _context = context;
    }

    /// <summary>
    /// Scan and verify a reservation (QR code or Student ID)
    /// </summary>
    [HttpPost("scan")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> ScanReservation([FromBody] ScanDto model)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var attendant = await _context.Attendants.FirstOrDefaultAsync(a => a.UserId == userId);

        if (attendant == null)
        {
            return BadRequest(new { message = "Attendant profile not found" });
        }

        // Find reservation by QR code or reservation ID
        var reservation = await _context.Reservations
            .Include(r => r.Student)
                .ThenInclude(s => s.User)
            .Include(r => r.ParkingSlot)
            .FirstOrDefaultAsync(r => 
                r.QRCode == model.Code || 
                r.ReservationId == model.Code ||
                r.Student.StudentId == model.Code);

        if (reservation == null)
        {
            return NotFound(new { 
                success = false,
                message = "Reservation not found",
                code = model.Code
            });
        }

        // Check if reservation is valid for verification
        var now = DateTime.UtcNow;
        if (reservation.Status == Core.Enums.ReservationStatus.Cancelled)
        {
            return BadRequest(new { 
                success = false,
                message = "Reservation has been cancelled"
            });
        }

        if (reservation.Status == Core.Enums.ReservationStatus.Completed)
        {
            return BadRequest(new { 
                success = false,
                message = "Reservation already completed"
            });
        }

        if (reservation.IsVerified)
        {
            return Ok(new { 
                success = true,
                message = "Reservation already verified",
                alreadyVerified = true,
                verifiedAt = reservation.VerifiedAt,
                reservation = new
                {
                    reservation.ReservationId,
                    StudentName = reservation.Student.User.FullName,
                    StudentId = reservation.Student.StudentId,
                    VehicleNumber = reservation.Student.VehicleNumber,
                    SlotLocation = reservation.ParkingSlot.Location,
                    reservation.StartTime,
                    reservation.EndTime
                }
            });
        }

        // Check time window
        // var gracePeriodMinutes = 15;
        // if (now < reservation.StartTime.AddMinutes(-gracePeriodMinutes))
        // {
        //     return BadRequest(new { 
        //         success = false,
        //         message = $"Too early to verify. Reservation starts at {reservation.StartTime:yyyy-MM-dd HH:mm}"
        //     });
        // }

        // if (now > reservation.EndTime)
        // {
        //     return BadRequest(new { 
        //         success = false,
        //         message = "Reservation has expired"
        //     });
        // }

        // Verify reservation
        var result = await _reservationService.VerifyReservationAsync(
            reservation.Id, 
            attendant.Id, 
            model.Method);

        if (!result)
        {
            return BadRequest(new { 
                success = false,
                message = "Verification failed"
            });
        }

        return Ok(new { 
            success = true,
            message = "Verification successful",
            reservation = new
            {
                reservation.ReservationId,
                StudentName = reservation.Student.User.FullName,
                StudentId = reservation.Student.StudentId,
                VehicleNumber = reservation.Student.VehicleNumber,
                VehicleModel = reservation.Student.VehicleModel,
                VehicleColor = reservation.Student.VehicleColor,
                SlotLocation = reservation.ParkingSlot.Location,
                reservation.StartTime,
                reservation.EndTime,
                VerifiedAt = DateTime.UtcNow
            }
        });
    }

    /// <summary>
    /// Get today's verification report
    /// </summary>
    [HttpGet("today")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetTodayReport()
    {
        var today = DateTime.UtcNow.Date;
        var tomorrow = today.AddDays(1);

        var verifications = await _context.Verifications
            .Include(v => v.Reservation)
                .ThenInclude(r => r.Student)
                    .ThenInclude(s => s.User)
            .Include(v => v.Reservation)
                .ThenInclude(r => r.ParkingSlot)
            .Include(v => v.Attendant)
                .ThenInclude(a => a.User)
            .Where(v => v.Timestamp >= today && v.Timestamp < tomorrow)
            .OrderByDescending(v => v.Timestamp)
            .ToListAsync();

        var report = verifications.Select(v => new
        {
            v.VerificationId,
            v.Timestamp,
            v.Method,
            v.IsSuccessful,
            Attendant = new
            {
                v.Attendant.AttendantId,
                Name = v.Attendant.User.FullName
            },
            Reservation = new
            {
                v.Reservation.ReservationId,
                StudentName = v.Reservation.Student.User.FullName,
                StudentId = v.Reservation.Student.StudentId,
                VehicleNumber = v.Reservation.Student.VehicleNumber,
                SlotLocation = v.Reservation.ParkingSlot.Location
            }
        });

        var stats = new
        {
            TotalVerifications = verifications.Count,
            SuccessfulVerifications = verifications.Count(v => v.IsSuccessful),
            VerificationMethods = verifications.GroupBy(v => v.Method)
                .Select(g => new { Method = g.Key, Count = g.Count() })
                .ToList()
        };

        return Ok(new { stats, verifications = report });
    }

    /// <summary>
    /// Get attendant's checkpoint schedule
    /// </summary>
    [HttpGet("schedule")]
    [Authorize(Roles = "Attendant")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetSchedule()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var attendant = await _context.Attendants
            .Include(a => a.User)
            .FirstOrDefaultAsync(a => a.UserId == userId);

        if (attendant == null)
        {
            return BadRequest(new { message = "Attendant profile not found" });
        }

        return Ok(new
        {
            attendant.AttendantId,
            Name = attendant.User.FullName,
            attendant.Shift,
            attendant.AssignedZone,
            attendant.HireDate
        });
    }

    /// <summary>
    /// Get verification history for an attendant
    /// </summary>
    [HttpGet("history")]
    [Authorize(Roles = "Attendant")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> GetVerificationHistory(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var attendant = await _context.Attendants.FirstOrDefaultAsync(a => a.UserId == userId);

        if (attendant == null)
        {
            return BadRequest(new { message = "Attendant profile not found" });
        }

        var query = _context.Verifications
            .Include(v => v.Reservation)
                .ThenInclude(r => r.Student)
                    .ThenInclude(s => s.User)
            .Include(v => v.Reservation)
                .ThenInclude(r => r.ParkingSlot)
            .Where(v => v.AttendantId == attendant.Id)
            .OrderByDescending(v => v.Timestamp);

        var totalCount = await query.CountAsync();
        var verifications = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var history = verifications.Select(v => new
        {
            v.VerificationId,
            v.Timestamp,
            v.Method,
            v.IsSuccessful,
            v.Notes,
            Reservation = new
            {
                v.Reservation.ReservationId,
                StudentName = v.Reservation.Student.User.FullName,
                StudentId = v.Reservation.Student.StudentId,
                VehicleNumber = v.Reservation.Student.VehicleNumber,
                SlotLocation = v.Reservation.ParkingSlot.Location
            }
        });

        return Ok(new
        {
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize),
            Data = history
        });
    }
}

public class ScanDto
{
    public string Code { get; set; } = string.Empty; // QR code, Reservation ID, or Student ID
    public string Method { get; set; } = "QR"; // "QR", "ID", or "Manual"
}

