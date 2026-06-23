import { useEffect, useState } from "react";
import axios from "axios";
import "./CertificateManagement.css";

function CertificateManagement() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/admin/certificates"
      );

      setStudents(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const downloadCertificate = (email) => {
    window.open(
      `http://localhost:5000/api/certificate-pdf/degree/${email}`,
      "_blank"
    );
  };

  const downloadPass = (email) => {
    window.open(
      `http://localhost:5000/api/certificate-pdf/pass/${email}`,
      "_blank"
    );
  };

  return (
    <div className="certificate-container">
      <h1>🎓 Certificate Management</h1>

      <table className="certificate-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Roll Number</th>
            <th>Email</th>
            <th>Gate Pass</th>
            <th>Certificate</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>{student.id}</td>
              <td>{student.name}</td>
              <td>{student.roll_number}</td>
              <td>{student.email}</td>

              <td>
                <button
                  onClick={() => downloadPass(student.email)}
                >
                  Download Pass
                </button>
              </td>

              <td>
                <button
                  onClick={() =>
                    downloadCertificate(student.email)
                  }
                >
                  Download Certificate
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CertificateManagement;