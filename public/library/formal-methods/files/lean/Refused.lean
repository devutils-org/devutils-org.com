/-! The step that forgets to look. Lean refuses it: the goal left over is the bug. -/

theorem forgets (cap len : Nat) (h : len ≤ cap) : len + 1 ≤ cap := by
  omega
