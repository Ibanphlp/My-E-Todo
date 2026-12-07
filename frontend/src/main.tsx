import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router";
import Register from "./pages/Register.tsx";
import Login from "./pages/SigIn.tsx"
import Setting from "./pages/SettingPage.tsx"
import './styles/index.css'
import './styles/DarkMode.css'
import App from './App.tsx'

// Garde le thème choisi même après un rafraîchissement de la page.
if (localStorage.getItem("darkMode") === "true") {
  document.documentElement.classList.add("dark-mode");
}

const rootElement = document.getElementById("root");
if (rootElement === null) {
  throw new Error("No #root element found in index.html");
}

createRoot(rootElement).render(
<StrictMode>
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path='/todocreate' element={<App />}></Route>
      <Route path='/setting' element={<Setting />}></Route>
    </Routes>
  </BrowserRouter>
</StrictMode>
);
