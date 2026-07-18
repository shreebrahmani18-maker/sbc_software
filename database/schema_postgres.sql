-- Postgres port of the PlateT SQL Server schema. Converted 1:1 from schema.sql (SQL Server DDL):
-- nvarchar/varchar(max) -> text, datetime -> timestamp, bit -> boolean, tinyint -> smallint,
-- IDENTITY -> GENERATED ALWAYS AS IDENTITY. Column names/types otherwise unchanged.

CREATE TABLE "BillDetail" (
  "BillDetailID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "BillID" bigint,
  "ChalanReturnID" bigint
);

CREATE TABLE "BillMaster" (
  "BillID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "BillNo" integer,
  "BillDate" text,
  "ChalanID" bigint,
  "ReturnDate" timestamp,
  "YearID" bigint,
  "CompanyID" bigint
);

CREATE TABLE "ChalanDetail" (
  "ChalanDetailID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "ChalanID" bigint,
  "ItemID" bigint,
  "Qty" integer,
  "Rate" decimal(18, 2),
  "Total" decimal(18, 2)
);

CREATE TABLE "ChalanMaster" (
  "ChalanID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "ChalanNo" integer,
  "ChalanDate" timestamp,
  "ChalanTime" decimal(4, 2),
  "PartyID" bigint,
  "SiteAddress" text,
  "ChequeNo" text,
  "DepositeAmount" decimal(18, 2),
  "YearID" bigint,
  "CompanyID" bigint,
  "IsComplete" boolean DEFAULT false,
  "IsDelete" boolean DEFAULT false
);

CREATE TABLE "ChalanReturnDetail" (
  "ChalanReturnID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "ChalanDetailID" bigint,
  "ReturnQty" bigint,
  "ReturnDate" timestamp,
  "TotalAmount" decimal(18, 2),
  "TotalDays" integer,
  "SafaiKharch" decimal(18, 2),
  "YearID" bigint,
  "LeftQty" integer,
  "ChalanID" bigint
);

CREATE TABLE "CompanyMaster" (
  "CompanyID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "CompanyName" text,
  "Address1" text,
  "Address2" text,
  "Address3" text,
  "Pincode" text,
  "PhoneNumber" text,
  "MobileNumber" text,
  "MobileNumber1" text,
  "MobileNumber2" text,
  "CSTTinNo" text,
  "GSTTinNo" text,
  "CSTTinDate" timestamp,
  "GSTTinDate" timestamp,
  "OwerName" text
);

CREATE TABLE "CompanyYear" (
  "CompanyYearID" smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "CompanyID" bigint,
  "YearID" bigint
);

CREATE TABLE "ItemMaster" (
  "ItemID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "SizeID" bigint,
  "ItemName" text,
  "Rate" decimal(18, 2),
  "ItemStock" integer,
  "CompanyID" bigint
);

CREATE TABLE "KhatavahiDescription" (
  "DescriptionID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "KhatavahiDescription" text,
  "Qty" integer,
  "Amount" decimal(18, 2),
  "DescriptionDate" timestamp,
  "PartyID" bigint
);

CREATE TABLE "PartyDeposite" (
  "PartyDepositeID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "PartyID" bigint,
  "Deposite" decimal(18, 2),
  "DepositeDate" timestamp,
  "YearID" bigint,
  "CompanyID" bigint,
  "IsChalan" boolean,
  "ChalanID" bigint
);

CREATE TABLE "PartyMaster" (
  "PartyID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "PartyName" text,
  "ResidenceAddress" text,
  "MobileNo1" text,
  "MobileNo2" text,
  "PhoneNo" text,
  "IdentityNo" text,
  "IdentityName" text,
  "IDProofType" text,
  "DefenceNo" text,
  "EmailID" text,
  "CompanyID" bigint,
  "Photo" text
);

CREATE TABLE "SizeMaster" (
  "SizeID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "Size" text,
  "CompanyID" bigint
);

CREATE TABLE "UserMaster" (
  "UserID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "Password" text
);

CREATE TABLE "YearMaster" (
  "YearID" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "FromDate" timestamp,
  "ToDate" timestamp,
  "YearGroup" text
);
