# SOP: Product Refund Rate Alert System

 Last updated: 8 July 2026

 

 Flows to be imported :

 

 

## Overview

 This system automatically monitors product refund rates in real time and sends Slack alerts when a product shows signs of a refund problem. It uses two Shopify Flow workflows that work together to track orders and refunds per product.

## How It Works

### Two workflows run in tandem:

 1. "Track product order counts" _(triggers on every new order)_ Every time an order is placed, this workflow reads each product in the order and increments its order counter by the quantity sold. This keeps a running total of units sold per product.

 2. "Monitor product refund rate and alert Slack" _(triggers on every refund)_ Every time a refund is created, this workflow reads the refund and order counters for each refunded product, calculates the refund rate, and sends a Slack alert if thresholds are breached.

## Alert Logic

### Products with fewer than 15 orders (early warning scale):

|  **Units sold** |  **Refunds needed to trigger alert** |
| --- | --- |
|  1–2 |  1 refund |
|  3–5 |  2 refunds |
|  6–10 |  3 refunds |
|  11–14 |  4 refunds |

 → Alert sent: "[Store Name] - [Product Name] - To Investigate"

### Products with 15+ orders (rate-based):

|  **Refund rate based on lifetime sales / lifetime refunds** |  **Alert** |
| --- | --- |
|  1% – 3% |  "[Store Name] - [Product Name] - To Investigate"
-  Google Store / SP store: no quote? OOS? quality issue? no fulfilment ? 
-  others : if branded stores : check with suppliers about issues recently / quality / delayed fulfillment 
if single product store : do not kill the product / investigate with suppliers / look for alternative |
|  Above 3% |  "Kill product - [Store Name] - [Product Name]"

Before to kill : 
-  Google / SP : kill the product
-  others : if branded stores : check with suppliers about issues recently / quality / delayed fulfillment 
-  if single product store : do not kill the product / investigate with suppliers / look for alternative |
|  Below 1% |  No alert |

 All alerts are sent to the #refund-alerts Slack channel and include the refund rate, refund count, and order count for context.

## One-Time Setup (Required Before Activation)

### Step 1 — Create product metafields

 Go to Shopify Admin → Settings → Custom data → Products and create these two metafields:

|  **Label** |  **Namespace & key** |  **Type** |
| --- | --- | --- |
|  Orders Count |  `custom.orders_count` |  Number (integer) |
|  Refunds Count |  `custom.refunds_count` |  Number (integer) |

 These metafields are the counters the workflows read and write. Without them, the workflows will fail.

### Step 2 — Connect Slack to Shopify Flow

 Go to Shopify Admin → Apps → Flow. In the workflow editor, ensure the Slack connector is authorized and connected to your workspace. The alerts are sent to #refund-alerts — make sure this channel exists in your Slack workspace.

### Step 3 — Seed historical data (recommended)

 The metafield counters start at 0 from activation. For existing products, the refund rate will be inaccurate until enough new orders/refunds accumulate. To fix this, import historical order and refund counts per product via a bulk metafield CSV upload.

-  Export your historical per-product order and refund counts from Shopify Analytics or a custom report

-  Import them as metafield values using a bulk import tool or the Shopify Admin API

 This step is optional but strongly recommended for accurate early alerts.

### Step 4 — Activate both workflows

 Go to Shopify Admin → Apps → Flow and activate in this order:

1.  "Track product order counts" — activate first

2.  "Monitor product refund rate and alert Slack" — activate second

> ⚠️ Both workflows must be active at the same time. If "Track product order counts" is off, order counts won't update and refund rates will be wrong.

## Ongoing Operations

### What the team should do when an alert fires:

 "To Investigate" alert:

-  Check the product page for recent reviews or customer complaints

-  Review the refund reasons in Shopify Admin → Orders → Refunds

-  Check if the issue is isolated (e.g., one bad batch, sizing issue, shipping damage) or systemic

-  Flag to the relevant buyer/supplier if a product quality issue is suspected

-  Monitor over the next 7–14 days for further alerts

 "Kill product" alert:

-  Escalate immediately to the store owner

-  Pause Google Shopping ads for the product if running

-  Consider hiding the product from the storefront pending investigation

-  Review supplier/manufacturer if applicable

-  Decision to delist should be made by the store owner

## Important Limitations to Be Aware Of

-  Counts units, not orders — a customer buying 3 units counts as 3, and refunding 3 units counts as 3. This keeps the math consistent.

-  Historical data is not backfilled automatically — counters start from 0 at activation unless seeded manually.

-  No "Kill product" alert under 15 orders — below that threshold, the worst alert is "To Investigate" since there isn't enough data to make a kill decision.

-  Accuracy depends on both workflows running — if either workflow is paused or disabled, the counters will drift and alerts will be unreliable.