const { TrainerProfile } = require("../models");
const path = require("path");
const fs = require("fs");

module.exports = {
  async uploadDocument(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const fileUrl = "/uploads/" + req.file.filename;
      const trainerProfile = await TrainerProfile.findOneAndUpdate(
        { user: req.user._id },
        { $push: { certifications: fileUrl } },
        { new: true }
      );
      if (!trainerProfile) {
        return res.status(404).json({ message: "Trainer profile not found" });
      }
      res.json({ message: "Document uploaded", fileUrl, certifications: trainerProfile.certifications });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getDocuments(req, res) {
    try {
      const trainerProfile = await TrainerProfile.findOne({ user: req.user._id });
      if (!trainerProfile) {
        return res.status(404).json({ message: "Trainer profile not found" });
      }
      res.json({ certifications: trainerProfile.certifications });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async deleteDocument(req, res) {
    try {
      const { fileName } = req.params;
      const trainerProfile = await TrainerProfile.findOne({ user: req.user._id });
      if (!trainerProfile) {
        return res.status(404).json({ message: "Trainer profile not found" });
      }
      const fileUrl = "/uploads/" + fileName;
      trainerProfile.certifications = trainerProfile.certifications.filter(c => c !== fileUrl);
      await trainerProfile.save();
      const filePath = path.join(__dirname, "../../uploads", fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      res.json({ message: "Document deleted", certifications: trainerProfile.certifications });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
