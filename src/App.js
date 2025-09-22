import React, { useState, useEffect } from "react";
import Login from "./Login";
import Sidebar from "./Sidebar";
import Hero from "./Hero";
import About from "./About";
import Projects from "./Projects";
import Skills from "./Skills";
import Contact from "./Contact";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = () => setIsLoggedIn(true);

  if (!isLoggedIn) {
    return (
      <div className="App">
        <Login onLogin={handleLogin} />
      </div>
    );
  }
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };
  return (
    <div className="App">
      <button
        onClick={handleLogout}
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: "#e094deff",
          color: "#121111ff",
          borderRadius: "4px",
          padding: "5px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
      <Sidebar />
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Contact />

      <Sidebar />
    </div>
  );
}

export default App;
