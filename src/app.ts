import express from "express";
import billingRoutes from "./routes/billing.routes";

const app = express();
app.use(express.json());
app.use("/api/billing", billingRoutes);

export default app;