# 🚗 Smart Parking Management System (SPMS)

A comprehensive web-based parking management solution for Jordan University of Science and Technology (JUST).

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation Guide](#installation-guide)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Default Accounts](#default-accounts)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Team](#team)

---

## 🎯 Overview

SPMS is a full-stack web application that digitizes and automates parking management at JUST. Students can reserve parking slots through an interactive map, attendants verify reservations via QR codes, and administrators manage the entire system through a comprehensive dashboard.

---

## ✨ Features

### For Students
- 🔐 Secure registration and login
- 🗺️ Interactive parking map with real-time availability
- 📅 Time-based parking slot reservation
- 📱 QR code generation for reservations
- 📊 View reservation history
- ⚠️ Penalty tracking and notifications

### For Attendants
- 📷 QR code scanning for verification
- 🔍 Manual verification by Student ID or Reservation ID
- 📋 Daily verification reports
- 📜 Verification history

### For Administrators
- 📈 Comprehensive dashboard with analytics
- 👥 User management (enable/disable accounts)
- 🅿️ Parking lot and slot management
- 💰 Penalty management (issue, waive, mark paid)
- 📊 Usage reports and peak hour analysis
- 📝 Activity logging and audit trails

---

## 🛠️ Technology Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| .NET | 10.0 | Runtime framework |
| ASP.NET Core | 10.0 | Web API framework |
| Entity Framework Core | 10.0 | ORM / Database access |
| SQL Server | 2019+ | Database |
| ASP.NET Identity | 10.0 | Authentication |
| JWT Bearer | 10.0 | Token-based auth |
| AutoMapper | 12.0 | Object mapping |
| FluentValidation | 12.1 | Input validation |
| Swashbuckle | 10.1 | Swagger/OpenAPI |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2 | UI framework |
| TypeScript | 5.9 | Type-safe JavaScript |
| Vite | 5.4 | Build tool |
| Ant Design | 6.1 | UI component library |
| React Query | 5.90 | Server state management |
| Zustand | 5.0 | Client state management |
| React Router | 6.30 | Routing |
| Axios | 1.13 | HTTP client |
| QRCode.react | 4.2 | QR code generation |
| html5-qrcode | 2.3 | QR code scanning |
| Leaflet | 1.9 | Maps |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

1. **Visual Studio 2022** (v17.8 or later)
   - Download: https://visualstudio.microsoft.com/
   - Workloads needed:
     - ASP.NET and web development
     - .NET desktop development

2. **.NET 10.0 SDK**
   - Download: https://dotnet.microsoft.com/download/dotnet/10.0
   - Verify installation: `dotnet --version`

3. **Node.js** (v18.x or later)
   - Download: https://nodejs.org/
   - Verify installation: `node --version` and `npm --version`

4. **SQL Server** (2019 or later)
   - Download: https://www.microsoft.com/sql-server/sql-server-downloads
   - SQL Server Express is sufficient for development
   - Also install **SQL Server Management Studio (SSMS)**

5. **Git**
   - Download: https://git-scm.com/downloads
   - Verify installation: `git --version`

### Optional but Recommended

- **Postman** - For API testing: https://www.postman.com/downloads/
- **VS Code** - For frontend development: https://code.visualstudio.com/

---

## 🚀 Installation Guide

### Step 1: Clone the Repository

```bash
git clone https://github.com/[your-username]/SPMS.git
cd SPMS
```

Or download and extract the ZIP file.

---

### Backend Setup

#### Step 2: Configure Database Connection

1. Open `SPMS.API/appsettings.json`

2. Update the connection string with your SQL Server details:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER_NAME;Database=SPMS;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
  }
}
```

**Examples:**
- Local SQL Server: `Server=localhost;Database=SPMS;...`
- Named Instance: `Server=DESKTOP-ABC\\SQLEXPRESS;Database=SPMS;...`
- With SQL Auth: `Server=localhost;Database=SPMS;User Id=sa;Password=YourPassword;...`

#### Step 3: Configure JWT Settings (Optional)

In `appsettings.json`, you can customize JWT settings:

```json
{
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyForJWTAuthenticationMinimum32Characters!",
    "Issuer": "SPMS",
    "Audience": "SPMS-Users",
    "ExpiryMinutes": 1440
  }
}
```

> ⚠️ **Important:** Change the `SecretKey` in production!

#### Step 4: Restore NuGet Packages

Open **Package Manager Console** in Visual Studio or use terminal:

```bash
cd SPMS.API
dotnet restore
```

Or restore for the entire solution:

```bash
dotnet restore SPMS.sln
```

#### Step 5: Apply Database Migrations

The database will be created automatically when you run the application. However, you can also apply migrations manually:

```bash
cd SPMS.API
dotnet ef database update --project ../SPMS.Infrastructure
```

Or using Package Manager Console in Visual Studio:

```powershell
Update-Database
```

---

### Frontend Setup

#### Step 6: Install Node Dependencies

```bash
cd Frontend
npm install
```

This will install all required packages from `package.json`.

#### Step 7: Configure API URL (if needed)

If your backend runs on a different port, update the API base URL in:
`Frontend/src/api/client.ts`

```typescript
const API_BASE_URL = 'https://localhost:7xxx/api'; // Update port if needed
```

---

## ▶️ Running the Application

### Option 1: Using Visual Studio (Recommended)

1. Open `SPMS.sln` in Visual Studio 2022
2. Set `SPMS.API` as the startup project
3. Press `F5` or click the green "Start" button
4. The API will start and Swagger UI will open automatically

### Option 2: Using Command Line

**Start Backend:**
```bash
cd SPMS.API
dotnet run
```

The API will be available at:
- HTTPS: `https://localhost:7001` (or similar)
- HTTP: `http://localhost:5001`
- Swagger UI: `https://localhost:7001/swagger`

