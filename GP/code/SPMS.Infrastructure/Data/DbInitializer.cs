using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SPMS.Core.Entities;
using SPMS.Core.Enums;

namespace SPMS.Infrastructure.Data;

/// <summary>
/// Database seeder for initial data
/// </summary>
public static class DbInitializer
{
    public static async Task SeedAsync(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        // Ensure database is created
        await context.Database.MigrateAsync();

        // Seed roles
        await SeedRolesAsync(roleManager);

        // Seed admin user
        await SeedAdminAsync(context, userManager);

        // Seed parking lots
        await SeedParkingLotsAsync(context);

        // Seed parking slots
        await SeedParkingSlotsAsync(context);

        // Seed test students
        await SeedTestStudentsAsync(context, userManager);

        // Seed test attendant
        await SeedTestAttendantAsync(context, userManager);

        await context.SaveChangesAsync();
    }

    private static async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
    {
        string[] roles = { "Student", "Attendant", "Admin" };

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }
    }

    private static async Task SeedAdminAsync(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager)
    {
        var adminEmail = "admin@spms.edu";

        if (await userManager.FindByEmailAsync(adminEmail) == null)
        {
            var adminUser = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                FullName = "System Administrator",
                Role = UserRole.Admin,
                EmailConfirmed = true,
                IsActive = true
            };

            var result = await userManager.CreateAsync(adminUser, "Admin@123");

            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "Admin");

                var admin = new Admin
                {
                    UserId = adminUser.Id,
                    AdminId = "ADM001",
                    AccessLevel = 3,
                    Department = "IT",
                    CanManageUsers = true,
                    CanManageSlots = true,
                    CanViewReports = true,
                    CanWaivePenalties = true
                };

                context.Admins.Add(admin);
            }
        }
    }

    private static async Task SeedParkingLotsAsync(ApplicationDbContext context)
    {
        if (!await context.ParkingLots.AnyAsync())
        {
            var lots = new[]
            {
                new ParkingLot
                {
                    LotId = "LOT-A",
                    Name = "Engineering Building Lot",
                    Location = "Near Engineering Building, Main Campus",
                    Latitude = 32.4839,
                    Longitude = 35.9868,
                    Description = "Main parking lot for engineering students",
                    IsActive = true,
                    MapWidth = 800,
                    MapHeight = 500,
                    MapBackgroundColor = "#f5f5f5"
                },
                new ParkingLot
                {
                    LotId = "LOT-B",
                    Name = "Science Complex Lot",
                    Location = "Behind Science Labs, Main Campus",
                    Latitude = 32.4845,
                    Longitude = 35.9875,
                    Description = "Parking area for science and lab students",
                    IsActive = true,
                    MapWidth = 700,
                    MapHeight = 450,
                    MapBackgroundColor = "#f0f0f0"
                },
                new ParkingLot
                {
                    LotId = "LOT-C",
                    Name = "Library Lot",
                    Location = "Adjacent to Central Library",
                    Latitude = 32.4835,
                    Longitude = 35.9862,
                    Description = "Convenient parking for library visitors",
                    IsActive = true,
                    MapWidth = 600,
                    MapHeight = 400,
                    MapBackgroundColor = "#f8f8f8"
                },
                new ParkingLot
                {
                    LotId = "LOT-D",
                    Name = "Sports Complex Lot",
                    Location = "Near Stadium and Gym",
                    Latitude = 32.4850,
                    Longitude = 35.9880,
                    Description = "Parking for sports facilities users",
                    IsActive = true,
                    MapWidth = 750,
                    MapHeight = 480,
                    MapBackgroundColor = "#fafafa"
                }
            };

            context.ParkingLots.AddRange(lots);
            await context.SaveChangesAsync();
        }
    }

    private static async Task SeedParkingSlotsAsync(ApplicationDbContext context)
    {
        if (!await context.ParkingSlots.AnyAsync())
        {
            var lots = await context.ParkingLots.ToListAsync();
            var slots = new List<ParkingSlot>();

            foreach (var lot in lots)
            {
                // Create slots for each lot
                int slotCount = lot.LotId == "LOT-A" ? 50 : 40;

                // Calculate grid layout for slots
                int slotsPerRow = 10;
                int slotWidth = 60;
                int slotHeight = 30;
                int gapX = 10;
                int gapY = 50; // Space for driving lane
                int startX = 40;
                int startY = 60;

                for (int i = 1; i <= slotCount; i++)
                {
                    var slotType = i <= slotCount * 0.8 ? ParkingSlotType.Standard :
                                   i <= slotCount * 0.9 ? ParkingSlotType.Compact :
                                   i <= slotCount * 0.95 ? ParkingSlotType.Handicapped :
                                   ParkingSlotType.Electric;

                    var section = i <= slotCount / 2 ? "A" : "B";
                    var floor = "Ground";

                    // Calculate position in grid
                    int slotIndex = i - 1;
                    int row = slotIndex / slotsPerRow;
                    int col = slotIndex % slotsPerRow;
                    
                    // Add extra gap every 2 rows for driving lanes
                    int extraRowGap = (row / 2) * 40;
                    
                    int mapX = startX + col * (slotWidth + gapX);
                    int mapY = startY + row * (slotHeight + gapY) + extraRowGap;

                    slots.Add(new ParkingSlot
                    {
                        SlotId = $"{lot.LotId}-{i:D3}",
                        ParkingLotId = lot.Id,
                        Location = $"{section}{i:D2}",
                        Type = slotType,
                        Status = ParkingSlotStatus.Available,
                        Floor = floor,
                        Section = section,
                        IsActive = true,
                        MapX = mapX,
                        MapY = mapY,
                        MapWidth = slotWidth,
                        MapHeight = slotHeight,
                        MapRotation = 0
                    });
                }

                // Update lot total
                lot.TotalSlots = slotCount;
            }

            context.ParkingSlots.AddRange(slots);
            await context.SaveChangesAsync();
        }
    }

    private static async Task SeedTestStudentsAsync(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager)
    {
        var testStudents = new[]
        {
            new { Email = "student1@just.edu.jo", FullName = "Ahmad Hassan", StudentId = "201901", Vehicle = "ABC123" },
            new { Email = "student2@just.edu.jo", FullName = "Sara Mohammed", StudentId = "201902", Vehicle = "XYZ456" },
            new { Email = "student3@just.edu.jo", FullName = "Omar Ali", StudentId = "201903", Vehicle = "DEF789" }
        };

        foreach (var testStudent in testStudents)
        {
            if (await userManager.FindByEmailAsync(testStudent.Email) == null)
            {
                var user = new ApplicationUser
                {
                    UserName = testStudent.Email,
                    Email = testStudent.Email,
                    FullName = testStudent.FullName,
                    Role = UserRole.Student,
                    EmailConfirmed = true,
                    IsActive = true
                };

                var result = await userManager.CreateAsync(user, "Student@123");

                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(user, "Student");

                    var student = new Student
                    {
                        UserId = user.Id,
                        StudentId = testStudent.StudentId,
                        VehicleNumber = testStudent.Vehicle,
                        VehicleModel = "Toyota Corolla",
                        VehicleColor = "White"
                    };

                    context.Students.Add(student);
                }
            }
        }
    }

    private static async Task SeedTestAttendantAsync(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager)
    {
        var attendantEmail = "attendant@spms.edu";

        if (await userManager.FindByEmailAsync(attendantEmail) == null)
        {
            var user = new ApplicationUser
            {
                UserName = attendantEmail,
                Email = attendantEmail,
                FullName = "Khaled Ibrahim",
                Role = UserRole.Attendant,
                EmailConfirmed = true,
                IsActive = true
            };

            var result = await userManager.CreateAsync(user, "Attendant@123");

            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(user, "Attendant");

                var attendant = new Attendant
                {
                    UserId = user.Id,
                    AttendantId = "ATT001",
                    Shift = "Morning (8AM-4PM)",
                    AssignedZone = "LOT-A, LOT-B"
                };

                context.Attendants.Add(attendant);
            }
        }
    }
}

