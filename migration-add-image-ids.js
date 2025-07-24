import mongoose from 'mongoose';
import Content from './models/Content.js';

const MONGO_URI = 'mongodb://localhost:27017/english-club';

async function migrate() {
  await mongoose.connect(MONGO_URI);

  const contents = await Content.find({});
  let updatedCount = 0;

  for (const content of contents) {
    let updated = false;
    content.images = content.images.map(img => {
      if (!img._id) {
        img._id = new mongoose.Types.ObjectId();
        updated = true;
      }
      return img;
    });
    if (updated) {
      await content.save();
      updatedCount++;
    }
  }

  console.log(`Migration complete! Updated ${updatedCount} documents.`);
  process.exit();
}

migrate(); 