import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const plateSizeRouter = Router();
plateSizeRouter.use(requireAuth);

// Mirrors PlateSizeMaster.cs's FindSize()/Reset(): dbo.SizeMasterGet(@CompanyID), sorted desc by Size.
plateSizeRouter.get("/", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "SizeMasterGet"($1)', [req.session!.companyId]);
    const rows = result.rows.sort((a, b) => (a.Size < b.Size ? 1 : -1));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PlateSizeMaster.SaveData() insert path: SizeMasterInsert(@Size, @CompanyID).
// Return value: >0 success (new SizeID), <=0 => "Plate Size Already Exists".
plateSizeRouter.post("/", async (req, res) => {
  const { size } = req.body as { size?: string };
  if (!size) {
    // Mirrors ValidData(): "Enter Plate Size"
    return res.status(400).json({ message: "Enter Plate Size" });
  }
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "SizeMasterInsert"($1, $2) AS result', [size, req.session!.companyId]);
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Plate Size Inserted Successfully", sizeId: scalar });
    } else {
      res.status(409).json({ message: "Plate Size Already Exists" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PlateSizeMaster.SaveData() update path: SizeMasterUpdate(@SizeID, @Size, @EditedSize, @CompanyID).
plateSizeRouter.put("/:sizeId", async (req, res) => {
  const { size, editedSize } = req.body as { size?: string; editedSize?: string };
  if (!size) {
    return res.status(400).json({ message: "Enter Plate Size" });
  }
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "SizeMasterUpdate"($1, $2, $3, $4) AS result', [
      Number(req.params.sizeId),
      size,
      editedSize ?? size,
      req.session!.companyId,
    ]);
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Plate Size Updated Successfully" });
    } else {
      res.status(409).json({ message: "Plate Size Already Exists" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PlateSizeMaster.DeleteData(): SizeMasterDelete(@SizeID). <=0 => referential guard ("already used").
plateSizeRouter.delete("/:sizeId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "SizeMasterDelete"($1) AS result', [Number(req.params.sizeId)]);
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Plate Size Deleted Successfully" });
    } else {
      res.status(409).json({ message: "Plate Size is already used." });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
