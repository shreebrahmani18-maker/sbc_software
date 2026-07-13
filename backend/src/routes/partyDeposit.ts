import { Router } from "express";
import { getPool, sql } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const partyDepositRouter = Router();
partyDepositRouter.use(requireAuth);

// Mirrors PartyDeposit.cs's Reset(): PartyDepositeGet() with NO parameters — returns ALL deposits
// (across all parties/years), including ones sourced from ChalanMaster.DepositeAmount (IsChalan=true).
// Filtering by party happens client-side in the original (DataView.RowFilter), so we return everything here too.
partyDepositRouter.get("/", async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().execute("PartyDepositeGet");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PartyDeposit.SaveData(): PartyDepositeInsert(...). Always IsChalan=false, ChalanID=0 from this screen.
partyDepositRouter.post("/", async (req, res) => {
  const { partyId, deposit, depositDate } = req.body as { partyId?: number; deposit?: string; depositDate?: string };

  // Mirrors ValidData() exact order.
  if (!partyId) return res.status(400).json({ message: "Enter Valid Party Name" });
  if (!deposit) return res.status(400).json({ message: "Enter Deposit" });

  try {
    const pool = await getPool();
    await pool
      .request()
      .input("Deposite", sql.Decimal(18, 2), Number(deposit))
      .input("DepositeDate", sql.DateTime, depositDate ? new Date(depositDate) : new Date())
      .input("YearID", sql.BigInt, req.session!.yearId)
      .input("CompanyID", sql.BigInt, req.session!.companyId)
      .input("PartyID", sql.BigInt, partyId)
      .input("IsChalan", sql.Bit, false)
      .input("ChalanID", sql.BigInt, 0)
      .execute("PartyDepositeInsert");
    res.json({ message: "Party Deposit Detail Inserted" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PartyDeposit's Delete-key handler: PartyDepositeDelete(@PartyDepositeID).
// NOTE: the original has a confirmation dialog here ("Do you want to delete this deposit?") — enforced on
// the frontend, not here — and does NOT check the return value before reporting success. Matches that.
partyDepositRouter.delete("/:partyDepositeId", async (req, res) => {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input("PartyDepositeID", sql.BigInt, Number(req.params.partyDepositeId))
      .execute("PartyDepositeDelete");
    res.json({ message: "Deposit Deleted" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
