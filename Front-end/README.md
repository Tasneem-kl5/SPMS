# Smart Parking Management System - Frontend

A modern React + TypeScript + Vite frontend application for the Smart Parking Management System (SPMS).

## 🚀 Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Ant Design (antd)** - UI component library
- **React Router v6** - Client-side routing
- **TanStack Query (React Query)** - Server state management
- **Zustand** - Client state management
- **Axios** - HTTP client
- **Day.js** - Date/time manipulation
- **QRCode.react** - QR code generation

## 📁 Project Structure

```
Frontend/
├── src/
│   ├── api/              # API service modules
│   │   ├── client.ts     # Axios instance with interceptors
│   │   ├── auth.api.ts   # Authentication endpoints
│   │   ├── reservation.api.ts
│   │   ├── penalty.api.ts
│   │   ├── verification.api.ts
│   │   ├── parkingSlot.api.ts
│   │   └── admin.api.ts
│   ├── components/       # Reusable components
│   │   └── Common/
│   │       ├── ErrorBoundary.tsx
│   │       ├── LoadingSpinner.tsx
│   │       ├── PrivateRoute.tsx
│   │       ├── StatusBadge.tsx
│   │       └── EmptyState.tsx
│   ├── hooks/            # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useReservations.ts
│   │   └── useDebounce.ts
│   ├── pages/            # Page components
│   │   ├── Auth/         # Login, Register
│   │   ├── Student/      # Student dashboard, booking, reservations, penalties
│   │   ├── Attendant/    # Attendant dashboard, scanner, history
│   │   ├── Admin/        # Admin dashboard, users, parking lots, reports, penalties
│   │   └── Profile.tsx
│   ├── store/            # Zustand stores
│   │   ├── authStore.ts  # Authentication state
│   │   └── uiStore.ts    # UI state (sidebar, theme, etc.)
│   ├── types/            # TypeScript type definitions
│   │   ├── common.types.ts
│   │   ├── auth.types.ts
│   │   ├── reservation.types.ts
│   │   └── penalty.types.ts
│   ├── utils/            # Utility functions
│   │   ├── constants.ts  # App constants and routes
│   │   ├── formatters.ts # Date, currency, status formatters
│   │   └── validators.ts # Form validation functions
│   ├── App.tsx           # Main app component with routing
│   ├── main.tsx          # App entry point
│   └── index.css         # Global styles
├── .env                  # Environment variables
├── .env.example          # Example environment variables
├── package.json
├── tsconfig.json
├── tsconfig.app.json
└── vite.config.ts
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Backend API running on `http://localhost:5253`

### Installation

1. Navigate to the Frontend directory:
   ```bash
   cd Frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your backend API URL:
   ```
   VITE_API_BASE_URL=http://localhost:5253/api
   ```

### Running the Application

**Development mode:**
```bash
npm run dev
```
The app will be available at `http://localhost:3000`

**Build for production:**
```bash
npm run build
```

**Preview production build:**
```bash
npm run preview
```

## 📱 Features by Role

### Student Features
- **Dashboard**: View statistics, upcoming reservations, and penalties
- **Book Parking**: Search and book available parking slots with date/time filters
- **My Reservations**: View, manage, and cancel reservations with QR codes
- **My Penalties**: View penalty history and outstanding payments

### Attendant Features
- **Dashboard**: Today's verification stats and recent verifications
- **QR Scanner**: Verify student reservations via QR code, reservation ID, or manual entry
- **Verification History**: View complete verification history with filters and export

### Admin Features
- **Dashboard**: Comprehensive system statistics and charts
- **User Management**: Manage users, create attendants, activate/deactivate accounts
- **Parking Lots Management**: CRUD operations for parking lots and slots
- **Reports & Analytics**: Usage reports, peak hours analysis, violation reports
- **Penalty Management**: Create, waive, and manage penalties

## 🔐 Authentication

The app uses JWT-based authentication with the following flow:

1. User logs in via `/login`
2. Backend returns JWT token and user data
3. Token is stored in localStorage and included in all API requests
4. Axios interceptor handles token injection and 401 errors
5. Protected routes check authentication and role-based access

