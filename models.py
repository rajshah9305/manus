from datetime import datetime
from enum import Enum
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum as SQLEnum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func

Base = declarative_base()

class SessionStatus(Enum):
    """Enumeration for generation session status."""
    INITIALIZING = "initializing"
    PARSING = "parsing"
    GENERATING = "generating"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class GenerationSession(Base):
    """Database model for code generation sessions."""
    
    __tablename__ = "generation_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(36), unique=True, index=True, nullable=False)
    requirements = Column(Text, nullable=False)
    parsed_requirements = Column(Text, nullable=True)  # JSON string
    status = Column(SQLEnum(SessionStatus), default=SessionStatus.INITIALIZING, nullable=False)
    progress_message = Column(String(500), nullable=True)
    result = Column(Text, nullable=True)
    error_message = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Metadata
    client_ip = Column(String(45), nullable=True)  # IPv6 support
    user_agent = Column(String(500), nullable=True)
    
    def __repr__(self):
        return f"<GenerationSession(session_id='{self.session_id}', status='{self.status.value}')>"
    
    def to_dict(self):
        """Convert model to dictionary."""
        return {
            "id": self.id,
            "session_id": self.session_id,
            "requirements": self.requirements,
            "parsed_requirements": self.parsed_requirements,
            "status": self.status.value,
            "progress_message": self.progress_message,
            "result": self.result,
            "error_message": self.error_message,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
            "client_ip": self.client_ip,
            "user_agent": self.user_agent
        }

class GeneratedFile(Base):
    """Database model for tracking generated files."""
    
    __tablename__ = "generated_files"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(36), index=True, nullable=False)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_type = Column(String(50), nullable=False)  # frontend, backend, config, etc.
    file_size = Column(Integer, nullable=True)  # Size in bytes
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    def __repr__(self):
        return f"<GeneratedFile(session_id='{self.session_id}', filename='{self.filename}')>"
    
    def to_dict(self):
        """Convert model to dictionary."""
        return {
            "id": self.id,
            "session_id": self.session_id,
            "filename": self.filename,
            "file_path": self.file_path,
            "file_type": self.file_type,
            "file_size": self.file_size,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
