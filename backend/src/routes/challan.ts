import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const challanRouter = Router();
challanRouter.use(requireAuth);

function chalanTimeNow(): number {
  // Mirrors Challan.cs: @ChalanTime = DateTime.Now formatted as "hh.mm" (a decimal, not a real time type).
  const now = new Date();
  return Number(`${now.getHours()}.${String(now.getMinutes()).padStart(2, "0")}`);
}

// Mirrors Challan.cs's GenerateChallanNo(): preview-only, not reserved until actual insert.
challanRouter.get("/next-number", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "GenerateChalanNo"($1, $2) AS result', [
      req.session!.yearId,
      req.session!.companyId,
    ]);
    res.json({ nextChallanNo: Number(result.rows[0].result) });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.cs's GetChallan(): ChalanMasterDetail(@ChalanNo, @CompanyID, @YearID).
challanRouter.get("/by-number/:challanNo", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "ChalanMasterDetail"($1, $2, $3)', [
      Number(req.params.challanNo),
      req.session!.yearId,
      req.session!.companyId,
    ]);
    res.json(result.rows[0] ?? null);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.cs's F3 browse panel: ViewChalanDetail(@PartyID).
challanRouter.get("/by-party/:partyId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "ViewChalanDetail"($1)', [Number(req.params.partyId)]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.cs's detail grid refresh: ChalanDetailGet(@ChalanID).
// Columns: ChalanDetailID, ItemID, ItemName, Size, Qty, Rate, Total, ReturnQty, LeftQty, LastChalanDate.
challanRouter.get("/:challanId/details", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "ChalanDetailGet"($1)', [Number(req.params.challanId)]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

type ChallanHeaderBody = {
  challanNo?: number;
  challanDate?: string;
  partyId?: number;
  siteAddress?: string;
  chequeNo?: string;
  deposit?: string;
};

// Mirrors Challan.SaveData() insert path: ChalanMasterInsert(...). Returns the new ChalanID.
challanRouter.post("/", async (req, res) => {
  const { challanNo, challanDate, partyId, siteAddress, chequeNo, deposit } = req.body as ChallanHeaderBody;
  // Mirrors ValidData() (partial — party/item/qty checks happen on the detail-line save, not here).
  if (!challanNo) return res.status(400).json({ message: "Enter Challan No." });
  if (!partyId) return res.status(400).json({ message: "Enter Valid Party Name" });

  try {
    const pool = getPool();
    const result = await pool.query('SELECT "ChalanMasterInsert"($1, $2, $3, $4, $5, $6, $7, $8, $9) AS result', [
      challanNo,
      challanDate ? new Date(challanDate) : new Date(),
      chalanTimeNow(),
      partyId,
      siteAddress ?? "",
      chequeNo ?? "",
      deposit ? Number(deposit) : 0,
      req.session!.companyId,
      req.session!.yearId,
    ]);
    res.json({ challanId: Number(result.rows[0].result) });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.SaveData() update path: ChalanMasterUpdate(...).
// NOTE (replicated bug): the original sends the Challan Number text as @SiteAddress instead of the actual
// site address on update — a copy-paste bug in the desktop app. Kept as-is per plan (not fixed).
challanRouter.put("/:challanId", async (req, res) => {
  const { challanNo, challanDate, partyId, chequeNo, deposit } = req.body as ChallanHeaderBody;
  if (!partyId) return res.status(400).json({ message: "Enter Valid Party Name" });

  try {
    const pool = getPool();
    await pool.query('SELECT "ChalanMasterUpdate"($1, $2, $3, $4, $5, $6, $7, $8, $9)', [
      Number(req.params.challanId),
      challanDate ? new Date(challanDate) : new Date(),
      chalanTimeNow(),
      partyId,
      String(challanNo ?? ""), // replicated bug, see note above
      chequeNo ?? "",
      deposit ? Number(deposit) : 0,
      req.session!.companyId,
      req.session!.yearId,
    ]);
    res.json({ message: "Challan Updated" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.DeleteChallan(): ChalanMasterDelete(@ChalanID).
challanRouter.delete("/:challanId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "ChalanMasterDelete"($1) AS result', [Number(req.params.challanId)]);
    if (Number(result.rows[0].result) > 0) {
      res.json({ message: "Challan Deleted Successfully" });
    } else {
      res.status(409).json({ message: "Challan could not be deleted." });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

type ChallanDetailBody = { itemId?: number; qty?: number; rate?: string };

// Mirrors Challan.SaveDetail() new-line path: ChalanDetailInsert(@ChalanID, @ItemID, @Qty, @Rate, @Total).
challanRouter.post("/:challanId/details", async (req, res) => {
  const { itemId, qty, rate } = req.body as ChallanDetailBody;
  // Mirrors ValidData(): Item/Qty checks.
  if (!itemId) return res.status(400).json({ message: "Enter Valid Item Name" });
  if (!qty) return res.status(400).json({ message: "Enter Valid Qty" });

  const total = Number(qty) * Number(rate ?? 0);
  try {
    const pool = getPool();
    await pool.query('SELECT "ChalanDetailInsert"($1, $2, $3, $4, $5)', [
      Number(req.params.challanId),
      itemId,
      qty,
      Number(rate ?? 0),
      total,
    ]);
    res.json({ message: "Line added" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.SaveDetail() edit-line path: ChalanDetailUpdate(...).
challanRouter.put("/:challanId/details/:detailId", async (req, res) => {
  const { itemId, qty, rate } = req.body as ChallanDetailBody;
  if (!itemId) return res.status(400).json({ message: "Enter Valid Item Name" });
  if (!qty) return res.status(400).json({ message: "Enter Valid Qty" });

  const total = Number(qty) * Number(rate ?? 0);
  try {
    const pool = getPool();
    await pool.query('SELECT "ChalanDetailUpdate"($1, $2, $3, $4, $5, $6)', [
      Number(req.params.detailId),
      Number(req.params.challanId),
      itemId,
      qty,
      Number(rate ?? 0),
      total,
    ]);
    res.json({ message: "Line updated" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan's Delete-key handler on the detail grid: ChalanDetailDelete(@ChalanDetailID).
// Returns 0 (blocked, e.g. already partially returned) => "You can't delete this item."
challanRouter.delete("/details/:detailId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "ChalanDetailDelete"($1) AS result', [Number(req.params.detailId)]);
    if (Number(result.rows[0].result) === 0) {
      res.status(409).json({ message: "You can't delete this item." });
    } else {
      res.json({ message: "Line deleted" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
