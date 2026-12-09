"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  Sparkles,
  UserPlus,
  UserRound,
} from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { user } from "@/registry/frieda/lib/data"
import { flowPages, pageTitle } from "@/registry/frieda/lib/nav"
import { actions, useFrieda, type Panel } from "@/registry/frieda/lib/store"
import { FriedaLogo } from "./logo"
import { PersonAvatar } from "./person-avatar"
import { GlobalSearch } from "./search"
import { SidebarNav } from "./sidebar"

function IconAction({
  label,
  panel,
  dot,
  className,
  children,
}: {
  label: string
  panel: Exclude<Panel, null>
  dot?: boolean
  className?: string
  children: React.ReactNode
}) {
  const active = useFrieda((s) => s.panel === panel)
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={() => actions.openPanel(panel)}
          className={cn(
            "relative grid size-9 place-items-center rounded-xl text-[#e6e6e6] transition-colors hover:bg-white/[0.06] hover:text-white md:size-10 [&_svg]:size-[23px]",
            active && "text-teal",
            className
          )}
        >
          {children}
          {dot && <span className="absolute right-[7px] bottom-[8px] size-[7px] rounded-full bg-teal ring-2 ring-[#2c2c2c] md:right-[9px] md:bottom-[10px]" />}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

const drawerRow =
  "flex h-12 w-full items-center gap-[13px] rounded-xl px-4 text-[16px] text-[#a6a6a6] transition-colors hover:bg-white/[0.04] hover:text-white [&_svg]:size-[21px]"

function MobileNav() {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        aria-label="Open menu"
        className="-ml-1.5 grid size-9 shrink-0 place-items-center rounded-xl text-white transition-colors hover:bg-white/[0.06] md:hidden"
      >
        <Menu className="size-6" strokeWidth={1.6} />
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-[288px] max-w-[85vw] flex-col bg-[linear-gradient(180deg,#1f1f1f_0%,#2b2b2b_100%)] outline-none data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left"
        >
          <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
          <div className="flex h-[76px] shrink-0 items-center px-6">
            <FriedaLogo />
          </div>
          <div className="frieda-scroll flex min-h-0 flex-1 flex-col overflow-y-auto pt-2 [&>nav]:min-h-fit [&>nav]:pb-6">
            <SidebarNav collapsed={false} onNavigate={() => setOpen(false)} />
            <div className="px-4">
              <button
                type="button"
                className={drawerRow}
                onClick={() => {
                  setOpen(false)
                  actions.openPanel("widgets")
                }}
              >
                <Sparkles strokeWidth={1.6} /> Widgets center
              </button>
            </div>
          </div>
          <div className="shrink-0 space-y-1 border-t border-white/[0.08] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-white/[0.04]"
            >
              <PersonAvatar id={user.avatar} name={user.displayName} className="size-10 ring-2 ring-[#0f5d56]" />
              <span className="min-w-0">
                <span className="block truncate text-[15px] text-white">{user.fullName}</span>
                <span className="block truncate text-[12px] text-subtle">{user.email}</span>
              </span>
            </Link>
            <button
              type="button"
              className={cn(drawerRow, "text-[#ff6b81] hover:text-[#ff8798]")}
              onClick={() => {
                setOpen(false)
                router.push("/login")
              }}
            >
              <LogOut strokeWidth={1.6} /> Sign out
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Phone header for sub-pages: back arrow and a centered title. */
function FlowBar({ title, back }: { title: string; back: string }) {
  return (
    <div className="relative flex h-full w-full items-center md:hidden">
      <Link
        href={back}
        aria-label="Back"
        className="-ml-2 grid size-10 place-items-center rounded-xl text-white transition-colors hover:bg-white/[0.06]"
      >
        <ArrowLeft className="size-[22px]" strokeWidth={1.7} />
      </Link>
      <span className="absolute left-1/2 max-w-[calc(100%-112px)] -translate-x-1/2 truncate text-[17px] text-white">{title}</span>
    </div>
  )
}

export function Topbar() {
  const router = useRouter()
  const pathname = usePathname()
  const flow = flowPages[pathname]
  const [scrolled, setScrolled] = React.useState(false)
  const [searching, setSearching] = React.useState(false)
  React.useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])
  const cleared = useFrieda((s) => s.notificationsCleared)

  function openSearch() {
    // Focus inside the tap so phones raise the keyboard.
    flushSync(() => setSearching(true))
    document.getElementById("frieda-search")?.focus()
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b px-4 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-200 sm:px-6 md:h-[76px] lg:px-[46px]",
        scrolled ? "border-white/[0.08] bg-[#272727]/85 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.5)]" : "border-transparent bg-[#2c2c2c]/50",
        flow && "max-md:border-white/[0.05] max-md:bg-[#2f2f2f]/95 max-md:shadow-[0_10px_24px_-16px_rgb(0_0_0/0.6)]"
      )}
    >
      {flow && <FlowBar title={flow.title} back={flow.back} />}
      <div className={cn("flex h-full min-w-0 flex-1 items-center gap-3", flow && "max-md:hidden")}>
        <MobileNav />
        <button
          type="button"
          aria-label="Search"
          onClick={openSearch}
          className="-ml-1 grid size-9 shrink-0 place-items-center rounded-xl text-white transition-colors hover:bg-white/[0.06] md:hidden"
        >
          <Search className="size-[22px]" strokeWidth={1.6} />
        </button>
        <div className="hidden h-[38px] shrink-0 items-center rounded-[10px] bg-[#151515] px-1 md:flex">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => router.back()}
            className="grid h-full w-[34px] place-items-center rounded-l-[9px] text-[#e0e0e0] transition-colors hover:text-white"
          >
            <ChevronLeft className="size-[18px]" />
          </button>
          <span className="h-[18px] w-px bg-[#4a4a4a]" />
          <button
            type="button"
            aria-label="Go forward"
            onClick={() => router.forward()}
            className="grid h-full w-[34px] place-items-center rounded-r-[9px] text-[#e0e0e0] transition-colors hover:text-white"
          >
            <ChevronRight className="size-[18px]" />
          </button>
        </div>

        <span className="pointer-events-none absolute left-1/2 max-w-[calc(100%-200px)] -translate-x-1/2 truncate text-[17px] text-white md:hidden">
          {pageTitle(pathname)}
        </span>

        <div
          className={cn(
            "hidden min-w-0 flex-1 justify-center md:flex md:px-4 lg:justify-start lg:pl-[13%]",
            searching && "max-md:absolute max-md:inset-0 max-md:z-10 max-md:flex max-md:items-center max-md:bg-[#2b2b2b] max-md:px-4"
          )}
        >
          <GlobalSearch className="max-w-[456px]" onClose={() => setSearching(false)} />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 md:gap-2">
          <IconAction label="Notifications" panel="notifications" dot={!cleared}>
            <Bell strokeWidth={1.6} />
          </IconAction>
          <span className="hidden h-6 w-px bg-[#4a4a4a] md:block" />
          <IconAction label="Ask Frieda AI" panel="assistant" dot className="max-md:hidden">
            <MessageSquareText strokeWidth={1.6} />
          </IconAction>
          <span className="hidden h-6 w-px bg-[#4a4a4a] md:block" />
          <IconAction label="Widgets center" panel="widgets" className="max-md:hidden">
            <Sparkles strokeWidth={1.6} />
          </IconAction>
          {/* Phones: the sparkle opens the assistant; widgets live in the menu. */}
          <IconAction label="Ask Frieda AI" panel="assistant" className="-mr-1.5 md:hidden">
            <Sparkles strokeWidth={1.6} />
          </IconAction>

          <DropdownMenu>
            <DropdownMenuTrigger className="ml-6 hidden items-center gap-3 rounded-full py-1 pr-2 pl-1 outline-none transition-colors hover:bg-white/[0.04] focus-visible:ring-2 focus-visible:ring-teal/50 md:flex">
              <PersonAvatar id={user.avatar} name={user.displayName} className="size-[36px] ring-2 ring-[#0f5d56]" />
              <span className="text-[17px] text-white">{user.displayName}</span>
              <ChevronDown className="size-4 text-[#d6d6d6]" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10} className="w-64 space-y-1 rounded-2xl p-2.5 [&_[data-slot=dropdown-menu-item]]:gap-3 [&_[data-slot=dropdown-menu-item]]:rounded-lg [&_[data-slot=dropdown-menu-item]]:px-3 [&_[data-slot=dropdown-menu-item]]:py-3">
              <DropdownMenuLabel className="space-y-1 px-3 py-3 font-normal">
                <div className="text-sm text-white">{user.fullName}</div>
                <div className="text-xs text-muted-foreground">{user.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <UserRound /> Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings /> Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/help">
                  <LifeBuoy /> Help center
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast("Hook this up to your auth provider to add accounts")}>
                <UserPlus /> Add account
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => router.push("/login")}>
                <LogOut /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
