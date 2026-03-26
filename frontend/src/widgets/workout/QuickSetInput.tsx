import { WorkoutExerciseItem } from '../../entities/workout/model/types';

export interface SetDraft {
  weight: number;
  reps: number;
  rpe: number;
}

interface QuickSetInputProps {
  item: WorkoutExerciseItem;
  draft: SetDraft;
  busy: boolean;
  workoutLocked: boolean;
  onFocusExercise: () => void;
  onDraftChange: (key: keyof SetDraft, value: number) => void;
  onQuickAdd: () => void;
  onCopyPrevious: () => void;
  onRepeatLast: () => void;
  onDeleteSet: (setId: string) => void;
}

export function QuickSetInput({
  item,
  draft,
  busy,
  workoutLocked,
  onFocusExercise,
  onDraftChange,
  onQuickAdd,
  onCopyPrevious,
  onRepeatLast,
  onDeleteSet,
}: QuickSetInputProps) {
  return (
    <>
      {item.sets.length === 0 ? (
        <span>Подходов пока нет</span>
      ) : (
        <ul className="sets-list">
          {item.sets.map((set, setIndex) => (
            <li key={set.id} className="set-row">
              <span>
                #{setIndex + 1}: {set.weight} кг x {set.reps}, RPE {set.rpe}
              </span>
              <button
                className="small-btn touch-icon-btn"
                type="button"
                onClick={() => onDeleteSet(set.id)}
                disabled={busy || workoutLocked}
              >
                Удалить сет
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="set-inputs-grid">
        <label>
          Вес
          <input
            type="number"
            inputMode="decimal"
            min={0}
            value={draft.weight}
            onChange={(event) => onDraftChange('weight', Number(event.target.value))}
            onFocus={onFocusExercise}
          />
        </label>
        <label>
          Повторы
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={draft.reps}
            onChange={(event) => onDraftChange('reps', Number(event.target.value))}
            onFocus={onFocusExercise}
          />
        </label>
      </div>
      <label>
        RPE
        <div className="rpe-grid">
          {[6, 7, 8, 9, 10].map((value) => (
            <button
              key={value}
              type="button"
              className={value === draft.rpe ? 'rpe-btn active' : 'rpe-btn'}
              onClick={() => onDraftChange('rpe', value)}
            >
              {value}
            </button>
          ))}
        </div>
      </label>
      <div className="quick-actions">
        <button className="primary-btn touch-btn" type="button" onClick={onQuickAdd} disabled={busy || workoutLocked}>
          + Быстро добавить сет
        </button>
        <button
          className="secondary-btn touch-btn"
          type="button"
          onClick={onCopyPrevious}
          disabled={busy || workoutLocked || item.sets.length === 0}
        >
          Копировать предыдущие
        </button>
        <button
          className="secondary-btn touch-btn"
          type="button"
          onClick={onRepeatLast}
          disabled={busy || workoutLocked || item.sets.length === 0}
        >
          Повторить прошлый сет
        </button>
      </div>
    </>
  );
}
