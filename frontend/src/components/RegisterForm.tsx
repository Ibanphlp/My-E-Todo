import { useState, type FormEvent } from "react";
import {TextField} from "@mui/material";
import '../styles/RegisterForm.css'
import laptopdev from "../assets/laptopdev.png"
import { useNavigate } from "react-router";


export default function Signup() {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState<string>("");
    const [Name, setName] = useState<string>("");
    const [Email, setEmail] = useState<string>("");
    const [Password, setPassword] = useState<string>("");

    async function SendDataUser(usernametest: string, passwordtest: string, nametest: string, firstnametest: string){
        alert(`${usernametest} ${passwordtest} ${nametest} ${firstnametest}`)
        if (
            typeof usernametest === "string"
            &&
            typeof passwordtest === "string"
            &&
            typeof nametest === "string"
            &&
            typeof firstnametest === "string"
            &&
            usernametest !== undefined
            &&
            passwordtest !== undefined
            &&
            nametest !== undefined
            &&
            firstnametest !== undefined
        ){
            const response = await fetch(`${import.meta.env.VITE_API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email: usernametest, name: nametest, firstname: firstnametest, password: passwordtest}),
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
        } else {
            alert("un champ contient une mauvaise valeur");
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        SendDataUser(Email, Password, Name, firstName);
    }

    return (
        <>
        <div className="register-page">
            <form action="" onSubmit={handleSubmit} className="formregister">
                <div className="primarypart">
                    <img src={laptopdev} alt="" />
                </div>
                <div className="secondarypart">
                    <div className="nameandfirst">
                        <label htmlFor="">
                            <TextField
                            id="nameid"
                            label="Name"
                            value={Name}
                            onChange={(event) => setName(event.target.value)} 
                            />
                        </label>
                        <label htmlFor="">
                            <TextField
                            id="firstnameid"
                            label="FirstName"
                            value={firstName}
                            onChange={(event) => setFirstName(event.target.value)} 
                            />
                        </label>
                    </div>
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
                    <button type="submit" className="btnsendregistration">Signup ➜</button>
                    <div className="boxtext">
                        <p className="alreadyacctext">Already have an account ?</p>
                        <a href="/login">Sign in</a>
                    </div>
                </div>
            </form>
        </div>
        </>
    );
}