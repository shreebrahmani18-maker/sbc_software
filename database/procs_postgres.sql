-- Postgres port of the 39 stored procedures/functions actually used by the backend, converted from
-- the real T-SQL source pulled directly from the live SQL Server database (not reconstructed from
-- C# call patterns). Business logic, validation, and "already exists"/"already used" behavior is
-- preserved exactly. Conventions used throughout:
--   ISNULL(x,y)              -> COALESCE(x,y)
--   CONVERT(CHAR(10),d,105)  -> TO_CHAR(d,'DD-MM-YYYY')
--   CONVERT(CHAR(10),d,103)  -> TO_CHAR(d,'DD/MM/YYYY')
--   IDENT_CURRENT('Table')   -> INSERT ... RETURNING "Id" INTO v_id (cleaner, session-safe)
--   TOP n                    -> LIMIT n
--   DATEDIFF(DAY,d1,d2)      -> (d2::date - d1::date)

-- ============================== AUTH / YEAR / COMPANY ==============================

CREATE OR REPLACE FUNCTION "GetYearData"()
RETURNS TABLE("YearID" bigint, "FromDate" text, "ToDate" text, "YearGroup" text) AS $$
BEGIN
  RETURN QUERY
  SELECT y."YearID", TO_CHAR(y."FromDate",'DD-MM-YYYY'), TO_CHAR(y."ToDate",'DD-MM-YYYY'), y."YearGroup"
  FROM "YearMaster" y
  ORDER BY y."YearGroup" DESC;
END;
$$ LANGUAGE plpgsql;

-- Mirrors CheckUserLogin: two independent SQL Server recordsets (UserID check, company-for-year info)
-- combined here via FULL OUTER JOIN ON true so either side can independently be "no match" (NULL).
CREATE OR REPLACE FUNCTION "CheckUserLogin"(p_password text, p_year_id bigint)
RETURNS TABLE(
  "UserID" bigint, "CompanyID" bigint, "CompanyName" text, "MobileNumber2" text, "MobileNumber1" text,
  "OwerName" text, "Address1" text, "Address2" text, "Address3" text, "Pincode" text,
  "PhoneNumber" text, "MobileNumber" text, "CSTTinNo" text, "GSTTinNo" text,
  "CSTTinDate" text, "GSTTinDate" text
) AS $$
BEGIN
  RETURN QUERY
  SELECT u."UserID", c."CompanyID", c."CompanyName", c."MobileNumber2", c."MobileNumber1", c."OwerName",
         c."Address1", c."Address2", c."Address3", c."Pincode", c."PhoneNumber", c."MobileNumber",
         c."CSTTinNo", c."GSTTinNo", TO_CHAR(c."CSTTinDate",'DD-MM-YYYY'), TO_CHAR(c."GSTTinDate",'DD-MM-YYYY')
  FROM (SELECT "UserMaster"."UserID" FROM "UserMaster" WHERE "Password" = p_password LIMIT 1) u
  FULL OUTER JOIN (
    SELECT cm.* FROM "CompanyMaster" cm
    JOIN "CompanyYear" cy ON cy."CompanyID" = cm."CompanyID" AND cy."YearID" = p_year_id
    LIMIT 1
  ) c ON true;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "FillCompanyDetail"(p_company_name text)
RETURNS TABLE(
  "CompanyID" bigint, "CompanyName" text, "MobileNumber2" text, "MobileNumber1" text, "OwerName" text,
  "Address1" text, "Address2" text, "Address3" text, "Pincode" text, "PhoneNumber" text,
  "MobileNumber" text, "CSTTinNo" text, "GSTTinNo" text, "CSTTinDate" text, "GSTTinDate" text
) AS $$
BEGIN
  RETURN QUERY
  SELECT cm."CompanyID", cm."CompanyName", cm."MobileNumber2", cm."MobileNumber1", cm."OwerName",
         cm."Address1", cm."Address2", cm."Address3", cm."Pincode", cm."PhoneNumber", cm."MobileNumber",
         cm."CSTTinNo", cm."GSTTinNo", TO_CHAR(cm."CSTTinDate",'DD-MM-YYYY'), TO_CHAR(cm."GSTTinDate",'DD-MM-YYYY')
  FROM "CompanyMaster" cm
  WHERE cm."CompanyName" ILIKE '%' || p_company_name || '%';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "CompanyInsert"(
  p_company_name text, p_address1 text, p_address2 text, p_address3 text, p_pincode text,
  p_phone_number text, p_mobile_number text, p_mobile_number1 text, p_mobile_number2 text,
  p_cst_tin_no text, p_gst_tin_no text, p_cst_tin_date timestamp, p_gst_tin_date timestamp, p_owner_name text
) RETURNS bigint AS $$
DECLARE v_id bigint;
BEGIN
  IF EXISTS(SELECT 1 FROM "CompanyMaster" WHERE "CompanyName" = p_company_name) THEN
    RETURN 0;
  END IF;
  INSERT INTO "CompanyMaster"("CompanyName","Address1","Address2","Address3","Pincode","PhoneNumber",
    "MobileNumber","MobileNumber1","MobileNumber2","CSTTinNo","GSTTinNo","CSTTinDate","GSTTinDate","OwerName")
  VALUES (p_company_name,p_address1,p_address2,p_address3,p_pincode,p_phone_number,
    p_mobile_number,p_mobile_number1,p_mobile_number2,p_cst_tin_no,p_gst_tin_no,p_cst_tin_date,p_gst_tin_date,p_owner_name)
  RETURNING "CompanyID" INTO v_id;
  RETURN v_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "CompanyUpdate"(
  p_company_id bigint, p_company_name text, p_edited_company_name text, p_address1 text, p_address2 text,
  p_address3 text, p_pincode text, p_phone_number text, p_mobile_number text, p_mobile_number1 text,
  p_mobile_number2 text, p_cst_tin_no text, p_gst_tin_no text, p_cst_tin_date timestamp,
  p_gst_tin_date timestamp, p_owner_name text
) RETURNS bigint AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "CompanyMaster" WHERE "CompanyName" = p_company_name) THEN
    IF p_company_name <> p_edited_company_name THEN
      RETURN 0;
    END IF;
  END IF;
  UPDATE "CompanyMaster" SET
    "CompanyName"=p_company_name,"Address1"=p_address1,"Address2"=p_address2,"Address3"=p_address3,
    "Pincode"=p_pincode,"PhoneNumber"=p_phone_number,"MobileNumber"=p_mobile_number,"MobileNumber1"=p_mobile_number1,
    "MobileNumber2"=p_mobile_number2,"CSTTinNo"=p_cst_tin_no,"GSTTinNo"=p_gst_tin_no,"CSTTinDate"=p_cst_tin_date,
    "GSTTinDate"=p_gst_tin_date,"OwerName"=p_owner_name
  WHERE "CompanyID"=p_company_id;
  RETURN p_company_id;
