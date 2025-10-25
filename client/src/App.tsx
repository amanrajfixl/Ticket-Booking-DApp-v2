import { Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { RootLayout } from "./components/layout/RootLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import PublicProfile from "./pages/PublicProfile";
import ProfileSettings from "./pages/ProfileSettings";
import AdminDashboard from "./pages/AdminDashboard";
import Organizers from "./pages/Organizers";
import Events from "./pages/Events";
import CreateEvent from "./pages/CreateEvent";
import EventDetails from "./pages/EventDetails";
import MyTickets from "./pages/MyTickets";
import { useAuthStore } from "./store/authStore";

function App() {
  const { token, fetchMe } = useAuthStore();

  // Restore session on app mount
  useEffect(() => {
    if (token) {
      fetchMe();
    }
  }, []);

  return (
    <RootLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/organizers" element={<Organizers />} />
        <Route path="/events" element={<Events />} />
        <Route path="/event/:address" element={<EventDetails />} />
        <Route
          path="/my-tickets"
          element={
            <ProtectedRoute>
              <MyTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-event"
          element={
            <ProtectedRoute requiredRole="organizer">
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route path="/profile/:identifier" element={<PublicProfile />} />
        <Route
          path="/profile/settings"
          element={
            <ProtectedRoute>
              <ProfileSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Toaster position="top-right" />
    </RootLayout>
  );
}

export default App;
