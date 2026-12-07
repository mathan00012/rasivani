# Monthly emails and customer list: setup (about 15 minutes)

The code is already on the site. Until you do these steps, everything else keeps working. Payments, reports and PDFs are not affected. The site just does not save customers or send the monthly emails yet.

What you get after setup:

- **Customer list.** After every successful payment the site saves the buyer's name, email, mobile, product, amount, language and country in your own Cloudflare database. You can download it any time as a spreadsheet (CSV).
- **Monthly emails.** Every Full Life Pack (₹99) buyer gets a "month ahead" email once a month for 12 months, on the day of the month they bought it. Each email has a link to stop the emails.
- **Consent.** Checkout has an optional tick box for "news and offers". It is not ticked by default, so only people who tick it get marketing.

---

## Step 1. Resend: send email from rasivani.com (skip if already done)

Check https://rasivani.com/api/pay-status first. If it shows `"email": "set"`, skip this step.

1. Sign up at **resend.com**. The free plan allows 3,000 emails a month and 100 a day.
2. **Domains → Add domain → `rasivani.com`.** Resend shows 3 DNS records. Add them in Cloudflare → rasivani.com → DNS, or use Resend's "Sign in to Cloudflare" button. Wait until Resend says *Verified*.
3. **API Keys → Create API key** (Sending access). Copy the `re_…` key.

## Step 2. Create the customer database (Cloudflare D1)

1. Go to Cloudflare dashboard → **Storage & Databases → D1 SQL Database → Create**.
2. Name it `rasivani-customers`, then click **Create**. You don't need to create any table. The site creates it the first time it is used.

## Step 3. Connect the database and add the secrets to the Pages project

Cloudflare → **Workers & Pages → rasivani → Settings**:

1. **Bindings → Add → D1 database.** Set the variable name to `DB` (capital letters, exactly this), choose `rasivani-customers`, and save.
2. **Variables and secrets → Add.** Add each of these as type **Secret**:

| Name | Value |
|---|---|
| `ADMIN_TOKEN` | A long password you make up, 20 or more letters and numbers, for example from a password generator. This one password opens your customer list and lets GitHub start the daily email run. Keep it private. |
| `RESEND_API_KEY` | The `re_…` key from Step 1 (if not already there) |
| `MAIL_FROM` | `RasiVani <reports@rasivani.com>` (if not already there) |
| `SUPPORT_EMAIL` | Your support address, for example `hello@rasivani.com` (optional) |

3. **Deployments → latest → Retry deployment.** Bindings and secrets only take effect after a new deployment.

## Step 4. Let GitHub start the email run every morning

GitHub → repository **mathan00012/rasivani → Settings → Secrets and variables → Actions → New repository secret**:

- Name: `ADMIN_TOKEN`
- Value: the **same** password as in Step 3.

The workflow "Monthly report emails" then runs every day at 7:00 AM India time and sends the emails due that day. You can also run it by hand from **Actions → Monthly report emails → Run workflow**.

## Step 5. Check it works

Replace `YOUR_TOKEN` with your ADMIN_TOKEN:

- https://rasivani.com/api/pay-status should show `"customer_database": "connected"` and `"admin_token": "set"`.
- https://rasivani.com/api/admin/customers?token=YOUR_TOKEN downloads the customer list, which opens in Excel or Google Sheets.
- https://rasivani.com/api/admin/customers?token=YOUR_TOKEN&sync=1 copies payments made **before** this setup from Razorpay into the list, 20 at a time. Add `&skip=20`, then `&skip=40`, and so on for older payments.
- https://rasivani.com/api/monthly-run?token=YOUR_TOKEN&dry=1 lists who gets an email today. It sends nothing.
- https://rasivani.com/api/monthly-run?token=YOUR_TOKEN&preview=pay_XXXX shows the next monthly email for one customer in your browser. It sends nothing.

Never share links that contain your token.

---

## How the monthly email works

- **Who gets it:** Full Life Pack (₹99) buyers only. The first email goes one month after purchase, then one each month, 12 in total.
- **When:** on the same day of the month as the purchase, India time. Purchases made on the 29th–31st get theirs on the last day of shorter months. If a day is missed, the email goes out on the next run in the same month.
- **What's in it**, worked out from the buyer's own chart in their language:
  - their current dasha and bhukti, and its themes
  - Jupiter and Saturn this month from their Moon sign, including Sade Sati
  - their good days for the next 30 days (tara bala, with ★ for Sadhana tara) and their Chandrashtama days
  - their star birthday, if it falls in these 30 days
  - one simple practice for the running planet, with its classical source
  - a link back to their report and a link to stop the emails
- **Limit:** at most 90 emails a day, to stay inside Resend's free plan. Any extra go out the next day.
- **Customers who bought before setup:** add them with the `&sync=1` link in Step 5. Their monthly emails start from the next purchase-day date.

## Privacy (India DPDP Act 2023)

The privacy page (rasivani.com/privacy) now explains:

- what is kept and why
- who it is shared with: only Razorpay and Resend
- how long it is kept
- how a customer can ask to see, correct or delete their data

If someone asks to be deleted, tell Claude their payment ID, or remove their row in Cloudflare → D1 → rasivani-customers → Console:

```sql
DELETE FROM customers WHERE payment_id = 'pay_XXXX';
```
