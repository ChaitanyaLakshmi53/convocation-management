import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./UploadDocuments.css";

function UploadDocuments() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState({
    photo: null,
    aadhaar: null,
    certificate: null,
    receipt: null,
    signature: null,
  });

  const handleFileChange = (e) => {
    setDocuments({
      ...documents,
      [e.target.name]: e.target.files[0],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const user = JSON.parse(localStorage.getItem("user"));

      const formData = new FormData();

      formData.append("email", user.email);

      formData.append("photo", documents.photo);
      formData.append("aadhaar", documents.aadhaar);
      formData.append("certificate", documents.certificate);
      formData.append("receipt", documents.receipt);
      formData.append("signature", documents.signature);

      const response = await fetch(
        "http://localhost:5000/api/documents/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        navigate("/convocation-registration");
      } else {
        alert(data.message || "Upload Failed");
      }
    } catch (error) {
      console.error("Upload Error:", error);
      alert("Server Error");
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-card">

        <div className="upload-header">
          <h1>🎓 JNTUGV UCEV</h1>
          <h2>Convocation Document Verification</h2>
        </div>

        <h1>📂 Upload Documents</h1>

        <p>
          Upload all required documents for convocation verification.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <label>Student Photo</label>
            <input
              type="file"
              name="photo"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Aadhaar Card</label>
            <input
              type="file"
              name="aadhaar"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Provisional Certificate</label>
            <input
              type="file"
              name="certificate"
              accept=".pdf"
              onChange={handleFileChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Fee Receipt</label>
            <input
              type="file"
              name="receipt"
              accept=".pdf,.jpg,.png"
              onChange={handleFileChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Signature</label>
            <input
              type="file"
              name="signature"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileChange}
              required
            />
          </div>

          <button type="submit" className="upload-btn">
            Upload Documents
          </button>

        </form>

      </div>
    </div>
  );
}

export default UploadDocuments;