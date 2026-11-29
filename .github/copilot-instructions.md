# Repository instructions

## Project overview

This repository publishes a Python 3.10+ package with three interfaces:

- `yargitay_karar_scraper.scraper.YargitayClient` is the async HTTP/SDK core.
- `yargitay-karar-cli` is the Click/Rich terminal interface.
- `yargitay-karar-mcp` is a FastMCP stdio server exposing Yargıtay search operations to MCP clients.

The public console entry points and package metadata are declared in `pyproject.toml`.

## Build, lint, and test commands

Use Python 3.10-3.12 because this is the matrix exercised by CI.

```bash
# Development environment
python3 -m venv .venv
source .venv/bin/activate
pip install -e .
pip install flake8 pytest pytest-asyncio
```

Run the full test suite:

```bash
pytest
```

Run one test module or test:

```bash
pytest tests/test_client.py
pytest tests/test_client.py::test_search_uses_verify
```

Run the CI lint checks:

```bash
flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
flake8 . --count --exit-zero --max-complexity=10 --max-line-length=127 --statistics
```

Run the package build:

```bash
pip install build
python -m build
```

The first `flake8` command is the blocking CI check; the second reports style warnings without failing the build.

## Architecture and data flow

- `yargitay_karar_scraper/scraper/models.py` contains Pydantic request/result models. `SearchCriteria` covers simple search; `DetailedSearchCriteria` covers portal filters and pagination. `SearchResponse` and `CaseDetail` carry results or error state.
- `yargitay_karar_scraper/scraper/client.py` owns all external HTTP behavior. It creates short-lived `httpx.AsyncClient` instances for the portal's search, detailed-search, and document endpoints.
- Search requests use the portal's `{ "data": { ... } }` JSON shape. Search responses expose nested `data.data` items and `recordsTotal`.
- `get_document` removes HTML tags, calls `html.unescape`, and collapses whitespace before returning `CaseDetail.icerik`.
- `yargitay_karar_scraper/cli/main.py` adapts core models to Click commands and Rich output. CLI commands run async core methods with `asyncio.run`.
- `yargitay_karar_scraper/mcp/server.py` exposes `search_cases` and `get_case_detail` with FastMCP; it formats core responses as plain text and runs over stdio.
- `yargitay_karar_scraper/__init__.py` and `scraper/__init__.py` re-export the public SDK API and package version.

Changes to an SDK method should generally preserve behavior for the CLI and MCP layers; CLI/MCP code should reuse `YargitayClient` instead of making separate portal requests.

## Repository conventions

- Keep the core async: HTTP methods are `async`, while CLI entry points wrap async operations with `asyncio.run`.
- Preserve TLS verification by default. `YargitayClient` accepts a `verify` value and passes it to every `httpx.AsyncClient`; do not disable verification in normal usage.
- Keep the `mcp` dependency below 2.0; the MCP server uses the FastMCP API from MCP 1.x.
- Keep Turkish user-facing terms and field names aligned across models, CLI options, MCP parameters, and docs. Existing Pydantic fields use snake_case (for example `baslangic_tarihi`, `siralama_direction`) while portal payload keys remain camelCase (for example `baslangicTarihi`, `siralamaDirection`).
- Search and document failures return model-level `error` values (`SearchResponse.error` or `CaseDetail.error`) after logging; MCP/CLI presentation layers translate those errors into output.
- When changing portal parsing or HTTP payloads, mock `httpx.AsyncClient` and `post`/`get` calls in `tests/test_client.py`; existing tests use `AsyncMock` and `httpx.Response`.
- `.flake8` excludes virtual/build/cache directories and sets a 127-character line limit.
- Commit messages follow Conventional Commits, for example `fix(scraper): handle html entities in case content`.
