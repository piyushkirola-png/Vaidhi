function trackingRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    orderId: row.order_id,
    waybill: row.waybill,
    eventDatetime: row.event_datetime,
    status: row.status,
    remark: row.remark,
    location: row.location,
    shipmentJourney: row.shipment_journey,
  };
}

module.exports = { trackingRow };