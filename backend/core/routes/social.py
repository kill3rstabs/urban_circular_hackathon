import os
import uuid
from http import HTTPStatus

from flask import Blueprint, current_app, request, send_from_directory
from werkzeug.utils import secure_filename

from ..extensions import db
from ..models import SocialLike, SocialPost, User
from ..utils import add_points, get_user_from_request

social_bp = Blueprint("social", __name__, url_prefix="/api/social")

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def get_upload_folder() -> str:
    upload_folder = current_app.config.get("UPLOAD_FOLDER", "uploads")
    if not os.path.isabs(upload_folder):
        upload_folder = os.path.join(current_app.root_path, "..", upload_folder)
    os.makedirs(upload_folder, exist_ok=True)
    return upload_folder


@social_bp.post("/upload")
def upload_image():
    """Upload an image and return the URL."""
    get_user_from_request()  # Ensure user is authenticated

    if "file" not in request.files:
        return {"message": "No file provided"}, HTTPStatus.BAD_REQUEST

    file = request.files["file"]
    if file.filename == "":
        return {"message": "No file selected"}, HTTPStatus.BAD_REQUEST

    if not allowed_file(file.filename):
        return {"message": "File type not allowed. Use PNG, JPG, GIF, or WebP"}, HTTPStatus.BAD_REQUEST

    # Generate unique filename
    ext = file.filename.rsplit(".", 1)[1].lower()
    unique_filename = f"{uuid.uuid4().hex}.{ext}"
    safe_filename = secure_filename(unique_filename)

    upload_folder = get_upload_folder()
    file_path = os.path.join(upload_folder, safe_filename)
    file.save(file_path)

    # Return the URL to access the uploaded file
    media_url = f"/api/social/uploads/{safe_filename}"
    return {"mediaUrl": media_url, "filename": safe_filename}, HTTPStatus.CREATED


@social_bp.get("/uploads/<filename>")
def serve_upload(filename: str):
    """Serve uploaded files."""
    upload_folder = get_upload_folder()
    return send_from_directory(upload_folder, filename)


@social_bp.get("/posts")
def list_posts():
    user = get_user_from_request()
    posts = (
        SocialPost.query.order_by(SocialPost.created_at.desc())
        .limit(int(request.args.get("limit", 25)))
        .all()
    )
    return {"posts": [post.to_dict(current_user_id=user.id) for post in posts]}, HTTPStatus.OK


@social_bp.post("/posts")
def create_post():
    user = get_user_from_request()
    payload = request.get_json(force=True)
    content = payload.get("content", "").strip()
    media_url = payload.get("mediaUrl")
    if not content:
        return {"message": "Content is required"}, HTTPStatus.BAD_REQUEST

    post = SocialPost(user_id=user.id, content=content, media_url=media_url)
    db.session.add(post)
    ledger_entry = add_points(user, 5, reason="social_post", metadata={"postId": post.id})
    db.session.commit()
    return {"post": post.to_dict(current_user_id=user.id), "ledger": ledger_entry.to_dict()}, HTTPStatus.CREATED


@social_bp.post("/posts/<int:post_id>/like")
def like_post(post_id: int):
    user = get_user_from_request()
    post = SocialPost.query.get(post_id)
    if not post:
        return {"message": "Post not found"}, HTTPStatus.NOT_FOUND

    if post.user_id == user.id:
        return {"message": "Cannot like your own post"}, HTTPStatus.BAD_REQUEST

    existing_like = SocialLike.query.filter_by(user_id=user.id, post_id=post_id).first()
    if existing_like:
        return {"post": post.to_dict(current_user_id=user.id)}, HTTPStatus.OK

    like = SocialLike(user_id=user.id, post_id=post_id)
    post.likes_count = (post.likes_count or 0) + 1
    db.session.add(like)

    author: User | None = User.query.get(post.user_id)
    ledger_entry = None
    if author:
        ledger_entry = add_points(author, 3, reason="post_like", metadata={"postId": post.id, "likedBy": user.id})

    db.session.commit()
    response = {"post": post.to_dict(current_user_id=user.id)}
    if ledger_entry:
        response["ledger"] = ledger_entry.to_dict()
    return response, HTTPStatus.CREATED

