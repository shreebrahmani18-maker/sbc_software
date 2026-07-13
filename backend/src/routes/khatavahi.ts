import { Router } from "express";
import { getPool, sql } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const khatavahiRouter = Router();
khatavahiRouter.use(requireAuth);

// Mirrors KhatavahiDescription.cs's Reset(): GetKhatavahiDescription() — no parameters, no year/company
// scoping at all (matches the original: these ledger notes are global, not scoped by financial year).
khatavahiRouter.get("/", async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().execute("GetKhatavahiDescription");
    res.json(result.recordset);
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
    const pool = await getPool();
    await pool
      .request()
      .input("KhatavahiDescription", sql.NVarChar, description ?? "")
      .input("Qty", sql.Int, qty)
      .input("Amount", sql.Decimal(18, 2), Number(amount))
      .input("DescriptionDate", sql.DateTime, date ? new Date(date) : new Date())
      .input("PartyID", sql.BigInt, partyId)
      .execute("KhatavahiDescriptionInsert");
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
    const pool = await getPool();
    await pool
      .request()
      .input("KhatavahiDescription", sql.NVarChar, description ?? "")
      .input("Qty", sql.Int, qty)
      .input("Amount", sql.Decimal(18, 2), Number(amount))
      .input("DescriptionDate", sql.DateTime, date ? new Date(date) : new Date())
      .input("DescriptionID", sql.BigInt, Number(req.params.descriptionId))
      .input("PartyID", sql.BigInt, partyId)
      .execute("KhatavahiDescriptionUpdate");
    res.json({ message: "Party Deposit Detail Updated" }); // replicated bug, see note above
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors KhatavahiDescription's Delete-key handler: KhatavahiDescriptionDelete(@DescrptionID) — no
// confirmation dialog in the original, and the return value is never checked. Matches that.
khatavahiRouter.delete("/:descriptionId", async (req, res) => {
  try {
    const pool = await getPool();
    await pool
      .request()
      .input("DescrptionID", sql.BigInt, Number(req.params.descriptionId)) // sic: proc param is misspelled
      .execute("KhatavahiDescriptionDelete");
    res.json({ message: "Khatavahi Description Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
