import { Exercise } from '../../entities/workout/model/types';
import { Card } from '../../shared/ui/card/Card';

interface AddExerciseCardProps {
  exercises: Exercise[];
  selectedExerciseId: string;
  canInteract: boolean;
  busy: boolean;
  onSelectExercise: (exerciseId: string) => void;
  onAddExercise: () => void;
}

export function AddExerciseCard({
  exercises,
  selectedExerciseId,
  canInteract,
  busy,
  onSelectExercise,
  onAddExercise,
}: AddExerciseCardProps) {
  return (
    <Card>
      <h2>Добавить упражнение в активную</h2>
      <div className="form active-controls">
        <label>
          Упражнение
          <select value={selectedExerciseId} onChange={(event) => onSelectExercise(event.target.value)} disabled={!canInteract}>
            {exercises.map((exercise) => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name} ({exercise.muscleGroup})
              </option>
            ))}
          </select>
        </label>
        <button
          className="primary-btn touch-btn"
          type="button"
          onClick={onAddExercise}
          disabled={busy || !canInteract || !selectedExerciseId}
        >
          Добавить в тренировку
        </button>
      </div>
    </Card>
  );
}
