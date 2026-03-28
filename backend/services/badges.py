from sqlalchemy.exc import IntegrityError

from models import db
from models.badge_definition import BadgeDefinition
from models.badge_award import BadgeAward
from models.workout import Workout
from models.user_stats import UserStats

def badge_to_dict(badge: BadgeDefinition) -> dict:
    return {
        "code": badge.code,
        "name": badge.name,
        "description": badge.description,
    }
    
def award_badge_and_get_details(user_id: int, badge_code: str) -> dict | None:
    """
    Same as award_badge_if_needed, but returns the badge details dict
    if awarded now, otherwise returns None.
    """
    badge = BadgeDefinition.query.filter_by(code=badge_code, is_active=True).first()
    if not badge:
        return None

    db.session.add(BadgeAward(user_id=user_id, badge_id=badge.id))
    try:
        db.session.commit()
        return badge_to_dict(badge)
    except IntegrityError:
        db.session.rollback()
        return None

def award_badge_if_needed(user_id: int, badge_code: str) -> bool:
    """
    Award badge_code to the user if:
    - the badge exists and is active
    - it hasn't already been awarded to that user

    Returns True if it was awarded now, False otherwise.
    """
    badge = BadgeDefinition.query.filter_by(code=badge_code, is_active=True).first()
    if not badge:
        return False

    db.session.add(BadgeAward(user_id=user_id, badge_id=badge.id))
    try:
        db.session.commit()
        return True
    except IntegrityError:
        # Unique constraint (user_id, badge_id) prevents duplicates
        db.session.rollback()
        return False


def check_and_award_workout_badges(user_id: int) -> list[dict]:
    """
    Workout-triggered badges based on number of workouts logged.
    Returns list of badge detail objects awarded in this call.
    """
    awarded: list[dict] = []

    workout_count = Workout.query.filter_by(user_id=user_id).count()

    badge = None
    if workout_count >= 1:
        badge = award_badge_and_get_details(user_id, "FIRST_WORKOUT")
        if badge:
            awarded.append(badge)

    if workout_count >= 10:
        badge = award_badge_and_get_details(user_id, "TEN_WORKOUTS")
        if badge:
            awarded.append(badge)

    if workout_count >= 25:
        badge = award_badge_and_get_details(user_id, "TWENTYFIVE_WORKOUTS")
        if badge:
            awarded.append(badge)

    return awarded


def check_and_award_streak_badges(user_id: int) -> list[dict]:
    """
    Streak-triggered badges based on UserStats.current_streak.
    Returns list of badge detail objects awarded in this call.
    """
    awarded: list[dict] = []

    stats = UserStats.query.filter_by(user_id=user_id).first()
    if not stats:
        return awarded

    badge = None
    if stats.current_streak >= 3:
        badge = award_badge_and_get_details(user_id, "THREE_DAY_STREAK")
        if badge:
            awarded.append(badge)

    if stats.current_streak >= 7:
        badge = award_badge_and_get_details(user_id, "SEVEN_DAY_STREAK")
        if badge:
            awarded.append(badge)

    return awarded