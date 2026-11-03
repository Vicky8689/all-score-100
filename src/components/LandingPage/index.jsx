import React, { useEffect, useState } from "react";
import "../../assets/bootstrap.min.css";
import AOS from "aos";
import "aos/dist/aos.css";

import Navbar from "../NavBar/Navbar";
import SuccessStories from "../SuccessStories/SuccessStories";
import Services from "../CourseCard/Services";
import Blog from "../Blog/Blog";
import Team from "../Team/Team";
import Testimonial from "../Testimonial/Testimonial";
import Contact from "../Contact/Contact";
import Footer from "../Footer/Footer";
import About from "../About/About";
import CustomCarousel from "../CustomCarousel/CustomCarousel";

import { getFacts } from "../../Services/commonService";

const Index = () => {

  const [facts, setFacts] = useState([]);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
    });

    fetchFacts();
  }, []);

  const fetchFacts = async () => {
    try {
      const data = await getFacts();
      setFacts(data);
    } catch (error) {
      console.error("Error loading facts:", error);
    }
  };

  return (
    <>
      <CustomCarousel />

      {facts.length > 0 && (
        <div className="container-fluid bg-secondary py-5">
          <div className="container">
            <div className="row g-4">
              {facts.map((fact, index) => (
                <div
                  className="col-lg-3 col-md-6"
                  key={fact.factId}
                  data-aos="fade-up"
                  data-aos-delay={(index + 1) * 100}
                >
                  <div className="h-100 rounded-4 bg-white shadow-sm border-0 px-4 py-4 d-flex align-items-center justify-content-center text-center">
                    <div className="d-flex align-items-center justify-content-center flex-wrap gap-3">
                      <h1 className="mb-0 text-primary fw-bold">{fact.title}</h1>
                      <h5 className="mb-0 text-secondary fw-semibold">{fact.description}</h5>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <About />
<section id="courses-section">
  <Services />
</section>
      <SuccessStories />
      <Blog />
      <Team />
      <Testimonial />
      <Contact />
    </>
  );
};

export default Index;