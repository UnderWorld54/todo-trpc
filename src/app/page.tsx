"use client";

import { useState } from "react";
import { trpc } from "@/utils/trpc";

export default function Home() {
  const [title, setTitle] = useState("");

  const utils = trpc.useUtils();
  const todos = trpc.todo.getAll.useQuery();

  const createTodo = trpc.todo.create.useMutation({
    onSuccess: () => {
      utils.todo.getAll.invalidate();
      setTitle("");
    },
  });

  // Optimistic update sur toggle : on met à jour l'UI immédiatement,
  // avant que le serveur ne réponde. Si l'appel échoue, on rollback.
  const toggleTodo = trpc.todo.toggle.useMutation({
    onMutate: async ({ id }) => {
      // Annule les refetch en cours pour éviter un écrasement
      await utils.todo.getAll.cancel();

      // Sauvegarde l'état actuel pour pouvoir rollback
      const previousTodos = utils.todo.getAll.getData();

      // Met à jour le cache optimistiquement
      utils.todo.getAll.setData(undefined, (old) =>
        old?.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo,
        ),
      );

      return { previousTodos };
    },
    onError: (_err, _variables, context) => {
      // Rollback vers l'état précédent en cas d'erreur
      if (context?.previousTodos) {
        utils.todo.getAll.setData(undefined, context.previousTodos);
      }
    },
    onSettled: () => {
      // Resynchronise avec le serveur dans tous les cas
      utils.todo.getAll.invalidate();
    },
  });

  const deleteTodo = trpc.todo.delete.useMutation({
    onSuccess: () => {
      utils.todo.getAll.invalidate();
    },
  });

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 px-4 py-16 font-sans dark:bg-zinc-950">
      <div className="w-full max-w-lg">
        <h1 className="mb-8 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Todo List
        </h1>

        {/* Formulaire de création */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) createTodo.mutate({ title: title.trim() });
          }}
          className="mb-8 flex gap-2"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ajouter un todo..."
            maxLength={200}
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder-zinc-500"
          />
          <button
            type="submit"
            disabled={!title.trim() || createTodo.isPending}
            className="rounded-lg bg-zinc-900 px-5 py-2 font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {createTodo.isPending ? "..." : "Ajouter"}
          </button>
        </form>

        {/* Liste des todos */}
        {todos.isLoading ? (
          <p className="text-center text-zinc-500">Chargement...</p>
        ) : todos.data?.length === 0 ? (
          <p className="text-center text-zinc-500">
            Aucun todo. Ajoutez-en un !
          </p>
        ) : (
          <ul className="space-y-2">
            {todos.data?.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo.mutate({ id: todo.id })}
                  className="h-4 w-4 accent-zinc-900 dark:accent-zinc-100"
                />
                <span
                  className={`flex-1 ${
                    todo.completed
                      ? "text-zinc-400 line-through"
                      : "text-zinc-900 dark:text-zinc-50"
                  }`}
                >
                  {todo.title}
                </span>
                <button
                  onClick={() => deleteTodo.mutate({ id: todo.id })}
                  className="text-zinc-400 transition-colors hover:text-red-500"
                  aria-label="Supprimer"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
