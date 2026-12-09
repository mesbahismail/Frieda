"use client"

import * as React from "react"
import Link from "next/link"
import { Check, House, RefreshCw, UserCheck, UserPlus } from "lucide-react"

import { cn } from "@/lib/utils"
import { avatarChoices } from "@/registry/frieda/lib/data"
import { actions } from "@/registry/frieda/lib/store"
import {
  FieldError,
  Flag,
  flowField,
  flowLabel,
  flowSurface,
  SelectField,
  SuccessState,
  type FlagCode,
} from "@/registry/frieda/components/frieda/flow"
import { outlineAction, PageHeader, primaryAction } from "@/registry/frieda/components/frieda/page-header"
import { PersonAvatar } from "@/registry/frieda/components/frieda/person-avatar"

const titles = ["Mrs.", "Ms.", "Mr.", "Mx."]

const countries: { code: string; dial: string; flag: FlagCode; name: string }[] = [
  { code: "MA", dial: "+212", flag: "ma", name: "Morocco" },
  { code: "US", dial: "+1", flag: "us", name: "United States" },
  { code: "GB", dial: "+44", flag: "gb", name: "United Kingdom" },
  { code: "FR", dial: "+33", flag: "fr", name: "France" },
  { code: "DE", dial: "+49", flag: "de", name: "Germany" },
]

const PAGE = 9

type Errors = Partial<Record<"name" | "phone" | "email" | "account", string>>

function validate(form: { name: string; phone: string; email: string; account: string }): Errors {
  const errors: Errors = {}
  if (form.name.trim().length < 2) errors.name = "Enter the recipient’s full name"
  const phone = form.phone.replace(/\D/g, "")
  if (phone && (phone.length < 6 || phone.length > 12)) errors.phone = "Phone numbers have 6 to 12 digits"
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Enter a valid email address"
  const account = form.account.replace(/\s/g, "")
  if (account && !/^[A-Z0-9]{8,34}$/i.test(account)) errors.account = "Use 8 to 34 letters and digits"
  return errors
}

export default function NewRecipientPage() {
  const [title, setTitle] = React.useState("Mrs.")
  const [country, setCountry] = React.useState("MA")
  const [form, setForm] = React.useState({ name: "", phone: "", email: "", holder: "", bank: "", account: "" })
  const [page, setPage] = React.useState(0)
  const [avatar, setAvatar] = React.useState(avatarChoices[3])
  const [tried, setTried] = React.useState(false)
  const [added, setAdded] = React.useState<{ id: string; name: string } | null>(null)

  const errors = tried ? validate(form) : {}
  const dial = countries.find((c) => c.code === country)!
  const pages = Math.ceil(avatarChoices.length / PAGE)
  const shown = Array.from({ length: PAGE }, (_, i) => avatarChoices[(page * PAGE + i) % avatarChoices.length])

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setTried(true)
    if (Object.keys(validate(form)).length) return
    const name = form.name.trim()
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`
    actions.addPerson({ id, name, addedAt: new Date().toISOString(), avatar })
    setAdded({ id, name })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (added) {
    return (
      <>
        <PageHeader title="New recipient" crumbs={[{ label: "Recipients", href: "/recipients" }]} />
        <section className={flowSurface}>
          <SuccessState
            icon={UserCheck}
            className="mt-20 md:mt-24"
            title="Recipient added!"
            actions={
              <>
                <Link href="/" className={cn(primaryAction, "h-10 px-5 text-[16px]")}>
                  <House /> Go home
                </Link>
                <Link href={`/recipients?person=${added.id}`} className={cn(outlineAction, "h-10 px-5 text-[16px]")}>
                  View recipient
                </Link>
              </>
            }
          >
            {added.name} is in your recipients. You can send them money from Quick transfer or their profile.
          </SuccessState>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader title="New recipient" crumbs={[{ label: "Recipients", href: "/recipients" }]} />

      <section className={flowSurface}>
        <form onSubmit={submit} noValidate className="w-full max-w-[420px]">
          <fieldset>
            <legend className={flowLabel}>Recipient details</legend>
            <div className="space-y-[15px]">
              <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
                <SelectField label="Title" value={title} onChange={setTitle} options={titles.map((t) => ({ value: t, label: t }))} />
                <div>
                  <input {...field("name")} placeholder="Full name" autoComplete="name" aria-label="Full name" aria-invalid={!!errors.name} className={flowField} />
                  <FieldError>{errors.name}</FieldError>
                </div>
              </div>
              <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-3">
                <SelectField
                  label="Country code"
                  value={country}
                  onChange={setCountry}
                  options={countries.map((c) => ({ value: c.code, label: `${c.name} ${c.dial}` }))}
                >
                  <Flag code={dial.flag} className="h-[18px] w-[26px] rounded-[3px]" />
                  {dial.dial}
                </SelectField>
                <div>
                  <input
                    {...field("phone")}
                    placeholder="Phone number"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    aria-label="Phone number"
                    aria-invalid={!!errors.phone}
                    className={cn(flowField, "tabular-nums")}
                  />
                  <FieldError>{errors.phone}</FieldError>
                </div>
              </div>
              <div>
                <input
                  {...field("email")}
                  placeholder="Email address"
                  type="email"
                  autoComplete="email"
                  aria-label="Email address"
                  aria-invalid={!!errors.email}
                  className={flowField}
                />
                <FieldError>{errors.email}</FieldError>
              </div>
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className={flowLabel}>Select an avatar</legend>
            <div role="radiogroup" aria-label="Avatar" className="grid grid-cols-5 gap-x-2 gap-y-4 rounded-[14px] border border-white/[0.06] bg-[#232323] p-4 sm:p-5">
              <button
                type="button"
                aria-label="Show other avatars"
                onClick={() => setPage((p) => (p + 1) % pages)}
                className="mx-auto grid aspect-square w-full max-w-[56px] place-items-center rounded-full bg-[#3d3d3d] text-[#e6e6e6] transition-colors hover:bg-[#474747] hover:text-white"
              >
                <RefreshCw className="size-[22px]" strokeWidth={1.6} />
              </button>
              {shown.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={avatar === id}
                  aria-label={`Avatar ${avatarChoices.indexOf(id) + 1}`}
                  onClick={() => setAvatar(id)}
                  className="relative mx-auto w-full max-w-[56px] rounded-full outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  <PersonAvatar id={id} className="size-auto w-full" />
                  {avatar === id && (
                    <span className="absolute -right-1 -bottom-1 grid size-[26px] place-items-center rounded-full bg-teal text-[#103a35] ring-[3px] ring-[#232323] animate-in zoom-in-50">
                      <Check className="size-4" strokeWidth={2.6} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className={flowLabel}>Bank details</legend>
            <div className="space-y-[15px]">
              <input {...field("holder")} placeholder="Account holder name" autoComplete="off" aria-label="Account holder name" className={flowField} />
              <input {...field("bank")} placeholder="Bank name [BIC/SWIFT]" autoComplete="off" aria-label="Bank name or BIC/SWIFT" className={flowField} />
              <div>
                <input
                  {...field("account")}
                  placeholder="Account number (RIB)"
                  autoComplete="off"
                  aria-label="Account number (RIB or IBAN)"
                  aria-invalid={!!errors.account}
                  className={cn(flowField, "tabular-nums")}
                />
                <FieldError>{errors.account}</FieldError>
              </div>
            </div>
          </fieldset>

          <button type="submit" className={cn(primaryAction, "mt-10 h-10 w-full text-[16px]")}>
            <UserPlus /> Add new recipient
          </button>
        </form>
      </section>
    </>
  )
}
