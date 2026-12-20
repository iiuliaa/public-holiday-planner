import { prisma } from '../src/db/prisma.js';

async function main() {
    const plan = await prisma.plan.upsert({
        where: {
            title_countryCode_year: {
                title: 'Romania 2026',
                countryCode: 'RO',
                year: 2026,
            },
        },
        update: {
            notes: 'Sample holiday plan for 2026',
        },
        create: {
            title: 'Romania 2026',
            countryCode: 'RO',
            year: 2026,
            notes: 'Sample holiday plan for 2026',
        },
    });

    const sampleLeaveDays = [
        { date: '2026-04-30', note: 'Bridge day before Labor Day' },
        { date: '2026-06-02', note: 'Extra day after Whit Monday' },
        { date: '2026-12-02', note: 'Bridge day after National Day' },
    ];

    for (const day of sampleLeaveDays) {
        const parsedDate = new Date(`${day.date}T00:00:00.000Z`);

        await prisma.leaveDay.upsert({
            where: {
                planId_date: {
                    planId: plan.id,
                    date: parsedDate,
                },
            },
            update: {
                note: day.note,
            },
            create: {
                planId: plan.id,
                date: parsedDate,
                note: day.note,
            },
        });
    }

    console.log(`Seed complete: plan "${plan.title}" with ${sampleLeaveDays.length} leave days.`);
}

main()
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });