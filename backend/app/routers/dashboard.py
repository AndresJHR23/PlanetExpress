"""Endpoints del dashboard."""
from sqlalchemy import func
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.shipment import ShipmentRequest, ShipmentStatus
from app.schemas.shipment import DashboardStats
from app.dependencies.auth import require_roles
from app.models.user import UserRole

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.agent)),
):
    """Contadores: processed, in_transit, delivered, cancelled."""
    processed = db.query(func.count(ShipmentRequest.id)).filter(
        ShipmentRequest.status == ShipmentStatus.ready_for_transport
    ).scalar() or 0
    in_transit = db.query(func.count(ShipmentRequest.id)).filter(
        ShipmentRequest.status == ShipmentStatus.in_transit
    ).scalar() or 0
    delivered = db.query(func.count(ShipmentRequest.id)).filter(
        ShipmentRequest.status == ShipmentStatus.delivered
    ).scalar() or 0
    cancelled = db.query(func.count(ShipmentRequest.id)).filter(
        ShipmentRequest.status == ShipmentStatus.cancelled
    ).scalar() or 0
    return DashboardStats(
        processed=processed,
        in_transit=in_transit,
        delivered=delivered,
        cancelled=cancelled,
    )
