
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import logo from "../assets/jntugv-logo.png";
import campus from "../assets/clg.jpg";
import graduationImage from "../assets/grad.jpg";

import "./Home.css";

function Home() {
  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section
        className="hero"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,.6), rgba(0,0,0,.6)), url(${campus})`,
        }}
      >
        <div className="hero-content">
          
          <motion.h1
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h4>Jawaharlal Nehru Technological University</h4>
          </motion.h1>
      
          <h2>Convocation Management System 2026</h2>

          <p>
            Official portal for registration, document verification,
            application tracking and convocation updates.
          </p>

          <div className="hero-buttons">
            <Link to="/register">
              <button className="register-btn">
                Register Now
              </button>
            </Link>

            <Link to="/login">
              <button className="login-btn">
                Student Login
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Welcome */}
      <section className="welcome">
        <h2>Welcome to JNTUGV Convocation Portal</h2>

        <p>
          This portal simplifies the entire convocation process
          from registration to final certificate issuance.
        </p>
      </section>

      {/* Features */}
      <section className="features">

        <div className="feature-card">
          <h3>📝 Registration</h3>
          <p>Online registration process.</p>
        </div>

        <div className="feature-card">
          <h3>📂 Document Upload</h3>
          <p>Upload required certificates.</p>
        </div>

        <div className="feature-card">
          <h3>✅ Verification</h3>
          <p>Track verification status.</p>
        </div>

        <div className="feature-card">
          <h3>🎓 Convocation</h3>
          <p>Receive updates and notifications.</p>
        </div>

      </section>

      {/* Statistics */}
      <section className="stats">

        <div className="stat-card">
          <h1>1500+</h1>
          <p>Students</p>
        </div>

        <div className="stat-card">
          <h1>25+</h1>
          <p>Departments</p>
        </div>

        <div className="stat-card">
          <h1>500+</h1>
          <p>Medalists</p>
        </div>

        <div className="stat-card">
          <h1>100%</h1>
          <p>Digital Workflow</p>
        </div>

      </section>

      {/* Process */}
      <section className="process">

        <h2>Convocation Process</h2>

        <div className="process-container">

          <div className="process-card">
            <h3>1</h3>
            <p>Register</p>
          </div>

          <div className="process-card">
            <h3>2</h3>
            <p>Upload Documents</p>
          </div>

          <div className="process-card">
            <h3>3</h3>
            <p>Verification</p>
          </div>

          <div className="process-card">
            <h3>4</h3>
            <p>Approval</p>
          </div>

          <div className="process-card">
            <h3>5</h3>
            <p>Convocation</p>
          </div>

        </div>

      </section>

      {/* Important Dates */}
      <section className="dates">

        <h2>Important Dates</h2>

        <div className="date-card">
          <p>📝 Registration Start : 01 June 2026</p>
          <p>📂 Document Upload : 10 June 2026</p>
          <p>✅ Verification Ends : 10 July 2026</p>
          <p>🎓 Convocation Ceremony : 20 July 2026</p>
        </div>

      </section>

      {/* Announcements */}
      <section className="announcements">

        <h2>Latest Announcements</h2>

        <ul>
          <li>Registration Portal Opened</li>
          <li>Document Verification Started</li>
          <li>Hall Tickets Coming Soon</li>
          <li>Convocation Schedule Released</li>
        </ul>

      </section>
      {/* Graduation Gallery */}
     
<section className="graduation-banner">
  <img
    src={graduationImage}
    alt="Graduation Ceremony"
    className="graduation-full-image"
  />
</section>

{/* Footer */}
<footer className="footer">
  <h3>JNTUGV UCEV</h3>
  <p>Convocation Management System</p>
  <p>Email : convocation@jntugv.edu.in</p>
  <p>Phone : +91 XXXXX XXXXX</p>
  <p>© 2026 All Rights Reserved</p>
</footer>
      {/* Footer */}
      
    </>
  );
}

export default Home;