const API_BASE_URL = 'http://localhost:5000/api';

export const apiService = {
  async createGame(role, config) {
    try {
      const response = await fetch(`${API_BASE_URL}/games`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, config })
      });
      if (!response.ok) throw new Error('Network response was not ok');
      return await response.json();
    } catch (error) {
      console.error("API Service Error (createGame):", error);
      throw error;
    }
  },


  async saveGameStep(gameId, week, data) {
    try {
      const response = await fetch(`${API_BASE_URL}/games/${gameId}/steps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ week, data })
      });
      return await response.json();
    } catch (error) {
      console.error("API Service Error (saveGameStep):", error);
    }
  },

  async getAllGames() {
    try {
      const response = await fetch(`${API_BASE_URL}/games`);
      return await response.json();
    } catch (error) {
      console.error("API Service Error (getAllGames):", error);
      return [];
    }
  },

  async getGameById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/games/${id}`);
      return await response.json();
    } catch (error) {
      console.error("API Service Error (getGameById):", error);
      return null;
    }
  },

  async deleteGame(id) {
  const response = await fetch(`http://localhost:5000/api/games/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to issue delete statement to server.');
  return await response.json();
}
};