import { useState, useEffect } from 'react'
import Search from './components/Search'
import Spinner from './components/Spinner'
import MovieCard from './components/MovieCard'
import MovieDetail from './components/MovieDetail'

const API_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API;

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
}
};
function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const fetchMovies = async (query = '') => {
    setLoading(true);
    try {
      const endpoint = query
        ? `${API_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_URL}/discover/movie?sort_by=popularity.desc`
      const response = await fetch(endpoint, API_OPTIONS);
      if (!response.ok) {
        throw new Error('Failed to fetch Movies please try to use VPN for Germany location');
      }
      const data = await response.json();
      if(data.Response === "False"){
        setError(data.Error || 'No movies found');
        setMovies([]);
        return;
      }
      setMovies(data.results);
    } catch (error) {
      console.error('Error fetching movies:', error);
      setError(error.message || 'An error occurred while fetching movies');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchMovies(searchTerm);
  }, [searchTerm]);

  return (
     <main>
     <div className='pattern' />
     <div className="wrapper">
      <header>
        <img src="./hero.png" alt="Hero Banner" />
        <h1>
        Find <span className='text-gradient'>Movies</span> You'll Enjoy without the Hassle!
      </h1>
      <Search searchTerm = {searchTerm} setSearchTerm = {setSearchTerm}/>
      </header>
      <section className='all-movies'>
        <h2 className='mt-[40px]'>Movies</h2>
        {
          loading ? (
            <Spinner/>
          ) : error ? (
            <p className='text-red-500'>{error}</p>
          ) : (
            <ul className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
              {movies.map((movie) => (
                <li key={movie.id}>
                  <MovieCard movie={movie} onClick={(m) => setSelectedMovie(m)} />
                </li>
              ))}
            </ul>
          )

        }
      </section>
     </div>
     {selectedMovie && (
       <MovieDetail movieId={selectedMovie.id} onClose={() => setSelectedMovie(null)} />
     )}
     </main>
  )
}

export default App
