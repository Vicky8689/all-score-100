
import React, { useEffect, useState } from "react";
import "./Services.css";
import { getCourses } from "../../Services/commonService";
import { useNavigate } from "react-router-dom";

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getCourses();
        setCourses(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <section className="courses-wrapper" id="courses-section">
      <div className="course-heading">
        <span className="course-subtitle">OUR COURSES</span>

        <h2>
          Courses Built Specifically
          <br className="desktop-break" /> For Your Career
        </h2>

        <p>
          Structured learning paths for NEET, JEE &amp; MHT-CET preparation.
        </p>
      </div>

      {loading ? (
        <div className="course-message">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="course-message">No courses available right now.</div>
      ) : (
        <div className="course-grid">
          {courses.map((course, index) => (
            <article
              className="modern-course-card"
              key={course.courseId ?? course.CourseId ?? index}
              data-aos="fade-up"
              data-aos-delay={Math.min(index * 100, 400)}
            >
              <div className="card-top">
                <div className="course-icon">
                  <i className="fas fa-graduation-cap" aria-hidden="true"></i>
                </div>

                <span className="course-badge">Popular</span>
              </div>

              <div className="course-content">
                <h3>{course.title ?? course.Title}</h3>

                <p>
                  {course.description ??
                    course.Description ??
                    "Explore our structured learning resources and prepare with confidence."}
                </p>

                <div className="course-features">
                  <span className="feature">📚 Notes</span>
                  <span className="feature">🎥 Videos</span>
                  <span className="feature">📝 Tests</span>
                </div>

                <div className="course-footer">
                  <span className="students">500+ Students</span>

                  <button
                    type="button"
                    className="explore-btn"
                    onClick={() =>
                      navigate(
                        `/courses/${course.courseId ?? course.CourseId}/subjects`
                      )
                    }
                  >
                    Explore <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default CourseList;
