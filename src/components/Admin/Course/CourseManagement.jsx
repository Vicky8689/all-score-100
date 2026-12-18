import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5224/api/Maseter";

/*
 * Configure each POST endpoint here.
 *
 * The Subject endpoint is based on the API you already created.
 * Course, Option, and Lesson are left as null because their POST routes
 * were not provided. Add their real routes when those APIs are available.
 */
const CREATE_ENDPOINTS = {
    course: null,

    subject: (courseId) =>
        `${API_BASE}/courses/${courseId}/subjects`,

    option: (subjectId) =>
        `${API_BASE}/subjects/${subjectId}/options`,

    lesson: (optionId) =>
        `${API_BASE}/options/${optionId}/lessons`,
};

const UPDATE_ENDPOINTS = {
    lesson: (lessonId) =>
        `${API_BASE}/lessons/${lessonId}`,
};

const DELETE_ENDPOINTS = {
    lesson: (lessonId) =>
        `${API_BASE}/lessons/${lessonId}`,
};

/*
 * This configuration drives BOTH:
 * 1. The popup fields.
 * 2. The JSON request body.
 *
 * Add/remove fields here; you do not need separate modal JSX or payload
 * construction for each entity.
 */
const FORM_CONFIG = {
    course: {
        title: "Add Course",
        fields: [
            {
                name: "title",
                label: "Course Title",
                type: "text",
                placeholder: "Enter course title",
                required: true,
                defaultValue: "",
            },
        ],
    },

    subject: {
        title: "Add Subject",
        fields: [
            {
                name: "name",
                label: "Subject Name",
                type: "text",
                placeholder: "Physics / Chemistry / Mathematics",
                required: true,
                defaultValue: "",
            },
            {
                name: "description",
                label: "Description",
                type: "textarea",
                placeholder: "Enter subject description",
                defaultValue: "",
            },
            {
                name: "isActive",
                label: "Active",
                type: "checkbox",
                defaultValue: true,
            },
            {
                name: "pqTime",
                label: "PQ Time (Minutes)",
                type: "number",
                min: 0,
                required: true,
                defaultValue: 60,
            },
        ],
    },

    option: {
        title: "Add Option",
        fields: [
            {
                name: "optionName",
                label: "Option Name",
                type: "text",
                placeholder: "Class 11 & 12",
                required: true,
                defaultValue: "",
            },
            {
                name: "description",
                label: "Description",
                type: "textarea",
                defaultValue: "",
            },
            {
                name: "isActive",
                label: "Active",
                type: "checkbox",
                defaultValue: true,
            },
        ],
    },

    lesson: {
        title: "Add Lesson / Topic",
        fields: [
            {
                name: "srNo",
                label: "Serial Number",
                type: "number",
                min: 1,
                required: true,
                defaultValue: 1,
            },
            {
                name: "topicName",
                label: "Topic Name",
                type: "text",
                required: true,
                defaultValue: "",
            },
            {
                name: "lectureType",
                label: "Lecture Type",
                type: "select",
                options: ["Video", "Recorded", "Live"],
                defaultValue: "Video",
            },
            {
                name: "notesType",
                label: "Notes Type",
                type: "select",
                options: ["Theory", "Numerical", "Both"],
                defaultValue: "Theory",
            },
            {
                name: "testSeries",
                label: "Test Series",
                type: "select",
                options: ["Mock Test", "Practice Test", "None"],
                defaultValue: "Mock Test",
            },
            {
                name: "pdfUrl",
                label: "PDF URL",
                type: "text",
                defaultValue: "",
            },
            {
                name: "examId",
                label: "Exam ID",
                type: "number",
                min: 1,
                defaultValue: "",
            },
            {
                name: "notesId",
                label: "Notes ID",
                type: "number",
                min: 1,
                defaultValue: "",
            },
            {
                name: "isActive",
                label: "Active",
                type: "checkbox",
                defaultValue: true,
            },
        ],
    },
};

// Build initial form values directly from the selected entity configuration.
const createInitialForm = (type) => {
    const fields = FORM_CONFIG[type]?.fields || [];

    return fields.reduce((values, field) => {
        values[field.name] =
            field.defaultValue !== undefined ? field.defaultValue : "";
        return values;
    }, {});
};

