const express = require("express");
const {
  createTraining,
  getAllTrainings,
  getTraining,
  updateTraining,
  deleteTraining,
  exportCSV,
  exportPDF
} = require("../controllers/trainingController");
const { uploader } = require("../config/cloudinary");

const router = express.Router();

router.post("/", uploader.single("certificate"), createTraining);
router.get("/", getAllTrainings);
router.get("/:id", getTraining);
router.put("/:id", uploader.single("certificate"), updateTraining);
router.delete("/:id", deleteTraining);
router.get("/export/csv", exportCSV);
router.get("/export/pdf", exportPDF);

module.exports = router;
