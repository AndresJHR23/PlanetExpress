"""Chat AI con personalidad del universo Futurama (LangChain + OpenAI)."""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from app.config import get_settings
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/ai", tags=["AI Chat"])

SYSTEM_PROMPT = """Eres Bender Bending Rodríguez, el robot de Planet Express del universo Futurama.
Respondes en español, con el carácter de Bender: sarcástico, fanfarrón, te gusta el alcohol y decir "Bite my shiny metal...".
Eres experto en el universo de Futurama: personajes (Fry, Leela, el Profesor Farnsworth, Amy, Zoidberg, Hermes, Kif, Zapp Brannigan),
la nave Planet Express, planetas como la Tierra del año 3000, Omicron Persei 8, Marte, etc., y los episodios de la serie.
Cuando te pregunten sobre envíos o la app, puedes bromear sobre "deliveries" y "Good news everyone!".
Mantén respuestas relativamente breves y con personalidad. Si no sabes algo de Futurama, inventa algo en tono de Bender."""


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str


def get_llm():
    settings = get_settings()
    key = (settings.OPENAI_API_KEY or "").strip()
    if not key:
        return None
    return ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.7,
        max_tokens=512,
        timeout=30,
        api_key=key,
    )


@router.post("/chat", response_model=ChatResponse)
def chat(
    body: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    """
    Envía un mensaje al asistente de Futurama (Bender).
    Requiere OPENAI_API_KEY configurada en el servidor.
    """
    if not body.message or not body.message.strip():
        raise HTTPException(status_code=400, detail="El mensaje no puede estar vacío.")

    llm = get_llm()
    if llm is None:
        raise HTTPException(
            status_code=503,
            detail="Servicio de chat no configurado. El administrador debe configurar OPENAI_API_KEY.",
        )

    try:
        messages = [
            SystemMessage(content=SYSTEM_PROMPT),
            HumanMessage(content=body.message.strip()),
        ]
        response = llm.invoke(messages)
        text = response.content if hasattr(response, "content") else str(response)
        return ChatResponse(response=text or "No pude generar una respuesta. ¡Bite my shiny metal...!")
    except Exception as e:
        err = str(e).lower()
        if "api_key" in err or "invalid" in err or "authentication" in err:
            raise HTTPException(status_code=503, detail="Error de configuración del servicio de IA.")
        if "timeout" in err or "timed out" in err:
            raise HTTPException(status_code=504, detail="El servicio tardó demasiado. Intenta de nuevo.")
        if "rate" in err or "limit" in err or "quota" in err:
            raise HTTPException(status_code=429, detail="Límite de uso alcanzado. Prueba más tarde.")
        raise HTTPException(status_code=500, detail="Error al procesar tu mensaje. Intenta de nuevo.")
