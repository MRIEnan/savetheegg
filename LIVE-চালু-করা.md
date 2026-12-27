# ডিম বাঁচাও: বন্ধুদের সাথে live চালু করা

## ক. নিজের কম্পিউটারে, এখনই

1. এই ফোল্ডারে চালান:

   ```powershell
   npm start
   ```

2. ব্রাউজারে খুলুন: http://localhost:2567
3. "বন্ধুদের সাথে" → "ঘর খুলি" → "লিংক কপি করি"। লিংকটা একই Wi-Fi-র ফোনে খুলুন।
   - Windows প্রথমবার Node.js-কে অনুমতি দেবে কিনা জিজ্ঞেস করতে পারে। "Private networks"-এ অনুমতি না দিলে ফোন ঢুকতে পারবে না।
4. একা বসে দেখতে চাইলে বট বন্ধু ঢোকান (ঘরের কোড আর কয়জন):

   ```powershell
   node tests/friends.js 1234 4
   ```

## খ. ইন্টারনেটে, সবার জন্য

অ্যাকাউন্টগুলো আপনাকে খুলতে হবে: GitHub, Render, Vercel, cron-job.org।

1. **GitHub:** এই ফোল্ডারটা একটা repository-তে তুলুন। `node_modules` নিজে থেকেই বাদ থাকবে।
2. **Render:** New → Blueprint → repository বাছুন। `render.yaml` থেকে সব সেটিং নিজেই নেবে (ফ্রি প্ল্যান, সিঙ্গাপুর)। শেষে একটা ঠিকানা পাবেন, যেমন `https://dim-bachao.onrender.com`। এটা খুললেই পুরো গেম চলবে।
   - Render দুটো গোপন মান চাইবে: `DATABASE_URL` আর `DATABASE_URL_UNPOOLED`। এই ফোল্ডারের `.env.local` ফাইল থেকে কপি করে শুধু Render-এর ঘরে বসান, কোথাও পাঠাবেন না।
3. **Vercel:** যেন পাতা সাথে সাথে খোলে।
   - `game/js/config.js`-এ Render-এর ঠিকানা বসান:

     ```js
     window.LIVE_SERVER = 'https://dim-bachao.onrender.com';
     ```

   - Vercel-এ একই repository যোগ করুন। Root Directory: `game`, Framework: Other, Build Command ফাঁকা।
4. **cron-job.org:** প্রতি ১০ মিনিটে `https://আপনার-ঠিকানা.onrender.com/health` খুলতে বলুন। তাহলে সার্ভার ঘুমাবে না।

## সীমা

- এক ঘরে ২ থেকে ৫ জন, একসাথে সর্বোচ্চ ৪০টা ঘর (`server/yard.js`)। ফ্রি সার্ভারে আসলে কত ঘর আরামে চলে, তা চালু করার পর মেপে দেখতে হবে।
- সার্ভার রিস্টার্ট হলে চলতি ঘরগুলো মুছে যায়।
- Claude Artifact বাইরের সার্ভারে পৌঁছাতে পারে না, তাই সেখানে শুধু একা খেলা যায়।