END;
$$ LANGUAGE plpgsql;

-- ============================== SIZE MASTER ==============================

CREATE OR REPLACE FUNCTION "SizeMasterGet"(p_company_id bigint)
RETURNS TABLE("SizeID" bigint, "Size" text) AS $$
BEGIN
  RETURN QUERY SELECT s."SizeID", s."Size" FROM "SizeMaster" s WHERE s."CompanyID" = p_company_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "SizeMasterInsert"(p_size text, p_company_id bigint)
RETURNS bigint AS $$
DECLARE v_id bigint;
BEGIN
  IF EXISTS(SELECT 1 FROM "SizeMaster" WHERE "Size" = p_size AND "CompanyID" = p_company_id) THEN
    RETURN 0;
  END IF;
  INSERT INTO "SizeMaster"("Size","CompanyID") VALUES (p_size, p_company_id) RETURNING "SizeID" INTO v_id;
  RETURN v_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "SizeMasterUpdate"(p_size_id bigint, p_size text, p_edited_size text, p_company_id bigint)
RETURNS bigint AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "SizeMaster" WHERE "Size" = p_size AND "CompanyID" = p_company_id) THEN
    IF p_size <> p_edited_size THEN
      RETURN 0;
    END IF;
  END IF;
  UPDATE "SizeMaster" SET "Size"=p_size, "CompanyID"=p_company_id WHERE "SizeID"=p_size_id;
  RETURN p_size_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "SizeMasterDelete"(p_size_id bigint)
RETURNS int AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "ItemMaster" WHERE "SizeID" = p_size_id) THEN
    RETURN 0;
  END IF;
  DELETE FROM "SizeMaster" WHERE "SizeID" = p_size_id;
  RETURN 1;
END;
$$ LANGUAGE plpgsql;

-- ============================== ITEM MASTER ==============================

CREATE OR REPLACE FUNCTION "ItemMasterDetail"(p_item_name text)
RETURNS TABLE("ItemID" bigint, "ItemName" text, "Rate" decimal, "ItemStock" integer, "CompanyID" bigint, "SizeID" bigint, "Size" text) AS $$
BEGIN
  RETURN QUERY
  SELECT i."ItemID", i."ItemName", i."Rate", i."ItemStock", i."CompanyID", i."SizeID", s."Size"
  FROM "ItemMaster" i JOIN "SizeMaster" s ON s."SizeID" = i."SizeID"
  WHERE i."ItemName" ILIKE '%' || p_item_name || '%';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ItemMasterInsert"(p_size_id bigint, p_item_name text, p_rate decimal, p_item_stock integer, p_company_id bigint)
RETURNS bigint AS $$
DECLARE v_id bigint;
BEGIN
  IF EXISTS(SELECT 1 FROM "ItemMaster" WHERE "ItemName" = p_item_name AND "SizeID" = p_size_id) THEN
    RETURN 0;
  END IF;
  INSERT INTO "ItemMaster"("SizeID","ItemName","Rate","ItemStock","CompanyID")
  VALUES (p_size_id, p_item_name, p_rate, p_item_stock, p_company_id) RETURNING "ItemID" INTO v_id;
  RETURN v_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ItemMasterUpdate"(
  p_item_id bigint, p_size_id bigint, p_edited_size_id bigint, p_item_name text, p_edited_item_name text,
  p_rate decimal, p_item_stock integer, p_company_id bigint
) RETURNS bigint AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "ItemMaster" WHERE "ItemName" = p_item_name AND "SizeID" = p_size_id) THEN
    IF NOT (p_item_name = p_edited_item_name AND p_size_id = p_edited_size_id) THEN
      RETURN 0;
    END IF;
  END IF;
  UPDATE "ItemMaster" SET "SizeID"=p_size_id, "ItemName"=p_item_name, "Rate"=p_rate,
    "ItemStock"=p_item_stock, "CompanyID"=p_company_id WHERE "ItemID"=p_item_id;
  RETURN p_item_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ItemMasterDelete"(p_item_id bigint)
RETURNS int AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "ChalanDetail" WHERE "ItemID" = p_item_id) THEN
    RETURN 0;
  END IF;
  DELETE FROM "ItemMaster" WHERE "ItemID" = p_item_id;
  RETURN 1;
END;
$$ LANGUAGE plpgsql;

-- ============================== PARTY MASTER ==============================

