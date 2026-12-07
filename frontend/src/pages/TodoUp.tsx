import TodoUpdateMenu from "../components/TodoUpdate";

interface UpdateTodoProps {
    todoId: number;
    onClose: () => void;
    onTodoUpdated: () => Promise<void>;
}

export default function UpdateTodo({ todoId, onClose, onTodoUpdated }: UpdateTodoProps) {
    return (
        <>
        <TodoUpdateMenu todoId={todoId} onClose={onClose} onTodoUpdated={onTodoUpdated}/>
        </>
    );
}