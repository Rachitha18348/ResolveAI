
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Plus,
    SlidersHorizontal,
    Eye,
    MessageSquare,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Complaints.css";

function formatLabel(value) {
    if (!value) return "Uncategorized";

    return String(value)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function Complaints() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [priority, setPriority] = useState("All");
    const [status, setStatus] = useState("All");

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/complaints");

                setComplaints(response.data.complaints || []);
            } catch (err) {
                console.error("Error fetching complaints:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load complaints. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchComplaints();
    }, []);

    const categories = useMemo(() => {
        const values = complaints
            .map((complaint) => complaint.category)
            .filter(Boolean);

        return [...new Set(values)].sort();
    }, [complaints]);

    const filteredComplaints = complaints.filter((complaint) => {
        const searchText = search.toLowerCase();

        const complaintNumber = (
            complaint.complaint_number || complaint.id || ""
        ).toLowerCase();

        const customerName = (
            complaint.customer_name || complaint.customer || ""
        ).toLowerCase();

        const subject = (complaint.subject || "").toLowerCase();

        const matchesSearch =
            complaintNumber.includes(searchText) ||
            customerName.includes(searchText) ||
            subject.includes(searchText);

        const matchesCategory =
            category === "All" || complaint.category === category;

        const matchesPriority =
            priority === "All" ||
            (complaint.priority || "").toLowerCase() === priority;

        const matchesStatus =
            status === "All" ||
            (complaint.status || "").toLowerCase() === status;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesPriority &&
            matchesStatus
        );
    });

    const countByStatus = (value) =>
        complaints.filter(
            (complaint) =>
                (complaint.status || "").toLowerCase() === value
        ).length;

    return (
        <div className="complaints-page">
            <div className="complaints-heading">
                <div>
                    <p className="page-eyebrow">WORKSPACE</p>
                    <h1>Complaints</h1>
                    <p>Review and manage customer complaints in one place.</p>
                </div>

                <Link to="/complaints/new" className="complaint-create-button">
                    <Plus size={17} />
                    New Complaint
                </Link>
            </div>

            <div className="complaint-summary">
                <div>
                    <span>Total Complaints</span>
                    <strong>{complaints.length}</strong>
                </div>

                <div>
                    <span>Open</span>
                    <strong>{countByStatus("open")}</strong>
                </div>

                <div>
                    <span>In Progress</span>
                    <strong>{countByStatus("in_progress")}</strong>
                </div>

                <div>
                    <span>Resolved</span>
                    <strong>{countByStatus("resolved")}</strong>
                </div>
            </div>

            <div className="complaints-card">
                <div className="complaints-card-heading">
                    <div>
                        <h2>All Complaints</h2>
                        <p>Browse and filter submitted complaints.</p>
                    </div>

                    <span className="complaint-count">
                        {loading
                            ? "Loading..."
                            : `${filteredComplaints.length} results`}
                    </span>
                </div>

                <div className="complaint-filters">
                    <div className="complaint-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search complaints..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <div className="filter-control">
                        <SlidersHorizontal size={16} />

                        <select
                            value={category}
                            onChange={(event) =>
                                setCategory(event.target.value)
                            }
                            aria-label="Filter by category"
                        >
                            <option value="All">All Categories</option>

                            {categories.map((item) => (
                                <option key={item} value={item}>
                                    {formatLabel(item)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <select
                        className="filter-select"
                        value={priority}
                        onChange={(event) => setPriority(event.target.value)}
                        aria-label="Filter by priority"
                    >
                        <option value="All">All Priorities</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>

                    <select
                        className="filter-select"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        aria-label="Filter by status"
                    >
                        <option value="All">All Statuses</option>
                        <option value="submitted">Submitted</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>

                <div className="complaints-table-wrapper">
                    <table className="managed-complaints-table">
                        <thead>
                            <tr>
                                <th>COMPLAINT</th>
                                <th>CUSTOMER</th>
                                <th>CATEGORY</th>
                                <th>PRIORITY</th>
                                <th>STATUS</th>
                                <th>DATE</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan="7" className="empty-complaints">
                                        Loading complaints...
                                    </td>
                                </tr>
                            )}

                            {!loading && error && (
                                <tr>
                                    <td colSpan="7" className="empty-complaints">
                                        <strong>Unable to load complaints</strong>
                                        <span>{error}</span>
                                    </td>
                                </tr>
                            )}

                            {!loading &&
                                !error &&
                                filteredComplaints.map((complaint) => {
                                    const complaintNumber =
                                        complaint.complaint_number ||
                                        complaint.id;

                                    const complaintPriority =
                                        (complaint.priority || "medium").toLowerCase();

                                    const complaintStatus =
                                        (complaint.status || "submitted").toLowerCase();

                                    return (
                                        <tr key={complaint.id}>
                                            <td>
                                                <div className="managed-complaint-id">
                                                    <Link
                                                        to={`/complaints/${complaint.id}`}
                                                        className="complaint-id-link"
                                                    >
                                                        {complaintNumber}
                                                    </Link>

                                                    <span>{complaint.subject}</span>
                                                </div>
                                            </td>

                                            <td>
                                                {complaint.customer_name ||
                                                    complaint.customer ||
                                                    "—"}
                                            </td>

                                            <td>
                                                {formatLabel(complaint.category)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`priority-badge ${complaintPriority}`}
                                                >
                                                    {formatLabel(complaintPriority)}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`status-badge ${complaintStatus.replace(/_/g, "-")}`}
                                                >
                                                    {formatLabel(complaintStatus)}
                                                </span>
                                            </td>

                                            <td>
                                                {formatDate(complaint.created_at)}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/complaints/${complaint.id}`}
                                                    className="complaint-view-button"
                                                    title="View complaint"
                                                    aria-label={`View ${complaintNumber}`}
                                                >
                                                    <Eye size={17} />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}

                            {!loading &&
                                !error &&
                                filteredComplaints.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="empty-complaints"
                                        >
                                            <MessageSquare size={25} />
                                            <strong>No complaints found</strong>
                                            <span>
                                                Try changing your search or filters.
                                            </span>
                                        </td>
                                    </tr>
                                )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Complaints;
