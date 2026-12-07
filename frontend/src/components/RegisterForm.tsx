import { useState, type FormEvent } from "react";
import { Button, Radio, TextField, FormControlLabel, FormControl, FormLabel, RadioGroup} from "@mui/material";
import '../styles/RegisterForm.css'


export default function Profile() {
    const [firstName, setFirstName] = useState<string>("");
    const [Name, setName] = useState<string>("");
    const [Email, setEmail] = useState<string>("");
    const [Password, setPassword] = useState<string>("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        console.log(firstName, Name, Email, Password);
    }

    return (
        <>
            <form action="" onSubmit={handleSubmit} className="formregister">
                <div className="primarypart"></div>
                <div className="secondarypart">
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
                <Button type="submit">Send Registration</Button>
                </div>
            </form>
        </>
    );
}