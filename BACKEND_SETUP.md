# CellzTech website intake

## Production configuration

Use the CellzTech Vercel project and its matching Supabase project. All variables below are server-only except the explicitly public tracker address. Use separate values for testing. Keep credentials out of the repository, browser bundle and shared links.

- For storage, configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The default tables are `website_repair_requests`, `repairdesk_oauth_tokens` and `ultra_sim_requests`.
- For the private dashboard at `/admin`, configure `CELLZTECH_ADMIN_KEY`.
- For RepairDesk, use `REPAIRDESK_CLIENT_ID`, `REPAIRDESK_CLIENT_SECRET` and `REPAIRDESK_REDIRECT_URI`. The registered HTTPS callback must end in `/api/repairdesk/oauth/callback`. The default API base is `https://api.repairdesk.co/api/web/v1`.
- For shop notifications and customer receipts, configure `RESEND_API_KEY`, `CELLZTECH_NOTIFY_EMAIL` and a verified `CELLZTECH_FROM_EMAIL`. A calendar webhook is optional.
- To offer online tracking, set `VITE_REPAIRDESK_TRACKER_URL` to the **public HTTPS URL** from the shop’s Repair Tracker Widget iframe on a RepairDesk subdomain. Review it for privacy before publishing. Leave the value empty to offer phone and text updates only. Rebuild after changing it.

## Storage

For a new database, review and apply the schema in `supabase/website_repair_requests.sql`. For an existing installation check the schema first. The 2027 flow reuses the UUID primary key, lead ID columns, status, integration errors and JSON payload. Verify row level security and service-role access on the three private tables. Deploying the website does not run the SQL file.

## Connect and test

1. Run `npm ci`, `npm test` and `npm run build`. Vercel previews display the post-holiday layout and disable the staff console, analytics and form submissions. Exercise the handlers locally with the fixtures in `tests/repair-intake.test.mjs`.
2. In the production dashboard, sign in and choose **Check RepairDesk**. This reads the service types for the connected account. If authorization has expired, choose **Reconnect RepairDesk**. If directed to the registered dashboard host, sign in there and start again so the callback can verify the same browser session. Approve the correct store and rerun the read check.
3. Verify the account's drop-off service and repair type before using automatic intake. Adjust `REPAIRDESK_DEFAULT_APPOINTMENT_SERVICE_TYPE` and `REPAIRDESK_DEFAULT_APPOINTMENT_REPAIR_TYPE` if needed. Leave optional automatic ticket creation off unless the shop has explicitly configured and tested that workflow. Check the store’s own notification settings for unintended appointment confirmations.
4. With an authorized request, confirm one saved row, one matching RepairDesk lead, the shop message and the customer receipt. Match the CT reference with the notes and check the requested local date and time. The shop still needs to confirm the visit, price and parts.

## Staff follow-up

The website saves the request first, then attempts to create one RepairDesk lead. A retry with the same submission ID and details returns the stored reference. An uncertain database result triggers a staff-only fallback email when configured. Check the reference before following up.

Requests without a lead sort first. After 15 minutes, the dashboard highlights them while it is open. Check the reference and customer in RepairDesk before creating anything manually. If a lead already exists, compare the device, issue and date, then choose **Link an existing RepairDesk lead**. Enter the exact order number. The website checks the contact against RepairDesk before updating the website record. The operation does not create a new lead or send another receipt. Unmatched cases stay open for review.

Ultra SIM requests use the dedicated SIM table, falling back to the existing repair table under `ultra_sim_request_saved` if necessary. These remain separate from repair intake.

## Customer shop pilot at `/shop`

The public site stays accessible. The inventory and pickup API require a private customer session. The staff inbox still requires the admin key. Customers sign in without a password. There is no self-registration or card form. Pickup payment stays in store. Staff can send an external RepairDesk invoice link for an approved shipping request when the separate shipping pilot is enabled.

Start in the Vercel preview or use `npm run dev`. Choose **Try test sign-in** and use the displayed sample code. Both the catalog and checkout are simulated. The preview API refuses all requests, including requests for real verification codes. The production build omits the test code and sample catalog.

### Customer access setup

Use Node 22 or newer. Configure the following in the CellzTech project's server environment. Keep SMS credentials, session secrets, Supabase keys and RepairDesk tokens out of client variables.

