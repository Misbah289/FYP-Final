/**
 * Models Index
 * Loads all models and sets up associations
 */

const { sequelize, Sequelize } = require('../config/database');

// Import models
const User = require('./User')(sequelize, Sequelize.DataTypes);
const Role = require('./Role')(sequelize, Sequelize.DataTypes);
const EmployerProfile = require('./EmployerProfile')(sequelize, Sequelize.DataTypes);
const CandidateProfile = require('./CandidateProfile')(sequelize, Sequelize.DataTypes);
const Job = require('./Job')(sequelize, Sequelize.DataTypes);
const Application = require('./Application')(sequelize, Sequelize.DataTypes);
const Payment = require('./Payment')(sequelize, Sequelize.DataTypes);
const Test = require('./Test')(sequelize, Sequelize.DataTypes);
const TestQuestion = require('./TestQuestion')(sequelize, Sequelize.DataTypes);
const TestAttempt = require('./TestAttempt')(sequelize, Sequelize.DataTypes);
const TestAnswer = require('./TestAnswer')(sequelize, Sequelize.DataTypes);
const ResumeParse = require('./ResumeParse')(sequelize, Sequelize.DataTypes);
const ScreeningResult = require('./ScreeningResult')(sequelize, Sequelize.DataTypes);
const PaymentTransaction = require('./PaymentTransaction')(sequelize, Sequelize.DataTypes);
const ChatConversation = require('./ChatConversation')(sequelize, Sequelize.DataTypes);
const ChatMessage = require('./ChatMessage')(sequelize, Sequelize.DataTypes);

// Define associations

// User associations
User.hasOne(EmployerProfile, {
  foreignKey: 'userId',
  as: 'employerProfile',
  onDelete: 'CASCADE'
});

User.hasOne(CandidateProfile, {
  foreignKey: 'userId',
  as: 'candidateProfile',
  onDelete: 'CASCADE'
});

User.hasMany(Payment, {
  foreignKey: 'userId',
  as: 'payments',
  onDelete: 'CASCADE'
});

// EmployerProfile associations
EmployerProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

EmployerProfile.hasMany(Job, {
  foreignKey: 'employerId',
  as: 'jobs',
  onDelete: 'CASCADE'
});

// CandidateProfile associations
CandidateProfile.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

CandidateProfile.hasMany(Application, {
  foreignKey: 'candidateId',
  as: 'applications',
  onDelete: 'CASCADE'
});

// Job associations
Job.belongsTo(EmployerProfile, {
  foreignKey: 'employerId',
  as: 'employer'
});

Job.hasMany(Application, {
  foreignKey: 'jobId',
  as: 'applications',
  onDelete: 'CASCADE'
});

// Application associations
Application.belongsTo(Job, {
  foreignKey: 'jobId',
  as: 'job'
});

Application.belongsTo(CandidateProfile, {
  foreignKey: 'candidateId',
  as: 'candidate'
});

Application.hasMany(TestAttempt, {
  foreignKey: 'applicationId',
  as: 'testAttempts'
});

Application.hasOne(ResumeParse, {
  foreignKey: 'applicationId',
  as: 'resumeParse'
});

Application.hasOne(ScreeningResult, {
  foreignKey: 'applicationId',
  as: 'screeningResult'
});

// Payment associations
Payment.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Test associations
Test.belongsTo(Job, {
  foreignKey: 'jobId',
  as: 'job'
});

Test.hasMany(TestQuestion, {
  foreignKey: 'testId',
  as: 'questions'
});

Test.hasMany(TestAttempt, {
  foreignKey: 'testId',
  as: 'attempts'
});

// TestQuestion associations
TestQuestion.belongsTo(Test, {
  foreignKey: 'testId',
  as: 'test'
});

TestQuestion.hasMany(TestAnswer, {
  foreignKey: 'questionId',
  as: 'answers'
});

// TestAttempt associations
TestAttempt.belongsTo(Test, {
  foreignKey: 'testId',
  as: 'test'
});

TestAttempt.belongsTo(CandidateProfile, {
  foreignKey: 'candidateId',
  as: 'candidate'
});

TestAttempt.belongsTo(Application, {
  foreignKey: 'applicationId',
  as: 'application'
});

TestAttempt.hasMany(TestAnswer, {
  foreignKey: 'attemptId',
  as: 'answers'
});

// TestAnswer associations
TestAnswer.belongsTo(TestAttempt, {
  foreignKey: 'attemptId',
  as: 'attempt'
});

TestAnswer.belongsTo(TestQuestion, {
  foreignKey: 'questionId',
  as: 'question'
});

// ResumeParse associations
ResumeParse.belongsTo(CandidateProfile, {
  foreignKey: 'candidateId',
  as: 'candidate'
});

ResumeParse.belongsTo(Application, {
  foreignKey: 'applicationId',
  as: 'application'
});

// ScreeningResult associations
ScreeningResult.belongsTo(Application, {
  foreignKey: 'applicationId',
  as: 'application'
});

ScreeningResult.belongsTo(CandidateProfile, {
  foreignKey: 'candidateId',
  as: 'candidate'
});

ScreeningResult.belongsTo(Job, {
  foreignKey: 'jobId',
  as: 'job'
});

// PaymentTransaction associations
PaymentTransaction.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

PaymentTransaction.belongsTo(Job, {
  foreignKey: 'jobId',
  as: 'job'
});

// Chat associations
ChatConversation.belongsTo(User, { foreignKey: 'userId', as: 'user' });
ChatConversation.hasMany(ChatMessage, { foreignKey: 'conversationId', as: 'messages' });
ChatMessage.belongsTo(ChatConversation, { foreignKey: 'conversationId', as: 'conversation' });

const db = {
  sequelize,
  Sequelize,
  User,
  Role,
  EmployerProfile,
  CandidateProfile,
  Job,
  Application,
  Payment,
  Test,
  TestQuestion,
  TestAttempt,
  TestAnswer,
  ResumeParse,
  ScreeningResult,
  PaymentTransaction,
  ChatConversation,
  ChatMessage
};

module.exports = db;

