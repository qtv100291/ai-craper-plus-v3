import { useState, useMemo } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './DateFilter.css';

export default function DateFilter({ selectedDate, availableDates, onDateChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => {
    // Default view to the month of the selected date, or the latest available month
    if (selectedDate) return new Date(selectedDate.getFullYear(), selectedDate.getMonth());
    if (availableDates.length > 0) {
      const latest = availableDates[0];
      return new Date(latest.getFullYear(), latest.getMonth());
    }
    return new Date();
  });

  // Group available dates into months that have at least one article
  const availableMonths = useMemo(() => {
    const months = new Map(); // key: "YYYY-MM", value: Date object (1st of month)
    for (const d of availableDates) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!months.has(key)) {
        months.set(key, new Date(d.getFullYear(), d.getMonth(), 1));
      }
    }
    return Array.from(months.values()).sort((a, b) => b - a); // newest first
  }, [availableDates]);

  // Set of date strings that have articles, filtered by the currently viewed month
  const availableInMonth = useMemo(() => {
    return new Set(
      availableDates
        .filter((d) =>
          d.getFullYear() === viewMonth.getFullYear() &&
          d.getMonth() === viewMonth.getMonth()
        )
        .map((d) => d.toISOString().split('T')[0])
    );
  }, [availableDates, viewMonth]);

  const filterDate = (date) => {
    return availableInMonth.has(date.toISOString().split('T')[0]);
  };

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  });

  const canGoPrev = availableMonths.some(
    (m) => m < viewMonth
  );
  const canGoNext = availableMonths.some(
    (m) => m > viewMonth
  );

  const goToPrevMonth = () => {
    const prev = availableMonths
      .filter((m) => m < viewMonth)
      .sort((a, b) => b - a)[0];
    if (prev) setViewMonth(prev);
  };

  const goToNextMonth = () => {
    const next = availableMonths
      .filter((m) => m > viewMonth)
      .sort((a, b) => a - b)[0];
    if (next) setViewMonth(next);
  };

  return (
    <div className="date-filter">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`filter-button ${isOpen ? 'filter-button-active' : ''}`}
      >
        <span className="filter-icon">📅</span>
        {selectedDate
          ? selectedDate.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          : 'Filter by date'}
        <span className="filter-arrow">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="calendar-popup">
          {/* Month pills — only months with articles */}
          <div className="month-pills">
            {availableMonths.map((m) => {
              const isActive =
                m.getFullYear() === viewMonth.getFullYear() &&
                m.getMonth() === viewMonth.getMonth();
              return (
                <button
                  key={`${m.getFullYear()}-${m.getMonth()}`}
                  className={`month-pill ${isActive ? 'month-pill-active' : ''}`}
                  onClick={() => setViewMonth(new Date(m))}
                >
                  {m.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </button>
              );
            })}
          </div>

          {/* Calendar with custom month navigation */}
          <div className="calendar-with-nav">
            <button
              className="month-nav-btn"
              onClick={goToPrevMonth}
              disabled={!canGoPrev}
              aria-label="Previous month"
            >
              ‹
            </button>

            <div className="calendar-wrapper">
              <div className="calendar-month-label">{monthLabel}</div>
              <DatePicker
                selected={selectedDate}
                onChange={(date) => {
                  onDateChange(date);
                  setIsOpen(false);
                }}
                filterDate={filterDate}
                inline
                openToDate={viewMonth}
                maxDate={new Date()}
                minDate={availableMonths[availableMonths.length - 1]}
              />
            </div>

            <button
              className="month-nav-btn"
              onClick={goToNextMonth}
              disabled={!canGoNext}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <button className="calendar-close-btn" onClick={() => setIsOpen(false)}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
