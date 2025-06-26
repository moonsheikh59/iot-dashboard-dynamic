// src/components/Admin/AdminRoute.js
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const AdminRoute = () => {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) {
    return <Navigate to="/login" />;
  }

  let user = null;
  try {
    user = JSON.parse(storedUser);
  } catch (e) {
    console.error("Failed to parse user:", e);
    return <Navigate to="/login" />;
  }

  return user.userType === "admin" ? <Outlet /> : <Navigate to="/login" />;
};

export default AdminRoute;
