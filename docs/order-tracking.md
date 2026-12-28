# SOOSHII order tracking

The Track Order page uses 17TRACK's tracking-number widget, following the existing ASHPIA integration. A visitor enters the tracking number from a shipping confirmation email and selects Track. The page then loads `https://www.17track.net/externalcall.js` and calls `YQV5.trackSingle` with the number and the `YQContainer` result element. The widget displays available carrier updates within SOOSHII's existing page layout.

No Shopify Admin API, Resend, or one-time-code credentials are needed for this page. It does not look up SOOSHII orders or expose order details. The tracking number is sent to 17TRACK after submission. Results depend on the carrier and 17TRACK; a shipment may not appear until the carrier scans it.

The custom order-tracking API routes, Shopify Admin lookup module, and OTP tests were removed. The Contact Form and Newsletter remain hidden, and Custom Rugs integration is unchanged.
