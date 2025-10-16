const db = require('../utils/database');

class UsageLog {
    static async create({ team_id, user_id, service_type, usage_amount, unit, cost_cents = 0, metadata = {} }) {
        const query = `
            INSERT INTO usage_logs (team_id, user_id, service_type, usage_amount, unit, cost_cents, metadata)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `;
        const result = await db.query(query, [team_id, user_id, service_type, usage_amount, unit, cost_cents, JSON.stringify(metadata)]);
        return result.rows[0];
    }

    static async getTeamUsage(teamId, startDate, endDate) {
        const query = `
            SELECT 
                ul.*,
                u.email as user_email,
                u.first_name,
                u.last_name
            FROM usage_logs ul
            LEFT JOIN users u ON ul.user_id = u.id
            WHERE ul.team_id = $1 
                AND ul.created_at >= $2 
                AND ul.created_at <= $3
            ORDER BY ul.created_at DESC
        `;
        const result = await db.query(query, [teamId, startDate, endDate]);
        return result.rows;
    }

    static async getUserUsage(userId, teamId, startDate, endDate) {
        const query = `
            SELECT * FROM usage_logs 
            WHERE user_id = $1 AND team_id = $2
                AND created_at >= $3 
                AND created_at <= $4
            ORDER BY created_at DESC
        `;
        const result = await db.query(query, [userId, teamId, startDate, endDate]);
        return result.rows;
    }

    static async getUsageByService(teamId, serviceType, startDate, endDate) {
        const query = `
            SELECT 
                DATE(created_at) as usage_date,
                SUM(usage_amount) as daily_usage,
                SUM(cost_cents) as daily_cost_cents
            FROM usage_logs 
            WHERE team_id = $1 AND service_type = $2
                AND created_at >= $3 
                AND created_at <= $4
            GROUP BY DATE(created_at)
            ORDER BY usage_date DESC
        `;
        const result = await db.query(query, [teamId, serviceType, startDate, endDate]);
        return result.rows;
    }

    static async getMemberUsageBreakdown(teamId, startDate, endDate) {
        const query = `
            SELECT 
                ul.user_id,
                u.email,
                u.first_name,
                u.last_name,
                ul.service_type,
                SUM(ul.usage_amount) as total_usage,
                SUM(ul.cost_cents) as total_cost_cents,
                ul.unit
            FROM usage_logs ul
            LEFT JOIN users u ON ul.user_id = u.id
            WHERE ul.team_id = $1 
                AND ul.created_at >= $2 
                AND ul.created_at <= $3
            GROUP BY ul.user_id, u.email, u.first_name, u.last_name, ul.service_type, ul.unit
            ORDER BY total_cost_cents DESC
        `;
        const result = await db.query(query, [teamId, startDate, endDate]);
        return result.rows;
    }

    static async getTotalCost(teamId, startDate, endDate) {
        const query = `
            SELECT SUM(cost_cents) as total_cost_cents
            FROM usage_logs 
            WHERE team_id = $1 
                AND created_at >= $2 
                AND created_at <= $3
        `;
        const result = await db.query(query, [teamId, startDate, endDate]);
        return result.rows[0]?.total_cost_cents || 0;
    }
}

module.exports = UsageLog;
