#!/usr/bin/env python3
"""Create the page folder for Date Night idea <n> with a fresh random code.

    python3 tools/new_idea.py 7      # -> public/dn/7-<code>/index.html from templates/idea.html

The code makes the address impossible to guess, so a date opens only from its own QR code.
Refuses if idea <n> already has a page (printed URLs never change).
"""
import os, re, secrets, shutil, sys

ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"  # no 0/o, 1/l/i: easy to read if ever typed
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DN = os.path.join(ROOT, "public", "dn")

def main():
    n = int(sys.argv[1])
    if any(re.fullmatch(rf"{n}-[a-z0-9]+", d) for d in os.listdir(DN)):
        sys.exit(f"Idea {n} already has a page in public/dn/.")
    code = "".join(secrets.choice(ALPHABET) for _ in range(6))
    folder = os.path.join(DN, f"{n}-{code}")
    os.makedirs(folder)
    shutil.copy(os.path.join(ROOT, "templates", "idea.html"), os.path.join(folder, "index.html"))
    print(f"public/dn/{n}-{code}/index.html  ->  https://thekiwiboxx.com/dn/{n}-{code}/")

if __name__ == "__main__":
    main()
