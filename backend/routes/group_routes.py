from flask import Blueprint, jsonify, request

from backend.database import db
from backend.models.group import Group
from backend.models.user import User


group_bp = Blueprint("group_bp", __name__, url_prefix="/groups")


@group_bp.route("", methods=["GET"])
def list_groups():
    groups = Group.query.all()
    return jsonify([group.to_dict_basic() for group in groups])


@group_bp.route("", methods=["POST"])
def create_group():
    data = request.get_json() or {}
    name = data.get("name")

    if not name:
        return jsonify({"error": "name is required"}), 400

    group = Group(name=name)
    db.session.add(group)
    db.session.commit()

    return jsonify(group.to_dict_basic()), 201


@group_bp.route("/<int:group_id>/add_user", methods=["POST"])
def add_user_to_group(group_id):
    data = request.get_json() or {}
    user_id = data.get("user_id")

    if not user_id:
        return jsonify({"error": "user_id is required"}), 400

    group = Group.query.get(group_id)
    if not group:
        return jsonify({"error": "Group not found"}), 404

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    if user not in group.members:
        group.members.append(user)
        db.session.commit()

    return jsonify(group.to_dict_with_members())


@group_bp.route("/<int:group_id>", methods=["GET"])
def get_group_details(group_id):
    group = Group.query.get(group_id)
    if not group:
        return jsonify({"error": "Group not found"}), 404

    data = group.to_dict_with_members()
    data["expenses"] = [expense.to_dict() for expense in group.expenses]
    return jsonify(data)

