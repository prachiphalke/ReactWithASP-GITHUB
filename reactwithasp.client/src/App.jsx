import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { useEffect, useState } from 'react';
import './App.css';

// Import components from the previous App.js
import Home from "./components/Home.jsx";
import Login from "./components/Login.jsx";
import Registration from "./components/Registration.jsx";
import UserDashboard from "./components/UserDashboard.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import CabBookingPage from "./components/CabBookingPage.jsx";
import Contact from "./components/Contact.jsx";
import About from "./components/About.jsx";
import CustomerSupport from "./components/CustomerSupport.jsx";
import NodalPoint from './components/NodalPoint.jsx';
import ProfileUpdate from './components/ProfileUpdate.jsx';
import ITShiftDashboard from "./components/ITShiftDashboard.jsx";
import AddShift from './components/AddShift.jsx';

// Weather Forecast Component
function WeatherForecast() {
    const [forecasts, setForecasts] = useState();

    useEffect(() => {
        populateWeatherData();
    }, []);

    async function populateWeatherData() {
        const response = await fetch('weatherforecast');
        if (response.ok) {
            const data = await response.json();
            setForecasts(data);
        }
    }

    return (
        <div>
            <h1 id="tableLabel">Weather Forecast</h1>
            <p>This component demonstrates fetching data from the server.</p>
            {forecasts ? (
                <table className="table table-striped" aria-labelledby="tableLabel">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Temp. (C)</th>
                            <th>Temp. (F)</th>
                            <th>Summary</th>
                        </tr>
                    </thead>
                    <tbody>
                        {forecasts.map(forecast => (
                            <tr key={forecast.date}>
                                <td>{forecast.date}</td>
                                <td>{forecast.temperatureC}</td>
                                <td>{forecast.temperatureF}</td>
                                <td>{forecast.summary}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p><em>Loading... Please refresh once the ASP.NET backend has started.</em></p>
            )}
        </div>
    );
}

// Main App Component
function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registeration" element={<Registration />} />
                <Route path="/UserDashboard" element={<UserDashboard />} />
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                <Route path="/CabBooking" element={<CabBookingPage />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<About />} />
                <Route path="/support" element={<CustomerSupport />} />
                <Route path="/nodal-point" element={<NodalPoint />} />
                <Route path="/profile-update" element={<ProfileUpdate />} />
                <Route path="/ITShiftDashboard" element={<ITShiftDashboard />} />
                <Route path="/add-shift" element={<AddShift />} />
                <Route path="/weather" element={<WeatherForecast />} /> {/* Weather Component */}
            </Routes>
        </Router>
    );
}

export default App;
