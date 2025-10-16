const db = require('../utils/database');
const crypto = require('crypto');

class TeamInvitation {
    static async create({ team_id, invited_by, email, role = 'member', expires_in_hours = 168 }) { // 7 days default
        const token = crypto.randomBytes(32).toString('hex');
        const expires_at = new Date(Date.now() + (expires_in_hours * 60 * 60 * 1000));
        
        const query = `
            INSERT INTO team_invitations (team_id, invited_by, email, role, token, expires_at)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const result = await db.query(query, [team_id, invited_by, email, role, token, expires_at]);
        return result.rows[0];
    }

    static async findByToken(token) {
        const query = `
            SELECT ti.*, t.name as team_name, u.first_name as inviter_name
            FROM team_invitations ti
            JOIN teams t ON ti.team_id = t.id
            JOIN users u ON ti.invited_by = u.id
            WHERE ti.token = $1 AND ti.expires_at > NOW() AND ti.accepted_at IS NULL
        `;
        const result = await db.query(query, [token]);
        return result.rows[0];
    }

    static async accept(token, userId) {
        const client = await db.getClient();
        try {
            await client.query('BEGIN');
            
            // Get invitation details
            const inviteQuery = 'SELECT * FROM team_invitations WHERE token = $1 AND expires_at > NOW() AND accepted_at IS NULL';
            const inviteResult = await client.query(inviteQuery, [token]);
            const invitation = inviteResult.rows[0];
            
            if (!invitation) {
                throw new Error('Invalid or expired invitation');
            }
            
            // Add user to team
            const memberQuery = `
                INSERT INTO team_members (team_id, user_id, role)
                VALUES ($1, $2, $3)
                ON CONFLICT (team_id, user_id) 
                DO UPDATE SET role = $3, is_active = true
            `;
            await client.query(memberQuery, [invitation.team_id, userId, invitation.role]);
            
            // Mark invitation as accepted
            const acceptQuery = `
                UPDATE team_invitations 
                SET accepted_at = NOW()
                WHERE id = $1
                RETURNING *
            `;
            const acceptResult = await client.query(acceptQuery, [invitation.id]);
            
            await client.query('COMMIT');
            return acceptResult.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    static async getTeamInvitations(teamId) {
        const query = `
            SELECT ti.*, u.first_name as inviter_name, u.last_name as inviter_lastname
            FROM team_invitations ti
            JOIN users u ON ti.invited_by = u.id
            WHERE ti.team_id = $1
            ORDER BY ti.created_at DESC
        `;
        const result = await db.query(query, [teamId]);
        return result.rows;
    }

    static async revoke(id) {
        const query = `
            UPDATE team_invitations 
            SET expires_at = NOW()
            WHERE id = $1
            RETURNING *
        `;
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    static async cleanupExpired() {
        const query = 'DELETE FROM team_invitations WHERE expires_at < NOW()';
        const result = await db.query(query);
        return result.rowCount;
    }
}

module.exports = TeamInvitation;
