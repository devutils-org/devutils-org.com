---------------------------- MODULE TwoCondvars ----------------------------
\* Producers and the consumer sleep in two separate rooms: a put wakes a
\* consumer, a get wakes a producer.
EXTENDS Naturals, Sequences, FiniteSets

CONSTANTS Producers, Consumers, Cap
VARIABLES buf, sleepP, sleepC
vars == <<buf, sleepP, sleepC>>

ASSUME Cap \in Nat /\ Cap >= 1

Init == buf = <<>> /\ sleepP = {} /\ sleepC = {}

Wake(room) == IF room = {} THEN {{}} ELSE {room \ {t} : t \in room}

Put(p) == /\ p \notin sleepP
          /\ \/ Len(buf) < Cap /\ buf' = Append(buf, p)
                /\ sleepC' \in Wake(sleepC) /\ UNCHANGED sleepP
             \/ Len(buf) = Cap /\ sleepP' = sleepP \cup {p}
                /\ UNCHANGED <<buf, sleepC>>

Get(c) == /\ c \notin sleepC
          /\ \/ buf # <<>> /\ buf' = Tail(buf)
                /\ sleepP' \in Wake(sleepP) /\ UNCHANGED sleepC
             \/ buf = <<>> /\ sleepC' = sleepC \cup {c}
                /\ UNCHANGED <<buf, sleepP>>

Next == (\E p \in Producers : Put(p)) \/ (\E c \in Consumers : Get(c))
Spec == Init /\ [][Next]_vars

\* ---- safety
NeverTooFull == Len(buf) <= Cap
SomeoneAwake == ~(sleepP = Producers /\ sleepC = Consumers)

\* ---- why it is safe, for ONE consumer: true at the start, kept by every step
Inv == /\ buf \in UNION {[1..n -> Producers] : n \in 0..Cap}
       /\ sleepP \in SUBSET Producers /\ sleepC \in SUBSET Consumers
       /\ (sleepC = Consumers => buf = <<>>)
       /\ (sleepP = Producers => Len(buf) = Cap)
InvSpec == Inv /\ [][Next]_vars   \* start anywhere Inv holds

\* ---- liveness
WeakFair   == \A t \in Producers : WF_vars(Put(t))
FairGet    == \A c \in Consumers : WF_vars(Get(c))
StrongFair == \A t \in Producers : SF_vars(Put(t) /\ buf' # buf)
WeakSpec   == Spec /\ WeakFair /\ FairGet
StrongSpec == Spec /\ WeakFair /\ FairGet /\ StrongFair

KeepsConsuming == []<><<buf # <<>> /\ buf' = Tail(buf)>>_vars
EveryProducerServed == \A p \in Producers : []<>(\E i \in 1..Len(buf) : buf[i] = p)
=============================================================================