**Start Frontend (in a new terminal):**
```bash
cd Frontend
npm run dev
```

The frontend will be available at:
- `http://localhost:5173`

### Option 3: Running Both Simultaneously

**Terminal 1 - Backend:**
```bash
cd SPMS.API
dotnet watch run
```

**Terminal 2 - Frontend:**
```bash
cd Frontend
npm run dev
```

---

## 👤 Default Accounts

The database is seeded with test accounts on first run:

### Admin Account
| Field | Value |
|-------|-------|
| Email | `admin@spms.edu` |
| Password | `Admin@123` |
| Role | Administrator |

### Attendant Account
| Field | Value |
|-------|-------|
| Email | `attendant@spms.edu` |
| Password | `Attendant@123` |
| Role | Attendant |

### Test Student Accounts
| Email | Password | Student ID |
|-------|----------|------------|
| `student1@just.edu.jo` | `Student@123` | 201901 |
| `student2@just.edu.jo` | `Student@123` | 201902 |
| `student3@just.edu.jo` | `Student@123` | 201903 |

---

## 📚 API Documentation

Once the backend is running, access the interactive API documentation:

- **Swagger UI:** `https://localhost:7001/swagger`

### Main API Endpoints

| Category | Endpoint | Method | Description |
|----------|----------|--------|-------------|
| **Auth** | `/api/auth/register` | POST | Register new student |
| | `/api/auth/login` | POST | User login |
| | `/api/auth/profile` | GET | Get user profile |
| **Reservation** | `/api/reservation/available` | GET | Get available slots |
| | `/api/reservation` | POST | Create reservation |
| | `/api/reservation/my-reservations` | GET | Get user's reservations |
| **Verification** | `/api/verification/scan` | POST | Verify reservation |
| | `/api/verification/history` | GET | Get verification history |
| **Penalty** | `/api/penalty/my-penalties` | GET | Get user's penalties |
| | `/api/penalty` | POST | Create penalty |
| **Admin** | `/api/admin/dashboard-stats` | GET | Get dashboard statistics |
| | `/api/admin/users` | GET | Get all users |
| | `/api/admin/parking-lots` | GET/POST | Manage parking lots |

---

## 📁 Project Structure

