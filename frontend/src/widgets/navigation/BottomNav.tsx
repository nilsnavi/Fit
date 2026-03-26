import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Главная' },
  { to: '/workout', label: 'Тренировка' },
  { to: '/history', label: 'История' },
  { to: '/templates', label: 'Шаблоны' },
  { to: '/profile', label: 'Профиль' },
] as const;

export function BottomNav() {
  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
