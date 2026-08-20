import { useState, useRef, useEffect } from "react";

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const editInputRef = useRef(null);

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    if (trimmed === task.title) {
      setIsEditing(false);
      return;
    }

    setSaving(true);
    try {
      await onUpdate(task.id, trimmed);
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update task title:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(task.id);
    } catch (err) {
      console.error("Failed to delete task:", err);
      setDeleting(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <li className={`task-item ${task.is_completed ? "is-completed" : ""} ${isEditing ? "is-editing" : ""}`}>
      <div className="task-main-col">
        <label className="checkbox-container" title={task.is_completed ? "Mark incomplete" : "Mark complete"}>
          <input
            type="checkbox"
            checked={task.is_completed}
            onChange={() => onToggle(task)}
            disabled={saving || deleting}
          />
          <span className="checkbox-custom">
            <svg width="12" height="10" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1.5 5 4.5 8 10.5 2"></polyline>
            </svg>
          </span>
        </label>

        {isEditing ? (
          <div className="task-edit-wrap">
            <input
              ref={editInputRef}
              type="text"
              className="form-input task-edit-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={saving}
              maxLength={200}
            />
            <div className="task-edit-actions">
              <button
                type="button"
                onClick={handleSave}
                className="btn btn-primary btn-xs"
                disabled={saving || !editTitle.trim()}
                title="Save changes"
              >
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditTitle(task.title);
                  setIsEditing(false);
                }}
                className="btn btn-secondary btn-xs"
                disabled={saving}
                title="Cancel editing"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="task-text-wrap" onDoubleClick={() => setIsEditing(true)}>
            <span className="task-title-text">{task.title}</span>
            {task.created_at && (
              <span className="task-date">{formatDate(task.created_at)}</span>
            )}
          </div>
        )}
      </div>

      {!isEditing && (
        <div className="task-actions">
          <button
            type="button"
            className="action-btn edit-btn"
            onClick={() => setIsEditing(true)}
            title="Edit task"
            aria-label="Edit task"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button
            type="button"
            className="action-btn delete-btn"
            onClick={handleDelete}
            disabled={deleting}
            title="Delete task"
            aria-label="Delete task"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      )}
    </li>
  );
}