CREATE OR REPLACE FUNCTION "PartyMasterDetail"(p_partyname text)
RETURNS TABLE(
  "PartyID" bigint, "PartyName" text, "ResidenceAddress" text, "MobileNo1" text, "MobileNo2" text,
  "IdentityNo" text, "IdentityName" text, "IDProofType" text, "DefenceNo" text, "Photo" text
) AS $$
BEGIN
  RETURN QUERY
  SELECT p."PartyID", p."PartyName", p."ResidenceAddress", p."MobileNo1", p."MobileNo2",
         p."IdentityNo", p."IdentityName", p."IDProofType", p."DefenceNo", p."Photo"
  FROM "PartyMaster" p
  WHERE p."PartyName" ILIKE '%' || p_partyname || '%' OR p."MobileNo1" ILIKE '%' || p_partyname || '%';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "PartyMasterInsert"(
  p_party_name text, p_residence_address text, p_mobile_no1 text, p_mobile_no2 text,
  p_identity_no text, p_identity_name text, p_id_proof_type text, p_defence_no text,
  p_company_id bigint, p_photo text
) RETURNS bigint AS $$
DECLARE v_id bigint;
BEGIN
  IF EXISTS(SELECT 1 FROM "PartyMaster" WHERE "MobileNo1" = p_mobile_no1) THEN
    RETURN 0;
  END IF;
  INSERT INTO "PartyMaster"("PartyName","ResidenceAddress","MobileNo1","MobileNo2","IdentityNo",
    "IdentityName","IDProofType","DefenceNo","CompanyID","Photo")
  VALUES (p_party_name,p_residence_address,p_mobile_no1,p_mobile_no2,p_identity_no,
    p_identity_name,p_id_proof_type,p_defence_no,p_company_id,p_photo)
  RETURNING "PartyID" INTO v_id;
  RETURN v_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "PartyMasterUpdate"(
  p_party_id bigint, p_party_name text, p_residence_address text, p_mobile_no1 text, p_edited_mobile_no1 text,
  p_mobile_no2 text, p_identity_no text, p_identity_name text, p_id_proof_type text, p_defence_no text,
  p_company_id bigint, p_photo text
) RETURNS bigint AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "PartyMaster" WHERE "MobileNo1" = p_mobile_no1) THEN
    IF p_mobile_no1 <> p_edited_mobile_no1 THEN
      RETURN 0;
    END IF;
  END IF;
  UPDATE "PartyMaster" SET "PartyName"=p_party_name,"ResidenceAddress"=p_residence_address,
    "MobileNo1"=p_mobile_no1,"MobileNo2"=p_mobile_no2,"IdentityNo"=p_identity_no,"IdentityName"=p_identity_name,
    "IDProofType"=p_id_proof_type,"DefenceNo"=p_defence_no,"CompanyID"=p_company_id,"Photo"=p_photo
  WHERE "PartyID"=p_party_id;
  RETURN p_party_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "PartyMasterDelete"(p_party_id bigint)
RETURNS int AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "ChalanMaster" WHERE "PartyID" = p_party_id) THEN
    RETURN 0;
  END IF;
  DELETE FROM "PartyMaster" WHERE "PartyID" = p_party_id;
  RETURN 1;
END;
$$ LANGUAGE plpgsql;

-- ============================== CHALAN (rental-out) ==============================

CREATE OR REPLACE FUNCTION "GenerateChalanNo"(p_year_id bigint, p_company_id bigint)
RETURNS bigint AS $$
DECLARE v_no bigint;
BEGIN
  SELECT COALESCE(MAX("ChalanNo"),0) + 1 INTO v_no FROM "ChalanMaster" WHERE "YearID"=p_year_id AND "CompanyID"=p_company_id;
  RETURN v_no;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ChalanMasterDetail"(p_chalan_no bigint, p_year_id bigint, p_company_id bigint)
RETURNS TABLE(
  "ChalanDate" text, "ChalanNo" integer, "ChalanTime" decimal, "SiteAddress" text, "ChalanID" bigint,
  "PartyID" bigint, "PartyName" text, "ChequeNo" text, "DepositeAmount" decimal, "MobileNo1" text
) AS $$
BEGIN
  RETURN QUERY
  SELECT TO_CHAR(c."ChalanDate",'DD-MM-YYYY'), c."ChalanNo", c."ChalanTime", c."SiteAddress", c."ChalanID",
         c."PartyID", p."PartyName", c."ChequeNo", c."DepositeAmount", p."MobileNo1"
  FROM "ChalanMaster" c JOIN "PartyMaster" p ON p."PartyID" = c."PartyID"
  WHERE c."ChalanNo" = p_chalan_no AND c."YearID" = p_year_id AND c."CompanyID" = p_company_id;
END;
$$ LANGUAGE plpgsql;

-- Mirrors ChalanMasterInsert: also creates a linked PartyDeposite row if a deposit was collected at creation time.
CREATE OR REPLACE FUNCTION "ChalanMasterInsert"(
  p_chalan_no integer, p_chalan_date timestamp, p_chalan_time decimal, p_party_id bigint, p_site_address text,
  p_cheque_no text, p_deposite_amount decimal, p_company_id bigint, p_year_id bigint
) RETURNS bigint AS $$
DECLARE v_id bigint;
BEGIN
  INSERT INTO "ChalanMaster"("ChalanNo","ChalanDate","ChalanTime","PartyID","SiteAddress","ChequeNo",
    "DepositeAmount","CompanyID","YearID")
  VALUES (p_chalan_no,p_chalan_date,p_chalan_time,p_party_id,p_site_address,p_cheque_no,
    p_deposite_amount,p_company_id,p_year_id)
  RETURNING "ChalanID" INTO v_id;

  IF p_deposite_amount > 0 THEN
    INSERT INTO "PartyDeposite"("PartyID","Deposite","DepositeDate","YearID","CompanyID","IsChalan","ChalanID")
    VALUES (p_party_id, p_deposite_amount, p_chalan_date, p_year_id, p_company_id, true, v_id);
  END IF;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql;

