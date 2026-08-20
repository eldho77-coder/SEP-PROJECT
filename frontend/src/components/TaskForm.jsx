import { useState } from "react";

export default function TaskForm({ onAddTask, disabled }) {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [inputError, setInputError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setInputError("Task title cannot be empty.");
      return;
    }

    setInputError("");
    setSubmitting(true);
    try {
      await onAddTask(trimmedTitle);
      setTitle("");
    } catch {
      setInputError("Failed to add task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <div className="task-form-input-wrap">
        <input
          type="text"
          className={`form-input task-input ${inputError ? "input-error" : ""}`}
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (inputError) setInputError("");
          }}
          disabled={disabled || submitting}
          maxLength={200}
          autoFocus
        />
        <button
          type="submit"
          className="btn btn-primary task-add-btn"
          disabled={disabled || submitting || !title.trim()}
        >
          {submitting ? (
            <span className="spinner-wrap">
              <span className="spinner"></span>
              Adding...
            </span>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add Task
            </>
          )}
        </button>
      </div>
      {inputError && <span className="field-error-text">{inputError}</span>}
    </form>
  );
}
