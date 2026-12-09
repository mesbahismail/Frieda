"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, LockKeyhole, LockKeyholeOpen, UserPlus, UserRound } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { user } from "@/registry/frieda/lib/data"
import { FriedaLogo } from "@/registry/frieda/components/frieda/logo"
import { outlineAction, primaryAction } from "@/registry/frieda/components/frieda/page-header"

const input =
  "h-[46px] w-full rounded-[10px] border border-[#3a3a3a] bg-[#1c1c1c] pr-4 pl-[46px] text-[16px] text-white transition-colors outline-none placeholder:text-[#a3a3a3] focus:border-teal/70 aria-invalid:border-rose/80"

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#fff" d="M21.6 12.23c0-.7-.06-1.37-.18-2.02H12v3.82h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.32 2.98-7.32Z" />
      <path fill="#fff" d="M12 22c2.7 0 4.96-.9 6.62-2.43l-3.24-2.5c-.9.6-2.04.95-3.38.95-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A10 10 0 0 0 12 22Z" />
      <path fill="#fff" d="M6.41 13.9A6 6 0 0 1 6.1 12c0-.66.11-1.3.31-1.9V7.52H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.48l3.34-2.58Z" />
      <path fill="#fff" d="M12 5.98c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.52l3.34 2.58C7.2 7.74 9.4 5.98 12 5.98Z" />
    </svg>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [show, setShow] = React.useState(false)
  const [tried, setTried] = React.useState(false)
  const [busy, setBusy] = React.useState(false)

  const missingUser = tried && !username.trim()
  const missingPassword = tried && !password

  function signIn(how: string) {
    setBusy(true)
    toast.success(`Welcome back, ${user.displayName}`, { description: `Signed in with ${how} (demo).` })
    router.push("/")
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-10">
      <div className="relative flex h-14 w-full max-w-[420px] items-center justify-center md:mt-10">
        <Link
          href="/"
          aria-label="Back to the dashboard"
          className="absolute left-0 -ml-2 grid size-10 place-items-center rounded-xl text-white transition-colors hover:bg-white/[0.06]"
        >
          <ArrowLeft className="size-[22px]" strokeWidth={1.7} />
        </Link>
        <FriedaLogo className="[&>span:last-child]:text-[28px] [&>svg]:size-[38px]" />
      </div>

      <main className="flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
        <h1 className="text-center text-[36px] leading-tight font-normal text-white">Welcome back</h1>

        <form
          noValidate
          className="mt-12 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setTried(true)
            if (!username.trim() || !password) return
            signIn("your password")
          }}
        >
          <div>
            <label className="relative block">
              <UserRound className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-[#d6d6d6]" strokeWidth={1.6} />
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                autoComplete="username"
                autoCapitalize="none"
                aria-label="Username"
                aria-invalid={missingUser}
                className={input}
              />
            </label>
            {missingUser && <p className="mt-1.5 text-[12px] text-[#ff6b81]">Enter your username or email</p>}
          </div>
          <div>
            <label className="relative block">
              <LockKeyhole className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-[#d6d6d6]" strokeWidth={1.6} />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={show ? "text" : "password"}
                placeholder="Password"
                autoComplete="current-password"
                aria-label="Password"
                aria-invalid={missingPassword}
                className={cn(input, "pr-12")}
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                aria-pressed={show}
                onClick={() => setShow((s) => !s)}
                className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[#bdbdbd] transition-colors hover:text-white"
              >
                {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
              </button>
            </label>
            {missingPassword && <p className="mt-1.5 text-[12px] text-[#ff6b81]">Enter your password</p>}
          </div>

          <button
            type="button"
            onClick={() => toast("Password reset link sent", { description: "Check your inbox to choose a new password (demo)." })}
            className="!mt-6 flex items-center gap-2 text-[16px] text-white transition-colors hover:text-teal"
          >
            <LockKeyholeOpen className="size-5" strokeWidth={1.6} /> Forgot password?
          </button>

          <button type="submit" disabled={busy} className={cn(primaryAction, "!mt-6 h-[46px] w-full text-[17px]")}>
            Login
          </button>
        </form>

        <div className="my-8 flex items-center justify-center gap-4 text-[14px] text-[#a3a3a3]" role="separator">
          <span className="h-px w-[88px] bg-white/15" />
          OR
          <span className="h-px w-[88px] bg-white/15" />
        </div>

        <button type="button" disabled={busy} onClick={() => signIn("Google")} className={cn(outlineAction, "h-[46px] w-full border-[#5a5a5a] text-[17px]")}>
          <GoogleMark /> Sign in with Google
        </button>

        <button
          type="button"
          onClick={() => toast("Hook this up to your auth provider to create accounts")}
          className="mx-auto mt-10 flex items-center gap-2 text-[17px] text-[#cfcfcf] transition-colors hover:text-white"
        >
          <UserPlus className="size-5" strokeWidth={1.6} /> Create new account
        </button>
      </main>
    </div>
  )
}
