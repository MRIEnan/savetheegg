# Save the Egg!: বন্ধুদের সাথে live চালু করা

## ক. নিজের কম্পিউটারে, এখনই

1. এই ফোল্ডারে চালান:

   ```powershell
   npm start
   ```

2. ব্রাউজারে খুলুন: http://localhost:2567
3. "With friends" → "Open a room" → "Copy link"। লিংকটা একই Wi-Fi-র ফোনে খুলুন।
   - Windows প্রথমবার Node.js-কে অনুমতি দেবে কিনা জিজ্ঞেস করতে পারে। "Private networks"-এ অনুমতি না দিলে ফোন ঢুকতে পারবে না।
4. একা বসে দেখতে চাইলে বট বন্ধু ঢোকান (ঘরের কোড আর কয়জন):

   ```powershell
   node tests/friends.js 1234 4
   ```

## খ. ইন্টারনেটে, সবার জন্য

অ্যাকাউন্টগুলো আপনাকে খুলতে হবে: GitHub, Render, Vercel, cron-job.org।

1. **GitHub:** এই ফোল্ডারটা একটা repository-তে তুলুন। `node_modules` নিজে থেকেই বাদ থাকবে।
2. **Render:** New → Blueprint → repository বাছুন। `render.yaml` থেকে সব সেটিং নিজেই নেবে (ফ্রি প্ল্যান, সিঙ্গাপুর)। শেষে একটা ঠিকানা পাবেন, যেমন `https://save-the-egg.onrender.com`। এটা খুললেই পুরো গেম চলবে।
   - Render দুটো গোপন মান চাইবে: `DATABASE_URL` আর `DATABASE_URL_UNPOOLED`। এই ফোল্ডারের `.env.local` ফাইল থেকে কপি করে শুধু Render-এর ঘরে বসান, কোথাও পাঠাবেন না।
3. **Vercel (এখন দরকার নেই):** যেন পাতা সাথে সাথে খোলে। তবে পাতা Vercel-এ দিলে Google লগইন আর সেরা তালিকা বন্ধ থাকবে, কারণ সেগুলো শুধু Render-এর ঠিকানায় চলে।
   - `game/js/config.js`-এ Render-এর ঠিকানা বসান:

     ```js
     window.LIVE_SERVER = 'https://save-the-egg.onrender.com';
     ```

   - Vercel-এ একই repository যোগ করুন। Root Directory: `game`, Framework: Other, Build Command ফাঁকা।
4. **cron-job.org:** প্রতি ১০ মিনিটে `https://আপনার-ঠিকানা.onrender.com/health` খুলতে বলুন। তাহলে সার্ভার ঘুমাবে না।

## গ. Google লগইন আর সেরা তালিকা

`GOOGLE_CLIENT_ID` না বসানো পর্যন্ত লগইন আর সেরা তালিকার বোতাম দেখা যায় না, বাকি গেম আগের মতোই চলে।

1. https://console.cloud.google.com খুলে নতুন project বানান, নাম `Save the Egg`।
2. **Google Auth Platform** → **Get started**: App name `Save the Egg`, support email আপনার, Audience **External**। লোগো দেবেন না, দিলে Google-এর আলাদা যাচাই লাগতে পারে।
3. **Audience** পাতায় **Publish app** চাপুন। না চাপলে শুধু আপনার লিখে দেওয়া test user-রাই ঢুকতে পারবে।
4. **Clients** → **Create client** → **Web application**। **Authorized JavaScript origins**-এ এই তিনটা যোগ করুন, শেষে `/` দেবেন না:
   - `https://save-the-egg.onrender.com`
   - `http://localhost`
   - `http://localhost:2567`
5. **Client ID** কপি করুন (শেষে `.apps.googleusercontent.com`)। এটা গোপন নয়। **Client secret** লাগবে না, সেটা কোথাও দেবেন না।
6. Render → `save-the-egg` → **Environment** → `GOOGLE_CLIENT_ID` নামে ওই মান যোগ করে সেভ করুন।
7. নিজের কম্পিউটারেও চাইলে `.env.local` ফাইলে নতুন লাইনে লিখুন: `GOOGLE_CLIENT_ID=আপনার-মান`

