import TodoCreate from "../components/TodoCreateMenu";

interface Props {
    onTodoCreated: () => Promise<void>;
    onClose: () => void;
}

export default function CreateMenuTodo({ onTodoCreated, onClose }: Props) {
    return (
        <>
        <TodoCreate onTodoCreated={onTodoCreated} onClose={onClose}/>
        </>
    );
}