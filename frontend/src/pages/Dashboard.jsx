import { Link } from "react-router-dom";
import {
    MessageSquare,
    Clock,
    CheckCircle2,
    AlertTriangle,
    ArrowUpRight,
    ArrowRight,
    MoreHorizontal,
    Plus,
} from "lucide-react";
import "./Dashboard.css";

const stats = [
    {
        title: "Total Complaints",
        value: "1,284",
        change: "+12.5%",
        description: "vs. last month",
        icon: MessageSquare,
        color: "purple",
    },
    {
        title: "Pending Tickets",
        value: "186",
        change: "+8.2%",
        description: "vs. last month",
        icon: Clock,
        color: "orange",
    },
    {
        title: "Resolved Complaints",
        value: "1,042",
        change: "+18.4%",
        description: "vs. last month",
        icon: CheckCircle2,
        color: "green",
    },
    {
        title: "High Priority",
        value: "24",
        change: "-5.3%",
        description: "vs. last month",
        icon: AlertTriangle,
        color: "red",
    },
];

const complaints = [
    {
        id: "CMP-1024",
        customer: "Ananya Sharma",
        subject: "Payment deducted but order not confirmed",
        category: "Payment",
        priority: "High",
        status: "Open",
        date: "17 Dec 2026",
    },
    {
        id: "CMP-1023",
        customer: "Rahul Verma",
        subject: "Unable to access my account",
        category: "Account",
        priority: "Medium",
        status: "In Progress",
        date: "17 Dec 2026",
    },
    {
        id: "CMP-1022",
        customer: "Priya Reddy",
        subject: "Received damaged product",
        category: "Product",
        priority: "High",
        status: "Open",
        date: "16 Dec 2026",
    },
    {
        id: "CMP-1021",
        customer: "Arjun Kumar",
        subject: "Refund has not been processed",
        category: "Refund",
        priority: "Low",
        status: "Resolved",
        date: "16 Dec 2026",
    },
    {
        id: "CMP-1020",
        customer: "Sneha Patel",
        subject: "Delivery delayed beyond expected date",
        category: "Delivery",
        priority: "Medium",
        status: "In Progress",
        date: "15 Dec 2026",
    },
];

function Dashboard() {
    return (
        <div className="dashboard">
            <div className="dashboard-heading">
                <div>
                    <p className="welcome-text">OVERVIEW</p>
                    <h1>Dashboard</h1>
                    <p className="heading-description">
                        Monitor complaints, track resolutions, and manage customer support.
                    </p>
                </div>

                <div className="dashboard-actions">
                    <button className="date-button">
                        Last 30 days <ArrowUpRight size={16} />
                    </button>

                    <Link to="/complaints/new" className="new-complaint-button">
                        <Plus size={17} />
                        New Complaint
                    </Link>
                </div>
            </div>

            <div className="stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div className="stat-card" key={stat.title}>
                            <div className="stat-top">
                                <div className={`stat-icon ${stat.color}`}>
                                    <Icon size={21} />
                                </div>
                                <button className="more-button" aria-label={`More options for ${stat.title}`}>
                                    <MoreHorizontal size={20} />
                                </button>
                            </div>

                            <p className="stat-title">{stat.title}</p>
                            <h2>{stat.value}</h2>

                            <div className="stat-footer">
                                <span className={`stat-change ${stat.change.startsWith("-") ? "negative" : ""}`}>
                                    {stat.change}
                                </span>
                                <span>{stat.description}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="dashboard-section">
                <div className="section-heading">
                    <div>
                        <h2>Recent Complaints</h2>
                        <p>Latest customer complaints received by the support team.</p>
                    </div>

                    <button className="view-all-button">
                        View all <ArrowRight size={16} />
                    </button>
                </div>

                <div className="table-container">
                    <table className="complaints-table">
                        <thead>
                            <tr>
                                <th>COMPLAINT ID</th>
                                <th>CUSTOMER</th>
                                <th>SUBJECT</th>
                                <th>PRIORITY</th>
                                <th>STATUS</th>
                                <th>DATE</th>
                            </tr>
                        </thead>

                        <tbody>
                            {complaints.map((complaint) => (
                                <tr key={complaint.id}>
                                    <td className="complaint-id">{complaint.id}</td>
                                    <td>{complaint.customer}</td>
                                    <td>
                                        <div className="complaint-subject">
                                            <strong>{complaint.subject}</strong>
                                            <small>{complaint.category}</small>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`priority-badge ${complaint.priority.toLowerCase()}`}>
                                            {complaint.priority}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${complaint.status.toLowerCase().replace(" ", "-")}`}>
                                            {complaint.status}
                                        </span>
                                    </td>
                                    <td className="date-cell">{complaint.date}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <p className="demo-note">
                <span /> Demonstration data — live complaint data will be connected later.
            </p>
        </div>
    );
}

export default Dashboard;
