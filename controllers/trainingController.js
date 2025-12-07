const Training = require("../models/Training");
const PDFDocument = require("pdfkit");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;
const fs = require("fs");

// Create training record
const createTraining = async (req, res) => {
  try {
    const file = req.file;
    const data = req.body;

    const newTraining = await Training.create({
      studentName: data.studentName,
      studentId: data.studentId,
      level: data.level,
      faculty: data.faculty,
      phone: data.phone,
      email: data.email,
      gender: data.gender,
      startDate: data.startDate,
      endDate: data.endDate,
      duration: data.duration,
      entity: data.entity,
      trainingType: data.trainingType,
      location: data.location,
      hours: parseInt(data.hours) || 0,
      certificateUrl: file ? file.path : "",
      certificateType: file ? file.mimetype : "",
      isValid: data.isValid
    });

    res.json({ message: "Training record created successfully", data: newTraining });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all trainings with search & pagination
const getAllTrainings = async (req, res) => {
  try {
    let { search, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    const skip = (page - 1) * limit;

    let query = {};
    if (search && search.trim() !== "") {
      query = {
        $or: [
          { studentName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { studentId: { $regex: search, $options: "i" } },
          { faculty: { $regex: search, $options: "i" } },
          { isValid: { $regex: search, $options: "i" } }
        ]
      };
    }

    const total = await Training.countDocuments(query);
    const trainings = await Training.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ 
      total, 
      page, 
      limit, 
      totalPages: Math.ceil(total / limit),
      trainings 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single training
const getTraining = async (req, res) => {
  try {
    const training = await Training.findById(req.params.id);
    if (!training) return res.status(404).json({ error: "Training not found" });
    res.json(training);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update training
const updateTraining = async (req, res) => {
  try {
    const file = req.file;
    const data = req.body;
    const training = await Training.findById(req.params.id);

    if (!training) return res.status(404).json({ error: "Training not found" });

    // Update fields
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined) {
        training[key] = key === 'hours' ? parseInt(data[key]) || 0 : data[key];
      }
    });

    if (file) {
      training.certificateUrl = file.path;
      training.certificateType = file.mimetype;
    }

    await training.save();
    res.json({ message: "Training updated successfully", data: training });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete training
const deleteTraining = async (req, res) => {
  try {
    const training = await Training.findByIdAndDelete(req.params.id);
    if (!training) return res.status(404).json({ error: "Training not found" });
    res.json({ message: "Training deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Export to CSV
const exportCSV = async (req, res) => {
  try {
    const trainings = await Training.find({}).sort({ createdAt: -1 });
    
    const csvWriter = createCsvWriter({
      path: "trainings_export.csv",
      header: [
        { id: "studentName", title: "Student Name" },
        { id: "studentId", title: "Student ID" },
        { id: "level", title: "Level" },
        { id: "faculty", title: "Faculty" },
        { id: "email", title: "Email" },
        { id: "phone", title: "Phone" },
        { id: "gender", title: "Gender" },
        { id: "startDate", title: "Start Date" },
        { id: "endDate", title: "End Date" },
        { id: "duration", title: "Duration" },
        { id: "entity", title: "Training Entity" },
        { id: "trainingType", title: "Training Type" },
        { id: "location", title: "Location" },
        { id: "hours", title: "Hours" },
        { id: "isValid", title: "Is Valid" },
        { id: "createdAt", title: "Created At" }
      ]
    });

    await csvWriter.writeRecords(trainings);
    res.download("trainings_export.csv", () => {
      // Clean up file after download
      try {
        fs.unlinkSync("trainings_export.csv");
      } catch (err) {
        console.error("Error deleting CSV file:", err);
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Export to PDF
const exportPDF = async (req, res) => {
  try {
    const trainings = await Training.find({}).sort({ createdAt: -1 });
    
    const doc = new PDFDocument();
    const filename = `trainings_export_${Date.now()}.pdf`;
    
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/pdf');
    
    doc.pipe(res);

    // Add title
    doc.fontSize(20).text('Training Records Export', { align: 'center' });
    doc.moveDown();

    // Add each training record
    trainings.forEach((training, index) => {
      if (index > 0) doc.addPage();
      
      doc.fontSize(16).text(`Record ${index + 1}`, { underline: true });
      doc.moveDown(0.5);
      
      doc.fontSize(12)
        .text(`Student Name: ${training.studentName}`)
        .text(`Student ID: ${training.studentId}`)
        .text(`Faculty: ${training.faculty}`)
        .text(`Email: ${training.email}`)
        .text(`Phone: ${training.phone}`)
        .text(`Gender: ${training.gender}`)
        .text(`Start Date: ${training.startDate}`)
        .text(`End Date: ${training.endDate}`)
        .text(`Duration: ${training.duration}`)
        .text(`Training Entity: ${training.entity}`)
        .text(`Training Type: ${training.trainingType}`)
        .text(`Location: ${training.location}`)
        .text(`Hours: ${training.hours}`)
        .text(`Valid: ${training.isValid}`)
        .text(`Certificate: ${training.certificateUrl || 'None'}`);
      
      doc.moveDown();
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createTraining,
  getAllTrainings,
  getTraining,
  updateTraining,
  deleteTraining,
  exportCSV,
  exportPDF
};