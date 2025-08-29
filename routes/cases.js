// routes/cases.js
const express = require('express');
const Case = require('../models/Case');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Get all cases for logged-in lawyer
router.get('/', auth, async (req, res) => {
  try {
    const { status, caseType, priority, page = 1, limit = 10 } = req.query;
    
    let filter = { lawyer: req.user._id };
    
    if (status) filter.status = status;
    if (caseType) filter.caseType = caseType;
    if (priority) filter.priority = priority;

    const cases = await Case.find(filter)
      .populate('lawyer', 'name email')
      .sort({ nextHearingDate: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Case.countDocuments(filter);

    res.json({
      cases,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get cases error:', error);
    res.status(500).json({ message: 'Server error while fetching cases' });
  }
});

// Get single case
router.get('/:id', auth, async (req, res) => {
  try {
    const case_ = await Case.findOne({
      _id: req.params.id,
      lawyer: req.user._id
    }).populate('lawyer', 'name email');

    if (!case_) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json(case_);
  } catch (error) {
    console.error('Get case error:', error);
    res.status(500).json({ message: 'Server error while fetching case' });
  }
});

// Create new case
router.post('/', auth, async (req, res) => {
  try {
    const caseData = {
      ...req.body,
      lawyer: req.user._id
    };

    const newCase = new Case(caseData);
    await newCase.save();

    const populatedCase = await Case.findById(newCase._id)
      .populate('lawyer', 'name email');

    res.status(201).json({
      message: 'Case created successfully',
      case: populatedCase
    });
  } catch (error) {
    console.error('Create case error:', error);
    res.status(500).json({ message: 'Server error while creating case' });
  }
});

// Update case
router.put('/:id', auth, async (req, res) => {
  try {
    const case_ = await Case.findOneAndUpdate(
      { _id: req.params.id, lawyer: req.user._id },
      req.body,
      { new: true, runValidators: true }
    ).populate('lawyer', 'name email');

    if (!case_) {
      return res.status(404).json({ message: 'Case not found' });
    }

    res.json({
      message: 'Case updated successfully',
      case: case_
    });
  } catch (error) {
    console.error('Update case error:', error);
    res.status(500).json({ message: 'Server error while updating case' });
  }
});

// Delete case
router.delete('/:id', auth, async (req, res) => {
  try {
    const case_ = await Case.findOneAndDelete({
      _id: req.params.id,
      lawyer: req.user._id
    });

    if (!case_) {
      return res.status(404).json({ message: 'Case not found' });
    }

    // Delete associated documents
    if (case_.documents && case_.documents.length > 0) {
      case_.documents.forEach(doc => {
        const filePath = path.join(__dirname, '..', doc.path);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }

    res.json({ message: 'Case deleted successfully' });
  } catch (error) {
    console.error('Delete case error:', error);
    res.status(500).json({ message: 'Server error while deleting case' });
  }
});

// Upload document to case
router.post('/:id/documents', auth, upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const case_ = await Case.findOne({
      _id: req.params.id,
      lawyer: req.user._id
    });

    if (!case_) {
      // Delete uploaded file if case not found
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Case not found' });
    }

    const document = {
      name: req.file.originalname,
      path: req.file.path,
      size: req.file.size
    };

    case_.documents.push(document);
    await case_.save();

    res.json({
      message: 'Document uploaded successfully',
      document: case_.documents[case_.documents.length - 1]
    });
  } catch (error) {
    console.error('Upload document error:', error);
    // Clean up file if error occurs
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Server error while uploading document' });
  }
});

// Delete document from case
router.delete('/:caseId/documents/:docId', auth, async (req, res) => {
  try {
    const case_ = await Case.findOne({
      _id: req.params.caseId,
      lawyer: req.user._id
    });

    if (!case_) {
      return res.status(404).json({ message: 'Case not found' });
    }

    const documentIndex = case_.documents.findIndex(
      doc => doc._id.toString() === req.params.docId
    );

    if (documentIndex === -1) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const document = case_.documents[documentIndex];
    
    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', document.path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove from database
    case_.documents.splice(documentIndex, 1);
    await case_.save();

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ message: 'Server error while deleting document' });
  }
});

// Get cases for calendar view
router.get('/calendar/events', auth, async (req, res) => {
  try {
    const { start, end } = req.query;
    
    let filter = { lawyer: req.user._id };
    
    if (start && end) {
      filter.nextHearingDate = {
        $gte: new Date(start),
        $lte: new Date(end)
      };
    }

    const cases = await Case.find(filter)
      .select('title nextHearingDate nextHearingTime status priority caseType clientName')
      .sort({ nextHearingDate: 1 });

    const events = cases.map(case_ => ({
      id: case_._id,
      title: case_.title,
      start: case_.nextHearingDate,
      time: case_.nextHearingTime,
      status: case_.status,
      priority: case_.priority,
      caseType: case_.caseType,
      clientName: case_.clientName
    }));

    res.json(events);
  } catch (error) {
    console.error('Get calendar events error:', error);
    res.status(500).json({ message: 'Server error while fetching calendar events' });
  }
});

module.exports = router;