-- Mirrors ChalanMasterUpdate: keeps the linked deposit row in sync (update if exists, else create it).
CREATE OR REPLACE FUNCTION "ChalanMasterUpdate"(
  p_chalan_id bigint, p_chalan_date timestamp, p_chalan_time decimal, p_party_id bigint, p_site_address text,
  p_cheque_no text, p_deposite_amount decimal, p_company_id bigint, p_year_id bigint
) RETURNS void AS $$
DECLARE v_deposit_id bigint;
BEGIN
  UPDATE "ChalanMaster" SET "PartyID"=p_party_id,"SiteAddress"=p_site_address,"ChalanDate"=p_chalan_date,
    "ChalanTime"=p_chalan_time,"ChequeNo"=p_cheque_no,"DepositeAmount"=p_deposite_amount,
    "CompanyID"=p_company_id,"YearID"=p_year_id
  WHERE "ChalanID"=p_chalan_id;

  SELECT "PartyDepositeID" INTO v_deposit_id FROM "PartyDeposite" WHERE "ChalanID" = p_chalan_id LIMIT 1;

  IF v_deposit_id IS NOT NULL THEN
    UPDATE "PartyDeposite" SET "Deposite" = p_deposite_amount WHERE "PartyDepositeID" = v_deposit_id;
  ELSE
    INSERT INTO "PartyDeposite"("PartyID","Deposite","DepositeDate","YearID","CompanyID","IsChalan","ChalanID")
    VALUES (p_party_id, p_deposite_amount, p_chalan_date, p_year_id, p_company_id, true, p_chalan_id);
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Mirrors ChalanMasterDelete: also removes the linked deposit row, matching the original's cascade.
CREATE OR REPLACE FUNCTION "ChalanMasterDelete"(p_chalan_id bigint)
RETURNS integer AS $$
DECLARE v_deposit_id bigint; v_deleted integer;
BEGIN
  DELETE FROM "ChalanMaster" WHERE "ChalanID" = p_chalan_id;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  SELECT "PartyDepositeID" INTO v_deposit_id FROM "PartyDeposite" WHERE "ChalanID" = p_chalan_id LIMIT 1;
  IF v_deposit_id IS NOT NULL THEN
    DELETE FROM "PartyDeposite" WHERE "PartyDepositeID" = v_deposit_id;
  END IF;
  RETURN v_deleted;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ChalanDetailGet"(p_chalan_id bigint)
RETURNS TABLE(
  "ChalanID" bigint, "ItemID" bigint, "Qty" integer, "Rate" decimal, "Total" decimal, "ItemName" text,
  "ChalanDetailID" bigint, "Size" text, "ReturnQty" bigint, "LeftQty" bigint, "LastChalanDate" text
) AS $$
BEGIN
  RETURN QUERY
  SELECT cd."ChalanID", cd."ItemID", cd."Qty", cd."Rate", cd."Total", i."ItemName", cd."ChalanDetailID", s."Size",
    COALESCE((SELECT SUM(crd."ReturnQty") FROM "ChalanReturnDetail" crd WHERE crd."ChalanDetailID" = cd."ChalanDetailID" GROUP BY crd."ChalanDetailID"), 0)::bigint,
    cd."Qty" - COALESCE((SELECT SUM(crd."ReturnQty") FROM "ChalanReturnDetail" crd WHERE crd."ChalanDetailID" = cd."ChalanDetailID" GROUP BY crd."ChalanDetailID"), 0)::bigint,
    TO_CHAR(COALESCE((SELECT (crd."ReturnDate" + INTERVAL '1 day') FROM "ChalanReturnDetail" crd WHERE crd."ChalanDetailID" = cd."ChalanDetailID" ORDER BY crd."ChalanReturnID" DESC LIMIT 1), c."ChalanDate"), 'DD/MM/YYYY')
  FROM "ChalanDetail" cd
  JOIN "ChalanMaster" c ON c."ChalanID" = cd."ChalanID"
  JOIN "ItemMaster" i ON i."ItemID" = cd."ItemID"
  JOIN "SizeMaster" s ON s."SizeID" = i."SizeID"
  WHERE cd."ChalanID" = p_chalan_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ChalanDetailInsert"(p_chalan_id bigint, p_item_id bigint, p_qty integer, p_rate decimal, p_total decimal)
RETURNS void AS $$
BEGIN
  INSERT INTO "ChalanDetail"("ChalanID","ItemID","Qty","Rate","Total") VALUES (p_chalan_id,p_item_id,p_qty,p_rate,p_total);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ChalanDetailUpdate"(p_chalan_detail_id bigint, p_chalan_id bigint, p_item_id bigint, p_qty integer, p_rate decimal, p_total decimal)
RETURNS void AS $$
BEGIN
  UPDATE "ChalanDetail" SET "ChalanID"=p_chalan_id,"ItemID"=p_item_id,"Qty"=p_qty,"Rate"=p_rate,"Total"=p_total
  WHERE "ChalanDetailID"=p_chalan_detail_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ChalanDetailDelete"(p_chalan_detail_id bigint)
RETURNS int AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM "ChalanReturnDetail" WHERE "ChalanDetailID" = p_chalan_detail_id) THEN
    RETURN 0;
  END IF;
  DELETE FROM "ChalanDetail" WHERE "ChalanDetailID" = p_chalan_detail_id;
  RETURN 1;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ViewChalanDetail"(p_party_id bigint)
