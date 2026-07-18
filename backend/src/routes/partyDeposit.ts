import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const partyDepositRouter = Router();
partyDepositRouter.use(requireAuth);

// Mirrors PartyDeposit.cs's Reset(): PartyDepositeGet() with NO parameters — returns ALL deposits
// (across all parties/years), including ones sourced from ChalanMaster.DepositeAmount (IsChalan=true).
// Filtering by party happens client-side in the original (DataView.RowFilter), so we return everything here too.
partyDepositRouter.get("/", async (_req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "PartyDepositeGet"()');
    res.json(result.rows);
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
    const pool = getPool();
    await pool.query('SELECT "PartyDepositeInsert"($1, $2, $3, $4, $5, $6, $7)', [
      Number(deposit),
      depositDate ? new Date(depositDate) : new Date(),
      req.session!.yearId,
      req.session!.companyId,
      partyId,
      false,
      0,
    ]);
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
    const pool = getPool();
    await pool.query('SELECT "PartyDepositeDelete"($1)', [Number(req.params.partyDepositeId)]);
    res.json({ message: "Deposit Deleted" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
