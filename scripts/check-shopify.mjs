import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain) || !token) {
  console.error("Shopify check unavailable: set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_PRIVATE_TOKEN in .env.local.");
  process.exitCode = 1;
} else {
  try {
    const query = `query ShopifyConnectionCheck($productCursor: String, $collectionCursor: String) {
      shop { name }
      products(first: 100, after: $productCursor) { nodes { handle title } pageInfo { hasNextPage endCursor } }
      collections(first: 100, after: $collectionCursor) { nodes { handle title } pageInfo { hasNextPage endCursor } }
    }`;
    const products = [];
    const collections = [];
    let productCursor = null;
    let collectionCursor = null;
    let storeName = "";
    do {
      const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Shopify-Storefront-Private-Token": token,
        },
        body: JSON.stringify({ query, variables: {
          productCursor: productCursor === "done" ? null : productCursor,
          collectionCursor: collectionCursor === "done" ? null : collectionCursor,
        } }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (result.errors?.length) throw new Error(`GraphQL: ${result.errors.map((error) => error.message).join("; ")}`);
      if (!result.data) throw new Error("No data returned");
      storeName = result.data.shop.name;
      if (productCursor !== "done") products.push(...result.data.products.nodes);
      if (collectionCursor !== "done") collections.push(...result.data.collections.nodes);
      productCursor = productCursor === "done" || !result.data.products.pageInfo.hasNextPage ? "done" : result.data.products.pageInfo.endCursor;
      collectionCursor = collectionCursor === "done" || !result.data.collections.pageInfo.hasNextPage ? "done" : result.data.collections.pageInfo.endCursor;
      if (!productCursor || !collectionCursor) throw new Error("Incomplete pagination cursor");
    } while (productCursor !== "done" || collectionCursor !== "done");
    console.log(`Store: ${storeName}`);
    console.log(`Products (${products.length}):`);
    for (const item of products) console.log(`  ${item.title} (${item.handle})`);
    console.log(`Collections (${collections.length}):`);
    for (const item of collections) console.log(`  ${item.title} (${item.handle})`);
  } catch (error) {
    console.error(`Shopify connection check failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    process.exitCode = 1;
  }
}
