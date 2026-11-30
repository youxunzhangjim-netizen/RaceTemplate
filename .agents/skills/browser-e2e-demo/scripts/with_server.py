#!/usr/bin/env python3
"""Windows/macOS/Linux-safe local server lifecycle runner (UTF-8, zero select() pitfalls)."""

from __future__ import annotations

import argparse
import socket
import subprocess
import sys
import time


def wait_for_port(host: str, port: int, timeout: float) -> bool:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(0.5)
            if sock.connect_ex((host, port)) == 0:
                return True
        time.sleep(0.3)
    return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Start a dev server, run a command, and terminate cleanly.")
    parser.add_argument("--server", required=True, help="Server start command (e.g. 'npm run dev')")
    parser.add_argument("--port", type=int, default=5173, help="Local port to wait for")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--timeout", type=float, default=30.0)
    parser.add_argument("--cmd", required=True, help="Verification command to run once server is ready")
    args = parser.parse_args()

    server_proc = subprocess.Popen(
        args.server,
        shell=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        if not wait_for_port(args.host, args.port, args.timeout):
            print(f"ERROR: Server did not listen on {args.host}:{args.port} within {args.timeout}s", file=sys.stderr)
            return 1
        result = subprocess.run(args.cmd, shell=True, encoding="utf-8", errors="replace")
        return result.returncode
    finally:
        server_proc.terminate()
        try:
            server_proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server_proc.kill()


if __name__ == "__main__":
    raise SystemExit(main())
