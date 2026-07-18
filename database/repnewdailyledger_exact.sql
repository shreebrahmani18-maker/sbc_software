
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