Google-এ সেটিং বদলালে চালু হতে কয়েক মিনিট থেকে কয়েক ঘণ্টা লাগতে পারে।

## ঘ. আপনার admin পাতা

- ঠিকানা: https://save-the-egg.onrender.com/hisab.html , বা ঢোকার পর হোমের নিচে "Game admin" বোতাম।
- কে দেখবে তা `ADMIN_IDS` ঠিক করে: Neon-এর `players` টেবিলের `id`। এখন `1`, মানে প্রথম যে অ্যাকাউন্ট ঢুকেছে। আরও কাউকে দেখাতে চাইলে কমা দিয়ে লিখুন, যেমন `1,7`।
- `render.yaml`-এ মানটা লেখা আছে। কোড তোলার পরও বোতাম না এলে Render → `save-the-egg` → **Environment**-এ `ADMIN_IDS` নামে `1` যোগ করুন।
- অতিথি গোনা হয় ব্রাউজারের একটা এলোমেলো নম্বর দিয়ে, তাই অন্য ফোন বা ব্রাউজারে এলে নতুন মানুষ ধরা হয়। IP বা ইমেইল জমা হয় না।
- অতিথির গেমের নাম, কয়েন, তারা আর লেভেলও এখানে দেখা যায়। এগুলো তার ব্রাউজার থেকে আসে, তাই যাচাই করা নয়।
- **Add player:** নাম, চরিত্র আর কয়েন দিয়ে লিংক বানান। লিংক একবারই দেখায়, একবারই চলে, ৭ দিন পর্যন্ত।
- **Reset:** মোছার আগে কপি রাখে, ৭ দিন পর্যন্ত **Restore** করা যায়। অতিথিদের কয়েন আর তারা শুধু তাদের ব্রাউজারে থাকে, তাই একবার মুছলে ফেরে না।
- একেকটা একা খেলার খুঁটিনাটি ৬০ দিন থাকে। রোজ কতজন এল, সেটা সব সময় থাকে।

## সীমা

- একা খেলা ব্রাউজারে চলে। সার্ভার অসম্ভব ফল আটকায় (এত কম সময়ে এত ডিম), কিন্তু খুব কৌশলী কেউ সম্ভব সীমার ভেতরে নকল ফল পাঠাতে পারে। দলের খেলার হিসাব পুরোটা সার্ভার রাখে, সেখানে ভুয়া সংখ্যা পাঠানো যায় না।

- এক ঘরে ২ থেকে ৫ জন, একসাথে সর্বোচ্চ ৪০টা ঘর (`server/yard.js`)। ফ্রি সার্ভারে আসলে কত ঘর আরামে চলে, তা চালু করার পর মেপে দেখতে হবে।
- সার্ভার রিস্টার্ট হলে চলতি ঘরগুলো মুছে যায়।
- Claude Artifact বাইরের সার্ভারে পৌঁছাতে পারে না, তাই সেখানে শুধু একা খেলা যায়।

## ঙ. পুরোনো ঠিকানা (dim-bachao.onrender.com) থেকে নতুনটায় আসা

ক্রমটা মেনে চলুন, নতুনটা ঠিকমতো চলার আগে পুরোনোটায় হাত দেবেন না।

1. Render-এ `save-the-egg` নামে নতুন service বানান। মান লাগবে: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `GOOGLE_CLIENT_ID`, `ADMIN_IDS`। পুরোনোটার মতোই, একই Neon।
2. Google-এর **Clients** পাতায় **Authorized JavaScript origins**-এ `https://save-the-egg.onrender.com` যোগ করুন।
3. cron-job.org-এর ঠিকানা বদলে `https://save-the-egg.onrender.com/health` করুন। দুটো service একসাথে জাগিয়ে রাখলে ফ্রি ৭৫০ ঘণ্টা মাস শেষের আগেই ফুরাবে।
4. পুরোনো `dim-bachao` service-এর **Environment**-এ `MOVED_TO` = `https://save-the-egg.onrender.com` বসান। এরপর পুরোনো লিংক খুললে নতুন ঠিকানায় যাবে।

অতিথিদের কয়েন আর তারা পুরোনো ঠিকানার ব্রাউজারে জমা, নতুন ঠিকানায় যায় না। Google দিয়ে ঢোকা খেলোয়াড়দের সব থাকে।
