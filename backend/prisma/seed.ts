import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const exercises = [
    ['Жим лежа', 'грудь'],
    ['Жим гантелей под углом', 'грудь'],
    ['Присед со штангой', 'ноги'],
    ['Румынская тяга', 'ноги'],
    ['Становая тяга', 'спина'],
    ['Подтягивания', 'спина'],
    ['Тяга штанги в наклоне', 'спина'],
    ['Жим над головой', 'плечи'],
    ['Подъемы гантелей в стороны', 'плечи'],
    ['Подъем штанги на бицепс', 'руки'],
    ['Разгибание на блоке', 'руки'],
  ];

  for (const [name, muscleGroup] of exercises) {
    await prisma.exercise.upsert({
      where: { id: `${name}-${muscleGroup}`.toLowerCase().replace(/\s+/g, '-') },
      update: {},
      create: {
        id: `${name}-${muscleGroup}`.toLowerCase().replace(/\s+/g, '-'),
        name,
        muscleGroup,
        isCustom: false,
      },
    }).catch(async () => {
      const existing = await prisma.exercise.findFirst({ where: { name, isCustom: false } });
      if (!existing) {
        await prisma.exercise.create({ data: { name, muscleGroup, isCustom: false } });
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
