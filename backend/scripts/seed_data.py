"""Script para insertar datos semilla (usuarios Futurama y solicitudes de ejemplo).
Ejecutar después de que las tablas existan: python -m scripts.seed_data
Requiere DATABASE_URL en entorno.
"""
import os
import sys
from pathlib import Path

# Añadir backend al path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models import User, UserRole, ShipmentRequest, ShipmentStatus, PackageType
from app.dependencies.auth import get_password_hash


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(User).first():
            print("Ya existen datos semilla. No se inserta nada.")
            return
        users_data = [
            ("farnsworth@planetexpress.com", "Hubert Farnsworth", "Admin123!", UserRole.admin),
            ("leela@planetexpress.com", "Turanga Leela", "Agent123!", UserRole.agent),
            ("fry@customer.com", "Philip J. Fry", "Customer123!", UserRole.customer),
            ("amy@customer.com", "Amy Wong", "Customer123!", UserRole.customer),
            ("bender@planetexpress.com", "Bender Bending Rodríguez", "Bender123!", UserRole.agent),
        ]
        for email, full_name, password, role in users_data:
            db.add(User(
                email=email,
                full_name=full_name,
                password_hash=get_password_hash(password),
                role=role,
            ))
        db.commit()
        fry = db.query(User).filter(User.email == "fry@customer.com").first()
        amy = db.query(User).filter(User.email == "amy@customer.com").first()
        leela = db.query(User).filter(User.email == "leela@planetexpress.com").first()
        # Al menos 5 registros semilla en total: 5 users + 2 shipments = 7
        shipments_data = [
            {
                "customer_id": fry.id,
                "origin_galaxy": "Vía Láctea",
                "origin_planet": "Tierra",
                "dest_galaxy": "Omicron Persei",
                "dest_planet": "Omicron Persei 8",
                "package_type": PackageType.regular,
                "weight_kg": 5.50,
                "is_urgent": False,
                "status": ShipmentStatus.pending,
            },
            {
                "customer_id": amy.id,
                "origin_galaxy": "Vía Láctea",
                "origin_planet": "Marte",
                "dest_galaxy": "Vía Láctea",
                "dest_planet": "Tierra",
                "package_type": PackageType.fragile,
                "weight_kg": 1.25,
                "is_urgent": True,
                "status": ShipmentStatus.ready_for_transport,
                "assigned_route": "Ruta Omega-3",
                "shipping_price": 299.99,
                "agent_id": leela.id,
            },
        ]
        for s in shipments_data:
            db.add(ShipmentRequest(**s))
        db.commit()
        print("Datos semilla insertados correctamente.")
        print("Usuarios: Farnsworth (admin), Leela (agent), Fry, Amy (customers), Bender (agent).")
        print("Contraseñas: Admin123!, Agent123!, Customer123!, Bender123!")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
