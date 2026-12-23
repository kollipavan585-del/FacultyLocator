import { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/faculty";

function App() {
  const [name, setName] = useState("");
  const [faculty, setFaculty] = useState([]);
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState("");

  // Check college timings
  const isCollegeTime = () => {
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();

    return minutes >= 525 && minutes < 945;
  };

  // Search faculty
  const searchFaculty = async (e) => {
    e.preventDefault();

    setLocation(null);
    setFaculty([]);
    setMessage("");

    try {
      const res = await axios.get(`${API}/search`, {
        params: { name: name.trim() }
      });

      setFaculty(res.data);

      if (res.data.length === 0) {
        setMessage("Faculty not found");
      }
    } catch (error) {
      setMessage("Unable to search faculty");
    }
  };

  // Find current faculty location
  const findLocation = async (id) => {
    setLocation(null);
    setMessage("");

    if (!isCollegeTime()) {
      setMessage(
        "College Closed! Timings: 8:45 AM - 3:45 PM"
      );
      return;
    }

    try {
      const res = await axios.get(
        `${API}/${id}/current`
      );

      setLocation(res.data);
    } catch (error) {
      setMessage("Unable to get faculty location");
    }
  };

  return (
    <div className="container">
      <h1>Faculty Locator</h1>

      <p>Find faculty availability and current classroom</p>

      <p>College Timings: 8:45 AM - 3:45 PM</p>

      <form onSubmit={searchFaculty}>
        <input
          type="text"
          placeholder="Enter faculty name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <button type="submit">Search</button>
      </form>

      {message && <p>{message}</p>}

      {faculty.map((f) => (
        <div className="faculty-card" key={f._id}>
          <h2>{f.name}</h2>

          <p>Email: {f.email}</p>

          <button onClick={() => findLocation(f._id)}>
            Find Location
          </button>
        </div>
      ))}

      {location && (
        <div className="faculty-card">
          <h2>Current Faculty Location</h2>

          <p>Faculty: {location.faculty}</p>
          <p>Day: {location.day}</p>
          <p>Time: {location.time}</p>
          <p>Status: {location.status}</p>
          <p>Subject: {location.subject}</p>
          <p>Year: {location.year}</p>
          <p>Room: {location.room}</p>
          <p>Start Time: {location.startTime}</p>
          <p>End Time: {location.endTime}</p>
        </div>
      )}
    </div>
  );
}

export default App;