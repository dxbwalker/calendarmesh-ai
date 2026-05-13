import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-04-10' as Stripe.LatestApiVersion,
});

export const PLANS = {
  free: {
    name: 'Free',
    connectionLimit: 2,
    syncFrequency: 'manual',
    aiRecommendationsPerWeek: 5,
    price: 0,
  },
  founder: {
    name: 'Founder',
    connectionLimit: 5,
    syncFrequency: 'hourly',
    aiRecommendationsPerWeek: -1, // unlimited
    price: 19,
    stripePriceId: process.env.STRIPE_PRICE_FOUNDER,
  },
  team: {
    name: 'Team',
    connectionLimit: 15,
    syncFrequency: '15min',
    aiRecommendationsPerWeek: -1,
    price: 49,
    stripePriceId: process.env.STRIPE_PRICE_TEAM,
  },
} as const;

export type PlanKey = keyof typeof PLANS;
