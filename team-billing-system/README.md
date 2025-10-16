# Team Billing System

A comprehensive team billing system that allows multiple members of a team to share one account for their work, with detailed usage tracking, role-based access control, and cost allocation.

## Features

### 🏢 Team Management
- **Team Creation**: Create teams with customizable settings
- **Member Management**: Invite members with different roles
- **Role-based Access**: Admin, Billing, and Member roles with specific permissions
- **Team Settings**: Configure team limits, plans, and billing information

### 💰 Billing & Usage Tracking
- **Shared Billing Account**: One account for the entire team
- **Real-time Usage Tracking**: Track API calls, storage, compute, and bandwidth
- **Cost Allocation**: See costs broken down by member and service type
- **Usage Analytics**: Visual charts and reports for usage patterns
- **Monthly/Custom Period Reports**: Flexible reporting periods

### 🔐 Security & Permissions
- **JWT Authentication**: Secure token-based authentication
- **Role-based Authorization**: Different permission levels for different roles
- **Team Isolation**: Members can only access their own teams
- **Secure API**: All endpoints protected with proper validation

### 📊 Analytics & Reporting
- **Usage Charts**: Visual representation of team usage
- **Member Breakdown**: See individual member contributions
- **Service Analytics**: Track usage by service type
- **Cost Trends**: Monitor spending patterns over time

## Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database
- **JWT** for authentication
- **bcrypt** for password hashing
- **express-validator** for input validation

### Frontend
- **React 18** with modern hooks
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **Axios** for API communication
- **Heroicons** for icons

## Project Structure

```
team-billing-system/
├── backend/
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Auth & permission middleware
│   ├── utils/            # Database utilities
│   ├── tests/            # Test files
│   └── server.js         # Express server
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context
│   │   ├── utils/        # Utilities & API client
│   │   └── hooks/        # Custom React hooks
│   └── public/           # Static assets
├── database/
│   └── schema.sql        # Database schema
└── docs/
    └── API.md           # API documentation
```

## Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

### Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE team_billing;
```

2. Run the schema:
```bash
psql -d team_billing -f database/schema.sql
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Start the server:
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## API Documentation

See [docs/API.md](docs/API.md) for detailed API documentation.

### Key Endpoints

- **Authentication**: `POST /api/auth/login`, `POST /api/auth/register`
- **Teams**: `GET /api/teams/my-teams`, `POST /api/teams`
- **Members**: `GET /api/teams/:id/members`, `POST /api/teams/:id/invite`
- **Billing**: `GET /api/billing/:teamId/usage/current`

## User Roles

### Admin
- Full team management
- Add/remove members
- Change member roles
- View all billing and usage data
- Delete team

### Billing
- View billing information
- Access usage reports
- See member usage breakdown
- Cannot manage team members

### Member  
- Basic team access
- View own usage
- Cannot access billing details
- Cannot manage other members

## Usage Tracking

The system tracks usage across different service types:

- **API Calls** - Number of API requests (unit: requests)
- **Storage** - Data storage usage (unit: GB)
- **Compute** - Processing time (unit: hours)
- **Bandwidth** - Data transfer (unit: GB)

Each usage entry includes:
- Service type and amount
- Cost in cents
- User who generated the usage
- Timestamp
- Additional metadata

## Development

### Running Tests

Backend tests:
```bash
cd backend
npm test
```

### Database Migrations

When making schema changes:
1. Update `database/schema.sql`
2. Create migration scripts if needed
3. Update models in `backend/models/`

### Adding New Features

1. **Backend**: Add routes, models, and middleware
2. **Frontend**: Create components and pages
3. **Tests**: Write unit and integration tests
4. **Documentation**: Update API docs

## Security Considerations

- All passwords are hashed using bcrypt
- JWT tokens expire after 7 days
- Input validation on all endpoints
- SQL injection prevention with parameterized queries
- Role-based access control enforced
- CORS configured for production

## Production Deployment

### Environment Variables

Backend production variables:
- `DB_HOST`, `DB_USER`, `DB_PASSWORD` - Database connection
- `JWT_SECRET` - Secure JWT secret key
- `STRIPE_SECRET_KEY` - Stripe API key for payments

Frontend production variables:
- `VITE_API_BASE_URL` - Production API URL

### Deployment Steps

1. Set up production database
2. Configure environment variables
3. Build frontend: `npm run build`
4. Deploy backend with process manager (PM2)
5. Configure reverse proxy (nginx)
6. Set up SSL certificates

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## Support

For questions or issues, please:
1. Check the documentation
2. Search existing issues
3. Create a new issue with details

---

Built with ❤️ for teams who need shared billing and usage tracking.
