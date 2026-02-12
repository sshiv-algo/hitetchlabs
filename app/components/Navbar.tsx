"use client"

import { useState } from "react"
import Link from "next/link"

export default function Navbar() {
  const [open, setOpen] = useState(false)

  const closeMenu = () => setOpen(false)

  return (
    <nav className="fixed top-0 left-0 w-full bg-white/95 backdrop-blur-md border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

        {/* Logo */}
        <Link
          href="#home"
          className="text-3xl font-bold text-teal-700 tracking-wide"
        >
          hi-techlabs.
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-8 items-center">
          <Link
            href="#home"
            className="text-slate-800 font-medium hover:text-teal-600 transition-colors duration-200"
          >
            Home
          </Link>

          <Link
            href="#tests"
            className="text-slate-800 font-medium hover:text-teal-600 transition-colors duration-200"
          >
            Tests
          </Link>

          <Link
            href="#about"
            className="text-slate-800 font-medium hover:text-teal-600 transition-colors duration-200"
          >
            About
          </Link>

          <Link
            href="#contact"
            className="text-slate-800 font-medium hover:text-teal-600 transition-colors duration-200"
          >
            Contact
          </Link>

          <Link
            href="#book"
            className="bg-teal-600 text-white px-5 py-2 rounded-lg hover:bg-teal-700 transition"
          >
            Book Now
          </Link>
        </div>

        {/* Mobile Button */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-2xl text-slate-800"
        >
          ☰
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-white px-6 pb-6 pt-2 flex flex-col gap-4 border-t">
          <Link
            href="#home"
            onClick={closeMenu}
            className="text-slate-800 font-medium"
          >
            Home
          </Link>

          <Link
            href="#tests"
            onClick={closeMenu}
            className="text-slate-800 font-medium"
          >
            Tests
          </Link>

          <Link
            href="#about"
            onClick={closeMenu}
            className="text-slate-800 font-medium"
          >
            About
          </Link>

          <Link
            href="#contact"
            onClick={closeMenu}
            className="text-slate-800 font-medium"
          >
            Contact
          </Link>

          <Link
            href="#contact"
            onClick={closeMenu}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg text-center"
          >
            Book Now
          </Link>
        </div>
      )}
    </nav>
  )
}
