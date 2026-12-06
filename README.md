# দালালের নম্বর — Vercel + Firebase (Firestore)

## ১. Firebase (ডাটাবেস, ফ্রি Spark প্ল্যানে কার্ড লাগে না)
1. console.firebase.google.com → Add project (Google Analytics বন্ধ রাখুন)।
2. বাঁ মেনু Build → **Firestore Database** → Create database। Mode: **Production mode** (লকড) নিন। Location: `asia-south1` (মুম্বাই) বা `asia-southeast1` (সিঙ্গাপুর)।
3. ⚙ Project settings → **Service accounts** → *Generate new private key* → একটা `.json` ফাইল নামবে। ফাইলটা গোপন রাখুন, কাউকে দেবেন না, GitHub-এ তুলবেন না।

## ২. Vercel
1. এই ফোল্ডারটা GitHub-এ আপলোড করে vercel.com → Add New Project → Import। Framework: **Other**।
2. Settings → Environment Variables এ দিন:
   - `FIREBASE_SERVICE_ACCOUNT` = ডাউনলোড করা `.json` ফাইলের **পুরো লেখা** (খুলে সব কপি-পেস্ট)
   - `ADMIN_PASSWORD` = লম্বা পাসওয়ার্ড (১৫+ অক্ষর)
   - `HASH_SALT` = যেকোনো লম্বা এলোমেলো লেখা (পরে বদলাবেন না)
   - `MIN_PUBLIC` = `1` (কতজন রিপোর্ট করলে তালিকায় আসবে; `2` দিলে আরও নিরাপদ)
3. Deploy করুন। Env Variable দেওয়ার পর Redeploy লাগতে পারে।

## ৩. ব্যবহার
- সাইট: `https://আপনার-সাইট.vercel.app`
- অ্যাডমিন: `https://আপনার-সাইট.vercel.app/admin.html`

## ফ্রি সীমা (Firestore Spark)
দিনে ৫০,০০০ রিড, ২০,০০০ রাইট। প্রতি রিপোর্টে ৪টা রাইট, তালিকা দেখতে ১টা রিড, তাই ছোট-মাঝারি ট্রাফিকে ফ্রি-তেই চলবে। নম্বরের সংখ্যা ১৫,০০০-এর বেশি হলে (একটা ডকুমেন্টের ১ MB সীমা) আমাকে জানাবেন।
