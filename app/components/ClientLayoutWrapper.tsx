"use client";

/**
 * app/components/ClientLayoutWrapper.tsx
 *
 * Wraps the global layout to conditionally render the Navbar and
 * WhatsApp floating button.
 *
 * Staff-internal pages (/login, /dashboard) are full-screen tools
 * with their own navigation — they should not show the public site Navbar.
 */

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

// Routes where the public Navbar and WhatsApp button should be hidden
const STAFF_ROUTES = ["/login", "/dashboard"];

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Check if the current path starts with any staff-only route
  const isStaffRoute = STAFF_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  return (
    <>
      {/* Only render public Navbar on non-staff pages */}
      {!isStaffRoute && <Navbar />}

      {children}

      {/* WhatsApp floating button — hidden on staff pages */}
      {!isStaffRoute && (
        <a
          href="https://wa.me/919526768089"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg z-50 transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 32 32"
            className="w-6 h-6 fill-current"
          >
            <path d="M16.003 3C8.82 3 3 8.82 3 16c0 2.82.92 5.42 2.48 7.52L3 29l5.64-2.44A12.94 12.94 0 0016 29c7.18 0 13-5.82 13-13S23.18 3 16.003 3zm0 23.5c-2.3 0-4.46-.7-6.25-1.9l-.45-.3-3.35 1.45.9-3.55-.3-.46A10.42 10.42 0 015.5 16c0-5.8 4.7-10.5 10.5-10.5S26.5 10.2 26.5 16 21.8 26.5 16.003 26.5zm5.74-7.9c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.52-.16-.74.16-.22.32-.85 1.05-1.04 1.27-.19.22-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.6-.96-.85-1.6-1.9-1.8-2.22-.19-.32-.02-.5.14-.66.15-.15.32-.38.48-.57.16-.19.22-.32.32-.53.1-.22.05-.41-.02-.57-.08-.16-.74-1.78-1.02-2.44-.27-.65-.55-.56-.74-.57l-.63-.01c-.22 0-.57.08-.86.38-.3.3-1.13 1.1-1.13 2.68 0 1.57 1.16 3.1 1.32 3.32.16.22 2.27 3.47 5.5 4.87.77.33 1.36.53 1.83.68.77.24 1.48.2 2.04.12.62-.09 1.9-.78 2.17-1.53.27-.76.27-1.4.19-1.53-.08-.13-.29-.2-.61-.36z" />
          </svg>
        </a>
      )}
    </>
  );
}
