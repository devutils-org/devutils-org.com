----------------------------- MODULE OneCondvar -----------------------------
\* Look and act are one step, under a lock. Whoever finds nothing to do goes to
\* sleep; every success wakes ONE sleeper, whichever it is.
EXTENDS Naturals, Sequences, FiniteSets

CONSTANTS Producers, Consumers, Cap
VARIABLES buf, asleep
vars == <<buf, asleep>>
Threads == Producers \cup Consumers

Init == buf = <<>> /\ asleep = {}

WakeOne == IF asleep = {} THEN UNCHANGED asleep
           ELSE \E t \in asleep : asleep' = asleep \ {t}

Put(p) == /\ p \notin asleep
          /\ \/ Len(buf) < Cap /\ buf' = Append(buf, p) /\ WakeOne
             \/ Len(buf) = Cap /\ asleep' = asleep \cup {p} /\ UNCHANGED buf

Get(c) == /\ c \notin asleep
          /\ \/ buf # <<>> /\ buf' = Tail(buf) /\ WakeOne
             \/ buf = <<>> /\ asleep' = asleep \cup {c} /\ UNCHANGED buf

Next == (\E p \in Producers : Put(p)) \/ (\E c \in Consumers : Get(c))
Spec == Init /\ [][Next]_vars

NeverTooFull == Len(buf) <= Cap
SomeoneAwake == asleep # Threads
=============================================================================