```
SPMS/
├── 📂 SPMS.API/                    # ASP.NET Core Web API
│   ├── 📂 Controllers/             # API endpoints
│   │   ├── AuthController.cs       # Authentication
│   │   ├── ReservationController.cs
│   │   ├── VerificationController.cs
│   │   ├── PenaltyController.cs
│   │   ├── NotificationController.cs
│   │   ├── ParkingSlotController.cs
│   │   └── AdminController.cs
│   ├── Program.cs                  # App configuration
│   ├── appsettings.json           # Configuration
│   └── SPMS.API.csproj
│
├── 📂 SPMS.Core/                   # Domain Layer
│   ├── 📂 Entities/               # Domain models
│   │   ├── ApplicationUser.cs
│   │   ├── Student.cs
│   │   ├── Attendant.cs
│   │   ├── Admin.cs
│   │   ├── ParkingLot.cs
│   │   ├── ParkingSlot.cs
│   │   ├── Reservation.cs
│   │   ├── Verification.cs
│   │   ├── Penalty.cs
│   │   ├── Notification.cs
│   │   └── ActivityLog.cs
│   ├── 📂 DTOs/                   # Data Transfer Objects
│   ├── 📂 Enums/                  # Enumerations
│   ├── 📂 Interfaces/             # Service contracts
│   └── SPMS.Core.csproj
│
├── 📂 SPMS.Infrastructure/         # Data Access Layer
│   ├── 📂 Data/
│   │   ├── ApplicationDbContext.cs # EF Core DbContext
│   │   ├── DbInitializer.cs       # Database seeder
│   │   └── 📂 Migrations/         # EF migrations
│   ├── 📂 Repositories/
│   │   └── GenericRepository.cs
│   ├── 📂 Services/
│   │   ├── ReservationService.cs
│   │   ├── NotificationService.cs
│   │   ├── ReportService.cs
│   │   └── ActivityLogService.cs
│   └── SPMS.Infrastructure.csproj
│
├── 📂 Frontend/                    # React Application
│   ├── 📂 src/
│   │   ├── 📂 api/                # API client functions
│   │   ├── 📂 components/         # Reusable components
│   │   │   ├── 📂 Common/         # Shared components
│   │   │   ├── 📂 Layout/         # Layout components
│   │   │   └── 📂 ParkingMap/     # Map component
│   │   ├── 📂 pages/              # Page components
│   │   │   ├── 📂 Admin/          # Admin pages
│   │   │   ├── 📂 Attendant/      # Attendant pages
│   │   │   ├── 📂 Student/        # Student pages
│   │   │   └── 📂 Auth/           # Auth pages
│   │   ├── 📂 hooks/              # Custom React hooks
│   │   ├── 📂 store/              # State management
│   │   ├── 📂 types/              # TypeScript types
│   │   ├── 📂 utils/              # Utility functions
│   │   ├── App.tsx                # Main app component
│   │   └── main.tsx               # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── SPMS.sln                        # Visual Studio solution
├── README.md                       # This file
└── GP_Report.md                    # Graduation project report
```

---

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. Database Connection Failed

**Error:** `Cannot connect to SQL Server`

**Solutions:**
- Verify SQL Server is running (check Services)
- Check connection string in `appsettings.json`
- Ensure SQL Server allows TCP/IP connections
- Try using `localhost` or `127.0.0.1` instead of server name

#### 2. CORS Error in Browser

**Error:** `Access-Control-Allow-Origin` error

**Solution:** The backend is configured to allow all origins. If issues persist, check that both frontend and backend are running.

#### 3. npm install Fails

**Error:** Package installation errors

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules
rm package-lock.json
npm install
```

#### 4. Migration Errors

**Error:** `No migrations found` or migration fails

**Solutions:**
```bash
# Create new migration
cd SPMS.API
dotnet ef migrations add InitialCreate --project ../SPMS.Infrastructure

# Update database
dotnet ef database update --project ../SPMS.Infrastructure
```

#### 5. Port Already in Use

**Error:** `Port 5173 is already in use`

**Solution:** Kill the process or use a different port:
```bash
# Change Vite port in vite.config.ts
export default defineConfig({
  server: {
    port: 3000
  }
})
```

#### 6. JWT Token Invalid

**Error:** `401 Unauthorized` after login

**Solutions:**
- Clear browser localStorage
- Check that JWT SecretKey is at least 32 characters
- Verify token hasn't expired

---

## 🔐 Environment Variables (Production)

For production deployment, use environment variables instead of `appsettings.json`:

```bash
# Windows
set ConnectionStrings__DefaultConnection="your_connection_string"
set JwtSettings__SecretKey="your_secret_key"

# Linux/Mac
export ConnectionStrings__DefaultConnection="your_connection_string"
export JwtSettings__SecretKey="your_secret_key"
```

---

## 📝 Development Commands

### Backend Commands
```bash
# Run with hot reload
dotnet watch run

# Build for production
dotnet build -c Release

# Run tests
dotnet test

# Add new migration
dotnet ef migrations add MigrationName --project ../SPMS.Infrastructure
```

### Frontend Commands
```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

---

## 👥 Team

| Name | Student ID | Role |
|------|------------|------|
| Jana Amrat | 153301 | Team Member |
| Tasneem Alawisi | 153417 | Team Member |
| Hala Jdaya | 149851 | Team Member |
| Furat Subhi | 158279 | Team Member |

**Supervisor:** Dr. Hasan Albzoor

**Committee Members:**
- Dr. Yanal Alahmad
- Dr. Luay Alawneh

---

## 📄 License

This project is developed as part of the graduation project requirements at Jordan University of Science and Technology (JUST).

---

## 🤝 Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review the API documentation in Swagger
3. Contact the development team

---

**Happy Coding! 🎉**
