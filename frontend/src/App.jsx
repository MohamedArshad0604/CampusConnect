import { useEffect, useState } from "react";
import api from "./services/api";
import "./App.css";

const loginEndpoints = {
    admin: "/admin/login",
    faculty: "/faculty/login",
    student: "/students/login"
};

function App() {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("campusUser"));
        } catch {
            return null;
        }
    });

    const [role, setRole] = useState("student");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [data, setData] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [active, setActive] = useState("dashboard");
    const [selectedAssignment, setSelectedAssignment] = useState("");
    const [selectedSubmissions, setSelectedSubmissions] = useState([]);
    const [registrations, setRegistrations] = useState([]);

    const logout = () => {
        localStorage.removeItem("campusToken");
        localStorage.removeItem("campusUser");
        setUser(null);
        setData({});
        setPassword("");
    };

    const login = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await api.post(loginEndpoints[role], {
                email,
                password
            });

            const result = response.data;
            const account = result.admin || result.faculty || result.student;

            if (!result.token || !account) {
                throw new Error("Invalid login response");
            }

            const currentUser = { ...account, role };

            localStorage.setItem("campusToken", result.token);
            localStorage.setItem("campusUser", JSON.stringify(currentUser));

            setUser(currentUser);
            setActive("dashboard");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    const loadDashboard = async () => {
        if (!user) return;

        const requests = {};

        if (user.role === "admin") {
            requests.students = "/admin/students";
            requests.faculty = "/admin/faculty";
            requests.announcements = "/announcements/admin/all";
            requests.events = "/events/admin/all";
            requests.assignments = "/assignments/admin/all";
            requests.attendance = "/attendance/all";
            requests.registrations = "/event-registrations/all";
        } else {
            if (user.role === "faculty") {
                requests.students = "/faculty-directory/students";
            }
            requests.announcements = "/announcements";
            requests.events = "/events";
            requests.assignments = "/assignments";
        }

        if (user.role === "student") {
            requests.attendance = "/attendance/my";
            requests.submissions = "/assignments/my-submissions";
        }

        const results = await Promise.allSettled(
            Object.entries(requests).map(async ([key, url]) => {
                const response = await api.get(url);
                return [key, response.data];
            })
        );

        const loaded = {};

        results.forEach((result) => {
            if (result.status === "fulfilled") {
                const [key, value] = result.value;
                loaded[key] = value;
            }
        });

        setData(loaded);
    };

    useEffect(() => {
        if (user) {
            loadDashboard();
            if (user.role === "student") loadRegistrations();
        }
    }, [user]);

    const createAnnouncement = async (e) => {
        e.preventDefault();

        try {
            await api.post("/announcements", {
                title: e.target.title.value,
                message: e.target.message.value,
                audience: e.target.audience.value
            });

            e.target.reset();
            await loadDashboard();
            alert("Announcement created successfully");
        } catch (err) {
            alert(err.response?.data?.message || "Unable to create announcement");
        }
    };

    const createEvent = async (e) => {
        e.preventDefault();

        try {
            await api.post("/events", {
                title: e.target.title.value,
                description: e.target.description.value,
                venue: e.target.venue.value,
                eventDate: e.target.eventDate.value,
                audience: e.target.audience.value
            });

            e.target.reset();
            await loadDashboard();
            alert("Event created successfully");
        } catch (err) {
            alert(err.response?.data?.message || "Unable to create event");
        }
    };

    const createAssignment = async (e) => {
        e.preventDefault();

        try {
            await api.post("/assignments", {
                title: e.target.title.value,
                description: e.target.description.value,
                subject: e.target.subject.value,
                dueDate: e.target.dueDate.value
            });

            e.target.reset();
            await loadDashboard();
            alert("Assignment created successfully");
        } catch (err) {
            alert(err.response?.data?.message || "Unable to create assignment");
        }
    };

    const markAttendance = async (e) => {
        e.preventDefault();

        try {
            await api.post("/attendance/mark", {
                studentId: e.target.studentId.value,
                subject: e.target.subject.value,
                date: e.target.date.value,
                status: e.target.status.value
            });

            e.target.reset();
            alert("Attendance marked successfully");
        } catch (err) {
            alert(err.response?.data?.message || "Unable to mark attendance");
        }
    };

    const submitAssignment = async (e, id) => {
        e.preventDefault();

        try {
            await api.post(`/assignments/${id}/submit`, {
                submissionText: e.target.submissionText.value
            });

            e.target.reset();
            alert("Assignment submitted successfully");
            await loadDashboard();
        } catch (err) {
            alert(err.response?.data?.message || "Submission failed");
        }
    };

    const loadRegistrations = async () => {
        try {
            const response = await api.get("/event-registrations/my");
            setRegistrations(response.data.registrations || []);
        } catch (err) {
            console.error("Unable to load registrations", err);
        }
    };

    const registerEvent = async (eventId) => {
        try {
            await api.post("/event-registrations", { eventId });
            alert("Successfully registered for event");
            await loadRegistrations();
        } catch (err) {
            alert(err.response?.data?.message || "Registration failed");
        }
    };

    const cancelRegistration = async (registrationId) => {
        if (!window.confirm("Cancel this event registration?")) return;

        try {
            await api.delete(`/event-registrations/${registrationId}`);
            alert("Registration cancelled");
            await loadRegistrations();
        } catch (err) {
            alert(err.response?.data?.message || "Cancellation failed");
        }
    };

    const viewSubmissions = async (assignmentId) => {
        try {
            const response = await api.get(`/assignments/${assignmentId}/submissions`);
            setSelectedAssignment(assignmentId);
            setSelectedSubmissions(response.data.submissions || []);
        } catch (err) {
            alert(err.response?.data?.message || "Unable to load submissions");
        }
    };

    const gradeSubmission = async (e, submissionId) => {
        e.preventDefault();

        try {
            await api.patch(`/assignments/submissions/${submissionId}/grade`, {
                marks: Number(e.target.marks.value),
                feedback: e.target.feedback.value
            });

            alert("Grade saved successfully");
            await viewSubmissions(selectedAssignment);
        } catch (err) {
            alert(err.response?.data?.message || "Unable to save grade");
        }
    };

    const renderList = (items, fields) => {
        if (!items?.length) {
            return <p className="empty">No records available.</p>;
        }

        return (
            <div className="record-list">
                {items.map((item) => (
                    <div className="record" key={item._id}>
                        {fields.map((field) => (
                            <p key={field}>
                                <strong>{field}:</strong>{" "}
                                {String(item[field] ?? "-")}
                            </p>
                        ))}
                    </div>
                ))}
            </div>
        );
    };

    if (!user) {
        return (
            <main className="login-page">
                <section className="login-card">
                    <div className="brand-mark">CC</div>
                    <h1>CampusConnect</h1>
                    <p className="muted">Smart Campus Management System</p>

                    <form onSubmit={login}>
                        <label>Login as</label>
                        <select
                            className="form-select mb-3"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            <option value="student">Student</option>
                            <option value="faculty">Faculty</option>
                            <option value="admin">Administrator</option>
                        </select>

                        <label>Email address</label>
                        <input
                            className="form-control mb-3"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                        />

                        <label>Password</label>
                        <input
                            className="form-control mb-3"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                        />

                        {error && <div className="alert alert-danger">{error}</div>}

                        <button className="btn btn-primary w-100" disabled={loading}>
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    <p className="login-footer">
                        Secure access for your campus community
                    </p>
                </section>
            </main>
        );
    }

    const sections = [
        "dashboard",
        "students",
        "faculty",
        "announcements",
        "events",
        "assignments",
        "attendance",
        "submissions"
    ];

    const title = active.charAt(0).toUpperCase() + active.slice(1);

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <span className="brand-mark">CC</span>
                    <div>
                        <strong>CampusConnect</strong>
                        <small>Management Portal</small>
                    </div>
                </div>

                <div className="profile-box">
                    <div className="avatar">
                        {(user.name || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <strong>{user.name}</strong>
                        <small>{user.role}</small>
                    </div>
                </div>

                <nav>
                    {sections
                        .filter((item) => {
                            if (user.role !== "admin") {
                                return user.role === "faculty" ? !["faculty", "submissions"].includes(item) : !["students", "faculty"].includes(item);
                            }
                            return !["submissions"].includes(item);
                        })
                        .map((item) => (
                            <button
                                key={item}
                                className={active === item ? "nav-item selected" : "nav-item"}
                                onClick={() => setActive(item)}
                            >
                                {item.charAt(0).toUpperCase() + item.slice(1)}
                            </button>
                        ))}
                </nav>

                <button className="logout-button" onClick={logout}>
                    Sign Out
                </button>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <h2>{title}</h2>
                        <p>Welcome back, {user.name}</p>
                    </div>
                    <button className="btn btn-outline-primary" onClick={loadDashboard}>
                        Refresh
                    </button>
                </header>

                {active === "dashboard" && (
                    <>
                        <div className="welcome-banner">
                            <h2>Welcome to CampusConnect</h2>
                            <p>Manage your campus activities from one place.</p>
                        </div>

                        <div className="stats-grid">
                            {user.role === "admin" && <>
                                <Stat title="Students" value={data.students?.count ?? "—"} />
                                <Stat title="Faculty" value={data.faculty?.count ?? "—"} />
                                <Stat title="Attendance Records" value={data.attendance?.count ?? "—"} />
                                <Stat title="Event Registrations" value={data.registrations?.count ?? "—"} />
                            </>}

                            <Stat title="Announcements" value={data.announcements?.count ?? "—"} />
                            <Stat title="Events" value={data.events?.count ?? "—"} />
                            <Stat title="Assignments" value={data.assignments?.count ?? "—"} />

                            {user.role === "student" && (
                                <Stat title="Attendance" value={`${data.attendance?.percentage ?? 0}%`} />
                            )}
                        </div>

                        <section className="panel">
                            <h3>Recent Announcements</h3>
                            {renderList(data.announcements?.announcements, ["title", "message", "audience"])}
                        </section>

                        <section className="panel">
                            <h3>Upcoming Events</h3>
                            {renderList(data.events?.events, ["title", "venue", "eventDate"])}
                        </section>

                        {user.role === "admin" && (
                            <section className="panel">
                                <h3>Campus Overview</h3>
                                <p><strong>Total Students:</strong> {data.students?.count ?? 0}</p>
                                <p><strong>Total Faculty:</strong> {data.faculty?.count ?? 0}</p>
                                <p><strong>Total Attendance Records:</strong> {data.attendance?.count ?? 0}</p>
                                <p><strong>Total Event Registrations:</strong> {data.registrations?.count ?? 0}</p>
                                <p><strong>Total Assignments:</strong> {data.assignments?.count ?? 0}</p>
                            </section>
                        )}
                    </>
                )}

                {active === "students" && ["admin", "faculty"].includes(user.role) && (
                    <section className="panel">
                        <h3>Student Directory</h3>
                        {renderList(data.students?.students, ["name", "registerNumber", "email", "department", "year", "isActive"])}
                    </section>
                )}

                {active === "faculty" && user.role === "admin" && (
                    <section className="panel">
                        <h3>Faculty Directory</h3>
                        {renderList(data.faculty?.faculty, ["name", "employeeId", "email", "department", "designation", "isActive"])}
                    </section>
                )}

                {active === "announcements" && (
                    <>
                        {user.role === "admin" && (
                            <section className="panel">
                                <h3>Create Announcement</h3>
                                <form onSubmit={createAnnouncement}>
                                    <input name="title" className="form-control mb-3" placeholder="Title" required />
                                    <textarea name="message" className="form-control mb-3" placeholder="Message" required />
                                    <select name="audience" className="form-select mb-3">
                                        <option value="all">Everyone</option>
                                        <option value="students">Students</option>
                                        <option value="faculty">Faculty</option>
                                    </select>
                                    <button className="btn btn-primary">Publish Announcement</button>
                                </form>
                            </section>
                        )}
                        <section className="panel">
                            <h3>Announcements</h3>
                            {renderList(data.announcements?.announcements, ["title", "message", "audience"])}
                        </section>
                    </>
                )}

                {active === "events" && (
                    <>
                        {user.role === "admin" && (
                            <section className="panel">
                                <h3>Create Event</h3>
                                <form onSubmit={createEvent}>
                                    <input name="title" className="form-control mb-3" placeholder="Event title" required />
                                    <textarea name="description" className="form-control mb-3" placeholder="Description" required />
                                    <input name="venue" className="form-control mb-3" placeholder="Venue" required />
                                    <input name="eventDate" type="datetime-local" className="form-control mb-3" required />
                                    <select name="audience" className="form-select mb-3">
                                        <option value="all">Everyone</option>
                                        <option value="students">Students</option>
                                        <option value="faculty">Faculty</option>
                                    </select>
                                    <button className="btn btn-primary">Create Event</button>
                                </form>
                            </section>
                        )}
                        <section className="panel">
                            <h3>Events</h3>
                            {(data.events?.events || []).map((event) => (
                                <div className="record" key={event._id}>
                                    <h5>{event.title}</h5>
                                    <p>{event.description}</p>
                                    <p><strong>Venue:</strong> {event.venue || "-"}</p>
                                    <p><strong>Date:</strong> {event.eventDate ? new Date(event.eventDate).toLocaleString() : "-"}</p>

                                    {user.role === "student" && (
                                        registrations.some((item) => item.event?._id === event._id) ? (
                                            <span className="badge text-bg-success">Registered</span>
                                        ) : (
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => registerEvent(event._id)}
                                            >
                                                Register
                                            </button>
                                        )
                                    )}
                                </div>
                            ))}

                            {user.role === "student" && (
                                <div className="mt-4">
                                    <h4>My Event Registrations</h4>
                                    {registrations.length === 0 && <p className="empty">No event registrations yet.</p>}

                                    {registrations.map((item) => (
                                        <div className="record" key={item._id}>
                                            <strong>{item.event?.title || "Event"}</strong>
                                            <p>{item.event?.venue || "-"}</p>
                                            <button
                                                className="btn btn-outline-danger btn-sm"
                                                onClick={() => cancelRegistration(item._id)}
                                            >
                                                Cancel Registration
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}

                {active === "assignments" && (
                    <>
                        {user.role === "faculty" && (
                            <section className="panel">
                                <h3>Create Assignment</h3>
                                <form onSubmit={createAssignment}>
                                    <input name="title" className="form-control mb-3" placeholder="Assignment title" required />
                                    <textarea name="description" className="form-control mb-3" placeholder="Description" required />
                                    <input name="subject" className="form-control mb-3" placeholder="Subject" required />
                                    <input name="dueDate" type="datetime-local" className="form-control mb-3" required />
                                    <button className="btn btn-primary">Create Assignment</button>
                                </form>
                            </section>
                        )}
                        <section className="panel">
                            <h3>Assignments</h3>
                            {(data.assignments?.assignments || []).map((item) => (
                                <div className="record" key={item._id}>
                                    <h5>{item.title}</h5>
                                    <p>{item.description}</p>
                                    <p><strong>Subject:</strong> {item.subject}</p>
                                    <p><strong>Due:</strong> {new Date(item.dueDate).toLocaleString()}</p>
                                    {user.role === "student" && (
                                        <form onSubmit={(e) => submitAssignment(e, item._id)}>
                                            <textarea name="submissionText" className="form-control mb-2" placeholder="Enter your submission" required />
                                            <button className="btn btn-primary btn-sm">Submit Assignment</button>
                                        </form>
                                    )}
                                </div>
                            ))}
                        </section>
                    </>
                )}

                {active === "attendance" && (
                    <>
                        {user.role === "faculty" && (
                            <section className="panel">
                                <h3>Mark Attendance</h3>
                                <form onSubmit={markAttendance}>
                                    <select name="studentId" className="form-select mb-3" required>
                                        <option value="">Select Student</option>
                                        {(data.students?.students || []).map((student) => (
                                            <option key={student._id} value={student._id}>
                                                {student.name} - {student.registerNumber}
                                            </option>
                                        ))}
                                    </select>
                                    <input name="subject" className="form-control mb-3" placeholder="Subject" required />
                                    <input name="date" type="date" className="form-control mb-3" required />
                                    <select name="status" className="form-select mb-3">
                                        <option value="present">Present</option>
                                        <option value="absent">Absent</option>
                                        <option value="late">Late</option>
                                    </select>
                                    <button className="btn btn-primary">Mark Attendance</button>
                                </form>
                            </section>
                        )}
                        <section className="panel">
                            <h3>Attendance Records</h3>
                            <p><strong>Attendance percentage:</strong> {data.attendance?.percentage ?? "—"}%</p>
                            {renderList(data.attendance?.attendance, ["subject", "date", "status"])}
                        </section>
                    </>
                )}

                {active === "submissions" && user.role === "student" && (
                    <section className="panel">
                        <h3>My Submissions</h3>
                        {renderList(data.submissions?.submissions, ["submissionText", "marks", "feedback"])}
                    </section>
                )}

                {active === "submissions" && user.role === "faculty" && (
                    <>
                        <section className="panel">
                            <h3>Select Assignment to Grade</h3>
                            {(data.assignments?.assignments || []).map((item) => (
                                <div className="record" key={item._id}>
                                    <h5>{item.title}</h5>
                                    <p>{item.subject}</p>
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => viewSubmissions(item._id)}
                                    >
                                        View Submissions
                                    </button>
                                </div>
                            ))}
                        </section>

                        {selectedAssignment && (
                            <section className="panel">
                                <h3>Student Submissions</h3>
                                {selectedSubmissions.length === 0 && (
                                    <p className="empty">No submissions found for this assignment.</p>
                                )}

                                {selectedSubmissions.map((submission) => (
                                    <div className="record" key={submission._id}>
                                        <h5>{submission.student?.name || "Student"}</h5>
                                        <p><strong>Register number:</strong> {submission.student?.registerNumber || "-"}</p>
                                        <p><strong>Submission:</strong> {submission.submissionText}</p>
                                        <p><strong>Submitted:</strong> {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : "-"}</p>

                                        <form onSubmit={(e) => gradeSubmission(e, submission._id)}>
                                            <label>Marks (0–100)</label>
                                            <input
                                                name="marks"
                                                type="number"
                                                min="0"
                                                max="100"
                                                defaultValue={submission.marks ?? ""}
                                                className="form-control mb-2"
                                                required
                                            />
                                            <label>Feedback</label>
                                            <textarea
                                                name="feedback"
                                                defaultValue={submission.feedback || ""}
                                                className="form-control mb-2"
                                                placeholder="Enter feedback"
                                            />
                                            <button className="btn btn-success btn-sm">
                                                Save Grade
                                            </button>
                                        </form>
                                    </div>
                                ))}
                            </section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

function Stat({ title, value }) {
    return (
        <div className="stat-card">
            <p>{title}</p>
            <h2>{value}</h2>
        </div>
    );
}

export default App;




