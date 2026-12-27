# Instagram Auto-Post Setup Guide (`@examgurushorts`)

> **Important Truth:** Sirf Instagram profile link (`https://www.instagram.com/examgurushorts`) se koi bhi server safely auto-post nahi kar sakta. Password share karna ya unofficial bot chalana Instagram account **ban** kar sakta hai.
> Is repo mein **Official Meta Instagram Graph API v21.0** already build aur ready hai — bas ek baar 2 GitHub Secrets add karte hi roz **11:30 AM IST** par automatic `1080×1080` branded JPEG post + caption `@examgurushorts` par LIVE jayega!

## Already Automated Inside This Repo
1. Daily script [`scripts/make-ig-card.py`](../scripts/make-ig-card.py) roz naye 3D Model ke liye **`public/social/latest-ig-card.jpg`** (`1080×1080` JPEG, price, BOM badge, `@examgurushorts`, website link) banata hai.
2. Daily script [`scripts/post-to-x.mjs`](../scripts/post-to-x.mjs) Hindi + English viral caption **`public/social/latest-reel-caption.txt`** mein save karta hai.
3. GitHub Pages deploy complete hone ke baad [`scripts/post-to-instagram.mjs`](../scripts/post-to-instagram.mjs) official Meta Graph API se us live JPEG ko `@examgurushorts` par auto-publish karta hai aur duplicate rokne ke liye `public/social/ig-history.json` update karta hai.

---

## Option A (Recommended — Free & Direct): Official Meta Graph API

1. **Instagram Account ko Professional banayein (Free):**
   Instagram App → Settings → Account type and tools → **Switch to professional account** (Creator ya Business).
2. **Facebook Page link karein (Free):**
   Ek free Facebook Page banakar `@examgurushorts` ko us Page se link karein.
3. **Meta Developer App banayein (Free):**
   - `https://developers.facebook.com/` par login karein → **Create App** → **Business / Manage everything on your Page** choose karein.
   - **Graph API Explorer** open karein aur permissions enable karein:
     - `instagram_basic`
     - `instagram_content_publish`
     - `pages_show_list`
     - `pages_read_engagement`
   - Generate Access Token → phir Access Token Debugger se **Long-Lived Token** (60-day / System User never-expiring token) lein.
4. **Apna `IG_USER_ID` nikalein:**
   Graph API Explorer mein run karein:
   ```text
   me/accounts?fields=name,instagram_business_account
   ```
   Jo `instagram_business_account.id` number aaye, wahi aapka **`IG_USER_ID`** hai.
5. **GitHub Repo Secrets add karein:**
   GitHub Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   - `IG_USER_ID` = `<aapka_numeric_id>`
   - `IG_ACCESS_TOKEN` = `<aapka_long_lived_token>`
   *(Secrets kabhi chat ya code mein paste mat karein!)*

---

## Option B (No Developer App): Make.com / Zapier Free Webhook
1. `Make.com` (free tier) par ek Scenario banayein: **Custom Webhook** → **Instagram for Business (Create a Photo Post)**.
   - Photo URL field = `{{model.imageUrl}}` ya `https://businesswalaravindraprajapat-del.github.io/theoryverse-3d/social/latest-ig-card.jpg`
   - Caption field = `{{reelCaption}}`
2. Webhook URL ko GitHub Secret **`SOCIAL_WEBHOOK_URL`** mein paste kar dein.
3. Roz subah automatic payload aapke Make scenario ko trigger karega!

---

## Manual 1-Minute Backup (Aaj Se Chalu)
Jab tak aap Secrets add na karein, har roz:
- Branded JPEG Card: `https://businesswalaravindraprajapat-del.github.io/theoryverse-3d/social/latest-ig-card.jpg`
- Ready Caption: [CEO Hub](https://businesswalaravindraprajapat-del.github.io/theoryverse-3d/#/ceo) → **Today's Reel / Shorts Hook Caption → Copy**
