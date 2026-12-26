----------------------------- MODULE RacyQueue -----------------------------
\* Producers look at the length, then push. Two steps: another may come between.
EXTENDS Naturals, Sequences

CONSTANTS Producers, Cap
VARIABLES buf, pc
vars == <<buf, pc>>

Init == buf = <<>> /\ pc = [p \in Producers |-> "check"]

Check(p) == /\ pc[p] = "check"
            /\ Len(buf) < Cap
            /\ pc' = [pc EXCEPT ![p] = "push"]
            /\ UNCHANGED buf

Push(p) == /\ pc[p] = "push"
           /\ buf' = Append(buf, p)
           /\ pc' = [pc EXCEPT ![p] = "check"]

Pop == buf # <<>> /\ buf' = Tail(buf) /\ UNCHANGED pc

Next == Pop \/ \E p \in Producers : Check(p) \/ Push(p)
Spec == Init /\ [][Next]_vars

NeverTooFull == Len(buf) <= Cap
=============================================================================
