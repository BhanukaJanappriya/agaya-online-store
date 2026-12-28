# Turning on the online database and seller login

Without these steps the shop runs from `js/products.js`. With them, the seller
signs in on `seller.html` and every saved change is live at once.

## 1. Create the project
1. Sign up at <https://supabase.com> and create a new project (the free plan is enough to start).
2. Keep the database password somewhere safe.

## 2. Create the tables
Open **SQL Editor**, paste all of `supabase/schema.sql`, and press **Run**.

## 3. Create the seller account
1. **Authentication > Sign In / Providers**: turn **off** "Allow new users to sign up".
2. **Authentication > Users > Add user**: enter the seller's email and a strong password, and tick "Auto Confirm User".
3. In **SQL Editor**, run this with that email:

```sql
insert into public.sellers (user_id)
select id from auth.users where email = 'seller@example.com';
```

Only accounts in `sellers` can change anything.

## 4. Connect the website
In **Project Settings > API** (or the **Connect** button), copy the project URL and the
**publishable** (or **anon**) key into `js/backend-config.js`.

Never use the **secret** / **service_role** key in the website.

## 5. Check it
1. Upload the website, or open it with a local server.
2. Open `seller.html`, sign in, and change a price.
3. Reload the shop. The new price should show.
4. Under **Shop details**, enter the WhatsApp number, delivery charges and the rest.

## Good to know
- Forgot the password? Reset it under **Authentication > Users**.
- Free projects are paused after a period without use. A paused shop shows the
  last copy each visitor saw, or `js/products.js`, until you resume it.
- The shared preview link on claude.ai cannot connect to the database. Use your own hosting.
