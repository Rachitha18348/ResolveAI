
import pool from "../config/db.js";

// CREATE A NEW COMPLAINT
export const createComplaint = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      subject,
      description,
      orderReference,
      source = "web",
    } = req.body;

    // Validate required fields
    if (
      typeof subject !== "string" ||
      typeof description !== "string" ||
      !subject.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Subject and description are required.",
      });
    }

    if (subject.trim().length > 200) {
      return res.status(400).json({
        success: false,
        message: "Subject cannot exceed 200 characters.",
      });
    }

    if (description.trim().length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 10,000 characters.",
      });
    }

    if (!["web", "voice"].includes(source)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint source.",
      });
    }

    if (
      orderReference !== undefined &&
      orderReference !== null &&
      (typeof orderReference !== "string" ||
        orderReference.trim().length > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Order reference must not exceed 100 characters.",
      });
    }

    // Only customers and admins can submit complaints
    if (!["customer", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to submit complaints.",
      });
    }

    await client.query("BEGIN");

    // Insert complaint
    const complaintResult = await client.query(
      `INSERT INTO complaints (
        customer_id,
        subject,
        description,
        order_reference,
        source
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        req.user.id,
        subject.trim(),
        description.trim(),
        orderReference?.trim() || null,
        source,
      ]
    );

    const complaint = complaintResult.rows[0];

    // Automatically create a ticket
    const ticketResult = await client.query(
      `INSERT INTO tickets (
        complaint_id,
        priority
      )
      VALUES ($1, $2)
      RETURNING *`,
      [complaint.id, complaint.priority]
    );

    // Save the original complaint as the first conversation message
    await client.query(
      `INSERT INTO conversations (
        complaint_id,
        sender_id,
        sender_type,
        message
      )
      VALUES ($1, $2, $3, $4)`,
      [
        complaint.id,
       req.user.id,
req.user.role === "admin" ? "agent" : req.user.role,
complaint.description,
      ]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully.",
      complaint,
      ticket: ticketResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create complaint error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit complaint.",
    });
  } finally {
    client.release();
  }
};

// GET COMPLAINTS
export const getComplaints = async (req, res) => {
  try {
    const { status, priority, search } = req.query;

    const conditions = [];
    const values = [];

    // Customers can only view their own complaints
    if (req.user.role === "customer") {
      values.push(req.user.id);
      conditions.push(`c.customer_id = $${values.length}`);
    }

    // Optional status filter
    if (status) {
      const allowedStatuses = [
        "submitted",
        "under_review",
        "awaiting_customer",
        "resolved",
        "closed",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid complaint status.",
        });
      }

      values.push(status);
      conditions.push(`c.status = $${values.length}`);
    }

    // Optional priority filter
    if (priority) {
      const allowedPriorities = [
        "low",
        "medium",
        "high",
        "urgent",
      ];

      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid complaint priority.",
        });
      }

      values.push(priority);
      conditions.push(`c.priority = $${values.length}`);
    }

    // Optional search
    if (search) {
      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search term is invalid.",
        });
      }

      values.push(`%${search.trim()}%`);

      conditions.push(
        `(c.complaint_number ILIKE $${values.length}
          OR c.subject ILIKE $${values.length})`
      );
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const result = await pool.query(
      `SELECT
        c.*,
        u.full_name AS customer_name,
        u.email AS customer_email,
        t.id AS ticket_id,
        t.ticket_number,
        t.assigned_agent_id,
        t.status AS ticket_status
      FROM complaints c
      JOIN users u ON c.customer_id = u.id
      LEFT JOIN tickets t ON t.complaint_id = c.id
      ${whereClause}
      ORDER BY c.created_at DESC`,
      values
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      complaints: result.rows,
    });
  } catch (error) {
    console.error("Get complaints error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve complaints.",
    });
  }
};


// GET A SINGLE COMPLAINT WITH CONVERSATION HISTORY
export const getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    const isValidId =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    if (!isValidId) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const result = await pool.query(
      `SELECT
        c.*,
        u.full_name AS customer_name,
        u.email AS customer_email,
        t.id AS ticket_id,
        t.ticket_number,
        t.assigned_agent_id,
        t.status AS ticket_status
      FROM complaints c
      JOIN users u ON c.customer_id = u.id
      LEFT JOIN tickets t ON t.complaint_id = c.id
      WHERE c.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const complaint = result.rows[0];

    // Customers can only access their own complaints
    if (
      req.user.role === "customer" &&
      complaint.customer_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this complaint.",
      });
    }

    // Retrieve conversation history
    const conversationResult = await pool.query(
      `SELECT
        c.id,
        c.complaint_id,
        c.sender_id,
        c.sender_type,
        c.message,
        c.created_at,
        u.full_name AS sender_name
      FROM conversations c
      LEFT JOIN users u ON c.sender_id = u.id
      WHERE c.complaint_id = $1
      ORDER BY c.created_at ASC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      complaint,
      conversations: conversationResult.rows,
    });
  } catch (error) {
    console.error("Get complaint details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve complaint details.",
    });
  }
};


// ADD A MESSAGE TO A COMPLAINT
export const addComplaintMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    // Validate complaint ID
    const isValidId =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    if (!isValidId) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    // Validate message
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1 to 5000 characters.",
      });
    }

    // Find complaint
    const complaintResult = await pool.query(
      "SELECT id, customer_id FROM complaints WHERE id = $1",
      [id]
    );

    if (complaintResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const complaint = complaintResult.rows[0];

    // Customers can only message on their own complaints
    if (
      req.user.role === "customer" &&
      complaint.customer_id !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to message on this complaint.",
      });
    }

    // Only customers, agents and admins can send messages
    if (!["customer", "agent", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to send messages.",
      });
    }

    // The conversations table accepts customer, agent, ai and system.
    const senderType =
      req.user.role === "customer" ? "customer" : "agent";

    const result = await pool.query(
      `INSERT INTO conversations (
        complaint_id,
        sender_id,
        sender_type,
        message
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [id, req.user.id, senderType, message.trim()]
    );

    return res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      conversation: result.rows[0],
    });
  } catch (error) {
    console.error("Add complaint message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send message.",
    });
  }
};
