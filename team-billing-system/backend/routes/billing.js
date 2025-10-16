const express = require('express');
const { body, query, validationResult } = require('express-validator');
const BillingAccount = require('../models/BillingAccount');
const UsageLog = require('../models/UsageLog');
const { authenticateToken } = require('../middleware/auth');
const { checkTeamBillingAccess, checkTeamMember } = require('../middleware/teamPermissions');

const router = express.Router();

// Get team billing account
router.get('/:teamId/account', authenticateToken, checkTeamBillingAccess, async (req, res) => {
    try {
        const billingAccount = await BillingAccount.findByTeamId(req.params.teamId);
        if (!billingAccount) {
            return res.status(404).json({ error: 'Billing account not found' });
        }

        // Don't expose sensitive payment information
        const { payment_method_id, stripe_customer_id, ...safeAccount } = billingAccount;
        res.json({
            ...safeAccount,
            has_payment_method: !!payment_method_id,
            has_stripe_customer: !!stripe_customer_id
        });
    } catch (error) {
        console.error('Get billing account error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create or update billing account
router.post('/:teamId/account', authenticateToken, checkTeamBillingAccess, [
    body('billing_address').isObject(),
    body('payment_method_id').optional().notEmpty()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { billing_address, payment_method_id } = req.body;
        const team_id = req.params.teamId;

        // Check if billing account already exists
        let billingAccount = await BillingAccount.findByTeamId(team_id);
        
        if (billingAccount) {
            // Update existing account
            // In a real implementation, you'd update via Stripe API first
            res.json({ message: 'Billing account updated successfully' });
        } else {
            // Create new billing account
            billingAccount = await BillingAccount.create({
                team_id,
                billing_address,
                payment_method_id
            });
            res.status(201).json(billingAccount);
        }
    } catch (error) {
        console.error('Create/update billing account error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get current month usage summary
router.get('/:teamId/usage/current', authenticateToken, checkTeamMember, async (req, res) => {
    try {
        const usage = await BillingAccount.getCurrentMonthUsage(req.params.teamId);
        const totalCost = usage.reduce((sum, item) => sum + item.total_cost_cents, 0);
        
        res.json({
            usage,
            total_cost_cents: totalCost,
            total_cost_dollars: totalCost / 100
        });
    } catch (error) {
        console.error('Get current usage error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get usage for date range
router.get('/:teamId/usage', authenticateToken, checkTeamMember, [
    query('start_date').isISO8601(),
    query('end_date').isISO8601()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { start_date, end_date } = req.query;
        const teamId = req.params.teamId;

        const usage = await UsageLog.getTeamUsage(teamId, start_date, end_date);
        const totalCost = await UsageLog.getTotalCost(teamId, start_date, end_date);

        res.json({
            usage,
            total_cost_cents: totalCost,
            total_cost_dollars: totalCost / 100,
            period: { start_date, end_date }
        });
    } catch (error) {
        console.error('Get usage error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get member usage breakdown
router.get('/:teamId/usage/members', authenticateToken, checkTeamBillingAccess, [
    query('start_date').isISO8601(),
    query('end_date').isISO8601()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { start_date, end_date } = req.query;
        const teamId = req.params.teamId;

        const breakdown = await UsageLog.getMemberUsageBreakdown(teamId, start_date, end_date);
        
        // Group by member
        const memberUsage = {};
        breakdown.forEach(item => {
            const key = `${item.user_id}_${item.email}`;
            if (!memberUsage[key]) {
                memberUsage[key] = {
                    user_id: item.user_id,
                    email: item.email,
                    first_name: item.first_name,
                    last_name: item.last_name,
                    services: [],
                    total_cost_cents: 0
                };
            }
            
            memberUsage[key].services.push({
                service_type: item.service_type,
                total_usage: item.total_usage,
                total_cost_cents: item.total_cost_cents,
                unit: item.unit
            });
            
            memberUsage[key].total_cost_cents += parseInt(item.total_cost_cents);
        });

        res.json({
            member_breakdown: Object.values(memberUsage),
            period: { start_date, end_date }
        });
    } catch (error) {
        console.error('Get member usage breakdown error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Track usage (internal API - would typically be called by your services)
router.post('/:teamId/usage', authenticateToken, [
    body('user_id').optional().isInt(),
    body('service_type').notEmpty(),
    body('usage_amount').isNumeric(),
    body('unit').notEmpty(),
    body('cost_cents').optional().isInt({ min: 0 }),
    body('metadata').optional().isObject()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { user_id, service_type, usage_amount, unit, cost_cents = 0, metadata = {} } = req.body;
        const team_id = req.params.teamId;

        // If no user_id provided, use the authenticated user
        const finalUserId = user_id || req.user.id;

        const usageLog = await UsageLog.create({
            team_id,
            user_id: finalUserId,
            service_type,
            usage_amount,
            unit,
            cost_cents,
            metadata
        });

        res.status(201).json(usageLog);
    } catch (error) {
        console.error('Track usage error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
