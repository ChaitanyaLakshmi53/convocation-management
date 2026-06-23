import { useEffect, useState } from "react";
import axios from "axios";
import "./Reports.css";

function Reports() {
  const [report, setReport] = useState({
    totalStudents: 0,
    registered: 0,
    verified: 0,
    pending: 0,
    eligible: 0,
  });

  const fetchReports = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/reports");
      setReport(res.data);
    } catch (error) {
      console.log("Error fetching reports:", error);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <div className="reports-container">
      <h2>📊 Admin Reports Dashboard</h2>

      <div className="reports-grid">
        <div className="report-card total">
          <h3>Total Students</h3>
          <p>{report.totalStudents}</p>
        </div>

        <div className="report-card registered">
          <h3>Registered</h3>
          <p>{report.registered}</p>
        </div>

        <div className="report-card verified">
          <h3>Verified Documents</h3>
          <p>{report.verified}</p>
        </div>

        <div className="report-card pending">
          <h3>Pending Documents</h3>
          <p>{report.pending}</p>
        </div>

        <div className="report-card eligible">
          <h3>Eligible Students</h3>
          <p>{report.eligible}</p>
        </div>
      </div>
    </div>
  );
}

export default Reports;