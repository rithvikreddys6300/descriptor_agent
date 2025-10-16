# Team Billing API Documentation

## Overview
The Team Billing API allows multiple members of a team to share one billing account for their work. It supports team management, role-based access control, and detailed usage tracking.

## Base URL
```
http://localhost:3001/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## User Roles
- **Admin**: Full team management, billing access, member management
- **Billing**: Billing access, view usage reports
- **Member**: Basic team access, view own usage

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Teams

#### Create Team
```http
POST /teams
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "My Team",
  "description": "Team description",
  "billing_email": "billing@example.com",
  "plan_type": "pro",
  "max_members": 10
}
```

#### Get User's Teams
```http
GET /teams/my-teams
Authorization: Bearer <token>
```

#### Get Team Details
```http
GET /teams/:teamId
Authorization: Bearer <token>
```

#### Update Team (Admin only)
```http
PUT /teams/:teamId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Team Name",
  "description": "Updated description"
}
```

#### Get Team Members
```http
GET /teams/:teamId/members
Authorization: Bearer <token>
```

#### Invite Team Member (Admin only)
```http
POST /teams/:teamId/invite
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newmember@example.com",
  "role": "member"
}
```

#### Accept Invitation
```http
POST /teams/invite/:token/accept
Authorization: Bearer <token>
```

#### Update Member Role (Admin only)
```http
PUT /teams/:teamId/members/:userId/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "billing"
}
```

#### Remove Member (Admin only)
```http
DELETE /teams/:teamId/members/:userId
Authorization: Bearer <token>
```

### Billing

#### Get Billing Account (Admin/Billing roles)
```http
GET /billing/:teamId/account
Authorization: Bearer <token>
```

#### Create/Update Billing Account (Admin/Billing roles)
```http
POST /billing/:teamId/account
Authorization: Bearer <token>
Content-Type: application/json

{
  "billing_address": {
    "street": "123 Main St",
    "city": "Anytown",
    "state": "CA",
    "zip": "12345",
    "country": "US"
  },
  "payment_method_id": "pm_1234567890"
}
```

#### Get Current Month Usage
```http
GET /billing/:teamId/usage/current
Authorization: Bearer <token>
```

#### Get Usage for Date Range
```http
GET /billing/:teamId/usage?start_date=2024-01-01&end_date=2024-01-31
Authorization: Bearer <token>
```

#### Get Member Usage Breakdown (Admin/Billing roles)
```http
GET /billing/:teamId/usage/members?start_date=2024-01-01&end_date=2024-01-31
Authorization: Bearer <token>
```

#### Track Usage
```http
POST /billing/:teamId/usage
Authorization: Bearer <token>
Content-Type: application/json

{
  "service_type": "api_call",
  "usage_amount": 100,
  "unit": "requests",
  "cost_cents": 50,
  "metadata": {
    "endpoint": "/api/data",
    "method": "GET"
  }
}
```

## Response Format

### Success Response
```json
{
  "data": { ... },
  "message": "Success message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

## Usage Tracking

The system tracks usage across different service types:
- `api_call` - API requests (unit: `requests`)
- `storage` - Data storage (unit: `gb`)
- `compute` - Processing time (unit: `hours`)
- `bandwidth` - Data transfer (unit: `gb`)

Each usage entry includes:
- Amount used
- Cost in cents
- Metadata for additional context
- Timestamp
- Associated user and team

## Security Notes

1. JWT tokens expire after 7 days
2. Passwords are hashed using bcrypt
3. Role-based access control enforced on all team operations
4. Sensitive billing information is filtered from responses
5. Team owners cannot be removed from their teams

## Rate Limiting

- Authentication endpoints: 5 requests per minute per IP
- API endpoints: 100 requests per minute per authenticated user
- Usage tracking: 1000 requests per minute per team

## Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resources)
- `500` - Internal Server Error
