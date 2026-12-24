# Selling FreqEffects on Amazon.in

You have to create the seller account yourself, because it needs your identity, tax and bank details. Everything you can paste in is below and in `listings.csv`.

## Before you register

- [ ] GSTIN. Amazon needs it for taxable goods, and cables are taxable. A PAN alone is only accepted for exempt goods such as books.
- [ ] PAN
- [ ] Active bank account in the same name
- [ ] Mobile number and email that are not already used on another seller account
- [ ] Pickup address
- [ ] The HSN code for your cables. Ask your accountant. Finished cables with connectors usually fall under 8544.

Register at https://sell.amazon.in

## Store profile, ready to paste

**Display name:** FreqEffects

**About the seller:**

> FreqEffects makes audio cables by hand in India. We fit Neutrik connectors to Mogami, Klotz, Belden and Spectra cable, solder every joint ourselves, and test each cable before it leaves. We make guitar, pedal patch, microphone and studio cables, and every one carries a lifetime warranty on our workmanship.

**Logo:** export `brand/logo/fqfx-primary-red-on-light.svg` on white.

## Listings

`listings.csv` has six products with title, item highlights, five bullets, search terms and price. Start with these six and add more once they sell.

- Titles are 75 characters or less, the limit Amazon brought in during July 2026. Item highlights are 125 or less.
- To change the text, edit `build_listings.py` and run `python amazon/build_listings.py`. It stops if anything is too long.
- Limits can vary by category, so check them in Seller Central when you upload.

## Three things that can get a listing removed

1. **Brand field.** Always enter FreqEffects as the brand, never Mogami, Klotz or Neutrik. You make the cable. They make the parts. If Amazon objects to a parts brand in a title, move it to the bullets.
2. **Photos.** The pictures on the website are AI-generated. Do not use them on Amazon. The main image must be a photo of the real product on a pure white background. A phone, daylight and white chart paper are enough.
3. **Barcodes.** Handmade products usually have no EAN. Apply for a GTIN exemption for the FreqEffects brand in Seller Central before you list.

## Pricing

The CSV uses the website prices from before the Razorpay fee was added, because Amazon takes its own fees instead. Amazon deducts a referral fee, a closing fee, shipping and GST on its fees. Put each product through the fee calculator in Seller Central first. If the margin is thin, price higher on Amazon than on your own site.

## Shipping

Start with Easy Ship or self-ship, since you make to order. Set the handling time to at least 5 days. Late dispatch hurts a new account quickly. Move the two best sellers to FBA once you can keep stock.
