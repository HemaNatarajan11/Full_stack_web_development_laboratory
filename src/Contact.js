import React, { useState } from "react";
import axios from "axios";
import "./MainContent.css";

const Contact = () => {
  const [contact, setContact] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [contactError, setContactError] = useState("");
  const [contactSuccess, setContactSuccess] = useState("");

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactError("");
    setContactSuccess("");

    if (!contact.name || !contact.email || !contact.message) {
      setContactError("All fields are required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contact.email)) {
      setContactError("Enter a valid email address");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/contact",
        contact
      );
      setContactSuccess(res.data.success);
      setContact({ name: "", email: "", message: "" });
    } catch (err) {
      setContactError(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <section id="contact" className="section contact">
      <h2 className="contact-title">Contact Me</h2>
      <div className="contact-container">
        <div className="contact-form">
          <form onSubmit={handleContactSubmit}>
            <input
              type="text"
              placeholder="Your Name"
              value={contact.name}
              onChange={(e) => setContact({ ...contact, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="Your Email"
              value={contact.email}
              onChange={(e) =>
                setContact({ ...contact, email: e.target.value })
              }
            />
            <textarea
              placeholder="Your Message"
              rows="6"
              value={contact.message}
              onChange={(e) =>
                setContact({ ...contact, message: e.target.value })
              }
            ></textarea>
            <button type="submit">Send Message</button>
            {contactError && <p className="error">{contactError}</p>}
            {contactSuccess && <p className="success">{contactSuccess}</p>}
          </form>
        </div>

        <div className="contact-links">
          <a
            href="https://www.linkedin.com/in/hemanatarajan15/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-linkedin"></i> LinkedIn
          </a>
          <a
            href="https://github.com/HemaNatarajan11"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-github"></i> GitHub
          </a>
          <a href="tel:+1234567890">
            <i className="fas fa-phone-alt"></i> Phone
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;
