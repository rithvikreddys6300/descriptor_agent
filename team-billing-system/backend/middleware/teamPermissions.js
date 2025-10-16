const Team = require('../models/Team');

const checkTeamPermission = (requiredRoles = []) => {
    return async (req, res, next) => {
        try {
            const { teamId } = req.params;
            const userId = req.user.id;

            if (!teamId) {
                return res.status(400).json({ error: 'Team ID is required' });
            }

            // Get user's role in the team
            const userRole = await Team.getUserRole(teamId, userId);

            if (!userRole) {
                return res.status(403).json({ error: 'You are not a member of this team' });
            }

            // Check if user has required role
            if (requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
                return res.status(403).json({ 
                    error: `Access denied. Required role: ${requiredRoles.join(' or ')}. Your role: ${userRole}` 
                });
            }

            // Add team info to request
            req.userRole = userRole;
            req.teamId = teamId;
            next();
        } catch (error) {
            console.error('Permission check failed:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    };
};

const checkTeamAdmin = checkTeamPermission(['admin']);
const checkTeamBillingAccess = checkTeamPermission(['admin', 'billing']);
const checkTeamMember = checkTeamPermission(['admin', 'billing', 'member']);

module.exports = {
    checkTeamPermission,
    checkTeamAdmin,
    checkTeamBillingAccess,
    checkTeamMember
};