// Convert the dynamic form state into the JSON request body.
// Checkbox values stay Boolean; number values become numbers;
// blank optional number fields become null.
const buildRequestBody = (type, formValues) => {
    const fields = FORM_CONFIG[type]?.fields || {};

    return Object.keys(formValues).reduce((payload, key) => {
        const field = fields.find((item) => item.name === key);
        const value = formValues[key];

        if (field?.type === "number") {
            payload[key] = value === "" ? null : Number(value);
        } else if (field?.type === "checkbox") {
            payload[key] = Boolean(value);
        } else if (typeof value === "string") {
            payload[key] = value.trim();
        } else {
            payload[key] = value;
        }

        return payload;
    }, {});
};

export default function CourseManagement() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const [expandedCourses, setExpandedCourses] = useState({});
    const [expandedSubjects, setExpandedSubjects] = useState({});
    const [expandedOptions, setExpandedOptions] = useState({});

    const [modal, setModal] = useState({
        show: false,
        type: "",
        parentId: null,
        parentName: "",
    });

    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);

    // Common GET API method.
    const getData = async (url) => {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        return response.json();
    };

    // Load complete hierarchy: Course -> Subject -> Option -> Lesson.
    const loadCourses = async () => {
        try {
            setLoading(true);
            setError("");

            const courseData = await getData(`${API_BASE}/courses`);

            const completeCourses = await Promise.all(
                courseData.map(async (course) => {
                    const subjects = await getData(
                        `${API_BASE}/courses/${course.courseId}/subjects`
                    );

                    const completeSubjects = await Promise.all(
                        subjects.map(async (subject) => {
                            const options = await getData(
                                `${API_BASE}/subjects/${subject.subjectId}/options`
                            );

                            const completeOptions = await Promise.all(
                                options.map(async (option) => {
                                    const lessons = await getData(
                                        `${API_BASE}/options/${option.id}/lessons`
                                    );

                                    return {
                                        ...option,
                                        lessons,
                                    };
                                })
                            );

                            return {
                                ...subject,
                                options: completeOptions,
                            };
                        })
                    );

                    return {
                        ...course,
                        subjects: completeSubjects,
                    };
                })
            );

            setCourses(completeCourses);
        } catch (err) {
            console.error("Load courses error:", err);
            setError(err.message || "Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCourses();
        // loadCourses is intentionally called once when this page mounts.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Expand / collapse methods.
    const toggleCourse = (id) => {
        setExpandedCourses((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const toggleSubject = (id) => {
        setExpandedSubjects((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const toggleOption = (id) => {
        setExpandedOptions((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    // Open the same dynamic popup for any configured entity type.
    const openModal = (type, parentId = null, parentName = "") => {
        if (!FORM_CONFIG[type]) {
            alert(`Form configuration for ${type} is not available.`);
            return;
        }

        setForm(createInitialForm(type));
        setModal({
            show: true,
            type,
            parentId,
            parentName,
        });
    };

    const closeModal = () => {
        if (saving) return;

        setModal({
            show: false,
            type: "",
            parentId: null,
            parentName: "",
        });
        setForm({});
    };

    // Handles text, textarea, number and select fields.
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // Validate required values from the same configuration.
    const validateForm = (type, values) => {
        const fields = FORM_CONFIG[type]?.fields || [];

        for (const field of fields) {
            if (!field.required) continue;

            const value = values[field.name];

            if (
                value === undefined ||
                value === null ||
                (typeof value === "string" && value.trim() === "")
            ) {
                return `${field.label} is required.`;
            }

            if (field.type === "number" && Number.isNaN(Number(value))) {
                return `${field.label} must be a valid number.`;
            }

            if (
                field.type === "number" &&
                field.min !== undefined &&
                Number(value) < field.min
            ) {
                return `${field.label} must be at least ${field.min}.`;
            }
        }

        return "";
    };

    // Generate the JSON body dynamically and submit it to the configured endpoint.
    const handleSubmit = async (e) => {
        e.preventDefault();

        const { type, parentId } = modal;
        const endpoint = CREATE_ENDPOINTS[type];

        if (!endpoint) {
            alert(`POST API for ${type} is not configured yet.`);
            return;
        }

        const validationError = validateForm(type, form);
        if (validationError) {
            alert(validationError);
            return;
        }

        const requestBody = buildRequestBody(type, form);

        try {
            setSaving(true);

            const url =
                typeof endpoint === "function" ? endpoint(parentId) : endpoint;

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });

            const responseData = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    responseData?.message ||
                    responseData?.title ||
                    responseData?.detail ||
                    `Failed to add ${type}. HTTP ${response.status}`
                );
            }

            alert(`${FORM_CONFIG[type].title.replace(/^Add\s+/, "")} added successfully!`);

            // Close before refreshing, since closeModal blocks while saving.
            setModal({
                show: false,
                type: "",
                parentId: null,
                parentName: "",
            });
            setForm({});

            await loadCourses();

            // Expand the parent so the newly added record is visible.
            if (type === "subject") {
                setExpandedCourses((prev) => ({
                    ...prev,
                    [parentId]: true,
                }));
            } else if (type === "option") {
                setExpandedSubjects((prev) => ({
                    ...prev,
                    [parentId]: true,
                }));
            } else if (type === "lesson") {
                setExpandedOptions((prev) => ({
                    ...prev,
                    [parentId]: true,
                }));
            }
        } catch (err) {
            console.error("Save error:", err);
            alert(err.message || "Failed to save record.");
        } finally {
            setSaving(false);
        }
    };

    // Render popup inputs from FORM_CONFIG.
    const renderDynamicField = (field) => {
        const commonProps = {
            id: `field-${field.name}`,
            name: field.name,
            value: form[field.name] ?? "",
            onChange: handleChange,
            required: Boolean(field.required),
            placeholder: field.placeholder || "",
            min: field.min,
        };

        if (field.type === "checkbox") {
            return (
                <div className="form-check" key={field.name}>
                    <input
                        id={`field-${field.name}`}
                        type="checkbox"
                        className="form-check-input"
                        name={field.name}
                        checked={Boolean(form[field.name])}
                        onChange={handleChange}
                    />
                    <label
                        className="form-check-label"
                        htmlFor={`field-${field.name}`}
                    >
                        {field.label}
                    </label>
                </div>
            );
        }

        if (field.type === "textarea") {
            return (
                <div className="mb-3" key={field.name}>
                    <label className="form-label" htmlFor={`field-${field.name}`}>
                        {field.label}
                        {field.required && <span className="text-danger"> *</span>}
                    </label>
                    <textarea
                        {...commonProps}
                        className="form-control"
                        rows={3}
                    />
                </div>
            );
        }

        if (field.type === "select") {
            return (
                <div className="mb-3" key={field.name}>
                    <label className="form-label" htmlFor={`field-${field.name}`}>
                        {field.label}
                        {field.required && <span className="text-danger"> *</span>}
                    </label>
                    <select {...commonProps} className="form-select">
                        {(field.options || []).map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>
            );
        }

        return (
            <div className="mb-3" key={field.name}>
                <label className="form-label" htmlFor={`field-${field.name}`}>
                    {field.label}
                    {field.required && <span className="text-danger"> *</span>}
                </label>
                <input
                    {...commonProps}
                    type={field.type || "text"}
                    className="form-control"
                />
            </div>
        );
    };

    const addButton = (label, type, parentId, parentName) => (
        <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => openModal(type, parentId, parentName)}
        >
            + {label}
        </button>
    );

    const subjectCount = courses.reduce(
        (sum, course) => sum + (course.subjects?.length || 0),
        0
    );

    const optionCount = courses.reduce(
        (sum, course) =>
            sum +
            (course.subjects || []).reduce(
                (subjectSum, subject) =>
                    subjectSum + (subject.options?.length || 0),
                0
            ),
        0
    );

    const lessonCount = courses.reduce(
        (sum, course) =>
            sum +
            (course.subjects || []).reduce(
                (subjectSum, subject) =>
                    subjectSum +
                    (subject.options || []).reduce(
                        (optionSum, option) =>
                            optionSum + (option.lessons?.length || 0),
                        0
                    ),
                0
            ),
        0
    );

    return (
        <div className="container-fluid py-4">
            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                <div>
                    <h3 className="fw-bold mb-1">Course Management</h3>
                    <p className="text-muted mb-0">
                        Manage courses, subjects, options and lessons
                    </p>
                </div>

                <div className="d-flex gap-2">
                    
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={loadCourses}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                    <button type="button"
                        onClick={() => navigate("/admin/add-course")}
                        className="btn btn-sm btn-outline-primary"
                    >
                        + Add Course
                    </button>

                    <button type="button"
                        onClick={() => navigate("/admin/Content/add-Lecture-video")}
                        className="btn btn-sm btn-outline-primary"
                    >
                        + Add Video 
                    </button>
                    <button type="button"
                        onClick={() => navigate("/admin/Content/create-from-word")}
                        className="btn btn-sm btn-outline-primary"
                    >
                        + Add Test
                    </button>

                    <button type="button"
                        onClick={() => navigate("/admin/Content/add-Lecture-Notes")}
                        className="btn btn-sm btn-outline-primary"
                    >
                        + Upload Theory
                    </button>

                </div>
            </div>

            {/* Statistics */}
            <div className="row g-3 mb-4">
                {[
                    { title: "Courses", count: courses.length },
                    { title: "Subjects", count: subjectCount },
                    { title: "Options", count: optionCount },
                    { title: "Lessons", count: lessonCount },
                ].map((item) => (
                    <div className="col-6 col-md-3" key={item.title}>
                        <div className="card shadow-sm border-0 h-100">
                            <div className="card-body">
                                <div className="text-muted">{item.title}</div>
                                <h3 className="fw-bold mb-0">{item.count}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Table */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    {loading && (
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary" />
                            <p className="mt-2">Loading course data...</p>
                        </div>
                    )}

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                            <button
                                type="button"
                                className="btn btn-sm btn-danger ms-3"
                                onClick={loadCourses}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {!loading && !error && (
                        <div className="table-responsive">
                            <table className="table table-bordered table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th style={{ width: "55px" }}>#</th>
                                        <th>Course / Subject / Lesson</th>
                                        <th>Type</th>
                                        <th>Lecture Type</th>
                                        <th>Notes Type</th>
                                        <th>Test Series</th>
                                        <th style={{ minWidth: "240px" }}>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {courses.map((course, courseIndex) => (
                                        <React.Fragment key={course.courseId}>
                                            {/* COURSE */}
                                            <tr className="table-primary">
                                                <td>{courseIndex + 1}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-link text-decoration-none fw-bold p-0 me-2"
                                                        onClick={() => toggleCourse(course.courseId)}
                                                    >
                                                        {expandedCourses[course.courseId] ? "▼" : "▶"}
                                                    </button>
                                                    📚 {course.title}
                                                </td>
                                                <td>
                                                    <span className="badge bg-primary">Course</span>
                                                </td>
                                                <td>-</td>
                                                <td>-</td>
                                                <td>-</td>
                                                <td>
                                                    {addButton(
                                                        "Add Subject",
                                                        "subject",
                                                        course.courseId,
                                                        course.title
                                                    )}
                                                </td>
                                            </tr>

                                            {/* SUBJECTS */}
                                            {expandedCourses[course.courseId] &&
                                                course.subjects?.map((subject, subjectIndex) => (
                                                    <React.Fragment key={subject.subjectId}>
                                                        <tr>
                                                            <td>
                                                                {courseIndex + 1}.{subjectIndex + 1}
                                                            </td>
                                                            <td className="ps-4">
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-link text-decoration-none p-0 me-2"
                                                                    onClick={() =>
                                                                        toggleSubject(subject.subjectId)
                                                                    }
                                                                >
                                                                    {expandedSubjects[subject.subjectId]
                                                                        ? "▼"
                                                                        : "▶"}
                                                                </button>
                                                                📖 {subject.name}
                                                            </td>
                                                            <td>
                                                                <span className="badge bg-success">
                                                                    Subject
                                                                </span>
                                                            </td>
                                                            <td>-</td>
                                                            <td>-</td>
                                                            <td>-</td>
                                                            <td>
                                                                {addButton(
                                                                    "Add Option",
                                                                    "option",
                                                                    subject.subjectId,
                                                                    subject.name
                                                                )}
                                                            </td>
                                                        </tr>

                                                        {/* OPTIONS */}
                                                        {expandedSubjects[subject.subjectId] &&
                                                            subject.options?.map((option, optionIndex) => (
                                                                <React.Fragment key={option.id}>
                                                                    <tr className="table-light">
                                                                        <td>
                                                                            {courseIndex + 1}.{subjectIndex + 1}.
                                                                            {optionIndex + 1}
                                                                        </td>
                                                                        <td className="ps-5">
                                                                            <button
                                                                                type="button"
                                                                                className="btn btn-sm btn-link text-decoration-none p-0 me-2"
                                                                                onClick={() => toggleOption(option.id)}
                                                                            >
                                                                                {expandedOptions[option.id]
                                                                                    ? "▼"
                                                                                    : "▶"}
                                                                            </button>
                                                                            📂 {option.optionName}
                                                                        </td>
                                                                        <td>
                                                                            <span className="badge bg-info text-dark">
                                                                                Option
                                                                            </span>
                                                                        </td>
                                                                        <td>-</td>
                                                                        <td>-</td>
                                                                        <td>-</td>
                                                                        <td>
                                                                            {addButton(
                                                                                "Add Lesson / Topic",
                                                                                "lesson",
                                                                                option.id,
                                                                                option.optionName
                                                                            )}
                                                                        </td>
                                                                    </tr>

                                                                    {/* LESSONS / TOPICS */}
                                                                    {expandedOptions[option.id] &&
                                                                        option.lessons?.map((lesson) => (
                                                                            <tr key={lesson.id}>
                                                                                <td>{lesson.srNo}</td>
                                                                                <td className="ps-5">
                                                                                    <span className="ms-4">
                                                                                        📄 {lesson.topicName}
                                                                                    </span>
                                                                                </td>
                                                                                <td>
                                                                                    <span className="badge bg-warning text-dark">
                                                                                        Lesson / Topic
                                                                                    </span>
                                                                                </td>
                                                                                <td>{lesson.lectureType || "-"}</td>
                                                                                <td>{lesson.notesType || "-"}</td>
                                                                                <td>{lesson.testSeries || "-"}</td>
                                                                                <td>
                                                                                    <button
                                                                                        type="button"
                                                                                        className="btn btn-sm btn-outline-secondary me-2"
                                                                                        disabled
                                                                                        title="Configure PUT endpoint"
                                                                                    >
                                                                                        Edit
                                                                                    </button>
                                                                                    <button
                                                                                        type="button"
                                                                                        className="btn btn-sm btn-outline-danger"
                                                                                        disabled
                                                                                        title="Configure DELETE endpoint"
                                                                                    >
                                                                                        Delete
                                                                                    </button>
                                                                                </td>
                                                                            </tr>
                                                                        ))}
                                                                </React.Fragment>
                                                            ))}
                                                    </React.Fragment>
                                                ))}
                                        </React.Fragment>
                                    ))}

                                    {courses.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="7" className="text-center py-4">
                                                No courses found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* DYNAMIC ADD MODAL */}
            {modal.show && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    aria-modal="true"
                    style={{ background: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header">
                                    <h5 className="modal-title">
                                        {FORM_CONFIG[modal.type]?.title || "Add Record"}
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={closeModal}
                                        disabled={saving}
                                        aria-label="Close"
                                    />
                                </div>

                                <div className="modal-body">
                                    {modal.parentName && (
                                        <div className="alert alert-light border">
                                            Parent: <strong>{modal.parentName}</strong>
                                        </div>
                                    )}

                                    {(FORM_CONFIG[modal.type]?.fields || []).map(
                                        renderDynamicField
                                    )}
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={saving}
                                    >
                                        {saving ? "Saving..." : "Save"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
