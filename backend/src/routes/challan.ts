import { Router } from "express";
import { getPool, sql } from "../db/pool";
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input("YearID", sql.BigInt, req.session!.yearId)
      .input("CompanyID", sql.BigInt, req.session!.companyId)
      .execute("GenerateChalanNo");
    const scalar = Object.values(result.recordset?.[0] ?? {})[0] ?? result.returnValue;
    res.json({ nextChallanNo: scalar });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.cs's GetChallan(): ChalanMasterDetail(@ChalanNo, @CompanyID, @YearID).
challanRouter.get("/by-number/:challanNo", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ChalanNo", sql.BigInt, Number(req.params.challanNo))
      .input("YearID", sql.BigInt, req.session!.yearId)
      .input("CompanyID", sql.BigInt, req.session!.companyId)
      .execute("ChalanMasterDetail");
    res.json(result.recordset[0] ?? null);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.cs's F3 browse panel: ViewChalanDetail(@PartyID).
challanRouter.get("/by-party/:partyId", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("PartyID", sql.BigInt, Number(req.params.partyId))
      .execute("ViewChalanDetail");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.cs's detail grid refresh: ChalanDetailGet(@ChalanID).
// Columns: ChalanDetailID, ItemID, ItemName, Size, Qty, Rate, Total, ReturnQty, LeftQty, LastChalanDate.
challanRouter.get("/:challanId/details", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ChalanID", sql.BigInt, Number(req.params.challanId))
      .execute("ChalanDetailGet");
    res.json(result.recordset);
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
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ChalanNo", sql.Int, challanNo)
      .input("ChalanDate", sql.DateTime, challanDate ? new Date(challanDate) : new Date())
      .input("ChalanTime", sql.Decimal(10, 2), chalanTimeNow())
      .input("PartyID", sql.BigInt, partyId)
      .input("SiteAddress", sql.NVarChar, siteAddress ?? "")
      .input("ChequeNo", sql.NVarChar, chequeNo ?? "")
      .input("DepositeAmount", sql.Decimal(18, 2), deposit ? Number(deposit) : 0)
      .input("CompanyID", sql.BigInt, req.session!.companyId)
      .input("YearID", sql.BigInt, req.session!.yearId)
      .execute("ChalanMasterInsert");
    const scalar = Object.values(result.recordset?.[0] ?? {})[0] ?? result.returnValue;
    res.json({ challanId: scalar });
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
    const pool = await getPool();
    await pool
      .request()
      .input("ChalanID", sql.BigInt, Number(req.params.challanId))
      .input("ChalanDate", sql.DateTime, challanDate ? new Date(challanDate) : new Date())
      .input("ChalanTime", sql.Decimal(10, 2), chalanTimeNow())
      .input("PartyID", sql.BigInt, partyId)
      .input("SiteAddress", sql.NVarChar, String(challanNo ?? "")) // replicated bug, see note above
      .input("ChequeNo", sql.NVarChar, chequeNo ?? "")
      .input("DepositeAmount", sql.Decimal(18, 2), deposit ? Number(deposit) : 0)
      .input("CompanyID", sql.BigInt, req.session!.companyId)
      .input("YearID", sql.BigInt, req.session!.yearId)
      .execute("ChalanMasterUpdate");
    res.json({ message: "Challan Updated" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan.DeleteChallan(): ChalanMasterDelete(@ChalanID).
challanRouter.delete("/:challanId", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ChalanID", sql.BigInt, Number(req.params.challanId))
      .execute("ChalanMasterDelete");
    const totalRowsAffected = (result.rowsAffected ?? []).reduce((sum, n) => sum + n, 0);
    if (totalRowsAffected > 0) {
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
    const pool = await getPool();
    await pool
      .request()
      .input("ChalanID", sql.BigInt, Number(req.params.challanId))
      .input("ItemID", sql.BigInt, itemId)
      .input("Qty", sql.Int, qty)
      .input("Rate", sql.Decimal(18, 2), Number(rate ?? 0))
      .input("Total", sql.Decimal(18, 2), total)
      .execute("ChalanDetailInsert");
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
    const pool = await getPool();
    await pool
      .request()
      .input("ChalanDetailID", sql.BigInt, Number(req.params.detailId))
      .input("ChalanID", sql.BigInt, Number(req.params.challanId))
      .input("ItemID", sql.BigInt, itemId)
      .input("Qty", sql.Int, qty)
      .input("Rate", sql.Decimal(18, 2), Number(rate ?? 0))
      .input("Total", sql.Decimal(18, 2), total)
      .execute("ChalanDetailUpdate");
    res.json({ message: "Line updated" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Challan's Delete-key handler on the detail grid: ChalanDetailDelete(@ChalanDetailID).
// Returns 0 (blocked, e.g. already partially returned) => "You can't delete this item."
challanRouter.delete("/details/:detailId", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ChalanDetailID", sql.BigInt, Number(req.params.detailId))
      .execute("ChalanDetailDelete");
    const scalar = Number(Object.values(result.recordset?.[0] ?? {})[0] ?? result.returnValue);
    if (scalar === 0) {
      res.status(409).json({ message: "You can't delete this item." });
    } else {
      res.json({ message: "Line deleted" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
