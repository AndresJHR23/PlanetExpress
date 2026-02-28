"""Esquemas Pydantic para solicitudes de envío."""
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from pydantic import BaseModel, Field
from app.models.shipment import PackageType, ShipmentStatus


class ShipmentCreate(BaseModel):
    origin_galaxy: str = Field(..., max_length=100)
    origin_planet: str = Field(..., max_length=100)
    dest_galaxy: str = Field(..., max_length=100)
    dest_planet: str = Field(..., max_length=100)
    package_type: PackageType
    weight_kg: Decimal = Field(..., gt=0, le=9999.99)
    is_urgent: bool = False


class ShipmentProcess(BaseModel):
    assigned_route: str = Field(..., max_length=150)
    shipping_price: Decimal = Field(..., ge=0)


class ShipmentStatusUpdate(BaseModel):
    status: ShipmentStatus


class ShipmentCancel(BaseModel):
    cancel_reason: str | None = None


class ShipmentResponse(BaseModel):
    id: UUID
    customer_id: UUID
    origin_galaxy: str
    origin_planet: str
    dest_galaxy: str
    dest_planet: str
    package_type: PackageType
    weight_kg: Decimal
    is_urgent: bool
    status: ShipmentStatus
    assigned_route: str | None
    shipping_price: Decimal | None
    agent_id: UUID | None
    cancel_reason: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    processed: int
    in_transit: int
    delivered: int
    cancelled: int
