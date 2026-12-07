import { useState, type FormEvent } from "react";
import {TextField, MenuItem} from "@mui/material";
import '../styles/TodoCreateMenu.css'
import '../styles/TodoUpdate.css'

interface Props {
    onTodoCreated: () => Promise<void>;
    onClose: () => void;
}


export default function CreateTodoMenu({ onTodoCreated, onClose }: Props) {

    const [Title, setTitle] = useState<string>("");
    const [Description, setDescription] = useState<string>("");
    const [Status, setStatus] = useState<string>("");
    const [dueTime, setDueTime] = useState<string>("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        CreateTodo(Title, Description, Status, dueTime);
    }

    async function CreateTodo(title: string, descr: string, status:string, due_time: string){
            const token = localStorage.getItem("token");
            const response = await fetch(`${import.meta.env.VITE_API_URL}/todos`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ title: title, description: descr, due_time:  due_time.replace("T", " ") + ":00", status: status}),
            })

            if (response.status === 503) {
                alert("Error 503 Service unavailable try again later")
            }

            if (!response.ok) {
                throw new Error(`Statut de réponse : ${response.status}`);
            } else if (response.ok){
                await onTodoCreated();
                onClose();
            }
    }

    return (
        <>
        <div className="update-container" onClick={onClose}>
            <form onSubmit={handleSubmit} className="form-update" onClick={(event) => event.stopPropagation()}>
                <label htmlFor="">
                    <TextField
                        id="titleid"
                        label="Title"
                        value={Title}
                        onChange={(event) => setTitle(event.target.value)} 
                        required
                    />
                </label>
                <label htmlFor="">
                    <TextField
                        id="descriptionid"
                        label="Description"
                        value={Description}
                        onChange={(event) => setDescription(event.target.value)} 
                    />
                </label>
                <TextField
                    select
                    label="Status"
                    value={Status}
                    onChange={(event) => setStatus(event.target.value)}
                    required
                >
                    <MenuItem value="not started">Not Started</MenuItem>
                    <MenuItem value="todo">Todo</MenuItem>
                    <MenuItem value="in progress">In Progress</MenuItem>
                    <MenuItem value="done">Done</MenuItem>
                </TextField>
                <TextField
                    label="Date limite"
                    type="datetime-local"
                    value={dueTime}
                    onChange={(event) => setDueTime(event.target.value)}
                    slotProps={{
                        inputLabel: {
                            shrink: true
                        }
                    }}
                    required
                />

                <button type="submit" className="create-todo-but update-button">
                    Create todo
                </button>
            </form>
        </div>
        </>
    );
}