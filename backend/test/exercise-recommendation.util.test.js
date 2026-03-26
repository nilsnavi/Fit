const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildExerciseRecommendation,
  toSnapshotFromSet,
} = require('../dist/src/recommendations/utils/exercise-recommendation.util');

function snapshot({ workoutId, performedAt, weight, reps, rpe, estimatedOneRepMax }) {
  return {
    workoutId,
    performedAt: new Date(performedAt),
    weight,
    reps,
    rpe,
    estimatedOneRepMax,
  };
}

test('returns keep with null weight when there is no history', () => {
  const recommendation = buildExerciseRecommendation([]);

  assert.equal(recommendation.recommendationType, 'keep');
  assert.equal(recommendation.suggestedNextWeight, null);
});

test('increases weight when rpe <= 7 and reps target achieved', () => {
  const recommendation = buildExerciseRecommendation(
    [
      snapshot({
        workoutId: 'w3',
        performedAt: '2026-03-20',
        weight: 100,
        reps: 8,
        rpe: 7,
        estimatedOneRepMax: 126.67,
      }),
    ],
    8,
  );

  assert.equal(recommendation.recommendationType, 'increase');
  assert.equal(recommendation.suggestedNextWeight, 102.5);
});

test('keeps weight when rpe is 8-9', () => {
  const recommendation = buildExerciseRecommendation(
    [
      snapshot({
        workoutId: 'w3',
        performedAt: '2026-03-20',
        weight: 90,
        reps: 6,
        rpe: 9,
        estimatedOneRepMax: 108,
      }),
    ],
    8,
  );

  assert.equal(recommendation.recommendationType, 'keep');
  assert.equal(recommendation.suggestedNextWeight, 90);
});

test('reduces weight when rpe is 10', () => {
  const recommendation = buildExerciseRecommendation(
    [
      snapshot({
        workoutId: 'w3',
        performedAt: '2026-03-20',
        weight: 85,
        reps: 8,
        rpe: 10,
        estimatedOneRepMax: 107.67,
      }),
    ],
    8,
  );

  assert.equal(recommendation.recommendationType, 'decrease');
  assert.equal(recommendation.suggestedNextWeight, 82.5);
});

test('detects plateau when estimated 1RM does not improve in 3 workouts', () => {
  const recommendation = buildExerciseRecommendation(
    [
      snapshot({
        workoutId: 'w3',
        performedAt: '2026-03-20',
        weight: 100,
        reps: 5,
        rpe: 8,
        estimatedOneRepMax: 116.67,
      }),
      snapshot({
        workoutId: 'w2',
        performedAt: '2026-03-15',
        weight: 100,
        reps: 5,
        rpe: 8,
        estimatedOneRepMax: 116.67,
      }),
      snapshot({
        workoutId: 'w1',
        performedAt: '2026-03-10',
        weight: 100,
        reps: 5,
        rpe: 8,
        estimatedOneRepMax: 116.67,
      }),
    ],
    5,
  );

  assert.equal(recommendation.recommendationType, 'plateau');
  assert.equal(recommendation.suggestedNextWeight, 100);
});

test('decrease recommendation never suggests negative weight', () => {
  const recommendation = buildExerciseRecommendation(
    [
      snapshot({
        workoutId: 'w3',
        performedAt: '2026-03-20',
        weight: 2,
        reps: 1,
        rpe: 10,
        estimatedOneRepMax: 2.07,
      }),
    ],
    1,
  );

  assert.equal(recommendation.recommendationType, 'decrease');
  assert.equal(recommendation.suggestedNextWeight, 0);
});

test('toSnapshotFromSet calculates estimated 1RM from set values', () => {
  const result = toSnapshotFromSet({
    workoutId: 'w-set',
    performedAt: new Date('2026-03-21'),
    weight: 87.5,
    reps: 6,
    rpe: 8,
  });

  assert.equal(result.estimatedOneRepMax, 105);
});
