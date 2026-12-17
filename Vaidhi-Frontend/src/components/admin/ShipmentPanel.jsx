"use client";
import { useCallback, useEffect, useState } from "react";
import { Package, Printer, RefreshCw, Truck, XCircle } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useApp } from "@/context/Providers";
import { shippingService } from "@/services/shippingService";
import { formatDate } from "@/utils/helpers";

export default function ShipmentPanel({ order, onUpdated }) {
  const { notify } = useApp();
  const [busy, setBusy] = useState("");
  const [tracking, setTracking] = useState(null);
  const [couriers, setCouriers] = useState([]);
  const [courierId, setCourierId] = useState("");

  const waybill = order?.waybill;
  const status = tracking?.shippingStatus || order?.shippingStatus;

  const loadTracking = useCallback(async () => {
    if (!order?.id) return;
    try {
      const result = await shippingService.tracking(order.id, false);
      setTracking(result);
    } catch {
      setTracking(null);
    }
  }, [order?.id]);

  useEffect(() => {
    void loadTracking();
  }, [loadTracking]);

  useEffect(() => {
    shippingService
      .adminCouriers()
      .then((res) => setCouriers(res?.couriers || []))
      .catch(() => setCouriers([]));
  }, []);

  async function run(label, fn) {
    setBusy(label);
    try {
      await fn();
      await loadTracking();
      onUpdated?.();
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Shipment action failed",
        "error",
      );
    } finally {
      setBusy("");
    }
  }

  async function createShipment() {
    await run("create", () =>
      shippingService.adminCreateShipment(
        order.id,
        courierId ? { courierId: Number(courierId) } : {},
      ),
    );
    notify("Shipment created");
  }

  async function registerPickup() {
    await run("pickup", () => shippingService.adminRegisterPickup(order.id));
    notify("Pickup registered");
  }

  async function refreshTracking() {
    await run("refresh", async () => {
      const result = await shippingService.adminRefreshTracking(order.id);
      setTracking(result);
    });
    notify("Tracking refreshed");
  }

  async function cancelShipment() {
    if (!window.confirm("Cancel this shipment with the courier?")) return;
    await run("cancel", () => shippingService.adminCancelShipment(order.id, ""));
    notify("Shipment cancelled");
  }

  async function printLabel() {
    setBusy("label");
    try {
      const result = await shippingService.adminLabel(order.id);
      window.open(
        `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(result?.label, null, 2))}`,
        "_blank",
      );
      notify("Label data opened — design as needed");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not fetch label",
        "error",
      );
    } finally {
      setBusy("");
    }
  }

  async function printPickupLabel() {
    setBusy("pickupLabel");
    try {
      const result = await shippingService.adminLabelByPickup(order.id);
      window.open(
        `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(result?.label, null, 2))}`,
        "_blank",
      );
      notify("Pickup label / manifest opened");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not fetch pickup label",
        "error",
      );
    } finally {
      setBusy("");
    }
  }

  async function reattempt() {
    const action = window.prompt(
      "Action (re-attempt, change-address, change-phone, rto):",
      "re-attempt",
    );
    if (!action) return;
    const date = window.prompt(
      "Reattempt date (ISO, e.g. 2026-12-20T11:00:00Z):",
      new Date(Date.now() + 86400000).toISOString(),
    );
    if (!date) return;
    await run("reattempt", () =>
      shippingService.adminReattempt(order.id, {
        action,
        reattempt_date: date,
        contact_name: order.customerName,
        complete_address: [
          order.shippingAddress?.houseNo,
          order.shippingAddress?.street,
          order.shippingAddress?.addressLine,
          order.shippingAddress?.city,
          order.shippingAddress?.state,
          order.shippingAddress?.pincode,
        ]
          .filter(Boolean)
          .join(", "),
        mobilenumber: order.customerPhone,
        remarks: "Reattempt delivery",
      }),
    );
    notify("Reattempt requested");
  }

  async function createReverse() {
    if (!window.confirm("Create a reverse pickup for this order?")) return;
    await run("reverse", () =>
      shippingService.adminReverse(order.id, { isQcRequired: false }),
    );
    notify("Reverse pickup created");
  }

  return (
    <section className="rounded-2xl border border-emerald/10 bg-white p-6">
      <h2 className="flex items-center gap-2 font-display text-xl text-emerald">
        <Truck className="h-5 w-5 text-gold" /> Shipment
      </h2>

      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <p>
          <span className="text-slate-400">AWB:</span>{" "}
          <span className="font-semibold text-emerald">{waybill || "—"}</span>
        </p>
        <p>
          <span className="text-slate-400">Courier:</span>{" "}
          {order.courierName || tracking?.courierName || "—"}
        </p>
        <p className="flex items-center gap-2">
          <span className="text-slate-400">Status:</span>
          {status ? (
            <Badge className="bg-emerald/10 text-emerald">{status}</Badge>
          ) : (
            "—"
          )}
        </p>
        {order.fshipOrderId && (
          <p className="text-xs text-slate-400">
            FShip order id: {order.fshipOrderId}
          </p>
        )}
        {order.fshipRouteCode && (
          <p className="text-xs text-slate-400">
            Route code: {order.fshipRouteCode}
          </p>
        )}
        {order.pickupRegisteredAt && (
          <p className="text-xs text-slate-400">
            Pickup registered {formatDate(order.pickupRegisteredAt)}
            {order.fshipPickupOrderId
              ? ` · ID ${order.fshipPickupOrderId}`
              : ""}
          </p>
        )}
        {tracking?.trackingLastSyncedAt && (
          <p className="text-xs text-slate-400">
            Last synced {formatDate(tracking.trackingLastSyncedAt)}
          </p>
        )}
      </div>

      {!waybill && (
        <div className="mt-4 space-y-2">
          {couriers.length > 0 && (
            <label className="block text-xs text-slate-500">
              Courier (optional — default cheapest)
              <select
                value={courierId}
                onChange={(e) => setCourierId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-emerald/15 bg-white px-3 py-2 text-sm text-ink"
              >
                <option value="">Auto (cheapest)</option>
                {couriers.map((c) => (
                  <option
                    key={c.courierId ?? c.id}
                    value={c.courierId ?? c.id}
                  >
                    {c.courierName ?? c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Button
            onClick={() => void createShipment()}
            loading={busy === "create"}
            className="w-full"
          >
            <Package className="h-4 w-4" /> Create shipment
          </Button>
        </div>
      )}

      {waybill && (
        <div className="mt-4 grid gap-2">
          {!order.pickupRegisteredAt && (
            <Button
              variant="outline"
              onClick={() => void registerPickup()}
              loading={busy === "pickup"}
            >
              <Truck className="h-4 w-4" /> Register pickup
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => void refreshTracking()}
            loading={busy === "refresh"}
          >
            <RefreshCw className="h-4 w-4" /> Refresh tracking
          </Button>
          <Button
            variant="outline"
            onClick={() => void printLabel()}
            loading={busy === "label"}
          >
            <Printer className="h-4 w-4" /> View label data
          </Button>
          {order.fshipPickupOrderId && (
            <Button
              variant="outline"
              onClick={() => void printPickupLabel()}
              loading={busy === "pickupLabel"}
            >
              <Printer className="h-4 w-4" /> Pickup label / manifest
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => void reattempt()}
            loading={busy === "reattempt"}
          >
            <RefreshCw className="h-4 w-4" /> Reattempt / RTO
          </Button>
          <Button
            variant="outline"
            onClick={() => void createReverse()}
            loading={busy === "reverse"}
          >
            <Package className="h-4 w-4" /> Create reverse pickup
          </Button>
          {!["delivered", "cancelled", "rto delivered"].includes(
            String(status || "").toLowerCase(),
          ) && (
            <Button
              variant="danger"
              onClick={() => void cancelShipment()}
              loading={busy === "cancel"}
            >
              <XCircle className="h-4 w-4" /> Cancel shipment
            </Button>
          )}
        </div>
      )}

      {tracking?.tracking?.length > 0 && (
        <div className="mt-5 space-y-2 border-t border-emerald/10 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Latest scans
          </p>
          {tracking.tracking.slice(0, 5).map((scan) => (
            <div key={scan.id} className="text-xs text-slate-600">
              <p className="font-medium text-emerald">{scan.status}</p>
              {scan.remark && <p>{scan.remark}</p>}
              {scan.location && (
                <p className="text-slate-400">{scan.location}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}