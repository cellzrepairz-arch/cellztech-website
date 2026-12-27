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

## Chicago pickup pilot at `/shop`

Start in the Vercel preview or run `npm run dev`. Pricing is fictional there and checkout stays in the browser. Select a phone, open its matching case, add both, then submit the example pickup form. The receipt illustrates what the team would see. The preview API cannot access the store. The stand-alone owner walkthrough can show a dated snapshot of retail prices, separate from the deployable site.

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

The API returns a public product key, price in cents and a per-request limit. It skips ambiguous and missing matches. Each function instance caches the filtered catalog for up to 45 seconds. Checkout checks availability and prices again. Simultaneous requests can still target the same last unit. A pickup request is **not a reservation or sale**. The site makes no POS writes, sends no automatic messages and collects no payment details.

Monitor the pickup inbox in `/admin`. Refresh to review open requests, oldest first, up to 100 at a time. Call the customer, confirm the exact unit, final price and pickup time, then mark it confirmed. Ring up the sale and adjust stock in RepairDesk before marking collected. Cancel requests that cannot be fulfilled. Follow the shop's retention and deletion process for contact details.
