import os

from dotenv import load_dotenv
from flask import Flask, send_from_directory
from flask_cors import CORS

from .config import Config
from .extensions import db, migrate
from .routes.auth import auth_bp
from .routes.challenges import challenges_bp
from .routes.dashboard import dashboard_bp
from .routes.products import products_bp
from .routes.companies import companies_bp
from .routes.social import social_bp
from .services.gemini import GeminiService


def create_app() -> Flask:
    load_dotenv()

    # Static folder for serving built frontend
    static_folder = os.path.join(os.path.dirname(__file__), '..', 'static')
    
    app = Flask(__name__, static_folder=static_folder, static_url_path='')
    app.config.from_object(Config())

    CORS(
        app,
        resources={r"/api/*": {"origins": os.getenv("CORS_ORIGINS", "*")}},
        supports_credentials=True,
    )

    db.init_app(app)
    migrate.init_app(app, db)

    app.extensions["gemini_service"] = GeminiService(
        api_key=os.getenv("GOOGLE_API_KEY"),
        model_name=app.config.get("GEMINI_MODEL", "gemini-1.5-flash"),
    )

    register_blueprints(app)

    @app.route("/api/health")
    def health_check():
        return {"status": "ok"}

    # Serve React app - index page
    @app.route('/')
    def serve_index():
        return send_from_directory(app.static_folder, 'index.html')

    # Serve React app - all other routes
    @app.route('/<path:path>')
    def serve_static(path):
        # Skip API routes (handled by blueprints)
        if path.startswith('api/'):
            return {"message": "Not found"}, 404
        
        # Try to serve the exact file
        file_path = os.path.join(app.static_folder, path)
        if os.path.isfile(file_path):
            return send_from_directory(app.static_folder, path)
        
        # Try .html extension (Next.js static export creates dashboard.html, etc.)
        html_path = os.path.join(app.static_folder, f'{path}.html')
        if os.path.isfile(html_path):
            return send_from_directory(app.static_folder, f'{path}.html')
        
        # Fallback to index.html for client-side routing
        return send_from_directory(app.static_folder, 'index.html')

    return app


def register_blueprints(app: Flask) -> None:
    app.register_blueprint(auth_bp)
    app.register_blueprint(challenges_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(companies_bp)
    app.register_blueprint(social_bp)

