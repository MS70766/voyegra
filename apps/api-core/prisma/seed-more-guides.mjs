import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const newGuides = [
  {
    fullName: 'Aarav Sharma',
    city: 'Agra',
    languages: ['English', 'Hindi', 'French'],
    specialties: ['Taj Mahal Sunrise Walks', 'Agra Fort Architecture', 'Mughal Heritage'],
    bio: 'ASI-licensed heritage specialist with 9 years of experience guiding travelers through Mughal monuments in Agra and Fatehpur Sikri.',
    hourlyRateInr: 900,
    rating: 4.9
  },
  {
    fullName: 'Meera Rathore',
    city: 'Jaipur',
    languages: ['English', 'Hindi', 'Rajasthani'],
    specialties: ['Amber Fort & Stepwells', 'Pink City Crafts', 'Royal Rajput History'],
    bio: 'Historian and cultural storyteller specializing in Rajputana forts, Jantar Mantar astronomy, and traditional block-printing ateliers.',
    hourlyRateInr: 850,
    rating: 4.9
  },
  {
    fullName: 'Kabir Malhotra',
    city: 'Delhi',
    languages: ['English', 'Hindi', 'German'],
    specialties: ['Qutub Complex & Mehrauli', 'Old Delhi Culinary & Heritage', 'Humayun Tomb'],
    bio: 'Delhi heritage walk leader covering seven historic cities of Delhi, Sultanate tombs, and Old Delhi spice markets.',
    hourlyRateInr: 950,
    rating: 4.8
  },
  {
    fullName: 'Nandini Patel',
    city: 'Ahmedabad',
    languages: ['English', 'Hindi', 'Gujarati'],
    specialties: ['UNESCO Walled City Pols', 'Rani Sipri & Indo-Islamic Art', 'Adalaj Stepwell'],
    bio: 'Architectural researcher offering guided walks through Ahmedabad Pol houses, Sidi Saiyyed Mosque, and Gujarat Sultanate monuments.',
    hourlyRateInr: 750,
    rating: 4.9
  }
];

function getUpcomingDates(days = 7) {
  const dates = [];
  const base = new Date();
  for (let i = 1; i <= days; i++) {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

async function main() {
  const dates = getUpcomingDates(7);
  let addedCount = 0;

  for (const g of newGuides) {
    let guide = await prisma.guide.findFirst({
      where: { fullName: g.fullName, city: g.city }
    });

    if (!guide) {
      guide = await prisma.guide.create({
        data: {
          fullName: g.fullName,
          city: g.city,
          languages: g.languages,
          specialties: g.specialties,
          bio: g.bio,
          hourlyRateInr: g.hourlyRateInr,
          rating: g.rating,
          isVerified: true
        }
      });
      addedCount++;
    }

    for (const slotDate of dates) {
      for (const [startTime, endTime] of [['09:00', '12:00'], ['15:00', '18:00']]) {
        await prisma.guideSlot.upsert({
          where: {
            guideId_slotDate_startTime: {
              guideId: guide.id,
              slotDate,
              startTime
            }
          },
          update: {},
          create: {
            guideId: guide.id,
            slotDate,
            startTime,
            endTime,
            durationHours: 3,
            priceInr: g.hourlyRateInr * 3,
            isBooked: false
          }
        });
      }
    }
  }

  const totalGuides = await prisma.guide.count();
  console.log(`Added ${addedCount} new guides. Total verified guides in PostgreSQL: ${totalGuides}`);
}

main()
  .catch((err) => {
    console.error('Guide seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });