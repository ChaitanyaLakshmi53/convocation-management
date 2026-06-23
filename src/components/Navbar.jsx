import { Link } from "react-router-dom";
import logo from "../assets/jntugv-logo.png";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">

      <div className="logo-section">
        <img src={logo} alt="JNTUGV Logo" className="logo" />
        <div>
          <h2>JNTUGV UCEV</h2>
          <p>Convocation Management System</p>
        </div>
      </div>

      <div className="nav-links">

        <Link to="/">Home</Link>

        <Link to="/about">About</Link>

        <Link to="/register">Register</Link>

        <Link to="/login">Student Login</Link>

        <Link to="/admin-login">Admin Login</Link>

        <Link to="/contact">Contact</Link>

      </div>

    </nav>
  );
}

export default Navbar;