import { Router } from "express";
import { addScore, listScores, ScoreRow } from "./leaderboardStore";

export function createLeaderboardRouter() {
  const router = Router();

  /**
   * GET /api/scores?limit=10
   */
  router.get("/scores", (req, res) => {
    let limit = parseInt(req.query.limit as string) || 10;

    limit = Math.max(1, Math.min(limit, 100));

    const sortedRows = [...listScores()].sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    // 4. Return the sliced result
    res.json(sortedRows.slice(0, limit));
  });

  /**
   * POST /api/scores
   */
  router.post("/scores", (req, res) => {
    const { name, score } = req.body;

   
    const trimmedName = typeof name === "string" ? name.trim() : "";
    if (trimmedName.length < 2 || trimmedName.length > 20) {
      return res.status(400).json({
        error: "Name must be between 2 and 20 characters.",
      });
    }

  
    const scoreNum = Number(score);
    if (!Number.isInteger(scoreNum) || scoreNum < 0 || scoreNum > 9999) {
      return res.status(400).json({
        error: "Score must be an integer between 0 and 9999.",
      });
    }

    const newScore: ScoreRow = {
      id: Math.random().toString(36).slice(2),
      name: trimmedName,
      score: scoreNum,
      createdAt: new Date().toISOString(),
    };

    // 4. Add to store and return the created row
    addScore(newScore);
    res.status(201).json(newScore);
  });
  return router;
}
