import { useState, useMemo } from "react";
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { Layout } from "@/components/layout";
import { useTasks, useUpdateTask } from "@/hooks/use-tasks";
import { TaskCard } from "@/components/task-card";
import { TaskDialog } from "@/components/task-dialog";
import { Button } from "@/components/ui/button";
import { Plus, LayoutDashboard, Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

const COLUMNS = [
  { id: "Pending", title: "To Do", color: "bg-slate-500" },
  { id: "In Progress", title: "In Progress", color: "bg-primary" },
  { id: "Completed", title: "Done", color: "bg-emerald-500" }
];

export function Board() {
  const { data: tasks, isLoading, error } = useTasks();
  const updateTask = useUpdateTask();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState("Pending");

  // Filter tasks based on search
  const filteredTasks = useMemo(() => {
    if (!tasks) return [];
    if (!searchQuery.trim()) return tasks;
    
    const query = searchQuery.toLowerCase();
    return tasks.filter(t => 
      t.title.toLowerCase().includes(query) || 
      (t.description?.toLowerCase() || "").includes(query)
    );
  }, [tasks, searchQuery]);

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    // We only care about status changes for this simple Kanban
    if (destination.droppableId !== source.droppableId) {
      const taskId = parseInt(draggableId, 10);
      const newStatus = destination.droppableId;
      
      // Optimistic visual update is handled by react-query instantly when mutation fires,
      // but to avoid strict flash, you might want onMutate setup in the hook.
      // For clean minimal simplicity, standard mutateAsync works well enough here.
      await updateTask.mutateAsync({ 
        id: taskId, 
        status: newStatus 
      });
    }
  };

  const openCreateForColumn = (status: string) => {
    setCreateDefaultStatus(status);
    setIsCreateOpen(true);
  };

  if (error) {
    return (
      <Layout>
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-4">
            <LayoutDashboard className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-display font-semibold mb-2">Error loading board</h2>
          <p className="text-muted-foreground">There was a problem loading your tasks.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Project Board</h1>
          <p className="text-muted-foreground mt-1">Manage your tasks and workflows.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search tasks..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-full sm:w-[260px] bg-background rounded-xl border-border/60 transition-all focus-visible:ring-primary/20"
            />
          </div>
          <Button 
            onClick={() => openCreateForColumn("Pending")}
            className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="font-medium text-sm">Loading your tasks...</p>
          </div>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start pb-8">
            {COLUMNS.map((col) => {
              const columnTasks = filteredTasks.filter(t => t.status === col.id);
              
              return (
                <div key={col.id} className="flex flex-col h-full rounded-2xl column-bg border border-border/40 overflow-hidden">
                  <div className="p-4 border-b border-border/40 bg-background/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                      <h3 className="font-display font-semibold text-foreground/90">{col.title}</h3>
                      <span className="flex items-center justify-center bg-secondary text-secondary-foreground text-xs font-semibold px-2 py-0.5 rounded-full min-w-[24px]">
                        {columnTasks.length}
                      </span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-secondary/80 rounded-lg"
                      onClick={() => openCreateForColumn(col.id)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`
                          flex-1 p-3 min-h-[300px] flex flex-col gap-3 transition-colors duration-200
                          ${snapshot.isDraggingOver ? 'bg-secondary/30' : ''}
                        `}
                      >
                        {columnTasks.map((task, index) => (
                          <TaskCard key={task.id} task={task} index={index} />
                        ))}
                        {provided.placeholder}
                        
                        {columnTasks.length === 0 && !snapshot.isDraggingOver && (
                          <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4 border-2 border-dashed border-border/50 rounded-xl m-1 opacity-60">
                            <p className="text-sm font-medium text-muted-foreground">No tasks here</p>
                            <p className="text-xs text-muted-foreground/80 mt-1">Drag a task or click + to add one.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      <TaskDialog 
        open={isCreateOpen} 
        onOpenChange={setIsCreateOpen} 
        defaultStatus={createDefaultStatus}
      />
    </Layout>
  );
}
