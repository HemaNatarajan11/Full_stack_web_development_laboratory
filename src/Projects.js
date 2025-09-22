import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MainContent.css";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    github: "",
  });

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/projects")
      .then((res) => setProjects(res.data))
      .catch((err) => console.log(err));
  }, []);

  const handleAddProject = async () => {
    if (!newProject.title || !newProject.description)
      return alert("Fill all fields");
    const res = await axios.post(
      "http://localhost:5000/api/projects",
      newProject
    );
    setProjects([...projects, res.data]);
    setNewProject({ title: "", description: "", github: "" });
  };

  const handleEditProject = async (project) => {
    const newTitle = prompt("Enter new title", project.title);
    const newDesc = prompt("Enter new description", project.description);
    const newGit = prompt("Enter new GitHub URL", project.github);
    if (newTitle && newDesc) {
      const res = await axios.put(
        `http://localhost:5000/api/projects/${project._id}`,
        { title: newTitle, description: newDesc, github: newGit }
      );
      setProjects(projects.map((p) => (p._id === project._id ? res.data : p)));
    }
  };

  const handleDeleteProject = async (id) => {
    await axios.delete(`http://localhost:5000/api/projects/${id}`);
    setProjects(projects.filter((p) => p._id !== id));
  };

  return (
    <section id="projects" className="section projects">
      <h2>Projects</h2>

      <div className="add-project">
        <input
          type="text"
          placeholder="Title"
          value={newProject.title}
          onChange={(e) =>
            setNewProject({ ...newProject, title: e.target.value })
          }
        />
        <input
          type="text"
          placeholder="Description"
          value={newProject.description}
          onChange={(e) =>
            setNewProject({ ...newProject, description: e.target.value })
          }
        />
        <input
          type="text"
          placeholder="GitHub URL"
          value={newProject.github}
          onChange={(e) =>
            setNewProject({ ...newProject, github: e.target.value })
          }
        />
        <button onClick={handleAddProject}>Add Project</button>
      </div>

      <div className="project-list">
        {projects.map((project) => (
          <div className="project-card" key={project._id}>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <a href={project.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <button onClick={() => handleEditProject(project)}>Edit</button>
            <button onClick={() => handleDeleteProject(project._id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Projects;
