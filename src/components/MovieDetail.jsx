import React, { useEffect, useState } from 'react'

const API_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API;

const MovieDetail = ({ movieId, onClose }) => {
  const [details, setDetails] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!movieId) return;
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const [detailsRes, reviewsRes] = await Promise.all([
          fetch(`${API_URL}/movie/${movieId}?language=en-US`, {
            method: 'GET',
            headers: {
              accept: 'application/json',
              Authorization: `Bearer ${API_KEY}`,
            },
          }),
          fetch(`${API_URL}/movie/${movieId}/reviews?language=en-US`, {
            method: 'GET',
            headers: {
              accept: 'application/json',
              Authorization: `Bearer ${API_KEY}`,
            },
          }),
        ]);

        if (!detailsRes.ok) throw new Error('Failed to fetch movie details');
        if (!reviewsRes.ok) throw new Error('Failed to fetch reviews');

        const detailsData = await detailsRes.json();
        const reviewsData = await reviewsRes.json();

        setDetails(detailsData);
        setReviews(reviewsData.results || []);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Error fetching movie info');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [movieId]);

  if (!movieId) return null;

  return (
    <div className="movie-modal-overlay" onClick={onClose}>
      <div className="movie-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>Close</button>
        {loading && <p>Loading...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {details && (
          <div className="movie-detail-grid">
            <div className="poster">
              <img src={details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : '/no-image.jpg'} alt={details.title} />
            </div>
            <div className="info">
              <h2>{details.title}</h2>
              <p className="tagline">{details.tagline}</p>
              <p className="overview">{details.overview}</p>

              <div className="meta">
                <p><strong>Runtime:</strong> {details.runtime ? `${details.runtime} min` : 'N/A'}</p>
                <p><strong>Release:</strong> {details.release_date}</p>
                <p><strong>Genres:</strong> {details.genres?.map(g => g.name).join(', ')}</p>
                <p><strong>Rating:</strong> {details.vote_average ? details.vote_average.toFixed(1) : 'N/A'}</p>
              </div>

              <div className="reviews">
                <h3>Reviews</h3>
                {reviews.length === 0 && <p>No reviews available.</p>}
                {reviews.slice(0,3).map(r => (
                  <div key={r.id} className="review">
                    <p className="author">{r.author}</p>
                    <p className="content">{r.content.slice(0,300)}{r.content.length > 300 ? '...' : ''}</p>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MovieDetail
