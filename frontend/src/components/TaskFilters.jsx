export default function TaskFilters({
  filter,
  onFilterChange,
  totalCount,
  activeCount,
  completedCount,
}) {
  const percentComplete = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="task-filters-container">
      <div className="filter-buttons">
        <button
          type="button"
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => onFilterChange("all")}
        >
          All <span className="filter-badge">{totalCount}</span>
        </button>
        <button
          type="button"
          className={`filter-btn ${filter === "active" ? "active" : ""}`}
          onClick={() => onFilterChange("active")}
        >
          Active <span className="filter-badge">{activeCount}</span>
        </button>
        <button
          type="button"
          className={`filter-btn ${filter === "completed" ? "active" : ""}`}
          onClick={() => onFilterChange("completed")}
        >
          Completed <span className="filter-badge">{completedCount}</span>
        </button>
      </div>

      {totalCount > 0 && (
        <div className="progress-section">
          <div className="progress-labels">
            <span className="progress-text">{completedCount} of {totalCount} completed</span>
            <span className="progress-percent">{percentComplete}%</span>
          </div>
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${percentComplete}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
}
