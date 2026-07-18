import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const khatavahiRouter = Router();
khatavahiRouter.use(requireAuth);

// Mirrors KhatavahiDescription.cs's Reset(): GetKhatavahiDescription() — no parameters, no year/company
// scoping at all (matches the original: these ledger notes are global, not scoped by financial year).
khatavahiRouter.get("/", async (_req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "GetKhatavahiDescription"()');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

type KhatavahiBody = { partyId?: number; description?: string; qty?: number; amount?: string; date?: string };

// Mirrors KhatavahiDescription.SaveData() insert path. Note: no @YearID/@CompanyID params exist on this proc.
khatavahiRouter.post("/", async (req, res) => {
  const { partyId, description, qty, amount, date } = req.body as KhatavahiBody;
  // Mirrors ValidData() exact order.
  if (!partyId) return res.status(400).json({ message: "Enter Valid Party Name" });
  if (!qty) return res.status(400).json({ message: "Enter Qty" });
  if (!amount) return res.status(400).json({ message: "Enter Amount" });

  try {
    const pool = getPool();
    await pool.query('SELECT "KhatavahiDescriptionInsert"($1, $2, $3, $4, $5)', [
      description ?? "",
      qty,
      Number(amount),
      date ? new Date(date) : new Date(),
      partyId,
    ]);
    res.json({ message: "Khatavahi Description Detail Inserted" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors KhatavahiDescription.SaveData() update path.
// NOTE (replicated bug): the original's success message literally says "Party Deposit Detail Updated"
// (copy-paste leftover from PartyDeposit.cs) — kept as-is here too, per plan.
khatavahiRouter.put("/:descriptionId", async (req, res) => {
  const { partyId, description, qty, amount, date } = req.body as KhatavahiBody;
  if (!partyId) return res.status(400).json({ message: "Enter Valid Party Name" });
  if (!qty) return res.status(400).json({ message: "Enter Qty" });
  if (!amount) return res.status(400).json({ message: "Enter Amount" });

  try {
    const pool = getPool();
    await pool.query('SELECT "KhatavahiDescriptionUpdate"($1, $2, $3, $4, $5, $6)', [
      description ?? "",
      qty,
      Number(amount),
      date ? new Date(date) : new Date(),
      Number(req.params.descriptionId),
      partyId,
    ]);
    res.json({ message: "Party Deposit Detail Updated" }); // replicated bug, see note above
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors KhatavahiDescription's Delete-key handler: KhatavahiDescriptionDelete(@DescrptionID) — no
// confirmation dialog in the original, and the return value is never checked. Matches that.
khatavahiRouter.delete("/:descriptionId", async (req, res) => {
  try {
    const pool = getPool();
    await pool.query('SELECT "KhatavahiDescriptionDelete"($1)', [Number(req.params.descriptionId)]);
    res.json({ message: "Khatavahi Description Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
