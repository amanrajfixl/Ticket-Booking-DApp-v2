import { Route, Routes } from "react-router-dom";
import Home from "@/pages/Home";
import MyTickets from "@/pages/MyTickets";
import MyEvents from "@/pages/MyEvents";
import Settings from "@/pages/Settings";
import Admin from "@/pages/Admin";
import { RootLayout } from "@/components/layout/RootLayout";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
  return (
    <RootLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Home />} />
        <Route path="/auctions" element={<Home />} />
        <Route path="/my-tickets" element={<MyTickets />} />
        <Route path="/my-events" element={<MyEvents />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
      <Toaster />
    </RootLayout>
  );
}
