# Product Description Generator

![Product Description Generator Demo](/assets/Product%20Description%20Generator.gif)

This is an ecommerce demo that allows you to upload a product image and get detailed descriptions for it in different languages. Powered by [Together AI](https://togetherai.link) and [Llama 3.2 Vision](https://togetherai.link/llama3.2vision/?utm_source=example-app&utm_medium=pdg&utm_campaign=product-description-generator).

## Tech stack

- [Llama 3.2 Vision](https://togetherai.link/llama3.2vision/?utm_source=example-app&utm_medium=pdg&utm_campaign=product-description-generator) from Meta for the Vision model
- [Together AI](https://togetherai.link) for LLM inference
- [Stripe](https://stripe.com) for cashless payment gateway and credit purchases
- [S3](https://aws.amazon.com/s3/) for image storage
- Next.js app router with Tailwind
- Plausible for website analytics

## Cloning & running

1. Clone the repo: `git clone https://github.com/Nutlope/description-generator`
2. Create a `.env` file and add your [Together AI API key](https://togetherai.link/llama3.2vision/?utm_source=example-app&utm_medium=napkins&utm_campaign=napkins-app-signup): `TOGETHER_API_KEY=`
3. Create an S3 bucket and add the credentials to your `.env` file. Follow [this guide](https://next-s3-upload.codingvalue.com/setup) to set them up. All required values are in the `.env.example` file.
4. Set up Stripe for payment processing (see [Payment Gateway Setup](#payment-gateway-setup) below)
5. Run `npm install` and `npm run dev` to install dependencies and run locally

## Payment Gateway Setup

This application includes a complete cashless payment gateway integration using Stripe to manage credit purchases. Users purchase credits which are then consumed when generating product descriptions.

### Features

- **Secure Payments**: Powered by Stripe Checkout for PCI-compliant payment processing
- **Credit System**: Users purchase credits in packages and consume them per API usage
- **Usage Tracking**: Automatic credit deduction based on model and description length
- **Webhook Integration**: Real-time credit fulfillment via Stripe webhooks
- **Transparent Pricing**: Four credit packages from Starter to Enterprise

### Credit Pricing

| Package | Credits | Price | Cost per Credit |
|---------|---------|-------|-----------------|
| Starter | 10 | $5.00 | $0.50 |
| Basic | 50 | $20.00 | $0.40 |
| Pro | 100 | $35.00 | $0.35 |
| Enterprise | 500 | $150.00 | $0.30 |

### Credit Consumption

Credits are consumed based on the AI model and description length:

| Model | Short | Medium | Long |
|-------|-------|--------|------|
| Llama 3.2 11B | 1 credit | 2 credits | 3 credits |
| Llama 3.2 90B | 2 credits | 4 credits | 6 credits |

### Stripe Configuration

1. **Create a Stripe Account**: Sign up at [stripe.com](https://stripe.com)

2. **Get API Keys**: Navigate to Developers > API keys in your Stripe dashboard

3. **Create Products and Prices**:
   - Go to Products in your Stripe dashboard
   - Create four products matching the credit packages above
   - Create a price for each product
   - Copy the Price IDs (they look like `price_xxxxx`)

4. **Set Environment Variables**: Add these to your `.env` file:
   ```bash
   # Stripe API Keys
   STRIPE_SECRET_KEY=sk_test_xxxxx
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx

   # Stripe Webhook Secret (get this after creating webhook)
   STRIPE_WEBHOOK_SECRET=whsec_xxxxx

   # Stripe Price IDs for each credit package
   STRIPE_PRICE_STARTER=price_xxxxx
   STRIPE_PRICE_BASIC=price_xxxxx
   STRIPE_PRICE_PRO=price_xxxxx
   STRIPE_PRICE_ENTERPRISE=price_xxxxx

   # Base URL for redirect URLs
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   ```

5. **Set Up Webhooks**:
   - In Stripe dashboard, go to Developers > Webhooks
   - Click "Add endpoint"
   - Set endpoint URL to: `https://yourdomain.com/api/webhook`
   - Select events to listen to: `checkout.session.completed` and `payment_intent.payment_failed`
   - Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

6. **Test Webhooks Locally** (using Stripe CLI):
   ```bash
   # Install Stripe CLI
   brew install stripe/stripe-cli/stripe

   # Login to Stripe
   stripe login

   # Forward webhooks to local server
   stripe listen --forward-to localhost:3000/api/webhook
   ```

### API Endpoints

#### POST `/api/checkout`
Create a Stripe Checkout session for credit purchase.

**Request Body:**
```json
{
  "packageId": "basic",
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/pay/cs_xxxxx"
}
```

#### POST `/api/webhook`
Handle Stripe webhook events (payment confirmation, failures, etc.)

**Headers:**
- `stripe-signature`: Stripe webhook signature for verification

#### GET `/api/credits?email=user@example.com`
Check user's current credit balance.

**Response:**
```json
{
  "email": "user@example.com",
  "credits": 42,
  "userId": "user_xxxxx"
}
```

#### POST `/api/generateDescriptions`
Generate product descriptions (now with credit tracking).

**Request Body:**
```json
{
  "imageUrl": "https://...",
  "languages": ["English", "Spanish"],
  "model": "meta-llama/Llama-3.2-11B-Vision-Instruct-Turbo",
  "length": "medium",
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "descriptions": [...],
  "remainingCredits": 38
}
```

### Database Schema

The application uses a simple in-memory database for demo purposes. For production, replace with PostgreSQL, MongoDB, or your preferred database.

**User Model:**
```typescript
interface User {
  id: string;
  email: string;
  credits: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**Transaction Model:**
```typescript
interface Transaction {
  id: string;
  userId: string;
  type: "purchase" | "usage";
  amount: number;
  balance: number;
  description: string;
  createdAt: Date;
  metadata?: Record<string, any>;
}
```

### UI Components

#### `<CreditPurchase />`
Displays credit packages and handles the purchase flow.

```tsx
import { CreditPurchase } from "@/components/credit-purchase";

<CreditPurchase />
```

#### `<CreditDisplay />`
Shows user's current credit balance.

```tsx
import { CreditDisplay } from "@/components/credit-display";

<CreditDisplay credits={42} email="user@example.com" />
```

### Security Considerations

1. **Webhook Verification**: All webhooks are verified using Stripe's signature
2. **Environment Variables**: Never commit API keys to version control
3. **HTTPS Only**: Stripe requires HTTPS in production
4. **Rate Limiting**: Consider adding rate limiting to prevent abuse
5. **Database**: Replace in-memory storage with proper database for production

### Production Deployment

Before deploying to production:

1. Switch to Stripe live mode keys (not test keys)
2. Implement a real database (PostgreSQL recommended)
3. Set up proper error monitoring (Sentry, LogRocket, etc.)
4. Add rate limiting and DDoS protection
5. Configure webhook endpoint with your production URL
6. Set `NEXT_PUBLIC_BASE_URL` to your production domain
7. Test the complete payment flow end-to-end

### Testing

**Test Card Numbers** (Stripe test mode):
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Requires Authentication: `4000 0025 0000 3155`

Use any future expiry date, any 3-digit CVC, and any postal code.

### Support

For payment issues:
- Check Stripe dashboard logs
- Verify webhook signatures
- Review server console logs
- Test with Stripe CLI for local development
