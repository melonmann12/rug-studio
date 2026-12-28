const CART_FIELDS = `
  id totalQuantity checkoutUrl buyerIdentity { countryCode }
  cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } totalTaxAmount { amount currencyCode } }
  discountCodes { code applicable }
  lines(first: 250) {
    nodes {
      id quantity
      cost { totalAmount { amount currencyCode } amountPerQuantity { amount currencyCode } compareAtAmountPerQuantity { amount currencyCode } }
      discountAllocations { discountedAmount { amount currencyCode } }
      merchandise {
        ... on ProductVariant {
          id title availableForSale selectedOptions { name value }
          image { url altText }
          product { handle title }
        }
      }
    }
    pageInfo { hasNextPage }
  }
`;
const ERRORS = `userErrors { field message code } warnings { code message }`;
export const CART_QUERY = `query StorefrontCart($id: ID!) { cart(id: $id) { ${CART_FIELDS} } }`;
export const CART_CREATE = `mutation StorefrontCartCreate($lines: [CartLineInput!], $buyerIdentity: CartBuyerIdentityInput!) { cartCreate(input: { lines: $lines, buyerIdentity: $buyerIdentity }) { cart { ${CART_FIELDS} } ${ERRORS} } }`;
export const CART_BUYER_IDENTITY_UPDATE = `mutation StorefrontCartBuyerIdentityUpdate($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) { cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) { cart { ${CART_FIELDS} } ${ERRORS} } }`;
export const CART_LINES_ADD = `mutation StorefrontCartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } ${ERRORS} } }`;
export const CART_LINES_UPDATE = `mutation StorefrontCartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } ${ERRORS} } }`;
export const CART_LINES_REMOVE = `mutation StorefrontCartLinesRemove($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART_FIELDS} } ${ERRORS} } }`;
