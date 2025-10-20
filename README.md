# Product Description Generator

![Product Description Generator Demo](/assets/Product%20Description%20Generator.gif)

This is an ecommerce demo that allows you to upload a product image and get detailed descriptions for it in different languages. Powered by [Together AI](https://togetherai.link) and [Llama 3.2 Vision](https://togetherai.link/llama3.2vision/?utm_source=example-app&utm_medium=pdg&utm_campaign=product-description-generator).

## 💳 Cashless Payment Integration

This app now includes a complete **Stripe-powered credit system** for monetizing AI-generated content:

### Features
- **Credit-based system**: Users purchase credits to generate product descriptions (1 credit = 1 description)
- **Stripe payment integration**: Secure payments with Stripe's industry-standard checkout
- **Three pricing tiers**: 
  - Starter Pack: 10 credits for $9.99
  - Professional Pack: 50 credits for $39.99 (Most Popular)
  - Enterprise Pack: 150 credits for $99.99
- **Real-time credit tracking**: Display current credit balance and usage
- **Webhook integration**: Automatic credit fulfillment after successful payments
- **Free trial**: New users get 5 free credits to try the service

### Payment Flow
1. Users start with 5 free credits
2. When credits run low, they can purchase more via `/credits` page
3. Stripe handles secure payment processing
4. Webhook automatically adds credits to user account
5. Credits are deducted when generating descriptions

### API Endpoints
- `POST /api/payment/create-intent` - Create Stripe payment intent
- `POST /api/payment/webhook` - Handle Stripe webhooks for payment confirmation
- `GET /api/credits` - Get user's current credit balance
- `POST /api/generateDescriptions` - Generate descriptions (with credit deduction)

## Tech stack

- [Llama 3.2 Vision](https://togetherai.link/llama3.2vision/?utm_source=example-app&utm_medium=pdg&utm_campaign=product-description-generator) from Meta for the Vision model
- [Together AI](https://togetherai.link) for LLM inference
- [Stripe](https://stripe.com) for payment processing and subscription management
- [S3](https://aws.amazon.com/s3/) for image storage
- Next.js app router with Tailwind
- TypeScript for type safety
- Plausible for website analytics

## Cloning & running

1. Clone the repo: `git clone https://github.com/Nutlope/description-generator`
2. Create a `.env` file and add your API keys:
   - [Together AI API key](https://togetherai.link/llama3.2vision/?utm_source=example-app&utm_medium=napkins&utm_campaign=napkins-app-signup): `TOGETHER_API_KEY=`
   - Stripe keys from your [Stripe Dashboard](https://dashboard.stripe.com/apikeys):
     - `STRIPE_SECRET_KEY=sk_test_...`
     - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...`
     - `STRIPE_WEBHOOK_SECRET=whsec_...` (from webhook endpoint)
3. Create an S3 bucket and add the credentials to your `.env` file. Follow [this guide](https://next-s3-upload.codingvalue.com/setup) to set them up. All required values are in the `.env.example` file.
4. Set up Stripe webhooks:
   - Go to your Stripe Dashboard → Webhooks
   - Add endpoint: `https://yourapp.com/api/payment/webhook`
   - Listen for: `payment_intent.succeeded`
   - Copy the webhook secret to `STRIPE_WEBHOOK_SECRET`
5. Run `npm install` and `npm run dev` to install dependencies and run locally

## 🚀 Monetization Features

### Credit System
- Each product description generation costs **1 credit**
- Users can select up to 3 languages (3 credits max per generation)
- Credits are deducted before AI processing begins
- Insufficient credits show friendly error with purchase prompt

### Pricing Strategy
- **Starter Pack**: $9.99 for 10 credits (~$1 per description)
- **Professional Pack**: $39.99 for 50 credits (~$0.80 per description) 
- **Enterprise Pack**: $99.99 for 150 credits (~$0.67 per description)

### User Experience
- Clear credit balance display on main page
- Real-time credit cost calculation (shows "X credits" when selecting languages)
- Dedicated `/credits` page with pricing comparison
- Smooth payment flow with Stripe Elements
- Immediate credit fulfillment via webhooks

This integration transforms the free demo into a production-ready SaaS application with recurring revenue potential.
