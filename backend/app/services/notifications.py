from sqlalchemy.orm import Session
from ..models import Notification


def notify(db: Session, user_id: str, title: str, message: str, notification_type: str) -> Notification:
    item = Notification(
        user_id=user_id,
        notification_title=title,
        notification_message=message,
        notification_type=notification_type,
    )
    db.add(item)
    return item
