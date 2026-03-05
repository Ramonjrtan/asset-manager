import { useState } from "react";
import { type TaskResponse } from "@shared/routes";
import { useDeleteTask, useUpdateTask } from "@/hooks/use-tasks";
import { Draggable } from "@hello-pangea/dnd";
import { 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  AlignLeft,
  Calendar,
  GripVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TaskDialog } from "./task-dialog";

interface TaskCardProps {
  task: TaskResponse;
  index: number;
}

export function TaskCard({ task, index }: TaskCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const deleteMutation = useDeleteTask();

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(task.id);
    setIsDeleteDialogOpen(false);
  };

  return (
    <>
      <Draggable draggableId={task.id.toString()} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            className={`
              group relative bg-card rounded-xl border border-border/60 p-4 
              transition-all duration-200
              ${snapshot.isDragging 
                ? 'shadow-xl scale-[1.02] border-primary/30 z-50 cursor-grabbing' 
                : 'subtle-shadow hover:shadow-md hover:border-border cursor-grab'
              }
            `}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div 
                {...provided.dragHandleProps} 
                className="absolute top-4 left-3 text-muted-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <GripVertical className="w-4 h-4" />
              </div>
              
              <h4 className="font-medium text-foreground/90 leading-tight group-hover:pl-5 transition-all duration-200 line-clamp-2">
                {task.title}
              </h4>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 -mr-2 -mt-1 text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-secondary transition-all"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40 rounded-xl subtle-shadow border-border/50">
                  <DropdownMenuItem 
                    className="gap-2 cursor-pointer focus:bg-secondary"
                    onClick={() => setIsEditDialogOpen(true)}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit Task
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border/50" />
                  <DropdownMenuItem 
                    className="gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                    onClick={() => setIsDeleteDialogOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Task
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {task.description && (
              <div className="flex items-start gap-2 mt-3 text-sm text-muted-foreground/80 group-hover:pl-5 transition-all duration-200">
                <AlignLeft className="w-4 h-4 mt-0.5 shrink-0" />
                <p className="line-clamp-2 leading-relaxed">
                  {task.description}
                </p>
              </div>
            )}
            
            <div className="flex items-center gap-3 mt-4 group-hover:pl-5 transition-all duration-200">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                <span>Added today</span>
              </div>
            </div>
          </div>
        )}
      </Draggable>

      <TaskDialog 
        open={isEditDialogOpen} 
        onOpenChange={setIsEditDialogOpen} 
        task={task} 
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="rounded-2xl border-border/50 subtle-shadow">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{task.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2">
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-sm"
            >
              Delete Task
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
