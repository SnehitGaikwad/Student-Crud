import { useEffect, useMemo, useState } from "react";
import api from "./api";

const emptyForm = {
  name: "",
  email: "",
  course: "",
  city: "",
  fees: ""
};

const PAGE_SIZE = 3;

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/students");
        setStudents(response.data);
      } catch (err) {
        setError("Unable to load students. Make sure JSON Server is running on port 5000.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const courses = useMemo(
    () => ["All", ...new Set(students.map((student) => student.course))],
    [students]
  );

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesName = student.name.toLowerCase().includes(search.trim().toLowerCase());
      const matchesCourse = courseFilter === "All" || student.course === courseFilter;
      return matchesName && matchesCourse;
    });
  }, [students, search, courseFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleStudents = filteredStudents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const name = form.name.trim();
    const email = form.email.trim();
    const course = form.course.trim();
    const city = form.city.trim();
    const fees = Number(form.fees);

    if (!name || !email || !course || !city || form.fees === "") {
      setError("Please fill in all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!Number.isFinite(fees) || fees < 0) {
      setError("Fees must be a valid non-negative number.");
      return;
    }

    const studentData = { name, email, course, city, fees };

    try {
      setSaving(true);
      if (editingId !== null) {
        const response = await api.put(`/students/${editingId}`, studentData);
        setStudents((current) =>
          current.map((student) => student.id === editingId ? response.data : student)
        );
      } else {
        const response = await api.post("/students", studentData);
        setStudents((current) => [...current, response.data]);
      }
      resetForm();
      setPage(1);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the student. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      city: student.city,
      fees: String(student.fees)
    });
    setEditingId(student.id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this student?");
    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/students/${id}`);
      setStudents((current) => current.filter((student) => student.id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError("Could not delete the student. Please try again.");
    }
  };

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleCourseFilter = (event) => {
    setCourseFilter(event.target.value);
    setPage(1);
  };

  const formatFees = (fees) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Number(fees));

  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand-mark">SM</div>
        <div>
          <p className="eyebrow">STUDENT PORTAL</p>
          <h1>Student Management</h1>
        </div>
        <span className="topbar-badge">CRUD Dashboard</span>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h2>Manage your students</h2>
          <p className="muted">Add, view, update and remove student records in one place.</p>
        </div>
        <div className="student-count">
          <span className="count-number">{students.length}</span>
          <span className="count-label">Total students</span>
        </div>
      </section>

      <section className="content-grid">
        <section className="card form-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{editingId !== null ? "EDIT RECORD" : "NEW RECORD"}</p>
              <h3>{editingId !== null ? "Update student" : "Add a student"}</h3>
            </div>
            {editingId !== null && <span className="edit-pill">Editing #{editingId}</span>}
          </div>

          <form onSubmit={handleSubmit}>
            <label>
              Full name
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Aarav Patil" />
            </label>
            <label>
              Email address
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" />
            </label>
            <label>
              Course
              <select name="course" value={form.course} onChange={handleChange}>
                <option value="">Select a course</option>
                <option>React JS</option>
                <option>Next JS</option>
                <option>MERN Stack</option>
                <option>Python</option>
                <option>Java</option>
                <option>Web Development</option>
              </select>
            </label>
            <label>
              City
              <input name="city" value={form.city} onChange={handleChange} placeholder="e.g. Pune" />
            </label>
            <label>
              Fees (₹)
              <input name="fees" type="number" min="0" step="1" value={form.fees} onChange={handleChange} placeholder="e.g. 15000" />
            </label>

            {error && <div className="alert error-alert" role="alert">{error}</div>}

            <div className="form-actions">
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId !== null ? "Update student" : "Add student"}
              </button>
              {editingId !== null && (
                <button className="secondary-button" type="button" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card table-card">
          <div className="section-heading table-heading">
            <div>
              <p className="eyebrow">DIRECTORY</p>
              <h3>Student records</h3>
            </div>
            <span className="record-count">{filteredStudents.length} records</span>
          </div>

          <div className="toolbar">
            <input
              className="search-input"
              type="search"
              value={search}
              onChange={handleSearch}
              placeholder="Search by student name..."
              aria-label="Search students by name"
            />
            <select value={courseFilter} onChange={handleCourseFilter} aria-label="Filter by course">
              {courses.map((course) => <option key={course} value={course}>{course === "All" ? "All courses" : course}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="status-message">Loading...</div>
          ) : (
            <>
              {error && <div className="alert error-alert table-error" role="alert">{error}</div>}
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Course</th>
                      <th>City</th>
                      <th>Fees</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.map((student) => (
                      <tr key={student.id}>
                        <td>
                          <div className="student-cell">
                            <span className="avatar">{student.name.charAt(0).toUpperCase()}</span>
                            <span>
                              <strong>{student.name}</strong>
                              <small>{student.email}</small>
                            </span>
                          </div>
                        </td>
                        <td><span className="course-tag">{student.course}</span></td>
                        <td>{student.city}</td>
                        <td className="fee-cell">{formatFees(student.fees)}</td>
                        <td>
                          <div className="row-actions">
                            <button className="text-button edit-button" onClick={() => handleEdit(student)} type="button">Edit</button>
                            <button className="text-button delete-button" onClick={() => handleDelete(student.id)} type="button">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredStudents.length === 0 && (
                <div className="empty-state">
                  <strong>No students found</strong>
                  <span>Try another name or course filter, or add a new student.</span>
                </div>
              )}

              <div className="pagination">
                <span>Page {currentPage} of {totalPages}</span>
                <div>
                  <button type="button" className="secondary-button page-button" disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
                  <button type="button" className="secondary-button page-button" disabled={currentPage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
                </div>
              </div>
            </>
          )}
        </section>
      </section>

      <footer>Built with React, Axios &amp; JSON Server</footer>
    </main>
  );
}

export default App;
