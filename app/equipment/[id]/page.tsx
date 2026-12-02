import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, MapPin, Package } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { EquipmentAvailabilityBadge } from "@/components/equipment/equipment-availability-badge"
import { EquipmentBookingCard } from "@/components/equipment/equipment-booking-card"
import { EquipmentStatusBadge } from "@/components/equipment/equipment-status-badge"
import { auth } from "@/lib/auth"
import {
  BROWSE_EQUIPMENTS_PATH,
  SIGN_IN_PATH,
  withRedirect,
} from "@/lib/constants/routes"
import {
  getFirstImageUrl,
  getStatusLabel,
  isEquipmentAvailable,
  normalizeEquipment,
} from "@/lib/equipment"
import { getDatabase } from "@/lib/mongodb"
import { findEquipmentById } from "@/lib/server/equipment-details"
import { cn } from "@/lib/utils"
import type { EquipmentItem } from "@/types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Equipment Details | RentalHub",
  description: "View equipment details and book it for your next project.",
}

type PageProps = {
  params: Promise<{ id: string }>
}

function DetailStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-muted/30 p-3">
      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  )
}

async function loadEquipment(id: string): Promise<EquipmentItem | null> {
  try {
    const db = await getDatabase()
    const document = await findEquipmentById(db, id)
    return document ? normalizeEquipment(document) : null
  } catch (error) {
    console.warn("Could not load equipment details:", error)
    return null
  }
}

export default async function EquipmentDetailsPage({ params }: PageProps) {
  const { id } = await params
  const detailsPath = `/equipment/${encodeURIComponent(id)}`

  // The details page is a private route: send visitors to sign in first and
  // bring them back here afterwards.
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(withRedirect(SIGN_IN_PATH, detailsPath))
  }

  const equipment = await loadEquipment(id)

  if (!equipment || String(equipment.status).toLowerCase() !== "approved") {
    notFound()
  }

  const imageUrl = getFirstImageUrl(equipment.imageUrls)
  const available = isEquipmentAvailable(equipment)
  const companyName =
    equipment.companyName ||
    equipment.owner?.companyName ||
    equipment.owner?.name ||
    ""

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={BROWSE_EQUIPMENTS_PATH}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "-ml-2 gap-1.5 text-muted-foreground"
        )}
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to equipment
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
            <div className="relative aspect-[16/9] bg-muted">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt={equipment.name}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <Package className="size-12" aria-hidden="true" />
                </div>
              )}

              <div className="absolute top-4 left-4">
                <EquipmentAvailabilityBadge available={available} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{equipment.category}</Badge>
              <EquipmentStatusBadge
                status={equipment.status}
                label={getStatusLabel(equipment.status, "verification")}
              />
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {equipment.name}
            </h1>

            {(equipment.brand || equipment.model) && (
              <p className="mt-1 text-sm text-muted-foreground">
                {[equipment.brand, equipment.model].filter(Boolean).join(" • ")}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                {equipment.location || "Location not specified"}
              </span>
              {companyName && (
                <span>
                  Listed by{" "}
                  <span className="font-medium text-foreground">
                    {companyName}
                  </span>
                </span>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <DetailStat
                label="Rental Rate"
                value={`৳${Number(equipment.price).toLocaleString()} / ${equipment.rentalType.toLowerCase()}`}
              />
              <DetailStat
                label="Condition"
                value={equipment.condition || "Good"}
              />
              <DetailStat
                label="Available"
                value={`${equipment.quantity} unit(s)`}
              />
              <DetailStat label="Brand" value={equipment.brand || "—"} />
            </div>

            <div className="mt-6">
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Description
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                {equipment.description || "No description provided."}
              </p>
            </div>

            {equipment.terms && (
              <div className="mt-6">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Rental Terms &amp; Conditions
                </h2>
                <p className="mt-1.5 rounded-xl border bg-muted/30 p-3 text-sm text-muted-foreground">
                  {equipment.terms}
                </p>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <EquipmentBookingCard
            equipment={equipment}
            userRole={session.user.role}
          />
        </aside>
      </div>
    </div>
  )
}
