const db = require('../utils/database');

class BillingAccount {
    static async create({ team_id, billing_address, payment_method_id }) {
        const query = `
            INSERT INTO billing_accounts (team_id, billing_address, payment_method_id)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        const result = await db.query(query, [team_id, JSON.stringify(billing_address), payment_method_id]);
        return result.rows[0];
    }

    static async findByTeamId(teamId) {
        const query = 'SELECT * FROM billing_accounts WHERE team_id = $1';
        const result = await db.query(query, [teamId]);
        return result.rows[0];
    }

    static async updateStripeCustomer(id, stripeCustomerId) {
        const query = `
            UPDATE billing_accounts 
            SET stripe_customer_id = $2, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 
            RETURNING *
        `;
        const result = await db.query(query, [id, stripeCustomerId]);
        return result.rows[0];
    }

    static async updateSubscription(id, { subscription_id, subscription_status, current_period_start, current_period_end }) {
        const query = `
            UPDATE billing_accounts 
            SET subscription_id = $2, subscription_status = $3, 
                current_period_start = $4, current_period_end = $5,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 
            RETURNING *
        `;
        const result = await db.query(query, [id, subscription_id, subscription_status, current_period_start, current_period_end]);
        return result.rows[0];
    }

    static async getUsageSummary(teamId, startDate, endDate) {
        const query = `
            SELECT 
                service_type,
                SUM(usage_amount) as total_usage,
                SUM(cost_cents) as total_cost_cents,
                unit
            FROM usage_logs 
            WHERE team_id = $1 
                AND created_at >= $2 
                AND created_at <= $3
            GROUP BY service_type, unit
            ORDER BY total_cost_cents DESC
        `;
        const result = await db.query(query, [teamId, startDate, endDate]);
        return result.rows;
    }

    static async getCurrentMonthUsage(teamId) {
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        
        const endOfMonth = new Date(startOfMonth);
        endOfMonth.setMonth(endOfMonth.getMonth() + 1);
        
        return this.getUsageSummary(teamId, startOfMonth, endOfMonth);
    }
}

module.exports = BillingAccount;
