import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import ErrorBoundary from "@/components/Common/ErrorBoundary";
import PrivateRoute from "@/components/Common/PrivateRoute";
import AppLayout from "@/components/Layout/AppLayout";
import { UserRole } from "@/types/common.types";

// Auth Pages
import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";

// Student Pages
import StudentDashboard from "@/pages/Student/Dashboard";
import BookParking from "@/pages/Student/BookParking";
import MyReservations from "@/pages/Student/MyReservations";
import MyPenalties from "@/pages/Student/MyPenalties";

// Attendant Pages
import AttendantDashboard from "@/pages/Attendant/Dashboard";
import Scanner from "@/pages/Attendant/Scanner";
import VerificationHistory from "@/pages/Attendant/VerificationHistory";

// Admin Pages
import AdminDashboard from "@/pages/Admin/Dashboard";
import Users from "@/pages/Admin/Users";
import ParkingLots from "@/pages/Admin/ParkingLots";
import Reports from "@/pages/Admin/Reports";
import Penalties from "@/pages/Admin/Penalties";
import ActivityLog from "@/pages/Admin/ActivityLog";

// Profile
import Profile from "@/pages/Profile";

// Notifications
import Notifications from "@/pages/Notifications";

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <PrivateRoute allowedRoles={[UserRole.Student]}>
                <AppLayout>
                  <StudentDashboard />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/student/book-parking"
            element={
              <PrivateRoute allowedRoles={[UserRole.Student]}>
                <AppLayout>
                  <BookParking />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/student/my-reservations"
            element={
              <PrivateRoute allowedRoles={[UserRole.Student]}>
                <AppLayout>
                  <MyReservations />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/student/my-penalties"
            element={
              <PrivateRoute allowedRoles={[UserRole.Student]}>
                <AppLayout>
                  <MyPenalties />
                </AppLayout>
              </PrivateRoute>
            }
          />

          {/* Attendant Routes */}
          <Route
            path="/attendant/dashboard"
            element={
              <PrivateRoute allowedRoles={[UserRole.Attendant]}>
                <AppLayout>
                  <AttendantDashboard />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/attendant/scanner"
            element={
              <PrivateRoute allowedRoles={[UserRole.Attendant]}>
                <AppLayout>
                  <Scanner />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/attendant/verification-history"
            element={
              <PrivateRoute allowedRoles={[UserRole.Attendant]}>
                <AppLayout>
                  <VerificationHistory />
                </AppLayout>
              </PrivateRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute allowedRoles={[UserRole.Admin]}>
                <AppLayout>
                  <AdminDashboard />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute allowedRoles={[UserRole.Admin]}>
                <AppLayout>
                  <Users />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/parking-lots"
            element={
              <PrivateRoute allowedRoles={[UserRole.Admin]}>
                <AppLayout>
                  <ParkingLots />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <PrivateRoute allowedRoles={[UserRole.Admin]}>
                <AppLayout>
                  <Reports />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/penalties"
            element={
              <PrivateRoute allowedRoles={[UserRole.Admin]}>
                <AppLayout>
                  <Penalties />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/activity-log"
            element={
              <PrivateRoute allowedRoles={[UserRole.Admin]}>
                <AppLayout>
                  <ActivityLog />
                </AppLayout>
              </PrivateRoute>
            }
          />

          {/* Profile Route */}
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Profile />
                </AppLayout>
              </PrivateRoute>
            }
          />

          {/* Notifications Route */}
          <Route
            path="/notifications"
            element={
              <PrivateRoute>
                <AppLayout>
                  <Notifications />
                </AppLayout>
              </PrivateRoute>
            }
          />

          {/* Default Route */}
          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

// Helper component to redirect to appropriate dashboard based on role
const HomeRedirect: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on role
  switch (user?.role) {
    case UserRole.Student:
      return <Navigate to="/student/dashboard" replace />;
    case UserRole.Attendant:
      return <Navigate to="/attendant/dashboard" replace />;
    case UserRole.Admin:
      return <Navigate to="/admin/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

export default App;
