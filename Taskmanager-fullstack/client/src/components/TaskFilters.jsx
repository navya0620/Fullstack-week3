// Props: filters ({status, priority, sort}), search, onFilterChange(name, value),
//        onSearchChange(value), onClear(), hasActiveFilters
function TaskFilters({ filters, search, onFilterChange, onSearchChange, onClear, hasActiveFilters }) {
  return (
    <div className="filters-bar">
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search tasks..."
        aria-label="Search tasks"
        className="filter-search"
      />

      <div className="status-tabs" role="group" aria-label="Filter by status">
        {["all", "active", "completed"].map((status) => (
          <button
            key={status}
            type="button"
            className={filters.status === status ? "chip active" : "chip"}
            onClick={() => onFilterChange("status", status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      <select
        value={filters.priority}
        onChange={(e) => onFilterChange("priority", e.target.value)}
        aria-label="Filter by priority"
      >
        <option value="all">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <select
        value={filters.sort}
        onChange={(e) => onFilterChange("sort", e.target.value)}
        aria-label="Sort tasks"
      >
        <option value="newest">Newest first</option>
        <option value="due">Due date</option>
        <option value="priority">Priority</option>
      </select>

      {hasActiveFilters && (
        <button type="button" className="btn btn-outline" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  );
}

export default TaskFilters;