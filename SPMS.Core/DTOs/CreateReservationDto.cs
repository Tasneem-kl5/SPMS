namespace SPMS.Core.DTOs;

public class CreateReservationDto
{
    public int ParkingSlotId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
}

