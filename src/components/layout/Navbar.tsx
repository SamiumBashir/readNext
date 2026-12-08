"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { isUserAdmin } from "@/lib/admin";
import {
  BookOpen,
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Close mobile menu and dropdown on route change or Escape key
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      toast.success("You have been signed out.");
      setUserDropdownOpen(false);
      setMobileMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
      toast.error("Failed to sign out. Please try again.");
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "All Books", href: "/books" },
    { name: "My Profile", href: "/profile" },
  ];

  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isAdmin = Boolean(session?.user && isUserAdmin(session.user));

  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E2D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#183D33] rounded-xl p-1"
          >
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-[#183D33] flex items-center justify-center text-[#FAF8F5] group-hover:bg-[#122E26] transition-colors">
              <BookOpen className="w-[18px] h-[18px] stroke-[1.75]" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-xl md:text-2xl font-semibold tracking-tight text-[#183D33]">
                ReadNest
              </span>
              <span className="text-[11px] font-sans font-normal text-[#6B7A72]">
                Curated library
              </span>
            </div>
          </Link>

          {/* Center Navigation Links - Desktop */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-[#F4EFE6]/70 p-1 rounded-xl border border-[#E8E2D8] shrink-0"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-3.5 lg:px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[#183D33] text-[#FAF8F5]"
                      : "text-[#586860] hover:text-[#183D33] hover:bg-[#FAF8F5]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Area - Desktop */}
          <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
            {isPending ? (
              <div className="h-10 w-28 bg-[#E8E2D8]/60 rounded-xl" />
            ) : session?.user ? (
              <div className="flex items-center gap-2 lg:gap-3">
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#183D33] hover:bg-[#103B29] text-[#FAF8F5] text-xs font-medium whitespace-nowrap transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
                    <span className="hidden lg:inline">Admin Dashboard</span>
                    <span className="lg:hidden">Admin</span>
                  </Link>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl hover:bg-[#F4EFE6] border border-transparent hover:border-[#E8E2D8] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#183D33]"
                    aria-expanded={userDropdownOpen}
                    aria-haspopup="menu"
                  >
                    {session.user.image && !imgError ? (
                      <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#E8E2D8] shrink-0">
                        <Image
                          src={session.user.image}
                          alt={session.user.name || "User Avatar"}
                          fill
                          className="object-cover"
                          unoptimized
                          onError={() => setImgError(true)}
                        />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#183D33] text-[#FAF8F5] flex items-center justify-center text-xs font-medium shrink-0">
                        {getInitials(session.user.name)}
                      </div>
                    )}
                    <span className="text-sm font-medium text-[#1D2622] max-w-[100px] lg:max-w-[132px] truncate">
                      {session.user.name || "Member"}
                    </span>
                    <ChevronDown className="w-4 h-4 stroke-[1.75] text-[#6B7A72]" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserDropdownOpen(false)}
                      />
                      <div
                        role="menu"
                        className="absolute right-0 mt-2 w-60 rounded-2xl bg-white shadow-lg border border-[#E8E2D8] py-2 z-50"
                      >
                        <div className="px-4 py-2.5 border-b border-[#F4EFE6]">
                          <p className="text-sm font-medium text-[#183D33] truncate">
                            {session.user.name}
                          </p>
                          <p className="text-xs text-[#6B7A72] truncate">
                            {session.user.email}
                          </p>
                        </div>

                        <div className="py-1">
                          {isAdmin && (
                            <Link
                              href="/admin"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-[#183D33] hover:bg-[#F4EFE6] transition-colors"
                            >
                              <ShieldCheck className="w-4 h-4 stroke-[1.75] text-[#586860]" />
                              <span>Admin Dashboard</span>
                            </Link>
                          )}
                          <Link
                            href="/profile"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#1D2622] hover:bg-[#F4EFE6] transition-colors"
                          >
                            <User className="w-4 h-4 stroke-[1.75] text-[#586860]" />
                            <span>My Profile</span>
                          </Link>
                          <Link
                            href="/profile/edit"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#1D2622] hover:bg-[#F4EFE6] transition-colors"
                          >
                            <Pencil className="w-4 h-4 stroke-[1.75] text-[#586860]" />
                            <span>Edit Profile</span>
                          </Link>
                        </div>

                        <div className="border-t border-[#F4EFE6] pt-1 mt-1">
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-700 hover:bg-red-50 transition-colors text-left"
                          >
                            <LogOut className="w-4 h-4 stroke-[1.75]" />
                            <span>Log Out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3.5 py-2 text-sm font-medium text-[#183D33] hover:bg-[#F4EFE6] rounded-xl whitespace-nowrap transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 text-sm font-medium text-[#FAF8F5] bg-[#183D33] hover:bg-[#122E26] rounded-xl whitespace-nowrap transition-colors"
                >
                  Join ReadNest
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#183D33] hover:bg-[#F4EFE6] border border-transparent hover:border-[#E8E2D8] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#183D33]"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 stroke-[1.75]" />
              ) : (
                <Menu className="w-5 h-5 stroke-[1.75]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Hamburger Drawer */}
      {mobileMenuOpen && (
        <>
          {/* Outside-click backdrop */}
          <div
            className="fixed inset-0 top-16 z-40 bg-black/20 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div
            id="mobile-nav-drawer"
            className="relative z-50 md:hidden border-t border-[#E8E2D8] bg-[#FAF8F5] px-4 py-4 space-y-4 shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors ${
                      isActive
                        ? "bg-[#183D33] text-[#FAF8F5]"
                        : "text-[#1D2622] hover:bg-[#F4EFE6]"
                    }`}
                  >
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#E8E2D8]">
              {isPending ? (
                <div className="h-10 w-full bg-[#E8E2D8]/60 rounded-xl" />
              ) : session?.user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 px-1 py-1">
                    {session.user.image && !imgError ? (
                      <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#E8E2D8] shrink-0">
                        <Image
                          src={session.user.image}
                          alt={session.user.name || "User"}
                          fill
                          className="object-cover"
                          unoptimized
                          onError={() => setImgError(true)}
                        />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#183D33] text-[#FAF8F5] flex items-center justify-center text-xs font-medium shrink-0">
                        {getInitials(session.user.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#183D33] truncate">
                        {session.user.name}
                      </p>
                      <p className="text-xs text-[#6B7A72] truncate">
                        {session.user.email}
                      </p>
                    </div>
                  </div>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium text-[#FAF8F5] bg-[#183D33] hover:bg-[#122E26] transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
                      <span>Admin Dashboard</span>
                    </Link>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/profile/edit"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium bg-[#F4EFE6] text-[#183D33] hover:bg-[#EAE2D4] transition-colors"
                    >
                      <Pencil className="w-4 h-4 stroke-[1.75] text-[#586860]" />
                      <span>Edit Profile</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                    >
                      <LogOut className="w-4 h-4 stroke-[1.75]" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl text-sm font-medium text-[#183D33] bg-[#F4EFE6] hover:bg-[#EAE2D4] transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl text-sm font-medium text-[#FAF8F5] bg-[#183D33] hover:bg-[#122E26] transition-colors"
                  >
                    Join ReadNest
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
