from models import db
from datetime import date

class UserStats(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False, unique=True)
    current_streak = db.Column(db.Integer, default=0, nullable=False)
    longest_streak = db.Column(db.Integer, default=0, nullable=False)
    total_points = db.Column(db.Integer, default=0, nullable=False)
    last_activity_date = db.Column(db.Date, nullable=True)

    def log_activity(self, points_earned=10):
        today = date.today()

        if self.last_activity_date == today:
            return  # No update needed, already logged today
        
        if self.last_activity_date is not None:
            days_since_last_activity = (today - self.last_activity_date).days
            if days_since_last_activity == 1:
                self.current_streak += 1
            else:
                self.current_streak = 1
        else:
            self.current_streak = 1  # First activity logged

        if self.current_streak > self.longest_streak:
            self.longest_streak = self.current_streak
        
        self.last_activity_date = today
        self.total_points += points_earned