import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const partyLedgerRouter = Router();
partyLedgerRouter.use(requireAuth);

// Mirrors PartyLedger.cs's PartywiseChallanDateGet(): prefills the "From Date" with this party's earliest/relevant chalan date.
partyLedgerRouter.get("/default-from-date/:partyId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "PartywiseChallanDateGet"($1)', [Number(req.params.partyId)]);
    res.json(result.rows[0] ?? null);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PartyLedger.cs's bgWorker_DoWork(): RepNewDailyLedger(@PartyID, @FromDate, @ToDate).
// Columns: SerialNo, ReturnDate, ItemName, Description, Qty, BakiQty, BakiDays, Rate, Amount, Outstanding.
partyLedgerRouter.get("/", async (req, res) => {
  const { partyId, fromDate, toDate } = req.query as { partyId?: string; fromDate?: string; toDate?: string };
  if (!partyId) return res.status(400).json({ message: "Enter Valid Party Name" });

  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "RepNewDailyLedger"($1, $2, $3)', [
      Number(partyId),
      fromDate ? new Date(fromDate) : new Date(),
      toDate ? new Date(toDate) : new Date(),
    ]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
