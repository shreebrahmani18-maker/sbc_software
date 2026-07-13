import "dotenv/config";
import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth";
import { plateSizeRouter } from "./routes/plateSize";
import { itemRouter } from "./routes/item";
import { partyRouter } from "./routes/party";
import { companyRouter } from "./routes/company";
import { challanRouter } from "./routes/challan";
import { challanReturnRouter } from "./routes/challanReturn";
import { partyDepositRouter } from "./routes/partyDeposit";
import { khatavahiRouter } from "./routes/khatavahi";
import { deleteDataRouter } from "./routes/deleteData";
import { partyLedgerRouter } from "./routes/partyLedger";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/plate-sizes", plateSizeRouter);
app.use("/api/items", itemRouter);
app.use("/api/parties", partyRouter);
app.use("/api/companies", companyRouter);
app.use("/api/challans", challanRouter);
app.use("/api/challan-returns", challanReturnRouter);
app.use("/api/party-deposits", partyDepositRouter);
app.use("/api/khatavahi", khatavahiRouter);
app.use("/api/delete-data", deleteDataRouter);
app.use("/api/party-ledger", partyLedgerRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`BrahmaniCentring backend listening on port ${port}`);
});
