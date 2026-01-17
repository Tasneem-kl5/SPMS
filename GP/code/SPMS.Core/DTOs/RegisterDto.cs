namespace SPMS.Core.DTOs;

public class RegisterDto
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string ConfirmPassword { get; set; } = string.Empty;
    public string StudentId { get; set; } = string.Empty;
    public string VehicleNumber { get; set; } = string.Empty;
    public string? VehicleModel { get; set; }
    public string? VehicleColor { get; set; }
}

