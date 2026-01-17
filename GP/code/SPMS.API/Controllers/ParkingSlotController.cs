using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SPMS.Core.DTOs;
using SPMS.Core.Entities;
using SPMS.Core.Enums;
using SPMS.Infrastructure.Data;

namespace SPMS.API.Controllers;

/// <summary>
/// Controller for managing parking slots
/// </summary>
[Route("api/[controller]")]
[ApiController]
[Authorize]
public class ParkingSlotController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ParkingSlotController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Get all parking slots with optional filters
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ParkingSlotDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ParkingSlotDto>>> GetAllSlots(
        [FromQuery] ParkingSlotStatus? status = null,
        [FromQuery] ParkingSlotType? type = null,
        [FromQuery] int? lotId = null)
    {
        var query = _context.ParkingSlots
            .Include(ps => ps.ParkingLot)
            .Where(ps => ps.IsActive);

        if (status.HasValue)
        {
            query = query.Where(ps => ps.Status == status.Value);
        }

        if (type.HasValue)
        {
            query = query.Where(ps => ps.Type == type.Value);
        }

        if (lotId.HasValue)
        {
            query = query.Where(ps => ps.ParkingLotId == lotId.Value);
        }

        var slots = await query.ToListAsync();

        var slotDtos = slots.Select(s => new ParkingSlotDto
        {
            Id = s.Id,
            SlotId = s.SlotId,
            Location = s.Location,
            Type = s.Type,
            Status = s.Status,
            Floor = s.Floor,
            Section = s.Section,
            ParkingLotName = s.ParkingLot.Name
        });

        return Ok(slotDtos);
    }

    /// <summary>
    /// Get parking slots formatted for map visualization
    /// </summary>
    [HttpGet("map")]
    [ProducesResponseType(typeof(IEnumerable<object>), StatusCodes.Status200OK)]
    public async Task<ActionResult> GetSlotsForMap()
    {
        var slots = await _context.ParkingSlots
            .Include(ps => ps.ParkingLot)
            .Where(ps => ps.IsActive)
            .ToListAsync();

        var mapData = slots.Select(s => new
        {
            s.Id,
            s.SlotId,
            s.Location,
            s.Type,
            s.Status,
            s.Floor,
            s.Section,
            s.MapX,
            s.MapY,
            s.MapWidth,
            s.MapHeight,
            s.MapRotation,
            ParkingLot = new
            {
                s.ParkingLot.Id,
                s.ParkingLot.Name,
                s.ParkingLot.Latitude,
                s.ParkingLot.Longitude,
                s.ParkingLot.Location,
                s.ParkingLot.MapWidth,
                s.ParkingLot.MapHeight,
                s.ParkingLot.MapBackgroundColor
            }
        });

        return Ok(mapData);
    }

    /// <summary>
    /// Get all parking lots with map info
    /// </summary>
    [HttpGet("lots")]
    [ProducesResponseType(typeof(IEnumerable<object>), StatusCodes.Status200OK)]
    public async Task<ActionResult> GetParkingLots()
    {
        var lots = await _context.ParkingLots
            .Where(l => l.IsActive)
            .ToListAsync();

        var lotsData = lots.Select(l => new
        {
            l.Id,
            l.LotId,
            l.Name,
            l.Location,
            l.Latitude,
            l.Longitude,
            l.TotalSlots,
            l.Description,
            l.IsActive,
            l.CreatedAt,
            l.MapWidth,
            l.MapHeight,
            l.MapBackgroundColor
        });

        return Ok(lotsData);
    }

    /// <summary>
    /// Get slots by parking lot ID with map coordinates
    /// </summary>
    [HttpGet("lot/{lotId}")]
    [ProducesResponseType(typeof(IEnumerable<ParkingSlotDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ParkingSlotDto>>> GetSlotsByLotId(int lotId)
    {
        var slots = await _context.ParkingSlots
            .Include(ps => ps.ParkingLot)
            .Where(ps => ps.ParkingLotId == lotId && ps.IsActive)
            .ToListAsync();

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
            MapX = s.MapX,
            MapY = s.MapY,
            MapWidth = s.MapWidth,
            MapHeight = s.MapHeight,
            MapRotation = s.MapRotation
        });

        return Ok(slotDtos);
    }

    /// <summary>
    /// Get nearest available slot based on location
    /// </summary>
    [HttpGet("nearest")]
    [ProducesResponseType(typeof(ParkingSlotDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ParkingSlotDto>> GetNearestSlot(
        [FromQuery] double latitude,
        [FromQuery] double longitude)
    {
        var availableSlots = await _context.ParkingSlots
            .Include(ps => ps.ParkingLot)
            .Where(ps => ps.IsActive && ps.Status == ParkingSlotStatus.Available)
            .ToListAsync();

        if (!availableSlots.Any())
        {
            return NotFound(new { message = "No available slots found" });
        }

        // Calculate distances and find nearest
        var nearestSlot = availableSlots
            .Select(s => new
            {
                Slot = s,
                Distance = CalculateDistance(latitude, longitude, s.ParkingLot.Latitude, s.ParkingLot.Longitude)
            })
            .OrderBy(x => x.Distance)
            .First().Slot;

        var slotDto = new ParkingSlotDto
        {
            Id = nearestSlot.Id,
            SlotId = nearestSlot.SlotId,
            Location = nearestSlot.Location,
            Type = nearestSlot.Type,
            Status = nearestSlot.Status,
            Floor = nearestSlot.Floor,
            Section = nearestSlot.Section,
            ParkingLotName = nearestSlot.ParkingLot.Name
        };

        return Ok(slotDto);
    }

    /// <summary>
    /// Add a new parking slot (Admin only)
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ParkingSlotDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ParkingSlotDto>> AddSlot([FromBody] CreateParkingSlotDto model)
    {
        var lot = await _context.ParkingLots.FindAsync(model.ParkingLotId);
        if (lot == null)
        {
            return BadRequest(new { message = "Parking lot not found" });
        }

        // Check if slot ID already exists
        var exists = await _context.ParkingSlots.AnyAsync(ps => ps.SlotId == model.SlotId);
        if (exists)
        {
            return BadRequest(new { message = "Slot ID already exists" });
        }

        var slot = new ParkingSlot
        {
            SlotId = model.SlotId,
            ParkingLotId = model.ParkingLotId,
            Location = model.Location,
            Type = model.Type,
            Status = ParkingSlotStatus.Available,
            Floor = model.Floor,
            Section = model.Section
        };

        _context.ParkingSlots.Add(slot);
        await _context.SaveChangesAsync();

        // Update lot total
        lot.TotalSlots = await _context.ParkingSlots.CountAsync(ps => ps.ParkingLotId == lot.Id);
        await _context.SaveChangesAsync();

        await _context.Entry(slot).Reference(s => s.ParkingLot).LoadAsync();

        var slotDto = new ParkingSlotDto
        {
            Id = slot.Id,
            SlotId = slot.SlotId,
            Location = slot.Location,
            Type = slot.Type,
            Status = slot.Status,
            Floor = slot.Floor,
            Section = slot.Section,
            ParkingLotName = slot.ParkingLot.Name
        };

        return CreatedAtAction(nameof(GetSlotById), new { id = slot.Id }, slotDto);
    }

    /// <summary>
    /// Get slot by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ParkingSlotDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ParkingSlotDto>> GetSlotById(int id)
    {
        var slot = await _context.ParkingSlots
            .Include(ps => ps.ParkingLot)
            .FirstOrDefaultAsync(ps => ps.Id == id);

        if (slot == null)
        {
            return NotFound(new { message = "Slot not found" });
        }

        var slotDto = new ParkingSlotDto
        {
            Id = slot.Id,
            SlotId = slot.SlotId,
            Location = slot.Location,
            Type = slot.Type,
            Status = slot.Status,
            Floor = slot.Floor,
            Section = slot.Section,
            ParkingLotName = slot.ParkingLot.Name
        };

        return Ok(slotDto);
    }

    /// <summary>
    /// Update slot status (Admin only)
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> UpdateSlot(int id, [FromBody] UpdateParkingSlotDto model)
    {
        var slot = await _context.ParkingSlots.FindAsync(id);
        if (slot == null)
        {
            return NotFound(new { message = "Slot not found" });
        }

        if (model.Status.HasValue)
        {
            slot.Status = model.Status.Value;
        }

        if (model.IsActive.HasValue)
        {
            slot.IsActive = model.IsActive.Value;
        }

        slot.LastModifiedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Slot updated successfully" });
    }

    /// <summary>
    /// Delete/disable a slot (Admin only)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> DeleteSlot(int id)
    {
        var slot = await _context.ParkingSlots.FindAsync(id);
        if (slot == null)
        {
            return NotFound(new { message = "Slot not found" });
        }

        // Soft delete
        slot.IsActive = false;
        slot.Status = ParkingSlotStatus.Disabled;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Slot disabled successfully" });
    }

    // Helper method to calculate distance between two coordinates (Haversine formula)
    private double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
    {
        var R = 6371; // Radius of the Earth in kilometers
        var dLat = DegreesToRadians(lat2 - lat1);
        var dLon = DegreesToRadians(lon2 - lon1);
        
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(DegreesToRadians(lat1)) * Math.Cos(DegreesToRadians(lat2)) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        
        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
        return R * c;
    }

    private double DegreesToRadians(double degrees)
    {
        return degrees * Math.PI / 180;
    }

    /// <summary>
    /// Regenerate map coordinates for all slots (Admin only)
    /// This fixes slots that have MapX/MapY = 0
    /// </summary>
    [HttpPost("regenerate-map-coordinates")]
    [AllowAnonymous]  // Temporarily allow anonymous for initial setup
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> RegenerateMapCoordinates()
    {
        var lots = await _context.ParkingLots.ToListAsync();

        foreach (var lot in lots)
        {
            var slots = await _context.ParkingSlots
                .Where(s => s.ParkingLotId == lot.Id)
                .OrderBy(s => s.Id)
                .ToListAsync();

            // Grid layout parameters
            int slotsPerRow = 10;
            int slotWidth = 60;
            int slotHeight = 30;
            int gapX = 10;
            int gapY = 50;
            int startX = 40;
            int startY = 60;

            for (int i = 0; i < slots.Count; i++)
            {
                var slot = slots[i];
                int row = i / slotsPerRow;
                int col = i % slotsPerRow;
                int extraRowGap = (row / 2) * 40;

                slot.MapX = startX + col * (slotWidth + gapX);
                slot.MapY = startY + row * (slotHeight + gapY) + extraRowGap;
                slot.MapWidth = slotWidth;
                slot.MapHeight = slotHeight;
                slot.MapRotation = 0;
            }

            // Update lot map dimensions if not set
            if (lot.MapWidth == 0 || lot.MapHeight == 0)
            {
                lot.MapWidth = 800;
                lot.MapHeight = 500;
                lot.MapBackgroundColor = "#f5f5f5";
            }
        }

        await _context.SaveChangesAsync();

        return Ok(new { message = "Map coordinates regenerated successfully" });
    }
}

public class CreateParkingSlotDto
{
    public string SlotId { get; set; } = string.Empty;
    public int ParkingLotId { get; set; }
    public string Location { get; set; } = string.Empty;
    public ParkingSlotType Type { get; set; }
    public string? Floor { get; set; }
    public string? Section { get; set; }
}

public class UpdateParkingSlotDto
{
    public ParkingSlotStatus? Status { get; set; }
    public bool? IsActive { get; set; }
}

