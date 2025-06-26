import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from "../../apiConfig";

function Register() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const navigate = useNavigate();
    
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        try {
            await axios.post(`${API_BASE_URL}/register`, {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                password_confirmation: formData.confirmPassword,
            });
            alert('Signup successful');
            navigate('/login');
        } catch (error) {
            console.error('Signup failed', error);
            alert('Signup failed. Please check your inputs.');
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-body">
                            <h2 className="text-center">Register</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label>Name:</label>
                                    <input type="text" name="name" className="form-control" onChange={handleChange} required />
                                </div>
                                <div className="mb-3">
                                    <label>Email:</label>
                                    <input type="email" name="email" className="form-control" onChange={handleChange} required />
                                </div>
                                <div className="mb-3">
                                    <label>Password:</label>
                                    <input type="password" name="password" className="form-control" onChange={handleChange} required />
                                </div>
                                <div className="mb-3">
                                    <label>Confirm Password:</label>
                                    <input type="password" name="confirmPassword" className="form-control" onChange={handleChange} required />
                                </div>
                                <button type="submit" className="btn btn-success w-100">Register</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;
