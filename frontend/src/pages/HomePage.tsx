import { ExerciseCatalog } from '../widgets/exercises/ExerciseCatalog';
import { Card } from '../shared/ui/card/Card';

export function HomePage() {
  return (
    <div className="stack">
      <Card>
        <h2>Главная</h2>
        <p>Модульная Telegram Mini App архитектура: pages / widgets / entities / shared.</p>
      </Card>
      <ExerciseCatalog />
    </div>
  );
}
