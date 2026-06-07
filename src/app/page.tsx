"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoreHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubmitEvent, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";

type Todo = {
  id: number;
  name: string;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [todoSelected, setTodoSelected] = useState<Todo | null>(null);
  const [openDialogCreate, setOpenDialogCreate] = useState<boolean>(false);
  const [openDialogEdit, setOpenDialogEdit] = useState<boolean>(false);
  const [openDialogDelete, setOpenDialogDelete] = useState<boolean>(false);
  const supabase = createClient();

  async function handleAddTodo(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const todo = new FormData(e.currentTarget);
    const newTodo = Object.fromEntries(todo);
    const { error, data } = await supabase
      .from("todos")
      .insert(newTodo)
      .select()
      .single();
    if (!error) {
      setTodos((todos) => [...todos, { ...data }]);
      setOpenDialogCreate(false);
      toast("Todo added successfully!");
    }
  }

  async function handleUpdateTodo(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!todoSelected) return;
    const todo = new FormData(e.currentTarget);
    const newTodo = Object.fromEntries(todo);
    const { error, data } = await supabase
      .from("todos")
      .update(newTodo)
      .eq("id", todoSelected?.id)
      .select()
      .single();
    if (!error) {
      setTodos((todos) =>
        todos.map((todo) =>
          todo.id === todoSelected.id ? { ...data } : { ...todo },
        ),
      );
      setOpenDialogEdit(false);
      toast("Todo updated successfully!");
    }
  }

  async function handleDeleteTodo() {
    if (!todoSelected) return;
    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", todoSelected.id);
    if (!error) {
      setTodos((todos) => todos.filter((item) => item.id != todoSelected.id));
      setOpenDialogDelete(false);
      toast("Todo deleted successfully!");
    }
  }

  useEffect(() => {
    async function getTodos() {
      const { error, data } = await supabase.from("todos").select();
      if (!error) {
        setTodos(data);
      }
    }
    getTodos();
  }, [supabase]);

  return (
    <div className="container mx-auto mt-10">
      <h1 className="text-2xl font-bold">Next Todo</h1>
      <section className="flex justify-end mt-5">
        <Dialog open={openDialogCreate} onOpenChange={setOpenDialogCreate}>
          <DialogTrigger>
            <Button size="lg">Add Todo</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Add Todo</DialogTitle>
              <DialogDescription>Make todo here.</DialogDescription>
            </DialogHeader>
            <form id="add-todo-form" onSubmit={handleAddTodo}>
              <FieldGroup>
                <Field>
                  <Label htmlFor="todo">Todo</Label>
                  <Input id="todo" name="name" />
                </Field>
              </FieldGroup>
            </form>
            <DialogFooter showCloseButton>
              <Button type="submit" form="add-todo-form">
                Save changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
      <section className="mt-10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-bold text-lg">Todo</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {todos.map((todo: Todo, index: number) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{todo.name}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="size-8">
                        <MoreHorizontalIcon />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setOpenDialogEdit(!openDialogEdit);
                          setTodoSelected(todo);
                        }}
                      >
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          setOpenDialogDelete(!openDialogDelete);
                          setTodoSelected(todo);
                        }}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      {/* Edit Todo */}
      <Dialog open={openDialogEdit} onOpenChange={setOpenDialogEdit}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Todo</DialogTitle>
            <DialogDescription>Edit todo here.</DialogDescription>
          </DialogHeader>
          <form id="update-todo-form" onSubmit={handleUpdateTodo}>
            <FieldGroup>
              <Field>
                <Label htmlFor="todo">Todo</Label>
                <Input
                  id="todo"
                  name="name"
                  defaultValue={todoSelected?.name}
                />
              </Field>
            </FieldGroup>
          </form>
          <DialogFooter showCloseButton>
            <Button type="submit" form="update-todo-form">
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Todo */}
      <AlertDialog open={openDialogDelete} onOpenChange={setOpenDialogDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              account from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDeleteTodo()}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
