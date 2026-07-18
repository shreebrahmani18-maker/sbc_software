import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const challanReturnRouter = Router();
challanReturnRouter.use(requireAuth);

// Mirrors ChallanReturn.cs's return-history grid: ChalanDetailForReturn(@ChalanID).
challanReturnRouter.get("/chalan/:chalanId/history", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "ChalanDetailForReturn"($1)', [Number(req.params.chalanId)]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

type ReturnBody = {
  chalanId?: number;
  chalanDetailId?: number;
  returnQty?: number;
  returnDate?: string;
  rate?: number;
  leftQty?: number; // pre-return outstanding qty for this line (from ChalanDetailGet's LeftQty column)
  lastChalanDate?: string; // from ChalanDetailGet's LastChalanDate column
  cleaningCharge?: number;
};

// Mirrors ChallanReturn.SaveData(): ChalanReturnDetailInsert(...).
// Computes TotalDays and TotalRent using the EXACT original formula:
//   TotalDays  = (ReturnDate - LastChalanDate).days + 1
//   TotalRent  = Rate * LeftQty(pre-return outstanding qty) * TotalDays + CleaningCharge
// Confirmed with the business: the multiplier is the FULL outstanding qty, not the qty being returned now.
challanReturnRouter.post("/", async (req, res) => {
  const { chalanId, chalanDetailId, returnQty, returnDate, rate, leftQty, lastChalanDate, cleaningCharge } =
    req.body as ReturnBody;

  // Mirrors ValidData() exact order.
  if (!chalanDetailId) return res.status(400).json({ message: "Enter Valid Item Name" });
  if (leftQty == null) return res.status(400).json({ message: "Enter Valid Qty" });
  if (!returnQty || returnQty > leftQty) return res.status(400).json({ message: "Enter Valid Return Qty" });

  const returnDateObj = returnDate ? new Date(returnDate) : new Date();
  const lastChalanDateObj = lastChalanDate ? new Date(lastChalanDate) : returnDateObj;
  const totalDays = Math.round((returnDateObj.getTime() - lastChalanDateObj.getTime()) / 86400000) + 1;
  const totalRent = Number(rate ?? 0) * Number(leftQty) * totalDays + Number(cleaningCharge ?? 0);

  try {
    const pool = getPool();
    await pool.query('SELECT "ChalanReturnDetailInsert"($1, $2, $3, $4, $5, $6, $7, $8, $9)', [
      chalanId,
      chalanDetailId,
      returnQty,
      returnDateObj,
      totalRent,
      totalDays,
      Number(cleaningCharge ?? 0),
      req.session!.yearId,
      leftQty,
    ]);
    res.json({
      message: "Return Saved Successfully",
      totalDays,
      totalRent,
    });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors ChallanReturn's Delete-key handler on the return-history grid: ChallanReturnDetailDelete(@ChallanReturnID).
// NOTE: the original has no confirmation dialog for this delete — matches (no confirm required here).
challanReturnRouter.delete("/:challanReturnId", async (req, res) => {
  try {
    const pool = getPool();
    await pool.query('SELECT "ChallanReturnDetailDelete"($1)', [Number(req.params.challanReturnId)]);
    res.json({ message: "Return Deleted" });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
