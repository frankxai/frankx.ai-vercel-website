"""Race two illustrative quotes against one studio allowance. No payment service is called."""

import sqlite3
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier


def reserve(database, purchase_id, amount, start=None):
    connection = sqlite3.connect(database, timeout=10)
    try:
        if start is not None:
            start.wait(timeout=10)
        with connection:
            # Serialize the duplicate check and the reservation on the same database.
            connection.execute("begin immediate")
            existing = connection.execute(
                "select cents from reservations where purchase_id = ?", (purchase_id,)
            ).fetchone()
            if existing:
                if existing[0] != amount:
                    raise ValueError("Purchase ID already reserved for a different amount")
                return "already reserved"
            updated = connection.execute(
                "update budget set available = available - ? where id = 1 and available >= ?",
                (amount, amount),
            )
            if updated.rowcount == 0:
                return "insufficient funds"
            connection.execute("insert into reservations values (?, ?)", (purchase_id, amount))
            return "reserved"
    finally:
        connection.close()


def run_trial(database):
    with sqlite3.connect(database) as observer:
        observer.executescript("""
            create table budget (id integer primary key, available integer not null check (available >= 0));
            insert into budget values (1, 1000);
            create table reservations (purchase_id text primary key, cents integer not null check (cents > 0));
        """)
        start = Barrier(2)
        with ThreadPoolExecutor(max_workers=2) as workers:
            jobs = {name: workers.submit(reserve, database, name, 800, start)
                    for name in ("cover", "proof")}
            outcomes = {name: job.result() for name, job in jobs.items()}
        assert sorted(outcomes.values()) == ["insufficient funds", "reserved"], outcomes
        winner = next(name for name, outcome in outcomes.items() if outcome == "reserved")
        assert reserve(database, winner, 800) == "already reserved"
        try:
            reserve(database, winner, 801)
        except ValueError:
            pass
        else:
            raise AssertionError("A replay with a different amount must fail")
        totals = observer.execute(
            "select available, (select sum(cents) from reservations) from budget where id = 1"
        ).fetchone()
        assert totals == (200, 800), totals
    observer.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        for trial in range(20):
            run_trial(Path(directory) / f"trial-{trial}.sqlite")
    print("20 trials: one 800-cent reservation, 200 cents available, winner replayed once.")
