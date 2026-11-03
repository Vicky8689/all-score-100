
import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import api from "../../Services/api";

import "../../assets/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./Navbar.css";

import AdmissionForm from "../AdmissionForm/AdmissionForm";

const getNavLinkClass = ({ isActive }) =>
  `nav-item nav-link${isActive ? " active-link" : ""}`;

const Navbar = () => {
  const [courseGroups, setCourseGroups] = useState([]);
  const [coursesLoaded, setCoursesLoaded] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState("");
  const [activeCategory, setActiveCategory] = useState(0);
  const loadCourseGroups = async () => {
    // Avoid duplicate calls and reuse successful data.
    if (coursesLoaded || coursesLoading) {
      return;
    }

    setCoursesLoading(true);
    setCoursesError("");

    try {
      const response = await api.get("/Courses/navbar-courses");

      // Current API response:
      // response.data.data.data = course groups
      // Also supports a response with only one data wrapper.
      const groups =
        response.data?.data?.data ?? response.data?.data;

      if (!Array.isArray(groups)) {
        throw new Error("Invalid navbar courses response.");
      }

      setCourseGroups(groups);
      setCoursesLoaded(true);
    } catch (error) {
      console.error("Failed to fetch navbar courses:", error);
      setCoursesError("Unable to load courses. Please try again.");
    } finally {
      setCoursesLoading(false);
    }
  };

  return (
    <>
      {/* Topbar */}
      <div className="container-fluid bg-dark py-2 d-none d-md-flex">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center topbar">
            <div className="top-info d-flex align-items-center" />

            <div className="text-secondary d-none d-xl-flex topbar-note">
              <div id="note">
                <big>Note: STD XI &amp; XII Sci Admissions are open</big>
              </div>
            </div>

            <div className="top-link d-flex justify-content-start">
              <a
                href="https://www.facebook.com/"
                className="bg-light nav-fill btn btn-sm-square rounded-circle"
                aria-label="Facebook"
              >
                <i className="fab fa-facebook-f text-primary" />
              </a>

              <a
                href="https://www.twitter.com/"
                className="bg-light nav-fill btn btn-sm-square rounded-circle"
                aria-label="Twitter"
              >
                <i className="fab fa-twitter text-primary" />
              </a>

              <a
                href="https://www.instagram.com/"
                className="bg-light nav-fill btn btn-sm-square rounded-circle"
                aria-label="Instagram"
              >
                <i className="fab fa-instagram text-primary" />
              </a>

              <a
                href="https://www.linkedin.com/"
                className="bg-light nav-fill btn btn-sm-square rounded-circle me-0"
                aria-label="LinkedIn"
              >
                <i className="fab fa-linkedin-in text-primary" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="container-fluid bg-primary">
        <div className="container">
          <nav className="navbar navbar-dark navbar-expand-lg py-0">
            <Link to="/home" className="navbar-brand">
              <h1 className="text-white fw-bold d-block">
                ALL SCORES <span className="text-secondary">100</span>
              </h1>
            </Link>

            <button
              type="button"
              className="navbar-toggler me-0"
              data-bs-toggle="collapse"
              data-bs-target="#navbarCollapse"
              aria-controls="navbarCollapse"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon" />
            </button>

            <div
              className="collapse navbar-collapse bg-transparent"
              id="navbarCollapse"
            >
              <div className="navbar-nav ms-auto mx-xl-auto p-0 d-flex justify-content-center align-items-center">
                <NavLink to="/home" className={getNavLinkClass}>
                  Home
                </NavLink>

                <NavLink to="/about" className={getNavLinkClass}>
                  About
                </NavLink>



{/* Courses Mega Menu */}
<div
  className="dropdown"
  onMouseEnter={loadCourseGroups}
>
  <button
    className="nav-item nav-link dropdown-toggle border-0 bg-transparent"
    type="button"
    id="coursesDropdown"
    data-bs-toggle="dropdown"
    aria-expanded="false"
    onFocus={loadCourseGroups}
    onClick={loadCourseGroups}
  >
    Courses
  </button>

  <div
    className="dropdown-menu courses-mega-menu p-3"
    aria-labelledby="coursesDropdown"
  >
    {coursesLoading && (
      <p className="mb-2">Loading categories...</p>
    )}

    {coursesError && (
      <div className="text-danger">
        {coursesError}
        <button
          type="button"
          className="btn btn-sm btn-outline-primary ms-2"
          onClick={loadCourseGroups}
        >
          Retry
        </button>
      </div>
    )}

    {!coursesLoading && !coursesError && coursesLoaded && (
      <>
        {courseGroups.length === 0 ? (
          <p>No categories available.</p>
        ) : (
          <div className="course-category-list">
            {courseGroups.map((group, index) => (
              <div
                key={group.category ?? group.Category}
                className="course-category-item"
              >
                <button
                  type="button"
                  className="course-category-button"
                  onMouseEnter={() => setActiveCategory(index)}
                  onClick={() =>
                    setActiveCategory((current) =>
                      current === index ? -1 : index
                    )
                  }
                >
                  <span>
                    {group.category ?? group.Category}
                  </span>

                  <i
                    className={`fas ${
                      activeCategory === index
                        ? "fa-chevron-up"
                        : "fa-chevron-down"
                    }`}
                  />
                </button>

                {activeCategory === index && (
                  <div className="course-category-content">
                    {(group.courses ?? []).map((course) => (
                      <Link
                        key={course.courseId}
                        to={`/courses/${course.courseId}/subjects`}
                        className="course-menu-item"
                      >
                        <span className="d-block fw-semibold">
                          {course.title}
                        </span>

                        <small className="text-muted">
                          {course.description}
                        </small>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <hr />

        <Link
  to="/home#courses-section"
  className="dropdown-item"
  onClick={() => {
    document.getElementById("courses-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }}
>
  View All Courses →
</Link>
      </>
    )}
  </div>
</div>


                <NavLink to="/notes" className={getNavLinkClass}>
                  Notes
                </NavLink>

                {/* Admissions */}
                <div className="dropdown">
                  <button
                    className="nav-item nav-link dropdown-toggle border-0 bg-transparent"
                    type="button"
                    id="admissionsDropdown"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    Admissions
                  </button>

                  <ul
                    className="dropdown-menu"
                    aria-labelledby="admissionsDropdown"
                  >
                    <li>
                      <button
                        className="dropdown-item"
                        type="button"
                        data-bs-toggle="modal"
                        data-bs-target="#admissionFormModal"
                      >
                        Admissions Form
                      </button>
                    </li>

                    <li>
                      <Link className="dropdown-item" to="/Enqueryform">
                        Enquiry Form
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Pages */}
                <div className="dropdown">
                  <button
                    className="nav-item nav-link dropdown-toggle border-0 bg-transparent"
                    type="button"
                    id="pagesDropdown"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    Pages
                  </button>

                  <ul
                    className="dropdown-menu"
                    aria-labelledby="pagesDropdown"
                  >
                    <li>
                      <NavLink className="dropdown-item" to="/our-team">
                        Our Team
                      </NavLink>
                    </li>

                    <li>
                      <NavLink
                        className="dropdown-item"
                        to="/testimonials"
                      >
                        Our Testimonials
                      </NavLink>
                    </li>

                    <li>
                      <NavLink className="dropdown-item" to="/blogs">
                        Our Blog
                      </NavLink>
                    </li>
                  </ul>
                </div>

                <NavLink to="/contact" className={getNavLinkClass}>
                  Contact
                </NavLink>
              </div>

              {/* Search */}
              <form
                className="d-flex ms-lg-3 align-items-center justify-content-center"
                onSubmit={(event) => {
                  event.preventDefault();

                  const query = new FormData(
                    event.currentTarget
                  ).get("search");

                  if (query?.toString().trim()) {
                    window.location.href =
                      `/courses?search=${encodeURIComponent(
                        query.toString().trim()
                      )}`;
                  }
                }}
              >
                <input
                  className="form-control me-2"
                  type="search"
                  name="search"
                  placeholder="Search courses"
                  aria-label="Search courses"
                />

                <button
                  className="btn btn-light"
                  type="submit"
                  aria-label="Search"
                >
                  <i className="fas fa-search" />
                </button>
              </form>
            </div>
          </nav>
        </div>
      </div>

      <AdmissionForm />
    </>
  );
};

export default Navbar;
