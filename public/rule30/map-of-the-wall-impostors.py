"""Build the impostors from the essay and check what it says about them.

Run: python3 impostors.py            (checks, a few seconds)
     python3 impostors.py --picture  (also writes impostors.svg)
Standard library only. These are finite checks. They illustrate the claims in
the essay, and the linked notes carry the proofs.
"""
import sys
from pathlib import Path


def step(rule, row):
    """One tick on a row padded with enough white on both sides."""
    n = len(row)
    return [rule >> (4*row[i-1] + 2*row[i] + (row[i+1] if i+1 < n else 0)) & 1
            if i else rule >> (2*row[0] + row[1]) & 1 for i in range(n)]


def from_one_cell(rule, ticks):
    """Rows 0..ticks, site i stored at index i + ticks + 2."""
    row = [0]*(2*ticks + 5)
    row[ticks + 2] = 1
    rows = [row]
    for _ in range(ticks):
        rows.append(step(rule, rows[-1]))
    return rows


def column(rows, site):
    mid = len(rows[0])//2
    return [r[mid + site] for r in rows]


def repeats(seq, max_period, start):
    """Smallest period up to max_period holding from start to the end, or None."""
    return next((p for p in range(1, max_period + 1)
                 if seq[start:-p] == seq[start + p:]), None)


def edges(rows):
    mid = len(rows[0])//2
    return all(r.index(1) == mid - t and len(r) - 1 - r[::-1].index(1) == mid + t
               for t, r in enumerate(rows))


def ring(word, ticks):
    row, rows = [int(c) for c in word], []
    n = len(row)
    for _ in range(ticks):
        rows.append(row)
        row = [row[i-1] ^ (row[i] | row[(i+1) % n]) for i in range(n)]
    return rows


def mirrored(z):
    """Rule 30 seen in a mirror on a half-line whose outside stays white."""
    n = len(z)
    return [(z[d+1] if d+1 < n else 0) ^ (z[d] | (z[d-1] if d else 0)) for d in range(n)]


def modified_east(ticks):
    """West, center and site +1 obey Rule 30. The change begins at site +2."""
    size, mid = ticks + 8, ticks + 2
    rows = from_one_cell(30, 3)
    rows = [[0]*(mid - 5) + r + [0]*(2*mid + 1 - (mid - 5) - len(r)) for r in rows]
    west = [rows[3][mid - d] for d in range(mid + 1)]
    east = [rows[3][mid + 3 + j] for j in range(mid - 2)]
    for _ in range(3, ticks):
        z = east[:12]
        for _ in range(4):
            z = mirrored(z)
        site1 = west[0] ^ (rows[-1][mid+1] | rows[-1][mid+2])
        new = [(west[d+1] if d < mid else 0)
               ^ (west[d] | (west[d-1] if d else rows[-1][mid+1])) for d in range(mid + 1)]
        west, east = new, mirrored(east)
        rows.append(west[::-1] + [site1, z[0]] + east)
    return rows


def svg(path, panels, real, fake):
    """Four labelled panels, then an enlargement of the first broken update."""
    c, half, ticks, gap = 6, 24, 48, 26
    w = (2*half + 1)*c
    ink, red, blue = "#26282e", "#cd4228", "#2b6cb0"
    out = []
    def rect(x, y, wd, ht, color, extra=""):
        out.append(f'<rect x="{x}" y="{y}" width="{wd}" height="{ht}" fill="{color}"{extra}/>')
    def text(x, y, s, size=15, weight=400, color=ink, anchor="start"):
        out.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
                   f'fill="{color}" text-anchor="{anchor}">{s}</text>')
    for k, (rows, title, lines, copy) in enumerate(panels):
        x0 = 20 + k*(w + gap)
        rect(x0, 20, w, ticks*c, "#faf9f6")
        rect(x0 + half*c, 20, c, ticks*c, "#f8d6c8")
        if copy:
            rect(x0 + (half + 2)*c, 20, c, ticks*c, "#cfe0f2")
        for t, row in enumerate(rows[:ticks]):
            m, x = len(row)//2, 0
            while x <= 2*half:
                color = lambda i: red if i == half else blue if copy and i == half + 2 else ink
                if not row[m - half + x]:
                    x += 1
                    continue
                e = x + 1
                while e <= 2*half and row[m - half + e] and color(e) == color(x):
                    e += 1
                rect(x0 + x*c, 20 + t*c, (e - x)*c, c, color(x))
                x = e
        text(x0, 20 + ticks*c + 26, title, 17, 700)
        for j, line in enumerate(lines):
            text(x0, 20 + ticks*c + 48 + 20*j, line)
    top = 20 + ticks*c + 130
    text(20, top, "The first broken rule in the modified east", 17, 700)
    text(20, top + 24, "Two rows, close up. Ticks 3 and 4, from one cell left of center to four cells right.")
    b = 34
    for k, (rows, title, note) in enumerate(((real, "Real Rule 30", "Site +2 must turn white."),
                                             (fake, "Modified east", "Site +2 turns black, copying the center."))):
        x0, y0 = 20 + k*560, top + 92
        text(x0, y0 - 28, title, 15, 700)
        for i in range(6):
            name = {1: "center", 3: "+2"}.get(i, "")
            text(x0 + 60 + i*b + b/2, y0 - 6, name, 12, 700, red if i == 1 else blue, "middle")
        for r in (0, 1):
            text(x0, y0 + r*b + 22, f"tick {3 + r}", 13)
            row = rows[3 + r]
            m = len(row)//2
            for i in range(6):
                on = row[m - 1 + i]
                fill = (red if i == 1 else blue if i == 3 else ink) if on else "#faf9f6"
                rect(x0 + 60 + i*b, y0 + r*b, b, b, fill, ' stroke="#b9b6ad" stroke-width="1"')
        out.append(f'<rect x="{x0 + 60 + 3*b}" y="{y0 + b}" width="{b}" height="{b}" '
                   f'fill="none" stroke="{blue}" stroke-width="4"/>')
        text(x0 + 60 + 6*b + 18, y0 + b + 22, note)
    width, height = 40 + 4*w + 3*gap, top + 92 + 2*b + 24
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
                    f'width="{width}" height="{height}" font-family="Helvetica, Arial, sans-serif">'
                    f'<rect width="{width}" height="{height}" fill="#ffffff"/>' + "".join(out) + "</svg>\n")


