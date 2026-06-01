const { UserProfile, Nutrition } = require("../models");

module.exports = {
  async getRecommendations(req, res) {
    try {
      const profile = await UserProfile.findOne({ user: req.user._id });
      const recentNutrition = await Nutrition.find({ user: req.user._id }).sort({ date: -1 }).limit(7);

      let recommendations = [];

      if (!profile) {
        return res.json(["Update your profile goals to receive recommendations!"]);
      }

      // Simple rule-based logic
      const goals = (profile.goals || "").toLowerCase();
      
      if (goals.includes("weight loss") || goals.includes("lose weight")) {
        recommendations.push("Maintain a caloric deficit. Aim for 300-500 calories below maintenance.");
        recommendations.push("Increase protein intake to preserve muscle mass while losing weight.");
      } else if (goals.includes("muscle") || goals.includes("gain")) {
        recommendations.push("Ensure you are in a caloric surplus (+300-500 calories).");
        recommendations.push("Focus on progressive overload in your resistance training.");
      } else {
        recommendations.push("Stay hydrated and maintain a balanced diet with whole foods.");
      }

      // Analyze recent nutrition if exists
      if (recentNutrition.length > 0) {
        const totalProtein = recentNutrition.reduce((sum, item) => sum + (item.protein || 0), 0);
        const avgProtein = totalProtein / recentNutrition.length;

        if (avgProtein < 50) {
          recommendations.push("Your recent protein intake looks low. Try incorporating more lean meats, beans, or protein shakes.");
        }
      } else {
        recommendations.push("Log your meals to get personalized nutrition insights.");
      }

      res.json(recommendations);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
