const db = require('../utils/database');

class Team {
    static async create({ name, description, owner_id, billing_email, plan_type = 'basic', max_members = 5 }) {
        const client = await db.getClient();
        try {
            await client.query('BEGIN');
            
            // Create team
            const teamQuery = `
                INSERT INTO teams (name, description, owner_id, billing_email, plan_type, max_members)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *
            `;
            const teamResult = await client.query(teamQuery, [name, description, owner_id, billing_email, plan_type, max_members]);
            const team = teamResult.rows[0];
            
            // Add owner as admin member
            const memberQuery = `
                INSERT INTO team_members (team_id, user_id, role)
                VALUES ($1, $2, 'admin')
            `;
            await client.query(memberQuery, [team.id, owner_id]);
            
            await client.query('COMMIT');
            return team;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    static async findById(id) {
        const query = 'SELECT * FROM teams WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    static async getMembers(teamId) {
        const query = `
            SELECT u.id, u.email, u.first_name, u.last_name, tm.role, tm.joined_at, tm.is_active
            FROM users u
            JOIN team_members tm ON u.id = tm.user_id
            WHERE tm.team_id = $1
            ORDER BY tm.role, u.first_name
        `;
        const result = await db.query(query, [teamId]);
        return result.rows;
    }

    static async addMember(teamId, userId, role = 'member') {
        // Check if team has space
        const countQuery = 'SELECT COUNT(*) as member_count FROM team_members WHERE team_id = $1 AND is_active = true';
        const countResult = await db.query(countQuery, [teamId]);
        const memberCount = parseInt(countResult.rows[0].member_count);
        
        const teamQuery = 'SELECT max_members FROM teams WHERE id = $1';
        const teamResult = await db.query(teamQuery, [teamId]);
        const maxMembers = teamResult.rows[0].max_members;
        
        if (memberCount >= maxMembers) {
            throw new Error('Team has reached maximum member limit');
        }

        const query = `
            INSERT INTO team_members (team_id, user_id, role)
            VALUES ($1, $2, $3)
            ON CONFLICT (team_id, user_id) 
            DO UPDATE SET role = $3, is_active = true
            RETURNING *
        `;
        const result = await db.query(query, [teamId, userId, role]);
        return result.rows[0];
    }

    static async removeMember(teamId, userId) {
        const query = `
            UPDATE team_members 
            SET is_active = false
            WHERE team_id = $1 AND user_id = $2
            RETURNING *
        `;
        const result = await db.query(query, [teamId, userId]);
        return result.rows[0];
    }

    static async updateMemberRole(teamId, userId, role) {
        const query = `
            UPDATE team_members 
            SET role = $3
            WHERE team_id = $1 AND user_id = $2 AND is_active = true
            RETURNING *
        `;
        const result = await db.query(query, [teamId, userId, role]);
        return result.rows[0];
    }

    static async getUserRole(teamId, userId) {
        const query = `
            SELECT role FROM team_members 
            WHERE team_id = $1 AND user_id = $2 AND is_active = true
        `;
        const result = await db.query(query, [teamId, userId]);
        return result.rows[0]?.role;
    }

    static async update(id, updates) {
        const fields = Object.keys(updates);
        const values = Object.values(updates);
        const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
        
        const query = `
            UPDATE teams 
            SET ${setClause}, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 
            RETURNING *
        `;
        const result = await db.query(query, [id, ...values]);
        return result.rows[0];
    }

    static async delete(id) {
        const query = 'DELETE FROM teams WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }
}

module.exports = Team;
