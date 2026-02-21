import { pool } from "../config/db";

export class BillingService {
    static async recordUsage(userId: number, action: string, usedUnits: number){
        if(usedUnits < 0) throw new Error("Invalid Units");

        await pool.execute(`INSERT INTO usageRecords (userId, action, usedUnits) VALUES (?, ?, ?)`, [userId, action, usedUnits]);
    }

    static async getActivePlan(userId: number) {
        const [rows]: any = await pool.execute(`SELECT p.*,  FROM subscriptions s JOIN plans p ON s.planId = p.id WHERE s.userId = ? AND s.isActive = 'True'`, [userId]);
        return rows[0];
    }

    static async getCurrentMonthUsage(userId: number) :Promise<number>{
        const [rows] :any = await pool.execute(`SELECT COALESCE(SUM(usedUnits), 0) as total FROM usageRecords WHERE userId = ? AND MONTH(createdAt) = MONTH(CURRENT_DATE()) AND YEAR(createdAt) = YEAR(CURRENT_DATE())`, [userId]);
        return Number(rows[0].total);
    }

    static async getCurrentUsage(userId: number) {
        const plan = await this.getActivePlan(userId);
        if(!plan) throw new Error("No active Subsciption found");
        
        const totalUsed = await this.getCurrentMonthUsage(userId);
        const remainingUnits = Math.max(plan.monthlyQuota - totalUsed, 0);

        return {
            plan,
            totalUsed,
            remainingUnits
        };      
    }

    static async getBillingSummary(userId: number) {
        const plan = await this.getActivePlan(userId);
        if(!plan) throw new Error("No active Subsciption found");
        const totalUsed = await this.getCurrentMonthUsage(userId);
        const extraUnits = Math.max(totalUsed - plan.monthlyQuota, 0);
        const extraCharges = Number(extraUnits * plan.extraChargePerUnit).toFixed(2);

        return {
            totalUsed,
            plan,
            monthlyQuota: plan.monthlyQuota,
            extraUnits,
            extraCharges
        };
    }
}