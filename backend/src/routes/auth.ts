import { Router } from "express";
import jwt from "jsonwebtoken";
import { getPool, sql } from "../db/pool";

export const authRouter = Router();

// Mirrors Login.cs's dgvYear (dbo.GetYearData) — populates the financial-year picker on the login screen.
authRouter.get("/years", async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().execute("GetYearData");
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// Mirrors Login.cs's CheckUserLogin() exactly: no username, just password + selected YearID.
// Stored proc returns two recordsets: [0] = UserID rows (login check), [1] = company info row.
authRouter.post("/login", async (req, res) => {
  const { password, yearId } = req.body as { password?: string; yearId?: number };

  if (!password) {
    return res.status(400).json({ message: "Enter Password" });
  }
  if (!yearId) {
    return res.status(400).json({ message: "Select a financial year" });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("Password", sql.NVarChar, password)
      .input("YearID", sql.BigInt, yearId)
      .execute("CheckUserLogin");

    const userRows = result.recordsets[0] ?? [];
    const companyRows = result.recordsets[1] ?? [];

    if (userRows.length === 0) {
      // Matches Login.cs: MessageBox "Enter Valid Password"
      return res.status(401).json({ message: "Enter Valid Password" });
    }

    if (companyRows.length === 0) {
      // Matches Login.cs's latent bug: user-level success but no company row -> app does nothing, no message.
      return res.status(200).json({ success: false, silent: true });
    }

    const company = companyRows[0];

    // Global.YearID/YearFromDate/YearToDate/FinancialYear are set from the SELECTED grid row
    // in the desktop app, not from the SQL result — so look the chosen year back up here.
    const yearResult = await pool.request().execute("GetYearData");
    const year = (yearResult.recordset as any[]).find((y) => String(y.YearID) === String(yearId));

    const sessionPayload = {
      userId: userRows[0].UserID,
      companyId: company.CompanyID,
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
        companyId: company.CompanyID,
        companyName: company.CompanyName,
        address1: company.Address1,
        address2: company.Address2,
        address3: company.Address3,
        pincode: company.Pincode,
        phoneNumber: company.PhoneNumber,
        mobileNumber: company.MobileNumber,
        mobileNumber1: company.MobileNumber1,
        mobileNumber2: company.MobileNumber2,
        cstTinNo: company.CSTTinNo,
        cstTinDate: company.CSTTinDate,
        gstTinNo: company.GSTTinNo,
        gstTinDate: company.GSTTinDate,
        ownerName: company.OwerName, // sic: DB column is misspelled "Ower" in the original schema
      },
    });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});
