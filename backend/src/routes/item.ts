import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const itemRouter = Router();
itemRouter.use(requireAuth);

// Mirrors ItemMaster.cs's FindItem()/bgWorker full-list load: dbo.ItemMasterDetail(@ItemName).
// Empty search = full catalog (used for the browse grid), non-empty = server-side partial match.
itemRouter.get("/", async (req, res) => {
  const search = (req.query.search as string) ?? "";
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "ItemMasterDetail"($1)', [search]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors ItemMaster.SaveData() insert path: ItemMasterInsert(@SizeID, @ItemName, @Rate, @ItemStock, @CompanyID).
itemRouter.post("/", async (req, res) => {
  const { itemName, sizeId, rate, stock } = req.body as {
    itemName?: string;
    sizeId?: number;
    rate?: string;
    stock?: string;
  };
  // Mirrors ValidData(): checks in exact order.
  if (!itemName) return res.status(400).json({ message: "Enter Item Name" });
  if (!sizeId) return res.status(400).json({ message: "Select Valid Size" });
  if (!rate) return res.status(400).json({ message: "Enter Rate" });

  try {
    const pool = getPool();
    const result = await pool.query('SELECT "ItemMasterInsert"($1, $2, $3, $4, $5) AS result', [
      sizeId,
      itemName,
      Number(rate),
      stock ? Number(stock) : 0,
      req.session!.companyId,
    ]);
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Item Inserted Successfully", itemId: scalar });
    } else {
      res.status(409).json({ message: "Item Already Exists" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors ItemMaster.SaveData() update path: ItemMasterUpdate(@ItemID, @SizeID, @EditedSizeID, @ItemName, @EditedItemName, @Rate, @ItemStock, @CompanyID).
itemRouter.put("/:itemId", async (req, res) => {
  const { itemName, sizeId, editedSizeId, editedItemName, rate, stock } = req.body as {
    itemName?: string;
    sizeId?: number;
    editedSizeId?: number;
    editedItemName?: string;
    rate?: string;
    stock?: string;
  };
  if (!itemName) return res.status(400).json({ message: "Enter Item Name" });
  if (!sizeId) return res.status(400).json({ message: "Select Valid Size" });
  if (!rate) return res.status(400).json({ message: "Enter Rate" });

  try {
    const pool = getPool();
    const result = await pool.query('SELECT "ItemMasterUpdate"($1, $2, $3, $4, $5, $6, $7, $8) AS result', [
      Number(req.params.itemId),
      sizeId,
      editedSizeId ?? sizeId,
      itemName,
      editedItemName ?? itemName,
      Number(rate),
      stock ? Number(stock) : 0,
      req.session!.companyId,
    ]);
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Item Updated Successfully" });
    } else {
      res.status(409).json({ message: "Item Already Exists" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors ItemMaster.DeleteData(): ItemMasterDelete(@ItemID). <=0 => "Item is already used." (referential guard).
itemRouter.delete("/:itemId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "ItemMasterDelete"($1) AS result', [Number(req.params.itemId)]);
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Item Deleted Successfully" });
    } else {
      res.status(409).json({ message: "Item is already used." });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
