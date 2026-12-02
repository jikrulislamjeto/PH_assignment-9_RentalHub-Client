import Link from "next/link"
import { ArrowRight, MapPin, Package } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  getEquipmentKey,
  getFirstImageUrl,
  isEquipmentAvailable,
} from "@/lib/equipment"
import { cn } from "@/lib/utils"
import type { EquipmentCardProps } from "@/types"
import { EquipmentAvailabilityBadge } from "./equipment-availability-badge"

// Kept for backwards compatibility with existing imports.
export type { EquipmentCardProps } from "@/types"

/**
 * Public equipment card used in the browse grid. Renders a "View Details"
 * button when `onView` is supplied, otherwise falls back to a link.
 */
export function EquipmentCard({ item, onView, href }: EquipmentCardProps) {
  const imageUrl = getFirstImageUrl(item.imageUrls)
  const available = isEquipmentAvailable(item)
  const detailsHref =
    href ?? `/equipment/${encodeURIComponent(getEquipmentKey(item))}`

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={item.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Package className="size-10" aria-hidden="true" />
          </div>
        )}

        <div className="absolute top-3 left-3">
          <EquipmentAvailabilityBadge available={available} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Badge variant="secondary" className="text-[11px] font-normal">
          {item.category}
        </Badge>

        <h3 className="line-clamp-1 text-base font-semibold" title={item.name}>
          {item.name}
        </h3>

        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary/70" />
          <span className="truncate">
            {item.location || "Location not specified"}
          </span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="text-lg font-bold">
            ৳{Number(item.price).toLocaleString()}
            <span className="text-xs font-normal text-muted-foreground">
              {" "}
              / {(item.rentalType || "Daily").toLowerCase()}
            </span>
          </p>
          <span className="text-[11px] whitespace-nowrap text-muted-foreground">
            {item.quantity} in stock
          </span>
        </div>

        {onView ? (
          <Button
            variant="outline"
            className="mt-2 w-full gap-1.5"
            onClick={() => onView(item)}
          >
            View Details
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : href ? (
          <Link
            href={detailsHref}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-2 w-full gap-1.5"
            )}
          >
            View Details
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  )
}