def main():
    n = 600
    real = from_one_cell(30, n)
    assert edges(real) and repeats(column(real, 0), 150, 150) is None
    mid = n + 2
    look = lambda t: "".join(map(str, real[t][mid-3:mid+2]))
    assert [(look(t), look(t + 4)) for t in range(4, 9)] == [
        ("10010", "00011"), ("01111", "10110"), ("01000", "00101"), ("11100", "01101"), ("00011", "11001")]
    print("Rule 30: the four-row cancellation at ticks 4..7 against 8..11, and the miss right after it")
    print("Rule 30: both edges move one cell per tick, center has no period <= 150 on ticks 150..600")

    for rule, color in ((90, 0), (150, 1)):
        rows = from_one_cell(rule, n)
        assert edges(rows) and set(column(rows, 0)[1:]) == {color}
        assert repeats(column(rows, 1), 150, 150) is None
        assert repeats(column(rows, -1), 150, 150) is None
        print(f"Rule {rule}: same edges, center stays {'black' if color else 'white'} from tick 1, neighbors show no such period")

    rows = ring("0011011", 200)
    assert rows[63] == rows[0] and repeats([r[0] for r in rows], 100, 0) == 63
    word = [r[0] for r in rows[:63]]*2
    seen = [len({tuple(word[i:i+k]) for i in range(63)}) for k in range(2, 6)]
    assert seen == [4, 8, 16, 30]
    print("Seven-cell ring under Rule 30: every column repeats, least period 63")
    print("  its center shows every pattern of length 2, 3 and 4, and 30 of the 32 of length 5")

    fake = modified_east(n)
    mid = n + 2
    assert edges(fake)
    for t in range(n):
        for i in range(-t - 1, 2):
            a, b, c = fake[t][mid+i-1:mid+i+2]
            assert fake[t+1][mid+i] == a ^ (b | c), (t, i)
    center = column(fake, 0)
    assert all(center[t] == fake[t][mid+2] for t in range(3, n + 1))
    assert repeats(center, 150, 150) is None
    first = next((t, i) for t in range(n) for i in range(2, t + 2)
                 if fake[t+1][mid+i] != fake[t][mid+i-1] ^ (fake[t][mid+i] | fake[t][mid+i+1]))
    assert first == (3, 2)
    print("Modified east: one-cell start, same edges, Rule 30 at every site through +1")
    print("  from tick 3 on, site +2 copies the center exactly, and it shows no period <= 150")
    print("  first broken update: site +2, tick 3 to 4")

    if "--picture" in sys.argv:
        tiled = [[r[(i - 24) % 7] for i in range(49)] for r in ring("0011011", 48)]
        svg(Path(__file__).with_name("impostors.svg"), [
            (real, "The real Rule 30", ("One cell. Nobody knows whether", "the red column ever repeats."), False),
            (from_one_cell(90, n), "Rule 90", ("One cell, same edges.", "The red column goes white and stays."), False),
            (tiled, "The seven-cell ring", ("True Rule 30, but no beginning.", "Everything repeats every 63 ticks."), False),
            (fake, "The modified east", ("One cell, same edges. From tick 3,", "the blue column copies the red one."), True),
        ], real, fake)
        print("wrote impostors.svg")


if __name__ == "__main__":
    main()
