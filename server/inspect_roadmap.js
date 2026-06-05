const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Roadmap = require('./models/Roadmap');

dotenv.config();

const inspectRoadmap = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const email = 'rahathusainkhan483@gmail.com';
        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
            return;
        }

        const roadmap = await Roadmap.findOne({ student: user._id });
        if (!roadmap) {
            console.log('Roadmap not found');
            return;
        }

        console.log(`Roadmap Title: ${roadmap.title}`);
        console.log(`Total Milestones: ${roadmap.milestones.length}`);
        
        roadmap.milestones.forEach((m, mIdx) => {
            console.log(`\nMilestone [${mIdx}]: ${m.title}`);
            console.log(`  Status: ${m.status}`);
            console.log(`  Sections count: ${m.sections.length}`);
            
            m.sections.forEach((s, sIdx) => {
                console.log(`    Section [${sIdx}]: ${s.title}`);
                console.log(`      Status: ${s.status}`);
                console.log(`      Chapters count: ${s.chapters ? s.chapters.length : 0}`);
                if (s.chapters) {
                    s.chapters.forEach((c, cIdx) => {
                        console.log(`        Chapter [${cIdx}]: ${c.title} (completed: ${c.completed})`);
                    });
                }
            });
        });

    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
};

inspectRoadmap();