### Role-Based Access Control (RBAC)

Routes are protected using the `PrivateRoute` component:

```typescript
<Route element={<PrivateRoute allowedRoles={[UserRole.Student]} />}>
  <Route path="/student/dashboard" element={<StudentDashboard />} />
</Route>
```

## 🎨 UI Components

### Ant Design Components Used
- Layout (Sider, Header, Content)
- Navigation (Menu, Breadcrumb)
- Data Display (Table, Card, Statistic, Descriptions, Tag)
- Data Entry (Form, Input, Select, DatePicker, InputNumber)
- Feedback (Modal, Message, Alert, Spin, Progress)
- Other (Button, Space, Row, Col, Tabs, Drawer)

### Custom Components
- **LoadingSpinner**: Full-screen loading indicator
- **EmptyState**: Empty state with optional action button
- **StatusBadge**: Colored status badges for reservations, penalties, slots
- **ErrorBoundary**: Catches and displays React errors gracefully
- **PrivateRoute**: Route wrapper for authentication and authorization

## 📊 State Management

### Server State (React Query)
- Caching and automatic refetching
- Query keys for cache invalidation
- Mutations for create/update/delete operations
- Used for all API data

### Client State (Zustand)
- `authStore`: Authentication state (user, token, isAuthenticated)
- `uiStore`: UI state (sidebar collapse, theme preferences)

## 🔗 API Integration

All API calls go through `src/api/client.ts` which:
- Adds JWT token to request headers
- Handles 401 errors (redirects to login)
- Provides consistent error handling
- Sets base URL from environment variables

Example API module structure:
```typescript
export const reservationApi = {
  getAvailableSlots: async (startTime: string, endTime: string) => {
    const response = await client.get('/reservation/available', {
      params: { startTime, endTime },
    });
    return response.data;
  },
  // ... other methods
};
```

## 🧪 Test Accounts

Use these accounts to test different roles:

**Admin:**
- Email: `admin@spms.com`
- Password: `Admin@123`

**Attendant:**
- Email: `attendant@spms.com`
- Password: `Attendant@123`

**Student:**
- Email: `student@spms.com`
- Password: `Student@123`

## 🚨 Error Handling

- **Network Errors**: Displayed via Ant Design `message` component
- **Form Validation**: Real-time validation with Form.Item rules
- **API Errors**: Error messages from backend displayed to user
- **React Errors**: Caught by ErrorBoundary component
- **401 Unauthorized**: Automatic redirect to login page

## 📝 Code Style

- ESLint for code linting
- TypeScript for type safety
- Consistent naming conventions:
  - Components: PascalCase
  - Functions/variables: camelCase
  - Constants: UPPER_SNAKE_CASE
  - Files: kebab-case or PascalCase for components

## 🔄 Development Workflow

1. Create feature branch
2. Implement feature with types
3. Test locally with backend
4. Check for linting errors
5. Build to ensure no TypeScript errors
6. Commit and push

## 📦 Build & Deployment

**Build command:**
```bash
npm run build
```

**Output**: `dist/` directory with optimized static files

**Deployment options:**
- Static hosting (Netlify, Vercel, GitHub Pages)
- Docker container
- Traditional web server (nginx, Apache)

**Environment variables for production:**
- Set `VITE_API_BASE_URL` to production API URL
- Configure CORS on backend to allow frontend domain

## 🐛 Troubleshooting

**Issue**: "Module not found" errors
**Solution**: Run `npm install` and restart dev server

**Issue**: API calls failing
**Solution**: Check backend is running and `.env` has correct API URL

**Issue**: Authentication not working
**Solution**: Clear localStorage and login again

**Issue**: Build errors
**Solution**: Check TypeScript errors with `npm run type-check`

## 📄 License

This project is part of the Smart Parking Management System.

## 👥 Contributors

- Frontend: React + TypeScript + Ant Design
- Backend: ASP.NET Core 8.0/10.0 Web API

## 📞 Support

For issues or questions, please contact the development team.
