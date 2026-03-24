from datetime import datetime
from models import db


class BadgeAward(db.Model):
    __tablename__ = "badge_award"

    # Primary key for each award record
    id = db.Column(db.Integer, primary_key=True)

    # Who earned the badge
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)

    # Which badge they earned (links to BadgeDefinition)
    badge_id = db.Column(db.Integer, db.ForeignKey("badge_definition.id"), nullable=False)

    # When the badge was earned
    awarded_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    # Prevent the same badge from being awarded multiple times to the same user
    __table_args__ = (
        db.UniqueConstraint("user_id", "badge_id", name="uq_user_badge"),
    )