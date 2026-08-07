const { createApiClient } = require('../utils/apiClient');
const config = require('../config');

const tmdbClient = createApiClient('https://api.themoviedb.org/3', {
  providerName: 'TMDB Movie API',
});

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

class MovieService {
  async searchMovies(query = 'Avengers', page = 1) {
    if (!config.providers.tmdbApiKey) {
      return this.getMockMovies(query);
    }

    const response = await tmdbClient.get('/search/movie', {
      params: {
        api_key: config.providers.tmdbApiKey,
        query,
        page,
        language: 'id-ID',
      },
    });

    const data = response.data?.results || [];

    return data.map((movie) => ({
      id: movie.id,
      title: movie.title,
      original_title: movie.original_title,
      overview: movie.overview,
      poster_url: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null,
      backdrop_url: movie.backdrop_path ? `${IMAGE_BASE_URL}${movie.backdrop_path}` : null,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
      popularity: movie.popularity,
    }));
  }

  async getPopularMovies() {
    if (!config.providers.tmdbApiKey) {
      return this.getMockMovies('Popular');
    }

    const response = await tmdbClient.get('/movie/popular', {
      params: {
        api_key: config.providers.tmdbApiKey,
        language: 'id-ID',
      },
    });

    return (response.data?.results || []).map((movie) => ({
      id: movie.id,
      title: movie.title,
      poster_url: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
    }));
  }

  getMockMovies(keyword) {
    return [
      {
        id: 299536,
        title: `Sample Movie: ${keyword}`,
        overview: 'This is demo movie data (TMDB API key not configured in .env).',
        poster_url: 'https://via.placeholder.com/500x750?text=Sample+Movie',
        release_date: '2026-01-01',
        vote_average: 8.5,
      },
    ];
  }
}

module.exports = new MovieService();
