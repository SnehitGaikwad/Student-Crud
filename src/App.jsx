import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/students";

function App() {

  const [students, setStudents] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    course: "",
    city: "",
    fees: ""
  });

  const [editId, setEditId] = useState(null);

  // READ STUDENTS
  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_URL);
      setStudents(response.data);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ADD AND UPDATE STUDENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.course.trim() ||
      !formData.city.trim() ||
      formData.fees === ""
    ) {
      alert("Please fill all fields");
      return;
    }

    const studentData = {
      ...formData,
      fees: Number(formData.fees)
    };

    try {

      if (editId) {

        // UPDATE
        await axios.put(
          `${API_URL}/${editId}`,
          { id: editId, ...studentData }
        );

        alert("Student updated successfully!");

      } else {

        // CREATE
        await axios.post(API_URL, studentData);

        alert("Student added successfully!");

      }

      setFormData({
        name: "",
        email: "",
        course: "",
        city: "",
        fees: ""
      });

      setEditId(null);

      fetchStudents();

    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    }
  };

  // EDIT STUDENT
  const handleEdit = (student) => {

    setFormData({
      name: student.name,
      email: student.email,
      course: student.course || "",
      city: student.city || "",
      fees: student.fees ?? ""
    });

    setEditId(student.id);

  };

  // DELETE STUDENT
  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (confirmDelete) {

      try {

        await axios.delete(`${API_URL}/${id}`);

        alert("Student deleted successfully!");

        fetchStudents();

      } catch (error) {
        console.error(error);
        alert("Delete failed!");
      }

    }
  };

  // RESET FORM
  const handleReset = () => {

    setFormData({
      name: "",
      email: "",
      course: "",
      city: "",
      fees: ""
    });

    setEditId(null);

  };

  return (

    <div className="app">

      <header className="header">
        <h1>🎓 Student Management System</h1>
        <p>Manage your student records easily</p>
      </header>

      <main className="container">

        {/* DASHBOARD CARDS */}

        <div className="stats">

          <div className="stat-card">
            <h3>Total Students</h3>
            <h2>{students.length}</h2>
          </div>

          <div className="stat-card">
            <h3>Total Fees</h3>
            <h2>
              ₹{students.reduce(
                (total, student) =>
                  total + Number(student.fees || 0),
                0
              )}
            </h2>
          </div>

          <div className="stat-card">
            <h3>Available Courses</h3>
            <h2>
              {new Set(students.map(s => s.course).filter(Boolean)).size}
            </h2>
          </div>

        </div>

        {/* STUDENT FORM */}

        <section className="form-section">

          <h2>
            {editId ? "✏️ Update Student" : "➕ Add New Student"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="form-grid">

              <input
                type="text"
                name="name"
                placeholder="Student Name"
                value={formData.name}
                onChange={handleChange}
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
              />

              <select
                name="course"
                value={formData.course}
                onChange={handleChange}
              >
                <option value="">Select Course</option>
                <option value="React JS">React JS</option>
                <option value="Next JS">Next JS</option>
                <option value="MERN Stack">MERN Stack</option>
                <option value="Python">Python</option>
                <option value="Java">Java</option>
              </select>

              <input
                type="text"
                name="city"
                placeholder="City"
                value={formData.city}
                onChange={handleChange}
              />

              <input
                type="number"
                name="fees"
                placeholder="Fees"
                min="0"
                value={formData.fees}
                onChange={handleChange}
              />

            </div>

            <div className="buttons">

              <button type="submit" className="submit-btn">
                {editId ? "Update Student" : "Add Student"}
              </button>

              <button
                type="button"
                className="reset-btn"
                onClick={handleReset}
              >
                Reset
              </button>

            </div>

          </form>

        </section>

        {/* STUDENT TABLE */}

        <section className="table-section">

          <h2>📋 Student Records</h2>

          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>City</th>
                  <th>Fees</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {students.length > 0 ? (

                  students.map((student) => (

                    <tr key={student.id}>

                      <td>{student.id}</td>

                      <td>{student.name}</td>

                      <td>{student.email}</td>

                      <td>{student.course || "-"}</td>

                      <td>{student.city || "-"}</td>

                      <td>₹{student.fees || 0}</td>

                      <td>

                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="7">No students found</td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>

      </main>

      <footer>
        Student Management System | React + Axios + JSON Server
      </footer>

    </div>

  );
}

export default App;