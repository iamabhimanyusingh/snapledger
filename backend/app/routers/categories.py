from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.deps import get_current_user
from app.models.category import Category
from app.models.transaction import TransactionType
from app.models.user import User
from app.schemas.category import (
    CategoryCreate,
    CategoryListResponse,
    CategoryRead,
    CategoryUpdate,
)

router = APIRouter(prefix="/categories", tags=["categories"])

DEFAULT_CATEGORIES: list[tuple[str, TransactionType, str]] = [
    ("Food & Dining", TransactionType.EXPENSE, "#4F46E5"),
    ("Travel", TransactionType.EXPENSE, "#0EA5E9"),
    ("Bills & Utilities", TransactionType.EXPENSE, "#F59E0B"),
    ("Software & Tools", TransactionType.EXPENSE, "#8B5CF6"),
    ("Freelance Income", TransactionType.INCOME, "#10B981"),
    ("Investments", TransactionType.INCOME, "#F43F5E"),
]


def _seed_default_categories(user_id: UUID, session: Session) -> list[Category]:
    created = [
        Category(user_id=user_id, name=name, type=tx_type, color=color)
        for name, tx_type, color in DEFAULT_CATEGORIES
    ]
    for category in created:
        session.add(category)
    session.commit()
    for category in created:
        session.refresh(category)
    return created


@router.get("/", response_model=CategoryListResponse)
def list_categories(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    stmt = (
        select(Category)
        .where(Category.user_id == current_user.id)
        .order_by(Category.created_at.asc())
    )
    items = list(session.exec(stmt).all())
    if not items:
        items = _seed_default_categories(current_user.id, session)
    return CategoryListResponse(items=items, total=len(items))


@router.post("/", response_model=CategoryRead, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    category = Category(
        user_id=current_user.id,
        name=payload.name.strip(),
        type=payload.type,
        color=payload.color.strip(),
    )
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


@router.patch("/{category_id}", response_model=CategoryRead)
def update_category(
    category_id: UUID,
    payload: CategoryUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    category = session.get(Category, category_id)
    if not category or category.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    update_data = payload.model_dump(exclude_unset=True)
    if "name" in update_data and update_data["name"] is not None:
        update_data["name"] = update_data["name"].strip()
    if "color" in update_data and update_data["color"] is not None:
        update_data["color"] = update_data["color"].strip()

    for key, value in update_data.items():
        setattr(category, key, value)

    session.add(category)
    session.commit()
    session.refresh(category)
    return category


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    category = session.get(Category, category_id)
    if not category or category.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    session.delete(category)
    session.commit()
    return None
