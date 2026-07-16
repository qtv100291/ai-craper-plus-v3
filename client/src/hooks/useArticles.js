import { useState, useEffect, useCallback } from 'react';
import { fetchArticles, fetchLatestDate, fetchAvailableDates } from '../services/api';

const ARTICLES_PER_PAGE = 20;

export function useArticles() {
  const [articles, setArticles] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalArticles, setTotalArticles] = useState(0);
  const totalPages = Math.max(1, Math.ceil(totalArticles / ARTICLES_PER_PAGE));

  // On mount: fetch latest date and its articles
  useEffect(() => {
    loadInitialData();
  }, []);

  // When selectedDate changes: reset to page 1 and fetch
  useEffect(() => {
    if (selectedDate) {
      setCurrentPage(1);
      loadArticles(selectedDate, 1);
    }
  }, [selectedDate]);

  const loadInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [latest, dates] = await Promise.all([
        fetchLatestDate(),
        fetchAvailableDates(),
      ]);
      setAvailableDates(dates);
      if (latest) {
        setSelectedDate(latest);
      } else {
        setLoading(false);
      }
    } catch (err) {
      setError('Failed to load date information');
      setLoading(false);
    }
  };

  const loadArticles = async (date, page) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchArticles(date, page, ARTICLES_PER_PAGE);
      setArticles(result.data);
      setTotalArticles(result.total);
      setCurrentPage(result.page);
    } catch (err) {
      setError('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  const changeDate = useCallback((date) => {
    setSelectedDate(date);
  }, []);

  const goToPage = useCallback(
    (page) => {
      if (page < 1 || page > totalPages || page === currentPage) return;
      if (selectedDate) {
        loadArticles(selectedDate, page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [selectedDate, totalPages, currentPage]
  );

  return {
    articles,
    selectedDate,
    availableDates,
    loading,
    error,
    changeDate,
    currentPage,
    totalPages,
    totalArticles,
    goToPage,
  };
}
