const { createApiClient } = require('../utils/apiClient');

const jikanClient = createApiClient('https://api.jikan.moe/v4', {
  providerName: 'Jikan Anime API',
});

class AnimeService {
  async searchAnime(query = '', page = 1, limit = 10) {
    const response = await jikanClient.get('/anime', {
      params: { q: query, page, limit },
    });

    const data = response.data?.data || [];
    const pagination = response.data?.pagination || {};

    const formattedData = data.map((item) => ({
      mal_id: item.mal_id,
      title: item.title,
      title_english: item.title_english,
      title_japanese: item.title_japanese,
      image_url: item.images?.jpg?.large_image_url || item.images?.jpg?.image_url,
      type: item.type,
      episodes: item.episodes,
      status: item.status,
      score: item.score,
      scored_by: item.scored_by,
      rank: item.rank,
      synopsis: item.synopsis,
      genres: (item.genres || []).map((g) => g.name),
      studios: (item.studios || []).map((s) => s.name),
    }));

    return {
      results: formattedData,
      pagination: {
        current_page: pagination.current_page || page,
        has_next_page: pagination.has_next_page || false,
        items_count: pagination.items?.count || formattedData.length,
      },
    };
  }

  async getAnimeDetail(malId) {
    const response = await jikanClient.get(`/anime/${malId}`);
    const item = response.data?.data;
    if (!item) throw new Error('Anime not found');

    return {
      mal_id: item.mal_id,
      title: item.title,
      title_english: item.title_english,
      title_japanese: item.title_japanese,
      image_url: item.images?.jpg?.large_image_url,
      trailer_url: item.trailer?.url,
      type: item.type,
      episodes: item.episodes,
      status: item.status,
      airing: item.airing,
      aired_string: item.aired?.string,
      duration: item.duration,
      rating: item.rating,
      score: item.score,
      rank: item.rank,
      popularity: item.popularity,
      synopsis: item.synopsis,
      genres: (item.genres || []).map((g) => g.name),
      studios: (item.studios || []).map((s) => s.name),
    };
  }

  async getTopAnime(limit = 10) {
    const response = await jikanClient.get('/top/anime', { params: { limit } });
    const data = response.data?.data || [];

    return data.map((item) => ({
      mal_id: item.mal_id,
      title: item.title,
      image_url: item.images?.jpg?.image_url,
      score: item.score,
      rank: item.rank,
      episodes: item.episodes,
      type: item.type,
    }));
  }
}

module.exports = new AnimeService();