RETURNS TABLE("ChalanID" bigint, "PartyName" text, "ChalanNo" integer, "ChalanDate" text, "Total" decimal) AS $$
BEGIN
  RETURN QUERY
  SELECT c."ChalanID", p."PartyName", c."ChalanNo", TO_CHAR(c."ChalanDate",'DD/MM/YYYY'),
    COALESCE((SELECT SUM(cd."Total") FROM "ChalanDetail" cd WHERE cd."ChalanID" = c."ChalanID" GROUP BY cd."ChalanID"),0)
    - COALESCE("GetReturnItemTotal"(c."ChalanID"), 0)
  FROM "ChalanMaster" c JOIN "PartyMaster" p ON p."PartyID" = c."PartyID"
  WHERE c."PartyID" = (CASE WHEN p_party_id = 0 THEN c."PartyID" ELSE p_party_id END);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "GetReturnItemTotal"(p_chalan_id bigint)
RETURNS decimal(18,2) AS $$
DECLARE v_total decimal(18,2);
BEGIN
  SELECT SUM(crd."ReturnQty" * cd."Rate") INTO v_total
  FROM "ChalanReturnDetail" crd
  JOIN "ChalanDetail" cd ON cd."ChalanDetailID" = crd."ChalanDetailID"
  JOIN "ChalanMaster" c ON c."ChalanID" = crd."ChalanID"
  WHERE crd."ChalanID" = p_chalan_id;
  RETURN v_total;
END;
$$ LANGUAGE plpgsql;

-- ============================== CHALAN RETURN ==============================

CREATE OR REPLACE FUNCTION "ChalanDetailForReturn"(p_chalan_id bigint)
RETURNS TABLE(
  "ChalanID" bigint, "ItemID" bigint, "Qty" integer, "Rate" decimal, "TotalAmount" decimal, "ItemName" text,
  "ChalanDetailID" bigint, "Size" text, "ReturnQty" bigint, "ReturnDate" text, "TotalDays" integer,
  "ChalanReturnID" bigint, "LeftQty" bigint, "SafaiKharch" decimal
) AS $$
BEGIN
  RETURN QUERY
  SELECT cd."ChalanID", cd."ItemID", cd."Qty", cd."Rate", cr."TotalAmount", MAX(i."ItemName"), cr."ChalanDetailID",
    MAX(s."Size"), SUM(cr."ReturnQty")::bigint, TO_CHAR(cr."ReturnDate",'DD-MM-YYYY'), cr."TotalDays", MAX(cr."ChalanReturnID"),
    (cd."Qty" - COALESCE((SELECT SUM(crd2."ReturnQty") FROM "ChalanReturnDetail" crd2 WHERE crd2."ChalanDetailID" = cr."ChalanDetailID" GROUP BY crd2."ChalanDetailID"),0))::bigint,
    cr."SafaiKharch"
  FROM "ChalanReturnDetail" cr
  JOIN "ChalanDetail" cd ON cd."ChalanDetailID" = cr."ChalanDetailID"
  JOIN "ChalanMaster" c ON c."ChalanID" = cd."ChalanID"
  JOIN "ItemMaster" i ON i."ItemID" = cd."ItemID"
  JOIN "SizeMaster" s ON s."SizeID" = i."SizeID"
  WHERE cd."ChalanID" = p_chalan_id
  GROUP BY cr."ChalanDetailID", cd."ChalanID", cd."ItemID", cd."Rate", cd."Qty", cd."Total", cr."ReturnDate", cr."TotalAmount", cr."TotalDays", cr."SafaiKharch"
  ORDER BY MAX(cr."ChalanReturnID");
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ChalanReturnDetailInsert"(
  p_chalan_id integer, p_chalan_detail_id bigint, p_return_qty bigint, p_return_date timestamp,
  p_total_amount decimal, p_total_days integer, p_safai_kharch decimal, p_year_id bigint, p_left_qty integer
) RETURNS void AS $$
BEGIN
  INSERT INTO "ChalanReturnDetail"("ChalanDetailID","ReturnQty","ReturnDate","TotalAmount","TotalDays",
    "SafaiKharch","YearID","LeftQty","ChalanID")
  VALUES (p_chalan_detail_id,p_return_qty,p_return_date,p_total_amount,p_total_days,p_safai_kharch,p_year_id,p_left_qty,p_chalan_id);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "ChallanReturnDetailDelete"(p_chalan_return_id bigint)
RETURNS void AS $$
BEGIN
  DELETE FROM "ChalanReturnDetail" WHERE "ChalanReturnID" = p_chalan_return_id;
END;
$$ LANGUAGE plpgsql;

-- ============================== PARTY DEPOSIT ==============================

CREATE OR REPLACE FUNCTION "PartyDepositeGet"()
RETURNS TABLE("PartyDepositeID" bigint, "PartyID" bigint, "Deposite" decimal, "DepositeDate" text, "PartyName" text, "ChalanNo" text, "IsChalan" boolean) AS $$
BEGIN
  RETURN QUERY
  SELECT pd."PartyDepositeID", pd."PartyID", pd."Deposite", TO_CHAR(pd."DepositeDate",'DD-MM-YYYY'), p."PartyName",
    COALESCE(c."ChalanNo"::text,'-'), pd."IsChalan"
  FROM "PartyDeposite" pd
  JOIN "PartyMaster" p ON p."PartyID" = pd."PartyID"
  LEFT JOIN "ChalanMaster" c ON c."ChalanID" = pd."ChalanID";
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "PartyDepositeInsert"(
  p_deposite decimal, p_deposite_date timestamp, p_year_id bigint, p_company_id bigint, p_party_id bigint,
  p_is_chalan boolean, p_chalan_id bigint
) RETURNS void AS $$
BEGIN
  INSERT INTO "PartyDeposite"("Deposite","DepositeDate","YearID","CompanyID","IsChalan","PartyID","ChalanID")
  VALUES (p_deposite,p_deposite_date,p_year_id,p_company_id,p_is_chalan,p_party_id,p_chalan_id);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "PartyDepositeDelete"(p_party_deposite_id bigint)
