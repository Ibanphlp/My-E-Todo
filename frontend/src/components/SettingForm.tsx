import { useState } from "react";
import SettingsIcon from "@mui/icons-material/Settings";
import DisplaySettingsIcon from "@mui/icons-material/DisplaySettings";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DevicesIcon from "@mui/icons-material/Devices";
// import logo from '../assets/logo.png';
import '../styles/Settings.css'
import { useNavigate } from "react-router";

interface SettingMenuProps {
    onClose?: () => void;
    userId?: number | null;
}

export default function SettingMenu({ onClose, userId }: SettingMenuProps) {
    const [showsystem, setshowsystem] = useState(true);
    const [showdisplay, setshowdisplay] = useState(false);
    const [showaccount, setshowaccount] = useState(false);
    const [showdevice, setshowdevice] = useState(false);
    const [darkMode, setDarkMode] = useState(localStorage.getItem("darkMode") === "true");
    const navigate = useNavigate();

    function ChangeDarkMode(){
        setDarkMode(!darkMode);
        localStorage.setItem("darkMode", String(!darkMode));
        document.documentElement.classList.toggle("dark-mode", !darkMode);
    }

    function ShowSystem(){
        setshowdisplay(false);
        setshowaccount(false);
        setshowdevice(false);
        setshowsystem(true);
    }
    function ShowDisplay(){
        setshowsystem(false);
        setshowaccount(false);
        setshowdevice(false);
        setshowdisplay(true);
    }
    function ShowAccountSetting(){
        setshowsystem(false);
        setshowdisplay(false);
        setshowdevice(false);
        setshowaccount(true);
    }

    function ShowDevice(){
        setshowsystem(false);
        setshowdisplay(false);
        setshowaccount(false);
        setshowdevice(true);
    }

    async function DeleteAccount() {
        if (userId === null || userId === undefined) return;

        const token = localStorage.getItem("token");

        const response = await fetch(
            `${import.meta.env.VITE_API_URL}/users/${userId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {
            localStorage.removeItem("token");
            navigate("/login");
        }
    }
    return (
        <>
        <div className={onClose ? "container-setting setting-overlay" : "container-setting"} onClick={onClose}>
            <div className="container-menu" onClick={(event) => event.stopPropagation()}>
                <div className="gauche-menusetting">
                    {/* <img className="logosetting" src={logo} alt="" /> */}
                    <ul className="liste-sidebar">
                        <li className={showsystem === true ? "active" : ""} onClick={ShowSystem}><SettingsIcon />System</li>
                        <li className={showdisplay === true ? "active" : ""} onClick={ShowDisplay}><DisplaySettingsIcon />Display</li>
                        <li className={showdevice === true ? "active" : ""} onClick={ShowDevice}><DevicesIcon />Device</li>
                        <div className="linestyle"></div>
                        <li className={showaccount === true ? "active" : ""} onClick={ShowAccountSetting}><AccountCircleIcon />Account</li>
                    </ul>
                </div>
                <div className="droite-menusetting">
                    {showsystem === true && (
                        <h1>system</h1>
                    )}
                    {showdisplay === true && (
                        <h1>display</h1>
                    )}
                    {showaccount === true && (
                        <div className="menu-account-setting">
                            <div className="accountdelete">
                                <p>Delete your account</p>
                                <button onClick={DeleteAccount} className="btn-delete-account">DELETE</button>
                            </div>
                            <div className="darkmode">
                                <p>Use a darkmode</p>
                                <label className="switch">
                                        <input type="checkbox" checked={darkMode} onChange={ChangeDarkMode} aria-label="Dark mode" />
                                        <div className="slider">
                                        <div className="circle">
                                            <svg className="cross" xmlSpace="preserve" style={{background: 'new 0 0 512 512'}} viewBox="0 0 365.696 365.696" y={0} x={0} height={6} width={6} xmlnsXlink="http://www.w3.org/1999/xlink" version="1.1" xmlns="http://www.w3.org/2000/svg">
                                            <g>
                                                <path data-original="#000000" fill="currentColor" d="M243.188 182.86 356.32 69.726c12.5-12.5 12.5-32.766 0-45.247L341.238 9.398c-12.504-12.503-32.77-12.503-45.25 0L182.86 122.528 69.727 9.374c-12.5-12.5-32.766-12.5-45.247 0L9.375 24.457c-12.5 12.504-12.5 32.77 0 45.25l113.152 113.152L9.398 295.99c-12.503 12.503-12.503 32.769 0 45.25L24.48 356.32c12.5 12.5 32.766 12.5 45.247 0l113.132-113.132L295.99 356.32c12.503 12.5 32.769 12.5 45.25 0l15.081-15.082c12.5-12.504 12.5-32.77 0-45.25zm0 0" />
                                            </g>
                                            </svg>
                                            <svg className="checkmark" xmlSpace="preserve" style={{background: 'new 0 0 512 512'}} viewBox="0 0 24 24" y={0} x={0} height={10} width={10} xmlnsXlink="http://www.w3.org/1999/xlink" version="1.1" xmlns="http://www.w3.org/2000/svg">
                                            <g>
                                                <path data-original="#000000" fill="currentColor" d="M9.707 19.121a.997.997 0 0 1-1.414 0l-5.646-5.647a1.5 1.5 0 0 1 0-2.121l.707-.707a1.5 1.5 0 0 1 2.121 0L9 14.171l9.525-9.525a1.5 1.5 0 0 1 2.121 0l.707.707a1.5 1.5 0 0 1 0 2.121z" />
                                            </g>
                                            </svg>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
        </>
    );
}