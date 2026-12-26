"""Order the tasks of a frame and find the longest chain.

python3 tasks.py
"""
from collections import deque

# duration in ms, then what must be finished before
TASKS = {
    "input": (1, []), "layout": (4, ["input"]), "text": (2, ["input"]),
    "draw": (5, ["layout", "text"]), "audio": (3, []), "show": (1, ["draw", "audio"]),
}


def order(tasks):
    left = {t: len(before) for t, (_, before) in tasks.items()}
    ready = deque(t for t, n in left.items() if n == 0)
    done = []
    while ready:
        t = ready.popleft()
        done.append(t)
        for other, (_, before) in tasks.items():
            if t in before:
                left[other] -= 1
                if left[other] == 0:
                    ready.append(other)
    if len(done) < len(tasks):
        raise ValueError("there is a cycle")
    return done


def earliest_end(tasks):
    end = {}
    for t in order(tasks):
        duration, before = tasks[t]
        end[t] = duration + max((end[b] for b in before), default=0)
    return end


if __name__ == "__main__":
    print("order:", " ".join(order(TASKS)))
    end = earliest_end(TASKS)
    print("earliest end:", end)
    print("total work", sum(d for d, _ in TASKS.values()), "ms, longest chain", max(end.values()), "ms")
    try:
        order({**TASKS, "input": (1, ["show"])})
    except ValueError as e:
        print("input waits for show:", e)
