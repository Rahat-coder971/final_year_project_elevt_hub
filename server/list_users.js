const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

// Connect to MongoDB using the correct MONGO_URI
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/elevatehubproject')
    .then(async () => {
        console.log('MongoDB Connected');

        try {
            const users = await User.find({});
            console.log('--- ALL USERS ---');
            users.forEach(u => console.log(`Name: ${u.name}, Email: ${u.email}, Role: ${u.role}, ID: ${u._id}`));

            process.exit(0);
        } catch (err) {
            console.error(err);
            process.exit(1);
        }
    })
    .catch(err => {
        console.log(err);
        process.exit(1);
    });

