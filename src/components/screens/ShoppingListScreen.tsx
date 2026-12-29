"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingListPage, type ApiProblem, type Me, type ShoppingItemCreate, type User } from "@slamina-pf/projects-story-book";
import { addShoppingItem, clearCheckedItems, deleteShoppingItem, deleteShoppingList, updateShoppingItem, updateShoppingList } from "@/app/actions";
import type { Result, ShoppingListData } from "@/lib/types";
import { useShoppingList } from "./useShoppingList";

/** The list couldn't be loaded: it isn't there (404), or the API is down. */
export function ShoppingListErrorScreen({ user, problem }: { user: Me; problem: ApiProblem }) {
  return <ShoppingListPage user={user} loadError={problem} backHref="/shopping" linkAs={Link} />;
}

const problemOf = <T,>(result: Result<T>) => (result.ok ? undefined : result.problem);

export function ShoppingListScreen({ user, initial, members }: { user: Me; initial: ShoppingListData; members: User[] }) {
  const router = useRouter();
  const id = initial.list.id;
  const deletingHere = useRef(false);
  const { list, items, change, toggle, putItem, setItems, setList } = useShoppingList(initial, () => {
    // Deleted or no longer shared with this user. When they deleted it here, they know.
    if (!deletingHere.current) router.replace("/shopping?gone=1");
  });

  const [error, setError] = useState<ApiProblem>();
  const [addFailure, setAddFailure] = useState<{ error: ApiProblem; failed: ShoppingItemCreate }>();
  const [clearing, setClearing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPending, setEditPending] = useState(false);
  const [editError, setEditError] = useState<ApiProblem>();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [settingsError, setSettingsError] = useState<ApiProblem>();

  const openEditor = (itemId: string | null) => {
    setEditingId(itemId);
    setEditError(undefined);
  };
  const editDone = <T,>(itemId: string, result: Result<T>) => {
    setEditPending(false);
    setEditError(problemOf(result));
    if (result.ok) setEditingId((now) => (now === itemId ? null : now));
  };

  return (
    <ShoppingListPage
      user={user}
      list={list}
      items={items}
      members={members}
      backHref="/shopping"
      linkAs={Link}
      error={error}
      onDismissError={() => setError(undefined)}
      onToggleItem={(itemId, checked) => {
        setError(undefined);
        // Several can be on their way: one that worked must not hide another's error.
        toggle(itemId, checked, (result) => !result.ok && setError(result.problem));
      }}
      add={{
        ...addFailure,
        onSubmit: (values) => {
          setAddFailure(undefined);
          change(
            () => addShoppingItem(id, values),
            (result) => (result.ok ? putItem(result.data) : setAddFailure({ error: result.problem, failed: values })),
          );
        },
      }}
      editing={{
        itemId: editingId,
        submitting: editPending,
        error: editError,
        onEdit: openEditor,
        onCancel: () => openEditor(null),
        onSubmit: (itemId, changes) => {
          setEditPending(true);
          change(
            () => updateShoppingItem(id, itemId, changes),
            (result) => {
              if (result.ok) putItem(result.data);
              editDone(itemId, result);
            },
          );
        },
        onDelete: (itemId) => {
          setEditPending(true);
          change(
            () => deleteShoppingItem(id, itemId),
            (result) => {
              if (result.ok) setItems((all) => all.filter((item) => item.id !== itemId));
              editDone(itemId, result);
            },
          );
        },
      }}
      clearing={clearing}
      onClearChecked={() => {
        setClearing(true);
        change(
          () => clearCheckedItems(id),
          (result) => {
            setClearing(false);
            setError(problemOf(result));
            if (result.ok) setItems((all) => all.filter((item) => !item.checked));
          },
        );
      }}
      settings={{
        submitting: saving,
        deleting,
        saved,
        error: settingsError,
        onSubmit: (changes) => {
          setSaving(true);
          setSaved(false);
          change(
            () => updateShoppingList(id, changes),
            (result) => {
              setSaving(false);
              setSaved(result.ok);
              setSettingsError(problemOf(result));
              if (result.ok) setList(result.data);
            },
          );
        },
        onDelete: () => {
          setDeleting(true);
          deletingHere.current = true;
          change(
            () => deleteShoppingList(id),
            (result) => {
              // 404: someone else deleted it first.
              if (result.ok || result.problem.status === 404) return router.replace("/shopping");
              deletingHere.current = false;
              setDeleting(false);
              setSettingsError(result.problem);
            },
          );
        },
      }}
    />
  );
}
