import "./StudentDashboard.css";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [convocation, setConvocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  // Payment Interface States
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [selectedUpiMethod, setSelectedUpiMethod] = useState("qr");
  const [isProcessingTxn, setIsProcessingTxn] = useState(false);
  
  // Certificate Interface States
  const [activeCertificateModal, setActiveCertificateModal] = useState(null); // 'pass' | 'degree' | null

  const navigate = useNavigate();

  useEffect(() => {
    axios
  .get("http://localhost:5000/api/admin/notices")
  .then((res) => {
    console.log("NOTICES API:", res.data);

    setNotices(Array.isArray(res.data.data) ? res.data.data : []);
  })
  .catch((err) => {
    console.error("NOTICE ERROR:", err);
    setNotices([]);
  });
   axios
    .get("http://localhost:5000/api/events")
    .then((res) => {
      console.log("EVENTS API:", res.data);

      setEvents(
        Array.isArray(res.data.data) ? res.data.data : []
      );
    })
    .catch((err) => {
      console.error("EVENT ERROR:", err);
      setEvents([]);
    });

  const storedUser = localStorage.getItem("user");

  // Authentication Guard
  if (!storedUser || storedUser === "undefined") {
    alert("Please login first");
    navigate("/login");
    return;
  }

  let user;

  try {
    user = JSON.parse(storedUser);
  } catch (error) {
    console.error("Invalid user data:", error);
    localStorage.removeItem("user");
    navigate("/login");
    return;
  }

  Promise.all([
    fetch(
      `http://localhost:5000/api/student/profile/${user.email}`
    ).then((res) => res.json()),

    fetch(
      `http://localhost:5000/api/convocation/${user.email}`
    ).then((res) => res.json())
  ])
    .then(([profileData, convocationData]) => {
      console.log("PROFILE DATA:", profileData);

      // Student Profile
      if (profileData.student) {
        setStudent(profileData.student);
      }

      // Convocation Data
      if (Array.isArray(convocationData) && convocationData.length > 0) {
        setConvocation(convocationData[0]);
      } else if (convocationData && !Array.isArray(convocationData)) {
        setConvocation(convocationData);
      } else {
        setConvocation(null);
      }
    })
    .catch((err) => {
      console.error("Server Connection Error:", err);

      setStudent({
        name: user.name || "Student Graduate",
        roll_number: "PENDING-LOG",
        department: "Engineering Streams",
        email: user.email,
        mobile: "N/A",
        graduation_year: "2026",
        payment_status: "Unpaid"
      });
    })

    .finally(() => {
      setLoading(false);
    });
}, [navigate]);
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

const handleVerifyMockPayment = async () => {
  if (!student?.email) {
    alert("Student data not loaded yet");
    return;
  }

  setIsProcessingTxn(true);

  try {
    const res = await axios.put(
      "http://localhost:5000/api/convocation/payment/update",
      {
        email: student.email,
        payment_status: "Paid",
        application_status: "Approved"
      }
    );

    if (res.data.success) {
      setConvocation(res.data.updatedConvocation);
      alert("Payment successful!");
      setShowPaymentGateway(false);
    } else {
      alert(res.data.message);
    }

  } catch (err) {
    console.error(err);
    alert("Server error during payment update");
  }

  setIsProcessingTxn(false);
};

  // Check if system certificates can be legally extracted
const isVaultUnlocked =
  student?.status === "Approved" &&
  student?.payment_status === "Paid";
console.log("PAYMENT:", student?.payment_status);
console.log("STATUS:", student?.status);
console.log("VAULT:", isVaultUnlocked);
  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-spinner"></div>
        <p>Configuring your student control center...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* ================= SIDEBAR NAVIGATION ================= */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo-ring">
            <span className="brand-icon">🎓</span>
          </div>
          <div className="brand-text">
            <h3>JNTUGV UCEV</h3>
            <p>Convocation System</p>
          </div>
        </div>

        <nav className="sidebar-menu">
  <a href="#overview" className="menu-item active">📊 Overview</a>
  <a href="#quick-actions" className="menu-item">⚡ Quick Actions</a>
  <a href="#modules" className="menu-item">🗂️ Modules Ledger</a>

  <a
    href="#payment-ledger"
    className="menu-item"
    onClick={() =>
      student?.payment_status !== "Paid" &&
      setShowPaymentGateway(true)
    }
  >
    💳 Payments
    {student?.payment_status !== "Paid" && (
      <span className="menu-alert-dot"></span>
    )}
  </a>

  <a href="#certificates" className="menu-item">📜 Certificates</a>

  <a href="#events" className="menu-item">🗓️ Events</a>
 


  <a href="#notifications" className="menu-item">🔔 Notifications</a>
</nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout Dashboard
          </button>
        </div>
      </aside>

      {/* ================= MAIN WORKSPACE WRAPPER ================= */}
      <main className="dashboard-main" id="overview">
        <header className="dashboard-topbar">
          <div className="topbar-welcome">
            <h1>Academic Control Center</h1>
            <p>JNTUGV UCEV Digital Portal</p>
          </div>
          <div className="topbar-profile-badge">
            <div className="badge-avatar">{student?.name?.charAt(0)}</div>
            <div>
              <div className="badge-name">{student?.name}</div>
              <div className="badge-sub">{student?.roll_number}</div>
            </div>
          </div>
        </header>

        <div className="dashboard-content animate-fade-in">
      
 
          {/* STUDENT PROFILE CARD */}
          <section className="profile-top-card animate-slide-up">
            <div className="profile-banner-accent"></div>
            <div className="profile-inner-content">
              <div className="profile-meta-header">
                <h2>{student?.name}</h2>
                <span className="course-badge">{student?.course_type || "Regular Graduate"}</span>
              </div>
              <div className="profile-metrics-grid">
                <div className="p-item"><strong>Roll ID:</strong> <span>{student?.roll_number}</span></div>
                <div className="p-item"><strong>Department:</strong> <span>{student?.department}</span></div>
                <div className="p-item"><strong>Email Address:</strong> <span>{student?.email}</span></div>
                <div className="p-item"><strong>Contact Number:</strong> <span>{student?.mobile}</span></div>
                <div className="p-item"><strong>Graduation Timeline:</strong> <span>Class of {student?.graduation_year}</span></div>
              </div>
            </div>
          </section>

          {/* DYNAMIC FIXED PAYMENT GATEWAY OVERLAY MODAL */}
          {showPaymentGateway && (
            <div className="payment-gateway-overlay">
              <div className="payment-gateway-modal animate-scale-up">
                <div className="gateway-header">
                  <h3>🔒 Secure UPI Checkout Interface</h3>
                  <button className="close-gateway-btn" onClick={() => setShowPaymentGateway(false)}>✕</button>
                </div>
                
                <div className="gateway-summary-box">
                  <div><span className="summary-label">Institution</span><span className="summary-value">JNTUGV UCEV Registrar</span></div>
                  <div><span className="summary-label">Amount Apportioned</span><span className="summary-value text-accent">₹1,500.00</span></div>
                </div>

                <div className="gateway-toggle-row">
                  <button className={`toggle-tab-btn ${selectedUpiMethod === "qr" ? "active" : ""}`} onClick={() => setSelectedUpiMethod("qr")}>📷 Scan QR Code</button>
                  <button className={`toggle-tab-btn ${selectedUpiMethod === "id" ? "active" : ""}`} onClick={() => setSelectedUpiMethod("id")}>📱 UPI ID / VPA</button>
                </div>

                <div className="gateway-body-content">
                  {selectedUpiMethod === "qr" ? (
                    <div className="qr-payment-pane">
                      <p className="instruction-text">Scan using any preferred UPI smartphone app (GPay, PhonePe, Paytm, BHIM)</p>
                      <div className="qr-matrix-frame">
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=jntugvucev@sbi%26pn=JNTUGV%2520UCEV%26am=1500.00%26cu=INR" alt="UPI QR" className="qr-img" />
                        {isProcessingTxn && (
                          <div className="qr-processing-shimmer">
                            <div className="mini-spinner"></div>
                            <span>Awaiting Bank Confirmation...</span>
                          </div>
                        )}
                      </div>
                      <div className="payment-timer-countdown">⌛ QR session locks automatically in 05:00 mins</div>
                    </div>
                  ) : (
                    <div className="id-payment-pane">
                      <p className="instruction-text">Enter your authenticated Virtual Payment Address handler below</p>
                      <div className="vpa-input-group">
                        <input type="text" className="vpa-field" defaultValue={`${student?.roll_number?.toLowerCase()}@upi`} />
                        <span className="vpa-verify-indicator">✓ Auto-filled</span>
                      </div>
                      <div className="quick-intent-apps">
                        <p className="sub-label">Or directly select web app intent:</p>
                        <div className="intent-flex-row">
                          <button className="intent-app-btn" onClick={handleVerifyMockPayment}>Google Pay</button>
                          <button className="intent-app-btn" onClick={handleVerifyMockPayment}>PhonePe</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="gateway-footer-actions">
                  <button className="cancel-txn-btn" onClick={() => setShowPaymentGateway(false)}>Cancel</button>
                  <button className="confirm-txn-btn" onClick={handleVerifyMockPayment} disabled={isProcessingTxn}>
                    {isProcessingTxn ? "Processing Network..." : "I Have Paid / Verify Status"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* DYNAMIC FIXED CERTIFICATE PREVIEW MODALS */}
          {activeCertificateModal && (
            <div className="payment-gateway-overlay" onClick={() => setActiveCertificateModal(null)}>
              <div className="certificate-vault-modal animate-scale-up" onClick={(e) => e.stopPropagation()}>
                <div className="gateway-header">
                  <h3>📜 {activeCertificateModal === "pass" ? "Convocation Entry Pass Verification" : "Digital Provisional Degree Vault"}</h3>
                  <button className="close-gateway-btn" onClick={() => setActiveCertificateModal(null)}>✕</button>
                </div>
                
                <div className="vault-modal-render-zone">
                  {activeCertificateModal === "pass" ? (
                    /* ENTRY GATE PASS VISUAL COMPONENT */
                    <div className="entry-pass-ticket-canvas">
                      <div className="ticket-branding-row">
                        <h4>JNTUGV UCEV CONVOCATION ENTRY PASS</h4>
                        <span className="ticket-serial">SRL-{student?.roll_number}-2026</span>
                      </div>
                      <div className="ticket-body-grid">
                        <div className="ticket-avatar-stub">{student?.name?.charAt(0)}</div>
                        <div className="ticket-particulars">
                          <p className="t-name">{student?.name}</p>
                          <p className="t-meta"><strong>Roll No:</strong> {student?.roll_number}</p>
                          <p className="t-meta"><strong>Dept:</strong> {student?.department}</p>
                          <p className="t-meta"><strong>Gate Access:</strong> Main Hall Auditorium Entrance B</p>
                          <p className="t-meta"><strong>Reporting Time:</strong> 09:00 AM Sharp</p>
                        </div>
                      </div>
                      <div className="ticket-barcode-footer-zone">
                        <div className="mock-barcode-bars">||||| | |||| ||| || |||||| | ||||| | |||</div>
                        <p className="barcode-caption-text">*SECURITY VERIFIED SYSTEM LEDGER ANTI-FORGERY LOG*</p>
                      </div>
                    </div>
                  ) : (
                    /* PROVISIONAL DEGREE VISUAL COMPONENT */
                    <div className="degree-certificate-canvas">
                      <div className="degree-border-accent">
                        <div className="degree-inner-seal">
                          <div className="degree-crest-emblem">🎓</div>
                          <h5>JAWAHARLAL NEHRU TECHNOLOGICAL UNIVERSITY GURAJADA VIZIANAGARAM</h5>
                          <p className="degree-sub-inst">UNIVERSITY COLLEGE OF ENGINEERING VIZIANAGARAM</p>
                          
                          <h4 className="degree-main-statement">PROVISIONAL CERTIFICATE</h4>
                          
                          <div className="degree-prose">
                            This is to certify that senior scholar <span className="high-text">{student?.name}</span> 
                            bearing Registration Identification Identifier <span className="high-text">{student?.roll_number}</span> has 
                            fulfilled all academic regulations required for the fulfillment of graduation streams under the department of 
                            <span className="high-text"> {student?.department}</span> and is adjudged to have passed the qualifying examination 
                            stipulations in Class of <span className="high-text">{student?.graduation_year}</span>.
                          </div>

                          <div className="degree-signatures-row">
                            <div className="sig-block"><p className="sig-line">Verified Registry</p><span>Controller of Examinations</span></div>
                            <div className="sig-block"><p className="sig-line">JNTUGV Executive Seal</p><span>Vice Chancellor Registrar</span></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="gateway-footer-actions">
                  <button className="cancel-txn-btn" onClick={() => setActiveCertificateModal(null)}>
  Dismiss Preview
</button>

<button 
  className="confirm-txn-btn" 
  onClick={() =>
    window.open(
     `http://localhost:5000/api/certificate-pdf/${activeCertificateModal}/${student.email}`,
  "_blank"

    )
  }
>
  📥 Download Official PDF Mirror
</button>
                </div>
              </div>
            </div>
          )}

          {/* STATUS GRID */}
          <section className="metrics-grid">
            <div className={`metric-card border-status-${convocation ? "success" : "warning"} animate-scale-up delay-1`}>
              <div className="metric-header-content"><h4>Registration Phase</h4><span className="m-icon">📝</span></div>
              <p className="metric-status-val">{convocation ? "Form Submitted" : "Registration Pending"}</p>
            </div>
            <div className={`metric-card border-status-${convocation?.documents_verified ? "success" : "warning"} animate-scale-up delay-2`}>
              <div className="metric-header-content"><h4>Document Verification</h4><span className="m-icon">📂</span></div>
              <p className="metric-status-val">{convocation?.documents_verified ? "Documents Approved" : "Awaiting Admin Review"}</p>
            </div>
            <div className={`metric-card border-status-${isVaultUnlocked ? "success" : "info"} animate-scale-up delay-3`}>
              <div className="metric-header-content"><h4>Application Status</h4><span className="m-icon">⚖️</span></div>
              <p className="metric-status-val">{convocation?.application_status || (convocation ? "Under Processing" : "Not Applied")}</p>
            </div>
          </section>

          {/* QUICK DIRECT ACCESS COMMAND ACTIONS */}
          <section className="dashboard-section-block animate-slide-up delay-2" id="quick-actions">
            <h3 className="section-title-label">⚡ Direct Access Commands</h3>
            <div className="quick-actions-flex">
              <Link to="/upload-documents" className="action-button-link btn-primary-gradient">📁 Upload Student Documents</Link>
              <Link to="/convocation-registration" className="action-button-link btn-secondary-indigo">📝 Complete Registration Form</Link>
              <a href="#certificates" className="action-button-link btn-dark-slate">🎓 View Certification Passes</a>
            </div>
          </section>

          {/* SPLIT MODULE PANELS */}
          <div className="dashboard-dual-grid" id="modules">
            <div className="data-panel-card animate-slide-up delay-3">
              <div className="panel-header-row"><h3>🗂️ Verification & Ledger Modules</h3></div>
              <div className="modules-list-container">
                <div className="module-item-row item-verified">
                  <div className="module-meta"><strong>Primary Identity Records</strong><p>Verification match confirmation status</p></div>
                  <span className="module-badge label-success">Verified</span>
                </div>
                <div className="module-item-row item-pending">
                  <div className="module-meta"><strong>Provisional Transcript Copies</strong><p>Uploaded institutional semester records</p></div>
                  <span className="module-badge label-warning">In Review</span>
                </div>
              </div>
            </div>

            {/* INTERACTIVE CERTIFICATE VAULT MODULE */}
            <div className="data-panel-card animate-slide-up delay-3" id="certificates">
              <div className="panel-header-row">
                <h3>📜 Secure Digital Certificates & Passes</h3>
              </div>
              <div className="certificates-zone-content">
                <p className="zone-notice-text">
                  Your entry credentials and graduation vaults will unlock dynamically once administration confirms system verification logs and fees are cleared.
                </p>
                <div className="certificate-download-vault">
                  
                  {/* Gate Pass Access Row */}
                  <div className={`vault-row ${isVaultUnlocked ? "item-enabled" : "item-disabled"}`}>
                    <span>🎟️ Convocation Entry Gate Pass</span>
                    {isVaultUnlocked ? (
                      <button className="vault-btn btn-download" onClick={() => setActiveCertificateModal("pass")}>
                        View & Extract
                      </button>
                    ) : (
                      <button className="vault-btn" disabled>Locked 🔒</button>
                    )}
                  </div>
                  
                  {/* Degree Certificate Access Row */}
                  <div className={`vault-row ${isVaultUnlocked ? "item-enabled" : "item-disabled"}`}>
                    <span>🎓 Digital Provisional Degree</span>
                    {isVaultUnlocked ? (
                      <button className="vault-btn btn-download" onClick={() => setActiveCertificateModal("degree")}>
                        View & Extract
                      </button>
                    ) : (
                      <button className="vault-btn" disabled>Locked 🔒</button>
                    )}
                  </div>

                </div>
              </div>
            </div>
          </div>

          {/* PAYMENT STATUS LEDGER PANEL */}
          <section className="data-panel-card full-width-span animate-slide-up delay-3" id="payment-ledger">
            <div className="panel-header-row"><h3>💳 Convocation Payments & Settlement Ledger</h3></div>
            <div className="payment-ledger-container">
              <table className="ledger-data-table">
                <thead>
                  <tr>
                    <th>Fee Description</th>
                    <th>Billing Account</th>
                    <th>Reference Transaction ID</th>
                    <th>Date Logged</th>
                    <th>Amount Due</th>
                    <th>Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Convocation Registry Processing Fee</strong><p className="table-row-subtext">Mandatory baseline compilation & degree processing</p></td>
                    <td>{student?.email || "Account Syncing"}</td>
                    <td><code className="txn-code-badge">{student?.payment_status === "Paid" ? (student?.transaction_id || "#TXN-98240-JV") : "N/A"}</code></td>
                    <td>{student ? "Recent Session" : "--"}</td>
                    <td>₹1500.00</td>
                    <td>
                      <span className={`module-badge ${student?.payment_status === "Paid" ? "label-success" : "label-danger"}`}>
                        {student?.payment_status === "Paid" ? "Paid ✓" : "Unpaid"}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              
              {student?.payment_status !== "Paid" && (
                <div className="payment-action-callout">
                  <div className="callout-messagetext">
                    ⚠️ <strong>Pending Transaction Detected:</strong> Access to certificate issuance protocols, entry passes, and seating charts requires fee confirmation.
                  </div>
                  <button onClick={() => setShowPaymentGateway(true)} className="action-button-link btn-primary-gradient compact-btn borderless-btn">
                    💳 Launch Secure Checkout Gateway
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* LIVE SYSTEM NOTIFICATION FEED */}
          {/* NOTICES + LIVE SYSTEM NOTIFICATION FEED */}
<div
  className="data-panel-card full-width-span animate-slide-up delay-4"
  id="notifications"
>
  <div className="panel-header-row">
    <h3>🔔 Notifications & Notices</h3>
  </div>

  {/* Dynamic Notices */}
  <div className="notice-container">
    <h4>📢 Latest Notices</h4>

    {notices.length === 0 ? (
      <p>No notices available.</p>
    ) : (
      notices.map((notice) => (
        <div key={notice.id} className="notice-card">
          <h5>{notice.title}</h5>

          <p>{notice.message}</p>

          <small>
            {new Date(notice.created_at).toLocaleDateString()}
          </small>
        </div>
      ))
    )}
  </div>

  {/* Live Notification Feed */}
  <ul className="system-feed-list">
    {!convocation && (
      <li>
        <span className="feed-dot state-danger"></span>
        <div>
          <strong>Immediate action required:</strong> Complete your
          Convocation Intent registration form to activate document
          processing routes.
        </div>
      </li>
    )}

    <li>
      <span className="feed-dot state-warning"></span>
      <div>
        <strong>Action Required:</strong> Re-upload explicit
        high-resolution file mirrors if document logs bounce.
      </div>
    </li>

    <li>
      <span className="feed-dot state-info"></span>
      <div>
        <strong>Schedule Log:</strong> Seat charts update inside the
        student portal next month.
      </div>
    </li>
  </ul>
</div>

          {/* CEREMONIAL EVENT DETAILS TIMELINE */}
          
           <section id="events" className="events-section">
  <h3>🗓️ Upcoming Ceremonial Events</h3>

  {events.length === 0 ? (
    <p>No upcoming events.</p>
  ) : (
    events.map((event) => (
      <div
        key={event.id}
        className="data-panel-card full-width-span animate-slide-up delay-4"
      >
        <div className="panel-header-row">
          <h3>🗓️ {event.event_name}</h3>
        </div>

        <div className="ceremony-details-box">
          <div className="ceremony-badge-calendar">
            <span className="c-month">
              {new Date(event.event_date)
                .toLocaleString("default", { month: "short" })
                .toUpperCase()}
            </span>
            <span className="c-day">
              {new Date(event.event_date).getDate()}
            </span>
          </div>

          <div className="ceremony-meta-details">
            <p><strong>Description:</strong> {event.description}</p>
            <p><strong>Assembly Time:</strong> {event.event_time}</p>
            <p><strong>Campus Location:</strong> {event.venue}</p>
          </div>
        </div>

        {event.convocation && (
          <div className="student-specific-declaration-sub">
            <h5>Your Intent Declaration Form Data</h5>

            <div className="declaration-data-grid">
              <div>
                <strong>Declared Attendance:</strong>{" "}
                {event.convocation.attendance_type || "In-Person"}
              </div>

              <div>
                <strong>Participation Target:</strong>{" "}
                {event.convocation.participation || "Attending Convocation"}
              </div>

              <div>
                <strong>Legal Declaration Agreement:</strong>{" "}
                {event.convocation.declaration
                  ? "Acknowledged & Electronically Signed"
                  : "Unsigned"}
              </div>
            </div>
          </div>
        )}
      </div>
    ))
  )}
</section>

        </div>
      </main>
    </div>
  );
}

export default StudentDashboard;