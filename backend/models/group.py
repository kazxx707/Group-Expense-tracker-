from backend.database import db
from backend.models.user import user_group_association


class Group(db.Model):
    __tablename__ = "groups"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)

    members = db.relationship(
        "User",
        secondary=user_group_association,
        back_populates="groups",
    )

    expenses = db.relationship("Expense", back_populates="group", lazy=True)
    balances = db.relationship("Balance", back_populates="group", lazy=True)

    def to_dict_basic(self):
        return {"id": self.id, "name": self.name}

    def to_dict_with_members(self):
        return {
            "id": self.id,
            "name": self.name,
            "members": [member.to_dict() for member in self.members],
        }

