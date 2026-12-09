"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { avatarSrc } from "@/registry/frieda/lib/data"
import { initials } from "@/registry/frieda/lib/format"
import { useFrieda } from "@/registry/frieda/lib/store"

const tones = {
  teal: "bg-[#0f5d56]",
  purple: "bg-[#5a3fb0]",
  dark: "bg-[#2f2f2f]",
}

/** Round avatar on a coloured backdrop. Falls back to initials when there is no picture. */
export function PersonAvatar({
  id,
  name,
  className,
  tone = "teal",
  ring = false,
}: {
  id: string
  name?: string
  className?: string
  tone?: keyof typeof tones
  ring?: boolean
}) {
  const [failedId, setFailedId] = React.useState<string | null>(null)
  // People added in the app keep the picture they were given.
  const picture = useFrieda((s) => s.people.find((p) => p.id === id)?.avatar) ?? id
  const failed = failedId === picture
  return (
    <span
      className={cn(
        "@container relative inline-grid aspect-square size-10 shrink-0 place-items-center overflow-hidden rounded-full",
        tones[tone],
        ring && "ring-2 ring-[#0f5d56] ring-offset-2 ring-offset-[#2a2a2a]",
        className
      )}
    >
      {failed ? (
        <span aria-label={name} className="text-[38cqw] font-medium text-teal">
          {initials(name ?? id)}
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- local SVG avatars
        <img
          src={avatarSrc(picture)}
          alt={name ?? ""}
          onError={() => setFailedId(picture)}
          className="absolute inset-x-0 bottom-0 h-[112%] w-full object-cover object-top"
          draggable={false}
        />
      )}
    </span>
  )
}
