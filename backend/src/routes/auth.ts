import { Router } from "express";
import jwt from "jsonwebtoken";
import { getPool } from "../db/pool";

export const authRouter = Router();

// Mirrors Login.cs's dgvYear (dbo.GetYearData) — populates the financial-year picker on the login screen.
authRouter.get("/years", async (_req, res) => {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "GetYearData"()');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Login.cs's CheckUserLogin() exactly: no username, just password + selected YearID.
// The Postgres function combines the original's two SQL Server recordsets (UserID check, company info)
// into a single row via FULL OUTER JOIN — either side can independently be NULL ("no match").
authRouter.post("/login", async (req, res) => {
  const { password, yearId } = req.body as { password?: string; yearId?: number };

  if (!password) {
    return res.status(400).json({ message: "Enter Password" });
  }
  if (!yearId) {
    return res.status(400).json({ message: "Select a financial year" });
  }

  try {
    const pool = getPool();
    const result = await pool.query('SELECT * FROM "CheckUserLogin"($1, $2)', [password, yearId]);
    const row = result.rows[0];

    if (!row || row.UserID == null) {
      // Matches Login.cs: MessageBox "Enter Valid Password"
      return res.status(401).json({ message: "Enter Valid Password" });
    }

    if (row.CompanyID == null) {
      // Matches Login.cs's latent bug: user-level success but no company row -> app does nothing, no message.
      return res.status(200).json({ success: false, silent: true });
    }

    // Global.YearID/YearFromDate/YearToDate/FinancialYear are set from the SELECTED grid row
    // in the desktop app, not from the SQL result — so look the chosen year back up here.
    const yearResult = await pool.query('SELECT * FROM "GetYearData"()');
    const year = yearResult.rows.find((y: any) => String(y.YearID) === String(yearId));

    const sessionPayload = {
      userId: row.UserID,
      companyId: row.CompanyID,
      yearId,
      yearFromDate: year?.FromDate,
      yearToDate: year?.ToDate,
      financialYear: year?.YearGroup,
    };

    const token = jwt.sign(sessionPayload, process.env.JWT_SECRET!, { expiresIn: "12h" });

    res.json({
      success: true,
      token,
      session: sessionPayload,
      company: {
        companyId: row.CompanyID,
        companyName: row.CompanyName,
        address1: row.Address1,
        address2: row.Address2,
        address3: row.Address3,
        pincode: row.Pincode,
        phoneNumber: row.PhoneNumber,
        mobileNumber: row.MobileNumber,
        mobileNumber1: row.MobileNumber1,
        mobileNumber2: row.MobileNumber2,
        cstTinNo: row.CSTTinNo,
        cstTinDate: row.CSTTinDate,
        gstTinNo: row.GSTTinNo,
        gstTinDate: row.GSTTinDate,
        ownerName: row.OwerName, // sic: DB column is misspelled "Ower" in the original schema
      },
    });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
