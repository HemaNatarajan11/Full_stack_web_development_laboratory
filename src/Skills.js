import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MainContent.css";

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/skills")
      .then((res) => setSkills(res.data))
      .catch((err) => console.log(err));
  }, []);

  const handleAddSkill = async () => {
    if (!newSkill) return alert("Enter skill name");
    const res = await axios.post("http://localhost:5000/api/skills", {
      name: newSkill,
    });
    setSkills([...skills, res.data]);
    setNewSkill("");
  };

  const handleEditSkill = async (skill) => {
    const newName = prompt("Enter new skill name", skill.name);
    if (newName) {
      const res = await axios.put(
        `http://localhost:5000/api/skills/${skill._id}`,
        { name: newName }
      );
      setSkills(skills.map((s) => (s._id === skill._id ? res.data : s)));
    }
  };

  const handleDeleteSkill = async (id) => {
    await axios.delete(`http://localhost:5000/api/skills/${id}`);
    setSkills(skills.filter((s) => s._id !== id));
  };

  return (
    <section id="skills" className="section skills">
      <h2>Skills</h2>

      <div className="add-skill">
        <input
          type="text"
          placeholder="New Skill"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
        />
        <button onClick={handleAddSkill}>Add Skill</button>
      </div>

      <ul className="skills-list">
        {skills.map((skill) => (
          <li key={skill._id}>
            {skill.name}
            <button onClick={() => handleEditSkill(skill)}>Edit</button>
            <button onClick={() => handleDeleteSkill(skill._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Skills;
