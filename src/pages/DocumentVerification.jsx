import { useState, useEffect } from "react";
import axios from "axios";
import "./DocumentVerification.css";

function DocumentVerification() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // ================= FETCH STUDENTS =================
  const fetchStudents = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        "http://localhost:5000/api/admin/document-verification"
      );

      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("FETCH ERROR:", error);
      alert("Failed to load students");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // ================= UPDATE STATUS =================
  const handleStatusUpdate = async (id, status) => {
    try {
      setUpdatingId(id);

      const res = await axios.put(
        `http://localhost:5000/api/admin/document-status/${id}`,
        { status }
      );

      if (res.data?.success) {
        alert(`Student ${status} and email sent successfully`);
        fetchStudents();
      } else {
        alert(res.data?.message || "Update failed");
      }
    } catch (error) {
      console.error("UPDATE ERROR:", error);
      alert(
        error.response?.data?.message || "Server error while updating status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ================= FILTER =================
  const filteredStudents = students.filter((student) => {
    const roll = (student.roll_number || "").toLowerCase();
    const searchMatch = roll.includes(search.toLowerCase());

    const status = (student.status || "Pending").toLowerCase();
    const filterMatch =
      filter === "All" || status === filter.toLowerCase();

    return searchMatch && filterMatch;
  });

  if (loading) {
    return <p style={{ padding: "20px" }}>Loading data...</p>;
  }

  return (
    <div className="verification-container">

      <div className="verification-header">
        <h1>📂 Document Verification</h1>
        <p>Verify student documents</p>
      </div>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search Roll Number..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          marginBottom: "15px",
          padding: "10px",
          width: "250px",
        }}
      />

      {/* FILTER BUTTONS */}
      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setFilter("All")}>All</button>
        <button onClick={() => setFilter("Pending")}>Pending</button>
        <button onClick={() => setFilter("Approved")}>Approved</button>
        <button onClick={() => setFilter("Rejected")}>Rejected</button>
      </div>

      {/* TABLE */}
      <div className="verification-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Roll Number</th>
              <th>Email</th>
              <th>Documents</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="7">No Data Found</td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>{student.id}</td>
                  <td>{student.name}</td>
                  <td>{student.roll_number}</td>
                  <td>{student.email}</td>

                  {/* DOCUMENTS */}
                  <td>
                    {Array.isArray(student.documents) &&
                    student.documents.length > 0 ? (
                      <div className="doc-container">
                        {[...new Map(
                          student.documents.map((doc) => [
                            doc.document_type,
                            doc,
                          ])
                        ).values()]
                          .sort((a, b) =>
                            (a.document_type || "").localeCompare(
                              b.document_type || ""
                            )
                          )
                          .map((doc, index) => (
                            <div key={index} className="doc-item">
                              <span>{doc.document_type || "Document"}</span>

                              <a
                                href={`http://localhost:5000/${(
                                  doc.file_path || ""
                                ).replace(/\\/g, "/")}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                View
                              </a>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <span style={{ color: "gray" }}>
                        No Documents
                      </span>
                    )}
                  </td>

                  {/* STATUS */}
                  <td>
                    <span
                      style={{
                        padding: "6px 12px",
                        borderRadius: "12px",
                        color: "#fff",
                        backgroundColor:
                          student.status === "Approved"
                            ? "green"
                            : student.status === "Rejected"
                            ? "red"
                            : "orange",
                      }}
                    >
                      {student.status || "Pending"}
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td>
                    <div className="action-buttons">

                      <button
                        className="approve-btn"
                        disabled={updatingId === student.id}
                        onClick={() =>
                          handleStatusUpdate(student.id, "Approved")
                        }
                      >
                        {updatingId === student.id
                          ? "Updating..."
                          : "Approve"}
                      </button>

                      <button
                        className="reject-btn"
                        disabled={updatingId === student.id}
                        onClick={() =>
                          handleStatusUpdate(student.id, "Rejected")
                        }
                      >
                        {updatingId === student.id
                          ? "Updating..."
                          : "Reject"}
                      </button>

                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DocumentVerification;