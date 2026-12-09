import {
  ArrowRightLeft,
  ChartPie,
  CircleDollarSign,
  CreditCard,
  FileText,
  Info,
  LayoutGrid,
  Settings,
  Trophy,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"

export type NavItem = { label: string; href: string; icon: LucideIcon; keywords?: string }

export const mainNav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutGrid, keywords: "home overview balance" },
  { label: "Wallet", href: "/wallet", icon: Wallet, keywords: "balance add money send" },
  { label: "My cards", href: "/cards", icon: CreditCard, keywords: "debit credit card freeze" },
  { label: "Transactions", href: "/transactions", icon: ArrowRightLeft, keywords: "history payments report" },
  { label: "Analytics", href: "/analytics", icon: ChartPie, keywords: "income spending goals savings" },
  { label: "Documents", href: "/documents", icon: FileText, keywords: "payslip invoice files upload" },
  { label: "Budget", href: "/budget", icon: CircleDollarSign, keywords: "limit spending categories" },
  { label: "Recipients", href: "/recipients", icon: Users, keywords: "contacts people favorites" },
]

export const secondaryNav: NavItem[] = [
  { label: "Rewards", href: "/rewards", icon: Trophy, keywords: "points redeem awards" },
  { label: "Help center", href: "/help", icon: Info, keywords: "support tickets faq" },
  { label: "Settings", href: "/settings", icon: Settings, keywords: "profile preferences security" },
]

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Sub-pages that show a back arrow + centered title on phones instead of the top bar. */
export const flowPages: Record<string, { title: string; back: string }> = {
  "/wallet/add": { title: "Add money", back: "/wallet" },
  "/cards/new": { title: "Add new card", back: "/cards" },
  "/recipients/new": { title: "New recipient", back: "/recipients" },
}

/** Page name shown in the middle of the phone top bar. */
export function pageTitle(pathname: string) {
  if (pathname.startsWith("/help/tickets")) return "My tickets"
  const item = [...mainNav, ...secondaryNav]
    .filter((n) => isActive(pathname, n.href))
    .sort((a, b) => b.href.length - a.href.length)[0]
  return item?.label ?? "Frieda"
}
