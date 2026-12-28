import "server-only";

const API_VERSION = "2026-10";

async function adminQuery<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.trim();
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim();
  if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain) || !token) throw new Error("Shopify marketing is not configured.");
  const response = await fetch(`https://${domain}/admin/api/${API_VERSION}/graphql.json`, {
    method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }), cache: "no-store", signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Shopify marketing request failed.");
  const body = await response.json() as { data?: T; errors?: unknown[] };
  if (body.errors?.length || !body.data) throw new Error("Shopify marketing request failed.");
  return body.data;
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const upsert = await adminQuery<{ customerSet?: { customer?: { id?: string }; userErrors?: unknown[] } }>(
    `mutation NewsletterCustomerSet($email: String!) {
      customerSet(identifier: { email: $email }, input: { email: $email }) {
        customer { id }
        userErrors { field message }
      }
    }`, { email },
  );
  const customer = upsert.customerSet;
  if (!customer?.customer?.id || customer.userErrors?.length) throw new Error("Shopify could not save the newsletter customer.");
  const consent = await adminQuery<{ customerEmailMarketingConsentUpdate?: { customer?: { id?: string }; userErrors?: unknown[] } }>(
    `mutation NewsletterConsent($customerId: ID!, $consent: CustomerEmailMarketingConsentInput!) {
      customerEmailMarketingConsentUpdate(customerId: $customerId, emailMarketingConsent: $consent) {
        customer { id }
        userErrors { field message }
      }
    }`, {
      customerId: customer.customer.id,
      consent: { marketingState: "SUBSCRIBED", marketingOptInLevel: "SINGLE_OPT_IN", consentUpdatedAt: new Date().toISOString() },
    },
  );
  if (consent.customerEmailMarketingConsentUpdate?.userErrors?.length || !consent.customerEmailMarketingConsentUpdate?.customer?.id) {
    throw new Error("Shopify could not record marketing consent.");
  }
}
