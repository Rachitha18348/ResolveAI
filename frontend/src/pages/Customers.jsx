
import { useState } from "react";
import {
  Search,
  Users,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Eye,
} from "lucide-react";
import "./Customers.css";

const initialCustomers = [
  {
    id: "CUS-1001",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    phone: "+91 9876543210",
    complaints: 4,
    resolved: 3,
    status: "Active",
    joined: "12 Aug 2026",
  },
  {
    id: "CUS-1002",
    name: "Priya Reddy",
    email: "priya.reddy@example.com",
    phone: "+91 9876543211",
    complaints: 3,
    resolved: 2,
    status: "Active",
    joined: "18 Sep 2026",
  },
  {
    id: "CUS-1003",
    name: "Rahul Kumar",
    email: "rahul.kumar@example.com",
    phone: "+91 9876543212",
    complaints: 2,
    resolved: 1,
    status: "Active",
    joined: "05 Oct 2026",
  },
  {
    id: "CUS-1004",
    name: "Ananya Rao",
    email: "ananya.rao@example.com",
    phone: "+91 9876543213",
    complaints: 5,
    resolved: 5,
    status: "Active",
    joined: "22 Jul 2026",
  },
  {
    id: "CUS-1005",
    name: "Vikram Singh",
    email: "vikram.singh@example.com",
    phone: "+91 9876543214",
    complaints: 3,
    resolved: 1,
    status: "Active",
    joined: "14 Nov 2026",
  },
];

function Customers() {
  const [customers] = useState(initialCustomers);
  const [search, setSearch] = useState("");

  const filteredCustomers = customers.filter((customer) =>
    [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
    ].some((value) => value.toLowerCase().includes(search.toLowerCase()))
  );

  const totalComplaints = customers.reduce(
    (total, customer) => total + customer.complaints,
    0
  );

  const totalResolved = customers.reduce(
    (total, customer) => total + customer.resolved,
    0
  );

  return (
    <div className="customers-page">
      <div className="customers-heading">
        <div>
          <h1>Customers</h1>
          <p>View customer profiles and their support history.</p>
        </div>
        <span className="customer-count">
          {customers.length} Sample Customers
        </span>
      </div>

      <div className="customer-stats">
        <div className="customer-stat-card">
          <div className="customer-stat-icon">
            <Users size={20} />
          </div>
          <div>
            <span>Total Customers</span>
            <strong>{customers.length}</strong>
          </div>
        </div>

        <div className="customer-stat-card">
          <div className="customer-stat-icon complaints-icon">
            <MessageSquare size={20} />
          </div>
          <div>
            <span>Total Complaints</span>
            <strong>{totalComplaints}</strong>
          </div>
        </div>

        <div className="customer-stat-card">
          <div className="customer-stat-icon resolved-customer-icon">
            <CheckCircle size={20} />
          </div>
          <div>
            <span>Resolved Complaints</span>
            <strong>{totalResolved}</strong>
          </div>
        </div>
      </div>

      <section className="customers-table-card">
        <div className="customers-toolbar">
          <div>
            <h2>Customer Directory</h2>
            <p>Customer information and complaint activity.</p>
          </div>

          <div className="customer-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="customers-table-wrapper">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Customer ID</th>
                <th>Phone</th>
                <th>Complaints</th>
                <th>Resolved</th>
                <th>Joined</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-profile">
                        <div className="customer-avatar">
                          {customer.name.charAt(0)}
                        </div>
                        <div>
                          <strong>{customer.name}</strong>
                          <span>{customer.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{customer.id}</td>
                    <td>{customer.phone}</td>
                    <td>{customer.complaints}</td>
                    <td>{customer.resolved}</td>
                    <td>{customer.joined}</td>
                    <td>
                      <span className="customer-active-status">
                        {customer.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="customers-empty">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="customers-footer">
          <span>
            Showing {filteredCustomers.length} of {customers.length} customers
          </span>
          <span>
            <AlertCircle size={14} /> Demonstration data
          </span>
        </div>
      </section>
    </div>
  );
}

export default Customers;
