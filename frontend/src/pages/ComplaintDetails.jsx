
import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  AlertTriangle,
  Clock,
  User,
  Bot,
  CheckCircle,
  MessageSquare,
  Sparkles,
  Send,
} from "lucide-react";

import api from "../services/api";
import "./ComplaintDetails.css";

function formatLabel(value) {
  if (!value) return "Not specified";

  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ComplaintDetails() {
  const { id } = useParams();

  const [complaint, setComplaint] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");

  const loadComplaint = useCallback(async () => {
    const response = await api.get(`/complaints/${id}`);

    setComplaint(response.data.complaint || response.data);
    setConversations(response.data.conversations || []);
  }, [id]);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        setLoading(true);
        setError("");

        await loadComplaint();
      } catch (err) {
        console.error("Error fetching complaint:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load complaint details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [loadComplaint]);

  const handleSendMessage = async (event) => {
    event.preventDefault();

    if (!message.trim()) {
      setMessageError("Please enter a message.");
      return;
    }

    if (message.trim().length > 5000) {
      setMessageError("Message cannot exceed 5000 characters.");
      return;
    }

    try {
      setSending(true);
      setMessageError("");

      await api.post(`/complaints/${id}/messages`, {
        message: message.trim(),
      });

      setMessage("");
      await loadComplaint();
    } catch (err) {
      console.error("Error sending message:", err);

      setMessageError(
        err.response?.data?.message ||
          "Unable to send your message. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="complaint-details-page">
        <p>Loading complaint details...</p>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="complaint-details-page">
        <div className="details-back">
          <Link to="/complaints">
            <ArrowLeft size={17} />
            Back to Complaints
          </Link>
        </div>

        <section className="details-card">
          <h2>Unable to load complaint</h2>
          <p>{error || "Complaint not found."}</p>
        </section>
      </div>
    );
  }

  const complaintNumber =
    complaint.complaint_number || complaint.id;

  const customerName =
    complaint.customer_name ||
    complaint.full_name ||
    complaint.customer ||
    "Customer";

  const customerEmail =
    complaint.email || complaint.customer_email || "—";

  const complaintStatus = formatLabel(complaint.status);
  const complaintPriority = formatLabel(complaint.priority);

  const ticketNumber =
    complaint.ticket_number ||
    complaint.ticket?.ticket_number ||
    "Not created";

  const assignedAgent =
    complaint.assigned_agent_name ||
    complaint.ticket?.assigned_agent_name ||
    null;

  return (
    <div className="complaint-details-page">
      <div className="details-back">
        <Link to="/complaints">
          <ArrowLeft size={17} />
          Back to Complaints
        </Link>
      </div>

      <div className="details-heading">
        <div>
          <div className="details-id">{complaintNumber}</div>
          <h1>{complaint.subject}</h1>
          <p>Complaint details and AI-assisted review</p>
        </div>

        <span className="details-status">{complaintStatus}</span>
      </div>

      <div className="details-grid">
        <div className="details-main">
          {/* Complaint Information */}
          <section className="details-card">
            <h2>Complaint Information</h2>

            <div className="complaint-info-grid">
              <div>
                <span>Customer</span>
                <strong>{customerName}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{customerEmail}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{formatLabel(complaint.category)}</strong>
              </div>

              <div>
                <span>Order ID</span>
                <strong>{complaint.order_reference || "—"}</strong>
              </div>

              <div>
                <span>Submitted on</span>
                <strong>{formatDate(complaint.created_at)}</strong>
              </div>

              <div>
                <span>Priority</span>
                <strong className="high-priority">
                  <AlertTriangle size={15} />
                  {complaintPriority}
                </strong>
              </div>

              <div>
                <span>Ticket Number</span>
                <strong>{ticketNumber}</strong>
              </div>

              <div>
                <span>Source</span>
                <strong>{formatLabel(complaint.source)}</strong>
              </div>
            </div>

            <div className="complaint-description">
              <h3>Customer's Complaint</h3>
              <p>{complaint.description}</p>
            </div>
          </section>

          {/* Conversation */}
          <section className="details-card conversation-card">
            <div className="section-title-row">
              <div>
                <h2>Conversation</h2>
                <p className="conversation-subtitle">
                  Messages related to this complaint
                </p>
              </div>

              <MessageSquare size={20} />
            </div>

            <div className="conversation-list">
              {conversations.length === 0 ? (
                <p className="empty-conversation">
                  No messages yet. Start the conversation below.
                </p>
              ) : (
                conversations.map((item) => (
                  <div
                    key={item.id}
                    className={`conversation-message ${
                      item.sender_type === "customer"
                        ? "customer-message"
                        : item.sender_type === "system"
                        ? "system-message"
                        : "agent-message"
                    }`}
                  >
                    <div className="conversation-message-heading">
                      <strong>
                        {item.sender_type === "customer"
                          ? item.sender_name || "Customer"
                          : item.sender_type === "ai"
                          ? "ResolveAI"
                          : item.sender_type === "system"
                          ? "System"
                          : item.sender_name || "Support Agent"}
                      </strong>

                      <span>{formatDate(item.created_at)}</span>
                    </div>

                    <p>{item.message}</p>
                  </div>
                ))
              )}
            </div>

            <form
              className="conversation-form"
              onSubmit={handleSendMessage}
            >
              <label htmlFor="complaint-message">
                Write a message
              </label>

              <textarea
                id="complaint-message"
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setMessageError("");
                }}
                placeholder="Type your message here..."
                rows={3}
                maxLength={5000}
                disabled={sending}
              />

              <div className="conversation-form-footer">
                <div>
                  {messageError && (
                    <small className="field-error">
                      {messageError}
                    </small>
                  )}

                  <small className="field-hint">
                    {message.length}/5000 characters
                  </small>
                </div>

                <button
                  type="submit"
                  className="conversation-send-button"
                  disabled={sending || !message.trim()}
                >
                  {sending ? "Sending..." : "Send Message"}
                  {!sending && <Send size={16} />}
                </button>
              </div>
            </form>
          </section>

          {/* AI Analysis */}
          <section className="details-card ai-card">
            <div className="section-title-row">
              <div className="ai-title">
                <div className="ai-icon">
                  <Sparkles size={19} />
                </div>

                <div>
                  <h2>AI Complaint Analysis</h2>
                  <span>AI service integration pending</span>
                </div>
              </div>
            </div>

            <div className="ai-insight">
              <Bot size={18} />
              <p>
                This complaint has not been analyzed by the AI service yet.
                Category, sentiment, urgency, and confidence results will
                appear here after AI integration.
              </p>
            </div>
          </section>

          {/* Suggested Resolution */}
          <section className="details-card">
            <div className="section-title-row">
              <h2>Suggested Resolution</h2>
              <span className="ai-generated-label">
                Pending AI analysis
              </span>
            </div>

            <p className="suggestion-text">
              A resolution recommendation will be generated after the
              complaint is analyzed against the relevant company policies.
            </p>
          </section>

          {/* Draft Response */}
          <section className="details-card">
            <div className="section-title-row">
              <h2>Draft Customer Response</h2>
              <span className="ai-generated-label">
                Pending AI generation
              </span>
            </div>

            <div className="draft-response">
              <MessageSquare size={18} />
              <p>
                An AI-generated response will appear here for the support
                agent to review and edit.
              </p>
            </div>

            <p className="review-note">
              Customer responses will require agent review and approval
              before being sent.
            </p>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="details-sidebar">
          <section className="details-card">
            <h2>Agent Review</h2>

            <div className="assigned-agent">
              <div className="agent-avatar">
                <User size={19} />
              </div>

              <div>
                <strong>{assignedAgent || "Unassigned"}</strong>
                <span>Support agent</span>
              </div>
            </div>

            <div className="review-divider" />

            <div className="review-status">
              <Clock size={17} />

              <div>
                <strong>
                  {assignedAgent
                    ? "Agent assigned"
                    : "Awaiting Assignment"}
                </strong>

                <span>
                  {assignedAgent
                    ? "This complaint has an assigned agent."
                    : "This complaint is waiting for an agent."}
                </span>
              </div>
            </div>

            <button
              className="review-button"
              disabled
              title="Agent review workflow is not connected yet"
            >
              <CheckCircle size={17} />
              Review Recommendation
            </button>
          </section>

          <section className="details-card">
            <h2>Activity</h2>

            <div className="activity-item">
              <span className="activity-dot" />

              <div>
                <strong>Complaint submitted</strong>
                <span>{formatDate(complaint.created_at)}</span>
              </div>
            </div>

            {conversations.length > 1 && (
              <div className="activity-item">
                <span className="activity-dot" />

                <div>
                  <strong>Conversation updated</strong>
                  <span>
                    {formatDate(
                      conversations[conversations.length - 1].created_at
                    )}
                  </span>
                </div>
              </div>
            )}

            <div className="activity-item">
              <span className="activity-dot ai-dot" />

              <div>
                <strong>AI analysis</strong>
                <span>Waiting for AI integration</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default ComplaintDetails;
