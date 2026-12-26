import { useState } from "react";

// "YYYY-MM-DD" for today in the user's own time zone
const todayString = () => new Date().toLocaleDateString("en-CA");

// Props: task, onToggle(task), onUpdate(id, data), onDelete(id)
function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : "");

  const dueString = task.dueDate ? task.dueDate.slice(0, 10) : "";
  const overdue = dueString && !task.completed && dueString < todayString();

  const save = async () => {
    if (title.trim().length < 2) return;
    await onUpdate(task._id, { title: title.trim(), description: description.trim(), priority, dueDate });
    setEditing(false);
  };

  const cancel = () => {
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setDueDate(dueString);
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="task editing">
        <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Edit title" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} aria-label="Edit description" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Edit priority">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Edit due date" />
        <div className="task-actions">
          <button className="btn" onClick={save}>Save</button>
          <button className="btn btn-outline" onClick={cancel}>Cancel</button>
        </div>
      </li>
    );
  }

  return (
    <li className={task.completed ? "task done" : "task"}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        aria-label={`Mark ${task.title} as ${task.completed ? "not done" : "done"}`}
      />
      <div className="task-text">
        <strong>{task.title}</strong>
        <div className="badges">
          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
          {dueString && (
            <span className={overdue ? "due overdue" : "due"}>
              {overdue ? "Overdue: " : "Due: "}
              {new Date(task.dueDate).toLocaleDateString(undefined, { timeZone: "UTC" })}
            </span>
          )}
        </div>
        {task.description && <p>{task.description}</p>}
        {task.image && (
          <a href={task.image} target="_blank" rel="noopener noreferrer">
            <img className="task-image" src={task.image} alt={`Attachment for ${task.title}`} />
          </a>
        )}
      </div>
      <div className="task-actions">
        <button className="btn btn-outline" onClick={() => setEditing(true)}>Edit</button>
        <button className="btn btn-danger" onClick={() => onDelete(task._id)}>Delete</button>
      </div>
    </li>
  );
}

export default TaskItem;