using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SPMS.Core.DTOs;
using SPMS.Core.Enums;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;
using System.Security.Claims;

namespace SPMS.API.Controllers;

/// <summary>
/// Controller for managing parking reservations
/// </summary>
[Route("api/[controller]")]
[ApiController]
[Authorize]
public class ReservationController : ControllerBase
{
    private readonly IReservationService _reservationService;
    private readonly ApplicationDbContext _context;
    private readonly IActivityLogService _activityLogService;

    public ReservationController(
        IReservationService reservationService, 
        ApplicationDbContext context,
        IActivityLogService activityLogService)
    {
        _reservationService = reservationService;
        _context = context;
        _activityLogService = activityLogService;
    }

    /// <summary>
    /// Get available parking slots for a time range
    /// </summary>
    [HttpGet("available")]
    [ProducesResponseType(typeof(IEnumerable<ParkingSlotDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ParkingSlotDto>>> GetAvailableSlots(
        [FromQuery] DateTime startTime,
        [FromQuery] DateTime endTime)
    {
        if (startTime >= endTime)
        {
            return BadRequest(new { message = "Start time must be before end time" });
        }

        var slots = await _reservationService.GetAvailableSlotsAsync(startTime, endTime);
        
        var slotDtos = slots.Select(s => new ParkingSlotDto
        {
            Id = s.Id,
            SlotId = s.SlotId,
            Location = s.Location,
            Type = s.Type,
            Status = s.Status,
            Floor = s.Floor,
            Section = s.Section,
            ParkingLotId = s.ParkingLotId,
            ParkingLotName = s.ParkingLot.Name,
            // Map coordinates
            MapX = s.MapX,
            MapY = s.MapY,
            MapWidth = s.MapWidth,
            MapHeight = s.MapHeight,
            MapRotation = s.MapRotation
        });

        return Ok(slotDtos);
    }

    /// <summary>
    /// Create a new reservation (Student only)
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Student")]
    [ProducesResponseType(typeof(ReservationResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ReservationResponseDto>> CreateReservation([FromBody] CreateReservationDto model)
    {
        try
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
            {
                return BadRequest(new { message = "Student profile not found" });
            }

            var reservation = await _reservationService.CreateReservationAsync(
                student.Id,
                model.ParkingSlotId,
                model.StartTime,
                model.EndTime);

            var response = new ReservationResponseDto
            {
                Id = reservation.Id,
                ReservationId = reservation.ReservationId,
                ParkingSlotId = reservation.ParkingSlotId,
                SlotLocation = reservation.ParkingSlot.Location,
                StartTime = reservation.StartTime,
                EndTime = reservation.EndTime,
                Status = reservation.Status,
                QRCode = reservation.QRCode,
                IsVerified = reservation.IsVerified,
                CreatedAt = reservation.CreatedAt
            };

            // Log activity
            var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Unknown";
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            await _activityLogService.LogActivityAsync(
                userId!,
                userName,
                "Create Reservation",
                "Reservation",
                reservation.Id,
                $"Created reservation {reservation.ReservationId} for slot {reservation.ParkingSlot.Location} from {model.StartTime:g} to {model.EndTime:g}",
                ipAddress);

            return CreatedAtAction(nameof(GetReservationById), new { id = reservation.Id }, response);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Get current user's reservations
    /// </summary>
    [HttpGet("my-reservations")]
    [Authorize(Roles = "Student")]
    [ProducesResponseType(typeof(IEnumerable<ReservationResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ReservationResponseDto>>> GetMyReservations()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

        if (student == null)
        {
            return BadRequest(new { message = "Student profile not found" });
        }

        var reservations = await _reservationService.GetStudentReservationsAsync(student.Id);
        
        var responseDtos = reservations.Select(r => new ReservationResponseDto
        {
            Id = r.Id,
            ReservationId = r.ReservationId,
            ParkingSlotId = r.ParkingSlotId,
            SlotLocation = r.ParkingSlot.Location,
            StartTime = r.StartTime,
            EndTime = r.EndTime,
            Status = r.Status,
            QRCode = r.QRCode,
            IsVerified = r.IsVerified,
            CreatedAt = r.CreatedAt
        });

        return Ok(responseDtos);
    }

    /// <summary>
    /// Get reservation by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ReservationResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ReservationResponseDto>> GetReservationById(int id)
    {
        var reservation = await _reservationService.GetReservationByIdAsync(id);

        if (reservation == null)
        {
            return NotFound(new { message = "Reservation not found" });
        }

        // Check if user has permission to view this reservation
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userRole = User.FindFirstValue("Role");
        
        if (userRole == "Student")
        {
            var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
            if (student == null || reservation.StudentId != student.Id)
            {
                return Forbid();
            }
        }

        var response = new ReservationResponseDto
        {
            Id = reservation.Id,
            ReservationId = reservation.ReservationId,
            ParkingSlotId = reservation.ParkingSlotId,
            SlotLocation = reservation.ParkingSlot.Location,
            StartTime = reservation.StartTime,
            EndTime = reservation.EndTime,
            Status = reservation.Status,
            QRCode = reservation.QRCode,
            IsVerified = reservation.IsVerified,
            CreatedAt = reservation.CreatedAt
        };

        return Ok(response);
    }

    /// <summary>
    /// Cancel a reservation
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Student")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> CancelReservation(int id, [FromBody] CancelReservationDto model)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);

        if (student == null)
        {
            return BadRequest(new { message = "Student profile not found" });
        }

        // Verify ownership
        var reservation = await _context.Reservations.FindAsync(id);
        if (reservation == null)
        {
            return NotFound(new { message = "Reservation not found" });
        }

        if (reservation.StudentId != student.Id)
        {
            return Forbid();
        }

        try
        {
            var result = await _reservationService.CancelReservationAsync(id, model.Reason ?? "Student request");

            if (!result)
            {
                return BadRequest(new { message = "Unable to cancel reservation" });
            }

            // Log activity
            var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Unknown";
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            await _activityLogService.LogActivityAsync(
                userId!,
                userName,
                "Cancel Reservation",
                "Reservation",
                id,
                $"Cancelled reservation {reservation.ReservationId}. Reason: {model.Reason ?? "Student request"}",
                ipAddress);

            return Ok(new { message = "Reservation cancelled successfully" });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Get all active reservations (Admin/Attendant only)
    /// </summary>
    [HttpGet("active")]
    [Authorize(Roles = "Admin,Attendant")]
    [ProducesResponseType(typeof(IEnumerable<object>), StatusCodes.Status200OK)]
    public async Task<ActionResult> GetActiveReservations()
    {
        var reservations = await _reservationService.GetActiveReservationsAsync();
        
        var response = reservations.Select(r => new
        {
            r.Id,
            r.ReservationId,
            r.ParkingSlotId,
            SlotLocation = r.ParkingSlot.Location,
            StudentName = r.Student.User.FullName,
            StudentId = r.Student.StudentId,
            VehicleNumber = r.Student.VehicleNumber,
            r.StartTime,
            r.EndTime,
            r.Status,
            r.QRCode,
            r.IsVerified
        });

        return Ok(response);
    }
}

public class CancelReservationDto
{
    public string? Reason { get; set; }
}

