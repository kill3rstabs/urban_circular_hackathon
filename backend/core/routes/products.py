from http import HTTPStatus

from flask import Blueprint

from ..extensions import db
from ..models import ProductRecommendation
from ..utils import add_points, get_user_from_request

products_bp = Blueprint("products", __name__, url_prefix="/api/products")


@products_bp.get("")
def list_products():
    user = get_user_from_request()
    products = (
        ProductRecommendation.query.filter_by(user_id=user.id)
        .order_by(ProductRecommendation.created_at.desc())
        .all()
    )
    return {"products": [product.to_dict() for product in products]}, HTTPStatus.OK


@products_bp.post("/<int:product_id>/purchase")
def purchase_product(product_id: int):
    user = get_user_from_request()
    product = ProductRecommendation.query.filter_by(user_id=user.id, id=product_id).first()
    if not product:
        return {"message": "Product not found"}, HTTPStatus.NOT_FOUND

    if product.status == "purchased":
        return {"product": product.to_dict()}, HTTPStatus.OK

    product.status = "purchased"
    ledger_entry = add_points(
        user,
        product.potential_points or 20,
        reason="product_purchase",
        metadata={"productId": product.id},
    )
    db.session.commit()
    return {"product": product.to_dict(), "ledger": ledger_entry.to_dict()}, HTTPStatus.OK

