import pytest

from yargitay_karar_scraper.mcp.server import mcp


@pytest.mark.asyncio
async def test_server_registers_tools():
    tools = {tool.name for tool in await mcp.list_tools()}
    assert {"search_cases", "get_case_detail"} <= tools
