import { useEffect, useState } from "react";
import axios from "axios";
import "./ManageStudents.css";

function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchStudents = async () => {
    try {
      setLoading(true);

     const res = await axios.get(
  "http://localhost:5000/api/admin/document-verification"
);

      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("FETCH ERROR:", error);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await axios.put(
  `http://localhost:5000/api/admin/document-status/${id}`,
  { status }
);

      if (res.data.success) {
        alert(`Student ${status} successfully`);
        fetchStudents();
      } else {
        alert("Update Failed");
      }
    } catch (error) {
      console.error(error);
      alert("Server Error");
    }
  };

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      student.name?.toLowerCase().includes(searchText) ||
      student.roll_number?.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" ||
      (student.status || "Pending").toLowerCase() ===
        filter.toLowerCase();

    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return <h3 className="loading-text">Loading students...</h3>;
  }

  return (
    <div className="manage-container">
      <h1>👨‍🎓 Manage Students</h1>

      <div className="top-controls">
        <input
          type="text"
          placeholder="Search by name or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Roll Number</th>
              <th>Email</th>
              <th>Department</th>
              <th>Course</th>
              <th>Graduation Year</th>
              <th>Payment</th>
              <th>Status</th>
              
            </tr>
          </thead>

          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="10">No students found</td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>{student.id}</td>
                  <td>{student.name}</td>
                  <td>{student.roll_number}</td>
                  <td>{student.email}</td>
                  <td>{student.department}</td>
                  <td>{student.course_type || "N/A"}</td>
                  <td>{student.graduation_year}</td>

                  <td>
                    <span
                      className={
                        student.payment_status === "Paid"
                          ? "paid"
                          : "unpaid"
                      }
                    >
                      {student.payment_status || "Unpaid"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        (student.status || "Pending").toLowerCase()
                      }`}
                    >
                      {student.status || "Pending"}
                    </span>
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

export default ManageStudents;