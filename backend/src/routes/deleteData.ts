import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const deleteDataRouter = Router();
deleteDataRouter.use(requireAuth);

// Mirrors DeleteData.cs's DeletePartyData(): PartyAllDataDelete(@PartyID) — ONLY @PartyID, no @YearID/@CompanyID.
// This means it wipes the party's data across ALL years/companies, not just the current one — a genuinely
// dangerous, unscoped operation in the original app. Kept as-is per plan; the frontend enforces the same
// double-confirmation the desktop app requires before calling this.
deleteDataRouter.delete("/party/:partyId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "PartyAllDataDelete"($1) AS result', [Number(req.params.partyId)]);
    if (Number(result.rows[0].result) > 0) {
      res.json({ message: "All Data Deleted Successfully" });
    } else {
      // Mirrors the original: 0 rows affected -> no message shown at all (silent no-op).
      res.json({ message: "" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
