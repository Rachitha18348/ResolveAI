
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";
import "./Tickets.css";

const initialTickets = [
  {
    id: "TKT-2041",
    complaintId: "CMP-1024",
    subject: "Order delivered with damaged product",
    customer: "Aarav Sharma",
    priority: "High",
    status: "Open",
    agent: "Unassigned",
    created: "17 Dec 2026",
  },
  {
    id: "TKT-2040",
    complaintId: "CMP-1023",
    subject: "Refund not received",
    customer: "Priya Reddy",
    priority: "Medium",
    status: "In Progress",
    agent: "Sarah Wilson",
    created: "16 Dec 2026",
  },
  {
    id: "TKT-2039",
    complaintId: "CMP-1022",
    subject: "Incorrect item received",
    customer: "Rahul Kumar",
    priority: "High",
    status: "Open",
    agent: "Unassigned",
    created: "16 Dec 2026",
  },
  {
    id: "TKT-2038",
    complaintId: "CMP-1021",
    subject: "Unable to update delivery address",
    customer: "Ananya Rao",
    priority: "Low",
    status: "Resolved",
    agent: "David Miller",
    created: "15 Dec 2026",
  },
  {
    id: "TKT-2037",
    complaintId: "CMP-1020",
    subject: "Payment deducted twice",
    customer: "Vikram Singh",
    priority: "High",
    status: "In Progress",
    agent: "Sarah Wilson",
    created: "15 Dec 2026",
  },
];

function Tickets() {
  const [tickets] = useState(initialTickets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const filteredTickets = tickets.filter((ticket) => {
    const searchMatch =
      ticket.id.toLowerCase().includes(search.toLowerCase()) ||
      ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(search.toLowerCase());

    const statusMatch =
      statusFilter === "All" || ticket.status === statusFilter;

    const priorityMatch =
      priorityFilter === "All" || ticket.priority === priorityFilter;

    return searchMatch && statusMatch && priorityMatch;
  });

  const openCount = tickets.filter((t) => t.status === "Open").length;
  const progressCount = tickets.filter(
    (t) => t.status === "In Progress"
  ).length;
  const resolvedCount = tickets.filter(
    (t) => t.status === "Resolved"
  ).length;

  return (
    <div className="tickets-page">
      <div className="tickets-heading">
        <div>
          <h1>Tickets</h1>
          <p>Track, organize and manage customer support tickets.</p>
        </div>
        <span className="ticket-total">{tickets.length} Total Tickets</span>
      </div>

      <div className="ticket-stats">
        <div className="ticket-stat-card">
          <div className="ticket-stat-icon open-icon">
            <AlertTriangle size={19} />
          </div>
          <div>
            <span>Open Tickets</span>
            <strong>{openCount}</strong>
          </div>
        </div>

        <div className="ticket-stat-card">
          <div className="ticket-stat-icon progress-icon">
            <Clock size={19} />
          </div>
          <div>
            <span>In Progress</span>
            <strong>{progressCount}</strong>
          </div>
        </div>

        <div className="ticket-stat-card">
          <div className="ticket-stat-icon resolved-icon">
            <CheckCircle size={19} />
          </div>
          <div>
            <span>Resolved</span>
            <strong>{resolvedCount}</strong>
          </div>
        </div>
      </div>

      <section className="tickets-table-card">
        <div className="tickets-toolbar">
          <div>
            <h2>All Tickets</h2>
            <p>View and track support requests.</p>
          </div>

          <div className="tickets-filters">
            <div className="ticket-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search tickets..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="tickets-table-wrapper">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Subject</th>
                <th>Customer</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned Agent</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.length > 0 ? (
                filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="ticket-id">{ticket.id}</td>
                    <td>
                      <div className="ticket-subject">
                        {ticket.subject}
                        <span>{ticket.complaintId}</span>
                      </div>
                    </td>
                    <td>{ticket.customer}</td>
                    <td>
                      <span
                        className={`ticket-priority ${ticket.priority.toLowerCase()}`}
                      >
                        {ticket.priority}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`ticket-status ${ticket.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {ticket.status}
                      </span>
                    </td>
                    <td>{ticket.agent}</td>
                    <td>{ticket.created}</td>
                    <td>
                      <Link
                        to={`/complaints/${ticket.complaintId}`}
                        className="ticket-view-link"
                        title="View related complaint"
                      >
                        <ArrowUpRight size={17} />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="tickets-empty">
                    No tickets match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="tickets-footer">
          <span>
            Showing {filteredTickets.length} of {tickets.length} tickets
          </span>
          <span>
            <Filter size={14} /> Sample data
          </span>
        </div>
      </section>
    </div>
  );
}

export default Tickets;
