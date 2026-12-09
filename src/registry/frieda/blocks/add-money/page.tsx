"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowDownLeft, Copy, CreditCard, House, Info, Landmark, UserRound, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { quickTransfer, TODAY, user } from "@/registry/frieda/lib/data"
import { formatCardNumber, formatExpiry, validateCard } from "@/registry/frieda/lib/format"
import { actions, useFrieda } from "@/registry/frieda/lib/store"
import { cardGradients } from "@/registry/frieda/components/frieda/bank-card"
import {
  FieldError,
  Flag,
  flowField,
  flowLabel,
  flowSurface,
  SelectField,
  Stepper,
  SuccessState,
  type FlagCode,
} from "@/registry/frieda/components/frieda/flow"
import { PageHeader, primaryAction } from "@/registry/frieda/components/frieda/page-header"
import { PersonAvatar } from "@/registry/frieda/components/frieda/person-avatar"

type MethodId = "card" | "bank" | "request"
type CurrencyId = "USD" | "EUR" | "GBP" | "MAD"

const methods: { id: MethodId; label: string; icon: LucideIcon; eta: string }[] = [
  { id: "card", label: "New card", icon: CreditCard, eta: "2 minutes" },
  { id: "bank", label: "Bank transfer", icon: ArrowDownLeft, eta: "5 hours" },
  { id: "request", label: "Request", icon: UserRound, eta: "until they pay" },
]

/** Units per US dollar (demo rates). */
const currencies: Record<CurrencyId, { symbol: string; flag: FlagCode; rate: number }> = {
  USD: { symbol: "$", flag: "us", rate: 1 },
  EUR: { symbol: "€", flag: "eu", rate: 0.92 },
  GBP: { symbol: "£", flag: "gb", rate: 0.79 },
  MAD: { symbol: "DH", flag: "ma", rate: 9.95 },
}

const TRANSFER_FEE = 0.025
const CONVERSION_FEE = 5
const account = { iban: "DE89 3704 0044 0532 0130 00", bic: "FRDADEFFXXX" }

function format(value: number, currency: CurrencyId) {
  const n = value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return currency === "MAD" ? `${n} DH` : `${currencies[currency].symbol}${n}`
}

/** Keep digits and up to two decimals, group thousands for display. */
function cleanAmount(raw: string) {
  const [int = "", dec] = raw.replace(/[^\d.]/g, "").split(".")
  const trimmed = int.replace(/^0+(?=\d)/, "").slice(0, 7)
  return dec === undefined ? trimmed : `${trimmed}.${dec.slice(0, 2)}`
}
function groupAmount(value: string) {
  const [int, dec] = value.split(".")
  const grouped = int ? Number(int).toLocaleString("en-US") : ""
  return dec === undefined ? grouped : `${grouped}.${dec}`
}

