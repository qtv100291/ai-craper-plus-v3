import './ErrorMessage.css';

export default function ErrorMessage({ message }) {
  return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <p className="error-text">{message || 'Something went wrong.'}</p>
    </div>
  );
}
