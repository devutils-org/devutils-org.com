----------------------------- MODULE Peterson -----------------------------
\* Two processes, no lock instruction. Every read and write is one step, seen by
\* all at once: an assumption real processors do not keep without fences.
EXTENDS Naturals
CONSTANT GiveWay          \* TRUE: Peterson's algorithm. FALSE: the turn is ignored.
VARIABLES want, turn, pc
vars == <<want, turn, pc>>
P == {0, 1}
Go(i, from, to) == pc[i] = from /\ pc' = [pc EXCEPT ![i] = to]

Init == want = [i \in P |-> FALSE] /\ turn = 0 /\ pc = [i \in P |-> "idle"]

Look(i)  == GiveWay = FALSE /\ Go(i, "idle", "raise") /\ ~want[1-i] /\ UNCHANGED <<want, turn>>
Raise(i) == /\ IF GiveWay THEN Go(i, "idle", "turn") ELSE Go(i, "raise", "in")
            /\ want' = [want EXCEPT ![i] = TRUE] /\ UNCHANGED turn
Turn(i)  == Go(i, "turn", "wait") /\ turn' = 1-i /\ UNCHANGED want
Enter(i) == Go(i, "wait", "in") /\ (~want[1-i] \/ turn = i) /\ UNCHANGED <<want, turn>>
Leave(i) == Go(i, "in", "idle") /\ want' = [want EXCEPT ![i] = FALSE] /\ UNCHANGED turn

Next == \E i \in P : Look(i) \/ Raise(i) \/ Turn(i) \/ Enter(i) \/ Leave(i)
Spec == Init /\ [][Next]_vars /\ \A i \in P : WF_vars(Turn(i) \/ Enter(i) \/ Leave(i))

OneAtATime == ~(pc[0] = "in" /\ pc[1] = "in")
GetsIn == \A i \in P : (pc[i] = "wait") ~> (pc[i] = "in")
=============================================================================
