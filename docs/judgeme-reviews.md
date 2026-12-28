# Judge.me reviews

Live Shopify product cards and product pages read published Judge.me reviews through `/api/reviews`. The numeric Shopify product ID is mapped to Judge.me's internal product ID before reviews are shown or submitted. Public responses omit customer email and private credentials. Mock catalog products show no customer reviews.

## Configuration

Set `JUDGEME_SHOP_DOMAIN`, `JUDGEME_PRIVATE_TOKEN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in SOOSHII's `.env.local`. The Cloudinary credentials must belong to SOOSHII. Photo uploads use signed server-to-server Cloudinary requests to `sooshii/reviews`. No product-specific Judge.me review links are needed.

The Cloudinary API key must have permission to create image assets. A key that can read the environment but lacks `create` permission returns HTTP 403 on signed upload; photo submission cannot work until that permission is granted or an upload-capable SOOSHII key is supplied.

The **Write a review** form accepts a rating, name, email, title, body, and up to five JPG or PNG photos of at most 5 MB each. Photos receive local previews. The server verifies their file signatures, signs and uploads them to Cloudinary, then issues short-lived product-bound attachment proofs. On submission, the server checks all fields and proofs, verifies the Judge.me product mapping, and sends `picture_urls` to `POST https://judge.me/api/v1/reviews`. The form uses a honeypot, same-origin checks, and per-IP upload and submission limits. The in-memory rate limits are per server instance; a shared rate limiter is recommended if the site is deployed across multiple instances.

Judge.me states that reviews created through its API cannot be marked verified. The existing verified buyer badge is shown only when Judge.me returns a buyer verification status; this form never claims verification. Reviews may not appear immediately if moderation is enabled.

## Verification limits

Live submission and upload should be tested only with a genuine customer review and SOOSHII Cloudinary credentials. Do not create a fake review just to test the endpoint.
