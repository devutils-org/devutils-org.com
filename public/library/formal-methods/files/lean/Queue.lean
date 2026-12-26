/-!
A bounded queue whose type carries its promise: `items.length ≤ cap`.
Checked with Lean 4.37.1, without Mathlib:  lean Queue.lean
-/

structure BQueue (α : Type) (cap : Nat) where
  items : List α
  small : items.length ≤ cap

namespace BQueue

def empty : BQueue α cap := ⟨[], Nat.zero_le _⟩

/-- Pushing demands a proof that there is room. -/
def push (q : BQueue α cap) (x : α) (room : q.items.length < cap) : BQueue α cap :=
  ⟨q.items ++ [x], by simp; omega⟩

def pop (q : BQueue α cap) : Option (α × BQueue α cap) :=
  match h : q.items with
  | [] => none
  | x :: rest => some (x, ⟨rest, by have := q.small; simp [h] at this; omega⟩)

/-- First in, first out: what enters an empty queue is what comes out. -/
theorem pop_push_empty (x : α) (h : 0 < cap) :
    ((empty : BQueue α cap).push x h).pop.map (·.1) = some x := by
  rfl

end BQueue

/-! ### The same promise, without the type: an invariant kept by every step -/

inductive Step | put | get

def next (cap len : Nat) : Step → Nat
  | .put => if len < cap then len + 1 else len
  | .get => len - 1

def run (cap : Nat) : List Step → Nat → Nat
  | [], len => len
  | s :: rest, len => run cap rest (next cap len s)

theorem next_small (cap len : Nat) (s : Step) (h : len ≤ cap) : next cap len s ≤ cap := by
  cases s
  · simp only [next]; split <;> omega
  · simp only [next]; omega

/-- Any capacity, any sequence of operations, of any length. -/
theorem run_small (cap : Nat) (steps : List Step) :
    ∀ len, len ≤ cap → run cap steps len ≤ cap := by
  induction steps with
  | nil => intro len h; exact h
  | cons s rest ih => intro len h; exact ih _ (next_small cap len s h)

/-! ### Curry–Howard in one line: a proof of `A ∧ B → B ∧ A` is a program -/

theorem swap {A B : Prop} : A ∧ B → B ∧ A := fun ⟨a, b⟩ => ⟨b, a⟩

#print axioms run_small
#print axioms swap
