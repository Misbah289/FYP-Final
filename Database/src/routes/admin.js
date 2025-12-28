const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

// All admin routes require admin role
router.use(verifyToken, requireRole('admin'));

router.get('/users', adminController.getAllUsers);
router.get('/jobs', adminController.getAllJobs);
router.post('/users/:id/deactivate', adminController.deactivateUser);
router.get('/shortlist', adminController.getShortlistedCandidates);

// Configs
router.get('/configs', adminController.getCategoryConfigs);
router.post('/configs', adminController.upsertCategoryConfig);

// Question bank
router.get('/questions', adminController.listQuestions);
router.post('/questions', adminController.createQuestion);
router.put('/questions/:id', adminController.updateQuestion);
router.delete('/questions/:id', adminController.deleteQuestion);

// Resume Management (Admin)
router.get('/resumes', adminController.getAllResumes);
router.get('/resumes/:id', adminController.getResumeById);
router.delete('/resumes/:id', adminController.deleteResume);
router.get('/applications', adminController.getAllApplications);

module.exports = router;

