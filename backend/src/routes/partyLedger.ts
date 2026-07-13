import { Router } from "express";
import { getPool, sql } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const partyLedgerRouter = Router();
partyLedgerRouter.use(requireAuth);

// Mirrors PartyLedger.cs's PartywiseChallanDateGet(): prefills the "From Date" with this party's earliest/relevant chalan date.
partyLedgerRouter.get("/default-from-date/:partyId", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("PartyID", sql.BigInt, Number(req.params.partyId))
      .execute("PartywiseChallanDateGet");
    res.json(result.recordset[0] ?? null);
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input("PartyID", sql.BigInt, Number(partyId))
      .input("FromDate", sql.DateTime, fromDate ? new Date(fromDate) : new Date())
      .input("ToDate", sql.DateTime, toDate ? new Date(toDate) : new Date())
      .execute("RepNewDailyLedger");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