1. Apply `supabase/website_shop_access.sql` to the matching database and verify the service role and public grants. It stores temporary hashed tokens, hashed contact markers, customer IDs, verification references and shared rate limits. It never stores the SMS code. Expired records are rejected on read and removed on subsequent login requests.
2. Set `CELLZTECH_SHOP_AUTH_SECRET` to a separately generated, high-entropy secret with at least 32 random bytes. Rotation invalidates all current sessions. Set `CELLZTECH_SHOP_MEMBER_CUTOFF` to a fixed Unix timestamp **in seconds** at the start of the pilot. Future values block access. This freezes eligibility so a new online repair lead cannot grant itself shop privileges. Decide how to admit later in-store customers before expanding the pilot. Advancing the cutoff includes records created via public forms.
3. Confirm RepairDesk OAuth can read customers and inventory for the correct location. Test exact phone lookup with and without a leading 1, including a shared number. A single matching customer ID with an eligible creation timestamp is required. Verify the response fields `cid`, `created_on`, `phone` and `mobile` against an approved test record. No matching number or multiple matches means the customer must call the store. Establish identity independently before staff update a number.
4. For a live pilot, use a dedicated [Twilio Verify](https://www.twilio.com/docs/verify/api/verification) service with six-digit SMS codes and a ten-minute lifetime. Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_SHOP_VERIFY_SID`. Restrict allowed destinations and set provider spending limits before sending real messages. Sending texts may cost money. The Vercel function uses background delivery to avoid disclosing who has an account. Only check provider delivery status privately. Keep phone numbers and codes out of logs.
5. Only the two CellzTech hostnames are accepted by default. For a separate HTTPS test deployment, set `CELLZTECH_SHOP_TEST_HOST` to the exact test hostname in that environment alone. Use separate test credentials. Verify Vercel supplies the trusted client address. An absent address blocks new verifications.
6. Use approved test numbers to verify an eligible login, a shared number, a changed number, an expired code, sign-out and session expiry. Confirm unauthorized inventory reads and pickup submissions never return products. Sign-in and the 20-minute session use secure HTTP-only cookies. Staff callback details come from the verified phone. At pickup, confirm the transaction in person. Phone access does not establish card ownership.

### Enabling real requests

1. In the matching CellzTech database, apply `supabase/website_pickup_requests.sql`. Confirm the service role can read and write the new table and public roles cannot. Retain the existing server-only Supabase and dashboard settings above.
2. Connect the correct store using the existing RepairDesk OAuth flow. Check inventory read access separately from the repair lead check. The shop searches the [inventory endpoint](https://api-docs.repairdesk.co/) for the iPhone 15 and USB-C product families. Verify positive on-hand counts, currency, retail price units and tax treatment against the till. Check condition, storage, battery and carrier details before offering any individual phone.
3. Select only approved items. Set the private server variable `CELLZTECH_SHOP_ITEMS` to a JSON object mapping the keys below to **exact, unique RepairDesk item names**. For example, if you have a matching test product, use `{"case-plus":"iPhone 15 Plus sample case"}`. Omit everything else. Leave this variable unset until ready. Never set a public Vite variable for this mapping or a POS key.
4. In a separate test environment with its own data and credentials, build with `npm run build` and run the site with server functions enabled. Test price changes, sold-out items, line totals and a single test request. Visit `/admin` and check the reference, status and phone number. A Vercel Preview deployment always uses the isolated demo regardless of settings.
5. Once verified and approved, deploy with the selected production mapping. Confirm prices against the store before sharing the link. If inventory reads fail, customers see a phone link. Unset the mapping and redeploy to pause online requests. Resolve pending requests first or review outstanding rows directly in the private database.

| Public keys | Intended listings |
| --- | --- |
| `phone-plus`, `phone-max` | iPhone 15 Plus and iPhone 15 Pro Max |
| `case-plus`, `case-max` | Cases for those two models |
| `clear-plus` | Clear glass for iPhone 15 Plus |
| `privacy-plus`, `privacy-max` | Privacy glass for those two models |
| `usb-3`, `usb-6` | USB-C to USB-C cables, 3 ft and 6 ft |

The authorized response includes matching product descriptions, prices in cents, quantity limits, session expiration and the last four digits of the verified number. The pricing rule currently uses the general item price. Leave serialized phones out of the allowed list until staff reconcile any differences with individual device prices. It skips ambiguous and missing matches. Each function instance caches the filtered catalog for up to 45 seconds. Checkout checks availability and prices again. Simultaneous requests can still target the same last unit. A pickup request is **not a reservation or sale**. Pickup requests do not write to the POS, send order notifications or collect payment details. The only automated shop text is a requested verification code.

Monitor the pickup inbox in `/admin`. Refresh to review open requests, oldest first, up to 100 at a time. Call the customer, confirm the exact unit, final price and pickup time, then mark it confirmed. Ring up the sale and adjust stock in RepairDesk before marking collected. Cancel requests that cannot be fulfilled. Follow the shop's retention and deletion process for contact details.

### Private receipts and US shipping

These are separate server settings. Both are off by default. A preview uses examples with no network calls to the POS or payment services. Use **My receipts** to search and print an example. In **Shop**, add an item, continue and choose **Ship to me**. Follow the simulated steps in **My orders** and check the new example receipt. Reloading clears demo orders.

1. Finish the customer access setup above. Use an isolated test store and a staff-owned test profile before enabling real customers. Verify the specific RepairDesk location, customer lookup, invoice read permissions and fields against the [public API](https://api-docs.repairdesk.co/). The website uses read-only requests to RepairDesk for these features. It never sends card data or records payments.
2. For receipt access set `CELLZTECH_RECEIPTS_ENABLED=true`. The server searches both US phone formats, checks ownership against the session's RepairDesk customer ID and deduplicates invoice numbers. Customers can load older pages and search the loaded results. Test multiple pages, shared numbers, refunds and item names. Verify that item names contain no sensitive information before enabling. These printable summaries use allowed fields only. Walk-in sales, old contact numbers, incomplete or ambiguous records can be missing. Help customers with those in person after confirming identity.
3. For shipping, apply `supabase/website_shipping_orders.sql` to the same private database. Check that anonymous and signed-in browser roles cannot read or write the table. Plan retention of names, verified numbers, addresses and carrier data. Keep staff access restricted. Do not log POST bodies or authorization headers.
4. Have the merchant confirm that their [RepairDesk Payments controls](https://help.repairdesk.co/portal/en/kb/articles/rd-pay-powered-by-tsys-integration-guide) include **Email & SMS Invoice Payment Links** and that the provider permits shipped sales. Confirm the online payment method name, refund flags, invoice number and amounts with a test invoice. Check how to handle refunds and disputes before accepting real orders. The list of payment methods alone cannot confirm online processing. The public API's invoice payment entry is for recording payments. The site never calls it.
5. Set `CELLZTECH_SHIPPING_ENABLED=true` only when the staff and payment process are ready. Test pickup separately. The site checks the verified profile again, recalculates item prices and stock, and saves shipping requests in the private queue. Staff must refresh `/admin` regularly. The customer can refresh **My orders** for the most recent staff update. No automatic reservation, payment email, text, label purchase, tax calculation or carrier synchronization occurs.

### Staff procedure for shipped orders

- **Review** the shipping request in the staff inbox. Confirm the order by calling the number already on file. Check the physical item, exact price and delivery address. For a first pilot, consider accessories only and review any address change independently. Cancel an unfulfillable request before invoicing.
- **Invoice** the matching customer in RepairDesk. Use a new invoice with the exact items and add freight and applicable tax. Send the payment link from RepairDesk to an independently verified contact. Enter the invoice number and shipping charge in the inbox. The server compares the invoice number, customer ID, creation time, shipping, reported tax, total and payment state. Staff confirm items and address manually.
- **Verify payment** in the actual processor account. Confirm funds, the payment method and fraud review before marking paid. A screenshot or SMS sign-in cannot establish card ownership. The website checks the invoice reports full payment via RepairDesk Pay, zero balance and no reported refunds. A recorded payment is only one check.
- **Dispatch** after verifying the items, payment and address again. Enter carrier and tracking at handoff. Wait for a successful final check before releasing the package. If anything differs, hold shipment and reconcile in RepairDesk. For linked invoice cancellations, disputes or refunds, handle payment and stock directly in RepairDesk and have an authorized operator reconcile the website record. Website statuses do not follow refunds automatically.
