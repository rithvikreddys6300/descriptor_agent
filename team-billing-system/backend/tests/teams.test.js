const request = require('supertest');
const app = require('../server');

describe('Team Endpoints', () => {
  let authToken;
  let userId;
  let teamId;

  beforeAll(async () => {
    // Register and login a test user
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'teamtest@example.com',
        password: 'password123',
        first_name: 'Team',
        last_name: 'Tester'
      });

    authToken = registerResponse.body.token;
    userId = registerResponse.body.user.id;
  });

  describe('POST /api/teams', () => {
    it('should create a new team', async () => {
      const teamData = {
        name: 'Test Team',
        description: 'A test team',
        plan_type: 'pro',
        max_members: 10
      };

      const response = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${authToken}`)
        .send(teamData)
        .expect(201);

      expect(response.body).toHaveProperty('name', teamData.name);
      expect(response.body).toHaveProperty('owner_id', userId);
      teamId = response.body.id;
    });

    it('should reject unauthenticated requests', async () => {
      const response = await request(app)
        .post('/api/teams')
        .send({ name: 'Test Team' })
        .expect(401);

      expect(response.body.error).toContain('Access token required');
    });
  });

  describe('GET /api/teams/my-teams', () => {
    it('should return user teams', async () => {
      const response = await request(app)
        .get('/api/teams/my-teams')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/teams/:teamId', () => {
    it('should return team details', async () => {
      const response = await request(app)
        .get(`/api/teams/${teamId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('name', 'Test Team');
      expect(response.body).toHaveProperty('user_role', 'admin');
    });
  });

  describe('GET /api/teams/:teamId/members', () => {
    it('should return team members', async () => {
      const response = await request(app)
        .get(`/api/teams/${teamId}/members`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1); // Only the owner
      expect(response.body[0]).toHaveProperty('role', 'admin');
    });
  });

  describe('POST /api/teams/:teamId/invite', () => {
    it('should create team invitation', async () => {
      const inviteData = {
        email: 'invite@example.com',
        role: 'member'
      };

      const response = await request(app)
        .post(`/api/teams/${teamId}/invite`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(inviteData)
        .expect(201);

      expect(response.body).toHaveProperty('email', inviteData.email);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('invite_url');
    });

    it('should reject non-admin users', async () => {
      // Create another user
      const memberResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'member@example.com',
          password: 'password123',
          first_name: 'Member',
          last_name: 'User'
        });

      // Try to invite someone (should fail because member is not admin)
      const response = await request(app)
        .post(`/api/teams/${teamId}/invite`)
        .set('Authorization', `Bearer ${memberResponse.body.token}`)
        .send({
          email: 'another@example.com',
          role: 'member'
        })
        .expect(403);

      expect(response.body.error).toContain('not a member of this team');
    });
  });
});
