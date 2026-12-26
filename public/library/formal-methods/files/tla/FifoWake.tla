------------------------------ MODULE FifoWake ------------------------------
\* TwoCondvars, except that a get wakes the producer that has slept the longest.
EXTENDS Naturals, Sequences

CONSTANTS Producers, Cap
VARIABLES buf, line, idle      \* line: sleeping producers, oldest first; idle: the consumer sleeps
vars == <<buf, line, idle>>
Asleep(p) == \E i \in 1..Len(line) : line[i] = p

Init == buf = <<>> /\ line = <<>> /\ idle = FALSE

Put(p) == /\ ~Asleep(p)
          /\ \/ Len(buf) < Cap /\ buf' = Append(buf, p) /\ idle' = FALSE /\ UNCHANGED line
             \/ Len(buf) = Cap /\ line' = Append(line, p) /\ UNCHANGED <<buf, idle>>

Get == /\ ~idle
       /\ \/ buf # <<>> /\ buf' = Tail(buf) /\ UNCHANGED idle
             /\ line' = IF line = <<>> THEN line ELSE Tail(line)
          \/ buf = <<>> /\ idle' = TRUE /\ UNCHANGED <<buf, line>>

Next == Get \/ \E p \in Producers : Put(p)
Spec == /\ Init /\ [][Next]_vars /\ WF_vars(Get)
        /\ \A p \in Producers : WF_vars(Put(p)) /\ SF_vars(Put(p) /\ buf' # buf)

NeverTooFull == Len(buf) <= Cap
EveryProducerServed == \A p \in Producers : []<>(\E i \in 1..Len(buf) : buf[i] = p)
=============================================================================
