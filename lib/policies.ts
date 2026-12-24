import { rupees, site } from './site';

/** Starting drafts. Read each one and change what you cannot promise before launch. */
export const policies: Record<string, { title: string; intro: string; sections: [string, string][] }> = {
  shipping: { title: 'Shipping', intro: `We ship across India. Cables are made to order and sent in ${site.dispatchDays}.`, sections: [
    ['Cost', `Shipping is ${rupees(site.shippingFee)} per order, and free for orders of ${rupees(site.freeShippingFrom)} or more.`],
    ['Delivery time', 'After dispatch, delivery depends on the courier and your PIN code. We send you the tracking number when your parcel leaves. You can also follow your order on our Track your order page.'],
    ['Damaged parcels', 'If your parcel arrives open or damaged, take photos before unpacking and contact us within 48 hours.'],
  ] },
  returns: { title: 'Returns and refunds', intro: `You can return standard cables within ${site.returnDays} days of delivery if they are unused.`, sections: [
    ['Standard cables', 'Contact us with your order details. The cable must be unused and in its packaging. You pay the return courier, unless we made a mistake.'],
    ['Custom lengths', 'Cables made to a length you typed in cannot be returned unless they are faulty or not what you ordered.'],
    ['Refunds', 'We check the returned cable, then refund your original payment method. Banks usually take 5 to 7 working days to show it.'],
    ['Cancelling', 'You can cancel for a full refund until we start building your cable.'],
  ] },
  warranty: { title: 'Lifetime workmanship warranty', intro: 'If a solder joint or our assembly fails in normal use, we repair or replace the cable for as long as you own it.', sections: [
    ['What is covered', 'Solder joints, connector fitting and assembly done by us.'],
    ['What is not covered', 'Cuts, crushed or bent plugs, water damage, normal wear of the jacket, and cables opened or repaired by someone else.'],
    ['How to claim', 'Contact us with your order details and a short video of the fault. If we need the cable back, we tell you where to send it.'],
  ] },
  privacy: { title: 'Privacy', intro: 'We collect only what we need to make and deliver your order.', sections: [
    ['What we collect', 'Your name, phone number, email, delivery address and what you ordered.'],
    ['Who sees it', 'Razorpay processes payments and stores your order details for us. We also keep them in our own order book, which only we can open. It is stored by Neon, the site runs on Vercel, and Resend delivers our order emails. Our courier receives your name, phone number and address. We do not sell your details to anyone.'],
    ['Tracking and sign-in checks', 'To stop people guessing order numbers, we keep a scrambled form of the internet address used on the tracking page. It is used for 15 minutes and cleared out regularly.'],
    ['Your device', 'Your cart is stored in your own browser. So are your delivery details, if you leave “Remember my details” ticked at checkout. Untick it to delete them. This site does not use advertising cookies.'],
    ...(site.gaId ? [['Visitor statistics', 'If you allow it, Google Analytics sets cookies and tells us which pages are visited, which cables are added to a cart or bought, and which site or assistant sent you here. We do not send it your name, phone number, email or address. If you say no, it is not loaded.'] as [string, string]] : []),
    ['Reviews', 'We show a customer’s words, name, city or photo only after they agree. Ask us and we take a review or photo down.'],
    ['Your choices', 'Contact us to see, correct or delete your details. We keep records of sales for as long as tax law requires.'],
  ] },
  terms: { title: 'Terms of sale', intro: 'These terms apply to every order placed on this site.', sections: [
    ['Orders', 'Your order is confirmed when payment succeeds. If we cannot make something you ordered, we tell you and refund it in full.'],
    ['Prices', 'Prices are in Indian rupees. The total shown at checkout is what you pay.'],
    ['Products', 'Cables are handmade. Jacket shade and small details can differ from the pictures. Part names describe the components we use.'],
    ['Safe use', 'Do not use instrument or microphone cables to connect amplifiers to speakers.'],
    ['Law', 'Indian law applies to these terms.'],
  ] },
};
