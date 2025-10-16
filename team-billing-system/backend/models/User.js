const db = require('../utils/database');

class User {
    static async create({ email, password_hash, first_name, last_name }) {
        const query = `
            INSERT INTO users (email, password_hash, first_name, last_name)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
        const result = await db.query(query, [email, password_hash, first_name, last_name]);
        return result.rows[0];
    }

    static async findById(id) {
        const query = 'SELECT * FROM users WHERE id = $1 AND is_active = true';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = $1 AND is_active = true';
        const result = await db.query(query, [email]);
        return result.rows[0];
    }

    static async update(id, updates) {
        const fields = Object.keys(updates);
        const values = Object.values(updates);
        const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ');
        
        const query = `
            UPDATE users 
            SET ${setClause}, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 
            RETURNING *
        `;
        const result = await db.query(query, [id, ...values]);
        return result.rows[0];
    }

    static async getTeams(userId) {
        const query = `
            SELECT t.*, tm.role, tm.joined_at
            FROM teams t
            JOIN team_members tm ON t.id = tm.team_id
            WHERE tm.user_id = $1 AND tm.is_active = true
            ORDER BY t.name
        `;
        const result = await db.query(query, [userId]);
        return result.rows;
    }
}

module.exports = User;
