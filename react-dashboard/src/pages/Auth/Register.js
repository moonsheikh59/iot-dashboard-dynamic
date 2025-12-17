import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from "../../apiConfig";

function Register() {
    // --- FIX 1: Add new fields to the state ---
    const [formData, setFormData] = useState({ 
        name: '', 
        email: '', 
        password: '', 
        confirmPassword: '',
        number: '',
        address: '',
        status: '' 
    });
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
            // --- FIX 2: Send new fields to the API ---
            await axios.post(`${API_BASE_URL}/register`, {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                password_confirmation: formData.confirmPassword,
                number: formData.number,
                address: formData.address,
                status: formData.status
            });
            
            alert('Signup successful. Please check your email to verify your account.');
            navigate('/login');

        } catch (error) {
            if (error.response && error.response.data && error.response.data.errors) {
                alert(JSON.stringify(error.response.data.errors, null, 2));
            } else {
                alert('Signup failed. Please check your inputs.');
            }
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

                                {/* --- FIX 3: Add new form fields below --- */}
                                
                                <div className="mb-3">
                                    <label>Number:</label>
                                    <input type="text" name="number" className="form-control" onChange={handleChange} required />
                                </div>
                                <div className="mb-3">
                                    <label>Address:</label>
                                    <input type="text" name="address" className="form-control" onChange={handleChange} required />
                                </div>
                              
                                
                                {/* --- End of new fields --- */}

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