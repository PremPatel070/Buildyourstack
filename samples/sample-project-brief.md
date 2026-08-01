# Project brief: FitBook — booking for independent trainers

## Overview

We're building a web application that helps independent fitness trainers manage clients,
schedules, and payments in one place. Clients book sessions online, get reminders, and
can message their trainer. Trainers see a calendar, client profiles, and payout history.

This is a startup MVP meant to validate demand with early adopters, not a high-scale
production system yet.

## Who it's for

- Independent personal trainers and small studio coaches (primary users)
- Their clients (secondary users who book and pay)

Expected early usage: dozens of trainers, a few hundred clients. We want room to grow
but don't need enterprise scale on day one.

## Team

Two founders building this ourselves. One is comfortable with JavaScript/TypeScript and
React/Next.js; the other knows Python from data work but is newer to full-stack product
work. We prefer sticking close to JS/TS where we can so we can move fast together.

## Must-have features

- Account signup / login for trainers and clients
- Session booking and calendar management
- Payments and subscription-style packages (e.g. 10-session packs)
- Email confirmations and reminders
- Simple admin view for us to manage accounts and support tickets
- Basic analytics (bookings per week, revenue, no-shows)

Nice-to-have later (not MVP): live chat, video sessions, mobile apps.

## Data

Fairly structured relational data: users, trainer profiles, clients, sessions,
packages, payments, and invoices. Some free-text notes on client profiles. No heavy
media at launch — profile photos only.

## Constraints

- Budget: keep monthly infrastructure under ~$50–100 while we find product-market fit.
  Free tiers are fine for early experiments.
- Timeline: working MVP in about 6–8 weeks so we can onboard a small beta group.
- Prefer managed / serverless hosting so we spend time on product, not ops.
- Avoid heavy vendor lock-in if possible, but shipping on time matters more.
- Must support Stripe for payments.

## Out of scope (v1)

- Native iOS/Android apps
- Marketplace discovery (trainers find clients organically for now)
- Multi-location gym / franchise features
- HIPAA or other regulated health data storage
