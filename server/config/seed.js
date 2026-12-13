const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');

const requiredCredentialVariables = [
  'SEED_ADMIN_EMAIL',
  'SEED_ADMIN_PASSWORD',
  'SEED_USER_1_EMAIL',
  'SEED_USER_1_PASSWORD',
  'SEED_USER_2_EMAIL',
  'SEED_USER_2_PASSWORD',
  'SEED_USER_3_EMAIL',
  'SEED_USER_3_PASSWORD',
  'SEED_USER_4_EMAIL',
  'SEED_USER_4_PASSWORD',
];

const seedData = async () => {
  try {
    const missingCredentialVariables = requiredCredentialVariables.filter(
      (name) => !process.env[name] || !process.env[name].trim()
    );
    if (missingCredentialVariables.length > 0) {
      throw new Error(
        `Missing required seed credential environment variables: ${missingCredentialVariables.join(', ')}`
      );
    }

    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_taskflow';
    await mongoose.connect(mongoUri);
    console.log('[Seed] Connected to MongoDB...');

    const existingRecordCounts = await Promise.all(
      [User, Task, Submission, Notification, Activity].map((Model) => Model.countDocuments())
    );
    if (existingRecordCounts.some((count) => count > 0)) {
      throw new Error('Database contains existing records; seeding aborted to protect existing data.');
    }

    // 1. Create Admin
    const admin = await User.create({
      name: 'Admin Manager',
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      role: 'admin',
      status: 'active',
    });

    // 2. Create Users
    const lakshmi = await User.create({
      name: 'Lakshmi Narayanan',
      email: process.env.SEED_USER_1_EMAIL,
      password: process.env.SEED_USER_1_PASSWORD,
      role: 'user',
      status: 'active',
    });

    const alex = await User.create({
      name: 'Alex Rivera',
      email: process.env.SEED_USER_2_EMAIL,
      password: process.env.SEED_USER_2_PASSWORD,
      role: 'user',
      status: 'active',
    });

    const priya = await User.create({
      name: 'Priya Sharma',
      email: process.env.SEED_USER_3_EMAIL,
      password: process.env.SEED_USER_3_PASSWORD,
      role: 'user',
      status: 'active',
    });

    const rahul = await User.create({
      name: 'Rahul Verma',
      email: process.env.SEED_USER_4_EMAIL,
      password: process.env.SEED_USER_4_PASSWORD,
      role: 'user',
      status: 'active',
    });

    console.log('[Seed] Created Admin & 4 Users.');

    // Dates helpers
    const now = new Date();
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const yesterday = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);
    const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const inFiveDays = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
    const pastDueDate = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);

    // 3. Create Sample Tasks across all workflow states

    // Task 1: COMPLETED (Lakshmi)
    const task1 = await Task.create({
      title: 'Database Schema Design & Migration',
      description: 'Design Mongoose schemas for User, Task, Submission, Notification, and Activity models. Write seeding scripts.',
      category: 'Development',
      priority: 'High',
      assignedTo: lakshmi._id,
      assignedBy: admin._id,
      startDate: threeDaysAgo,
      dueDate: yesterday,
      requirements: '1. User roles (admin/user)\n2. Task lifecycle states\n3. Full relational ObjectId fields',
      expectedOutput: 'Functional Mongo models with validation & indexes',
      status: 'COMPLETED',
      progress: 100,
      completedAt: yesterday,
    });

    // Task 1 Submission & Activity
    const sub1 = await Submission.create({
      taskId: task1._id,
      userId: lakshmi._id,
      workSummary: 'Completed database schemas and verified Mongoose model relations.',
      completionNotes: 'All schema validations & indexes tested successfully.',
      submissionNumber: 1,
      reviewStatus: 'APPROVED',
      adminComment: 'Great work! Schemas are well-structured.',
      reviewedBy: admin._id,
      reviewedAt: yesterday,
      submittedAt: twoDaysAgo,
    });

    await Activity.create([
      { taskId: task1._id, userId: admin._id, action: 'TASK_CREATED', description: `Task created and assigned to Lakshmi`, createdAt: threeDaysAgo },
      { taskId: task1._id, userId: lakshmi._id, action: 'TASK_STARTED', description: `Task started by Lakshmi`, createdAt: threeDaysAgo },
      { taskId: task1._id, userId: lakshmi._id, action: 'PROGRESS_UPDATED', description: `Progress updated to 70%`, createdAt: twoDaysAgo },
      { taskId: task1._id, userId: lakshmi._id, action: 'SUBMITTED_FOR_REVIEW', description: `Submitted for review by Lakshmi`, createdAt: twoDaysAgo },
      { taskId: task1._id, userId: admin._id, action: 'SUBMISSION_APPROVED', description: `Submission approved by Admin Manager. Task marked COMPLETED.`, createdAt: yesterday },
    ]);

    // Task 2: AWAITING_REVIEW (Priya)
    const task2 = await Task.create({
      title: 'JWT Authentication & Authorization API',
      description: 'Implement JWT authentication endpoints, bcrypt password hashing, and role-based access control middleware for Express backend.',
      category: 'Development',
      priority: 'Critical',
      assignedTo: priya._id,
      assignedBy: admin._id,
      startDate: twoDaysAgo,
      dueDate: inThreeDays,
      requirements: '1. Register & Login APIs\n2. Bearer token middleware\n3. Admin role check middleware',
      expectedOutput: 'Secure auth REST endpoints with 200 OK responses and proper error handling',
      status: 'AWAITING_REVIEW',
      progress: 100,
    });

    const sub2 = await Submission.create({
      taskId: task2._id,
      userId: priya._id,
      workSummary: 'Implemented JWT auth controller, login/register routes, and auth/admin middlewares.',
      completionNotes: 'Tested with Postman. JWT expires in 7 days as requested.',
      submissionNumber: 1,
      reviewStatus: 'PENDING',
      submittedAt: now,
    });

    await Activity.create([
      { taskId: task2._id, userId: admin._id, action: 'TASK_CREATED', description: `Task created and assigned to Priya`, createdAt: twoDaysAgo },
      { taskId: task2._id, userId: priya._id, action: 'TASK_STARTED', description: `Task started by Priya`, createdAt: twoDaysAgo },
      { taskId: task2._id, userId: priya._id, action: 'PROGRESS_UPDATED', description: `Progress updated to 60%`, createdAt: yesterday },
      { taskId: task2._id, userId: priya._id, action: 'SUBMITTED_FOR_REVIEW', description: `Submitted for review by Priya`, createdAt: now },
    ]);

    // Task 3: REJECTED / Revision Needed (Rahul)
    const task3 = await Task.create({
      title: 'Frontend Auth Forms & Validation',
      description: 'Build responsive Login, User Register, and Admin Login forms in React with proper field validation and toast notifications.',
      category: 'Project',
      priority: 'High',
      assignedTo: rahul._id,
      assignedBy: admin._id,
      startDate: threeDaysAgo,
      dueDate: inThreeDays,
      requirements: '1. Form state handling\n2. Client-side email & password length validation\n3. Redirect on success',
      expectedOutput: 'Clean auth forms with user friendly validation messages',
      status: 'REJECTED',
      progress: 80,
    });

    const sub3 = await Submission.create({
      taskId: task3._id,
      userId: rahul._id,
      workSummary: 'Built Login and Register components with Axios integration.',
      completionNotes: 'Basic styling completed.',
      submissionNumber: 1,
      reviewStatus: 'REJECTED',
      adminComment: 'Login form validation is incomplete. Please add email format regex validation and minimum password length check.',
      reviewedBy: admin._id,
      reviewedAt: yesterday,
      submittedAt: twoDaysAgo,
    });

    await Activity.create([
      { taskId: task3._id, userId: admin._id, action: 'TASK_CREATED', description: `Task created and assigned to Rahul`, createdAt: threeDaysAgo },
      { taskId: task3._id, userId: rahul._id, action: 'TASK_STARTED', description: `Task started by Rahul`, createdAt: threeDaysAgo },
      { taskId: task3._id, userId: rahul._id, action: 'SUBMITTED_FOR_REVIEW', description: `Submitted for review by Rahul`, createdAt: twoDaysAgo },
      { taskId: task3._id, userId: admin._id, action: 'SUBMISSION_REJECTED', description: `Submission rejected by Admin. Reason: "Login form validation is incomplete..."`, createdAt: yesterday },
    ]);

    // Task 4: IN_PROGRESS (Alex)
    const task4 = await Task.create({
      title: 'Task Monitoring & Filter Table Component',
      description: 'Develop full-featured Task Monitoring table for Admin and User views with search, category/priority filters, and sorting.',
      category: 'Development',
      priority: 'Medium',
      assignedTo: alex._id,
      assignedBy: admin._id,
      startDate: yesterday,
      dueDate: inFiveDays,
      requirements: '1. Search filter\n2. Dropdown selectors for priority & status\n3. Sort by due date',
      expectedOutput: 'Interactive data table component in React',
      status: 'IN_PROGRESS',
      progress: 50,
    });

    await Activity.create([
      { taskId: task4._id, userId: admin._id, action: 'TASK_CREATED', description: `Task created and assigned to Alex`, createdAt: yesterday },
      { taskId: task4._id, userId: alex._id, action: 'TASK_STARTED', description: `Task started by Alex`, createdAt: yesterday },
      { taskId: task4._id, userId: alex._id, action: 'PROGRESS_UPDATED', description: `Progress updated to 50%`, createdAt: now },
    ]);

    // Task 5: ASSIGNED (Lakshmi)
    const task5 = await Task.create({
      title: 'Internship Project Documentation & API Specs',
      description: 'Prepare final 1-month MERN internship project documentation including architecture diagram, API endpoints spec, and setup guide.',
      category: 'Documentation',
      priority: 'Medium',
      assignedTo: lakshmi._id,
      assignedBy: admin._id,
      startDate: now,
      dueDate: inFiveDays,
      requirements: '1. Markdown specs\n2. Setup instructions for seed & run commands',
      expectedOutput: 'Comprehensive project documentation artifact',
      status: 'ASSIGNED',
      progress: 0,
    });

    await Activity.create([
      { taskId: task5._id, userId: admin._id, action: 'TASK_CREATED', description: `Task created and assigned to Lakshmi`, createdAt: now },
    ]);

    // Task 6: OVERDUE (Alex)
    const task6 = await Task.create({
      title: 'Unit Tests for REST API Endpoints',
      description: 'Write integration unit tests covering user login, task creation, submission submission, and approval flow.',
      category: 'Testing',
      priority: 'Critical',
      assignedTo: alex._id,
      assignedBy: admin._id,
      startDate: threeDaysAgo,
      dueDate: pastDueDate,
      requirements: '1. Test auth middleware\n2. Test task review state transitions',
      expectedOutput: 'Clean passing automated tests',
      status: 'OVERDUE',
      progress: 25,
    });

    await Activity.create([
      { taskId: task6._id, userId: admin._id, action: 'TASK_CREATED', description: `Task created and assigned to Alex`, createdAt: threeDaysAgo },
      { taskId: task6._id, userId: alex._id, action: 'TASK_STARTED', description: `Task started by Alex`, createdAt: threeDaysAgo },
    ]);

    // 4. Sample Notifications
    await Notification.create([
      {
        userId: admin._id,
        title: 'New Task Submission',
        message: 'Priya Sharma submitted work for task "JWT Authentication & Authorization API".',
        type: 'SUBMISSION_RECEIVED',
        relatedTaskId: task2._id,
        isRead: false,
      },
      {
        userId: lakshmi._id,
        title: 'Task Submission Approved! 🎉',
        message: 'Your work for task "Database Schema Design & Migration" was approved by Admin!',
        type: 'TASK_APPROVED',
        relatedTaskId: task1._id,
        isRead: true,
      },
      {
        userId: rahul._id,
        title: 'Task Submission Needs Revision ⚠️',
        message: 'Your submission for task "Frontend Auth Forms & Validation" needs revision. Reason: "Login form validation is incomplete..."',
        type: 'TASK_REJECTED',
        relatedTaskId: task3._id,
        isRead: false,
      },
      {
        userId: alex._id,
        title: 'Task Overdue Notice',
        message: 'Task "Unit Tests for REST API Endpoints" has passed its due date. Please submit ASAP.',
        type: 'TASK_OVERDUE',
        relatedTaskId: task6._id,
        isRead: false,
      },
      {
        userId: lakshmi._id,
        title: 'New Task Assigned',
        message: 'You have been assigned a new task: "Internship Project Documentation & API Specs".',
        type: 'TASK_ASSIGNED',
        relatedTaskId: task5._id,
        isRead: false,
      },
    ]);

    console.log('[Seed] Seeded tasks, submissions, activities, and notifications successfully!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
