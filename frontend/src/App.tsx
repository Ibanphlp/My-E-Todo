
import "./styles/App.css";
import CreateMenuTodo from "./pages/TodoCreation";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import UpdateTodoMenu from "./components/TodoUpdate";
import SettingMenu from "./components/SettingForm";
import { IconButton } from "@mui/material";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";


export default function App() {
    const navigate = useNavigate();

    interface Todo {
        id: number;
        title: string;
        description: string;
        status: string;
        due_time: string;
        created_at: string;
    }

    const [todos, setTodos] = useState<Todo[]>([]);
    const [nameofpeople, setnameofpeople] = useState<string>("");
    const [pseudoofuser, setpseudoofuser] = useState<string>("");
    const [selectedTodoId, setSelectedTodoId] = useState<number | null>(null);
    const [showCreateTodo, setShowCreateTodo] = useState<boolean>(false);
    const [showSettings, setShowSettings] = useState<boolean>(false);
    const [userId, setUserId] = useState<number | null>(null);

    async function GetInfoPeople(){
        const token = localStorage.getItem("token");
        const response = await fetch(`${import.meta.env.VITE_API_URL}/user`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        })

        if (response.ok){
            const data = await response.json();
            setnameofpeople(data.firstname);
            setpseudoofuser(data.name);
            setUserId(data.id);
        }
        if (response.status === 503) {
            alert("Error 503 Service unavailable try again later")
        }
        if (!response.ok){
            throw new Error(`Statut de réponse : ${response.status}`);
        }
    }

    
    function UpdateTodo(idtodo : number){
        setSelectedTodoId(idtodo);
    }

    async function DeleteTodo(idtodofordelete : number){
        const token = localStorage.getItem("token");
        const response = await fetch(`${import.meta.env.VITE_API_URL}/todos/${idtodofordelete}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
        })
        if (response.ok){
            GetTodosId();
        }
        if (response.status === 503) {
            alert("Error 503 Service unavailable try again later")
        }
        if (!response.ok){
            throw new Error(`Statut de réponse : ${response.status}`);
        }
    }

    async function GetUserIsLogin(){
        const token = localStorage.getItem("token");
        if (token === null){
            navigate("/login");
        }
    }

    async function GetTodosId() {
        const token = localStorage.getItem("token");
        const response = await fetch(`${import.meta.env.VITE_API_URL}/user/todos`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
        })
        if (response.ok){
            const data = await response.json();
            if (Array.isArray(data)) {
                setTodos(data);
            } else {
                throw new Error("Champs Invalid. Try again.");
            }
        }
        if (response.status === 503) {
            alert("Error 503 Service unavailable try again later")
        }
        if (!response.ok){
            throw new Error(`Statut de réponse : ${response.status}`);
        }
    }

    useEffect(() => {
        GetUserIsLogin();
        GetTodosId();
        GetInfoPeople();
    }, []);

    function Deconnect(){
        if (localStorage.getItem("token") !== null){
            localStorage.removeItem("token");
            navigate("/login");
        } else {
            navigate("/login");
            throw new Error("Aucun token existe");
        }
    }

    return (
        <div className="app-container">
            <nav className="sidebar">
                <div className="boxinsidebar">
                    <button className="create-todo-but button-style" onClick={() => {
                        setShowSettings(false);
                        setShowCreateTodo(true);
                    }}>
                        <AddIcon /> Create todo
                    </button>

                    <button className="sidebar-settings-button" onClick={() => {
                        setShowCreateTodo(false);
                        setShowSettings(true);
                    }}>
                        <SettingsIcon /> Settings
                    </button>
                </div>

                <div className="blockbottomsidebar">
                    <p>{nameofpeople} {pseudoofuser}</p>

                    <IconButton onClick={Deconnect}
                        className="logoutButton"
                        aria-label="Se déconnecter"
                    >
                        <LogoutIcon />
                    </IconButton>
                </div>
            </nav>

            <main className="main-content">
                <h1>My Todos</h1>

                <ul className="todolist">
                    {todos.map((todo) => (
                        <li key={todo.id}>

                            <div className="primaryparttodo">
                                <h2>{todo.title}</h2>
                                <p>{todo.description}</p>
                                <p>{todo.status}</p>
                                <p>Deadline : {todo.due_time}</p>
                                <p>Create At : {todo.created_at}</p>
                            </div>

                            <div className="secondaryparttodo">
                                <IconButton onClick={() => UpdateTodo(todo.id)}
                                    className="editTodoButton"
                                    aria-label="Modifier la tâche"
                                >
                                    <EditIcon />
                                </IconButton>

                                <IconButton onClick={() => DeleteTodo(todo.id)}
                                    className="deleteTodoButton"
                                    aria-label="Supprimer la tâche"
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </div>
                        </li>
                    ))}
                </ul>
            </main>
            {selectedTodoId !== null && (
                <UpdateTodoMenu
                    todoId={selectedTodoId}
                    onClose={() => setSelectedTodoId(null)}
                    onTodoUpdated={GetTodosId}
                />
            )}
            {showCreateTodo && (
                <CreateMenuTodo
                    onTodoCreated={GetTodosId}
                    onClose={() => setShowCreateTodo(false)}
                />
            )}
            {showSettings && (
                <SettingMenu userId={userId} onClose={() => setShowSettings(false)} />
            )}
        </div>
    );
}
