import { WorkoutExerciseItem } from '../../entities/workout/model/types';
import { QuickSetInput, SetDraft } from './QuickSetInput';

interface WorkoutExerciseCardProps {
  item: WorkoutExerciseItem;
  index: number;
  totalItems: number;
  selected: boolean;
  draft: SetDraft;
  busy: boolean;
  workoutLocked: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onFocusExercise: () => void;
  onDraftChange: (key: keyof SetDraft, value: number) => void;
  onQuickAdd: () => void;
  onCopyPrevious: () => void;
  onRepeatLast: () => void;
  onDeleteSet: (setId: string) => void;
}

export function WorkoutExerciseCard({
  item,
  index,
  totalItems,
  selected,
  draft,
  busy,
  workoutLocked,
  onMoveUp,
  onMoveDown,
  onFocusExercise,
  onDraftChange,
  onQuickAdd,
  onCopyPrevious,
  onRepeatLast,
  onDeleteSet,
}: WorkoutExerciseCardProps) {
  return (
    <li className={selected ? 'active-exercise-item selected' : 'active-exercise-item'}>
      <div className="workout-item-head active-exercise-head">
        <strong>
          {item.order + 1}. {item.exercise.name}
        </strong>
        <div className="inline-actions">
          <button
            className="small-btn touch-icon-btn"
            type="button"
            onClick={onMoveUp}
            disabled={busy || workoutLocked || index === 0}
          >
            ↑
          </button>
          <button
            className="small-btn touch-icon-btn"
            type="button"
            onClick={onMoveDown}
            disabled={busy || workoutLocked || index === totalItems - 1}
          >
            ↓
          </button>
        </div>
      </div>
      <QuickSetInput
        item={item}
        draft={draft}
        busy={busy}
        workoutLocked={workoutLocked}
        onFocusExercise={onFocusExercise}
        onDraftChange={onDraftChange}
        onQuickAdd={onQuickAdd}
        onCopyPrevious={onCopyPrevious}
        onRepeatLast={onRepeatLast}
        onDeleteSet={onDeleteSet}
      />
    </li>
  );
}
