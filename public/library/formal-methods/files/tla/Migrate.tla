------------------------------ MODULE Migrate ------------------------------
\* A balancer moves a waiting task from one run queue to the other. An abstract
\* model for teaching: neither Linux nor Aegis.
EXTENDS Naturals, FiniteSets
CONSTANTS Tasks, Locked    \* Locked: the two halves of a move are one step
VARIABLES q, hand          \* q[c]: the tasks waiting on cpu c; hand: tasks in mid-move
vars == <<q, hand>>
Cpus == {0, 1}

Init == q = [c \in Cpus |-> IF c = 0 THEN Tasks ELSE {}] /\ hand = {}
Move(t, c) == Locked /\ t \in q[c] /\ q' = [q EXCEPT ![c] = @ \ {t}, ![1-c] = @ \cup {t}] /\ UNCHANGED hand
Take(t, c) == ~Locked /\ t \in q[c] /\ q' = [q EXCEPT ![c] = @ \ {t}] /\ hand' = hand \cup {<<t, 1-c>>}
Drop(t, c) == <<t, c>> \in hand /\ q' = [q EXCEPT ![c] = @ \cup {t}] /\ hand' = hand \ {<<t, c>>}
Next == \E t \in Tasks, c \in Cpus : Move(t, c) \/ Take(t, c) \/ Drop(t, c)
Spec == Init /\ [][Next]_vars

InExactlyOneQueue == \A t \in Tasks : Cardinality({c \in Cpus : t \in q[c]}) = 1
=============================================================================
