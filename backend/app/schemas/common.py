from typing import Optional, List, Any
from pydantic import BaseModel, Field

class NormativeReference(BaseModel):
    document: str = Field(..., description="Нормативный документ (СП, СНиП, ГОСТ)")
    clause: str = Field(..., description="Пункт / статья документа")
    title: str = Field(..., description="Краткое описание требования / формулы")
    quote: Optional[str] = Field(None, description="Цитата или выдержка из норматива")

class CalculationBaseResponse(BaseModel):
    success: bool = True
    references: List[NormativeReference] = Field(default_factory=list, description="Нормативные ссылки по СП")
    step_by_step: List[str] = Field(default_factory=list, description="Пошаговый ход расчета")
    warnings: List[str] = Field(default_factory=list, description="Предупреждения и выходы за рамки СП")
