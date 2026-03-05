import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, type TaskResponse } from "@shared/routes";
import { useCreateTask, useUpdateTask } from "@/hooks/use-tasks";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: TaskResponse | null;
  defaultStatus?: string;
}

export function TaskDialog({ open, onOpenChange, task, defaultStatus = "Pending" }: TaskDialogProps) {
  const isEditing = !!task;
  
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<z.infer<typeof api.tasks.create.input>>({
    resolver: zodResolver(api.tasks.create.input),
    defaultValues: {
      title: "",
      description: "",
      status: defaultStatus,
    },
  });

  // Reset form when opening/closing or when task changes
  useEffect(() => {
    if (open) {
      if (task) {
        form.reset({
          title: task.title,
          description: task.description || "",
          status: task.status,
        });
      } else {
        form.reset({
          title: "",
          description: "",
          status: defaultStatus,
        });
      }
    }
  }, [open, task, form, defaultStatus]);

  const onSubmit = async (values: z.infer<typeof api.tasks.create.input>) => {
    if (isEditing && task) {
      await updateMutation.mutateAsync({ id: task.id, ...values });
    } else {
      await createMutation.mutateAsync(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-border/50 subtle-shadow rounded-2xl">
        <div className="px-6 pt-6 pb-4 border-b border-border/40 bg-muted/20">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {isEditing ? "Edit Task" : "Create New Task"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {isEditing 
                ? "Make changes to your task details below."
                : "Fill in the details to add a new task to your board."}
            </DialogDescription>
          </DialogHeader>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="px-6 py-6 space-y-5">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground/80">Task Title</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Update landing page design" 
                      className="bg-background transition-colors focus-visible:ring-primary/20"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground/80">Description <span className="text-muted-foreground font-normal text-xs ml-1">(Optional)</span></FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add any extra details or links..." 
                      className="resize-none min-h-[100px] bg-background transition-colors focus-visible:ring-primary/20"
                      {...field} 
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground/80">Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select a status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-2 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover:shadow transition-all"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Save Changes" : "Create Task"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
