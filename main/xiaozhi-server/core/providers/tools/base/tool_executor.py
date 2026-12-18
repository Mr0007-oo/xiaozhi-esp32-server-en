"""Base tool executor definitions."""

from abc import ABC, abstractmethod
from typing import Dict, Any
from .tool_types import ToolDefinition
from plugins_func.register import ActionResponse


class ToolExecutor(ABC):
    """Abstract base class for tool executors."""

    @abstractmethod
    async def execute(
        self, conn, tool_name: str, arguments: Dict[str, Any], speaker=None
    ) -> ActionResponse:
        """Execute a tool call. speaker: Optional snapshot of the speaker's identity."""
        pass

    @abstractmethod
    def get_tools(self) -> Dict[str, ToolDefinition]:
        """Get all tools managed by this executor."""
        pass

    @abstractmethod
    def has_tool(self, tool_name: str) -> bool:
        """Check whether the specified tool is available."""
        pass
