const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateSetVolume,
  calculateEstimatedOneRepMax,
  calculateFatigueScore,
  calculateSetAnalytics,
  calculateExerciseAnalytics,
  calculateWorkoutAnalytics,
  attachWorkoutAnalytics,
} = require('../dist/src/workouts/utils/workout-analytics.util');

test('calculateSetVolume returns weight * reps', () => {
  assert.equal(calculateSetVolume(100, 5), 500);
});

test('calculateEstimatedOneRepMax uses Epley formula', () => {
  assert.equal(calculateEstimatedOneRepMax(100, 5), 116.67);
});

test('analytics formulas keep two-decimal precision', () => {
  assert.equal(calculateSetVolume(82.5, 7), 577.5);
  assert.equal(calculateEstimatedOneRepMax(82.5, 7), 101.75);
  assert.equal(calculateFatigueScore(82.5, 7, 8.5), 4908.75);
});

test('calculateFatigueScore returns weight * reps * rpe', () => {
  assert.equal(calculateFatigueScore(80, 8, 9), 5760);
});

test('calculateSetAnalytics returns all set metrics', () => {
  assert.deepEqual(calculateSetAnalytics({ weight: 90, reps: 3, rpe: 8 }), {
    volume: 270,
    estimatedOneRepMax: 99,
    fatigueScore: 2160,
  });
});

test('calculateExerciseAnalytics aggregates set metrics', () => {
  assert.deepEqual(
    calculateExerciseAnalytics([
      { weight: 100, reps: 5, rpe: 8 },
      { weight: 90, reps: 8, rpe: 9 },
    ]),
    {
      volume: 1220,
      fatigueScore: 10480,
      bestEstimatedOneRepMax: 116.67,
    },
  );
});

test('calculateWorkoutAnalytics aggregates exercise metrics', () => {
  assert.deepEqual(
    calculateWorkoutAnalytics([
      { volume: 1000, fatigueScore: 8000, bestEstimatedOneRepMax: 120 },
      { volume: 900, fatigueScore: 7000, bestEstimatedOneRepMax: 130 },
    ]),
    {
      totalVolume: 1900,
      totalFatigueScore: 15000,
      bestEstimatedOneRepMax: 130,
    },
  );
});

test('attachWorkoutAnalytics enriches workout with nested analytics', () => {
  const workout = {
    id: 'w1',
    items: [
      {
        id: 'item1',
        sets: [
          { id: 's1', weight: 100, reps: 5, rpe: 8 },
          { id: 's2', weight: 90, reps: 8, rpe: 9 },
        ],
      },
    ],
  };

  const result = attachWorkoutAnalytics(workout);

  assert.equal(result.analytics.totalVolume, 1220);
  assert.equal(result.analytics.totalFatigueScore, 10480);
  assert.equal(result.analytics.bestEstimatedOneRepMax, 116.67);
  assert.equal(result.items[0].analytics.volume, 1220);
  assert.equal(result.items[0].sets[0].volume, 500);
  assert.equal(result.items[0].sets[0].estimatedOneRepMax, 116.67);
  assert.equal(result.items[0].sets[0].fatigueScore, 4000);
});

test('empty collections produce zeroed analytics', () => {
  assert.deepEqual(calculateExerciseAnalytics([]), {
    volume: 0,
    fatigueScore: 0,
    bestEstimatedOneRepMax: 0,
  });

  assert.deepEqual(calculateWorkoutAnalytics([]), {
    totalVolume: 0,
    totalFatigueScore: 0,
    bestEstimatedOneRepMax: 0,
  });
});

test('attachWorkoutAnalytics handles empty workout items', () => {
  const result = attachWorkoutAnalytics({
    id: 'w-empty',
    items: [],
  });

  assert.deepEqual(result.analytics, {
    totalVolume: 0,
    totalFatigueScore: 0,
    bestEstimatedOneRepMax: 0,
  });
});
