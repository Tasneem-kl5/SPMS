using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SPMS.Core.DTOs;
using SPMS.Core.Entities;
using SPMS.Core.Enums;
using SPMS.Core.Interfaces;
using SPMS.Infrastructure.Data;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace SPMS.API.Controllers;

/// <summary>
/// Authentication controller for user registration and login
/// </summary>
[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly IConfiguration _configuration;
    private readonly ApplicationDbContext _context;
    private readonly IActivityLogService _activityLogService;

    public AuthController(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        IConfiguration configuration,
        ApplicationDbContext context,
        IActivityLogService activityLogService)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _configuration = configuration;
        _context = context;
        _activityLogService = activityLogService;
    }

    /// <summary>
    /// Register a new student account
    /// </summary>
    [HttpPost("register")]
    [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AuthResponseDto>> Register([FromBody] RegisterDto model)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(new AuthResponseDto
            {
                Success = false,
                Message = "Invalid data provided"
            });
        }

        if (model.Password != model.ConfirmPassword)
        {
            return BadRequest(new AuthResponseDto
            {
                Success = false,
                Message = "Passwords do not match"
            });
        }

        // Check if student ID already exists
        var existingStudent = await _context.Students
            .FirstOrDefaultAsync(s => s.StudentId == model.StudentId);
        
        if (existingStudent != null)
        {
            return BadRequest(new AuthResponseDto
            {
                Success = false,
                Message = "Student ID already registered"
            });
        }

        // Create user
        var user = new ApplicationUser
        {
            UserName = model.Email,
            Email = model.Email,
            FullName = model.FullName,
            Role = UserRole.Student,
            EmailConfirmed = true // Set to false if email confirmation is required
        };

        var result = await _userManager.CreateAsync(user, model.Password);

        if (!result.Succeeded)
        {
            return BadRequest(new AuthResponseDto
            {
                Success = false,
                Message = string.Join(", ", result.Errors.Select(e => e.Description))
            });
        }

        // Add role
        await _userManager.AddToRoleAsync(user, "Student");

        // Create student profile
        var student = new Student
        {
            UserId = user.Id,
            StudentId = model.StudentId,
            VehicleNumber = model.VehicleNumber,
            VehicleModel = model.VehicleModel,
            VehicleColor = model.VehicleColor
        };

        _context.Students.Add(student);
        await _context.SaveChangesAsync();

        // Log activity
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _activityLogService.LogActivityAsync(
            user.Id,
            user.FullName,
            "Register",
            "User",
            null,
            $"New student registered. Student ID: {model.StudentId}",
            ipAddress);

        return Ok(new AuthResponseDto
        {
            Success = true,
            Message = "Registration successful",
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role
        });
    }

    /// <summary>
    /// Login with email and password
    /// </summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthResponseDto>> Login([FromBody] LoginDto model)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(new AuthResponseDto
            {
                Success = false,
                Message = "Invalid data provided"
            });
        }

        var user = await _userManager.FindByEmailAsync(model.Email);

        if (user == null || !user.IsActive)
        {
            return Unauthorized(new AuthResponseDto
            {
                Success = false,
                Message = "Invalid email or password"
            });
        }

        var result = await _signInManager.CheckPasswordSignInAsync(user, model.Password, false);

        if (!result.Succeeded)
        {
            return Unauthorized(new AuthResponseDto
            {
                Success = false,
                Message = "Invalid email or password"
            });
        }

        // Update last login
        user.LastLoginAt = DateTime.UtcNow;
        await _userManager.UpdateAsync(user);

        // Log activity
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        await _activityLogService.LogActivityAsync(
            user.Id,
            user.FullName,
            "Login",
            "User",
            null,
            $"User logged in successfully. Role: {user.Role}",
            ipAddress);

        // Generate JWT token
        var token = await GenerateJwtToken(user);

        return Ok(new AuthResponseDto
        {
            Success = true,
            Message = "Login successful",
            Token = token,
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role,
            ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_configuration["JwtSettings:ExpiryMinutes"] ?? "1440"))
        });
    }

    /// <summary>
    /// Get current user profile
    /// </summary>
    [HttpGet("profile")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult> GetProfile()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var user = await _userManager.FindByIdAsync(userId!);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        object? roleSpecificData = null;

        // Get role-specific data (without navigation properties to avoid circular references)
        if (user.Role == UserRole.Student)
        {
            var student = await _context.Students
                .Where(s => s.UserId == user.Id)
                .Select(s => new
                {
                    s.Id,
                    s.StudentId,
                    s.VehicleNumber,
                    s.VehicleModel,
                    s.VehicleColor,
                    s.TotalReservations,
                    s.NoShowCount
                })
                .FirstOrDefaultAsync();
            roleSpecificData = student;
        }
        else if (user.Role == UserRole.Attendant)
        {
            var attendant = await _context.Attendants
                .Where(a => a.UserId == user.Id)
                .Select(a => new
                {
                    a.Id,
                    a.AttendantId,
                    a.Shift,
                    a.AssignedZone,
                    a.HireDate
                })
                .FirstOrDefaultAsync();
            roleSpecificData = attendant;
        }
        else if (user.Role == UserRole.Admin)
        {
            var admin = await _context.Admins
                .Where(a => a.UserId == user.Id)
                .Select(a => new
                {
                    a.Id,
                    a.AdminId,
                    a.Department,
                    a.AccessLevel
                })
                .FirstOrDefaultAsync();
            roleSpecificData = admin;
        }

        return Ok(new
        {
            user.Id,
            user.FullName,
            user.Email,
            user.Role,
            user.CreatedAt,
            user.LastLoginAt,
            RoleData = roleSpecificData
        });
    }

    /// <summary>
    /// Update user profile
    /// </summary>
    [HttpPut("profile")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult> UpdateProfile([FromBody] UpdateProfileDto model)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var user = await _userManager.FindByIdAsync(userId!);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        if (!string.IsNullOrEmpty(model.FullName))
        {
            user.FullName = model.FullName;
        }

        if (!string.IsNullOrEmpty(model.PhoneNumber))
        {
            user.PhoneNumber = model.PhoneNumber;
        }

        var result = await _userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            return BadRequest(new { message = "Update failed", errors = result.Errors });
        }

        return Ok(new { message = "Profile updated successfully" });
    }

    /// <summary>
    /// Logout (client-side token invalidation)
    /// </summary>
    [HttpPost("logout")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult> Logout()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Unknown";
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();

        await _activityLogService.LogActivityAsync(
            userId!,
            userName,
            "Logout",
            "User",
            null,
            "User logged out",
            ipAddress);

        await _signInManager.SignOutAsync();
        return Ok(new { message = "Logged out successfully" });
    }

    // Helper method to generate JWT token
    private async Task<string> GenerateJwtToken(ApplicationUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Email, user.Email!),
            new Claim("Role", user.Role.ToString())
        };

        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var jwtSettings = _configuration.GetSection("JwtSettings");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expires = DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpiryMinutes"]!));

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: expires,
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

// Additional DTO for profile updates
public class UpdateProfileDto
{
    public string? FullName { get; set; }
    public string? PhoneNumber { get; set; }
}

