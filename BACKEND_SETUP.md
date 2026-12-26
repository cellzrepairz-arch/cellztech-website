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
