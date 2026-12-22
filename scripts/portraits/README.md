# CEO portrait candidate search

Run `python3 scripts/portraits/find.py` from an environment with requests and Pillow installed.

This tool writes candidates to `.cache/ceo-portraits/` for manual identity and license review. It does not publish photographs or modify company records.

Requests are serialized with at least three seconds between starts. HTTP 429/503 responses trigger a shared cooldown, exponential backoff, jitter, and respect for Retry-After (seconds or HTTP date). Successful responses are cached on disk; existing candidates are skipped on subsequent runs. Six unsuccessful attempts defer the company for a later run. Provider quotas are not changed or bypassed.
