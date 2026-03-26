const test = require('node:test');
const assert = require('node:assert/strict');
const { RecommendationsService } = require('../dist/src/recommendations/recommendations.service');

test('forExercise queries last 3 workouts for exercise and can detect plateau', async () => {
  const prisma = {
    workout: {
      findMany: async (args) => {
        assert.equal(args.take, 3);
        assert.equal(args.where.userId, 'u1');
        assert.equal(args.where.items.some.exerciseId, 'e1');

        return [
          {
            id: 'w3',
            date: new Date('2026-03-20'),
            items: [{ sets: [{ weight: 100, reps: 5, rpe: 8 }] }],
          },
          {
            id: 'w2',
            date: new Date('2026-03-15'),
            items: [{ sets: [{ weight: 100, reps: 5, rpe: 8 }] }],
          },
          {
            id: 'w1',
            date: new Date('2026-03-10'),
            items: [{ sets: [{ weight: 100, reps: 5, rpe: 8 }] }],
          },
        ];
      },
    },
  };

  const service = new RecommendationsService(prisma);
  const recommendation = await service.forExercise('u1', 'e1', 5);

  assert.equal(recommendation.recommendationType, 'plateau');
  assert.equal(recommendation.suggestedNextWeight, 100);
});

test('forExercise uses strongest set from workout for decision making', async () => {
  const prisma = {
    workout: {
      findMany: async () => [
        {
          id: 'w3',
          date: new Date('2026-03-20'),
          items: [
            {
              sets: [
                { weight: 95, reps: 8, rpe: 7 },
                { weight: 100, reps: 5, rpe: 8 },
              ],
            },
          ],
        },
      ],
    },
  };

  const service = new RecommendationsService(prisma);
  const recommendation = await service.forExercise('u1', 'e1', 8);

  assert.equal(recommendation.recommendationType, 'increase');
  assert.equal(recommendation.suggestedNextWeight, 97.5);
});

test('forExercise returns keep/null when no sets are available', async () => {
  const prisma = {
    workout: {
      findMany: async () => [
        {
          id: 'w3',
          date: new Date('2026-03-20'),
          items: [{ sets: [] }],
        },
      ],
    },
  };

  const service = new RecommendationsService(prisma);
  const recommendation = await service.forExercise('u1', 'e1');

  assert.equal(recommendation.recommendationType, 'keep');
  assert.equal(recommendation.suggestedNextWeight, null);
});
