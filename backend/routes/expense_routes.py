from flask import Blueprint, jsonify, request

from backend.database import db
from backend.models.balance import Balance
from backend.models.expense import Expense
from backend.models.group import Group
from backend.models.user import User


expense_bp = Blueprint("expense_bp", __name__, url_prefix="/expenses")


def get_or_create_balance(user_id, group_id):
    # Check if balance record already exists for this user/group combo
    balance = Balance.query.filter_by(user_id=user_id, group_id=group_id).first()
    if not balance:
        balance = Balance(user_id=user_id, group_id=group_id, amount_owed=0.0)
        db.session.add(balance)
        db.session.flush()  # Need flush so we can use balance.id if needed
    return balance


@expense_bp.route("", methods=["POST"])
def add_expense():
    data = request.get_json() or {}
    description = data.get("description")
    amount = data.get("amount")
    payer_id = data.get("paid_by")
    group_id = data.get("group_id")

    # Validate required fields
    if not all([description, amount is not None, payer_id, group_id]):
        return jsonify({"error": "Missing required fields"}), 400

    # Convert and validate amount
    try:
        amount = float(amount)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid amount"}), 400

    if amount <= 0:
        return jsonify({"error": "Amount must be positive"}), 400

    # Check group exists
    group = Group.query.get(group_id)
    if not group:
        return jsonify({"error": "Group not found"}), 404

    # Check payer exists
    payer = User.query.get(payer_id)
    if not payer:
        return jsonify({"error": "User not found"}), 404

    # Make sure payer is in the group
    if payer not in group.members:
        return jsonify({"error": "Payer must be a group member"}), 400

    members = group.members
    if not members:
        return jsonify({"error": "Group has no members"}), 400

    # Split expense equally among all members
    share_per_person = amount / len(members)

    # Create the expense record
    expense = Expense(
        description=description,
        amount=amount,
        paid_by=payer.id,
        group_id=group.id,
    )
    db.session.add(expense)

    # Update balances: payer gets credit for paying, others owe their share
    for member in members:
        balance = get_or_create_balance(member.id, group.id)
        if member.id == payer.id:
            # Payer paid for everyone, so they get credited (negative = they're owed)
            balance.amount_owed -= share_per_person * (len(members) - 1)
        else:
            # Everyone else owes their share
            balance.amount_owed += share_per_person

    db.session.commit()

    return jsonify(expense.to_dict()), 201


@expense_bp.route("/groups/<int:group_id>/balances", methods=["GET"])
def get_group_balances(group_id):
    group = Group.query.get(group_id)
    if not group:
        return jsonify({"error": "Group not found"}), 404

    balances = Balance.query.filter_by(group_id=group.id).all()
    result = []
    for balance in balances:
        user = User.query.get(balance.user_id)
        result.append({
            "user_id": balance.user_id,
            "user_name": user.name if user else None,
            "group_id": balance.group_id,
            "amount_owed": balance.amount_owed,
        })

    return jsonify(result)

