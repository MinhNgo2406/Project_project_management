function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (value === "done") return "Done";
  if (value === "in_progress" || value === "in progress" || value === "doing") return "In Progress";
  if (value === "in_review" || value === "review") return "Review";
  if (value === "cancelled" || value === "canceled") return "Cancelled";
  return "Todo";
}

function denormalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (value === "done") return "done";
  if (value === "in progress" || value === "doing" || value === "in_progress") return "in_progress";
  if (value === "review" || value === "in_review") return "in_review";
  if (value === "cancelled" || value === "canceled") return "cancelled";
  return "todo";
}

function normalizePriority(priority) {
  const value = String(priority || "medium").toLowerCase();
  if (value === "high" || value === "urgent") return "High";
  if (value === "low") return "Low";
  return "Medium";
}

function denormalizePriority(priority) {
  const value = String(priority || "medium").toLowerCase();
  if (value === "high") return "high";
  if (value === "low") return "low";
  if (value === "urgent") return "urgent";
  return "medium";
}

export function normalizeProject(project = {}) {
  const id = project.id || project._id || project.projectId;

  return {
    ...project,
    id,
    projectId: id,
    name: project.name || project.title || "Untitled Project",
    description: project.description || "",
    progress: Number(project.progress || project.completion || 0),
    status: project.status || "Planning",
    members: Array.isArray(project.members)
      ? project.members.length
      : project.members || project.memberCount || 0,
    deadline: project.deadline || project.dueDate || project.endDate || "N/A",
  };
}

export function normalizeTask(task = {}) {
  const id = task.id || task._id || task.taskId;
  const projectId = task.projectId || task.project?._id || task.project?.id;

  return {
    ...task,
    id,
    taskId: id,
    projectId,
    project: task.projectName || task.project?.name || task.project || "No project",
    title: task.title || task.name || "Untitled Task",
    status: normalizeStatus(task.status),
    priority: normalizePriority(task.priority),
    assignee: task.assigneeName || task.assignee?.name || task.assignee || "Unassigned",
    deadline: task.deadline || task.dueDate || "N/A",
    description: task.description || "",
    subtasks: task.subtasks || [],
    comments: task.comments || [],
  };
}

export function normalizeNotification(item = {}) {
  return {
    ...item,
    id: item.id || item._id,
    title: item.title || "Notification",
    message: item.message || item.content || "",
    read: Boolean(item.read ?? item.isRead),
  };
}

export { denormalizeStatus, denormalizePriority };
