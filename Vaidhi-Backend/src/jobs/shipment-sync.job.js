const cron = require("node-cron");
const { fshipConfig, isFshipConfigured } = require("../config/fship.config");
const { syncAllOpenShipments } = require("../services/shipping.service");

let task = null;

function startShipmentSync() {
  if (task) return task;
  if (!isFshipConfigured()) {
    console.log("FShip sync skipped: FShip is not configured.");
    return null;
  }
  const minutes = Math.max(5, Number(fshipConfig().syncIntervalMinutes || 30));
  const expression = `*/${minutes} * * * *`;
  task = cron.schedule(expression, async () => {
    try {
      const result = await syncAllOpenShipments();
      if (result.total > 0) {
        console.log(
          `FShip sync: ${result.synced}/${result.total} open shipments updated.`,
        );
      }
    } catch (error) {
      console.error("FShip sync job failed:", error.message || error);
    }
  });
  console.log(`FShip shipment sync scheduled every ${minutes} minutes.`);
  return task;
}

function stopShipmentSync() {
  if (task) {
    task.stop();
    task = null;
  }
}

module.exports = { startShipmentSync, stopShipmentSync };
