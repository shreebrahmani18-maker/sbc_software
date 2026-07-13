import { Router } from "express";
import { getPool, sql } from "../db/pool";
import { requireAuth } from "../middleware/auth";

export const companyRouter = Router();
companyRouter.use(requireAuth);

// Mirrors CompanyMaster.cs's FindCompany(): dbo.FillCompanyDetail(@CompanyName).
companyRouter.get("/", async (req, res) => {
  const search = (req.query.search as string) ?? "";
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("CompanyName", sql.NVarChar, search)
      .execute("FillCompanyDetail");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

type CompanyBody = {
  companyName?: string;
  address1?: string;
  address2?: string;
  address3?: string;
  pincode?: string;
  phoneNo?: string;
  mobileNo?: string;
  mobileNo1?: string;
  mobileNo2?: string;
  gstNo?: string;
  cstDate?: string;
  gstDate?: string;
  ownerName?: string;
};

function validate(body: CompanyBody): string | null {
  // Mirrors ValidData() exact order.
  if (!body.companyName) return "Enter Company Name";
  if (!body.address1) return "Enter Address 1";
  if (!body.address2) return "Enter Address 2";
  if (!body.address3) return "Enter Address 3";
  if (!body.pincode) return "Enter Pincode";
  if (body.mobileNo && body.mobileNo.length < 10) return "Enter Valid Mobile No.";
  if (body.gstNo && body.gstNo.length < 15) return "Enter Valid GST No.";
  return null;
}

// Mirrors CompanyMaster.SaveData() insert path: CompanyInsert(...).
// NOTE (replicated bug): both @CSTTinNo and @GSTTinNo are populated from the GST No. field — matches original.
companyRouter.post("/", async (req, res) => {
  const body = req.body as CompanyBody;
  const error = validate(body);
  if (error) return res.status(400).json({ message: error });

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("CompanyName", sql.NVarChar, body.companyName)
      .input("Address1", sql.NVarChar, body.address1)
      .input("Address2", sql.NVarChar, body.address2)
      .input("Address3", sql.NVarChar, body.address3)
      .input("Pincode", sql.NVarChar, body.pincode)
      .input("PhoneNumber", sql.NVarChar, body.phoneNo ?? "")
      .input("MobileNumber", sql.NVarChar, body.mobileNo ?? "")
      .input("MobileNumber1", sql.NVarChar, body.mobileNo1 ?? "")
      .input("MobileNumber2", sql.NVarChar, body.mobileNo2 ?? "")
      .input("CSTTinNo", sql.VarChar, body.gstNo ?? "") // replicated bug
      .input("CSTTinDate", sql.DateTime, body.cstDate ? new Date(body.cstDate) : new Date())
      .input("GSTTinNo", sql.VarChar, body.gstNo ?? "")
      .input("GSTTinDate", sql.DateTime, body.gstDate ? new Date(body.gstDate) : new Date())
      .input("OwnerName", sql.NVarChar, body.ownerName ?? "")
      .execute("CompanyInsert");
    const scalar = Number(Object.values(result.recordset?.[0] ?? {})[0] ?? result.returnValue);
    if (scalar > 0) {
      res.json({ message: "Company Inserted Successfully", companyId: scalar });
    } else {
      res.status(409).json({ message: "Company Already Exists" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors CompanyMaster.SaveData() update path. NOTE: the desktop app calls a proc named
// "CompanyMasterUpdate" which does not exist in the database (only "CompanyUpdate" does, with a matching
// signature) — this is a version-drift bug in the live desktop app that makes editing a company throw an
// error there. We call the proc that actually exists and works, so the feature is functional here.
companyRouter.put("/:companyId", async (req, res) => {
  const body = req.body as CompanyBody & { editedCompanyName?: string };
  const error = validate(body);
  if (error) return res.status(400).json({ message: error });

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("CompanyID", sql.Int, Number(req.params.companyId))
      .input("CompanyName", sql.NVarChar, body.companyName)
      .input("EditedCompanyName", sql.NVarChar, body.editedCompanyName ?? body.companyName)
      .input("Address1", sql.NVarChar, body.address1)
      .input("Address2", sql.NVarChar, body.address2)
      .input("Address3", sql.NVarChar, body.address3)
      .input("Pincode", sql.NVarChar, body.pincode)
      .input("PhoneNumber", sql.NVarChar, body.phoneNo ?? "")
      .input("MobileNumber", sql.NVarChar, body.mobileNo ?? "")
      .input("MobileNumber1", sql.NVarChar, body.mobileNo1 ?? "")
      .input("MobileNumber2", sql.NVarChar, body.mobileNo2 ?? "")
      .input("CSTTinNo", sql.VarChar, body.gstNo ?? "") // replicated bug
      .input("CSTTinDate", sql.DateTime, body.cstDate ? new Date(body.cstDate) : new Date())
      .input("GSTTinNo", sql.VarChar, body.gstNo ?? "")
      .input("GSTTinDate", sql.DateTime, body.gstDate ? new Date(body.gstDate) : new Date())
      .input("OwnerName", sql.NVarChar, body.ownerName ?? "")
      .execute("CompanyUpdate");
    const scalar = Number(Object.values(result.recordset?.[0] ?? {})[0] ?? result.returnValue);
    if (scalar > 0) {
      res.json({ message: "Company Updated Successfully" });
    } else {
      res.status(409).json({ message: "Company Already Exists" });
    }
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// NOTE: the original CompanyMaster.cs has no delete function at all — intentionally not implemented here either.
