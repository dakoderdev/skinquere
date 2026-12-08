"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { NotebookPen, ScanBarcode, TubeLotion, UserRound } from "lucide-react"

import { GLOW } from "@/components/log/styles"
import { cn } from "@/lib/utils"

const TABS = [
  { href: "/", label: "Log", icon: NotebookPen },
  { href: "/check", label: "Check", icon: ScanBarcode },
  { href: "/products", label: "Products", icon: TubeLotion },
  { href: "/profile", label: "Me", icon: UserRound },
]

export function Nav() {
  const pathname = usePathname()
  if (pathname.startsWith("/setup")) return null

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b md:pb-0"
    >
      <Link
        href="/"
        className="font-display text-sage-800 hidden text-3xl leading-none tracking-tighter md:absolute md:left-4 md:top-1/2 md:block md:-translate-y-1/2"
      >
        skinquere
      </Link>
      <ul className="mx-auto grid max-w-md grid-cols-4 md:flex md:max-w-none md:justify-center md:gap-1 md:py-2">
        {TABS.map(({ href, label, icon: Icon }) => {
          // The month view belongs to the log.
          const active =
            href === "/" ? pathname === "/" || pathname.startsWith("/month") : pathname.startsWith(href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex flex-col items-center gap-1 pt-3 pb-4 text-xs font-medium text-sage-600 outline-none aria-[current=page]:text-sage-900",
                  "md:flex-row md:gap-2 md:rounded-full md:px-4 md:py-2 md:text-sm md:transition-colors md:duration-200 md:focus-visible:ring-2 md:focus-visible:ring-ring",
                  active ? cn("md:bg-green-200 [--glow:oklch(0.7_0.13_155/0.55)]", GLOW, "max-md:shadow-none!") : "md:hover:bg-sage-100"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-ring",
                    "md:h-auto md:w-auto md:bg-transparent md:group-hover:bg-transparent md:group-focus-visible:ring-0",
                    active ? cn("bg-green-200 [--glow:oklch(0.7_0.13_155/0.55)]", GLOW, "md:shadow-none!") : "group-hover:bg-sage-100"
                  )}
                >
                  <Icon className="size-5 md:size-4" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
