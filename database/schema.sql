USE [PlateT]
GO
/****** Object:  UserDefinedFunction [dbo].[GetReturnItemTotal]    Script Date: 2/19/2026 6:03:20 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- [GetReturnItemTotal] 8
CREATE FUNCTION [dbo].[GetReturnItemTotal]
(
	@ChalanID Bigint
)
RETURNS DECIMAL(18,2)
AS
BEGIN
	Declare @Total DECIMAL(18,2)
	SET @Total =  (SELECT SUM(ReturnQty * Rate)
				   FROM ChalanReturnDetail CRD
					JOIN ChalanDetail CD ON CD.ChalanDetailID = CRD.ChalanDetailID
					JOIN ChalanMaster C ON C.ChalanID = CRD.ChalanID					
					WHERE CRD.ChalanID =@ChalanID
				  )

--	Declare @Stock Int
--	
--	
	RETURN @Total 

END
GO
/****** Object:  UserDefinedFunction [dbo].[GetTotalAmount]    Script Date: 2/19/2026 6:03:20 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO





-- Select dbo.GetStock (727)
CREATE FUNCTION [dbo].[GetTotalAmount]
(
	@BillID Bigint
)
RETURNS DECIMAL(18,2)
AS
BEGIN
	Declare @Total DECIMAL(18,2)
	SET @Total =  (SELECT sum(ISNULL(TotalAmount,0))
    			  FROM BillDetail BD
				  JOIN BillMaster B on B.BillID = BD.BillID
				  JOIN ChalanReturnDetail C ON C.ChalanReturnID = BD.ChalanReturnID
				  WHERE BD.BillID = @BillID
				  GROUP BY BD.BillID)

--	Declare @Stock Int
--	
--	
	RETURN @Total 

END



GO
/****** Object:  Table [dbo].[BillDetail]    Script Date: 2/19/2026 6:03:20 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[BillDetail](
	[BillDetailID] [bigint] IDENTITY(1,1) NOT NULL,
	[BillID] [bigint] NULL,
	[ChalanReturnID] [bigint] NULL,
 CONSTRAINT [PK_BillDetail] PRIMARY KEY CLUSTERED 
(
	[BillDetailID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[BillMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[BillMaster](
	[BillID] [bigint] IDENTITY(1,1) NOT NULL,
	[BillNo] [int] NULL,
	[BillDate] [varchar](50) NULL,
	[ChalanID] [bigint] NULL,
	[ReturnDate] [datetime] NULL,
	[YearID] [bigint] NULL,
	[CompanyID] [bigint] NULL,
 CONSTRAINT [PK_BillMaster] PRIMARY KEY CLUSTERED 
(
	[BillID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ChalanDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ChalanDetail](
	[ChalanDetailID] [bigint] IDENTITY(1,1) NOT NULL,
	[ChalanID] [bigint] NULL,
	[ItemID] [bigint] NULL,
	[Qty] [int] NULL,
	[Rate] [decimal](18, 2) NULL,
	[Total] [decimal](18, 2) NULL,
 CONSTRAINT [PK_ChalanDetail] PRIMARY KEY CLUSTERED 
(
	[ChalanDetailID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ChalanMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ChalanMaster](
	[ChalanID] [bigint] IDENTITY(1,1) NOT NULL,
	[ChalanNo] [int] NULL,
	[ChalanDate] [datetime] NULL,
	[ChalanTime] [decimal](4, 2) NULL,
	[PartyID] [bigint] NULL,
	[SiteAddress] [nvarchar](max) NULL,
	[ChequeNo] [nvarchar](max) NULL,
	[DepositeAmount] [decimal](18, 2) NULL,
	[YearID] [bigint] NULL,
	[CompanyID] [bigint] NULL,
	[IsComplete] [bit] NULL,
	[IsDelete] [bit] NULL,
 CONSTRAINT [PK_ChalanMaster] PRIMARY KEY CLUSTERED 
(
	[ChalanID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ChalanReturnDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ChalanReturnDetail](
	[ChalanReturnID] [bigint] IDENTITY(1,1) NOT NULL,
	[ChalanDetailID] [bigint] NULL,
	[ReturnQty] [bigint] NULL,
	[ReturnDate] [datetime] NULL,
	[TotalAmount] [decimal](18, 2) NULL,
	[TotalDays] [int] NULL,
	[SafaiKharch] [decimal](18, 2) NULL,
	[YearID] [bigint] NULL,
	[LeftQty] [int] NULL,
	[ChalanID] [bigint] NULL,
 CONSTRAINT [PK_ItemReturnDetail] PRIMARY KEY CLUSTERED 
(
	[ChalanReturnID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[CompanyMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[CompanyMaster](
	[CompanyID] [bigint] IDENTITY(1,1) NOT NULL,
	[CompanyName] [nvarchar](100) NULL,
	[Address1] [nvarchar](100) NULL,
	[Address2] [nvarchar](100) NULL,
	[Address3] [nvarchar](100) NULL,
	[Pincode] [nvarchar](50) NULL,
	[PhoneNumber] [nvarchar](50) NULL,
	[MobileNumber] [nvarchar](50) NULL,
	[MobileNumber1] [nvarchar](50) NULL,
	[MobileNumber2] [nvarchar](50) NULL,
	[CSTTinNo] [varchar](20) NULL,
	[GSTTinNo] [varchar](20) NULL,
	[CSTTinDate] [datetime] NULL,
	[GSTTinDate] [datetime] NULL,
	[OwerName] [nvarchar](250) NULL,
 CONSTRAINT [PK__CompanyMaster__09DE7BCC] PRIMARY KEY CLUSTERED 
(
	[CompanyID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[CompanyYear]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[CompanyYear](
	[CompanyYearID] [tinyint] IDENTITY(1,1) NOT NULL,
	[CompanyID] [bigint] NULL,
	[YearID] [bigint] NULL,
 CONSTRAINT [PK_CompanyYear] PRIMARY KEY CLUSTERED 
(
	[CompanyYearID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[ItemMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ItemMaster](
	[ItemID] [bigint] IDENTITY(1,1) NOT NULL,
	[SizeID] [bigint] NULL,
	[ItemName] [nvarchar](250) NULL,
	[Rate] [decimal](18, 2) NULL,
	[ItemStock] [int] NULL,
	[CompanyID] [bigint] NULL,
 CONSTRAINT [PK_ItemMaster] PRIMARY KEY CLUSTERED 
(
	[ItemID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[KhatavahiDescription]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[KhatavahiDescription](
	[DescriptionID] [bigint] IDENTITY(1,1) NOT NULL,
	[KhatavahiDescription] [nvarchar](max) NULL,
	[Qty] [int] NULL,
	[Amount] [decimal](18, 2) NULL,
	[DescriptionDate] [datetime] NULL,
	[PartyID] [bigint] NULL,
 CONSTRAINT [PK_KhatavahiDescription] PRIMARY KEY CLUSTERED 
(
	[DescriptionID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PartyDeposite]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PartyDeposite](
	[PartyDepositeID] [bigint] IDENTITY(1,1) NOT NULL,
	[PartyID] [bigint] NULL,
	[Deposite] [decimal](18, 2) NULL,
	[DepositeDate] [datetime] NULL,
	[YearID] [bigint] NULL,
	[CompanyID] [bigint] NULL,
	[IsChalan] [bit] NULL,
	[ChalanID] [bigint] NULL,
 CONSTRAINT [PK_PartyDeposite] PRIMARY KEY CLUSTERED 
(
	[PartyDepositeID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[PartyMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[PartyMaster](
	[PartyID] [bigint] IDENTITY(1,1) NOT NULL,
	[PartyName] [nvarchar](500) NULL,
	[ResidenceAddress] [nvarchar](max) NULL,
	[MobileNo1] [nvarchar](50) NULL,
	[MobileNo2] [nvarchar](50) NULL,
	[PhoneNo] [nvarchar](50) NULL,
	[IdentityNo] [varchar](30) NULL,
	[IdentityName] [nvarchar](250) NULL,
	[IDProofType] [varchar](50) NULL,
	[DefenceNo] [varchar](30) NULL,
	[EmailID] [varchar](150) NULL,
	[CompanyID] [bigint] NULL,
	[Photo] [varchar](max) NULL,
 CONSTRAINT [PK_PartyMaster] PRIMARY KEY CLUSTERED 
(
	[PartyID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [dbo].[SizeMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[SizeMaster](
	[SizeID] [bigint] IDENTITY(1,1) NOT NULL,
	[Size] [nvarchar](50) NULL,
	[CompanyID] [bigint] NULL,
 CONSTRAINT [PK_SizeMaster] PRIMARY KEY CLUSTERED 
(
	[SizeID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[UserMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[UserMaster](
	[UserID] [bigint] IDENTITY(1,1) NOT NULL,
	[Password] [varchar](50) NULL,
 CONSTRAINT [PK_UserMaster] PRIMARY KEY CLUSTERED 
(
	[UserID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[YearMaster]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[YearMaster](
	[YearID] [bigint] IDENTITY(1,1) NOT NULL,
	[FromDate] [datetime] NULL,
	[ToDate] [datetime] NULL,
	[YearGroup] [varchar](50) NULL,
 CONSTRAINT [PK_YearMaster] PRIMARY KEY CLUSTERED 
(
	[YearID] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
ALTER TABLE [dbo].[ChalanMaster] ADD  CONSTRAINT [DF_ChalanMaster_IsComplete]  DEFAULT ((0)) FOR [IsComplete]
GO
ALTER TABLE [dbo].[ChalanMaster] ADD  CONSTRAINT [DF_ChalanMaster_IsDelete]  DEFAULT ((0)) FOR [IsDelete]
GO
ALTER TABLE [dbo].[PartyMaster] ADD  CONSTRAINT [DF_PartyMaster_IdentityNo]  DEFAULT ('') FOR [IdentityNo]
GO
ALTER TABLE [dbo].[PartyMaster] ADD  CONSTRAINT [DF_PartyMaster_DefenceNo]  DEFAULT ('') FOR [DefenceNo]
GO
ALTER TABLE [dbo].[BillDetail]  WITH CHECK ADD  CONSTRAINT [FK_BillDetail_BillMaster] FOREIGN KEY([BillID])
REFERENCES [dbo].[BillMaster] ([BillID])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[BillDetail] CHECK CONSTRAINT [FK_BillDetail_BillMaster]
GO
ALTER TABLE [dbo].[ChalanDetail]  WITH CHECK ADD  CONSTRAINT [FK_ChalanDetail_ChalanMaster] FOREIGN KEY([ChalanID])
REFERENCES [dbo].[ChalanMaster] ([ChalanID])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[ChalanDetail] CHECK CONSTRAINT [FK_ChalanDetail_ChalanMaster]
GO
ALTER TABLE [dbo].[ChalanReturnDetail]  WITH CHECK ADD  CONSTRAINT [FK_ChalanReturnDetail_ChalanDetail] FOREIGN KEY([ChalanDetailID])
REFERENCES [dbo].[ChalanDetail] ([ChalanDetailID])
ON DELETE CASCADE
GO
ALTER TABLE [dbo].[ChalanReturnDetail] CHECK CONSTRAINT [FK_ChalanReturnDetail_ChalanDetail]
GO
/****** Object:  StoredProcedure [dbo].[BillDetailInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[BillDetailInsert]
(
	@BillID bigint
   ,@ChalanReturnID bigint
)
AS
BEGIN
	INSERT INTO [BillDetail]
           ([BillID]
           ,[ChalanReturnID])
     VALUES
			(@BillID
           ,@ChalanReturnID)
END           
GO
/****** Object:  StoredProcedure [dbo].[BillMasterInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [dbo].[BillMasterInsert]
(
	@BillNo int
   ,@BillDate varchar(50) 
   ,@YearID bigint
   ,@CompanyID BIGINT
   ,@ReturnDate datetime
   ,@ChalanID bigint
)
AS
BEGIN 
	INSERT INTO [BillMaster]
			   ([BillNo]
			   ,[BillDate]			   
			   ,[YearID]
			   ,[CompanyID]
               ,[ReturnDate]
			   ,[ChalanID])
		 VALUES
				(@BillNo
			   ,@BillDate			   
			   ,@YearID
               ,@CompanyID
			   ,@ReturnDate
               ,@ChalanID)
END


GO
/****** Object:  StoredProcedure [dbo].[ChalanDetailDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[ChalanDetailDelete]
(
	@ChalanDetailID bigint
)
AS
BEGIN

	IF EXISTS(SELECT ChalanDetailID FROM ChalanReturnDetail WHERE ChalanDetailID =@ChalanDetailID)
	BEGIN
	
		Select 0 As Deleted

	END
	ELSE
	BEGIN
		
		DELETE
		  FROM ChalanDetail
		 WHERE ChalanDetailID =@ChalanDetailID
		
		Select 1 As Deleted

	END

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanDetailForReturn]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- [ChalanDetailForReturn] 18
CREATE PROCEDURE [dbo].[ChalanDetailForReturn]
(
	@ChalanID bigint
)
AS
BEGIN
	SELECT CD.[ChalanID]
			,CD.[ItemID]
			,[Qty] 
			,CD.[Rate]
			,CR.[TotalAmount]
			,MAX(ItemName) AS ItemName
			,CR.ChalanDetailID
			,MAX(Size) AS Size
			,SUM(ReturnQty)  AS ReturnQty
			,CONVERT(CHAR(10),ReturnDate,105) AS ReturnDate
			,TotalDays
			,MAX(ChalanReturnID) AS ChalanReturnID
			--,(Qty - SUM(ReturnQty)) AS LeftQty
			,(Qty - ISNULL((SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CR.ChalanDetailID GROUP BY ChalanDetailID),0)) AS LeftQty
			--,(ISNULL((SELECT sum(SafaiKharch) FROM ChalanReturnDetail WHERE ChalanDetailID = CR.ChalanDetailID ),0)) AS SafaiKharch
			,SafaiKharch
	FROM ChalanReturnDetail CR
	JOIN ChalanDetail CD ON CD.ChalanDetailID = CR.ChalanDetailID
	JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID
	JOIN ItemMaster I ON I.ItemID = CD.ItemID
	JOIN SizeMaster S ON S.SizeID = I.SizeID
	WHERE CD.ChalanID =@ChalanID 
	GROUP BY CR.ChalanDetailID,CD.ChalanID,CD.ItemID,CD.Rate,Qty,CD.Total,ReturnDate,CR.TotalAmount,TotalDays,SafaiKharch
	ORDER BY ChalanReturnID 

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanDetailGet]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

--[ChalanDetailGet] 15
CREATE PROCEDURE [dbo].[ChalanDetailGet]

	@ChalanID bigint

AS
BEGIN

	SELECT CD.ChalanID,CD.ItemID,Qty,CD.Rate,Total,ItemName,
		   ChalanDetailID,Size,
		   ISNULL((SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID GROUP BY ChalanDetailID),0) AS ReturnQty,
		   (Qty - ISNULL((SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID GROUP BY ChalanDetailID),0)) AS LeftQty,
		   CONVERT(CHAR(10), ISNULL((select top 1 dateadd(day,1,ReturnDate) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID order BY ChalanReturnID desc),ChalanDate),103) AS LastChalanDate			
	  FROM ChalanDetail CD
	  JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID 
	  JOIN ItemMaster I ON I.ItemID = CD.ItemID
	  JOIN SizeMaster S ON S.SizeID = I.SizeID
	 WHERE CD.ChalanID =@ChalanID

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanDetailInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ChalanDetailInsert]

	@ChalanID bigint
   ,@ItemID bigint
   ,@Qty int
   ,@Rate decimal(18,2)
   ,@Total decimal(18,2)

AS
BEGIN

	INSERT INTO ChalanDetail(ChalanID,ItemID,Qty,Rate,Total)
					  VALUES(@ChalanID,@ItemID,@Qty,@Rate,@Total)

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanDetailUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ChalanDetailUpdate]

	@ChalanDetailID bigint
   ,@ChalanID bigint
   ,@ItemID bigint
   ,@Qty int
   ,@Rate decimal(18,2)
   ,@Total decimal(18,2)

AS
BEGIN

	UPDATE ChalanDetail
	   SET ChalanID =@ChalanID
		  ,ItemID =@ItemID
		  ,Qty =@Qty
		  ,Rate =@Rate
		  ,Total =@Total
	 WHERE ChalanDetailID =@ChalanDetailID

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanMasterDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[ChalanMasterDelete]

	@ChalanID bigint

AS
BEGIN

	DELETE
	  FROM ChalanMaster
	 WHERE ChalanID = @ChalanID

	Declare @PartyDepositeID bigint
			Set @PartyDepositeID = Isnull((Select PartyDepositeID From PartyDeposite Where ChalanID = @ChalanID),0)

	IF(@PartyDepositeID > 0)
	BEGIN

		Delete
		  From PartyDeposite
		 Where PartyDepositeID = @PartyDepositeID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanMasterDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO







CREATE PROCEDURE [dbo].[ChalanMasterDetail] --[ChalanMasterDetail] 4,1,1
(
	@ChalanNo bigint
	,@YearID bigint
	,@CompanyID bigint
)
AS
BEGIN
	SELECT CONVERT(VARCHAR(10),ChalanDate,105) AS ChalanDate
			,ChalanNo
			,ChalanTime
			,SiteAddress
			,ChalanID
			,C.PartyID
			,PartyName
			,ChequeNo
			,DepositeAmount
			,MobileNo1
	FROM ChalanMaster C
	JOIN PartyMaster P ON P.PartyID = C.PartyID
	WHERE ChalanNo = @ChalanNo
		AND YearID =@YearID
		AND C.CompanyID =@CompanyID
		
END







GO
/****** Object:  StoredProcedure [dbo].[ChalanMasterInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[ChalanMasterInsert]
(
	@ChalanNo int
   ,@ChalanDate datetime
   ,@ChalanTime decimal(4,2)
   ,@PartyID bigint
   ,@SiteAddress nvarchar(max)
   --,@TotalAmount decimal(18,2)
   ,@ChequeNo nvarchar(max)
   ,@DepositeAmount decimal(18,2)
   ,@CompanyID bigint
   ,@YearID bigint
)
AS
BEGIN

	INSERT INTO ChalanMaster(ChalanNo,ChalanDate,ChalanTime,PartyID,
							 SiteAddress,ChequeNo,DepositeAmount,
							 CompanyID,YearID)
					  VALUES(@ChalanNo,@ChalanDate,@ChalanTime,@PartyID,
							 @SiteAddress,@ChequeNo,@DepositeAmount,
							 @CompanyID,@YearID)
	
	Declare @ChallanID int
		Set @ChallanID = (Select IDENT_CURRENT('ChalanMaster'))

	IF(@DepositeAmount > 0)
	BEGIN

		Insert Into PartyDeposite(PartyID,Deposite,DepositeDate,YearID,CompanyID,IsChalan,ChalanID)
						   Values(@PartyID,@DepositeAmount,@ChalanDate,@YearID,@CompanyID,1,@ChallanID)

	END

	Select @ChallanID As ChallanID

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanMasterUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


CREATE PROCEDURE [dbo].[ChalanMasterUpdate]
		
    @ChalanID bigint
   ,@ChalanDate datetime
   ,@ChalanTime decimal(4,2)
   ,@PartyID bigint
   ,@SiteAddress nvarchar(max)
   ,@ChequeNo nvarchar(max)
   ,@DepositeAmount decimal(18,2)
   ,@CompanyID bigint
   ,@YearID bigint

AS
BEGIN

	UPDATE ChalanMaster
	   SET PartyID =@PartyID
		  ,SiteAddress =@SiteAddress	
		  ,ChalanDate =@ChalanDate
		  ,ChalanTime =@ChalanTime
		  ,ChequeNo =@ChequeNo
		  ,DepositeAmount =@DepositeAmount	
		  ,CompanyID =@CompanyID
		  ,YearID=@YearID
	 WHERE ChalanID =@ChalanID	

	Declare @PartyDepositeID bigint
		Set @PartyDepositeID = Isnull((Select PartyDepositeID From PartyDeposite Where ChalanID = @ChalanID),0)

	IF(@PartyDepositeID > 0)
	BEGIN

		Update PartyDeposite
		   Set Deposite = @DepositeAmount
		 Where PartyDepositeID = @PartyDepositeID

	END
	ELSE
	BEGIN

		Insert Into PartyDeposite(PartyID,Deposite,DepositeDate,YearID,CompanyID,IsChalan,ChalanID)
						   Values(@PartyID,@DepositeAmount,@ChalanDate,@YearID,@CompanyID,1,@ChalanID)

	END

END
GO
/****** Object:  StoredProcedure [dbo].[ChalanReturnDetailInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ChalanReturnDetailInsert]
(
    @ChalanID int
   ,@ChalanDetailID bigint
   ,@ReturnQty bigint
   ,@ReturnDate datetime
   ,@TotalAmount decimal(18,2)
   ,@TotalDays int
   ,@SafaiKharch decimal(18,2)
   ,@YearID bigint
   ,@LeftQty int
)
AS
BEGIN

	INSERT INTO ChalanReturnDetail(ChalanDetailID,ReturnQty,ReturnDate,TotalAmount,
								   TotalDays,SafaiKharch,YearID,LeftQty,ChalanID)
							VALUES(@ChalanDetailID,@ReturnQty,@ReturnDate,@TotalAmount,
								   @TotalDays,@SafaiKharch,@YearID,@LeftQty,@ChalanID)

END
GO
/****** Object:  StoredProcedure [dbo].[ChallanReturnDetailDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[ChallanReturnDetailDelete]

	@ChallanReturnID bigint

AS
BEGIN

	Delete
	  From ChalanReturnDetail
	 Where ChalanReturnID = @ChallanReturnID

END
GO
/****** Object:  StoredProcedure [dbo].[CheckBillExists]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [dbo].[CheckBillExists]
(
		@ReturnDate varchar(50)
		,@ChalanID bigint
)
AS
BEGIN
	SELECT BillID FROM BillMaster 
	WHERE CONVERT(CHAR(10),ReturnDate,105)=@ReturnDate AND ChalanID =@ChalanID
--	DECLARE @Value AS bit
--	IF EXISTS (SELECT  CONVERT(CHAR(10),ReturnDate,105) FROM BillMaster WHERE CONVERT(CHAR(10),ReturnDate,105)=@ReturnDate AND ChalanID =@ChalanID)
--		BEGIN
--
--			SET @Value =1
--		END 
--	ELSE
--		BEGIN	
--			SET @Value =0				
--		END
--	SELECT @Value

END


GO
/****** Object:  StoredProcedure [dbo].[CheckChalanDetailID]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[CheckChalanDetailID]
(
	@ChalanDetailID bigint
)
AS
BEGIN
	DECLARE @Value AS bit
	
	IF EXISTS (SELECT ChalanDetailID FROM ChalanReturnDetail WHERE ChalanDetailID =@ChalanDetailID)
		BEGIN
			SET @Value =1
		END
	ELSE
		BEGIN
			SET @Value=0
		END
	SELECT @Value 
END
GO
/****** Object:  StoredProcedure [dbo].[CheckIsChalanDetailExists]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[CheckIsChalanDetailExists]
(
	@ChalanID bigint
	,@ItemID bigint	
	,@Rate decimal(18,2)
	
)
AS
BEGIN
	SELECT ChalanDetailID
	FROM ChalanDetail
	WHERE ChalanID =@ChalanID
		AND ItemID =@ItemID	   
		AND Rate=@Rate
		
END
GO
/****** Object:  StoredProcedure [dbo].[CheckIsChalanReturnDetailExists]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

--CheckIsChalanReturnDetailExists 101,'20-04-2016',33
CREATE PROCEDURE [dbo].[CheckIsChalanReturnDetailExists]
(
		@ChalanReturnID bigint
	   ,@ReturnDate varchar(10)
		,@ChalanDetailID bigint
)
AS
BEGIN
	IF (@ChalanReturnID <>0)
		BEGIN
				SELECT ChalanReturnID
				FROM ChalanReturnDetail
				WHERE ChalanReturnID =@ChalanReturnID
				AND CONVERT(CHAR(10),ReturnDate,105) = @ReturnDate
				AND ChalanDetailID =@ChalanDetailID
		END
	ELSE
		BEGIN
				SELECT ChalanDetailID
				FROM ChalanReturnDetail
				WHERE ChalanDetailID =@ChalanDetailID
				AND CONVERT(CHAR(10),ReturnDate,105) = @ReturnDate
		END
END
GO
/****** Object:  StoredProcedure [dbo].[CheckPartyDeposite]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
--[CheckPartyDeposite] 5,'21-04-2016'
CREATE PROCEDURE [dbo].[CheckPartyDeposite]
(
	@PartyID bigint
	,@DepositeDate varchar(20)
)
AS
BEGIN
	DECLARE @Str AS INT
	IF EXISTS (SELECT PartyDepositeID FROM PartyDeposite 
			   WHERE PartyID =@PartyID AND CONVERT(CHAR(10),DepositeDate,105) = @DepositeDate)
		BEGIN
			SET @Str = (SELECT PartyDepositeID FROM PartyDeposite 
			   WHERE PartyID =@PartyID AND CONVERT(CHAR(10),DepositeDate,105) = @DepositeDate)
		END
	ELSE 
		BEGIN
			SET @Str =0
		END
	SELECT @Str
END
GO
/****** Object:  StoredProcedure [dbo].[CheckSizeExists]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[CheckSizeExists]
(
		@Size nvarchar(50)
		,@CompanyID bigint
)
AS
BEGIN
	DECLARE @Value AS bit
	IF EXISTS (SELECT Size FROM SizeMaster WHERE Size =@Size AND CompanyID =@CompanyID)
		BEGIN
			SET @Value =1		
		END
	ELSE
		BEGIN
			SET @Value =0
		END
	SELECT @Value
END
GO
/****** Object:  StoredProcedure [dbo].[CheckUserLogin]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- [CheckUserLogin] '123',3
CREATE PROCEDURE [dbo].[CheckUserLogin]

	@Password varchar(10),
	@YearID bigint

AS
BEGIN

	Select UserID
	  From UserMaster
	 Where Password = @Password

	SELECT C.CompanyID,CompanyName,MobileNumber2,MobileNumber1,OwerName,
		   Address1,Address2,Address3,Pincode,PhoneNumber,MobileNumber,
		   CSTTinNo,GSTTinNo,convert(varchar(10),CSTTinDate,105) As CSTTinDate,
		   Convert(varchar(10),GSTTinDate,105) As GSTTinDate
	  FROM CompanyMaster C
	  Join CompanyYear CY On CY.CompanyID = C.CompanyID
       And YearID = @YearID

END
GO
/****** Object:  StoredProcedure [dbo].[CompanyInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[CompanyInsert]

	@CompanyName nvarchar(100)
   ,@Address1 nvarchar(100)
   ,@Address2 nvarchar(100)
   ,@Address3 nvarchar(100)
   ,@Pincode nvarchar(6)
   ,@PhoneNumber nvarchar(14)
   ,@MobileNumber nvarchar(14)
   ,@MobileNumber1 nvarchar(14)
   ,@MobileNumber2 nvarchar(14)
   ,@CSTTinNo varchar(20)
   ,@GSTTinNo varchar(20)
   ,@CSTTinDate Datetime
   ,@GSTTinDate Datetime
   ,@OwnerName nvarchar(250)

AS
BEGIN

	IF EXISTS(Select CompanyName From CompanyMaster Where CompanyName = @CompanyName)
	BEGIN

		Select 0 As CompanyID

	END
	ELSE
	BEGIN

		INSERT INTO CompanyMaster(CompanyName,Address1,Address2,Address3,
								  Pincode,PhoneNumber,MobileNumber,MobileNumber1,
								  MobileNumber2,CSTTinNo,GSTTinNo,CSTTinDate,
								  GSTTinDate,OwerName)
						   VALUES(@CompanyName,@Address1,@Address2,@Address3,
								  @Pincode,@PhoneNumber,@MobileNumber,@MobileNumber1,
								  @MobileNumber2,@CSTTinNo,@GSTTinNo,@CSTTinDate,
								  @GSTTinDate,@OwnerName)

		Declare @CompanyID bigint
			Set @CompanyID = (Select IDENT_CURRENT('CompanyMaster'))

		Select @CompanyID As CompanyID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[CompanyUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[CompanyUpdate]

	@CompanyID int
   ,@CompanyName nvarchar(100)
   ,@EditedCompanyName nvarchar(100)
   ,@Address1 nvarchar(100)
   ,@Address2 nvarchar(100)
   ,@Address3 nvarchar(100)
   ,@Pincode nvarchar(6)
   ,@PhoneNumber nvarchar(14)
   ,@MobileNumber nvarchar(14)
   ,@MobileNumber1 nvarchar(14)
   ,@MobileNumber2 nvarchar(14)
   ,@CSTTinNo varchar(20)
   ,@GSTTinNo varchar(20)
   ,@CSTTinDate Datetime
   ,@GSTTinDate Datetime
   ,@OwnerName nvarchar(250)

AS
BEGIN

	IF EXISTS(Select CompanyName From CompanyMaster Where CompanyName = @CompanyName)
	BEGIN

		IF(@CompanyName = @EditedCompanyName)
		BEGIN

			UPDATE CompanyMaster
			   SET CompanyName=@CompanyName
				  ,Address1=@Address1
				  ,Address2=@Address2
				  ,Address3=@Address3
				  ,Pincode=@Pincode
				  ,PhoneNumber=@PhoneNumber
				  ,MobileNumber=@MobileNumber
				  ,MobileNumber1=@MobileNumber1
				  ,MobileNumber2=@MobileNumber2
				  ,CSTTinNo = @CSTTinNo
				  ,GSTTinNo = @GSTTinNo
				  ,CSTTinDate = @CSTTinDate
				  ,GSTTinDate = @GSTTinDate
				  ,OwerName =@OwnerName
			 WHERE CompanyID=@CompanyID

			Select @CompanyID As CompanyID

		END
		ELSE
		BEGIN

			Select 0 As CompanyID

		END

	END
	ELSE
	BEGIN

		UPDATE CompanyMaster
		   SET CompanyName=@CompanyName
			  ,Address1=@Address1
			  ,Address2=@Address2
			  ,Address3=@Address3
			  ,Pincode=@Pincode
			  ,PhoneNumber=@PhoneNumber
			  ,MobileNumber=@MobileNumber
			  ,MobileNumber1=@MobileNumber1
			  ,MobileNumber2=@MobileNumber2
			  ,CSTTinNo = @CSTTinNo
			  ,GSTTinNo = @GSTTinNo
			  ,CSTTinDate = @CSTTinDate
			  ,GSTTinDate = @GSTTinDate
			  ,OwerName =@OwnerName
	     WHERE CompanyID=@CompanyID

		Select @CompanyID As CompanyID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[DeleteWholeChallan]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[DeleteWholeChallan]
(
	@ChalanID bigint
)
AS
BEGIN
	DELETE FROM ChalanMaster
	WHERE ChalanID =@ChalanID
	DELETE FROM BillMaster
	WHERE ChalanID =@ChalanID
END
GO
/****** Object:  StoredProcedure [dbo].[FillCompanyDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

--[FillCompanyDetail] 1
CREATE proc [dbo].[FillCompanyDetail]

	@CompanyName nvarchar(100)

AS
BEGIN

	SELECT CompanyID,CompanyName,MobileNumber2,MobileNumber1,OwerName,
		   Address1,Address2,Address3,Pincode,PhoneNumber,MobileNumber,
		   CSTTinNo,GSTTinNo,convert(varchar(10),CSTTinDate,105) As CSTTinDate,
		   Convert(varchar(10),GSTTinDate,105) As GSTTinDate
	  FROM CompanyMaster
	Where CompanyName Like N'%' + @CompanyName + '%'
		
END
GO
/****** Object:  StoredProcedure [dbo].[GenerateBillNo]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [dbo].[GenerateBillNo]
(
		@YearID bigint
		,@CompanyID bigint
)
AS
BEGIN
	SELECT isnull(MAX((isnull(BillNo,'0'))),0)+ 1 AS ChalanNo
	FROM BillMaster
	WHERE YearID=@YearID AND CompanyID =@CompanyID
END



GO
/****** Object:  StoredProcedure [dbo].[GenerateChalanNo]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[GenerateChalanNo]

	@YearID bigint
   ,@CompanyID bigint

AS
BEGIN

	SELECT isnull(MAX(ChalanNo),0) + 1 AS ChalanNo
	  FROM ChalanMaster
	 WHERE YearID=@YearID
	   AND CompanyID = @CompanyID

END
GO
/****** Object:  StoredProcedure [dbo].[GetChalanReturnForBill]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

--[GetChalanReturnForBill] 3,'26-02-2016'
CREATE PROCEDURE [dbo].[GetChalanReturnForBill]
(
	 @ChalanID bigint
	,@ReturnDate varchar(50)
)
AS
BEGIN
	SELECT ChalanReturnID
	FROM ChalanReturnDetail CD
	WHERE CONVERT(CHAR(10),ReturnDate,105) = @ReturnDate
		  AND ChalanID =@ChalanID
		  
END

GO
/****** Object:  StoredProcedure [dbo].[GetChalanReturnTotal]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


--GetChalanReturnTotal '17-04-2016'
CREATE PROCEDURE [dbo].[GetChalanReturnTotal]
(
	@ChallanId bigint,
	@ReturnDate varchar(20)	
)
AS
BEGIN
	SELECT SUM(TotalAmount) AS SubTotal
		   ,(SELECT SUM(TotalAmount) FROM ChalanReturnDetail WHERE ChalanID = CD.ChalanID GROUP BY ChalanID) AS FinalTotal
	FROM ChalanReturnDetail CD 
	WHERE CONVERT(char(10),ReturnDate,105) = @ReturnDate
    and	ChalanID = @ChallanId
	GROUP BY ReturnDate,CD.ChalanID	
END

GO
/****** Object:  StoredProcedure [dbo].[GetCompanyName]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [dbo].[GetCompanyName]
	@CompanyName varchar(100)
AS
BEGIN
	SELECT C.[CompanyID]
		   ,[CompanyName],
			Address1,Address2,Address3,Pincode,PhoneNumber,MobileNumber,CSTTinNo,GSTTinNo
	,convert(varchar(15),CSTTinDate,105) as CSTTinDate,Convert(varchar(15),GSTTinDate,105) as GSTTinDate
	FROM [dbo].[CompanyMaster] C
	Where CompanyName like @CompanyName+'%' 
END








GO
/****** Object:  StoredProcedure [dbo].[GetDescription]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[GetDescription]
(
	@Description nvarchar(500)
)
AS
BEGIN
	SELECT DISTINCT KhatavahiDescription
	FROM KhatavahiDescription
	WHERE KhatavahiDescription Like @Description + N'%'
END
GO
/****** Object:  StoredProcedure [dbo].[GetItemName]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


--[GetItemName] '',0
CREATE PROCEDURE [dbo].[GetItemName]
(
	@ItemName nvarchar(200),
	@CompanyID Bigint
)
AS
BEGIN
	SELECT I.SizeID	
			,ItemName
			,Rate
			,ItemStock
			,I.CompanyID
,ItemID
	,Size
	FROM ItemMaster I
	JOIN SizeMaster S ON S.SizeID = I.SizeID
	Where ItemName Like @ItemName + N'%'
	   And I.CompanyID = @CompanyID
	 Order By ItemName Asc
END



GO
/****** Object:  StoredProcedure [dbo].[GetKhatavahiDescription]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[GetKhatavahiDescription]
AS
BEGIN
	SELECT KhatavahiDescription
			,Qty
			,Amount
			,CONVERT(CHAR(10),DescriptionDate,103) AS DescriptionDate
			,DescriptionID 
			,PartyName
			,K.PartyID
	FROM KhatavahiDescription K
	JOIN PartyMaster P ON P.PartyID = K.PartyID
	ORDER BY DescriptionID DESC
END
GO
/****** Object:  StoredProcedure [dbo].[GetPartyName]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[GetPartyName]
(
	@PartyName nvarchar(550)
	,@CompanyID bigint
)
AS
BEGIN
	SELECT  [PartyName]
           ,[ResidenceAddress]          
           ,[MobileNo1]
			,[MobileNo2]
           ,[PhoneNo]
           ,[IdentityName]
           ,[EmailID]
           ,[CompanyID]
			,[PartyID]
	FROM PartyMaster
	WHERE PartyName LIKE @PartyName  + N'%'
	And CompanyID = @CompanyID
	 Order By PartyName Asc
END
GO
/****** Object:  StoredProcedure [dbo].[GetQuickPartyChallan]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[GetQuickPartyChallan]

	@PartyID bigint

AS
BEGIN

	SELECT * FROM 
   (
		SELECT PartyName
			  ,ChalanNo
			  ,CONVERT(CHAR(10),ChalanDate,103) AS ChalanDate
			  ,ChalanID
			  ,(Select SUM(Total)
				  FROM ChalanDetail
				 WHERE ChalanID = C.ChalanID
				 GROUP BY ChalanID) - isnull([dbo].[GetReturnItemTotal](C.ChalanID),0) AS Total
			  ,MobileNo1,SiteAddress,ChequeNo,DepositeAmount
	      FROM ChalanMaster C
	      JOIN PartyMaster P ON P.PartyID = C.PartyID
	       AND C.PartyID = @PartyID
	) A
	WHERE Total <> 0.00

END
GO
/****** Object:  StoredProcedure [dbo].[GetSizeName]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
--[GetSizeName] 0,N'3'
CREATE PROCEDURE [dbo].[GetSizeName]
(
	@CompanyID bigint
	,@Size nvarchar(120)
)
AS
BEGIN
	SELECT SizeID,Size
	FROM SizeMaster
	WHERE Size LIKE @Size + '%'
	--AND CompanyID =@CompanyID
	ORDER BY Size ASC
END
GO
/****** Object:  StoredProcedure [dbo].[GetYearData]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[GetYearData]	

AS
BEGIN
	Select YearID,Convert(Varchar(10),FromDate,105) As FromDate,
		Convert(Varchar(10),ToDate,105) As ToDate,YearGroup
	  From YearMaster
	 Order By YearGroup desc

END
GO
/****** Object:  StoredProcedure [dbo].[GetYearWiseCompanyList]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- GetYearWiseCompanyList 3
CREATE Procedure [dbo].[GetYearWiseCompanyList]

	@YearID bigint

As
BEGIN

	SELECT C.CompanyID,CompanyName,MobileNumber2,MobileNumber1,OwerName,
		   Address1,Address2,Address3,Pincode,PhoneNumber,MobileNumber,
		   CSTTinNo,GSTTinNo,convert(varchar(10),CSTTinDate,105) As CSTTinDate,
		   Convert(varchar(10),GSTTinDate,105) As GSTTinDate
	  FROM CompanyMaster C
	  Join CompanyYear CY On CY.CompanyID = C.CompanyID
       And YearID = @YearID

END
GO
/****** Object:  StoredProcedure [dbo].[ItemMasterDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ItemMasterDelete]

	@ItemID bigint

AS
BEGIN

	IF EXISTS(SELECT ItemID FROM ChalanDetail WHERE ItemID = @ItemID)
	BEGIN

		Select 0 As Deleted

	END
	ELSE
	BEGIN

		DELETE
		  FROM ItemMaster
		 WHERE ItemID =@ItemID

		Select 1 As Deleted

	END

END
GO
/****** Object:  StoredProcedure [dbo].[ItemMasterDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ItemMasterDetail]

	@ItemName nvarchar(250)

AS
BEGIN

	SELECT ItemID,ItemName,Rate,ItemStock,I.CompanyID,I.SizeID,
		   Size
	  FROM ItemMaster I
	  JOIN SizeMaster S ON S.SizeID = I.SizeID
	   And ItemName Like N'%' + @ItemName + '%'

END
GO
/****** Object:  StoredProcedure [dbo].[ItemMasterInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[ItemMasterInsert]

	@SizeID bigint
   ,@ItemName nvarchar(250)
   ,@Rate decimal(18,2)
   ,@ItemStock int
   ,@CompanyID bigint

AS
BEGIN

	IF EXISTS(Select ItemID From ItemMaster Where ItemName = @ItemName And SizeID = @SizeID)
	BEGIN

		Select 0 As ItemID

	END
	ELSE
	BEGIN

		INSERT INTO ItemMaster(SizeID,ItemName,Rate,ItemStock,CompanyID)
						VALUES(@SizeID,@ItemName,@Rate,@ItemStock,@CompanyID)

		Declare @ItemID bigint
			Set @ItemID = (Select IDENT_CURRENT('ItemMaster'))

		Select @ItemID As ItemID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[ItemMasterUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[ItemMasterUpdate]

	@ItemID bigint
   ,@SizeID bigint
   ,@EditedSizeID bigint
   ,@ItemName nvarchar(250)
   ,@EditedItemName nvarchar(250)
   ,@Rate decimal(18,2)
   ,@ItemStock int
   ,@CompanyID bigint

AS
BEGIN

	IF EXISTS(Select ItemID From ItemMaster Where ItemName = @ItemName And SizeID = @SizeID)
	BEGIN

		IF(@ItemName = @EditedItemName And @SizeID = @EditedSizeID)
		BEGIN

			UPDATE ItemMaster
			   SET SizeID =@SizeID
				  ,ItemName =@ItemName
				  ,Rate =@Rate
				  ,ItemStock =@ItemStock
				  ,CompanyID =@CompanyID
			 WHERE ItemID =@ItemID

			Select @ItemID As ItemID

		END
		ELSE
		BEGIN

			Select 0 As ItemID

		END

	END
	ELSE
	BEGIN

		UPDATE ItemMaster
		   SET SizeID =@SizeID
			  ,ItemName =@ItemName
			  ,Rate =@Rate
			  ,ItemStock =@ItemStock
			  ,CompanyID =@CompanyID
		 WHERE ItemID =@ItemID

		Select @ItemID As ItemID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[KhatavahiDescriptionDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[KhatavahiDescriptionDelete]

	@DescrptionID bigint

AS
BEGIN

	Delete
	  From KhatavahiDescription
	 Where DescriptionID = @DescrptionID

END
GO
/****** Object:  StoredProcedure [dbo].[KhatavahiDescriptionInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[KhatavahiDescriptionInsert]
(
	@KhatavahiDescription nvarchar(max)
   ,@Qty int
   ,@Amount decimal(18,2)
   ,@DescriptionDate datetime
   ,@PartyID bigint
)
AS
BEGIN

INSERT INTO [KhatavahiDescription]
           ([KhatavahiDescription]
           ,[Qty]
           ,[Amount]
           ,[DescriptionDate]
		   ,[PartyID])
     VALUES
			(@KhatavahiDescription
           ,@Qty
           ,@Amount
           ,@DescriptionDate
		   ,@PartyID)
END
GO
/****** Object:  StoredProcedure [dbo].[KhatavahiDescriptionUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[KhatavahiDescriptionUpdate]
(
		@KhatavahiDescription nvarchar(max)
       ,@Qty int
       ,@Amount decimal(18,2)
       ,@DescriptionDate datetime
	   ,@DescriptionID bigint
	   ,@PartyID bigint
)
AS
BEGIN
	UPDATE KhatavahiDescription
	SET KhatavahiDescription =@KhatavahiDescription
		,Qty =@Qty
		,Amount =@Amount
		,DescriptionDate =@DescriptionDate
		,PartyID =@PartyID
	WHERE DescriptionID =@DescriptionID
END
GO
/****** Object:  StoredProcedure [dbo].[ListBill]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ListBill]
AS
BEGIN
	SELECT BillNo
			,BillDate
			,ChalanNo
			,CONVERT(CHAR(10),ChalanDate,103) AS ChalanDate
			,[dbo].[GetTotalAmount](B.BillID) AS TotalAmount
			,BillID
	FROM BillMaster B
	JOIN ChalanMaster C ON C.ChalanID = B.ChalanID
	
END
GO
/****** Object:  StoredProcedure [dbo].[ListPartyLedger]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ListPartyLedger]
(
		@PartyID bigint
)
AS
BEGIN
	SELECT PartyName
			,Deposite
			,BillAmount
			,(Deposite-BillAmount) AS RS 
			,(CASE WHEN (ISNULL(Deposite,0)-ISNULL(BillAmount,0)) <0 THEN N'લેવાના' ELSE N'આપવાના' END) AS Detail 
	 FROM (

	SELECT   MAX(PartyName) AS PartyName 
			,P.PartyID
			,SUM(ISNULL(PD.Deposite,0)) AS Deposite
		   ,(SELECT SUM(TotalAmount) FROM ChalanReturnDetail CRD 
					JOIN ChalanMaster C ON C.ChalanID = CRD.ChalanID
					WHERE C.PartyID = P.PartyID
					GROUP BY C.PartyID) AS BillAmount
			
	FROM PartyMaster P
	LEFT JOIN PartyDeposite PD ON P.PartyID = PD.PartyID
	WHERE P.PartyID = (CASE WHEN @PartyID =0 THEN P.PartyID ELSE @PartyID END)
--	 JOIN ChalanMaster C ON C.PartyID = P.PartyID 
--	 JOIN ChalanReturnDetail CRD  ON CRD.ChalanID = C.ChalanID
	GROUP BY P.PartyID 
	)  A
END
GO
/****** Object:  StoredProcedure [dbo].[ListSize]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[ListSize]
AS
BEGIN
		SELECT 0 AS SizeID, '-SELECT-' AS Size	
	UNION
		SELECT SizeID,Size
		FROM SizeMaster
END
GO
/****** Object:  StoredProcedure [dbo].[PartyAllDataDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[PartyAllDataDelete]

	@PartyID bigint

AS
BEGIN

	Delete
	  From ChalanMaster
	 Where PartyID = @PartyID

	Delete
	  From PartyDeposite
	 Where PartyID = @PartyID

	Delete
	  From KhatavahiDescription
	 Where PartyID = @PartyID

END
GO
/****** Object:  StoredProcedure [dbo].[PartyDepositeDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[PartyDepositeDelete]

	@PartyDepositeID bigint

AS
BEGIN

	DELETE
	  FROM PartyDeposite
	 WHERE PartyDepositeID = @PartyDepositeID

END
GO
/****** Object:  StoredProcedure [dbo].[PartyDepositeGet]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[PartyDepositeGet]

AS
BEGIN

	SELECT PartyDepositeID
		  ,PD.PartyID
		  ,Deposite
		  ,convert(char(10),DepositeDate,105) AS DepositeDate		  
		  ,PartyName
		  ,ISNULL(ChalanNo,'-') AS ChalanNo
          ,IsChalan
	  FROM PartyDeposite PD
	  JOIN PartyMaster P ON P.PartyID = PD.PartyID
	  LEFT JOIN ChalanMaster C ON C.ChalanID = PD.ChalanID
	
END
GO
/****** Object:  StoredProcedure [dbo].[PartyDepositeInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[PartyDepositeInsert]
(
	@Deposite decimal(18,2)
   ,@DepositeDate datetime
   ,@YearID bigint
   ,@CompanyID bigint
   ,@PartyID bigint
   ,@IsChalan bit
   ,@ChalanID bigint
           
)
AS
BEGIN
	INSERT INTO [PartyDeposite]
			   ([Deposite]
			   ,[DepositeDate]
			   ,[YearID]
			   ,[CompanyID]
			   ,[IsChalan]
			   ,[PartyID]
			   ,[ChalanID])
		 VALUES
				(@Deposite
			   ,@DepositeDate
			   ,@YearID
			   ,@CompanyID
			   ,@IsChalan
               ,@PartyID
               ,@ChalanID)
END   
GO
/****** Object:  StoredProcedure [dbo].[PartyMasterDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[PartyMasterDelete]

	@PartyID bigint

AS
BEGIN

	IF EXISTS(SELECT PartyID FROM ChalanMaster WHERE PartyID = @PartyID)
	BEGIN

		Select 0 As Deleted

	END
	ELSE
	BEGIN

		DELETE
		  FROM PartyMaster
		 WHERE PartyID =@PartyID
	
		Select 1 As Deleted

	END

END
GO
/****** Object:  StoredProcedure [dbo].[PartyMasterDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[PartyMasterDetail]

	@Partyname nvarchar(50)
	
AS
BEGIN

	SELECT PartyID,PartyName,ResidenceAddress,MobileNo1,MobileNo2,
           IdentityNo,IdentityName,IDProofType,DefenceNo,Photo
	  FROM PartyMaster
	 WHERE (PartyName Like N'%' + @Partyname + '%' or
			MobileNo1 Like N'%' + @Partyname + '%')

END
GO
/****** Object:  StoredProcedure [dbo].[PartyMasterInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[PartyMasterInsert]

	@PartyName nvarchar(500)
   ,@ResidenceAddress nvarchar(max)          
   ,@MobileNo1 nvarchar(50)
   ,@MobileNo2 nvarchar(50)
   --,@PhoneNo nvarchar(50)
   ,@IdentityNo varchar(30)
   ,@IdentityName nvarchar(250)
   ,@IDProofType varchar(50)
   ,@DefenceNo varchar(30)
   --,@EmailID varchar(150)
   ,@CompanyID bigint
   ,@Photo varchar(max)
			
AS
BEGIN

	IF EXISTS(Select PartyID From PartyMaster Where MobileNo1 = @MobileNo1)
	BEGIN

		Select 0 As PartyID

	END
	ELSE
	BEGIN

		INSERT INTO PartyMaster(PartyName,ResidenceAddress,MobileNo1,
								MobileNo2,IdentityNo,IdentityName,
							    IDProofType,DefenceNo,CompanyID,Photo)
						 VALUES(@PartyName,@ResidenceAddress,@MobileNo1,
								@MobileNo2,@IdentityNo,@IdentityName,
								@IDProofType,@DefenceNo,@CompanyID,@Photo)

		Declare @PartyID bigint
			Set @PartyID = (Select IDENT_CURRENT('PartyMaster'))

		Select @PartyID As PartyID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[PartyMasterUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[PartyMasterUpdate]

    @PartyID bigint
   ,@PartyName nvarchar(500)
   ,@ResidenceAddress nvarchar(max)
   ,@MobileNo1 nvarchar(50)
   ,@EditedMobileNo1 nvarchar(50)
   ,@MobileNo2 nvarchar(50)
   --,@PhoneNo nvarchar(50)
   ,@IdentityNo varchar(30)
   ,@IdentityName nvarchar(250)
   ,@IDProofType varchar(50)
   ,@DefenceNo varchar(30)
   --,@EmailID varchar(150)
   ,@CompanyID bigint
   ,@Photo varchar(max)

AS
BEGIN

	IF EXISTS(Select PartyID From PartyMaster Where MobileNo1 = @MobileNo1)
	BEGIN

		IF(@MobileNo1 = @EditedMobileNo1)
		BEGIN

			UPDATE PartyMaster
			   SET PartyName =@PartyName
				  ,ResidenceAddress=@ResidenceAddress		
				  ,MobileNo1=@MobileNo1
				  ,MobileNo2=@MobileNo2
				  --,PhoneNo=@PhoneNo
				  ,IdentityNo = @IdentityNo
				  ,IdentityName =@IdentityName
				  ,IDProofType = @IDProofType
				  ,DefenceNo = @DefenceNo
				  --,EmailID=@EmailID
				  ,CompanyID =@CompanyID
				  ,Photo =@Photo
			 WHERE PartyID =@PartyID

			Select @PartyID As PartyID

		END
		ELSE
		BEGIN

			Select 0 As PartyID

		END

	END
	ELSE
	BEGIN

		UPDATE PartyMaster
			SET PartyName =@PartyName
			   ,ResidenceAddress=@ResidenceAddress		
			   ,MobileNo1=@MobileNo1
			   ,MobileNo2=@MobileNo2
			   --,PhoneNo=@PhoneNo
			   ,IdentityNo = @IdentityNo
			   ,IdentityName =@IdentityName
			   ,IDProofType = @IDProofType
			   ,DefenceNo = @DefenceNo
			   --,EmailID=@EmailID
			   ,CompanyID =@CompanyID
			   ,Photo =@Photo
		  WHERE PartyID =@PartyID

		Select @PartyID As PartyID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[PartywiseChallanDateGet]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[PartywiseChallanDateGet]

	@PartyID bigint

AS
BEGIN

	Select Top 1 convert(varchar(10),ChalanDate,105) As ChallanDate
	  From ChalanMaster
	 Where PartyID = @PartyID

END
GO
/****** Object:  StoredProcedure [dbo].[RepCustBalanceLedger]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



--[RepCustBalanceLedger] '2015/05/01','2016/05/02'
CREATE PROCEDURE [dbo].[RepCustBalanceLedger]
(
	--@PartyID bigint
	@FromDate datetime
	,@ToDate datetime
)
AS
BEGIN
Declare @CustCount bigint
Declare @CustSet bigint
Declare @PartyID bigint
set @CustSet = 1
set @CustCount = isnull((select Count(*) from PartyMaster),0)
create table #tmp3
	(
		BId  bigint identity(1,1) ,
		CustomerName nvarchar(150),
		MobileNo1 nvarchar(150),
		FronDate Nvarchar(200),
		StartDate nvarchar(200),
		EndDate nvarchar(200),
		Balance decimal(18,2)		
	)
while @CustSet <= @CustCount
begin
	
	select Top(@CustSet) @PartyID=PartyID from PartyMaster
	if(exists(select * from ChalanMaster where PartyID=@PartyID))
	begin
	print @PartyID
	if(object_id('tempdb..#tmp') is not null)
	begin
		drop table #tmp
	end
	create table #tmp
	(
		SerialNo  bigint identity(1,1) ,
		ItemID bigint,
		ReturnDate datetime,
		ChalanDetailID bigint,
		ItemName nvarchar(150),
		SizeName nvarchar(150),
		Qty int,
		Rate decimal(18,2),
		Description nvarchar(50),	
		BakiQty int,
		BakiDays int,
		Amount decimal(18,2),
		Outstanding decimal(18,2)

	)
	insert into #tmp

				select CD.ItemID
						,ChalanDate AS  ReturnDate
						,ChalanDetailID
						,(ItemName) AS ItemName
						, Size AS SizeName
						,Qty
						,CD.Rate
						,N'લઇ ગયા' as Description,0 as BakiQty,0 as BakiDays,0 as Amount,0 as Outstanding
						from ChalanDetail CD
						JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID
						JOIN ItemMaster I ON I.ItemID = CD.ItemID
						JOIN SizeMaster S ON S.SizeID = I.SizeID
						WHERE PartyID =@PartyID --AND (ChalanDate >= @FromDate and ChalanDate <  @ToDate)
	insert into #tmp
				SELECT CD.ItemID
						,ReturnDate AS  ReturnDate
						,0 AS ChalanDetailID
						,(ItemName) AS ItemName
						, Size AS SizeName
						,SUM(ReturnQty)	AS 	Qty			
						,CD.Rate
						,N'આપી ગયા' as Description
						,0 as BakiQty,0 as BakiDays,0 as Amount,0 as Outstanding
				FROM ChalanReturnDetail CRD 
				JOIN ChalanDetail CD ON CD.ChalanDetailID = CRD.ChalanDetailID
				JOIN ChalanMaster C ON C.ChalanID = CRD.ChalanID
				JOIN ItemMaster I ON I.ItemID = CD.ItemID
				JOIN SizeMaster S ON S.SizeID = I.SizeID
				WHERE PartyID =@PartyID --AND  (ReturnDate >= @FromDate and ReturnDate <  @ToDate)
				GROUP BY CD.ItemID,ReturnDate,ItemName,Size,CD.Rate

	
insert into #tmp
				SELECT 0 AS ItemID
						,@FromDate AS  ReturnDate
						,0 AS ChalanDetailID
						,''  AS ItemName
						,'' AS SizeName
						,SUM(ReturnQty)	AS 	Qty			
						,0 as Rate
						,N'સફાઈ ખર્ચ' as Description
						,0 as BakiQty,0 as BakiDays,SUm(SafaiKharch) as Amount
						,(SELECT Outstanding FROM #tmp 
						 WHERE SerialNo = (SELECT MAX(SerialNo) FROM #tmp))+ SUm(SafaiKharch) 
						 as Outstanding
				FROM ChalanReturnDetail CRD 				
				JOIN ChalanMaster C ON C.ChalanID = CRD.ChalanID			
				WHERE PartyID = @PartyID  AND  (ReturnDate >= @FromDate and ReturnDate <=  @ToDate) AND SafaiKharch <> 0.00


	insert into #tmp
				SELECT 0 AS ItemID
						,DepositeDate AS ReturnDate
						,0 AS ChalanDetailID
						,'' AS ItemName
						,'' AS SizeName
						,0 AS Qty
						,0 AS Rate
						,N'રૂ.જમા' as Description
						,0 as BakiQty
						,0 as BakiDays
						,-SUM(Deposite) as Amount
						,0 as Outstanding
				FROM PartyDeposite D
				WHERE PartyID =@PartyID -- AND  (DepositeDate >= @FromDate and DepositeDate <  @ToDate)
				GROUP BY DepositeDate

insert into #tmp
				SELECT 0 AS ItemID
						,DescriptionDate AS  ReturnDate
						,0 AS ChalanDetailID
						,''  AS ItemName
						,'' AS SizeName
						,Qty	AS 	Qty			
						,Amount as Rate
						,KhatavahiDescription as Description
						,0 as BakiQty,0 as BakiDays,(Amount*Qty) as Amount
						,0 as Outstanding
				FROM KhatavahiDescription				
				WHERE PartyID = @PartyID  AND  (DescriptionDate >= @FromDate and DescriptionDate <=  @ToDate) 

			Declare @cnt as int
			Declare @count as int 
			declare @id as int
			
			set @cnt = 1 

			set @count = isnull((select Count(*) from #tmp),0)
			
			while @cnt <= @count
			begin
				--DECLARE @ChalanDetailID INT 
					DECLARE @ItemID INT
					DECLARE @ReturnDate1 datetime
					DECLARE @ReturnDate2 datetime
					DECLARE @SerialNo INT 
					DECLARE @TempCount int
					DECLARE @TempCount1 int
					DECLARE @TempCount2 int
					Declare @ChalanDetailID int
					Declare @sumQty int
					Declare @RQty int
					Declare @RemainQty int
					Declare @Rate Decimal(18,2)
					Declare @FinalRate Decimal(18,2)
					Declare @Bal Decimal(18,2)
					Declare @ReturnOs Decimal (18,2)
					Declare @CheckReturnQty Int
					Declare @BakiQty int
					DECLARE @Description nvarchar(50)
			select top(@cnt) @id=SerialNo from #tmp 
			SET @ChalanDetailID = (SELECT  ChalanDetailID FROM #tmp  WHERE  SerialNo =@id) 
			
			if(@ChalanDetailID <> 0)
			begin
					SET @Rate = isnull((SELECT  Rate FROM #tmp  WHERE  SerialNo =@id),0)
					SET @ItemID = isnull((SELECT  ItemID FROM #tmp  WHERE  SerialNo =@id),0) 
					SET @ReturnDate1 = (SELECT  ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  SerialNo =@id) 
					SET @ReturnDate2 = (SELECT top 1 ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate > @ReturnDate1 AND ChalanDetailID=0) 
					SET @TempCount1 =isnull((DATEDIFF(DAY,@ReturnDate1,@ReturnDate2)),0)
							SET @TempCount2 =isnull((DATEDIFF(DAY,@ReturnDate1,@ToDate)),0)
							SET @TempCount = (CASE WHEN @TempCount1=0 THEN @TempCount2+1 ELSE @TempCount1+1 END)
					--SET @TempCount =ISNULL(DATEDIFF(DAY,@ReturnDate1,@ReturnDate2)+1,0)
					SET @sumQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 AND ChalanDetailID <> 0 ),0)
					SET @CheckReturnQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 and ChalanDetailID = 0),0)
					Set @BakiQty = @sumQty - @CheckReturnQty
					print @TempCount
					Set @FinalRate = @Rate  * @TempCount
					set @Bal = isnull((Select Qty * @FinalRate from #tmp where SerialNo = @id - 1),0)
					update #tmp set BakiDays = @TempCount,BakiQty = @BakiQty,Amount= Qty * @FinalRate where SerialNo= @id

			end
			else
			begin
				SET @Description =  isnull((SELECT  Description FROM #tmp  WHERE  SerialNo =@id),0)
					IF(@Description = N'લઇ ગયા' OR @Description = N'આપી ગયા')
						BEGIN
							SET @Rate = isnull((SELECT  Rate FROM #tmp  WHERE  SerialNo =@id),0)
							SET @ItemID = isnull((SELECT  ItemID FROM #tmp  WHERE  SerialNo =@id),0) 
							SET @ReturnDate1 = (SELECT  ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  SerialNo =@id) 
							SET @ReturnDate2 = (SELECT top 1 ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate > @ReturnDate1 AND ChalanDetailID=0) 
							SET @TempCount1 =isnull((DATEDIFF(DAY,@ReturnDate1,@ReturnDate2)),0)
							SET @TempCount2 =isnull((DATEDIFF(DAY,@ReturnDate1,@ToDate)),0)
							SET @TempCount = (CASE WHEN @TempCount1=0 THEN @TempCount2 ELSE @TempCount1 END)
							SET @RQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 and ChalanDetailID = 0),0)
							SET @sumQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 and ChalanDetailID <> 0),0)			
							Set @RemainQty = @sumQty - @RQty
							Set @FinalRate = @Rate  * @TempCount * @RemainQty
							set @Bal = isnull((SELECT sum(Amount) FROM #tmp where ReturnDate <= @ReturnDate1 and SerialNo <> @id),0)									
							update #tmp set BakiDays = @TempCount,BakiQty = @RemainQty,Amount=  @FinalRate where SerialNo= @id

						 END

				end
			
			set @cnt = @cnt + 1			

end




--select * from #tmp 
--			Where (ReturnDate >= @FromDate and ReturnDate <  @ToDate)
--			ORDER BY
--		(CASE WHEN Description = 'jama' or  Description = 'Safai Khrch'  THEN SerialNo  END) asc,
--		(CASE WHEN Description <> 'jama'   THEN ReturnDate  END) asc,ItemID
		
		if(object_id('tempdb..#tmp1') is not null)
	begin
		drop table #tmp1
	end
	create table #tmp1
	(
		SerialNo1  bigint identity(1,1) ,
		SerialNo  bigint,
		ItemID bigint,
		ReturnDate datetime,
		ChalanDetailID bigint,
		ItemName nvarchar(150),
		SizeName nvarchar(150),
		Qty int,
		Rate decimal(18,2),
		Description nvarchar(50),	
		BakiQty int,
		BakiDays int,
		Amount decimal(18,2),
		Outstanding decimal(18,2)

	)	
	insert into  #tmp1
	select *
			 from 	#tmp	Where (ReturnDate >= @FromDate and ReturnDate <=  @ToDate)
			ORDER BY
		(CASE WHEN Description <> N'આપી ગયા' or  Description <> N'લઇ ગયા'  THEN SerialNo  END) asc,
		(CASE WHEN Description = N'રૂ.જમા'   THEN ReturnDate  END) asc,ItemID
					
	declare @total int 
set @total = 0
update #tmp1 set Outstanding = @total, @total = @total + Amount 
	
--	select SerialNo1   ,
--		SerialNo  ,
--		ItemID ,
--		CONVERT(CHAR(10),ReturnDate,103) AS  ReturnDate,
--		ChalanDetailID ,
--		ItemName ,
--		SizeName ,
--		Qty ,
--		Rate ,
--		Description ,	
--		BakiQty ,
--		BakiDays ,
--		Amount ,
--		Outstanding  from 	#tmp1
		Declare @CustName Nvarchar(max)
		Declare @MoNo Nvarchar(50)
		Declare @BStartDate Datetime
		Declare @BEndDate Datetime
		Declare @ChaStartDate Datetime
		Declare @CusAmount Decimal
		select @CustName=PartyName from PartyMaster where PartyID = @PartyID
		select @MoNo=MobileNo1 from PartyMaster where PartyID = @PartyID
		Set @BStartDate = @FromDate
		Set @BEndDate = @ToDate
		select top(1) @ChaStartDate=ReturnDate from #tmp1
		select @CusAmount=Outstanding from #tmp1 where SerialNo1 = (select max(SerialNo1) from #tmp1)
		IF(@CusAmount <> 0)
		Begin
		Insert Into #tmp3 (CustomerName,MobileNo1,FronDate,StartDate,EndDate,Balance)
		Values(@CustName,@MoNo,Convert(nvarchar(30),@BStartDate,103)+'To'+Convert(nvarchar(30),@BEndDate,103),
		Convert(nvarchar(30),@ChaStartDate,103),Convert(nvarchar(30),@BEndDate,103),@CusAmount)
		End  
	End
	set @CustSet = @CustSet + 1	
End
Select * from #tmp3
--
--SELECT 0 AS BId
--						,'01-01-1990' AS  FronDate
--						,'01-01-1990' AS  StartDate
--						,'01-01-1990' AS  EndDate
--						,''  AS CustomerName
--						,'' as MobileNo1
--						,0 as Balance
END

	















GO
/****** Object:  StoredProcedure [dbo].[RepDailyLedger]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



--[RepDailyLedger] 1
CREATE PROCEDURE [dbo].[RepDailyLedger]
(
	@PartyID bigint
--	,@FromDate varchar(10)
--	,@ToDate varchar(10)
)
AS
BEGIN
	if(object_id('tempdb..#tmp') is not null)
	begin
		drop table #tmp
	end
	create table #tmp
	(
		SerialNo Bigint,
		GiveTest nvarchar(100),			
		RetrunQty  int,
		RetrunDate varchar(10),
--		ItemName nvarchar(100),		
--		Rate decimal(18,2),
		TotalDays int,
		TotalAmount decimal(18,2),
        ItemName nvarchar(100),	
		SizeName nvarchar(100),	
				
    )
		insert into #tmp	
			Select ROW_NUMBER() OVER (ORDER BY ReturnDate) as SRNo,max(test),SUM(ReturnQty) as  ReturnQty , convert(char(10),ReturnDate,103) as ReturnDate, TotalDays,rent,ItemName,Size From 
				(	
						select N'આપી ગયા' as test
							,(ReturnQty)  
							,ReturnDate
							,TotalDays 
							,CR.TotalAmount as rent
							,ItemName
							,Size
						from ChalanReturnDetail CR
						JOIN ChalanDetail CD ON CD.ChalanDetailID = CR.ChalanDetailID
						JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID
						JOIN ItemMaster I ON I.ItemID = CD.ItemID
						JOIN SizeMaster S ON S.SizeID = I.SizeID
						WHERE PartyID =@PartyID
						--group by TestDetailID,RetrunDate
					union all	
						select N'લઈ ગયા' as test
								,Qty
								,ChalanDate AS RetrunDate
								,0 as dayscount
								,Total As rent
								,ItemName
								,Size
						from ChalanDetail CD
						JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID
						JOIN ItemMaster I ON I.ItemID = CD.ItemID
						JOIN SizeMaster S ON S.SizeID = I.SizeID
						WHERE PartyID =@PartyID
				) AS A
				GROUP BY ReturnDate,TotalDays,rent,ItemName,Size
		select * from #tmp 
END



GO
/****** Object:  StoredProcedure [dbo].[RepNewDailyLedger]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- [RepNewDailyLedger] 297,'2022/05/01','2026/06/28'
CREATE PROCEDURE [dbo].[RepNewDailyLedger]
(
	@PartyID bigint
	,@FromDate datetime
	,@ToDate datetime
)
AS
BEGIN
	if(object_id('tempdb..#tmp') is not null)
	begin
		drop table #tmp
	end
	create table #tmp
	(
		SerialNo  bigint identity(1,1) ,
		ItemID bigint,
		ReturnDate datetime,
		ChalanDetailID bigint,
		ItemName nvarchar(150),
		SizeName nvarchar(150),
		Qty int,
		Rate decimal(18,2),
		Description nvarchar(50),	
		BakiQty int,
		BakiDays int,
		Amount decimal(18,2),
		Outstanding decimal(18,2)

	)
	insert into #tmp

				select CD.ItemID
						,ChalanDate AS  ReturnDate
						,ChalanDetailID
						,(ItemName) AS ItemName
						, Size AS SizeName
						,Qty
						,CD.Rate
						,N'લઇ ગયા' as Description,0 as BakiQty,0 as BakiDays
						,-DepositeAmount as Amount,0 as Outstanding
						from ChalanDetail CD
						JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID
						JOIN ItemMaster I ON I.ItemID = CD.ItemID
						JOIN SizeMaster S ON S.SizeID = I.SizeID
						WHERE PartyID =@PartyID --AND (ChalanDate >= @FromDate and ChalanDate <  @ToDate)
						
	Union All
				SELECT CD.ItemID
						,ReturnDate AS  ReturnDate
						,0 AS ChalanDetailID
						,(ItemName) AS ItemName
						, Size AS SizeName
						,SUM(ReturnQty)	AS 	Qty			
						,CD.Rate
						,N'આપી ગયા' as Description
						,0 as BakiQty,0 as BakiDays,0 as Amount,0 as Outstanding
				FROM ChalanReturnDetail CRD 
				JOIN ChalanDetail CD ON CD.ChalanDetailID = CRD.ChalanDetailID
				JOIN ChalanMaster C ON C.ChalanID = CRD.ChalanID
				JOIN ItemMaster I ON I.ItemID = CD.ItemID
				JOIN SizeMaster S ON S.SizeID = I.SizeID
				WHERE PartyID =@PartyID  --AND  (ReturnDate >= @FromDate and ReturnDate <  @ToDate)
				GROUP BY CD.ItemID,ReturnDate,ItemName,Size,CD.Rate
	
	Union All
				SELECT 0 AS ItemID
						,@ToDate AS  ReturnDate
						,0 AS ChalanDetailID
						,''  AS ItemName
						,'' AS SizeName
						,SUM(ReturnQty)	AS 	Qty			
						,0 as Rate
						,N'સફાઈ ખર્ચ' as Description
						,0 as BakiQty,0 as BakiDays,SUm(SafaiKharch) as Amount
						,(SELECT Outstanding FROM #tmp 
						 WHERE SerialNo = (SELECT MAX(SerialNo) FROM #tmp))+ SUm(SafaiKharch) 
						 as Outstanding
				FROM ChalanReturnDetail CRD 				
				JOIN ChalanMaster C ON C.ChalanID = CRD.ChalanID			
				WHERE PartyID = @PartyID  AND  (ReturnDate >= @FromDate and ReturnDate <=  @ToDate) AND SafaiKharch <> 0.00

	Union All
				SELECT 0 AS ItemID
						,DepositeDate AS ReturnDate
						,0 AS ChalanDetailID
						,'' AS ItemName
						,'' AS SizeName
						,0 AS Qty
						,0 AS Rate
						,N'રૂ.જમા' as Description
						,0 as BakiQty
						,0 as BakiDays
						,-SUM(Deposite) as Amount
						,0 as Outstanding
				FROM PartyDeposite D
				WHERE PartyID =@PartyID -- AND  (DepositeDate >= @FromDate and DepositeDate <  @ToDate)
				GROUP BY DepositeDate

	Union All
				SELECT 0 AS ItemID
						,@ToDate AS  ReturnDate
						,0 AS ChalanDetailID
						,''  AS ItemName
						,'' AS SizeName
						,Qty	AS 	Qty			
						,Amount as Rate
						,KhatavahiDescription as Description
						,0 as BakiQty,0 as BakiDays,(Amount*Qty) as Amount
						,0 as Outstanding
				FROM KhatavahiDescription				
				WHERE PartyID = @PartyID  AND  (DescriptionDate >= @FromDate and DescriptionDate <=  @ToDate) 				

			Declare @cnt as int
			Declare @count as int 
			declare @id as int
			
			set @cnt = 1 

			set @count = isnull((select Count(*) from #tmp),0)
			
			while @cnt <= @count
			begin
				--DECLARE @ChalanDetailID INT 
					DECLARE @ItemID INT
					DECLARE @ReturnDate1 datetime
					DECLARE @ReturnDate2 datetime
					DECLARE @SerialNo INT 
					DECLARE @TempCount int
					DECLARE @TempCount1 int
					DECLARE @TempCount2 int
					Declare @ChalanDetailID int
					Declare @sumQty int
					Declare @RQty int
					Declare @RemainQty int
					Declare @Rate Decimal(18,2)
					Declare @FinalRate Decimal(18,2)
					Declare @Bal Decimal(18,2)
					Declare @ReturnOs Decimal (18,2)
					Declare @CheckReturnQty Int
					Declare @BakiQty int
					DECLARE @Description nvarchar(50)
			select top(@cnt) @id=SerialNo from #tmp 
			SET @ChalanDetailID = (SELECT  ChalanDetailID FROM #tmp  WHERE  SerialNo =@id) 
			
			if(@ChalanDetailID <> 0)
			begin
					SET @Rate = isnull((SELECT  Rate FROM #tmp  WHERE  SerialNo =@id),0)
					SET @ItemID = isnull((SELECT  ItemID FROM #tmp  WHERE  SerialNo =@id),0) 
					SET @ReturnDate1 = (SELECT  ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  SerialNo =@id) 
					SET @ReturnDate2 = (SELECT top 1 ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate > @ReturnDate1 AND ChalanDetailID=0) 
					SET @TempCount1 =isnull((DATEDIFF(DAY,@ReturnDate1,@ReturnDate2)),0)
							SET @TempCount2 =isnull((DATEDIFF(DAY,@ReturnDate1,@ToDate)),0)
							SET @TempCount = (CASE WHEN @TempCount1=0 THEN @TempCount2+1 ELSE @TempCount1+1 END)
					--SET @TempCount =ISNULL(DATEDIFF(DAY,@ReturnDate1,@ReturnDate2)+1,0)
					SET @sumQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 AND ChalanDetailID <> 0 ),0)
					SET @CheckReturnQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 and ChalanDetailID = 0),0)
					Set @BakiQty = @sumQty - @CheckReturnQty
					print @TempCount
					Set @FinalRate = @Rate  * @TempCount
					set @Bal = isnull((Select Qty * @FinalRate from #tmp where SerialNo = @id - 1),0)
					update #tmp set BakiDays = @TempCount,BakiQty = @BakiQty,Amount= Qty * @FinalRate where SerialNo= @id

			end
			else
			begin
				SET @Description =  isnull((SELECT  Description FROM #tmp  WHERE  SerialNo =@id),0)
					IF(@Description = N'લઇ ગયા' OR @Description = N'આપી ગયા')
						BEGIN
							SET @Rate = isnull((SELECT  Rate FROM #tmp  WHERE  SerialNo =@id),0)
							SET @ItemID = isnull((SELECT  ItemID FROM #tmp  WHERE  SerialNo =@id),0) 
							SET @ReturnDate1 = (SELECT  ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  SerialNo =@id) 
							SET @ReturnDate2 = (SELECT top 1 ReturnDate FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate > @ReturnDate1 AND ChalanDetailID=0) 
							SET @TempCount1 =isnull((DATEDIFF(DAY,@ReturnDate1,@ReturnDate2)),0)
							SET @TempCount2 =isnull((DATEDIFF(DAY,@ReturnDate1,@ToDate)),0)
							SET @TempCount = (CASE WHEN @TempCount1=0 THEN @TempCount2 ELSE @TempCount1 END)
							SET @RQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 and ChalanDetailID = 0),0)
							SET @sumQty = isnull((SELECT  sum(Qty) FROM #tmp  WHERE  ItemID =@ItemID AND  ReturnDate <= @ReturnDate1 and ChalanDetailID <> 0),0)			
							Set @RemainQty = @sumQty - @RQty
							Set @FinalRate = @Rate  * @TempCount * @RemainQty
							set @Bal = isnull((SELECT sum(Amount) FROM #tmp where ReturnDate <= @ReturnDate1 and SerialNo <> @id),0)									
							update #tmp set BakiDays = @TempCount,BakiQty = @RemainQty,Amount=  @FinalRate where SerialNo= @id

						 END

				end
			
			set @cnt = @cnt + 1			

end




--select * from #tmp 
--			Where (ReturnDate >= @FromDate and ReturnDate <  @ToDate)
--			ORDER BY
--		(CASE WHEN Description = 'jama' or  Description = 'Safai Khrch'  THEN SerialNo  END) asc,
--		(CASE WHEN Description <> 'jama'   THEN ReturnDate  END) asc,ItemID
		
		if(object_id('tempdb..#tmp1') is not null)
	begin
		drop table #tmp1
	end
	create table #tmp1
	(
		SerialNo1  bigint identity(1,1) ,
		SerialNo  bigint,
		ItemID bigint,
		ReturnDate datetime,
		ChalanDetailID bigint,
		ItemName nvarchar(150),
		SizeName nvarchar(150),
		Qty int,
		Rate decimal(18,2),
		Description nvarchar(50),	
		BakiQty int,
		BakiDays int,
		Amount decimal(18,2),
		Outstanding decimal(18,2)

	)	
	insert into  #tmp1
	select *
			 from 	#tmp	Where (ReturnDate >= @FromDate and ReturnDate <=  @ToDate)
			ORDER BY
		(CASE WHEN Description <> N'આપી ગયા' or  Description <> N'લઇ ગયા'  THEN SerialNo  END) asc,
		(CASE WHEN Description = N'રૂ.જમા'   THEN ReturnDate  END) desc,ItemID
					
	declare @total int 
set @total = 0
update #tmp1 set Outstanding = @total, @total = @total + Amount 
	
	;WITH cte AS (
	select SerialNo1,Row_Number() over(Partition By ItemName Order By ReturnDate) As SrNo,
		SerialNo  ,
		ItemID ,
		CONVERT(CHAR(10),ReturnDate,103) AS  ReturnDate,
		ChalanDetailID ,
		ItemName ,
		SizeName ,
		Qty ,
		Rate ,
		Left(Description,10) As Description ,	
		BakiQty ,
		BakiDays ,
		Amount ,
		Outstanding from 	#tmp1
	)

	Select *,CASE 
           WHEN SrNo = MAX(SrNo) OVER (PARTITION BY ItemName)
           THEN CAST(1 AS BIT)
           ELSE CAST(0 AS BIT)
       END AS IsLast
      From cte

--ORDER BY --ReturnDate
		--(CASE WHEN Description <> N'આપી ગયા' or  Description <> N'લઇ ગયા'  THEN ReturnDate  END) asc
--	select 0 as SerialNo1   ,
--		0 as SerialNo  ,
--		0 as ItemID ,
--		'01-0-2015' as   ReturnDate,
--		0 as ChalanDetailID ,
--		'' as ItemName ,
--		'' as  SizeName ,
--		0 as  Qty ,
--		0 as  Rate ,
--		'' as  Description ,	
--		0 as  BakiQty ,
--		0 as  BakiDays ,
--		0 as  Amount ,
--		0 as  Outstanding

END
GO
/****** Object:  StoredProcedure [dbo].[RptBill]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO







--RptBill 2
CREATE PROCEDURE [dbo].[RptBill]
(
	@BillID bigint
)
AS
BEGIN
	SELECT BillNo
			,BillDate
			,ChalanNo
			,(CONVERT(CHAR(10),ChalanDate,105)+ ' ' +  N' થી ' +' ' +CONVERT(CHAR(10),ReturnDate,105) ) AS ChalanDate
			,PartyName
			,BillID
			,CONVERT(CHAR(10),ReturnDate,105) AS ReturnDate
			,IdentityName
			,SiteAddress
			,ResidenceAddress
			,(MobileNo1) AS PartyMobile
	FROM BillMaster B
	JOIN ChalanMaster C ON C.ChalanID = B.ChalanID
	JOIN PartyMaster P ON P.PartyID = C.PartyID
	WHERE BillID =@BillID 
END








GO
/****** Object:  StoredProcedure [dbo].[RptBillDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



--RptBillDetail 3
CREATE PROCEDURE [dbo].[RptBillDetail]
(
	@BillID bigint
)
AS
BEGIN
	SELECT (ItemName	+'            '+ Size) AS ItemName
			,ReturnQty
			,LeftQty
			,Qty			
			,TotalAmount
			,TotalDays
			,CD.Rate
			,SafaiKharch
			,(Qty-ReturnQty) AS BakiNang
	FROM BillDetail BD	
	JOIN ChalanReturnDetail CRD ON CRD.ChalanReturnID = BD.ChalanReturnID
	JOIN ChalanDetail CD ON CD.ChalanDetailID = CRD.ChalanDetailID
	JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID
	JOIN ItemMaster I  ON I.ItemID = CD.ItemID
	JOIN SizeMaster S ON S.SizeID = I.SizeID
	WHERE BD.BillID =@BillID 
END



GO
/****** Object:  StoredProcedure [dbo].[RptChalan]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



--RptChalan 21,1,1
CREATE PROCEDURE [dbo].[RptChalan]
(
		@ChalanID bigint
		,@CompanyID bigint
		,@YearID bigint
)
AS
BEGIN
	SELECT (ItemName	+'            '+ Size) AS ItemName
		,Qty
		,CD.Rate
		,Total 
		,Size
		,PartyName	
		,SiteAddress
		,(ResidenceAddress) AS ResidenceAddress
		,MobileNo1 AS PartyMobile
		,IdentityName
		,ChalanNo
		,CONVERT(CHAR(10),ChalanDate,105) AS ChalanDate
		,(SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID) * CD.Rate
	FROM ChalanDetail CD
	JOIN ChalanMaster C ON C.ChalanID = CD.ChalanID	
	JOIN ItemMaster I ON I.ItemID = CD.ItemID
	JOIN SizeMaster S ON S.SizeID = I.SizeID
	JOIN PartyMaster P ON P.PartyID = C.PartyID
	WHERE CD.ChalanID =@ChalanID 
END


GO
/****** Object:  StoredProcedure [dbo].[SearchPartyForChalan]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[SearchPartyForChalan]
(
	@CompanyID bigint
	,@PartyName nvarchar(550)
)
AS
BEGIN
	
		SELECT PartyID,PartyName,MobileNo1
		FROM PartyMaster
		WHERE PartyID in (SELECT PartyID FROM ChalanMaster)
		AND PartyName LIKE @PartyName  + N'%'
		AND CompanyID =@CompanyID 
END

GO
/****** Object:  StoredProcedure [dbo].[SizeMasterDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[SizeMasterDelete]

	@SizeID bigint

AS
BEGIN

	IF EXISTS(SELECT SizeID From ItemMaster WHERE SizeID = @SizeID)
	BEGIN

		Select 0 As Deleted

	END
	ELSE	
	BEGIN

		DELETE
		  FROM SizeMaster
		 WHERE SizeID = @SizeID

		Select 1 As Deleted

	END

END
GO
/****** Object:  StoredProcedure [dbo].[SizeMasterGet]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[SizeMasterGet]

	@CompanyID bigint

AS
BEGIN

	SELECT SizeID,Size
	  FROM SizeMaster
	 WHERE CompanyID = @CompanyID

END
GO
/****** Object:  StoredProcedure [dbo].[SizeMasterInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[SizeMasterInsert]

	@Size nvarchar(120),
	@CompanyID bigint

AS
BEGIN

	IF EXISTS(Select SizeID From SizeMaster Where Size = @Size And CompanyID = @CompanyID)
	BEGIN

		Select 0 As SizeID

	END
	ELSE
	BEGIN

		INSERT INTO SizeMaster(Size,CompanyID)
					    VALUES(@Size,@CompanyID)

		Declare @SizeID bigint
			Set @SizeID = (Select IDENT_CURRENT('SizeMaster'))

		Select @SizeID As SizeID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[SizeMasterUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[SizeMasterUpdate]

	@SizeID bigint
	,@Size nvarchar(120)
	,@EditedSize nvarchar(120)
	,@CompanyID bigint

AS
BEGIN

	IF EXISTS(Select SizeID From SizeMaster Where Size = @Size And CompanyID = @CompanyID)
	BEGIN

		IF(@Size = @EditedSize)
		BEGIN

			Update SizeMaster
			   Set Size = @Size,
			       CompanyID = @CompanyID
			 Where SizeID = @SizeID

			Select @SizeID As SizeID

		END
		ELSE
		BEGIN

			Select 0 As SizeID

		END

	END
	ELSE
	BEGIN

		Update SizeMaster
		   Set Size = @Size,
			   CompanyID = @CompanyID
		 Where SizeID = @SizeID

		Select @SizeID As SizeID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[temp]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
--temp 27
CREATE procedure [dbo].[temp]
(
	@ChalanDetailID bigint
)
as
begin
	declare @count as int
	set @count = (select count(ChalanDetailID) from chalanreturndetail where ChalanDetailID=@ChalanDetailID )
	select @count
	if(@count = 0)
		begin
					SELECT CD.[ChalanID]
					,CD.[ItemID]
					,[Qty]
					,CD.[Rate]
					,[Total]
					,ItemName
					,ChalanDetailID
					,Size
					,ISNULL((SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID GROUP BY ChalanDetailID),0) AS ReturnQty	
					,(Qty - ISNULL((SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID GROUP BY ChalanDetailID),0)) AS LeftQty
					,convert(char(10),chalandate,103) as lastchalandate
					,Qty as countqty
				FROM ChalanDetail CD
				JOIN chalanmaster c on c.chalanid = cd.chalanid
				JOIN ItemMaster I ON I.ItemID = CD.ItemID
				JOIN SizeMaster S ON S.SizeID = I.SizeID
				WHERE ChalanDetailID =@ChalanDetailID
		end
	else
		begin
			SELECT CD.[ChalanID]
					,CD.[ItemID]
					,[Qty]
					,CD.[Rate]
					,[Total]
					,ItemName
					,ChalanDetailID
					,Size
					,ISNULL((SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID GROUP BY ChalanDetailID),0) AS ReturnQty	
					,(Qty - ISNULL((SELECT SUM(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID GROUP BY ChalanDetailID),0)) AS LeftQty
					,(select top 1 ReturnDate FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID order BY ChalanDetailID desc) AS LeftQty
					,Qty -(select sum(ReturnQty) FROM ChalanReturnDetail WHERE ChalanDetailID = CD.ChalanDetailID )  as countqty
				FROM ChalanDetail CD
				JOIN chalanmaster c on c.chalanid = cd.chalanid
				JOIN ItemMaster I ON I.ItemID = CD.ItemID
				JOIN SizeMaster S ON S.SizeID = I.SizeID
				WHERE ChalanDetailID =@ChalanDetailID
		end
end
GO
/****** Object:  StoredProcedure [dbo].[UpdateChalanIsDelete]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[UpdateChalanIsDelete]
(
	@ChalanID bigint
)
AS
BEGIN
	UPDATE ChalanMaster
	SET IsDelete = 'True'
	WHERE ChalanID = @ChalanID
END
GO
/****** Object:  StoredProcedure [dbo].[ViewChalanDetail]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[ViewChalanDetail] --[ViewChalanDetail] 0

	@PartyID bigint

AS
BEGIN

	SELECT ChalanID,PartyName,ChalanNo,CONVERT(CHAR(10),ChalanDate,103) AS ChalanDate,
		   (Select SUM(Total) FROM ChalanDetail WHERE ChalanID = C.ChalanID GROUP BY ChalanID) -
		    isnull(dbo.GetReturnItemTotal(C.ChalanID),0) AS Total
	FROM ChalanMaster C
	JOIN PartyMaster P ON P.PartyID = C.PartyID
   WHERE C.PartyID = (CASE WHEN @PartyID = 0 THEN C.PartyID ELSE @PartyID END)
	
END
GO
/****** Object:  StoredProcedure [dbo].[YearInsert]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[YearInsert]

	@FromDate Datetime,
	@ToDate Datetime,
	@YearGroup Varchar(50)
		
AS
BEGIN

	IF EXISTS(Select YearID From YearMaster Where YearGroup = @YearGroup)
	BEGIN

		Select 0 As YearID

	END
	ELSE
	BEGIN

		INSERT INTO YearMaster(FromDate,ToDate,YearGroup)
					    VALUES(@FromDate,@ToDate,@YearGroup)

		Declare @YearID bigint
			Set @YearID = (Select IDENT_CURRENT('YearMaster'))

		Select @YearID As YearID

	END

END
GO
/****** Object:  StoredProcedure [dbo].[YearUpdate]    Script Date: 2/19/2026 6:03:21 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[YearUpdate]

	@YearID Bigint,
	@FromDate Datetime,
	@ToDate Datetime,
	@YearGroup Varchar(10)
		
AS
BEGIN

	Update YearMaster
	   Set FromDate = @FromDate,
		   ToDate = @ToDate,
		   YearGroup = @YearGroup
	 Where YearID = @YearID

	Select @YearID As YearID

END
GO
