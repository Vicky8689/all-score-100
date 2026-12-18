    
import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5224/api";

export default function CreatePdfLecture() {
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [options, setOptions] = useState([]);
  const [lessons, setLessons] = useState([]);

  const [courseId, setCourseId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [optionId, setOptionId] = useState("");
  const [lessonId, setLessonId] = useState("");

  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load Courses
  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
    try {
      const res = await axios.get(`${API}/Maseter/courses`);
      setCourses(res.data);
    } catch (err) {
      console.error("Failed to load courses", err);
      setError("Failed to load courses.");
    }
  }

  // Load Subjects
  async function loadSubjects(id) {
    try {
      const res = await axios.get(
        `${API}/Maseter/courses/${id}/subjects`
      );
      setSubjects(res.data);
    } catch (err) {
      console.error("Failed to load subjects", err);
      setError("Failed to load subjects.");
    }
  }

  // Load Options
  async function loadOptions(id) {
    try {
      const res = await axios.get(
        `${API}/Maseter/subjects/${id}/options`
      );
      setOptions(res.data);
    } catch (err) {
      console.error("Failed to load options", err);
      setError("Failed to load options.");
    }
  }

  // Load Lessons
  async function loadLessons(id) {
    try {
      const res = await axios.get(
        `${API}/Maseter/options/${id}/lessons`
      );

      setLessons(
        res.data.filter((lesson) => lesson.isActive !== false)
      );
    } catch (err) {
      console.error("Failed to load lessons", err);
      setError("Failed to load lessons.");
    }
  }

  // Validate PDF
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      alert("Only PDF files are allowed.");
      e.target.value = "";
      setFile(null);
      return;
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      alert("PDF size cannot exceed 20 MB.");
      e.target.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  // Upload PDF
  const uploadPdf = async () => {
    if (!lessonId) {
      alert("Please select a lesson.");
      return;
    }

    if (!file) {
      alert("Please select a PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");

      const res = await axios.post(
        `${API}/Content/upload-pdf/${lessonId}`,
        formData,
        {
          params: {
            Title: title.trim(),
          },
        }
      );

      alert(
        `PDF uploaded successfully!\n${res.data.pdfUrl}`
      );

      // Clear fields
      setTitle("");
      setFile(null);

      const fileInput = document.getElementById("pdfFile");
      if (fileInput) {
        fileInput.value = "";
      }

      // Refresh lessons
      await loadLessons(optionId);

    } catch (err) {
      console.error("PDF Upload Error:", err);

      alert(
        err.response?.data?.message ||
        "PDF upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedLesson = lessons.find(
    (x) => String(x.id) === String(lessonId)
  );

  return (
    <div className="container py-4" style={{ maxWidth: 700 }}>
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">

          <h2 className="fw-bold mb-1">
            Upload Lesson PDF
          </h2>

          <p className="text-muted mb-4">
            Upload PDF notes for a selected lesson or topic.
          </p>

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {/* Course */}
          <div className="mb-3">
            <label className="form-label">Course</label>

            <select
              className="form-select"
              value={courseId}
              onChange={(e) => {
                const id = e.target.value;

                setCourseId(id);
                setSubjectId("");
                setOptionId("");
                setLessonId("");

                setSubjects([]);
                setOptions([]);
                setLessons([]);

                setError("");

                if (id) loadSubjects(id);
              }}
            >
              <option value="">Select Course</option>

              {courses.map((x) => (
                <option key={x.courseId} value={x.courseId}>
                  {x.title}
                </option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="mb-3">
            <label className="form-label">Subject</label>

            <select
              className="form-select"
              value={subjectId}
              disabled={!courseId}
              onChange={(e) => {
                const id = e.target.value;

                setSubjectId(id);
                setOptionId("");
                setLessonId("");

                setOptions([]);
                setLessons([]);

                setError("");

                if (id) loadOptions(id);
              }}
            >
              <option value="">Select Subject</option>

              {subjects.map((x) => (
                <option key={x.subjectId} value={x.subjectId}>
                  {x.name}
                </option>
              ))}
            </select>
          </div>

          {/* Option */}
          <div className="mb-3">
            <label className="form-label">Option</label>

            <select
              className="form-select"
              value={optionId}
              disabled={!subjectId}
              onChange={(e) => {
                const id = e.target.value;

                setOptionId(id);
                setLessonId("");
                setLessons([]);

                setError("");

                if (id) loadLessons(id);
              }}
            >
              <option value="">Select Option</option>

              {options.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.optionName}
                </option>
              ))}
            </select>
          </div>

          {/* Lesson */}
          <div className="mb-3">
            <label className="form-label">
              Lesson / Topic
            </label>

            <select
              className="form-select"
              value={lessonId}
              disabled={!optionId}
              onChange={(e) => setLessonId(e.target.value)}
            >
              <option value="">Select Lesson</option>

              {lessons.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.srNo}. {x.topicName}
                </option>
              ))}
            </select>
          </div>

          {/* Existing PDF */}
          {selectedLesson?.pdfUrl && (
            <div className="alert alert-info">
              <strong>Existing PDF:</strong>
              <br />
              <a
                href={selectedLesson.pdfUrl}
                target="_blank"
                rel="noreferrer"
              >
                View Current PDF
              </a>
              <p className="mb-0 mt-1">
                Uploading a new PDF will replace the saved URL.
              </p>
            </div>
          )}

          {/* PDF Title */}
          <div className="mb-3">
            <label className="form-label">
              PDF Title (Optional)
            </label>

            <input
              type="text"
              className="form-control"
              value={title}
              placeholder="Enter PDF title"
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* PDF File */}
          <div className="mb-4">
            <label className="form-label">
              Select PDF File
            </label>

            <input
              id="pdfFile"
              type="file"
              className="form-control"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
            />

            <small className="text-muted">
              PDF only. Maximum size: 20 MB.
            </small>

            {file && (
              <div className="mt-2">
                Selected: <strong>{file.name}</strong>
              </div>
            )}
          </div>

          {/* Upload Button */}
          <button
            type="button"
            className="btn btn-primary"
            onClick={uploadPdf}
            disabled={loading || !lessonId || !file}
          >
            {loading ? "Uploading..." : "Upload PDF"}
          </button>

        </div>
      </div>
    </div>
  );
}
