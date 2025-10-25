import { Link } from "react-router-dom";
import {
  Ticket,
  Menu,
  User,
  TicketIcon,
  Calendar,
  Plus,
  Settings,
  Shield,
} from "lucide-react";
import { WalletConnect } from "@/components/WalletConnect";
import { ThemeToggle } from "@/components/ThemeToggle";
import { site } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuthStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-linear-to-b px-2  dark:from-black/90 dark:via-black/60 from-white/90 via-white/60 to-transparent">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-6 md:gap-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-lg md:text-xl font-bold text-white">
              {site.name}
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <Link
              to="/"
              className="px-3 py-1.5 text-sm font-medium text-white transition-colors rounded hover:bg-white/10"
            >
              Home
            </Link>
            <Link
              to="/events"
              className="px-3 py-1.5 text-sm font-medium text-white/70 hover:text-white transition-colors rounded hover:bg-white/10"
            >
              Events
            </Link>
            <Link
              to="/organizers"
              className="px-3 py-1.5 text-sm font-medium text-white/70 hover:text-white transition-colors rounded hover:bg-white/10"
            >
              Organizers
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <ThemeToggle />

          {/* Profile Dropdown - Desktop (Only when authenticated) */}
          {isAuthenticated && (
            <div className="hidden md:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="rounded-full hover:bg-white/10  h-auto px-2 py-1.5 gap-2"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.avatar} alt={user?.username} />
                      <AvatarFallback className="bg-primary/20 text-white border border-white/20">
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-white text-sm font-medium">
                      {user?.username || "User"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span>{user?.username || "User"}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {user?.role || "attendee"}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      to={`/profile/${user?.username || user?.walletAddress}`}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <User className="h-4 w-4" />
                      <span>View Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      to="/my-tickets"
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <TicketIcon className="h-4 w-4" />
                      <span>My Tickets</span>
                    </Link>
                  </DropdownMenuItem>
                  {(user?.role === "organizer" || user?.role === "admin") && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link
                          to="/my-events"
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Calendar className="h-4 w-4" />
                          <span>My Events</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          to="/create-event"
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Create Event</span>
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      to="/profile/settings"
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <Shield className="h-4 w-4" />
                        <span>Admin</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          <div className="hidden md:block">
            <WalletConnect />
          </div>

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-primary" />
                  {site.name}
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-6 mt-8">
                <nav className="flex flex-col gap-2">
                  <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  >
                    <Ticket className="h-4 w-4" />
                    Home
                  </Link>
                  <Link
                    to="/events"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  >
                    <Calendar className="h-4 w-4" />
                    Events
                  </Link>
                  <Link
                    to="/organizers"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  >
                    <User className="h-4 w-4" />
                    Organizers
                  </Link>
                </nav>

                {isAuthenticated && (
                  <div className="pt-4 border-t border-border/40">
                    <div className="flex items-center gap-3 px-3 py-2 mb-2">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user?.avatar} alt={user?.username} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          <User className="h-5 w-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {user?.username || "User"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user?.role || "attendee"}
                        </p>
                      </div>
                    </div>

                    <nav className="flex flex-col gap-1">
                      <Link
                        to={`/profile/${user?.username || user?.walletAddress}`}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                      >
                        <User className="h-4 w-4" />
                        View Profile
                      </Link>
                      <Link
                        to="/my-tickets"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                      >
                        <TicketIcon className="h-4 w-4" />
                        My Tickets
                      </Link>
                      {(user?.role === "organizer" ||
                        user?.role === "admin") && (
                        <>
                          <Link
                            to="/my-events"
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                          >
                            <Calendar className="h-4 w-4" />
                            My Events
                          </Link>
                          <Link
                            to="/create-event"
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                            Create Event
                          </Link>
                        </>
                      )}
                      <Link
                        to="/profile/settings"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                      >
                        <Settings className="h-4 w-4" />
                        Settings
                      </Link>
                      {user?.role === "admin" && (
                        <Link
                          to="/admin"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                        >
                          <Shield className="h-4 w-4" />
                          Admin
                        </Link>
                      )}
                    </nav>
                  </div>
                )}

                <div className="pt-4 border-t border-border/40 w-full">
                  <div className="w-full">
                    <WalletConnect />
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
