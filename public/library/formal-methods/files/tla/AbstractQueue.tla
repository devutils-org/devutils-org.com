--------------------------- MODULE AbstractQueue ---------------------------
\* What a bounded queue is, whatever it is made of: a sequence.
EXTENDS Naturals, Sequences
CONSTANTS Values, Cap
VARIABLE q
Init == q = <<>>
Push == Len(q) < Cap /\ \E v \in Values : q' = Append(q, v)
Pop  == q # <<>> /\ q' = Tail(q)
Next == Push \/ Pop
Spec == Init /\ [][Next]_q
=============================================================================
