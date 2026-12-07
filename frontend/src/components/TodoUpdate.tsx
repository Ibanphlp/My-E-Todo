import { useEffect, useState, type FormEvent } from "react";
import {TextField, MenuItem} from "@mui/material";
import '../styles/TodoUpdate.css'

interface UpdateTodoMenuProps {
    todoId: number;
    onClose: () => void;
    onTodoUpdated: () => Promise<void>;
}


export default function TodoUpdateMenu({todoId, onClose, onTodoUpdated}: UpdateTodoMenuProps) {

    const [Title, setTitle] = useState<string>("");
    const [Description, setDescription] = useState<string>("");
    const [Status, setStatus] = useState<string>("");
    const [dueTime, setDueTime] = useState<string>("");

    async function GetTodoInfo(todoId : number){
        const token = localStorage.getItem("token");
        const response = await fetch(`${import.meta.env.VITE_API_URL}/todos/${todoId}`, {
            "method": "GET",
            "headers": {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
        })
        if (response.ok){
            const data = await response.json();
            setTitle(data.title);
            setDescription(data.description);
            setStatus(data.status);
            setDueTime(data.due_time);
        }
        if (response.status === 503) {
            alert("Error 503 Service unavailable try again later")
        }
        if (!response.ok){
            throw new Error(`Statut de réponse : ${response.status}`);
        }
    }

    useEffect(() => {
        GetTodoInfo(todoId);
    }, [todoId])

    async function SetNewInfoOfTodo(todoId: number){
        const token = localStorage.getItem("token");
        const response = await fetch(`${import.meta.env.VITE_API_URL}/todos/${todoId}`, {
            "method": "PUT",
            "headers": {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ title: Title, description: Description, due_time:  dueTime, status: Status}),
        })
        if (response.status === 503) {
            alert("Error 503 Service unavailable try again later")
        }
        if (!response.ok){
            throw new Error(`Statut de réponse : ${response.status}`);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await SetNewInfoOfTodo(todoId);
        await onTodoUpdated();
        onClose();
    }

    return (
        <>
        <div className="update-container" onClick={onClose}>
            <form onSubmit={handleSubmit} className="form-update" onClick={(event) => event.stopPropagation()}>
                <label htmlFor="">
                    <TextField
                        id="input-update"
                        label="Title"
                        value={Title}
                        onChange={(event) => setTitle(event.target.value)} 
                    />
                </label>
                <label htmlFor="">
                    <TextField
                        id="input-update"
                        label="Description"
                        value={Description}
                        onChange={(event) => setDescription(event.target.value)} 
                    />
                </label>
                <TextField
                    select
                    id="input-update"
                    label="Status"
                    value={Status}
                    onChange={(event) => setStatus(event.target.value)}
                >
                    <MenuItem value="not started">Not Started</MenuItem>
                    <MenuItem value="todo">Todo</MenuItem>
                    <MenuItem value="in progress">In Progress</MenuItem>
                    <MenuItem value="done">Done</MenuItem>
                </TextField>
                <TextField
                    label="Date limite"
                    type="datetime-local"
                    id="input-update"
                    value={dueTime}
                    onChange={(event) => setDueTime(event.target.value)}
                    slotProps={{
                        inputLabel: {
                            shrink: true
                        }
                    }}
                    required
                />

                <button type="submit" className="update-button">
                    Update Todo
                </button>
            </form>
        </div>
        </>
    );
}