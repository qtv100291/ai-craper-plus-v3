import ArticleCard from '../ArticleCard/ArticleCard';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import './ArticleList.css';

export default function ArticleList({ articles, loading, error }) {
  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (articles.length === 0) {
    return (
      <div className="article-list-empty">
        <p>No articles found for this date.</p>
        <p className="article-list-empty-hint">Try selecting a different date.</p>
      </div>
    );
  }

  return (
    <div className="article-list">
      {articles.map((article) => (
        <ArticleCard key={article._id} article={article} />
      ))}
    </div>
  );
}
