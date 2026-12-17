
import express from "express";

import {
  createComplaint,
  getComplaints,
  getComplaintById,
  addComplaintMessage,
} from "../controllers/complaint.controller.js";

import { authenticateUser } from "../middleware/auth.middleware.js";

const router = express.Router();

// All complaint routes require authentication
router.use(authenticateUser);

// Create a complaint
router.post("/", createComplaint);

// Get all complaints
router.get("/", getComplaints);

// Get one complaint
router.get("/:id", getComplaintById);

// Add a message to a complaint
router.post("/:id/messages", addComplaintMessage);

export default router;
