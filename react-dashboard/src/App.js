import React from "react";
import { BrowserRouter } from "react-router-dom";
import HomePage from "./HomePage";
import "leaflet/dist/leaflet.css";

function App() {
  return (
    <BrowserRouter>
      <HomePage />
    </BrowserRouter>
  );
}

export default App;