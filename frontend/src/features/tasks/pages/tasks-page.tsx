import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Loading, Empty, ErrorState } from "@/components/common/states";

import { useDebounce } from "../hooks/use-debounce";
import { errorMessage } from "@/utils/error.utils";

import { useTasks, useTaskActions } from "../hooks/use-tasks";

import { TaskList } from "../components/task-list";
import { TaskForm } from "../components/task-form";
import { TaskFiltersBar } from "../components/task-filters";

import type { ITask, TaskFilters, TaskInput } from "../types/task.types";

const DEFAULT_FILTERS: TaskFilters = {
  page: 1,
  limit: 10,
  sortBy: "createdAt",
  sortOrder: "desc",
};

export function TasksPage() {
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);

  const [search, setSearch] = useState("");

  const [editor, setEditor] = useState<ITask | "new" | null>(null);

  const [deleting, setDeleting] = useState<ITask | null>(null);

  const debouncedSearch = useDebounce(search.trim(), 300);

  const query = useTasks({
    ...filters,
    search: debouncedSearch || undefined,
  });

  const actions = useTaskActions();

  const pagination = query.data?.pagination;

  const isSaving = actions.create.isPending || actions.update.isPending;

  const isDeleting = actions.remove.isPending;

  if (pagination && !query.isPlaceholderData) {
    const lastPage = Math.max(1, pagination.totalPages);

    if (filters.page > lastPage) {
      setFilters((previous) => ({
        ...previous,
        page: lastPage,
      }));
    }
  }

  const handleFilterChange = (patch: Partial<TaskFilters>) => {
    const { search: searchValue, ...remainingFilters } = patch;

    if ("search" in patch) {
      setSearch(searchValue ?? "");
    }

    setFilters((previous) => ({
      ...previous,
      ...remainingFilters,
      page: 1,
    }));
  };

  const handlePreviousPage = () => {
    setFilters((previous) => ({
      ...previous,
      page: Math.max(1, previous.page - 1),
    }));
  };

  const handleNextPage = () => {
    if (!pagination?.hasNextPage) return;

    setFilters((previous) => ({
      ...previous,
      page: previous.page + 1,
    }));
  };

  const handleCreateTask = () => {
    setEditor("new");
  };

  const handleEditTask = (task: ITask) => {
    setEditor(task);
  };

  const handleCloseEditor = () => {
    if (isSaving) return;

    setEditor(null);
  };

  const handleSaveTask = (input: TaskInput) => {
    if (!editor) return;

    const options = {
      onSuccess: () => setEditor(null),
    };

    if (editor === "new") {
      actions.create.mutate(input, options);
      return;
    }

    actions.update.mutate(
      {
        id: editor.id,
        input,
      },
      options,
    );
  };

  const handleToggleTask = (task: ITask) => {
    actions.update.mutate({
      id: task.id,
      input: {
        status: task.status === "COMPLETED" ? "PENDING" : "COMPLETED",
      },
    });
  };

  const handleDeleteTask = (task: ITask) => {
    setDeleting(task);
  };

  const handleCloseDeleteModal = () => {
    if (isDeleting) return;

    setDeleting(null);
  };

  const handleConfirmDelete = () => {
    if (!deleting) return;

    actions.remove.mutate(deleting.id, {
      onSuccess: () => setDeleting(null),
    });
  };

  return (
    <>

      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE / TASKS</p>

          <h1>My tasks</h1>

          <p className="muted">Organize, prioritize and finish your work.</p>
        </div>

        <Button onClick={handleCreateTask}>
          <Plus size={18} />
          New task
        </Button>
      </div>


      <section className="panel">
        <TaskFiltersBar filters={{ ...filters, search }} onChange={handleFilterChange} />

        {query.isPending ? (
          <Loading />
        ) : query.isError ? (
          <ErrorState message={errorMessage(query.error)} retry={() => void query.refetch()} />
        ) : query.data.tasks.length > 0 ? (
          <TaskList
            tasks={query.data.tasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onToggle={handleToggleTask}
            busy={actions.update.isPending}
          />
        ) : (
          <Empty />
        )}

        {pagination && (
          <div className="pagination">
            <span>
              {pagination.totalItems} tasks · Page {pagination.page} of{" "}
              {Math.max(1, pagination.totalPages)}
            </span>

            <div className="actions">
              <Button
                className="secondary"
                disabled={!pagination.hasPreviousPage || query.isPlaceholderData}
                onClick={handlePreviousPage}
              >
                Previous
              </Button>

              <Button
                className="secondary"
                disabled={!pagination.hasNextPage || query.isPlaceholderData}
                onClick={handleNextPage}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>

      {editor && (
        <TaskForm
          key={editor === "new" ? "new" : editor.id}
          {...(editor === "new" ? {} : { task: editor })}
          busy={isSaving}
          onClose={handleCloseEditor}
          onSave={handleSaveTask}
        />
      )}
      {deleting && (
        <Modal title="Delete task?" busy={isDeleting} onClose={handleCloseDeleteModal}>
          <p className="muted">“{deleting.title}” will be permanently deleted.</p>

          <div className="actions">
            <Button className="secondary" disabled={isDeleting} onClick={handleCloseDeleteModal}>
              Cancel
            </Button>

            <Button className="danger" disabled={isDeleting} onClick={handleConfirmDelete}>
              {isDeleting ? "Deleting..." : "Delete task"}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
