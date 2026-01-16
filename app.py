from flask import Flask, jsonify, render_template

from backend.config import config
from backend.database import db
from backend.routes.expense_routes import expense_bp
from backend.routes.group_routes import group_bp
from backend.routes.user_routes import user_bp


def create_app():
    app = Flask(
        __name__,
        template_folder="frontend/templates",
        static_folder="frontend/static",
    )
    app.config.from_object(config)

    db.init_app(app)

    app.register_blueprint(user_bp)
    app.register_blueprint(group_bp)
    app.register_blueprint(expense_bp)

    @app.route("/")
    def index():
        return render_template("index.html")

    @app.route("/groups-page")
    def groups_page():
        return render_template("groups.html")

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Not found"}), 404

    with app.app_context():
        from backend.models.user import User  # noqa: F401
        from backend.models.group import Group  # noqa: F401
        from backend.models.expense import Expense  # noqa: F401
        from backend.models.balance import Balance  # noqa: F401

        db.create_all()

    return app


if __name__ == "__main__":
    application = create_app()
    application.run(debug=True)

