import { useState, type FormEvent } from "react";
import {TextField} from "@mui/material";
import '../styles/LoginForm.css'
import laptopdev from "../assets/laptopdev.png"
import { useNavigate } from "react-router";


export default function Login() {
    const navigate = useNavigate();
    const [errorlogin, seterrorlogin] = useState(false);
    const [Email, setEmail] = useState("");
    const [Password, setPassword] = useState("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        Connexion(Email, Password)
    }

    async function Connexion(user: string, passwd: string){
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email: user, password: passwd }),
            })

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem("token", data.token);
                navigate("/");
            }
            if (response.status === 503) {
                alert("Error 503 Service unavailable try again later")
            }
            if (!response.ok){
                throw new Error(`Statut de réponse : ${response.status}`);
            }
        } catch {
            seterrorlogin(true);
        }
    }

    return (
        <>
        <div className="login-page">
            <form onSubmit={handleSubmit} className="formregister">
                <div className="primarypart">
                    <img src={laptopdev} alt="" />
                </div>
                <div className="secondarypart">
                    <label htmlFor="">
                        <TextField
                        id="emailid"
                        label="Email"
                        value={Email}
                        onChange={(event) => setEmail(event.target.value)} 
                        />
                    </label>
                    <label htmlFor="">
                        <TextField
                        id="passwordid"
                        label="Password"
                        value={Password}
                        onChange={(event) => setPassword(event.target.value)} 
                        />
                    </label>
                    <button type="submit" className="btnsendregistration">Sign in ➜</button>
                    {errorlogin && <p className="textincorrect">Invalid credentials. Please try again.</p>}
                    <div className="boxtext">
                        <p className="alreadyacctext">Don’t have an account ?</p>
                        <a href="/register">Sign up</a>
                    </div>
                </div>
            </form>
        </div>
        </>
    );
}