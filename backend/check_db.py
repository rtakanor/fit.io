#!/usr/bin/env python
"""Quick diagnostic script to check FoodFrequency setup"""

from app import app
from models import db, FoodFrequency
from sqlalchemy import inspect

# Run within app context
with app.app_context():
    # Ensure all tables exist
    db.create_all()

    # List all tables
    tables = inspect(db.engine).get_table_names()
    print('✓ Tables in database:')
    for t in sorted(tables):
        print(f'  - {t}')

    # Check if FoodFrequency exists
    if 'food_frequency' in tables:
        print(f'\n✅ FoodFrequency table EXISTS')
        count = FoodFrequency.query.count()
        print(f'   Records in table: {count}')
    else:
        print(f'\n❌ FoodFrequency table MISSING')
