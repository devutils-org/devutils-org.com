----------------------------- MODULE RingQueue -----------------------------
\* How it is built: an array used in a circle, the place of the oldest, a count.
EXTENDS Naturals, Sequences
CONSTANTS Values, Cap
VARIABLES slot, head, count
vars == <<slot, head, count>>

Init == slot \in [0..Cap-1 -> Values] /\ head = 0 /\ count = 0
Push == /\ count < Cap
        /\ \E v \in Values : slot' = [slot EXCEPT ![(head + count) % Cap] = v]
        /\ count' = count + 1 /\ UNCHANGED head
Pop  == /\ count > 0
        /\ head' = (head + 1) % Cap /\ count' = count - 1 /\ UNCHANGED slot
Next == Push \/ Pop
Spec == Init /\ [][Next]_vars

\* the sequence that the array stands for
Contents == [i \in 1..count |-> slot[(head + i - 1) % Cap]]
Abstract == INSTANCE AbstractQueue WITH q <- Contents
Refines  == Abstract!Spec
=============================================================================
