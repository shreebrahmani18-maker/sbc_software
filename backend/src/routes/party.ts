import { Router } from "express";
import { getPool } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const partyRouter = Router();
partyRouter.use(requireAuth);

// Mirrors PartyMaster.cs's FindParty()/bgWorker full-list load: dbo.PartyMasterDetail(@Partyname).
partyRouter.get("/", async (req, res) => {
  const search = (req.query.search as string) ?? "";
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "PartyMasterDetail"($1)', [search]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PartyMaster.SaveData() insert path: PartyMasterInsert(...).
// NOTE (replicated bug): @IDProofType is populated from the "Defence No." value, not "ID Proof Type" — matches original.
partyRouter.post("/", async (req, res) => {
  const { partyName, address, mobileNo1, mobileNo2, identityNo, identityName, idProofType, defenceNo } =
    req.body as Record<string, string | undefined>;

  // Mirrors ValidData() exact order.
  if (!partyName) return res.status(400).json({ message: "Enter Party Name" });
  if (!mobileNo1) return res.status(400).json({ message: "Enter Mobile No. 1" });
  if (mobileNo1.length < 10) return res.status(400).json({ message: "Enter Valid Mobile No. 1" });
  if (mobileNo2 && mobileNo2.length < 10) return res.status(400).json({ message: "Enter Valid Mobile No. 2" });

  try {
    const pool = getPool();
    const result = await pool.query(
      'SELECT "PartyMasterInsert"($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) AS result',
      [
        partyName,
        address ?? "",
        mobileNo1,
        mobileNo2 ?? "",
        identityNo ?? "",
        identityName ?? "",
        defenceNo ?? "", // replicated bug, see note above
        defenceNo ?? "",
        req.session!.companyId,
        "",
      ]
    );
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Party Inserted Successfully", partyId: scalar });
    } else {
      res.status(409).json({ message: "Party Already Exists" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PartyMaster.SaveData() update path: PartyMasterUpdate(...).
partyRouter.put("/:partyId", async (req, res) => {
  const {
    partyName,
    address,
    mobileNo1,
    editedMobileNo1,
    mobileNo2,
    identityNo,
    identityName,
    idProofType,
    defenceNo,
  } = req.body as Record<string, string | undefined>;

  if (!partyName) return res.status(400).json({ message: "Enter Party Name" });
  if (!mobileNo1) return res.status(400).json({ message: "Enter Mobile No. 1" });
  if (mobileNo1.length < 10) return res.status(400).json({ message: "Enter Valid Mobile No. 1" });
  if (mobileNo2 && mobileNo2.length < 10) return res.status(400).json({ message: "Enter Valid Mobile No. 2" });

  try {
    const pool = getPool();
    const result = await pool.query(
      'SELECT "PartyMasterUpdate"($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) AS result',
      [
        Number(req.params.partyId),
        partyName,
        address ?? "",
        mobileNo1,
        editedMobileNo1 ?? mobileNo1,
        mobileNo2 ?? "",
        identityNo ?? "",
        identityName ?? "",
        defenceNo ?? "", // replicated bug, see note above
        defenceNo ?? "",
        req.session!.companyId,
        "",
      ]
    );
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Party Updated Successfully" });
    } else {
      // Mirrors original: PartyMasterUpdate's failure path shows no message at all in the desktop app.
      // Keeping this silent-success-only behavior would be confusing over HTTP, so we surface it as an error;
      // frontend may choose to ignore/log it to match the original's silence.
      res.status(409).json({ message: "" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors PartyMaster.DeleteData(): PartyMasterDelete(@PartyID). <=0 => "Party is already used." (referential guard).
partyRouter.delete("/:partyId", async (req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT "PartyMasterDelete"($1) AS result', [Number(req.params.partyId)]);
    const scalar = Number(result.rows[0].result);
    if (scalar > 0) {
      res.json({ message: "Party Deleted Successfully" });
    } else {
      res.status(409).json({ message: "Party is already used." });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
