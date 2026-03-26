import { useEffect } from 'react';
import { useWorkoutStore } from '../../entities/workout/model/workout.store';
import { useSessionStore } from '../../entities/session/model/session.store';
import { Card } from '../../shared/ui/card/Card';

export function ExerciseCatalog() {
  const exercises = useWorkoutStore((state) => state.exercises);
  const busy = useWorkoutStore((state) => state.busy);
  const message = useWorkoutStore((state) => state.message);
  const initialize = useWorkoutStore((state) => state.initialize);
  const authStatus = useSessionStore((state) => state.authStatus);

  useEffect(() => {
    if (exercises.length === 0 && authStatus === 'authenticated') {
      void initialize();
    }
  }, [authStatus, exercises.length, initialize]);

  return (
    <Card>
      <h2>Упражнения</h2>
      {busy ? <p>Загрузка...</p> : null}
      {message ? <p>{message}</p> : null}
      <ul className="list">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <strong>{exercise.name}</strong>
            <span>{exercise.muscleGroup}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
