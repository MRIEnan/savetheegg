// নিজের কম্পিউটারে .env.local থেকে সেটিং নেয়। Render-এ সেটিং আগে থেকেই থাকে, আর সেগুলো বদলায় না
const path = require('path'), fs = require('fs');
for (const f of ['.env.local', '.env']) { const p = path.join(__dirname, '..', f); if (fs.existsSync(p)) process.loadEnvFile(p); }
// pg-কে স্পষ্ট বলা: সার্টিফিকেট পুরো যাচাই করো
module.exports = u => u && u.replace(/sslmode=(require|prefer|verify-ca)\b/, 'sslmode=verify-full');
