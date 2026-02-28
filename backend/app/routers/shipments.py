"""Endpoints de solicitudes de envío."""
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserRole
from app.models.shipment import ShipmentRequest, ShipmentStatus
from app.schemas.shipment import (
    ShipmentCreate,
    ShipmentResponse,
    ShipmentProcess,
    ShipmentStatusUpdate,
    ShipmentCancel,
)
from app.dependencies.auth import get_current_user, require_roles

router = APIRouter(prefix="/shipments", tags=["Solicitudes de envío"])


@router.post("", response_model=ShipmentResponse, status_code=status.HTTP_201_CREATED)
def create_shipment(
    data: ShipmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.customer)),
):
    """Crear nueva solicitud de envío (customer)."""
    if data.origin_planet == data.dest_planet and data.origin_galaxy == data.dest_galaxy:
        raise HTTPException(status_code=400, detail="Origen y destino no pueden ser iguales")
    shipment = ShipmentRequest(
        customer_id=current_user.id,
        origin_galaxy=data.origin_galaxy,
        origin_planet=data.origin_planet,
        dest_galaxy=data.dest_galaxy,
        dest_planet=data.dest_planet,
        package_type=data.package_type,
        weight_kg=data.weight_kg,
        is_urgent=data.is_urgent,
        status=ShipmentStatus.pending,
    )
    db.add(shipment)
    db.commit()
    db.refresh(shipment)
    return shipment


@router.get("", response_model=list[ShipmentResponse])
def list_shipments(
    status_filter: ShipmentStatus | None = Query(None, alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.agent)),
):
    """Listar todas las solicitudes (admin, agent). Soporta filtro por status."""
    q = db.query(ShipmentRequest)
    if status_filter is not None:
        q = q.filter(ShipmentRequest.status == status_filter)
    return q.order_by(ShipmentRequest.created_at.desc()).all()


@router.get("/my", response_model=list[ShipmentResponse])
def list_my_shipments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.customer)),
):
    """Listar solo las solicitudes del customer autenticado."""
    return (
        db.query(ShipmentRequest)
        .filter(ShipmentRequest.customer_id == current_user.id)
        .order_by(ShipmentRequest.created_at.desc())
        .all()
    )


def _can_access_shipment(shipment: ShipmentRequest, user: User) -> bool:
    if user.role in (UserRole.admin, UserRole.agent):
        return True
    return shipment.customer_id == user.id


@router.get("/{shipment_id}", response_model=ShipmentResponse)
def get_shipment(
    shipment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Detalle de una solicitud. Customer solo si es suya."""
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    if not _can_access_shipment(shipment, current_user):
        raise HTTPException(status_code=403, detail="No tiene permiso para ver esta solicitud")
    return shipment


@router.patch("/{shipment_id}/process", response_model=ShipmentResponse)
def process_shipment(
    shipment_id: UUID,
    data: ShipmentProcess,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.agent, UserRole.admin)),
):
    """Asignar ruta, precio y cambiar estado a ready_for_transport."""
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    if shipment.status != ShipmentStatus.pending:
        raise HTTPException(status_code=400, detail="Solo se pueden procesar solicitudes en estado pending")
    shipment.assigned_route = data.assigned_route
    shipment.shipping_price = data.shipping_price
    shipment.agent_id = current_user.id
    shipment.status = ShipmentStatus.ready_for_transport
    db.commit()
    db.refresh(shipment)
    return shipment


@router.patch("/{shipment_id}/status", response_model=ShipmentResponse)
def update_shipment_status(
    shipment_id: UUID,
    data: ShipmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin)),
):
    """Forzar cambio de estado (solo admin)."""
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    shipment.status = data.status
    db.commit()
    db.refresh(shipment)
    return shipment


@router.patch("/{shipment_id}/cancel", response_model=ShipmentResponse)
def cancel_shipment(
    shipment_id: UUID,
    data: ShipmentCancel,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Cancelar solicitud. Customer solo sus propias en pending."""
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    if current_user.role == UserRole.customer:
        if shipment.customer_id != current_user.id:
            raise HTTPException(status_code=403, detail="No puede cancelar solicitudes de otros clientes")
        if shipment.status != ShipmentStatus.pending:
            raise HTTPException(status_code=400, detail="Solo se pueden cancelar solicitudes en estado pending")
    shipment.status = ShipmentStatus.cancelled
    shipment.cancel_reason = data.cancel_reason
    db.commit()
    db.refresh(shipment)
    return shipment
