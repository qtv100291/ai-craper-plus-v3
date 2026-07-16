import { useArticles } from './hooks/useArticles';
import Header from './components/Header/Header';
import DateFilter from './components/DateFilter/DateFilter';
import ArticleList from './components/ArticleList/ArticleList';
import Pagination from './components/Pagination/Pagination';
import './App.css';

function App() {
  const {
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
  } = useArticles();

  return (
    <div className="app">
      <Header articleCount={totalArticles} selectedDate={selectedDate} />
      <DateFilter
        selectedDate={selectedDate}
        availableDates={availableDates}
        onDateChange={changeDate}
      />
      <main className="app-main">
        <ArticleList articles={articles} loading={loading} error={error} />
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalArticles={totalArticles}
          onPageChange={goToPage}
        />
      </main>
    </div>
  );
}

export default App;