function CurrencySelect({ value, onChange, label }: { value: CurrencyId; onChange: (c: CurrencyId) => void; label: string }) {
  return (
    <SelectField
      label={label}
      value={value}
      onChange={(v) => onChange(v as CurrencyId)}
      options={(Object.keys(currencies) as CurrencyId[]).map((c) => ({ value: c, label: c }))}
      className="h-9 w-auto shrink-0 gap-1.5 border-0 bg-transparent px-1 text-[15px] md:h-9"
    >
      <Flag code={currencies[value].flag} className="size-6" />
      {value}
    </SelectField>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-[13px] text-[#cfcfcf]">
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

function CopyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <div className="text-[12px] text-subtle">{label}</div>
        <div className="truncate text-[15px] text-white tabular-nums">{value}</div>
      </div>
      <button
        type="button"
        aria-label={`Copy ${label}`}
        onClick={() => {
          navigator.clipboard?.writeText(value.replace(/\s/g, "")).then(
            () => toast.success(`${label} copied`),
            () => toast.error("Couldn’t copy. Select the text instead.")
          )
        }}
        className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-[#4a4a4a] text-[#e0e0e0] transition-colors hover:border-[#6a6a6a] hover:text-white"
      >
        <Copy className="size-4" />
      </button>
    </div>
  )
}

const box = "rounded-[10px] border border-white/[0.06] bg-[#232323]"

export default function AddMoneyPage() {
  const people = useFrieda((s) => s.people)
  const [step, setStep] = React.useState(0)
  const [method, setMethod] = React.useState<MethodId>("card")

  const [card, setCard] = React.useState({ name: "", number: "", expiry: "", cvc: "" })
  const [remember, setRemember] = React.useState(true)
  const [cardTried, setCardTried] = React.useState(false)
  const [from, setFrom] = React.useState<string | undefined>(undefined)

  const [value, setValue] = React.useState("1000")
  const [sendCurrency, setSendCurrency] = React.useState<CurrencyId>("USD")
  const [getCurrency, setGetCurrency] = React.useState<CurrencyId>("EUR")
  const [amountTried, setAmountTried] = React.useState(false)

  const current = methods.find((m) => m.id === method)!
  const cardErrors = cardTried && method === "card" ? validateCard(card, TODAY) : {}
  const person = people.find((p) => p.id === from)

  const amount = Number(value) || 0
  const transferFee = amount * TRANSFER_FEE
  const conversionFee = sendCurrency === getCurrency ? 0 : CONVERSION_FEE
  const toTransfer = Math.max(0, amount - transferFee - conversionFee)
  const youGet = (toTransfer / currencies[sendCurrency].rate) * currencies[getCurrency].rate
  const amountError =
    amount < 10 ? `Enter at least ${format(10, sendCurrency)}` : amount > 50000 * currencies[sendCurrency].rate ? "That’s over your daily limit" : undefined

  function go(next: number) {
    setStep(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function nextFromMethod(e: React.FormEvent) {
    e.preventDefault()
    if (method === "card") {
      setCardTried(true)
      if (Object.keys(validateCard(card, TODAY)).length) return
    }
    if (method === "request" && !person) {
      toast.error("Choose who to request money from")
      return
    }
    go(1)
  }

  function nextFromAmount(e: React.FormEvent) {
    e.preventDefault()
    setAmountTried(true)
    if (amountError) return
    go(2)
  }

  function pay() {
    const usd = Math.round((toTransfer / currencies[sendCurrency].rate) * 100) / 100
    if (method !== "request") {
      actions.addTransaction({ id: `t-${Date.now()}`, kind: "received", title: "Money added", amount: usd, date: new Date().toISOString() })
    }
    if (method === "card" && remember) {
      actions.addCard({
        id: `c-${Date.now()}`,
        type: "Debit card",
        holder: card.name.trim(),
        balance: 0,
        number: card.number,
        expiry: card.expiry.replace(/^0/, ""),
        color: "purple",
      })
    }
    go(3)
  }

  const last4 = card.number.replace(/\s/g, "").slice(-4) || "0000"

  return (
    <>
      <PageHeader title="Add money" crumbs={[{ label: "Wallet", href: "/wallet" }]} />

      <section className={flowSurface}>
        <div className="w-full max-w-[420px]">
          <Stepper steps={["Method", "Amount", "Review"]} current={step} onSelect={step < 3 ? go : undefined} className="-mx-2 md:mx-0" />

          {step === 0 && (
            <form onSubmit={nextFromMethod} noValidate className="mt-8">
              <fieldset>
                <legend className={flowLabel}>Select a method to receive money</legend>
                <div role="radiogroup" aria-label="Method" className={cn(box, "divide-y divide-white/[0.08] px-4")}>
                  {methods.map((m) => (
                    <label key={m.id} className="flex h-[52px] cursor-pointer items-center gap-3.5 text-[15px] text-white">
                      <m.icon className="size-[19px] text-[#d6d6d6]" strokeWidth={1.6} />
                      <span className="flex-1">{m.label}</span>
                      <input
                        type="radio"
                        name="method"
                        value={m.id}
                        checked={method === m.id}
                        onChange={() => setMethod(m.id)}
                        className="peer sr-only"
                      />
                      <span className="grid size-5 place-items-center rounded-full border-[1.5px] border-[#9a9a9a] transition-colors peer-checked:border-2 peer-checked:border-teal peer-checked:[&>span]:scale-100 peer-focus-visible:ring-2 peer-focus-visible:ring-teal/50">
                        <span className="size-2.5 scale-0 rounded-full bg-teal transition-transform" />
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {method === "card" && (
                <div className="mt-8">
                  <div className={flowLabel}>Card details</div>
                  <div className="space-y-[15px]">
                    <div>
                      <input
                        value={card.name}
                        onChange={(e) => setCard({ ...card, name: e.target.value })}
                        placeholder="Name of card"
                        autoComplete="cc-name"
                        aria-label="Name on card"
                        aria-invalid={!!cardErrors.name}
                        className={flowField}
                      />
                      <FieldError>{cardErrors.name}</FieldError>
                    </div>
                    <div>
                      <input
                        value={card.number}
                        onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                        placeholder="Card number"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        aria-label="Card number"
                        aria-invalid={!!cardErrors.number}
                        className={cn(flowField, "tabular-nums")}
                      />
                      <FieldError>{cardErrors.number}</FieldError>
                    </div>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.5fr)] gap-3">
                      <div>
                        <input
                          value={card.expiry}
                          onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                          placeholder="Expiration date"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          aria-label="Expiration date (MM/YY)"
                          aria-invalid={!!cardErrors.expiry}
                          className={cn(flowField, "tabular-nums")}
                        />
                        <FieldError>{cardErrors.expiry}</FieldError>
                      </div>
                      <div>
                        <input
                          value={card.cvc}
                          onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                          placeholder="CVC"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          type="password"
                          aria-label="CVC"
                          aria-invalid={!!cardErrors.cvc}
                          className={cn(flowField, "tabular-nums")}
                        />
                        <FieldError>{cardErrors.cvc}</FieldError>
                      </div>
                    </div>
                  </div>
                  <label className="mt-[22px] flex w-fit cursor-pointer items-center gap-2.5 text-[13px] text-[#e6e6e6]">
                    <Checkbox
                      checked={remember}
                      onCheckedChange={(v) => setRemember(v === true)}
                      className="size-[17px] rounded-[4px] border-[#5b5b5b] data-checked:border-teal data-checked:bg-teal data-checked:text-[#123]"
                    />
                    Remember card details
                  </label>
                </div>
              )}

              {method === "bank" && (
                <div className="mt-8">
                  <div className={flowLabel}>Send a transfer to your Frieda account</div>
                  <div className={cn(box, "divide-y divide-white/[0.08]")}>
                    <CopyRow label="Account holder" value={user.fullName} />
                    <CopyRow label="IBAN" value={account.iban} />
                    <CopyRow label="BIC / SWIFT" value={account.bic} />
                  </div>
                </div>
              )}

              {method === "request" && (
                <fieldset className="mt-8">
                  <legend className={flowLabel}>Request from</legend>
                  <div className="frieda-no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
                    {quickTransfer.map((id) => {
                      const p = people.find((x) => x.id === id)
                      if (!p) return null
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={from === id}
                          onClick={() => setFrom(id)}
                          className="group flex w-[62px] shrink-0 flex-col items-center gap-2 text-[13px] text-[#c4c4c4] aria-pressed:text-white"
                        >
                          <PersonAvatar
                            id={id}
                            name={p.name}
                            className={cn("size-[54px] transition-shadow", from === id && "shadow-[0_0_0_3px_#2b2b2b,0_0_0_5px_var(--teal)]")}
                          />
                          <span className="w-full truncate text-center">{p.name.split(" ")[0]}</span>
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              )}

              <button type="submit" className={cn(primaryAction, "mt-8 h-10 w-full text-[16px]")}>
                Next
              </button>
            </form>
          )}

          {step === 1 && (
            <form onSubmit={nextFromAmount} noValidate className="mt-8">
              <label htmlFor="amount" className={flowLabel}>
                {method === "request" ? `You request${person ? ` from ${person.name.split(" ")[0]}` : ""}` : "You add"}
              </label>
              <div className={cn(box, "flex h-[66px] items-center gap-3 pr-3 pl-4 focus-within:border-teal/60", amountTried && amountError && "border-rose/70")}>
                <span className="text-[26px] text-[#9a9a9a]">{currencies[sendCurrency].symbol}</span>
                <input
                  id="amount"
                  value={groupAmount(value)}
                  onChange={(e) => setValue(cleanAmount(e.target.value))}
                  inputMode="decimal"
                  autoComplete="off"
                  aria-invalid={amountTried && !!amountError}
                  className="min-w-0 flex-1 bg-transparent text-[26px] text-white tabular-nums outline-none"
                />
                <CurrencySelect label="Currency you send" value={sendCurrency} onChange={setSendCurrency} />
              </div>
              <FieldError>{amountTried && amountError}</FieldError>

              <div className={cn(box, "mt-5 space-y-3 px-4 py-4")}>
                {conversionFee > 0 && <Row label="Conversion fee" value={format(conversionFee, sendCurrency)} />}
                <Row label="Transfer fee" value={`${TRANSFER_FEE * 100}%`} />
                <div className="h-px bg-white/[0.08]" />
                <Row label="Amount to transfer" value={format(toTransfer, sendCurrency)} />
              </div>

              <div className={cn(flowLabel, "mt-6")}>You get</div>
              <div className={cn(box, "flex h-[66px] items-center gap-3 pr-3 pl-4")}>
                <output aria-live="polite" className="min-w-0 flex-1 truncate text-[26px] text-white tabular-nums">
                  <span className="mr-1.5 text-[#9a9a9a]">{currencies[getCurrency].symbol}</span>
                  {youGet.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </output>
                <CurrencySelect label="Currency you get" value={getCurrency} onChange={setGetCurrency} />
              </div>

              <p className="mt-4 flex items-center gap-2 text-[13px] text-[#bdbdbd]">
                <Info className="size-4 shrink-0" />
                <span>
                  {method === "request" ? "Money arrives " : "Transfer will take "}
                  <b className="font-medium text-white">{current.eta}</b>
                </span>
              </p>

              <button type="submit" className={cn(primaryAction, "mt-8 h-10 w-full text-[16px]")}>
                Next
              </button>
            </form>
          )}

          {step === 2 && (
            <div className="mt-8">
              <div className={flowLabel}>Method</div>
              <div className={cn(box, "flex items-center gap-4 p-3.5")}>
                {method === "card" ? (
                  <span className="relative h-[56px] w-[92px] shrink-0 overflow-hidden rounded-[9px]" style={{ background: cardGradients.purple }}>
                    <span className="absolute bottom-2 left-2.5 size-3.5 rounded-full border-[3px] border-white/90" />
                  </span>
                ) : method === "bank" ? (
                  <span className="grid h-[56px] w-[92px] shrink-0 place-items-center rounded-[9px] bg-teal-deep text-[#3ad6be]">
                    <Landmark className="size-6" strokeWidth={1.6} />
                  </span>
                ) : (
                  person && <PersonAvatar id={person.id} name={person.name} className="size-[56px]" />
                )}
                <div className="min-w-0">
                  <div className="truncate text-[16px] text-white">{method === "request" && person ? `Request from ${person.name}` : current.label}</div>
                  <div className="mt-1 truncate text-[13px] text-[#bdbdbd] tabular-nums">
                    {method === "card" ? (
                      <>
                        <span className="tracking-[0.12em]">•••• •••• ••••</span> {last4}
                      </>
                    ) : method === "bank" ? (
                      `IBAN •••• ${account.iban.slice(-5).replace(" ", "")}`
                    ) : (
                      "They’ll get a notification with a Pay button"
                    )}
                  </div>
                </div>
              </div>

              <div className={cn(flowLabel, "mt-6")}>You get</div>
              <div className={cn(box, "px-4 py-4")}>
                <div className="space-y-2.5">
                  {conversionFee > 0 && <Row label="Conversion fee" value={format(conversionFee, sendCurrency)} />}
                  <Row label="Transfer fee" value={`${TRANSFER_FEE * 100}%`} />
                  <Row label="Amount to transfer" value={format(toTransfer, sendCurrency)} />
                </div>
                <div className="my-4 h-px bg-white/[0.08]" />
                <div className="text-[28px] text-white tabular-nums">
                  <span className="mr-1.5 text-[#9a9a9a]">{currencies[getCurrency].symbol}</span>
                  {youGet.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>

              <button type="button" onClick={pay} className={cn(primaryAction, "mt-8 h-10 w-full text-[16px]")}>
                {method === "card" ? "Pay" : method === "bank" ? "Confirm" : "Send request"}
              </button>
            </div>
          )}

          {step === 3 && (
            <SuccessState
              className="mt-16 md:mt-20"
              title={method === "request" ? "Request sent!" : "Successful operation!"}
              actions={
                <Link href="/" className={cn(primaryAction, "h-10 px-5 text-[16px]")}>
                  <House /> Go home
                </Link>
              }
            >
              {method === "card" && `${format(youGet, getCurrency)} was added to your wallet from your card ending ${last4}.`}
              {method === "bank" && `We’ll add ${format(youGet, getCurrency)} to your wallet as soon as your transfer arrives, usually within 5 hours.`}
              {method === "request" && person && `${person.name} got your request for ${format(amount, sendCurrency)}. You’ll receive ${format(youGet, getCurrency)} once they pay.`}
            </SuccessState>
          )}
        </div>
      </section>
    </>
  )
}
