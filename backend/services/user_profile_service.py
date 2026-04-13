from models import db                                                                                                 
from models.user_profile import UserProfile                                                                           
                                                                                                                    
def get_profile(user_id):
    profile = UserProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        return{
            "height": None,
            "weight": None,
            "age": None,
            "sex": None,
            "activity_level": None
        }
    return {
        "height": profile.height,
        "weight": profile.weight,
        "age": profile.age,
        "sex": profile.sex,
        "activity_level": profile.activity_level
    }

def update_profile(user_id, data):
    profile = UserProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        profile = UserProfile(user_id=user_id)
        db.session.add(profile)
    profile.height = data.get("height", profile.height)
    profile.weight = data.get("weight", profile.weight)
    profile.age = data.get("age", profile.age)
    profile.sex = data.get("sex", profile.sex)
    profile.activity_level = data.get("activity_level", profile.activity_level)
    db.session.commit()
    return profile
