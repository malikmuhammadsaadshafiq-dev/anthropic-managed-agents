from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
import os

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"

security = HTTPBearer()

def get_current_workspace_id(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    """
    Validate JWT token and return workspace_id from claims.
    This is compatible with Next-Auth JWT tokens.
    """
    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )
        
        # Next-Auth typically includes workspace_id in "sub" claim
        workspace_id = payload.get("sub") or payload.get("workspace_id")
        
        if workspace_id is None:
            raise HTTPException(status_code=401, detail="Invalid authorization token")
            
        return workspace_id
        
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authorization token")