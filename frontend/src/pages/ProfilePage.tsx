import { useEffect, useMemo } from 'react';
import { useSessionStore } from '../entities/session/model/session.store';
import { bootstrapSessionAuth } from '../entities/session/model/bootstrap-auth';
import {
  getCompletedWorkouts,
  getPersonalRecords,
  getRecentWorkouts,
} from '../entities/workout/lib/analytics';
import { useWorkoutStore } from '../entities/workout/model/workout.store';
import { Card } from '../shared/ui/card/Card';
import { resetPwaHints } from '../shared/pwa/hints-storage';

export function ProfilePage() {
  const telegramUser = useSessionStore((state) => state.telegramUser);
  const hasTelegramSession = useSessionStore((state) => Boolean(state.telegramInitData));
  const profile = useSessionStore((state) => state.profile);
  const authStatus = useSessionStore((state) => state.authStatus);
  const authError = useSessionStore((state) => state.authError);
  const clearSession = useSessionStore((state) => state.clearSession);
  const resetWorkoutState = useWorkoutStore((state) => state.reset);
  const workouts = useWorkoutStore((state) => state.workouts);
  const initializeWorkouts = useWorkoutStore((state) => state.initialize);
  const workoutMessage = useWorkoutStore((state) => state.message);
  const workoutBusy = useWorkoutStore((state) => state.busy);

  useEffect(() => {
    if (authStatus === 'authenticated' && workouts.length === 0) {
      void initializeWorkouts();
    }
  }, [authStatus, initializeWorkouts, workouts.length]);

  const completedWorkouts = useMemo(() => getCompletedWorkouts(workouts), [workouts]);
  const totalVolume = useMemo(
    () => completedWorkouts.reduce((sum, workout) => sum + workout.analytics.totalVolume, 0),
    [completedWorkouts],
  );
  const personalRecords = useMemo(() => getPersonalRecords(completedWorkouts).slice(0, 5), [completedWorkouts]);
  const recentWorkouts = useMemo(() => getRecentWorkouts(completedWorkouts, 5), [completedWorkouts]);

  function handleLogout() {
    clearSession();
    resetWorkoutState();
  }

  function handleRetryAuth() {
    void bootstrapSessionAuth();
  }

  function handleResetPwaHints() {
    resetPwaHints();
    window.location.reload();
  }

  return (
    <div className="stack">
      <Card>
        <h2>Профиль</h2>
        <p>Telegram WebApp: {hasTelegramSession ? 'подключен' : 'режим браузера'}</p>
        <p>
          Авторизация:{' '}
          {authStatus === 'authenticated'
            ? 'успешно'
            : authStatus === 'loading'
              ? 'выполняется'
              : authStatus === 'failed'
                ? 'ошибка'
                : 'ожидание'}
        </p>
        {authError ? <p>{authError}</p> : null}
        {profile ? (
          <ul className="list">
            <li>
              <strong>Пользователь</strong>
              <span>{profile.firstName || profile.username || profile.telegramId}</span>
            </li>
            <li>
              <strong>Telegram ID</strong>
              <span>{profile.telegramId}</span>
            </li>
            <li>
              <strong>Username</strong>
              <span>{profile.username || '—'}</span>
            </li>
          </ul>
        ) : null}
        {telegramUser ? (
          <ul className="list">
            <li>
              <strong>ID</strong>
              <span>{telegramUser.id}</span>
            </li>
            <li>
              <strong>Имя</strong>
              <span>{telegramUser.first_name}</span>
            </li>
            <li>
              <strong>Username</strong>
              <span>{telegramUser.username || '—'}</span>
            </li>
          </ul>
        ) : (
          <p>Откройте приложение внутри Telegram, чтобы получить данные профиля.</p>
        )}
        {(authStatus === 'failed' || authStatus === 'idle') && hasTelegramSession ? (
          <button className="secondary-btn" type="button" onClick={handleRetryAuth}>
            Повторить авторизацию
          </button>
        ) : null}
        <button className="secondary-btn" type="button" onClick={handleResetPwaHints}>
          Reset PWA hints (QA)
        </button>
        <button className="primary-btn" type="button" onClick={handleLogout}>
          Выйти
        </button>
      </Card>

      <Card>
        <h3>Статистика</h3>
        {workoutBusy ? <p>Загружаем тренировки...</p> : null}
        {workoutMessage ? <p>{workoutMessage}</p> : null}
        <ul className="list">
          <li>
            <strong>Всего тренировок</strong>
            <span>{completedWorkouts.length}</span>
          </li>
          <li>
            <strong>Суммарный объем</strong>
            <span>{totalVolume.toFixed(1)} кг</span>
          </li>
          <li>
            <strong>Рекордов</strong>
            <span>{personalRecords.length}</span>
          </li>
        </ul>
      </Card>

      <Card>
        <h3>Personal records</h3>
        {personalRecords.length === 0 ? (
          <p>Личные рекорды появятся после завершённых тренировок.</p>
        ) : (
          <ul className="list">
            {personalRecords.map((record) => (
              <li key={record.exerciseId}>
                <strong>{record.exerciseName}</strong>
                <span>
                  {record.estimatedOneRepMax} кг ({record.workoutDateLabel})
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h3>Недавние тренировки</h3>
        {recentWorkouts.length === 0 ? (
          <p>Недавние тренировки отсутствуют.</p>
        ) : (
          <ul className="list">
            {recentWorkouts.map((workout) => (
              <li key={workout.workoutId} className="recent-workout-row">
                <strong>{workout.workoutDateLabel}</strong>
                <span>{workout.exerciseCount} упражнений</span>
                <span>{workout.setCount} подходов</span>
                <span>{workout.totalVolume} кг</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
