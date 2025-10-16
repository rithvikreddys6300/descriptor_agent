const express = require('express');
const { body, validationResult } = require('express-validator');
const Team = require('../models/Team');
const User = require('../models/User');
const TeamInvitation = require('../models/TeamInvitation');
const { authenticateToken } = require('../middleware/auth');
const { checkTeamAdmin, checkTeamMember, checkTeamPermission } = require('../middleware/teamPermissions');

const router = express.Router();

// Create new team
router.post('/', authenticateToken, [
    body('name').notEmpty().trim(),
    body('description').optional().trim(),
    body('billing_email').optional().isEmail().normalizeEmail(),
    body('plan_type').optional().isIn(['basic', 'pro', 'enterprise']),
    body('max_members').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, description, billing_email, plan_type, max_members } = req.body;
        const owner_id = req.user.id;

        const team = await Team.create({
            name,
            description,
            owner_id,
            billing_email,
            plan_type,
            max_members
        });

        res.status(201).json(team);
    } catch (error) {
        console.error('Team creation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get user's teams
router.get('/my-teams', authenticateToken, async (req, res) => {
    try {
        const teams = await User.getTeams(req.user.id);
        res.json(teams);
    } catch (error) {
        console.error('Get teams error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get team details
router.get('/:teamId', authenticateToken, checkTeamMember, async (req, res) => {
    try {
        const team = await Team.findById(req.params.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        res.json({
            ...team,
            user_role: req.userRole
        });
    } catch (error) {
        console.error('Get team error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update team
router.put('/:teamId', authenticateToken, checkTeamAdmin, [
    body('name').optional().notEmpty().trim(),
    body('description').optional().trim(),
    body('billing_email').optional().isEmail().normalizeEmail(),
    body('plan_type').optional().isIn(['basic', 'pro', 'enterprise']),
    body('max_members').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const updates = req.body;
        const updatedTeam = await Team.update(req.params.teamId, updates);
        
        if (!updatedTeam) {
            return res.status(404).json({ error: 'Team not found' });
        }

        res.json(updatedTeam);
    } catch (error) {
        console.error('Team update error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get team members
router.get('/:teamId/members', authenticateToken, checkTeamMember, async (req, res) => {
    try {
        const members = await Team.getMembers(req.params.teamId);
        res.json(members);
    } catch (error) {
        console.error('Get team members error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Invite team member
router.post('/:teamId/invite', authenticateToken, checkTeamAdmin, [
    body('email').isEmail().normalizeEmail(),
    body('role').optional().isIn(['admin', 'member', 'billing'])
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, role = 'member' } = req.body;
        const team_id = req.params.teamId;
        const invited_by = req.user.id;

        // Check if user is already a team member
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            const userRole = await Team.getUserRole(team_id, existingUser.id);
            if (userRole) {
                return res.status(400).json({ error: 'User is already a team member' });
            }
        }

        // Create invitation
        const invitation = await TeamInvitation.create({
            team_id,
            invited_by,
            email,
            role
        });

        // In a real app, you'd send an email here
        res.status(201).json({
            ...invitation,
            invite_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/invite/${invitation.token}`
        });
    } catch (error) {
        console.error('Team invitation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Accept invitation
router.post('/invite/:token/accept', authenticateToken, async (req, res) => {
    try {
        const { token } = req.params;
        const userId = req.user.id;

        const acceptedInvitation = await TeamInvitation.accept(token, userId);
        res.json({ message: 'Invitation accepted successfully', invitation: acceptedInvitation });
    } catch (error) {
        console.error('Accept invitation error:', error);
        if (error.message === 'Invalid or expired invitation') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update member role
router.put('/:teamId/members/:userId/role', authenticateToken, checkTeamAdmin, [
    body('role').isIn(['admin', 'member', 'billing'])
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { role } = req.body;
        const { teamId, userId } = req.params;

        const updatedMember = await Team.updateMemberRole(teamId, userId, role);
        if (!updatedMember) {
            return res.status(404).json({ error: 'Member not found' });
        }

        res.json(updatedMember);
    } catch (error) {
        console.error('Update member role error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Remove team member
router.delete('/:teamId/members/:userId', authenticateToken, checkTeamAdmin, async (req, res) => {
    try {
        const { teamId, userId } = req.params;

        // Prevent removing team owner
        const team = await Team.findById(teamId);
        if (team.owner_id == userId) {
            return res.status(400).json({ error: 'Cannot remove team owner' });
        }

        const removedMember = await Team.removeMember(teamId, userId);
        if (!removedMember) {
            return res.status(404).json({ error: 'Member not found' });
        }

        res.json({ message: 'Member removed successfully' });
    } catch (error) {
        console.error('Remove member error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete team (owner only)
router.delete('/:teamId', authenticateToken, async (req, res) => {
    try {
        const team = await Team.findById(req.params.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        if (team.owner_id !== req.user.id) {
            return res.status(403).json({ error: 'Only team owner can delete the team' });
        }

        await Team.delete(req.params.teamId);
        res.json({ message: 'Team deleted successfully' });
    } catch (error) {
        console.error('Delete team error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
