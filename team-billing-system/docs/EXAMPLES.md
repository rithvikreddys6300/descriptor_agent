# Example Usage Scenarios

This document provides practical examples of how to use the Team Billing System in various scenarios.

## Scenario 1: Software Development Agency

### Setup
A software development agency wants to track API usage and costs for different client projects.

### Implementation
1. **Create teams per client project**:
```bash
POST /api/teams
{
  "name": "Client ABC - E-commerce Project",
  "description": "E-commerce platform development",
  "plan_type": "pro",
  "max_members": 8
}
```

2. **Add developers with appropriate roles**:
   - Project manager: Admin role
   - Senior developers: Member role
   - Finance person: Billing role

3. **Track API usage per developer**:
```bash
POST /api/billing/:teamId/usage
{
  "user_id": 123,
  "service_type": "api_call",
  "usage_amount": 1000,
  "unit": "requests",
  "cost_cents": 500,
  "metadata": {
    "api_endpoint": "/api/products",
    "client_project": "ecommerce"
  }
}
```

### Benefits
- Track costs per client project
- Monitor individual developer API usage
- Generate client billing reports
- Control team access per project

## Scenario 2: Machine Learning Startup

### Setup
ML startup with data scientists using expensive GPU compute and storage.

### Implementation
1. **Create research teams**:
```bash
POST /api/teams
{
  "name": "Computer Vision Research",
  "description": "CV model development team",
  "plan_type": "enterprise",
  "max_members": 15
}
```

2. **Track compute usage**:
```bash
POST /api/billing/:teamId/usage
{
  "service_type": "compute",
  "usage_amount": 24.5,
  "unit": "gpu_hours",
  "cost_cents": 49000,
  "metadata": {
    "instance_type": "V100",
    "model_training": "resnet50",
    "experiment_id": "exp_123"
  }
}
```

3. **Track storage costs**:
```bash
POST /api/billing/:teamId/usage
{
  "service_type": "storage",
  "usage_amount": 500,
  "unit": "gb",
  "cost_cents": 1000,
  "metadata": {
    "storage_type": "datasets",
    "dataset_name": "imagenet_subset"
  }
}
```

### Benefits
- Monitor expensive GPU usage
- Track dataset storage costs
- Budget control per research team
- Experiment cost tracking

## Scenario 3: Marketing Agency

### Setup
Marketing agency managing multiple client campaigns with different service usage.

### Implementation
1. **Teams per client**:
   - "Nike Campaign 2024"
   - "Coca-Cola Summer"
   - "Local Restaurant Chain"

2. **Track various services**:
```bash
# Social media API calls
POST /api/billing/:teamId/usage
{
  "service_type": "api_call",
  "usage_amount": 5000,
  "unit": "requests",
  "cost_cents": 250,
  "metadata": {
    "platform": "facebook",
    "campaign": "summer_promo"
  }
}

# Email marketing
POST /api/billing/:teamId/usage
{
  "service_type": "email_sends",
  "usage_amount": 10000,
  "unit": "emails",
  "cost_cents": 100,
  "metadata": {
    "campaign_type": "newsletter",
    "segment": "loyal_customers"
  }
}
```

### Benefits
- Track costs per client campaign
- Monitor multi-channel marketing spend
- Generate detailed client reports
- Budget management per campaign

## Scenario 4: SaaS Company with Multiple Products

### Setup
SaaS company with different product teams sharing infrastructure costs.

### Implementation
1. **Product-based teams**:
   - "Analytics Dashboard Team"
   - "CRM Product Team" 
   - "Mobile App Team"

2. **Shared infrastructure tracking**:
```bash
# Database usage
POST /api/billing/:teamId/usage
{
  "service_type": "database",
  "usage_amount": 1000,
  "unit": "queries",
  "cost_cents": 50,
  "metadata": {
    "db_type": "postgresql",
    "query_type": "read"
  }
}

# CDN bandwidth
POST /api/billing/:teamId/usage
{
  "service_type": "bandwidth",
  "usage_amount": 100,
  "unit": "gb",
  "cost_cents": 500,
  "metadata": {
    "cdn_region": "us-east-1",
    "content_type": "images"
  }
}
```

### Benefits
- Fair allocation of shared costs
- Product-level P&L tracking
- Resource optimization insights
- Cross-team cost transparency

## Common Usage Patterns

### 1. Automated Usage Tracking

