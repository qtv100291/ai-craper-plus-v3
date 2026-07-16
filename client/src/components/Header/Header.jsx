import './Header.css';

export default function Header({ articleCount, selectedDate }) {
  const dateStr = selectedDate
    ? selectedDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  return (
    <header className="header">
      <h1 className="header-title">AI Craper Plus V3</h1>
      <p className="header-subtitle">
        JavaScript & React articles from dev.to and freeCodeCamp
      </p>
      {dateStr && articleCount !== undefined && (
        <p className="header-count">
          <strong>{articleCount}</strong> article{articleCount !== 1 ? 's' : ''} on{' '}
          {dateStr}
        </p>
      )}
    </header>
  );
}
