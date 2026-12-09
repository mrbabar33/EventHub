require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

(async () => {
  const email = (process.argv[2] || '').toLowerCase().trim();
  if (!email) {
    console.log('Usage: node seed/makeAdmin.js your@email.com');
    process.exit(1);
  }

  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });

  if (!user) console.log('No user found with email: ' + email + ' (register first)');
  else console.log(user.name + ' (' + user.email + ') is now an admin');

  await mongoose.disconnect();
  process.exit(0);
})();