Set up automated tracking in your application:

```javascript
// Example: Track API usage automatically
const trackAPIUsage = async (teamId, userId, endpoint) => {
  await fetch('/api/billing/${teamId}/usage', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_id: userId,
      service_type: 'api_call',
      usage_amount: 1,
      unit: 'requests',
      cost_cents: 1, // 1 cent per request
      metadata: {
        endpoint: endpoint,
        timestamp: new Date().toISOString()
      }
    })
  });
};
```

### 2. Batch Usage Reporting

For high-volume scenarios, batch your usage reports:

```javascript
// Collect usage throughout the day
const usageBuffer = [];

// Add to buffer
usageBuffer.push({
  service_type: 'api_call',
  usage_amount: 1,
  cost_cents: 1,
  metadata: { endpoint: '/api/users' }
});

// Send in batches every hour
const flushUsageBuffer = async () => {
  for (const usage of usageBuffer) {
    await trackUsage(teamId, usage);
  }
  usageBuffer.length = 0;
};
```

### 3. Cost Alerts

Set up monitoring for cost thresholds:

```javascript
// Check current month usage
const checkCostLimits = async (teamId) => {
  const usage = await fetch(`/api/billing/${teamId}/usage/current`);
  const data = await usage.json();
  
  const totalCost = data.total_cost_dollars;
  const budgetLimit = 1000; // $1000 per month
  
  if (totalCost > budgetLimit * 0.8) {
    // Send alert when 80% of budget used
    sendCostAlert(teamId, totalCost, budgetLimit);
  }
};
```

## Best Practices

### 1. Service Type Naming
Use consistent, descriptive service type names:
- `api_call` (not `api` or `requests`)
- `storage_gb` (not `storage`)
- `compute_hours` (not `cpu_time`)

### 2. Metadata Usage
Include relevant context in metadata:
```json
{
  "metadata": {
    "feature": "user_analytics",
    "region": "us-west-2",
    "instance_size": "large",
    "project_id": "proj_123"
  }
}
```

### 3. Cost Calculation
Be consistent with cost calculations:
- Always use cents to avoid floating-point issues
- Include all relevant costs (compute, storage, bandwidth)
- Factor in bulk pricing discounts

### 4. Team Organization
Organize teams logically:
- By project/client (agencies)
- By product/feature (SaaS companies)
- By department (enterprises)
- By cost center (large organizations)

### 5. Role Assignment
Assign roles based on responsibility:
- **Admin**: Project managers, team leads
- **Billing**: Finance team, cost analysts  
- **Member**: Developers, individual contributors

## Integration Examples

### Express.js Middleware

```javascript
const trackUsage = (serviceType, costCents) => {
  return async (req, res, next) => {
    // Execute the request
    next();
    
    // Track usage after response
    if (req.user && req.teamId) {
      await billingAPI.trackUsage(req.teamId, {
        user_id: req.user.id,
        service_type: serviceType,
        usage_amount: 1,
        unit: 'requests',
        cost_cents: costCents,
        metadata: {
          endpoint: req.path,
          method: req.method,
          response_status: res.statusCode
        }
      });
    }
  };
};

// Usage
app.get('/api/data', 
  authenticate, 
  trackUsage('api_call', 5), // 5 cents per request
  (req, res) => {
    res.json({ data: 'example' });
  }
);
```

### React Hook for Usage Tracking

```jsx
import { useCallback } from 'react';
import { billingAPI } from '../utils/api';

export const useUsageTracking = (teamId) => {
  const trackUsage = useCallback(async (serviceType, amount, unit, cost, metadata = {}) => {
    try {
      await billingAPI.trackUsage(teamId, {
        service_type: serviceType,
        usage_amount: amount,
        unit: unit,
        cost_cents: cost,
        metadata: metadata
      });
    } catch (error) {
      console.error('Failed to track usage:', error);
    }
  }, [teamId]);

  return { trackUsage };
};

// Usage in component
const MyComponent = () => {
  const { trackUsage } = useUsageTracking(teamId);
  
  const handleExpensiveOperation = async () => {
    // Perform operation
    await processData();
    
    // Track usage
    await trackUsage('data_processing', 1, 'operations', 100, {
      operation_type: 'image_resize',
      input_size_mb: 10
    });
  };
};
```

This comprehensive guide should help teams implement the billing system effectively for their specific use cases.
