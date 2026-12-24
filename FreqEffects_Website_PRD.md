# FreqEffects Website PRD & Technical Specification

## Vision

Build a **premium, mobile-first e-commerce website** for
**FreqEffects**, a handcrafted professional audio cable brand. The site
should communicate craftsmanship, allow customers to customize cables
before purchase, and support direct online sales.

## Tech Stack

-   Framework: Next.js (App Router)
-   Language: TypeScript
-   Styling: Tailwind CSS
-   UI: shadcn/ui
-   Icons: Lucide
-   ORM: Prisma
-   Database: PostgreSQL
-   Auth: NextAuth/Auth.js
-   Payments: Razorpay (India) + Stripe (future)
-   Storage: S3 compatible (Cloudflare R2 or AWS S3)
-   Email: Resend
-   Analytics: Google Analytics + PostHog
-   SEO: Metadata API, OpenGraph, JSON-LD
-   Deployment: Vercel

------------------------------------------------------------------------

# Design

## Mobile First

Design every page for 390px width first, then scale upward.

## Themes

Support:

-   Light
-   Dark
-   System

Use `next-themes`.

### Brand Colors

Primary: Copper (#B87333) Secondary: Matte Black (#111111) Accent: White

------------------------------------------------------------------------

# Navigation

-   Home
-   Shop
-   Custom Cable Builder
-   Studio Solutions
-   About
-   Support
-   Contact
-   Cart
-   Account

------------------------------------------------------------------------

# Homepage

Hero: - Premium product photography - FQFX waveform logo - CTA: Shop
Now - CTA: Build Custom Cable

Sections: - Essential Series - Studio Series - Signature Series - Why
FreqEffects - Featured Products - Customer Reviews - Instagram Feed -
FAQ

------------------------------------------------------------------------

# Shop

Categories

-   Instrument
-   Microphone
-   TRS Balanced
-   Patch
-   Pedalboard
-   Speaker
-   Accessories

Filters

-   Series
-   Length
-   Connector
-   Brand
-   Price
-   Availability

Sort

-   Popular
-   Newest
-   Price
-   Rating

------------------------------------------------------------------------

# Product Page

Images Specifications Cable construction Connector information Warranty
Reviews Related products

Buttons

-   Add to Cart
-   Buy Now

------------------------------------------------------------------------

# Custom Cable Builder

## Step 1

Cable Type

-   Instrument
-   XLR
-   TRS
-   Patch
-   Speaker

## Step 2

Cable Series

-   Essential
-   Studio
-   Signature

## Step 3

Cable Brand

-   Spectra
-   Mogami
-   Canare
-   Sommer

## Step 4

Length

Preset

-   1m
-   3m
-   5m
-   10m

Custom

Numeric entry

## Step 5

Connector

Side A

-   Straight
-   Right Angle

Side B

-   Straight
-   Right Angle

Connector Finish

-   Nickel
-   Black

## Step 6

Extras

-   Logo Cable Tie
-   Number Labels
-   Heat Shrink Colors
-   Gift Packaging

## Step 7

Live Price

Display:

-   Material Cost
-   Customization
-   Tax
-   Shipping
-   Final Price

Customer adds configuration to cart.

------------------------------------------------------------------------

# Cart

-   Coupon
-   Shipping
-   GST
-   Razorpay
-   Guest checkout
-   Login checkout

------------------------------------------------------------------------

# User Dashboard

Orders Invoices Wishlist Saved Cable Builds Addresses Warranty
Registration

------------------------------------------------------------------------

# Admin

Dashboard Orders Products Inventory Customers Coupons Reviews Content
Blog Analytics

------------------------------------------------------------------------

# Database (PostgreSQL)

## Users

-   id
-   name
-   email
-   password
-   role

## Products

-   id
-   slug
-   title
-   description
-   category
-   series
-   basePrice
-   stock
-   images

## CableOptions

-   id
-   productId
-   cableBrand
-   connectorFinish
-   connectorType
-   minLength
-   maxLength
-   pricePerMeter

## CustomOrders

-   id
-   userId
-   configuration(JSON)
-   total
-   status

## Orders

-   id
-   userId
-   paymentStatus
-   shippingStatus
-   trackingNumber

## Reviews

-   id
-   productId
-   rating
-   review

## Blog

-   id
-   slug
-   title
-   content

------------------------------------------------------------------------

# SEO

Create landing pages for:

-   Guitar Cables India
-   XLR Cables India
-   Mogami Instrument Cable
-   Neutrik Guitar Cable
-   Custom Audio Cables
-   Handcrafted Audio Cables
-   Studio Interconnects
-   Pedalboard Patch Cables

Every product page should include: - Product schema - Breadcrumb
schema - FAQ schema - Review schema

------------------------------------------------------------------------

# Performance

-   Lighthouse \>95
-   Lazy loading
-   Image optimization
-   ISR for catalog
-   Edge caching
-   Responsive images

------------------------------------------------------------------------

# Nice-to-have

-   Cable comparison tool
-   Dealer portal
-   Bulk quotation request
-   QR warranty verification
-   Repair request workflow
-   Product registration
-   Studio project enquiry
-   Dealer locator
-   Blog and learning center
-   AI cable recommendation assistant

------------------------------------------------------------------------

# Future Roadmap

Phase 1: - Brand website - Ecommerce - Custom builder

Phase 2: - Dealer portal - B2B pricing - Bulk ordering

Phase 3: - International shipping - Cable configurator 3D preview -
Subscription for studios - Inventory forecasting
