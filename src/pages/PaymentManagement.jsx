import { useEffect, useState } from "react";
import axios from "axios";
import "./PaymentManagement.css";

function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/admin/payments"
      );

      setPayments(res.data);
    } catch (error) {
      console.error(error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  if (loading) {
    return <h2>Loading payments...</h2>;
  }

  return (
    <div className="payment-container">
      <h1>💳 Payment Management</h1>

      <table className="payment-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Roll Number</th>
            <th>Email</th>
            <th>Department</th>
            <th>Application Status</th>
            <th>Payment Status</th>
          </tr>
        </thead>

        <tbody>
          {payments.map((student) => (
            <tr key={student.id}>
              <td>{student.id}</td>
              <td>{student.name}</td>
              <td>{student.roll_number}</td>
              <td>{student.email}</td>
              <td>{student.department}</td>
              <td>{student.status}</td>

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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PaymentManagement;