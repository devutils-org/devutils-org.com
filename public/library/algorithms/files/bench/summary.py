"""Median, smallest and largest of the last column, for each case of a CSV file."""
import csv, statistics, sys
for path in sys.argv[1:]:
    rows = list(csv.reader(open(path)))[1:]
    cases = {}
    for r in rows:
        cases.setdefault(tuple(r[1:-1]), []).append(float(r[-1]))
    print(path)
    for k, v in sorted(cases.items(), key=lambda kv: [(len(x), x) for x in kv[0]]):
        print(f"  {' '.join(k):34} median {statistics.median(v):8.3f}  min {min(v):8.3f}  max {max(v):8.3f}  n={len(v)}")
