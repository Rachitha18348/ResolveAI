
import { useState } from "react";
import {
  ArrowLeft,
  Send,
  Paperclip,
  FileText,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./SubmitComplaint.css";

function SubmitComplaint() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    subject: "",
    category: "",
    orderId: "",
    description: "",
    priority: "Medium",
  });

  const [attachment, setAttachment] = useState(null);
  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setApiError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!formData.subject.trim()) {
      newErrors.subject = "Please enter a complaint subject.";
    } else if (formData.subject.trim().length > 200) {
      newErrors.subject = "Subject cannot exceed 200 characters.";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category.";
    }

    if (formData.orderId.trim().length > 100) {
      newErrors.orderId = "Order reference cannot exceed 100 characters.";
    }

    if (formData.description.trim().length < 20) {
      newErrors.description =
        "Please provide at least 20 characters of detail.";
    } else if (formData.description.trim().length > 10000) {
      newErrors.description =
        "Description cannot exceed 10,000 characters.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setApiError("");

    try {
      const response = await api.post("/complaints", {
        subject: formData.subject.trim(),
        description: formData.description.trim(),
        orderReference: formData.orderId.trim() || null,
        source: "web",
      });

      if (!response.data.success || !response.data.complaint) {
        throw new Error(
          response.data.message || "Unable to submit your complaint."
        );
      }

      setSubmittedComplaint({
        complaint: response.data.complaint,
        ticket: response.data.ticket,
      });
    } catch (error) {
      console.error("Complaint submission error:", error);

      setApiError(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedComplaint) {
    const { complaint, ticket } = submittedComplaint;

    return (
      <div className="submission-success">
        <div className="success-icon">
          <CheckCircle2 size={38} />
        </div>

        <h1>Complaint submitted!</h1>

        <p>
          Your complaint has been successfully recorded. A support ticket
          has also been created for your complaint.
        </p>

        <div className="success-reference">
          <span>Complaint Reference</span>
          <strong>{complaint.complaint_number}</strong>
          <span>Support Ticket</span>
          <strong>{ticket?.ticket_number || "Created successfully"}</strong>
        </div>

        <button
          type="button"
          className="success-home-button"
          onClick={() => navigate(`/complaints/${complaint.id}`)}
        >
          View Complaint Details
        </button>

        <button
          type="button"
          className="success-home-button"
          onClick={() => navigate("/complaints")}
        >
          View All Complaints
        </button>
      </div>
    );
  }

  return (
    <div className="submit-page">
      <div className="submit-heading">
        <div>
          <Link to="/" className="back-link">
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1>Submit a Complaint</h1>

          <p>
            Tell us what happened. Our support team will review your complaint.
          </p>
        </div>
      </div>

      <div className="form-card">
        <div className="form-card-heading">
          <div className="form-heading-icon">
            <FileText size={21} />
          </div>

          <div>
            <h2>Complaint Details</h2>
            <p>Fields marked with * are required.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="subject">
              Complaint Subject <span>*</span>
            </label>

            <input
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Briefly describe your issue"
              maxLength={200}
              disabled={submitting}
            />

            {errors.subject && (
              <small className="field-error">{errors.subject}</small>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">
                Complaint Category <span>*</span>
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="">Select a category</option>
                <option value="Payment">Payment Issue</option>
                <option value="Refund">Refund</option>
                <option value="Delivery">Delivery</option>
                <option value="Product">Product Issue</option>
                <option value="Account">Account Access</option>
                <option value="Technical">Technical Support</option>
                <option value="Other">Other</option>
              </select>

              {errors.category && (
                <small className="field-error">{errors.category}</small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="orderId">Order / Reference ID</label>

              <input
                id="orderId"
                name="orderId"
                value={formData.orderId}
                onChange={handleChange}
                placeholder="e.g. ORD-10245"
                maxLength={100}
                disabled={submitting}
              />

              {errors.orderId && (
                <small className="field-error">{errors.orderId}</small>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="priority">Your perceived urgency</label>

            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              disabled={submitting}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <small className="field-hint">
              The AI service will independently assess the complaint priority.
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Describe Your Complaint <span>*</span>
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Explain what happened, when it happened, and how it affected you..."
              rows={6}
              maxLength={10000}
              disabled={submitting}
            />

            <div className="textarea-footer">
              {errors.description ? (
                <small className="field-error">{errors.description}</small>
              ) : (
                <small className="field-hint">
                  Minimum 20 characters.
                </small>
              )}

              <small className="character-count">
                {formData.description.length} characters
              </small>
            </div>
          </div>

          <div className="form-group">
            <label>Supporting Attachment</label>

            <label className="attachment-box" htmlFor="attachment">
              <Paperclip size={20} />

              <span>
                <strong>
                  {attachment ? attachment.name : "Attach a file"}
                </strong>
                <small>Optional · PDF, PNG, JPG · Maximum 5 MB</small>
              </span>

              <input
                id="attachment"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                disabled={submitting}
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (!file) return;

                  const allowedTypes = [
                    "application/pdf",
                    "image/png",
                    "image/jpeg",
                  ];

                  if (file.size > 5 * 1024 * 1024) {
                    setErrors((previous) => ({
                      ...previous,
                      attachment: "File size must not exceed 5 MB.",
                    }));
                    event.target.value = "";
                    return;
                  }

                  if (!allowedTypes.includes(file.type)) {
                    setErrors((previous) => ({
                      ...previous,
                      attachment: "Only PDF, PNG and JPG files are allowed.",
                    }));
                    event.target.value = "";
                    return;
                  }

                  setErrors((previous) => ({
                    ...previous,
                    attachment: "",
                  }));

                  setAttachment(file);
                }}
              />
            </label>

            {errors.attachment && (
              <small className="field-error">{errors.attachment}</small>
            )}

            <small className="field-hint">
              File storage is not connected yet. Attachments are not uploaded.
            </small>
          </div>

          {apiError && (
            <div className="form-notice">
              <AlertCircle size={17} />
              <p>{apiError}</p>
            </div>
          )}

          <div className="form-notice">
            <AlertCircle size={17} />
            <p>
              Please avoid including passwords or sensitive payment
              credentials in your complaint.
            </p>
          </div>

          <div className="form-actions">
            <Link to="/" className="cancel-button">
              Cancel
            </Link>

            <button
              type="submit"
              className="submit-button"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Complaint"}
              {!submitting && <Send size={16} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SubmitComplaint;