RETURNS void AS $$
BEGIN
  DELETE FROM "PartyDeposite" WHERE "PartyDepositeID" = p_party_deposite_id;
END;
$$ LANGUAGE plpgsql;

-- ============================== KHATAVAHI DESCRIPTION ==============================

CREATE OR REPLACE FUNCTION "GetKhatavahiDescription"()
RETURNS TABLE("KhatavahiDescription" text, "Qty" integer, "Amount" decimal, "DescriptionDate" text, "DescriptionID" bigint, "PartyName" text, "PartyID" bigint) AS $$
BEGIN
  RETURN QUERY
  SELECT k."KhatavahiDescription", k."Qty", k."Amount", TO_CHAR(k."DescriptionDate",'DD/MM/YYYY'), k."DescriptionID", p."PartyName", k."PartyID"
  FROM "KhatavahiDescription" k JOIN "PartyMaster" p ON p."PartyID" = k."PartyID"
  ORDER BY k."DescriptionID" DESC;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "KhatavahiDescriptionInsert"(p_description text, p_qty integer, p_amount decimal, p_description_date timestamp, p_party_id bigint)
RETURNS void AS $$
BEGIN
  INSERT INTO "KhatavahiDescription"("KhatavahiDescription","Qty","Amount","DescriptionDate","PartyID")
  VALUES (p_description,p_qty,p_amount,p_description_date,p_party_id);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "KhatavahiDescriptionUpdate"(p_description text, p_qty integer, p_amount decimal, p_description_date timestamp, p_description_id bigint, p_party_id bigint)
RETURNS void AS $$
BEGIN
  UPDATE "KhatavahiDescription" SET "KhatavahiDescription"=p_description,"Qty"=p_qty,"Amount"=p_amount,
    "DescriptionDate"=p_description_date,"PartyID"=p_party_id
  WHERE "DescriptionID"=p_description_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION "KhatavahiDescriptionDelete"(p_description_id bigint)
RETURNS void AS $$
BEGIN
  DELETE FROM "KhatavahiDescription" WHERE "DescriptionID" = p_description_id;
END;
$$ LANGUAGE plpgsql;

-- ============================== DELETE DATA ==============================

-- Mirrors PartyAllDataDelete exactly: no @YearID/@CompanyID scoping, wipes across all years (by design, per original).
CREATE OR REPLACE FUNCTION "PartyAllDataDelete"(p_party_id bigint)
RETURNS integer AS $$
DECLARE v_total integer := 0; v_n integer;
BEGIN
  DELETE FROM "ChalanMaster" WHERE "PartyID" = p_party_id;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_total := v_total + v_n;
  DELETE FROM "PartyDeposite" WHERE "PartyID" = p_party_id;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_total := v_total + v_n;
  DELETE FROM "KhatavahiDescription" WHERE "PartyID" = p_party_id;
  GET DIAGNOSTICS v_n = ROW_COUNT; v_total := v_total + v_n;
  RETURN v_total;
END;
$$ LANGUAGE plpgsql;

-- ============================== PARTY LEDGER REPORT ==============================

CREATE OR REPLACE FUNCTION "PartywiseChallanDateGet"(p_party_id bigint)
RETURNS TABLE("ChallanDate" text) AS $$
BEGIN
  RETURN QUERY
  SELECT TO_CHAR(c."ChalanDate",'DD-MM-YYYY') FROM "ChalanMaster" c WHERE c."PartyID" = p_party_id LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Faithful port of RepNewDailyLedger's temp-table + row-by-row loop logic. Builds a combined ledger
-- (Challan-outs "લઇ ગયા", returns "આપી ગયા", cleaning charges "સફાઈ ખર્ચ", deposits "રૂ.જમા", Khatavahi
-- notes) then walks it row-by-row computing BakiDays/BakiQty/Amount/running Outstanding exactly as the
-- original SQL Server procedure does.
CREATE OR REPLACE FUNCTION "RepNewDailyLedger"(p_party_id bigint, p_from_date timestamp, p_to_date timestamp)
RETURNS TABLE(
  "SerialNo" bigint, "ReturnDate" text, "ItemName" text, "Description" text, "Qty" integer,
  "BakiQty" integer, "BakiDays" integer, "Rate" decimal, "Amount" decimal, "Outstanding" decimal
) AS $$
DECLARE
  v_cnt int; v_count int; v_id bigint; v_chalan_detail_id bigint;
  v_item_id bigint; v_return_date1 timestamp; v_return_date2 timestamp;
  v_temp_count1 int; v_temp_count2 int; v_temp_count int;
  v_sum_qty int; v_check_return_qty int; v_r_qty int; v_remain_qty int;
  v_rate decimal(18,2); v_final_rate decimal(18,2); v_description text;
