import './ArticleCard.css';

export default function ArticleCard({ article }) {
  const dateStr = new Date(article.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <article className="article-card">
      <div className="article-card-body">
        <div className="article-source-badge">
          <span className={`badge badge-${article.source}`}>
            {article.source === 'devto' ? 'dev.to' : 'freeCodeCamp'}
          </span>
        </div>
        <h2 className="article-title">
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            {article.title}
          </a>
        </h2>
        <div className="article-meta">
          <span className="article-author">By {article.author}</span>
          <span className="article-date">{dateStr}</span>
        </div>
        {article.summary && (
          <p className="article-summary">{article.summary}</p>
        )}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="read-more-btn"
        >
          Read More →
        </a>
      </div>
    </article>
  );
}
