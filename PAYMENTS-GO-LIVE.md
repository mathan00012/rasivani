# Switch on payments: Razorpay keys (10 minutes)

The website code for payments is already done. All 4 paid reports are wired:
Birth Report ₹49, Career & Money ₹49, Marriage & Mangal Dosha ₹49, Full Life Pack ₹99.
Nothing needs to be created as a "product" inside Razorpay: the site makes each order itself, with the price fixed on the server.
The only missing piece is the two keys. They go into Cloudflare (where the site runs), never into GitHub and never into chat.

## Part A. Get the keys from Razorpay

1. Open https://dashboard.razorpay.com and log in.
2. At the top of the dashboard, switch the mode toggle from **Test Mode** to **Live Mode**.
3. Left menu: **Account & Settings**.
4. Under **Website and app settings**, click **API Keys**.
5. Click **Generate Key**. (If the button is grey, Razorpay has not verified rasivani.com yet. Check **Account & Settings → Website and app settings**, then raise a support ticket.)
6. A box shows **Key Id** (starts `rzp_live_`) and **Key Secret**. Click **Download Key Details**.
   The secret is shown only once. Move the downloaded file into `D:\MADDY\rasivani\KEYS\` and rename it `razorpay-live.csv`.
7. While still in **Account & Settings**: open **Payment capture** (or **Capture settings**) and set it to **Automatic**. The site also captures payments itself, this is only a safety net.

## Part B. Paste the keys into Cloudflare

1. Open https://dash.cloudflare.com → left menu **Compute → Workers & Pages** → click the project **rasivani**.
2. Click the **Settings** tab. Make sure **Production** is selected at the top.
3. Find **Variables and secrets** → click **Add**.
4. Add these two, one at a time. For each, set **Type = Secret**:

   | Variable name (type exactly) | Value |
   |---|---|
   | `RAZORPAY_KEY_ID` | the Key Id, `rzp_live_...` |
   | `RAZORPAY_KEY_SECRET` | the Key Secret |

5. Click **Save**.
6. Keys only apply to a new deployment: click the **Deployments** tab → on the top (latest) row click the **⋯** menu → **Retry deployment**. Wait about 2 minutes until it says Success.

Optional, for the PDF email (you can do it later; without it the PDF still downloads on screen):

| Variable name | Value |
|---|---|
| `RESEND_API_KEY` | from resend.com → API Keys (`re_...`), after verifying rasivani.com under Domains |
| `MAIL_FROM` | `RasiVani <reports@rasivani.com>` (type Text) |
| `SUPPORT_EMAIL` | `hello@rasivani.com` (type Text) |

## Part C. Check it works

1. Open **https://rasivani.com/api/pay-status** in your browser. You should see:
   `"payments":"keys set"`, `"mode":"LIVE (real money)"`, `"razorpay_accepts_keys":true`.
   This page never shows the keys themselves.
   - `keys missing` → the names are misspelt, or the deployment was not retried.
   - `razorpay_accepts_keys:false` → the Id and Secret don't match; regenerate in Razorpay and paste both again.
2. Open https://rasivani.com/reports.html on your phone, enter your own birth details, pick **Birth Report ₹49**, press the preview button, type your email, press **Unlock**, pay ₹49 with UPI.
3. The full report should open and a PDF downloads. Note the `pay_...` id from the Razorpay receipt.
4. Refund yourself: Razorpay dashboard → **Transactions → Payments** → that payment → **Issue Refund**.

## Want to test without real money first?

Do Part A in **Test Mode** instead (keys start `rzp_test_`), paste them the same way, and pay with the test UPI id `success@razorpay`. Then repeat Part A in Live Mode and replace both values in Cloudflare (Variables and secrets → the ⋯ next to each → Edit), and retry the deployment again.
Never leave test keys on the live site: customers would see "success" but no money would arrive.

## Safety rules

- Never paste the Key Secret in chat, WhatsApp, GitHub or any file inside the website folder.
- If the secret ever leaks: Razorpay → Account & Settings → API Keys → **Regenerate**, then update Cloudflare.
- Prices live in `lib/rv-pay.js` (server, in paise) and `js/report-text.js` (display). Change both together.