BEGIN
  DROP TABLE IF EXISTS temp_ledger;
  CREATE TEMP TABLE temp_ledger (
    "SerialNo" bigserial PRIMARY KEY, "ItemID" bigint, "ReturnDate" timestamp, "ChalanDetailID" bigint,
    "ItemName" text, "SizeName" text, "Qty" integer, "Rate" decimal(18,2),
    "Description" text, "BakiQty" integer, "BakiDays" integer, "Amount" decimal(18,2), "Outstanding" decimal(18,2)
  ) ON COMMIT DROP;

  INSERT INTO temp_ledger ("ItemID","ReturnDate","ChalanDetailID","ItemName","SizeName","Qty","Rate","Description","BakiQty","BakiDays","Amount","Outstanding")
  SELECT cd."ItemID", c."ChalanDate", cd."ChalanDetailID", i."ItemName", s."Size", cd."Qty", cd."Rate",
         'લઇ ગયા', 0, 0, -c."DepositeAmount", 0
  FROM "ChalanDetail" cd
  JOIN "ChalanMaster" c ON c."ChalanID" = cd."ChalanID"
  JOIN "ItemMaster" i ON i."ItemID" = cd."ItemID"
  JOIN "SizeMaster" s ON s."SizeID" = i."SizeID"
  WHERE c."PartyID" = p_party_id
  ORDER BY cd."ChalanDetailID";

  INSERT INTO temp_ledger ("ItemID","ReturnDate","ChalanDetailID","ItemName","SizeName","Qty","Rate","Description","BakiQty","BakiDays","Amount","Outstanding")
  SELECT cd."ItemID", crd."ReturnDate", 0, i."ItemName", s."Size", SUM(crd."ReturnQty"), cd."Rate", 'આપી ગયા', 0, 0, 0, 0
  FROM "ChalanReturnDetail" crd
  JOIN "ChalanDetail" cd ON cd."ChalanDetailID" = crd."ChalanDetailID"
  JOIN "ChalanMaster" c ON c."ChalanID" = crd."ChalanID"
  JOIN "ItemMaster" i ON i."ItemID" = cd."ItemID"
  JOIN "SizeMaster" s ON s."SizeID" = i."SizeID"
  WHERE c."PartyID" = p_party_id
  GROUP BY cd."ItemID", crd."ReturnDate", i."ItemName", s."Size", cd."Rate"
  ORDER BY cd."ItemID", crd."ReturnDate";

  INSERT INTO temp_ledger ("ItemID","ReturnDate","ChalanDetailID","ItemName","SizeName","Qty","Rate","Description","BakiQty","BakiDays","Amount","Outstanding")
  SELECT 0, p_to_date, 0, '', '', SUM(crd."ReturnQty"), 0, 'સફાઈ ખર્ચ', 0, 0, SUM(crd."SafaiKharch"),
    (SELECT tl."Outstanding" FROM temp_ledger tl WHERE tl."SerialNo" = (SELECT MAX(tl2."SerialNo") FROM temp_ledger tl2)) + SUM(crd."SafaiKharch")
  FROM "ChalanReturnDetail" crd
  JOIN "ChalanMaster" c ON c."ChalanID" = crd."ChalanID"
  WHERE c."PartyID" = p_party_id AND crd."ReturnDate" >= p_from_date AND crd."ReturnDate" <= p_to_date AND crd."SafaiKharch" <> 0.00;

  INSERT INTO temp_ledger ("ItemID","ReturnDate","ChalanDetailID","ItemName","SizeName","Qty","Rate","Description","BakiQty","BakiDays","Amount","Outstanding")
  SELECT 0, d."DepositeDate", 0, '', '', 0, 0, 'રૂ.જમા', 0, 0, -SUM(d."Deposite"), 0
  FROM "PartyDeposite" d
  WHERE d."PartyID" = p_party_id
  GROUP BY d."DepositeDate"
  ORDER BY d."DepositeDate";

  INSERT INTO temp_ledger ("ItemID","ReturnDate","ChalanDetailID","ItemName","SizeName","Qty","Rate","Description","BakiQty","BakiDays","Amount","Outstanding")
  SELECT 0, p_to_date, 0, '', '', k."Qty", k."Amount", k."KhatavahiDescription", 0, 0, k."Amount" * k."Qty", 0
  FROM "KhatavahiDescription" k
  WHERE k."PartyID" = p_party_id AND k."DescriptionDate" >= p_from_date AND k."DescriptionDate" <= p_to_date
  ORDER BY k."DescriptionDate";

  v_cnt := 1;
  SELECT COUNT(*) INTO v_count FROM temp_ledger;

  WHILE v_cnt <= v_count LOOP
    SELECT tl."SerialNo" INTO v_id FROM temp_ledger tl ORDER BY tl."SerialNo" LIMIT 1 OFFSET v_cnt - 1;
    SELECT tl."ChalanDetailID" INTO v_chalan_detail_id FROM temp_ledger tl WHERE tl."SerialNo" = v_id;

    IF v_chalan_detail_id <> 0 THEN
      SELECT COALESCE(tl."Rate",0), COALESCE(tl."ItemID",0) INTO v_rate, v_item_id FROM temp_ledger tl WHERE tl."SerialNo" = v_id;
      SELECT tl."ReturnDate" INTO v_return_date1 FROM temp_ledger tl WHERE tl."ItemID" = v_item_id AND tl."SerialNo" = v_id;
      SELECT tl."ReturnDate" INTO v_return_date2 FROM temp_ledger tl
        WHERE tl."ItemID" = v_item_id AND tl."ReturnDate" > v_return_date1 AND tl."ChalanDetailID" = 0
        ORDER BY tl."ReturnDate" LIMIT 1;
      v_temp_count1 := COALESCE((v_return_date2::date - v_return_date1::date), 0);
      v_temp_count2 := COALESCE((p_to_date::date - v_return_date1::date), 0);
      v_temp_count := CASE WHEN v_temp_count1 = 0 THEN v_temp_count2 + 1 ELSE v_temp_count1 + 1 END;
      SELECT COALESCE(SUM(tl."Qty"),0) INTO v_sum_qty FROM temp_ledger tl WHERE tl."ItemID" = v_item_id AND tl."ReturnDate" <= v_return_date1 AND tl."ChalanDetailID" <> 0;
      SELECT COALESCE(SUM(tl."Qty"),0) INTO v_check_return_qty FROM temp_ledger tl WHERE tl."ItemID" = v_item_id AND tl."ReturnDate" <= v_return_date1 AND tl."ChalanDetailID" = 0;
      v_final_rate := v_rate * v_temp_count;
      UPDATE temp_ledger tl SET "BakiDays" = v_temp_count, "BakiQty" = v_sum_qty - v_check_return_qty, "Amount" = tl."Qty" * v_final_rate WHERE tl."SerialNo" = v_id;
    ELSE
      SELECT tl."Description" INTO v_description FROM temp_ledger tl WHERE tl."SerialNo" = v_id;
      IF v_description = 'લઇ ગયા' OR v_description = 'આપી ગયા' THEN
        SELECT COALESCE(tl."Rate",0), COALESCE(tl."ItemID",0) INTO v_rate, v_item_id FROM temp_ledger tl WHERE tl."SerialNo" = v_id;
        SELECT tl."ReturnDate" INTO v_return_date1 FROM temp_ledger tl WHERE tl."ItemID" = v_item_id AND tl."SerialNo" = v_id;
        SELECT tl."ReturnDate" INTO v_return_date2 FROM temp_ledger tl
          WHERE tl."ItemID" = v_item_id AND tl."ReturnDate" > v_return_date1 AND tl."ChalanDetailID" = 0
          ORDER BY tl."ReturnDate" LIMIT 1;
        v_temp_count1 := COALESCE((v_return_date2::date - v_return_date1::date), 0);
        v_temp_count2 := COALESCE((p_to_date::date - v_return_date1::date), 0);
        v_temp_count := CASE WHEN v_temp_count1 = 0 THEN v_temp_count2 ELSE v_temp_count1 END;
        SELECT COALESCE(SUM(tl."Qty"),0) INTO v_r_qty FROM temp_ledger tl WHERE tl."ItemID" = v_item_id AND tl."ReturnDate" <= v_return_date1 AND tl."ChalanDetailID" = 0;
        SELECT COALESCE(SUM(tl."Qty"),0) INTO v_sum_qty FROM temp_ledger tl WHERE tl."ItemID" = v_item_id AND tl."ReturnDate" <= v_return_date1 AND tl."ChalanDetailID" <> 0;
        v_remain_qty := v_sum_qty - v_r_qty;
        v_final_rate := v_rate * v_temp_count * v_remain_qty;
        UPDATE temp_ledger tl SET "BakiDays" = v_temp_count, "BakiQty" = v_remain_qty, "Amount" = v_final_rate WHERE tl."SerialNo" = v_id;
      END IF;
    END IF;

    v_cnt := v_cnt + 1;
  END LOOP;

  -- Second pass (mirrors #tmp1 in the original): re-filter the whole ledger by the
  -- requested date range (the earlier per-row inserts for "લઇ ગયા"/"આપી ગયા"/"રૂ.જમા"
  -- deliberately skip this filter so BakiDays/Outstanding can look at full history), then
  -- recompute Outstanding as a true running balance in original-row order.
  DROP TABLE IF EXISTS temp_ledger1;
  CREATE TEMP TABLE temp_ledger1 (
    "SerialNo1" bigserial PRIMARY KEY, "SerialNo" bigint, "ItemID" bigint, "ReturnDate" timestamp,
    "ChalanDetailID" bigint, "ItemName" text, "SizeName" text, "Qty" integer, "Rate" decimal(18,2),
    "Description" text, "BakiQty" integer, "BakiDays" integer, "Amount" decimal(18,2), "Outstanding" decimal(18,2)
  ) ON COMMIT DROP;

  -- Original ORDER BY's first CASE ("Description <> X OR Description <> Y") is a tautology
  -- (always true, for any single Description value), so it collapses to plain "ORDER BY SerialNo".
  INSERT INTO temp_ledger1 ("SerialNo","ItemID","ReturnDate","ChalanDetailID","ItemName","SizeName","Qty","Rate","Description","BakiQty","BakiDays","Amount","Outstanding")
  SELECT tl."SerialNo",tl."ItemID",tl."ReturnDate",tl."ChalanDetailID",tl."ItemName",tl."SizeName",tl."Qty",tl."Rate",tl."Description",tl."BakiQty",tl."BakiDays",tl."Amount",tl."Outstanding"
  FROM temp_ledger tl
  WHERE tl."ReturnDate" >= p_from_date AND tl."ReturnDate" <= p_to_date
  ORDER BY tl."SerialNo" ASC;

  -- Equivalent of SQL Server's quirky-update running total (Outstanding = @total, @total += Amount):
  -- each row's Outstanding is the cumulative sum of Amount for all strictly-earlier rows.
  UPDATE temp_ledger1 tl1 SET "Outstanding" = sub.running_total
  FROM (
    SELECT tl2."SerialNo1" AS sn1,
           COALESCE(SUM(tl2."Amount") OVER (ORDER BY tl2."SerialNo1" ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS running_total
    FROM temp_ledger1 tl2
  ) sub
  WHERE tl1."SerialNo1" = sub.sn1;

  -- The original has no explicit final ORDER BY; in practice its output comes out sorted by the
  -- window function's own PARTITION BY ItemName ORDER BY ReturnDate pass (administrative rows with
  -- ItemName='' first, then each item alphabetically, chronological within item).
  RETURN QUERY
  SELECT tl1."SerialNo", TO_CHAR(tl1."ReturnDate",'DD/MM/YYYY'), tl1."ItemName", LEFT(tl1."Description",10), tl1."Qty",
         tl1."BakiQty", tl1."BakiDays", tl1."Rate", tl1."Amount", tl1."Outstanding"
  FROM temp_ledger1 tl1
  ORDER BY tl1."ItemName", tl1."ReturnDate", tl1."SerialNo1";
END;
$$ LANGUAGE plpgsql;
