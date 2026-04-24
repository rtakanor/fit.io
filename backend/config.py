import os
JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret-key")
JWT_ALG= "HS256" #algorithm being used, expires token in n minutes and changes the pass in production basically
JWT_EXPIRES_MIN= 60