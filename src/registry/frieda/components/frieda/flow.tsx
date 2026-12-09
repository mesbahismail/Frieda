"use client"

import * as React from "react"
import { Check, ChevronDown, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Building blocks for the step-by-step pages (Add money, Add new card, New recipient).
 * On desktop they sit in a centered card; on phones they run edge to edge like the app design.
 */

export const flowSurface =
  "frieda-card flex min-h-[calc(100svh-220px)] justify-center px-4 py-12 sm:py-[74px] max-md:min-h-0 max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:bg-none max-md:px-0 max-md:pt-1 max-md:pb-6 max-md:shadow-none"

export const flowField =
  "h-10 w-full min-w-0 rounded-[8px] border border-[#3a3a3a] bg-[#1e1e1e] px-[15px] text-[15px] text-white transition-colors outline-none placeholder:text-[#a3a3a3] focus:border-teal/70 aria-invalid:border-rose/80 md:h-[38px] md:text-[14px]"

export const flowLabel = "mb-3 block text-[15px] text-[#bdbdbd] md:text-[14px]"

export const flowError = "mt-1.5 text-[12px] text-[#ff6b81]"

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return <p className={flowError}>{children}</p>
}

// ─── Stepper ─────────────────────────────────────────────────────────────────

export function Stepper({
  steps,
  current,
  onSelect,
  className,
}: {
  steps: string[]
  /** Index of the active step; steps.length means everything is done */
  current: number
  /** Lets people jump back to a finished step */
  onSelect?: (index: number) => void
  className?: string
}) {
  const progress = Math.min(current, steps.length - 1) / (steps.length - 1)
  return (
    <ol className={cn("relative grid", className)} style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      <span aria-hidden className="absolute top-[13px] h-[2px] bg-[#5a5a5a]" style={{ left: `${50 / steps.length}%`, right: `${50 / steps.length}%` }}>
        <span className="absolute inset-y-0 left-0 bg-teal transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
      </span>
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        const content = (
          <>
            <span
              className={cn(
                "relative grid size-[28px] place-items-center rounded-full transition-colors",
                done ? "bg-teal text-[#103a35]" : active ? "bg-[#8f8f8f]" : "border-2 border-[#8f8f8f] bg-[#2f2f2f]"
              )}
            >
              {done && <Check className="size-4" strokeWidth={2.6} />}
            </span>
            <span className={cn("mt-[9px] text-[15px]", done ? "text-teal" : active ? "text-white" : "text-[#a3a3a3]")}>{label}</span>
          </>
        )
        return (
          <li key={label} aria-current={active ? "step" : undefined} className="flex flex-col items-center">
            {done && onSelect ? (
              <button type="button" onClick={() => onSelect(i)} className="flex flex-col items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-teal/60">
                {content}
                <span className="sr-only"> (done, go back to this step)</span>
              </button>
            ) : (
              content
            )}
          </li>
        )
      })}
    </ol>
  )
}

// ─── Success ─────────────────────────────────────────────────────────────────

export function SuccessState({
  icon: Icon = Check,
  title,
  children,
  actions,
  className,
}: {
  icon?: LucideIcon
  title: string
  children?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div role="status" className={cn("flex flex-col items-center px-2 text-center", className)}>
      <span className="grid size-[118px] place-items-center rounded-full border-[3px] border-teal text-teal animate-in zoom-in-75 fade-in-0 duration-500">
        <Icon className="size-[52px]" strokeWidth={1.6} />
      </span>
      <h2 className="mt-[34px] text-[26px] leading-tight text-white">{title}</h2>
      {children && <p className="mt-3 max-w-[340px] text-[15px] leading-[1.7] text-[#a9a9a9]">{children}</p>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  )
}

// ─── Select with a custom face (native list, so phones get their own picker) ──

export function SelectField({
  value,
  onChange,
  options,
  label,
  children,
  className,
}: {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  /** Accessible name */
  label: string
  /** What the closed select shows; defaults to the option label */
  children?: React.ReactNode
  className?: string
}) {
  const current = options.find((o) => o.value === value)
  return (
    <label className={cn(flowField, "relative flex cursor-pointer items-center gap-2 focus-within:border-teal/70", className)}>
      <span className="flex min-w-0 flex-1 items-center gap-2 truncate">{children ?? current?.label}</span>
      <ChevronDown className="size-4 shrink-0 text-[#cfcfcf]" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

// ─── Flags (small drawn set, so they look the same on every OS) ──────────────

export type FlagCode = "us" | "eu" | "gb" | "ma" | "fr" | "de"

export function Flag({ code, className }: { code: FlagCode; className?: string }) {
  const shape = cn("size-5 shrink-0 overflow-hidden rounded-full", className)
  switch (code) {
    case "us":
      return (
        <svg viewBox="0 0 20 20" className={shape} aria-hidden>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} y={i * (20 / 7)} width="20" height={20 / 7} fill={i % 2 ? "#fff" : "#d22f3c"} />
          ))}
          <rect width="10" height={20 / 7 * 4} fill="#2b3b85" />
          {[2, 5, 8].map((x) => [2.2, 5.6, 9].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.7" fill="#fff" />))}
        </svg>
      )
    case "eu":
      return (
        <svg viewBox="0 0 20 20" className={shape} aria-hidden>
          <rect width="20" height="20" fill="#1f3f9a" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2
            return <circle key={i} cx={10 + Math.cos(a) * 5.4} cy={10 + Math.sin(a) * 5.4} r="0.9" fill="#ffd43b" />
          })}
        </svg>
      )
    case "gb":
      return (
        <svg viewBox="0 0 20 20" className={shape} aria-hidden>
          <rect width="20" height="20" fill="#24357d" />
          <path d="M0 0 20 20M20 0 0 20" stroke="#fff" strokeWidth="4" />
          <path d="M0 0 20 20M20 0 0 20" stroke="#d22f3c" strokeWidth="1.5" />
          <path d="M10 0v20M0 10h20" stroke="#fff" strokeWidth="6" />
          <path d="M10 0v20M0 10h20" stroke="#d22f3c" strokeWidth="3.4" />
        </svg>
      )
    case "ma":
      return (
        <svg viewBox="0 0 20 20" className={shape} aria-hidden>
          <rect width="20" height="20" fill="#c1272d" />
          <path d="m10 5.2 1.4 4.3h4.5l-3.6 2.7 1.4 4.3L10 13.8l-3.7 2.7 1.4-4.3-3.6-2.7h4.5Z" fill="none" stroke="#006233" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      )
    case "fr":
      return (
        <svg viewBox="0 0 20 20" className={shape} aria-hidden>
          <rect width="7" height="20" fill="#24357d" />
          <rect x="7" width="6" height="20" fill="#fff" />
          <rect x="13" width="7" height="20" fill="#d22f3c" />
        </svg>
      )
    case "de":
      return (
        <svg viewBox="0 0 20 20" className={shape} aria-hidden>
          <rect width="20" height="7" fill="#111" />
          <rect y="7" width="20" height="6" fill="#dd2c2c" />
          <rect y="13" width="20" height="7" fill="#ffce00" />
        </svg>
      )
  }
}
