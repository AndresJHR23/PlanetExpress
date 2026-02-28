"""Modelo de solicitud de envío."""
import uuid
from datetime import datetime
from enum import Enum as PyEnum
from sqlalchemy import Column, String, Boolean, DateTime, Enum, Numeric, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class PackageType(str, PyEnum):
    fragile = "fragile"
    weapons = "weapons"
    regular = "regular"


class ShipmentStatus(str, PyEnum):
    pending = "pending"
    ready_for_transport = "ready_for_transport"
    in_transit = "in_transit"
    delivered = "delivered"
    cancelled = "cancelled"


class ShipmentRequest(Base):
    __tablename__ = "shipment_requests"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    origin_galaxy = Column(String(100), nullable=False)
    origin_planet = Column(String(100), nullable=False)
    dest_galaxy = Column(String(100), nullable=False)
    dest_planet = Column(String(100), nullable=False)
    package_type = Column(Enum(PackageType), nullable=False)
    weight_kg = Column(Numeric(8, 2), nullable=False)
    is_urgent = Column(Boolean, default=False, nullable=False)
    status = Column(Enum(ShipmentStatus), nullable=False, default=ShipmentStatus.pending)
    assigned_route = Column(String(150), nullable=True)
    shipping_price = Column(Numeric(10, 2), nullable=True)
    agent_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    cancel_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    customer = relationship("User", back_populates="shipments_as_customer", foreign_keys=[customer_id])
    agent = relationship("User", back_populates="shipments_as_agent", foreign_keys=[agent_id])
