import { Router, Request, Response } from 'express';
import { BillingService } from '../services/billing.service';

const router = Router();
router.post('/usage', async (req: Request, res: Response) => {
    try {
        const { userId, action, usedUnits } = req.body;
        await BillingService.recordUsage(userId, action, usedUnits);
        res.status(201).json({ message: "Usage recorded successfully" });
    }
    catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get("/users/:id/current-usage", async (req: Request, res: Response) => {
    try {
        const userId = Number(req.params.id);
        const result = await BillingService.getCurrentUsage(userId);
        res.json(result);
    }
    catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get("/users/:id/billing-summary", async (req: Request, res: Response) => {
    try {
        const userId = Number(req.params.id);   
        const result = await BillingService.getBillingSummary(userId);
        res.json(result);
    }
    catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;