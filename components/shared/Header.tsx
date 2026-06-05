"use client";

import React from "react";
import { LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { BarLoader } from "react-spinners";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { User } from "lucide-react";
import { Button } from "../ui/button";
import { ThemeToggle } from "../theme.provider";
import { useAuth } from "@/hooks/useContext";

export default function Header() {
  const { userDetails, setUserDetails } = useAuth();
  const path = usePathname();

  // Hide header on editor page
  if (path.includes("/editor")) {
    return null;
  }

  return (

    <header
      className="
        fixed
        top-6
        left-1/2
        -translate-x-1/2
        z-50
        text-nowrap
      "
    >

      {/* Glass Navbar */}

      <div
        className="
          backdrop-blur-md
          rounded-full
          px-8
          py-3
          flex
          items-center
          justify-between
          gap-8
          border

          bg-white/70
          border-black/10
          shadow-lg

          dark:bg-white/10
          dark:border-white/20
        "
      >

        {/* Logo */}

        <Link href="/" className="mr-10 md:mr-20">

          <Image
            src="/Comfy.png"
            alt="Comfy Logo"
            className="min-w-24 object-cover"
            width={96}
            height={24}
            priority
          />

        </Link>

        {/* Navigation */}

        {path === "/" && (

          <div className="hidden md:flex space-x-6">


            <Link
              href="#features"
              className="
                font-medium
                transition-all
                duration-300
                cursor-pointer

                text-black
                hover:text-cyan-600

                dark:text-white
                dark:hover:text-cyan-400
              "
            >
              Features
            </Link>

            <Link
              href="#About"
              className="
                font-medium
                transition-all
                duration-300
                cursor-pointer

                text-black
                hover:text-cyan-600

                dark:text-white
                dark:hover:text-cyan-400
              "
            >
              About
            </Link>

            {/* <Link
              href="#contact"
              className="
                font-medium
                transition-all
                duration-300
                cursor-pointer

                text-black
                hover:text-cyan-600

                dark:text-white
                dark:hover:text-cyan-400
              "
            >
              Contact
            </Link> */}

          </div>
        )}

        {/* Right Actions */}

        <div className="flex items-center gap-4 ml-10 md:ml-20">

          {/* <ThemeToggle /> */}

          {userDetails !== null ? <Link href="/dashboard">

            <Button
              variant="glass"
              className="
                hidden
                sm:flex
                text-black
                dark:text-white
              "
            >

              <LayoutDashboard className="h-4 w-4" />

              <span className="hidden md:flex">
                Dashboard
              </span>

            </Button>

          </Link> :
            <div className="flex items-center gap-3">

              <Link href="#Login">

                <Button
                  variant="outline"
                  className="
        rounded-full
        px-6

        text-black
        border-black/20

        dark:text-white
        dark:border-white/20
      ">
                  Login
                </Button>
              </Link>
            </div>}

          {userDetails !== null ? <Link href="/profile">
            <Button variant="outline"
              className=" rounded-full px-6 text-black border-black/20 dark:text-white dark:border-white/20"><User size={20} /> Profile</Button>
          </Link> : <Link href="/signup">

            <Button
              className="rounded-full px-6 bg-cyan-500 hover:bg-cyan-600 text-white"
            >
              Sign Up
            </Button>

          </Link>
          }

        </div>

        {/* Loader */}

        <div
          className="
            fixed
            bottom-0
            left-0
            w-full
            z-40
            flex
            justify-center
          "
        >

          <BarLoader
            width={"95%"}
            color="#06b6d4"
          />

        </div>

      </div>

    </header>
  );
}