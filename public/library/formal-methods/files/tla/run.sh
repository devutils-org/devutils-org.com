#!/bin/sh
# Runs every model with TLC and keeps each output in out/.
#   JAR=/path/to/tla2tools.jar ./run.sh        (needs java 11 or later)
# To use a container instead:  RUN="podman run --rm -v $PWD:/w -v /path/to:/j -w /w eclipse-temurin:21-jre" JAR=/j/tla2tools.jar ./run.sh
cd "$(dirname "$0")" && mkdir -p out
tlc() { ${RUN:-} java -XX:+UseParallelGC -cp "$JAR" tlc2.TLC -workers 1 -noGenerateSpecTE -metadir "/tmp/tlc-$2" $3 -config "$2.cfg" "$1.tla" > "out/$2.txt" 2>&1; echo "$2: exit $?"; }
tlc RacyQueue RacyQueue &
tlc OneCondvar OneCondvar &
for c in Safety Inductive NoFairness WeakConsuming WeakServed StrongServed Bigger; do tlc TwoCondvars $c & done
tlc FifoWake FifoWake &
tlc RingQueue RingQueue &
tlc Peterson Peterson -deadlock &
tlc Peterson LookThenRaise -deadlock &
tlc Migrate MigrateLocked &
tlc Migrate MigrateTwoSteps &
wait
