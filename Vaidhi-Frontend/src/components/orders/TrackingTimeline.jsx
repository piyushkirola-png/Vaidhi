"use client";
import { CheckCircle2, MapPin, RefreshCw, Truck } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { formatDate } from "@/utils/helpers";

export default function TrackingTimeline({
  tracking,
  loading = false,
  onRefresh,
}) {
  const scans = tracking?.tracking || [];
  const status = tracking?.shippingStatus;
  const waybill = tracking?.waybill;
  const courier = tracking?.courierName;
  const lastSynced = tracking?.trackingLastSyncedAt;

  return (
    <section className="rounded-3xl border border-emerald/10 bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl text-emerald">
            <Truck className="h-5 w-5 text-gold" /> Shipment tracking
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {waybill ? `AWB: ${waybill}` : "Waybill not assigned yet"}
            {courier ? ` · ${courier}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {status && (
            <Badge className="bg-emerald/10 text-emerald">{status}</Badge>
          )}
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              loading={loading}
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
          )}
        </div>
      </div>

      {tracking?.shippingRemark && (
        <p className="mt-4 rounded-xl bg-cream p-3 text-sm text-emerald">
          {tracking.shippingRemark}
          {tracking.shippingLocation ? ` — ${tracking.shippingLocation}` : ""}
        </p>
      )}

      {scans.length === 0 ? (
        <p className="mt-5 text-sm text-slate-500">
          {waybill
            ? "No scans yet. Tracking updates as your parcel moves."
            : "Tracking will appear once the shipment is created."}
        </p>
      ) : (
        <ol className="mt-6 space-y-4">
          {scans.map((scan, index) => {
            const isLatest = index === 0;
            return (
              <li key={scan.id || `${scan.eventDatetime}-${index}`} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid h-7 w-7 place-items-center rounded-full ${isLatest ? "bg-emerald text-white" : "bg-cream text-emerald"}`}
                  >
                    {isLatest ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5" />
                    )}
                  </span>
                  {index < scans.length - 1 && (
                    <span className="mt-1 h-full w-px flex-1 bg-emerald/15" />
                  )}
                </div>
                <div className="pb-4">
                  <p className="text-sm font-semibold text-emerald">
                    {scan.status || "Update"}
                  </p>
                  {scan.remark && (
                    <p className="text-xs text-slate-600">{scan.remark}</p>
                  )}
                  {scan.location && (
                    <p className="text-xs text-slate-400">{scan.location}</p>
                  )}
                  {scan.eventDatetime && (
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatDate(scan.eventDatetime)}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {lastSynced && (
        <p className="mt-4 text-[11px] text-slate-400">
          Last updated {formatDate(lastSynced)}
        </p>
      )}
    </section>
  );
}