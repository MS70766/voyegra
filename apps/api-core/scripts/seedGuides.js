import dotenv from 'dotenv';
import { prisma } from '../src/config/db.js';

dotenv.config();

const GUIDES = [
  {
    fullName: 'Rohan Desai',
    city: 'Vadodara',
    languages: ['English', 'Hindi', 'Gujarati'],
    specialties: ['Heritage Walks', 'Laxmi Vilas Palace', 'Local Street Food'],
    bio: 'Certified Gujarat heritage guide with 8 years leading architectural and culinary walks across Vadodara and Champaner.',
    hourlyRateInr: 700,
    rating: 4.9
  },
  {
    fullName: 'Meera Rathore',
    city: 'Udaipur',
    languages: ['English', 'Hindi', 'Rajasthani'],
    specialties: ['City Palace', 'Lake Pichola Sunset Tours', 'Artisan Workshops'],
    bio: 'Historian and Mewar cultural specialist offering curated old-city walking tours and boat excursions.',
    hourlyRateInr: 850,
    rating: 4.95
  },
  {
    fullName: 'Kabir Sharma',
    city: 'Jaipur',
    languages: ['English', 'Hindi', 'French'],
    specialties: ['Amber Fort', 'Bazaar Photography', 'Royal Observatory'],
    bio: 'Licensed Rajasthan tourism guide specializing in Pink City forts, astronomy, and textile markets.',
    hourlyRateInr: 800,
    rating: 4.85
  },
  {
    fullName: 'Ananya Nair',
    city: 'Mumbai',
    languages: ['English', 'Hindi', 'Marathi'],
    specialties: ['South Mumbai Art Deco', 'Elephanta Caves', 'Coastal Food Trails'],
    bio: 'Urban historian guiding small groups through Fort, Colaba, and Mumbai culinary neighborhoods.',
    hourlyRateInr: 950,
    rating: 4.9
  }
];

function getFutureDateStr(daysFromNow) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

async function main() {
  let guidesSeeded = 0;
  let slotsSeeded = 0;

  for (const g of GUIDES) {
    let guide = await prisma.guide.findFirst({
      where: { fullName: g.fullName, city: g.city }
    });

    if (!guide) {
      guide = await prisma.guide.create({ data: g });
      guidesSeeded += 1;
    }

    const windows = [
      { startTime: '09:00', endTime: '12:00', durationHours: 3 },
      { startTime: '15:30', endTime: '18:30', durationHours: 3 }
    ];

    for (const dayOffset of [1, 2, 3, 5, 7]) {
      const slotDate = getFutureDateStr(dayOffset);
      for (const win of windows) {
        await prisma.guideSlot.upsert({
          where: {
            guideId_slotDate_startTime: {
              guideId: guide.id,
              slotDate,
              startTime: win.startTime
            }
          },
          update: {},
          create: {
            guideId: guide.id,
            slotDate,
            startTime: win.startTime,
            endTime: win.endTime,
            durationHours: win.durationHours,
            priceInr: guide.hourlyRateInr * win.durationHours
          }
        });
        slotsSeeded += 1;
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        status: 'guides_seeded',
        guidesCreated: guidesSeeded,
        slotsEnsured: slotsSeeded,
        timestamp: new Date().toISOString()
      },
      null,
      2
    )
  );
}

main()
  .catch((err) => {
    console.error('[Guide Seed Error]:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });